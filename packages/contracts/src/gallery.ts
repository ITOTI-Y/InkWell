import { z } from "zod";

import { ProviderSeedSchema } from "./providers/common.js";

export const GalleryImageGenerationMetadataSchema = z.strictObject({
  positive_prompt: z.string().max(12_000).optional(),
  negative_prompt: z.string().max(4_000).optional(),
  model_id: z.string().trim().min(1).max(200).optional(),
  seed: ProviderSeedSchema.optional(),
  steps: z.number().int().min(1).max(200).optional(),
  cfg_scale: z.number().min(0).max(100).optional(),
  sampler: z.string().trim().min(1).max(128).optional(),
});
export type GalleryImageGenerationMetadata = z.infer<typeof GalleryImageGenerationMetadataSchema>;

export const GalleryImageMetadataSchema = z.strictObject({
  note: z.string().max(4_000).optional(),
  tags: z.array(z.string().trim().min(1).max(64)).max(64).optional(),
  ...GalleryImageGenerationMetadataSchema.shape,
});
export type GalleryImageMetadata = z.infer<typeof GalleryImageMetadataSchema>;
