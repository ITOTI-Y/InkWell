import {
  MAX_COMFYUI_LORAS,
  resolve_novelai_model,
  type AssetId,
  type ImageGenerationRequest,
} from "@tavern-canvas/contracts";

import {
  DEFAULT_REFERENCE_IMG2IMG_STRENGTH,
  DEFAULT_REFERENCE_VIBE_STRENGTH,
} from "./default_prompt_templates.js";
import { join_prompt_parts } from "../prompt/tag_normalizer.js";
import type { CharacterReference, WardrobeCharacter } from "../wardrobe/wardrobe_library.js";
import type { LibraryLora } from "./library_match.js";

const MAX_LORA_TOKENS = 16;
const MAX_VIBES = 16;

export interface ReferenceImagePort {
  /** Keeps a legacy Base64 data URL's bytes readable as a provider input for the request's lifetime. */
  readonly store_reference: (data_url: string) => Promise<AssetId>;
  /** Optional resolver for content-addressed `image_blobs` sha256 references. */
  readonly store_reference_blob?: (sha256: string) => Promise<AssetId>;
}

export interface CharacterReferenceStrengthDefaults {
  readonly vibe_strength?: number;
  readonly img2img_strength?: number;
}

/**
 * Adds the LoRAs linked to these characters, with their trigger words, to an SD WebUI request or
 * to a ComfyUI request whose workflow takes LoRAs. Other providers have no LoRA field and are
 * returned unchanged.
 */
export function attach_character_loras(
  request: ImageGenerationRequest,
  characters: readonly WardrobeCharacter[],
  loras: readonly LibraryLora[],
): ImageGenerationRequest {
  if (request.provider_id !== "sd_webui" && request.provider_id !== "comfyui") {
    return request;
  }
  const ids = new Set(characters.map((character) => character.id));
  const linked = loras.filter((lora) => ids.has(lora.character_id) && lora.file_name !== "");
  if (linked.length === 0) {
    return request;
  }
  const trigger_words = linked.map((lora) => lora.trigger_words.replaceAll("，", ","));
  if (request.provider_id === "comfyui") {
    if (request.loras === undefined) {
      return request;
    }
    const taken = new Set(request.loras.map((lora) => lora.lora_name));
    return {
      ...request,
      prompt: join_prompt_parts([request.prompt, ...trigger_words]),
      loras: [
        ...request.loras,
        ...linked
          .filter((lora) => !taken.has(lora.file_name))
          .map((lora) => ({ lora_name: lora.file_name, strength: lora.weight })),
      ].slice(0, MAX_COMFYUI_LORAS),
    };
  }
  const tokens = [
    ...(request.lora_tokens ?? []),
    ...linked.map((lora) => ({ lora_id: lora.file_name, weight: lora.weight })),
  ].slice(0, MAX_LORA_TOKENS);
  return {
    ...request,
    prompt: join_prompt_parts([request.prompt, ...trigger_words]),
    lora_tokens: tokens,
  };
}

/**
 * Sends the reference images of these characters with a NovelAI text-to-image request, each the
 * way its character asks. Precise reference blends every image into one person and cannot be
 * combined with vibe transfer, so only the first such image is sent and vibes are dropped with it;
 * an image-to-image base takes the first character that asks for one. Uses the model does not
 * support are skipped.
 */
async function resolve_reference_asset_id(
  reference: CharacterReference,
  port: ReferenceImagePort,
): Promise<AssetId> {
  if (reference.image_sha256 !== undefined && port.store_reference_blob !== undefined) {
    return port.store_reference_blob(reference.image_sha256);
  }
  return port.store_reference(reference.image);
}

export async function attach_character_references(
  request: ImageGenerationRequest,
  characters: readonly WardrobeCharacter[],
  port: ReferenceImagePort,
  defaults: CharacterReferenceStrengthDefaults = {},
): Promise<ImageGenerationRequest> {
  if (request.provider_id !== "novelai" || request.action !== "generate") {
    return request;
  }
  const profile = resolve_novelai_model(request.model_id)?.profile;
  if (profile === undefined) {
    return request;
  }
  const default_vibe_strength = defaults.vibe_strength ?? DEFAULT_REFERENCE_VIBE_STRENGTH;
  const default_img2img_strength = defaults.img2img_strength ?? DEFAULT_REFERENCE_IMG2IMG_STRENGTH;
  const by_mode = (mode: string): readonly CharacterReference[] =>
    characters.flatMap((character) =>
      character.reference?.mode === mode ? [character.reference] : [],
    );
  const precise = profile.character_reference ? by_mode("precise").slice(0, 1) : [];
  const vibes =
    precise.length === 0 && profile.vibe_transfer !== "unsupported" ? by_mode("vibe") : [];
  const base = by_mode("img2img")[0];

  const character_references = await Promise.all(
    precise.map(async (reference) => ({
      asset_id: await resolve_reference_asset_id(reference, port),
      description: "character" as const,
      strength: reference.precise_strength ?? 1,
      fidelity: reference.precise_fidelity ?? 1,
      information_extracted: 1,
    })),
  );
  const vibe_references = [
    ...(precise.length === 0 ? (request.vibe_references ?? []) : []),
    ...(await Promise.all(
      vibes.map(async (reference) => ({
        asset_id: await resolve_reference_asset_id(reference, port),
        strength: reference.vibe_strength ?? default_vibe_strength,
        information_extracted: reference.information_extracted ?? 1,
      })),
    )),
  ].slice(0, MAX_VIBES);

  const { vibe_references: _dropped, ...rest } = request;
  const next = {
    ...rest,
    ...(vibe_references.length > 0 ? { vibe_references } : {}),
    ...(character_references.length > 0 ? { character_references } : {}),
  };
  if (base === undefined) {
    return next;
  }
  return {
    ...next,
    action: "img2img",
    image_asset_id: await resolve_reference_asset_id(base, port),
    strength: base.img2img_strength ?? default_img2img_strength,
    noise: base.img2img_noise ?? 0,
  };
}
