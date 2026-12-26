import { RequestIdSchema, type ImageGenerationRequest } from "@tavern-canvas/contracts";
import type { GenerationJobSnapshot } from "@tavern-canvas/core";
import { describe, expect, it, vi } from "vitest";

import type { HostAdapter, PresetGenerationRequest } from "../../host/index.js";
import { DEFAULT_TAVERN_CANVAS_SETTINGS } from "../../storage/sillytavern_settings.js";
import { AnalysisRunner } from "./analysis_runner.js";
import { attach_character_prompts } from "./character_prompts.js";
import { SingleImageRunner } from "./single_image_runner.js";
import { StructuredRequestRunner } from "./structured_request_runner.js";

function create_host(
  handler: (request: PresetGenerationRequest) => Promise<{
    content: string;
    tool_calls?: { readonly name: string; readonly arguments: string }[];
  }>,
): { host: HostAdapter; calls: PresetGenerationRequest[] } {
  const calls: PresetGenerationRequest[] = [];
  const host = {
    capabilities: {},
    get_locale: () => "en",
    get_active_chat_id: () => "chat-1",
    get_active_swipe_id: () => 0,
    get_active_chat: () => Promise.resolve({ chat_id: "chat-1", messages: [] }),
    read_message_text: () => Promise.resolve(""),
    write_message_text: () => Promise.resolve(),
    read_swipe_metadata: () => null,
    write_swipe_metadata: () => Promise.resolve(),
    list_worldbooks: () => [],
    read_worldbook: () => Promise.resolve([]),
    chat_completion_target: () => ({ source: "openai", model: "gpt-4.1" }),
    generate_with_preset: (request: PresetGenerationRequest) => {
      calls.push(request);
      return handler(request);
    },
    stop_generation: vi.fn(),
    on_generation: () => () => {},
    on_chat_changed: () => () => {},
    on_message_changed: () => () => {},
    on_message_rendered: () => () => {},
    find_message_element: () => null,
    get_worldbook_entry_count: () => Promise.resolve(0),
    replace_tavern_regexes: () => Promise.resolve(),
    get_tavern_regexes: () => [],
  } as unknown as HostAdapter;
  return { host, calls };
}

describe("StructuredRequestRunner & AnalysisRunner", () => {
  it("keeps no-tools fallback memory instance-scoped and honors custom_prompt_templates", async () => {
    const { host, calls } = create_host(async (request) => {
      if (request.tools !== undefined) {
        return { content: "no tool call returned", tool_calls: [] };
      }
      return { content: JSON.stringify({ ok: true }) };
    });

    const settings = () => ({
      ...DEFAULT_TAVERN_CANVAS_SETTINGS.illustration,
      preset_source: "builtin" as const,
      custom_prompt_templates: {
        analysis: "CUSTOM ANALYSIS SYSTEM PROMPT",
        wardrobe: "CUSTOM WARDROBE SYSTEM PROMPT",
        storyboard: "CUSTOM STORYBOARD SYSTEM PROMPT",
        slim: "",
      },
      analysis_retry_attempts: 2,
      analysis_retry_delay_ms: 10,
    });

    const runner_a = new StructuredRequestRunner({
      host,
      settings,
      resolve_analysis_key: () => Promise.resolve("k"),
      new_generation_id: () => "gen-a",
      wait: () => Promise.resolve(),
    });
    const runner_b = new StructuredRequestRunner({
      host,
      settings,
      resolve_analysis_key: () => Promise.resolve("k"),
      new_generation_id: () => "gen-b",
      wait: () => Promise.resolve(),
    });

    const first = await runner_a.run({
      text: "hello",
      user_input: "extract",
      history: [],
      json_schema: { name: "test", value: { type: "object" } },
      parse: (raw) => JSON.parse(raw) as { ok: boolean },
      template_key: "analysis",
    });
    expect(first).toEqual({ ok: true });
    expect(calls).toHaveLength(2);
    expect(calls[0]?.preset).toMatchObject({
      kind: "builtin",
      preamble: [{ role: "system", content: "CUSTOM ANALYSIS SYSTEM PROMPT" }],
    });

    // Runner A remembers tools failed for this endpoint and goes straight to json_schema.
    await runner_a.run({
      text: "hello",
      user_input: "extract",
      history: [],
      json_schema: { name: "test", value: { type: "object" } },
      parse: (raw) => JSON.parse(raw) as { ok: boolean },
      template_key: "wardrobe",
    });
    expect(calls).toHaveLength(3);
    expect(calls[2]?.tools).toBeUndefined();
    expect(calls[2]?.preset).toMatchObject({
      kind: "builtin",
      preamble: [{ role: "system", content: "CUSTOM WARDROBE SYSTEM PROMPT" }],
    });

    // Runner B has its own isolated memory and still tries tools first.
    await runner_b.run({
      text: "hello",
      user_input: "extract",
      history: [],
      json_schema: { name: "test", value: { type: "object" } },
      parse: (raw) => JSON.parse(raw) as { ok: boolean },
      template_key: "storyboard",
    });
    expect(calls).toHaveLength(5);
    expect(calls[3]?.tools).toBeDefined();
    expect(calls[3]?.preset).toMatchObject({
      kind: "builtin",
      preamble: [{ role: "system", content: "CUSTOM STORYBOARD SYSTEM PROMPT" }],
    });
  });

  it("lets AnalysisRunner plan_story respect max_scenes_override without IllustrationService", async () => {
    const { host, calls } = create_host(async (request) => {
      const payload = JSON.stringify({
        scenes: [
          { paragraph: 1, scene: "dock", tags: "harbor", characters: [] },
          { paragraph: 2, scene: "storm", tags: "rain", characters: [] },
          { paragraph: 3, scene: "tower", tags: "lighthouse", characters: [] },
        ],
      });
      if (request.tools !== undefined) {
        return { content: "", tool_calls: [{ name: "submit_result", arguments: payload }] };
      }
      return { content: payload };
    });
    const runner = new AnalysisRunner({
      host,
      settings: () => ({
        ...DEFAULT_TAVERN_CANVAS_SETTINGS.illustration,
        structured_output: "auto",
        story_max_scenes: 6,
      }),
      prompt_context: () =>
        Promise.resolve({
          preset: null,
          library: { characters: [], outfits: [], scenes: [], styles: [], loras: [] },
        }),
      resolve_analysis_key: () => Promise.resolve("k"),
      new_slot_id: () => "slot_1",
      new_generation_id: () => "gen_1",
      wait: () => Promise.resolve(),
    });

    const scenes = await runner.plan_story("Para 1.\n\nPara 2.\n\nPara 3.", [], 2);
    expect(scenes).toHaveLength(2);
    expect(calls[0]?.instructions).toContain("at most 2");
  });

  it("lets SingleImageRunner submit and await completion independently", async () => {
    const request_id = RequestIdSchema.parse("550e8400-e29b-41d4-a716-446655440000");
    let listener: ((job: GenerationJobSnapshot) => void) | undefined;
    const mark_attached = vi.fn(() => Promise.resolve());
    const runner = new SingleImageRunner({
      build_request: () =>
        Promise.resolve({
          provider_id: "sd_webui",
          mode: "txt2img",
          model_id: "modelA.safetensors",
          request_id,
          generation_anchor: "a".repeat(64),
          prompt: "1girl",
          negative_prompt: "",
          width: 832,
          height: 1216,
          steps: 20,
          cfg_scale: 7,
          sampler: "Euler a",
          scheduler: "Automatic",
          output_count: 1,
        } satisfies ImageGenerationRequest),
      submit: () => {
        queueMicrotask(() => {
          listener?.({
            job_id: "job-1",
            request_id,
            provider_id: "sd_webui",
            state: "completed",
            image_ids: ["img-99"],
            error: null,
            attempt: 1,
            created_at: "2026-10-28T00:00:00.000Z",
            updated_at: "2026-10-28T00:00:00.000Z",
          } as unknown as GenerationJobSnapshot);
        });
        return Promise.resolve(request_id);
      },
      jobs: {
        subscribe(handler) {
          listener = handler;
          return () => {
            listener = undefined;
          };
        },
        mark_attached,
        mark_orphaned: () => Promise.resolve(),
      },
      comfyui_character_prompt_mode: () => Promise.resolve("tags"),
    });

    const image_id = await runner.generate_image({
      positive_prompt: "1girl, park",
      negative_prompt: "lowres",
      character_prompts: [
        { name: "Alice", prompt: "girl, blonde hair, smiling", negative_prompt: "" },
      ],
    });
    expect(image_id).toBe("img-99");
    expect(mark_attached).toHaveBeenCalledWith("job-1");
  });

  it("honors ComfyUI character_prompt_mode between tags and sentence", () => {
    const request_id = RequestIdSchema.parse("550e8400-e29b-41d4-a716-446655440000");
    const base_comfyui: ImageGenerationRequest = {
      provider_id: "comfyui",
      request_id,
      generation_anchor: "a".repeat(64),
      workflow_id: "11111111-1111-4111-8111-111111111111",
      prompt: "park",
      placeholder_values: { width: 832, height: 1216 },
      input_asset_bindings: {},
      output_node_ids: ["5"],
      output_count: 1,
    };
    const prompts = [
      {
        name: "Alice",
        prompt: "girl, blonde hair, white dress, smiling",
        negative_prompt: "",
        center: { x: 0.25, y: 0.5 },
      },
    ];
    const sentence_req = attach_character_prompts(base_comfyui, prompts, {
      comfyui_character_prompt_mode: "sentence",
    });
    const tags_req = attach_character_prompts(base_comfyui, prompts, {
      comfyui_character_prompt_mode: "tags",
    });
    expect(sentence_req.prompt).toContain("At center-left is a girl with");
    expect(tags_req.prompt).not.toContain("At center-left");
    expect(tags_req.prompt).toContain("blonde hair");
    expect(tags_req.prompt).toContain("white dress");
  });
});
