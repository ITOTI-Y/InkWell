import { z } from "zod";

import { AssetIdSchema, BaseImageGenerationRequestFields } from "./common.js";

export const OPENAI_IMAGE_KNOWN_MODEL_IDS = [
  "gpt-image-1",
  "gpt-image-1-mini",
  "gpt-image-1.5",
  "gpt-image-2",
  "gpt-image-2-2026-04-21",
  "chatgpt-image-latest",
] as const;
export type OpenAiImageKnownModelId = (typeof OPENAI_IMAGE_KNOWN_MODEL_IDS)[number];

export const OpenAiImageModelIdSchema = z.string().trim().min(1).max(200);
export type OpenAiImageModelId = z.infer<typeof OpenAiImageModelIdSchema>;

export const OpenAiImageSizeSchema = z.enum(["auto", "1024x1024", "1536x1024", "1024x1536"]);
export type OpenAiImageSize = z.infer<typeof OpenAiImageSizeSchema>;

export const OpenAiImageQualitySchema = z.enum(["auto", "low", "medium", "high"]);
export type OpenAiImageQuality = z.infer<typeof OpenAiImageQualitySchema>;

export const OpenAiImageBackgroundSchema = z.enum(["auto", "opaque", "transparent"]);
export type OpenAiImageBackground = z.infer<typeof OpenAiImageBackgroundSchema>;

export const OpenAiImageOutputFormatSchema = z.enum(["png", "jpeg", "webp"]);
export type OpenAiImageOutputFormat = z.infer<typeof OpenAiImageOutputFormatSchema>;

export const OpenAiImageDefaultsSchema = z
  .strictObject({
    size: OpenAiImageSizeSchema.default("auto"),
    quality: OpenAiImageQualitySchema.default("auto"),
    background: OpenAiImageBackgroundSchema.default("auto"),
    output_format: OpenAiImageOutputFormatSchema.default("png"),
    compression: z.number().int().min(0).max(100).optional(),
  })
  .check((context) => {
    if (context.value.output_format === "png" && context.value.compression !== undefined) {
      context.issues.push({
        code: "custom",
        input: context.value.compression,
        message: "compression applies only to jpeg and webp output",
        path: ["compression"],
      });
    }
  });
export type OpenAiImageDefaults = z.infer<typeof OpenAiImageDefaultsSchema>;

export const OpenAiImageRequestSchema = z
  .strictObject({
    provider_id: z.literal("openai_image"),
    ...BaseImageGenerationRequestFields,
    mode: z.enum(["generate", "edit"]),
    model_id: OpenAiImageModelIdSchema,
    size: OpenAiImageSizeSchema,
    quality: OpenAiImageQualitySchema,
    background: OpenAiImageBackgroundSchema,
    output_format: OpenAiImageOutputFormatSchema,
    compression: z.number().int().min(0).max(100).optional(),
    input_asset_ids: z.array(AssetIdSchema).max(16),
    mask_asset_id: AssetIdSchema.optional(),
  })
  .check((context) => {
    if (context.value.mode === "edit" && context.value.input_asset_ids.length === 0) {
      context.issues.push({
        code: "custom",
        input: context.value.input_asset_ids,
        message: "edit mode requires at least one input asset",
        path: ["input_asset_ids"],
      });
    }
    if (context.value.mode === "generate" && context.value.input_asset_ids.length > 0) {
      context.issues.push({
        code: "custom",
        input: context.value.input_asset_ids,
        message: "generate mode does not accept input assets",
        path: ["input_asset_ids"],
      });
    }
    if (context.value.mode === "generate" && context.value.mask_asset_id !== undefined) {
      context.issues.push({
        code: "custom",
        input: context.value.mask_asset_id,
        message: "generate mode does not accept a mask asset",
        path: ["mask_asset_id"],
      });
    }
    if (context.value.output_format === "png" && context.value.compression !== undefined) {
      context.issues.push({
        code: "custom",
        input: context.value.compression,
        message: "compression applies only to jpeg and webp output",
        path: ["compression"],
      });
    }
  });

export type OpenAiImageRequest = z.infer<typeof OpenAiImageRequestSchema>;
