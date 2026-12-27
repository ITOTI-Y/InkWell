import {
  GoogleImageDefaultsSchema,
  OpenAiImageDefaultsSchema,
  SdWebUiDefaultsSchema,
  type AssetId,
  type GoogleImageAspectRatio,
  type GoogleImageDefaults,
  type ImageGenerationRequest,
  type ImageSize,
  type OpenAiImageDefaults,
  type OpenAiImageSize,
  type ProviderId,
  type SdWebUiDefaults,
  type Uuid,
} from "@tavern-canvas/contracts";

import {
  missing_required,
  request_loras,
  request_placeholder_values,
  WorkflowMappingError,
  type ComfyUiDefaults,
  type MappedWorkflow,
} from "../comfyui/workflow_mapping.js";
import {
  DEFAULT_NOVELAI_MODEL_ID,
  novelai_default_parameters,
} from "../novelai/novelai_request_defaults.js";
import { CodedError } from "../failure.js";

export interface ReferenceDraftItem {
  readonly asset_id: AssetId;
  readonly display_name: string;
}

export interface GenerationDraftInput {
  readonly provider_id: ProviderId;
  readonly positive_prompt: string;
  readonly negative_prompt: string;
  readonly image_count: number;
  readonly references: readonly ReferenceDraftItem[];
  readonly model_id?: string;
  /** Optional requested canvas size (from a size set or explicit override). */
  readonly size?: ImageSize;
  /** The workflow a ComfyUI profile renders; required for that provider. */
  readonly comfyui?: ComfyUiDraft;
  /** Persisted SD WebUI profile defaults; sensible fallbacks apply when omitted. */
  readonly sd_webui_defaults?: Partial<SdWebUiDefaults> | null;
  /** Persisted OpenAI Image profile defaults; sensible fallbacks apply when omitted. */
  readonly openai_defaults?: Partial<OpenAiImageDefaults> | null;
  /** Persisted Google Image profile defaults; sensible fallbacks apply when omitted. */
  readonly google_defaults?: Partial<GoogleImageDefaults> | null;
}

export interface ComfyUiDraft {
  readonly workflow_id: AssetId;
  readonly mapped: MappedWorkflow;
  readonly defaults: ComfyUiDefaults;
}

export class ComfyUiWorkflowMissingError extends CodedError {
  constructor() {
    super("comfyui_workflow_missing", "The ComfyUI profile has no workflow");
    this.name = "ComfyUiWorkflowMissingError";
  }
}

export const DEFAULT_OPENAI_IMAGE_MODEL_ID = "gpt-image-1";
export const DEFAULT_GOOGLE_IMAGE_MODEL_ID = "gemini-2.5-flash-image";

const GOOGLE_ASPECT_RATIO_VALUES: readonly {
  readonly label: GoogleImageAspectRatio;
  readonly ratio: number;
}[] = [
  { label: "1:1", ratio: 1 },
  { label: "2:3", ratio: 2 / 3 },
  { label: "3:2", ratio: 3 / 2 },
  { label: "3:4", ratio: 3 / 4 },
  { label: "4:3", ratio: 4 / 3 },
  { label: "4:5", ratio: 4 / 5 },
  { label: "5:4", ratio: 5 / 4 },
  { label: "9:16", ratio: 9 / 16 },
  { label: "16:9", ratio: 16 / 9 },
  { label: "21:9", ratio: 21 / 9 },
];

/** Maps an arbitrary WxH canvas size (from a size set) to the closest supported OpenAI image size. */
export function map_size_to_openai_size(size: ImageSize): Exclude<OpenAiImageSize, "auto"> {
  const ratio = size.width / size.height;
  if (ratio >= 1.15) {
    return "1536x1024";
  }
  if (ratio <= 1 / 1.15) {
    return "1024x1536";
  }
  return "1024x1024";
}

/** Maps an arbitrary WxH canvas size (from a size set) to the closest supported Google aspect ratio. */
export function map_size_to_google_aspect_ratio(size: ImageSize): GoogleImageAspectRatio {
  const target = Math.log(size.width / size.height);
  let best: GoogleImageAspectRatio = "1:1";
  let best_distance = Number.POSITIVE_INFINITY;
  for (const candidate of GOOGLE_ASPECT_RATIO_VALUES) {
    const distance = Math.abs(target - Math.log(candidate.ratio));
    if (distance < best_distance) {
      best_distance = distance;
      best = candidate.label;
    }
  }
  return best;
}

function resolve_model_id(requested: string | undefined, fallback: string): string {
  const trimmed = requested?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : fallback;
}

const HEX_ALPHABET = "0123456789abcdef";

function to_hex(bytes: Uint8Array): string {
  let out = "";
  for (const byte of bytes) {
    out += (HEX_ALPHABET[byte >> 4] ?? "0") + (HEX_ALPHABET[byte & 0x0f] ?? "0");
  }
  return out;
}

/** Placeholder digest of the request id and submission time: a manual request has no chat `SourceContext` to anchor to. */
export async function compute_generation_anchor(request_id: Uuid): Promise<string> {
  const material = new TextEncoder().encode(`${request_id}:${Date.now().toString()}`);
  const digest = await crypto.subtle.digest("SHA-256", material);
  return to_hex(new Uint8Array(digest));
}

export async function build_generation_request(
  input: GenerationDraftInput,
  request_id: Uuid,
): Promise<ImageGenerationRequest> {
  return build_provider_request(input, request_id, await compute_generation_anchor(request_id));
}

export function build_provider_request(
  input: GenerationDraftInput,
  request_id: Uuid,
  generation_anchor: string,
): ImageGenerationRequest {
  const base = {
    request_id,
    generation_anchor,
    prompt: input.positive_prompt,
    output_count: input.image_count,
    ...(input.negative_prompt.trim() ? { negative_prompt: input.negative_prompt } : {}),
  };

  switch (input.provider_id) {
    case "sd_webui": {
      const defaults = SdWebUiDefaultsSchema.parse(input.sd_webui_defaults ?? {});
      return {
        provider_id: "sd_webui",
        ...base,
        mode: "txt2img",
        model_id: resolve_model_id(input.model_id, "default"),
        sampler: defaults.sampler,
        scheduler: defaults.scheduler,
        width: input.size?.width ?? defaults.width,
        height: input.size?.height ?? defaults.height,
        steps: defaults.steps,
        cfg_scale: defaults.cfg_scale,
        ...(defaults.vae_id === undefined ? {} : { vae_id: defaults.vae_id }),
        ...(defaults.hires_fix === undefined ? {} : { hires_fix: defaults.hires_fix }),
        ...(defaults.adetailer === undefined || defaults.adetailer.length === 0
          ? {}
          : { adetailer: [...defaults.adetailer] }),
        ...(defaults.lora_tokens === undefined || defaults.lora_tokens.length === 0
          ? {}
          : { lora_tokens: [...defaults.lora_tokens] }),
      };
    }
    case "novelai":
      return {
        provider_id: "novelai",
        action: "generate",
        ...base,
        ...novelai_default_parameters(resolve_model_id(input.model_id, DEFAULT_NOVELAI_MODEL_ID)),
        ...(input.size === undefined ? {} : { width: input.size.width, height: input.size.height }),
        ...(input.references.length > 0
          ? {
              vibe_references: input.references.slice(0, 16).map((reference) => ({
                asset_id: reference.asset_id,
                strength: 0.6,
                information_extracted: 1,
              })),
            }
          : {}),
      };
    case "openai_image": {
      const has_references = input.references.length > 0;
      const defaults = OpenAiImageDefaultsSchema.parse(input.openai_defaults ?? {});
      const size = input.size === undefined ? defaults.size : map_size_to_openai_size(input.size);
      return {
        provider_id: "openai_image",
        ...base,
        mode: has_references ? "edit" : "generate",
        model_id: resolve_model_id(input.model_id, DEFAULT_OPENAI_IMAGE_MODEL_ID),
        size,
        quality: defaults.quality,
        background: defaults.background,
        output_format: defaults.output_format,
        ...(defaults.output_format !== "png" && defaults.compression !== undefined
          ? { compression: defaults.compression }
          : {}),
        input_asset_ids: has_references
          ? input.references.map((reference) => reference.asset_id)
          : [],
      };
    }
    case "google_image": {
      const defaults = GoogleImageDefaultsSchema.parse(input.google_defaults ?? {});
      const aspect_ratio =
        input.size === undefined
          ? defaults.aspect_ratio
          : map_size_to_google_aspect_ratio(input.size);
      return {
        provider_id: "google_image",
        ...base,
        model_id: resolve_model_id(input.model_id, DEFAULT_GOOGLE_IMAGE_MODEL_ID),
        reference_asset_ids: input.references.slice(0, 14).map((reference) => reference.asset_id),
        aspect_ratio,
        image_size: defaults.image_size,
        output_mime_type: defaults.output_mime_type,
      };
    }
    case "comfyui": {
      const comfyui = input.comfyui;
      if (comfyui === undefined) {
        throw new ComfyUiWorkflowMissingError();
      }
      const { mapping } = comfyui.mapped;
      const missing = missing_required(mapping);
      if (missing.length > 0) {
        throw new WorkflowMappingError(missing);
      }
      const { negative_prompt, ...without_negative } = base;
      const loras = request_loras(comfyui.mapped, comfyui.defaults);
      const placeholder_values = request_placeholder_values(comfyui.mapped, comfyui.defaults);
      if (
        input.size !== undefined &&
        "width" in placeholder_values &&
        "height" in placeholder_values
      ) {
        placeholder_values.width = input.size.width;
        placeholder_values.height = input.size.height;
      }
      return {
        provider_id: "comfyui",
        ...(mapping.inputs.negative_prompt === undefined || negative_prompt === undefined
          ? without_negative
          : base),
        workflow_id: comfyui.workflow_id,
        placeholder_values,
        input_asset_bindings: {},
        output_node_ids: [...mapping.output_node_ids],
        ...(loras === undefined ? {} : { loras: [...loras] }),
        ...(mapping.inputs.seed === undefined
          ? {}
          : { seed: crypto.getRandomValues(new Uint32Array(1))[0] ?? 0 }),
      };
    }
  }
}
