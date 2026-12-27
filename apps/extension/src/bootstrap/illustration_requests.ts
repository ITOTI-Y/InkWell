import {
  RequestIdSchema,
  Sha256Schema,
  type ImageGenerationRequest,
  type ImageSize,
} from "@tavern-canvas/contracts";
import type { BusinessRepositories } from "@tavern-canvas/storage";

import { reference_image_bytes } from "../modules/assets/reference_image_bytes.js";
import {
  map_size_to_google_aspect_ratio,
  map_size_to_openai_size,
  type ComfyUiDraft,
} from "../modules/generation/build_generation_request.js";
import { slot_library_of } from "../modules/illustration/illustration_module.js";
import type { IllustrationServiceDeps } from "../modules/illustration/illustration_service.js";
import { find_characters } from "../modules/illustration/library_match.js";
import type { NovelAiRuntime } from "../modules/novelai/novelai_runtime.js";
import type { AssetRecordSummary, AssetsCapability } from "../ui/contracts/ui_capabilities.js";
import {
  read_comfyui_defaults,
  read_google_defaults,
  read_novelai_defaults,
  read_openai_defaults,
  read_prompt_tags,
  read_sd_webui_defaults,
  read_workflow_id,
} from "./capabilities/profiles_capability.js";
import { read_number, read_payload } from "./capabilities/_records.js";
import type { ActiveProfile } from "./provider_transports.js";
import { CodedError } from "../modules/failure.js";

export interface IllustrationRequestDeps {
  readonly assets: AssetsCapability;
  readonly active_chat_id: () => string | null;
  readonly read_active_profile: () => Promise<ActiveProfile | null>;
  readonly require_active_profile: () => Promise<ActiveProfile>;
  readonly reference_strengths?: () => {
    readonly vibe_strength: number;
    readonly img2img_strength: number;
  };
  /** `null` when storage is missing, which also rules out NovelAI defaults and quick edits. */
  readonly novelai: {
    readonly load_runtime: () => Promise<NovelAiRuntime>;
    readonly repositories: BusinessRepositories;
  } | null;
  readonly namespace: () => string;
}

type IllustrationRequestBuilders = Pick<
  IllustrationServiceDeps,
  "build_request" | "build_edit_request"
>;

async function prompt_tag_injector(
  profile: ActiveProfile,
  prompt_tag_records: readonly AssetRecordSummary[],
): Promise<(request: ImageGenerationRequest) => ImageGenerationRequest> {
  const tags = await import("../modules/illustration/prompt_tags.js");
  const selection = tags.effective_prompt_tags({
    provider_id: profile.provider_id,
    model_id: profile.model_id,
    prompt_tags: read_prompt_tags(profile.record),
  });
  const presets = tags.prompt_tag_presets(prompt_tag_records);
  return (request) => tags.inject_prompt_tags(request, selection, presets);
}

/**
 * Applies a requested canvas size after profile defaults across every provider, including
 * mapping WxH sizes to OpenAI discrete sizes and Google aspect ratios.
 */
function with_size(
  request: ImageGenerationRequest,
  size: ImageSize | undefined,
): ImageGenerationRequest {
  if (size === undefined) {
    return request;
  }
  if (request.provider_id === "comfyui") {
    const values = request.placeholder_values;
    return "width" in values && "height" in values
      ? { ...request, placeholder_values: { ...values, width: size.width, height: size.height } }
      : request;
  }
  if (request.provider_id === "openai_image") {
    return { ...request, size: map_size_to_openai_size(size) };
  }
  if (request.provider_id === "google_image") {
    return { ...request, aspect_ratio: map_size_to_google_aspect_ratio(size) };
  }
  return "width" in request ? { ...request, width: size.width, height: size.height } : request;
}

/** The workflow an active ComfyUI profile renders; `undefined` for another provider or a profile whose workflow is gone. */
async function comfyui_draft(
  profile: ActiveProfile,
  workflows: readonly AssetRecordSummary[],
): Promise<ComfyUiDraft | undefined> {
  if (profile.provider_id !== "comfyui") {
    return undefined;
  }
  const workflow_id = read_workflow_id(profile.record);
  const record = workflows.find((workflow) => workflow.id === workflow_id);
  if (record === undefined) {
    return undefined;
  }
  const { read_mapped_workflow } = await import("../modules/comfyui/workflow_mapping.js");
  return {
    workflow_id: record.id,
    mapped: read_mapped_workflow(record.payload),
    defaults: read_comfyui_defaults(profile.record),
  };
}

/** Quality and undesired-content tags add a negative prompt that a workflow without a negative input cannot take. */
function without_unmapped_negative(
  request: ImageGenerationRequest,
  comfyui: ComfyUiDraft | undefined,
): ImageGenerationRequest {
  if (
    request.provider_id !== "comfyui" ||
    comfyui?.mapped.mapping.inputs.negative_prompt !== undefined
  ) {
    return request;
  }
  const copy = { ...request };
  Reflect.deleteProperty(copy, "negative_prompt");
  return copy;
}

async function load_needed_assets(
  assets: AssetsCapability,
  need_workflows: boolean,
): Promise<{
  readonly character: readonly AssetRecordSummary[];
  readonly outfit: readonly AssetRecordSummary[];
  readonly lora: readonly AssetRecordSummary[];
  readonly prompt_tag: readonly AssetRecordSummary[];
  readonly workflow: readonly AssetRecordSummary[];
}> {
  if (assets.load_category !== undefined) {
    const [character, outfit, lora, prompt_tag, workflow] = await Promise.all([
      assets.load_category("character"),
      assets.load_category("outfit"),
      assets.load_category("lora"),
      assets.load_category("prompt_tag"),
      need_workflows ? assets.load_category("workflow") : Promise.resolve([]),
    ]);
    return { character, outfit, lora, prompt_tag, workflow };
  }
  const all = await assets.load();
  return {
    character: all.character,
    outfit: all.outfit,
    lora: all.lora,
    prompt_tag: all.prompt_tag,
    workflow: all.workflow,
  };
}

export function create_illustration_request_builders(
  deps: IllustrationRequestDeps,
): IllustrationRequestBuilders {
  async function read_asset_image_bytes(
    payload: Readonly<Record<string, unknown>>,
    sha_key: string,
    legacy_key: string,
  ): Promise<Uint8Array | null> {
    const sha256 = payload[sha_key];
    if (typeof sha256 === "string" && sha256.length > 0 && deps.assets.read_blob !== undefined) {
      const blob_bytes = await deps.assets.read_blob(sha256);
      if (blob_bytes !== null) {
        return blob_bytes;
      }
    }
    const legacy = payload[legacy_key];
    if (typeof legacy === "string" && legacy.length > 0) {
      return reference_image_bytes(legacy);
    }
    return null;
  }

  return {
    async build_request({ positive_prompt, negative_prompt, character_prompts, size }) {
      const profile = await deps.require_active_profile();
      const [{ build_generation_request }, assets_module, catalog] = await Promise.all([
        import("../modules/generation/build_generation_request.js"),
        import("../modules/illustration/character_assets.js"),
        load_needed_assets(deps.assets, profile.provider_id === "comfyui"),
      ]);
      const with_prompt_tags = await prompt_tag_injector(profile, catalog.prompt_tag);
      const library = slot_library_of(catalog, deps.active_chat_id());
      const characters = find_characters(
        character_prompts.map((character) => character.name),
        library,
      );
      const comfyui = await comfyui_draft(profile, catalog.workflow);
      const sd_webui_defaults =
        profile.provider_id === "sd_webui" ? read_sd_webui_defaults(profile.record) : null;
      const openai_defaults =
        profile.provider_id === "openai_image" ? read_openai_defaults(profile.record) : null;
      const google_defaults =
        profile.provider_id === "google_image" ? read_google_defaults(profile.record) : null;

      const request = assets_module.attach_character_loras(
        await build_generation_request(
          {
            provider_id: profile.provider_id,
            positive_prompt,
            negative_prompt,
            image_count: 1,
            references: [],
            ...(profile.model_id === null ? {} : { model_id: profile.model_id }),
            ...(size === undefined ? {} : { size }),
            ...(comfyui === undefined ? {} : { comfyui }),
            ...(sd_webui_defaults === null ? {} : { sd_webui_defaults }),
            ...(openai_defaults === null ? {} : { openai_defaults }),
            ...(google_defaults === null ? {} : { google_defaults }),
          },
          RequestIdSchema.parse(crypto.randomUUID()),
        ),
        characters,
        library.loras,
      );
      const novelai = deps.novelai;
      if (request.provider_id !== "novelai" || request.action !== "generate" || novelai === null) {
        return without_unmapped_negative(with_prompt_tags(with_size(request, size)), comfyui);
      }
      const [{ apply_novelai_defaults }, runtime] = await Promise.all([
        import("../modules/novelai/novelai_profile_defaults.js"),
        novelai.load_runtime(),
      ]);
      const defaults = read_novelai_defaults(profile.record);
      const configured =
        defaults === null
          ? request
          : await apply_novelai_defaults(request, defaults, {
              store_input: (bytes) => runtime.store_input(bytes),
              async load_vibe(vibe_id) {
                const record = await novelai.repositories.novelai_vibes.get(
                  deps.namespace(),
                  vibe_id,
                );
                const payload = record === null ? {} : read_payload(record);
                const image_bytes = await read_asset_image_bytes(payload, "image_sha256", "image");
                return image_bytes !== null
                  ? {
                      image_bytes,
                      strength: read_number(payload, "strength", 0.6),
                      information_extracted: read_number(payload, "information_extracted", 1),
                    }
                  : null;
              },
            });
      const strengths = deps.reference_strengths?.();
      return with_prompt_tags(
        with_size(
          await assets_module.attach_character_references(
            configured,
            characters,
            {
              store_reference: (data_url) => runtime.store_input(reference_image_bytes(data_url)),
              store_reference_blob: async (sha256) => {
                const bytes =
                  deps.assets.read_blob === undefined ? null : await deps.assets.read_blob(sha256);
                if (bytes === null) {
                  throw new CodedError(
                    "image_missing",
                    `Reference image blob ${sha256} is not in storage`,
                  );
                }
                return runtime.store_input(bytes);
              },
            },
            strengths,
          ),
          size,
        ),
      );
    },

    async build_edit_request(edit) {
      const profile = await deps.read_active_profile();
      if (profile?.provider_id !== "novelai" || deps.novelai === null) {
        throw new CodedError(
          "novelai_required",
          "Quick edits need an active NovelAI provider profile",
        );
      }
      const [
        { build_novelai_edit_request },
        { compute_generation_anchor },
        { DEFAULT_NOVELAI_MODEL_ID },
        prompt_tags,
      ] = await Promise.all([
        import("../modules/illustration/slot_edits.js"),
        import("../modules/generation/build_generation_request.js"),
        import("../modules/novelai/novelai_request_defaults.js"),
        deps.assets.load_category !== undefined
          ? deps.assets.load_category("prompt_tag")
          : deps.assets.load().then((catalog) => catalog.prompt_tag),
      ]);
      const with_prompt_tags = await prompt_tag_injector(profile, prompt_tags);
      const request_id = RequestIdSchema.parse(crypto.randomUUID());
      const context = {
        request_id,
        generation_anchor: Sha256Schema.parse(await compute_generation_anchor(request_id)),
        model_id: profile.model_id ?? DEFAULT_NOVELAI_MODEL_ID,
      };
      if (edit.kind !== "inpaint") {
        return with_prompt_tags(build_novelai_edit_request(edit, context));
      }
      const runtime = await deps.novelai.load_runtime();
      return with_prompt_tags(
        build_novelai_edit_request(edit, {
          ...context,
          mask_asset_id: await runtime.store_input(edit.mask_png),
        }),
      );
    },
  };
}
