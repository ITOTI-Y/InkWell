import type { ImageGenerationRequest, RequestId } from "@tavern-canvas/contracts";
import type { GenerationJobSnapshot } from "@tavern-canvas/core";

import type { ComfyUiCharacterPromptMode } from "./character_prompts.js";
import type { SlotGenerationInput } from "./structured_types.js";
import { CodedError } from "../failure.js";

export interface SingleImageJobPort {
  subscribe(listener: (job: GenerationJobSnapshot) => void): () => void;
  mark_attached(job_id: string): Promise<unknown>;
  mark_orphaned(job_id: string): Promise<unknown>;
}

export interface SingleImageRunnerDeps {
  readonly build_request: (input: SlotGenerationInput) => Promise<ImageGenerationRequest>;
  readonly submit: (request: ImageGenerationRequest) => Promise<RequestId>;
  readonly jobs: SingleImageJobPort;
  /** Optional hook returning the active ComfyUI profile's character prompt mode. */
  readonly comfyui_character_prompt_mode?: () => Promise<ComfyUiCharacterPromptMode>;
}

/** Loaded on demand: it needs the NovelAI model table, which stays out of the initial bundle. */
export async function with_character_prompts(
  request: ImageGenerationRequest,
  prompts: SlotGenerationInput["character_prompts"],
  comfyui_character_prompt_mode?: ComfyUiCharacterPromptMode,
): Promise<ImageGenerationRequest> {
  const { attach_character_prompts } = await import("./character_prompts.js");
  return attach_character_prompts(
    request,
    prompts,
    comfyui_character_prompt_mode === undefined ? undefined : { comfyui_character_prompt_mode },
  );
}

/**
 * Generates a single image outside any chat slot (such as Creation scenes, character reference
 * sheets, or outfit previews) without depending on `IllustrationService`.
 */
export class SingleImageRunner {
  readonly #deps: SingleImageRunnerDeps;

  constructor(deps: SingleImageRunnerDeps) {
    this.#deps = deps;
  }

  async build_slot_request(input: SlotGenerationInput): Promise<ImageGenerationRequest> {
    const request = await this.#deps.build_request(input);
    const comfyui_mode =
      request.provider_id === "comfyui"
        ? await this.#deps.comfyui_character_prompt_mode?.()
        : undefined;
    return with_character_prompts(request, input.character_prompts, comfyui_mode);
  }

  async generate_image(input: SlotGenerationInput): Promise<string> {
    const request = await this.build_slot_request(input);
    const finished = new Map<string, GenerationJobSnapshot>();
    let request_id: string | null = null;
    let settle: ((job: GenerationJobSnapshot) => void) | null = null;
    const stop = this.#deps.jobs.subscribe((job) => {
      if (job.state !== "completed" && job.state !== "failed" && job.state !== "cancelled") {
        return;
      }
      if (job.request_id === request_id) {
        settle?.(job);
      } else {
        finished.set(job.request_id, job);
      }
    });
    try {
      const submitted = await this.#deps.submit(request);
      request_id = submitted;
      const job =
        finished.get(submitted) ??
        (await new Promise<GenerationJobSnapshot>((resolve) => {
          settle = resolve;
        }));
      const image_id = job.state === "completed" ? job.image_ids.at(-1) : undefined;
      if (image_id === undefined) {
        throw new CodedError(
          job.state === "cancelled" ? "cancelled" : (job.error?.code ?? "generation_failed"),
          `Job ${job.job_id} ended as ${job.state}`,
        );
      }
      await this.#deps.jobs.mark_attached(job.job_id);
      return image_id;
    } finally {
      stop();
    }
  }
}
