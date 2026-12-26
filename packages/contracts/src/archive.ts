import { z } from "zod";

export const ARCHIVE_FORMAT = "tavern-canvas-archive" as const;
export const ARCHIVE_SCHEMA_VERSION = 1 as const;

export const ARCHIVE_RECORD_STORES = [
  "provider_profiles",
  "prompt_presets",
  "comfy_workflows",
  "novelai_vibes",
  "character_profiles",
  "outfit_profiles",
  "lora_profiles",
  "prompt_tag_presets",
  "creation_records",
  "opening_records",
  "settings_documents",
  "custom_vocabulary_tags",
  "image_records",
  "generation_jobs",
] as const;
export type ArchiveRecordStore = (typeof ARCHIVE_RECORD_STORES)[number];
export const ArchiveRecordStoreSchema = z.enum(ARCHIVE_RECORD_STORES);

/** Record stores accepted on import from older v3 archives and ignored after verification. */
export const LEGACY_ARCHIVE_RECORD_STORES = ["regex_rules"] as const;
export type LegacyArchiveRecordStore = (typeof LEGACY_ARCHIVE_RECORD_STORES)[number];

/** Record stores omitted by legacy v3 archives; always exported by current archives. */
export const OPTIONAL_ARCHIVE_RECORD_STORES = [
  "settings_documents",
  "custom_vocabulary_tags",
] as const satisfies readonly ArchiveRecordStore[];

export const ARCHIVE_EXCLUDED_SECRET_CATEGORIES = [
  "gateway_token",
  "provider_credentials",
  "logs",
  "support_bundles",
  "host_secrets",
] as const;
export type ArchiveExcludedSecretCategory = (typeof ARCHIVE_EXCLUDED_SECRET_CATEGORIES)[number];
export const ArchiveExcludedSecretCategorySchema = z.enum(ARCHIVE_EXCLUDED_SECRET_CATEGORIES);

const ArchiveRecordCountsSchema = z.strictObject({
  provider_profiles: z.number().int().nonnegative(),
  prompt_presets: z.number().int().nonnegative(),
  comfy_workflows: z.number().int().nonnegative(),
  novelai_vibes: z.number().int().nonnegative(),
  character_profiles: z.number().int().nonnegative(),
  outfit_profiles: z.number().int().nonnegative(),
  lora_profiles: z.number().int().nonnegative(),
  prompt_tag_presets: z.number().int().nonnegative(),
  creation_records: z.number().int().nonnegative(),
  opening_records: z.number().int().nonnegative(),
  image_records: z.number().int().nonnegative(),
  generation_jobs: z.number().int().nonnegative(),
  settings_documents: z.number().int().nonnegative().optional(),
  custom_vocabulary_tags: z.number().int().nonnegative().optional(),
  regex_rules: z.number().int().nonnegative().optional(),
});

export const ArchiveManifestSchema = z.strictObject({
  format: z.literal(ARCHIVE_FORMAT),
  schema_version: z.literal(ARCHIVE_SCHEMA_VERSION),
  extension_version: z.string().trim().min(1).max(64),
  created_at: z.iso.datetime({ offset: true }),
  record_counts: ArchiveRecordCountsSchema,
  asset_count: z.number().int().nonnegative(),
  excluded_secret_categories: z.array(ArchiveExcludedSecretCategorySchema),
});
export type ArchiveManifest = z.infer<typeof ArchiveManifestSchema>;

export const ArchiveChecksumEntrySchema = z.strictObject({
  sha256: z.string().regex(/^[a-f0-9]{64}$/u),
  byte_length: z.number().int().nonnegative(),
});
export type ArchiveChecksumEntry = z.infer<typeof ArchiveChecksumEntrySchema>;

export const ArchiveChecksumsSchema = z.record(z.string(), ArchiveChecksumEntrySchema);
export type ArchiveChecksums = z.infer<typeof ArchiveChecksumsSchema>;
