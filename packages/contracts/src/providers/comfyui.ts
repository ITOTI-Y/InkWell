import { z } from "zod";

import {
  AssetIdSchema,
  BaseImageGenerationRequestFields,
  ProviderIdentifierSchema,
  ProviderSeedSchema,
} from "./common.js";

export const ComfyUiPlaceholderValueSchema = z.union([
  z.string().max(4_000),
  z.number(),
  z.boolean(),
]);

const ComfyUiPlaceholderValuesSchema = z
  .record(ProviderIdentifierSchema, ComfyUiPlaceholderValueSchema)
  .check((context) => {
    if (Object.keys(context.value).length > 64) {
      context.issues.push({
        code: "custom",
        input: context.value,
        message: "placeholder_values must contain at most 64 entries",
      });
    }
  });

const ComfyUiInputAssetBindingsSchema = z
  .record(ProviderIdentifierSchema, AssetIdSchema)
  .check((context) => {
    if (Object.keys(context.value).length > 16) {
      context.issues.push({
        code: "custom",
        input: context.value,
        message: "input_asset_bindings must contain at most 16 entries",
      });
    }
  });

/** A LoRA file as the server lists it, applied to the diffusion model at `strength`. */
export const ComfyUiLoraSchema = z.strictObject({
  lora_name: z.string().trim().min(1).max(512),
  strength: z.number().min(-10).max(10),
});
export type ComfyUiLora = z.infer<typeof ComfyUiLoraSchema>;

export const MAX_COMFYUI_LORAS = 64;

export const ComfyUiCharacterPromptModeSchema = z.enum(["sentence", "tags"]);
export type ComfyUiCharacterPromptMode = z.infer<typeof ComfyUiCharacterPromptModeSchema>;

/**
 * What a ComfyUI profile sets over the workflow's own values; an absent field keeps the workflow's
 * value. `loras` are loaded with every request made with the profile.
 */
export const ComfyUiDefaultsSchema = z.strictObject({
  steps: z.number().int().min(1).max(200).optional(),
  cfg: z.number().min(0).max(100).optional(),
  sampler_name: z.string().trim().min(1).max(128).optional(),
  scheduler: z.string().trim().min(1).max(128).optional(),
  model: z.string().trim().min(1).max(512).optional(),
  text_encoder: z.string().trim().min(1).max(512).optional(),
  vae: z.string().trim().min(1).max(512).optional(),
  loras: z.array(ComfyUiLoraSchema).max(MAX_COMFYUI_LORAS).optional(),
  character_prompt_mode: ComfyUiCharacterPromptModeSchema.default("sentence"),
});
export type ComfyUiDefaults = z.infer<typeof ComfyUiDefaultsSchema>;

export const ComfyUiRequestSchema = z
  .strictObject({
    provider_id: z.literal("comfyui"),
    ...BaseImageGenerationRequestFields,
    workflow_id: AssetIdSchema,
    placeholder_values: ComfyUiPlaceholderValuesSchema,
    input_asset_bindings: ComfyUiInputAssetBindingsSchema,
    output_node_ids: z.array(ProviderIdentifierSchema).min(1).max(16),
    seed: ProviderSeedSchema.optional(),
    /** Loaded in this order between the workflow's model and the node that samples from it. */
    loras: z.array(ComfyUiLoraSchema).max(MAX_COMFYUI_LORAS).optional(),
  })
  .check((context) => {
    if (new Set(context.value.output_node_ids).size !== context.value.output_node_ids.length) {
      context.issues.push({
        code: "custom",
        input: context.value.output_node_ids,
        message: "output_node_ids must not contain duplicates",
        path: ["output_node_ids"],
      });
    }
  });

export type ComfyUiRequest = z.infer<typeof ComfyUiRequestSchema>;
