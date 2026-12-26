import { z } from "zod";

import { AssetIdSchema, BaseImageGenerationRequestFields } from "./common.js";

export const GOOGLE_IMAGE_KNOWN_MODEL_IDS = [
  "gemini-2.5-flash-image",
  "gemini-3-pro-image-preview",
  "gemini-3-pro-image",
  "gemini-3.1-flash-image",
] as const;
export type GoogleImageKnownModelId = (typeof GOOGLE_IMAGE_KNOWN_MODEL_IDS)[number];

export const GoogleImageModelIdSchema = z.string().trim().min(1).max(200);
export type GoogleImageModelId = z.infer<typeof GoogleImageModelIdSchema>;

export const GoogleImageAspectRatioSchema = z.enum([
  "1:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "4:5",
  "5:4",
  "9:16",
  "16:9",
  "21:9",
]);
export type GoogleImageAspectRatio = z.infer<typeof GoogleImageAspectRatioSchema>;

export const GoogleImageSizeSchema = z.enum(["1K", "2K", "4K"]);
export type GoogleImageSize = z.infer<typeof GoogleImageSizeSchema>;

export const GoogleImageOutputMimeTypeSchema = z.enum(["image/png", "image/jpeg", "image/webp"]);
export type GoogleImageOutputMimeType = z.infer<typeof GoogleImageOutputMimeTypeSchema>;

export const GoogleImageDefaultsSchema = z.strictObject({
  aspect_ratio: GoogleImageAspectRatioSchema.default("1:1"),
  image_size: GoogleImageSizeSchema.default("1K"),
  output_mime_type: GoogleImageOutputMimeTypeSchema.default("image/png"),
});
export type GoogleImageDefaults = z.infer<typeof GoogleImageDefaultsSchema>;

export const GoogleImageRequestSchema = z.strictObject({
  provider_id: z.literal("google_image"),
  ...BaseImageGenerationRequestFields,
  model_id: GoogleImageModelIdSchema,
  reference_asset_ids: z.array(AssetIdSchema).max(14),
  aspect_ratio: GoogleImageAspectRatioSchema,
  image_size: GoogleImageSizeSchema,
  output_mime_type: GoogleImageOutputMimeTypeSchema,
});

export type GoogleImageRequest = z.infer<typeof GoogleImageRequestSchema>;
