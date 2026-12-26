import type { Wearing } from "@tavern-canvas/contracts";

import type {
  HostAdapter,
  HostJsonSchema,
  HostPreambleMessage,
  HostSwipeLocation,
} from "../../host/index.js";
import type { CreationScene } from "../creation/creation_record.js";
import type { CharacterTags } from "../wardrobe/character_from_image.js";
import type { OutfitTags } from "../wardrobe/outfit_from_image.js";
import { DEFAULT_STORY_MAX_SCENES } from "./default_prompt_templates.js";
import type { SlotLibrary } from "./library_match.js";
import { split_paragraphs } from "./slot_markers.js";
import type { SlotPromptPreset } from "./slot_prompt.js";
import type { StructuredAttemptLog } from "./structured_output.js";
import {
  StructuredRequestRunner,
  type TunableIllustrationSettings,
} from "./structured_request_runner.js";
import type { OpeningRequestOptions, StructuredRequest } from "./structured_types.js";
import { guidance_lines } from "./user_guidance.js";
import type { AnalysisOverrides, AnalysisRequest } from "./analysis_requests.js";

export interface PromptContextSnapshot {
  readonly preset: SlotPromptPreset | null;
  readonly library: SlotLibrary;
}

export type AnalysisRunnerSettings = TunableIllustrationSettings;

export interface AnalysisRunnerDeps {
  readonly host: HostAdapter;
  readonly settings: () => AnalysisRunnerSettings;
  readonly prompt_context: (chat_id: string | null) => Promise<PromptContextSnapshot>;
  readonly resolve_analysis_key: () => Promise<string>;
  readonly new_slot_id: () => string;
  readonly new_generation_id: () => string;
  readonly wait?: (milliseconds: number) => Promise<void>;
  readonly on_attempt?: StructuredAttemptLog;
  readonly runner?: StructuredRequestRunner;
}

export interface StripMessagesResult {
  readonly chat_id: string;
  readonly messages: readonly {
    readonly message_id: number;
    readonly name: string;
    readonly is_user: boolean;
    readonly text: string;
  }[];
}

/**
 * Standalone structured LLM runner for Creation, Opening, Worldbook slimming, and Reference Image
 * inspection without depending on `IllustrationService`.
 */
export class AnalysisRunner {
  readonly #deps: AnalysisRunnerDeps;
  readonly #runner: StructuredRequestRunner;

  constructor(deps: AnalysisRunnerDeps) {
    this.#deps = deps;
    this.#runner =
      deps.runner ??
      new StructuredRequestRunner({
        host: deps.host,
        settings: deps.settings,
        resolve_analysis_key: deps.resolve_analysis_key,
        new_generation_id: deps.new_generation_id,
        ...(deps.wait === undefined ? {} : { wait: deps.wait }),
        ...(deps.on_attempt === undefined ? {} : { on_attempt: deps.on_attempt }),
      });
  }

  get runner(): StructuredRequestRunner {
    return this.#runner;
  }

  request<T>(
    text: string,
    request: AnalysisRequest<T>,
    signal: AbortSignal,
    overrides: AnalysisOverrides = {},
  ): Promise<T> {
    return this.#runner.run({
      text,
      user_input: request.user_input,
      history: request.history,
      json_schema: request.json_schema,
      parse: request.parse,
      signal,
      ...(request.tools === undefined ? {} : { tools: request.tools }),
      ...(overrides.world_info === undefined ? {} : { world_info: overrides.world_info }),
      ...(overrides.preamble === undefined ? {} : { preamble: overrides.preamble }),
      ...(overrides.template_key === undefined ? {} : { template_key: overrides.template_key }),
    });
  }

  run_wardrobe(
    input: string,
    json_schema: HostJsonSchema,
    image: string | null,
    signal?: AbortSignal,
  ): Promise<string> {
    const settings = this.#deps.settings();
    const model = settings.wardrobe_model;
    const connection_override =
      model === null || settings.connection.kind === "current"
        ? settings.connection
        : { ...settings.connection, model };
    return this.#runner.run({
      text: "",
      user_input: input,
      history: [],
      json_schema,
      parse: (raw) => raw,
      world_info: { mode: "off" },
      image,
      template_key: "wardrobe",
      connection_override,
      ...(signal === undefined ? {} : { signal }),
    });
  }

  create_wardrobe_executor(): (input: string, json_schema: HostJsonSchema) => Promise<string> {
    return (input, json_schema) =>
      this.run_wardrobe(
        [input, ...guidance_lines(this.#deps.settings().wardrobe_guidance)].join("\n"),
        json_schema,
        null,
      );
  }

  /**
   * Plans the pictures for a story typed on the create page. Sends no chat history and, of world
   * info, only the chosen books.
   */
  async plan_story(
    story: string,
    worldbooks: readonly string[],
    max_scenes_override?: number,
  ): Promise<CreationScene[]> {
    const planning = await import("../creation/creation_planning.js");
    const paragraphs = split_paragraphs(story);
    const context = await this.#deps.prompt_context(null);
    const settings = this.#deps.settings();
    const max_scenes = max_scenes_override ?? settings.story_max_scenes ?? DEFAULT_STORY_MAX_SCENES;
    const { active_sizes } = await import("./size_choice.js");
    const sizes = active_sizes(settings, null);
    const plans = await this.request(
      story,
      {
        user_input: planning.build_scene_input(
          "story",
          paragraphs,
          max_scenes,
          context,
          settings.analysis_guidance,
          null,
          false,
          sizes,
        ),
        history: [],
        json_schema: planning.scene_json_schema(sizes),
        parse: (raw) =>
          planning.parse_scene_output(raw, paragraphs.length, max_scenes, false, sizes),
      },
      new AbortController().signal,
      {
        template_key: "storyboard",
        world_info:
          worldbooks.length === 0
            ? { mode: "off" }
            : { mode: "worldbook", worldbooks: [...worldbooks] },
      },
    );
    return planning.scenes_from_plans(paragraphs, plans, context, [], this.#deps.new_slot_id);
  }

  /** One structured request for the opening page, with that draft's connection, preset and world books. */
  request_opening<T>(
    request: StructuredRequest<T>,
    options: OpeningRequestOptions,
    signal: AbortSignal,
  ): Promise<T> {
    const base = this.#deps.settings();
    const { connection } = options;
    const settings_override: AnalysisRunnerSettings = {
      ...base,
      preset_source: "sillytavern",
      preset_name: options.preset_name,
      analysis_reasoning: "preset",
      connection:
        connection.kind === "analysis"
          ? base.connection
          : connection.kind === "current"
            ? { kind: "current" }
            : { kind: "proxy_preset", proxy_preset: connection.proxy_preset, model: null },
    };
    const { worldbooks } = options;
    return this.#runner.run({
      text: options.text,
      user_input: request.user_input,
      history: [],
      json_schema: request.json_schema,
      parse: request.parse,
      signal,
      settings_override,
      world_info:
        worldbooks.length === 0
          ? { mode: "off" }
          : { mode: "worldbook", worldbooks: [...worldbooks] },
      ...(request.tools === undefined ? {} : { tools: request.tools }),
    });
  }

  /** One request with the analysis connection and `preamble` as its preset, without world info or chat. */
  request_lean<T>(
    request: StructuredRequest<T>,
    preamble: readonly HostPreambleMessage[],
    signal: AbortSignal,
  ): Promise<T> {
    return this.#runner.run({
      text: "",
      user_input: request.user_input,
      history: [],
      json_schema: request.json_schema,
      parse: request.parse,
      signal,
      world_info: { mode: "off" },
      preamble,
      ...(request.tools === undefined ? {} : { tools: request.tools }),
    });
  }

  /** The open chat's messages as the strip range picker lists them, each with its active swipe. */
  async strip_messages(): Promise<StripMessagesResult> {
    const chat = await this.#deps.host.get_active_chat();
    return {
      chat_id: chat.chat_id,
      messages: chat.messages
        .filter((message) => !message.is_hidden && message.role !== "system")
        .map((message) => ({
          message_id: message.message_id,
          name: message.name,
          is_user: message.role === "user",
          text:
            message.swipes.find((swipe) => swipe.swipe_id === message.active_swipe_id)?.content ??
            "",
        })),
    };
  }

  async plan_strip(
    from: number,
    to: number,
    max_panels: number,
    load_wardrobe_snapshot?: (location: HostSwipeLocation) => Promise<readonly Wearing[]>,
  ): Promise<CreationScene[]> {
    const planning = await import("../creation/creation_planning.js");
    const { chat_id, messages } = await this.strip_messages();
    const chosen = messages.filter(
      (message) => message.message_id >= from && message.message_id <= to,
    );
    const paragraphs = planning.strip_paragraphs(chosen);
    const text = paragraphs.map((paragraph) => paragraph.text).join("\n");
    const settings = this.#deps.settings();
    const context = await this.#deps.prompt_context(chat_id);
    const { active_sizes } = await import("./size_choice.js");
    const sizes = active_sizes(settings, chat_id);
    const last = chosen.at(-1);
    let snapshot: readonly Wearing[] = [];
    if (last !== undefined && load_wardrobe_snapshot !== undefined) {
      const swipe_id = this.#deps.host.get_active_swipe_id(last.message_id);
      if (swipe_id !== null) {
        snapshot = await load_wardrobe_snapshot({
          chat_id,
          message_id: last.message_id,
          swipe_id,
        });
      }
    }
    const plans = await this.request(
      text,
      {
        user_input: planning.build_scene_input(
          "strip",
          paragraphs,
          max_panels,
          context,
          settings.analysis_guidance,
          messages.find((message) => message.is_user)?.name ?? null,
          settings.strip.symbol_bubbles,
          sizes,
        ),
        history: [],
        json_schema: planning.scene_json_schema(sizes),
        parse: (raw) =>
          planning.parse_scene_output(
            raw,
            paragraphs.length,
            max_panels,
            settings.strip.symbol_bubbles,
            sizes,
          ),
      },
      new AbortController().signal,
      { template_key: "storyboard" },
    );
    return planning.scenes_from_plans(paragraphs, plans, context, snapshot, this.#deps.new_slot_id);
  }

  /** Reads clothing tags from a reference image data URL using the wardrobe model. */
  async read_outfit(image: string, signal?: AbortSignal): Promise<OutfitTags> {
    const { OUTFIT_FROM_IMAGE_INPUT, OUTFIT_FROM_IMAGE_JSON_SCHEMA, parse_outfit_from_image } =
      await import("../wardrobe/outfit_from_image.js");
    const raw = await this.run_wardrobe(
      OUTFIT_FROM_IMAGE_INPUT,
      OUTFIT_FROM_IMAGE_JSON_SCHEMA,
      image,
      signal,
    );
    return parse_outfit_from_image(raw);
  }

  /** Reads character appearance and outfit tags from a reference image data URL. */
  async read_character(
    image: string,
    check_character?: (tags: CharacterTags) => Promise<CharacterTags>,
    signal?: AbortSignal,
  ): Promise<CharacterTags> {
    const {
      CHARACTER_FROM_IMAGE_INPUT,
      CHARACTER_FROM_IMAGE_JSON_SCHEMA,
      parse_character_from_image,
    } = await import("../wardrobe/character_from_image.js");
    const raw = await this.run_wardrobe(
      CHARACTER_FROM_IMAGE_INPUT,
      CHARACTER_FROM_IMAGE_JSON_SCHEMA,
      image,
      signal,
    );
    const parsed = parse_character_from_image(raw);
    return check_character === undefined ? parsed : check_character(parsed);
  }
}
