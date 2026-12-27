import { unwrap, type DBSchema as IdbDBSchema, type IDBPDatabase, type IDBPTransaction } from "idb";
import { ProviderErrorSchema } from "@tavern-canvas/contracts";
import { z } from "zod";

export const DATABASE_NAME = "tavern_canvas_v3" as const;
export const DATABASE_VERSION = 14 as const;
export const MAX_NAMESPACE_LENGTH = 128 as const;

export const ASSET_CATEGORIES = [
  "prompt_preset",
  "workflow",
  "vibe",
  "character",
  "outfit",
  "lora",
  "prompt_tag",
  "creation",
  "opening",
] as const;
export type AssetRecordCategory = (typeof ASSET_CATEGORIES)[number];
export const AssetRecordCategorySchema = z.enum(ASSET_CATEGORIES);

export const LEGACY_STORE_TO_ASSET_CATEGORY = {
  prompt_presets: "prompt_preset",
  comfy_workflows: "workflow",
  novelai_vibes: "vibe",
  character_profiles: "character",
  outfit_profiles: "outfit",
  lora_profiles: "lora",
  prompt_tag_presets: "prompt_tag",
  creation_records: "creation",
  opening_records: "opening",
} as const satisfies Record<string, AssetRecordCategory>;
export type LegacyAssetStoreName = keyof typeof LEGACY_STORE_TO_ASSET_CATEGORY;

interface StoreDefinition {
  readonly key_path: string;
  readonly indexes: readonly string[];
  /** The database version that first created the store. */
  readonly since_version: number;
  /** Upgrading from an earlier version empties the store. */
  readonly reset_version?: number;
}

export const STORE_DEFINITIONS = {
  provider_profiles: {
    key_path: "record_key",
    indexes: ["namespace", "provider_id", "updated_at"],
    since_version: 1,
  },
  assets: {
    key_path: "record_key",
    indexes: ["namespace", "category", "updated_at"],
    since_version: 13,
  },
  settings_documents: {
    key_path: "record_key",
    indexes: ["namespace", "updated_at"],
    since_version: 13,
  },
  custom_vocabulary_tags: {
    key_path: "record_key",
    indexes: ["namespace", "tag", "updated_at"],
    since_version: 13,
  },
  vocabulary_packages: {
    key_path: "record_key",
    indexes: ["namespace", "data_version", "state"],
    since_version: 1,
  },
  vocabulary_shards: {
    key_path: "record_key",
    indexes: ["namespace", "data_version", "kind"],
    since_version: 1,
  },
  vocabulary_source_files: {
    key_path: "url",
    indexes: [],
    since_version: 14,
  },
  image_records: {
    key_path: "record_key",
    indexes: ["namespace", "sha256", "created_at", "last_accessed_at", "pinned"],
    since_version: 1,
  },
  image_blobs: {
    key_path: "sha256",
    indexes: ["ref_count", "byte_length"],
    since_version: 1,
  },
  image_thumbnails: {
    key_path: "sha256",
    indexes: [],
    since_version: 10,
  },
  generation_jobs: {
    key_path: "record_key",
    indexes: ["namespace", "request_id", "request_digest", "state", "updated_at"],
    since_version: 1,
  },
  novelai_vibe_encodings: {
    key_path: "record_key",
    indexes: ["namespace", "updated_at"],
    since_version: 4,
  },
  provider_input_assets: {
    key_path: "record_key",
    indexes: ["namespace", "updated_at"],
    since_version: 4,
  },
} as const satisfies Record<string, StoreDefinition>;

/** Stores dropped from the schema; upgrades delete them from databases created before. */
const REMOVED_STORES = [
  "knowledge_entries",
  "vocabularies",
  "vocabulary_groups",
  "migration_journal",
  "legacy_preferences",
  "llm_connections",
  "regex_rules",
] as const;

interface LegacyAssetStoreMigration {
  readonly store_name: LegacyAssetStoreName;
  readonly category: AssetRecordCategory;
  readonly reset_version?: number;
}

const LEGACY_ASSET_STORE_MIGRATIONS: readonly LegacyAssetStoreMigration[] = [
  { store_name: "prompt_presets", category: "prompt_preset" },
  { store_name: "comfy_workflows", category: "workflow" },
  { store_name: "novelai_vibes", category: "vibe" },
  { store_name: "character_profiles", category: "character", reset_version: 9 },
  { store_name: "outfit_profiles", category: "outfit", reset_version: 9 },
  { store_name: "lora_profiles", category: "lora" },
  { store_name: "prompt_tag_presets", category: "prompt_tag" },
  { store_name: "creation_records", category: "creation" },
  { store_name: "opening_records", category: "opening" },
];

export type StoreName = keyof typeof STORE_DEFINITIONS;
export type NamespacedStoreName = Exclude<
  StoreName,
  "image_blobs" | "image_thumbnails" | "vocabulary_source_files"
>;
export type UuidNamespacedStoreName = Exclude<
  NamespacedStoreName,
  "assets" | "settings_documents" | "custom_vocabulary_tags"
>;
export type BusinessStoreName = Exclude<NamespacedStoreName, "generation_jobs">;

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

// `token(?!s)` excludes plural quantity fields such as `max_tokens` but still matches singular
// credential keys (apitoken, accesstoken, refreshtoken).
const secret_key_pattern =
  /(credential|secret|token(?!s)|authorization|auth|header|apikey|password|passwd|privatekey|accesskey|refreshtoken)/u;

function validate_and_clone_json(
  value: unknown,
  path: string,
  check_secrets: boolean,
  seen: WeakSet<object>,
): JsonValue {
  if (value === null || typeof value === "string" || typeof value === "boolean") {
    return value;
  }
  if (typeof value === "number") {
    if (Number.isFinite(value)) {
      return value;
    }
    throw new TypeError(`${path} must contain finite JSON numbers`);
  }
  if (typeof value !== "object") {
    throw new TypeError(`${path} must be JSON serializable`);
  }
  if (
    (typeof Blob !== "undefined" && value instanceof Blob) ||
    value instanceof ArrayBuffer ||
    value instanceof Date ||
    value instanceof Map ||
    value instanceof Set
  ) {
    throw new TypeError(`${path} must not contain structured non-JSON values`);
  }
  if (seen.has(value)) {
    throw new TypeError(`${path} must not contain cycles`);
  }
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const cloned = new Array<JsonValue>(value.length);
      for (let index = 0; index < value.length; index += 1) {
        cloned[index] = validate_and_clone_json(
          value[index],
          `${path}[${String(index)}]`,
          check_secrets,
          seen,
        );
      }
      return cloned;
    }
    const prototype: unknown = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new TypeError(`${path} must contain plain objects`);
    }
    const cloned: Record<string, JsonValue> = {};
    for (const key of Reflect.ownKeys(value)) {
      if (typeof key !== "string") {
        throw new TypeError(`${path} must not contain symbol keys`);
      }
      if (check_secrets) {
        const normalized_key = key.toLowerCase().replace(/[^a-z0-9]/gu, "");
        if (secret_key_pattern.test(normalized_key)) {
          throw new TypeError(`${path}.${key} contains a credential-like field`);
        }
      }
      cloned[key] = validate_and_clone_json(
        (value as Record<string, unknown>)[key],
        `${path}.${key}`,
        check_secrets,
        seen,
      );
    }
    return cloned;
  } finally {
    seen.delete(value);
  }
}

function is_valid_json_value(value: unknown): value is JsonValue {
  try {
    validate_and_clone_json(value, "payload", false, new WeakSet<object>());
    return true;
  } catch {
    return false;
  }
}

const json_value_schema: z.ZodType<JsonValue> = z.custom<JsonValue>(
  is_valid_json_value,
  "payload must be serializable JSON",
);

const uuid_pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;
export const UuidSchema = z.string().regex(uuid_pattern);
export type Uuid = z.infer<typeof UuidSchema>;

export const Sha256Schema = z.string().regex(/^[a-f0-9]{64}$/u);
export type Sha256 = z.infer<typeof Sha256Schema>;

export const TimestampSchema = z.iso.datetime({ offset: true });

export const NamespaceSchema = z
  .string()
  .min(1)
  .max(MAX_NAMESPACE_LENGTH)
  .refine((value) => value === value.trim(), "namespace must not have surrounding whitespace")
  .refine((value) => !value.includes("\u0000"), "namespace must not contain NUL");
export type Namespace = z.infer<typeof NamespaceSchema>;

const base_record_shape = {
  schema_version: z.literal(1),
  id: UuidSchema,
  namespace: NamespaceSchema,
  record_key: z.string().min(1),
  created_at: TimestampSchema,
  updated_at: TimestampSchema,
  payload: json_value_schema.optional(),
};

function namespaced_schema<T extends z.ZodRawShape>(shape: T) {
  return z.strictObject({ ...base_record_shape, ...shape });
}

const provider_id_schema = z.string().min(1).max(128);
const data_version_schema = z.union([z.number().int().nonnegative(), z.string().min(1).max(128)]);
const state_schema = z.string().min(1).max(64);
const kind_schema = z.string().min(1).max(128);

export const ProviderProfileSchema = namespaced_schema({
  provider_id: provider_id_schema,
});
export type ProviderProfile = z.infer<typeof ProviderProfileSchema>;

export const AssetRecordSchema = namespaced_schema({
  category: AssetRecordCategorySchema,
});
export type AssetRecord = z.infer<typeof AssetRecordSchema>;

export const PromptPresetSchema = namespaced_schema({});
export type PromptPreset = z.infer<typeof PromptPresetSchema>;

export const ComfyWorkflowSchema = namespaced_schema({});
export type ComfyWorkflow = z.infer<typeof ComfyWorkflowSchema>;

export const NovelAiVibeSchema = namespaced_schema({});
export type NovelAiVibe = z.infer<typeof NovelAiVibeSchema>;

export const CharacterProfileSchema = namespaced_schema({});
export type CharacterProfile = z.infer<typeof CharacterProfileSchema>;

export const OutfitProfileSchema = namespaced_schema({});
export type OutfitProfile = z.infer<typeof OutfitProfileSchema>;

export const LoraProfileSchema = namespaced_schema({});
export type LoraProfile = z.infer<typeof LoraProfileSchema>;

export const PromptTagPresetSchema = namespaced_schema({});
export type PromptTagPreset = z.infer<typeof PromptTagPresetSchema>;

/** A story, prompt or comic-strip creation from the Studio's create page, with its scenes. */
export const CreationRecordSchema = namespaced_schema({});
export type CreationRecord = z.infer<typeof CreationRecordSchema>;

/** An opening draft or an opening template from the Studio's opening page. */
export const OpeningRecordSchema = namespaced_schema({});
export type OpeningRecord = z.infer<typeof OpeningRecordSchema>;

export const SettingsDocumentKeySchema = z
  .string()
  .trim()
  .min(1)
  .max(128)
  .regex(
    /^[A-Za-z0-9._-]+$/u,
    "settings document key must contain only letters, digits, '.', '_' or '-'",
  );
export type SettingsDocumentKey = z.infer<typeof SettingsDocumentKeySchema>;

export const SettingsDocumentSchema = z.strictObject({
  schema_version: z.literal(1),
  key: SettingsDocumentKeySchema,
  namespace: NamespaceSchema,
  record_key: z.string().min(1),
  created_at: TimestampSchema,
  updated_at: TimestampSchema,
  payload: json_value_schema,
});
export type SettingsDocument = z.infer<typeof SettingsDocumentSchema>;

export const CustomVocabularyTagNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(256)
  .refine((value) => !value.includes("\u0000"), "tag must not contain NUL");
export type CustomVocabularyTagName = z.infer<typeof CustomVocabularyTagNameSchema>;

export const CustomVocabularyTagSchema = z.strictObject({
  schema_version: z.literal(1),
  namespace: NamespaceSchema,
  tag: CustomVocabularyTagNameSchema,
  record_key: z.string().min(1),
  translation: z.string().trim().max(512).optional(),
  aliases: z.array(z.string().trim().min(1).max(256)).max(32).default([]),
  category: z.string().trim().max(64).optional(),
  popularity: z.number().int().nonnegative().default(0),
  description: z.string().trim().max(4_096).optional(),
  created_at: TimestampSchema,
  updated_at: TimestampSchema,
});
export type CustomVocabularyTag = z.infer<typeof CustomVocabularyTagSchema>;

export const VocabularyPackageSchema = namespaced_schema({
  data_version: data_version_schema,
  state: state_schema,
});
export type VocabularyPackage = z.infer<typeof VocabularyPackageSchema>;

export const VocabularyShardSchema = namespaced_schema({
  data_version: data_version_schema,
  kind: kind_schema,
});
export type VocabularyShard = z.infer<typeof VocabularyShardSchema>;

/** Tags read from one downloaded vocabulary file, kept so that an unchanged file is not downloaded again. */
export const VocabularySourceFileSchema = z.strictObject({
  url: z.url(),
  /** The server's identifier for this version of the file. */
  version: z.string().min(1),
  /** The filter and column mapping the tags were read with. */
  options: z.string().min(1),
  /** Size of the tags before compression. */
  byte_length: z.number().int().positive(),
  gzip: z.instanceof(ArrayBuffer),
});
export type VocabularySourceFile = z.infer<typeof VocabularySourceFileSchema>;

export const NovelAiVibeEncodingSchema = namespaced_schema({
  image_sha256: Sha256Schema,
  model_id: z.string().min(1).max(128),
  information_extracted: z.number().min(0).max(1),
  encoding: z.string().min(1).max(40_000_000),
});
export type NovelAiVibeEncoding = z.infer<typeof NovelAiVibeEncodingSchema>;

export const ImageRecordSchema = namespaced_schema({
  sha256: Sha256Schema,
  last_accessed_at: TimestampSchema,
  pinned: z.boolean(),
});
export type ImageRecord = z.infer<typeof ImageRecordSchema>;

const image_blob_data_schema = z.custom<Blob | ArrayBuffer>(
  (value): value is Blob | ArrayBuffer =>
    (typeof Blob !== "undefined" && value instanceof Blob) || value instanceof ArrayBuffer,
  "expected a Blob or ArrayBuffer",
);

export const ImageBlobSchema = z.strictObject({
  sha256: Sha256Schema,
  ref_count: z.number().int().nonnegative(),
  byte_length: z.number().int().nonnegative(),
  blob: image_blob_data_schema,
});
export type ImageBlob = z.infer<typeof ImageBlobSchema>;

/** A small preview of an image blob, keyed by the full image's digest and deleted with it. */
export const ImageThumbnailSchema = z.strictObject({
  sha256: Sha256Schema,
  media_type: z.enum(["image/webp", "image/jpeg", "image/png"]),
  blob: image_blob_data_schema,
});
export type ImageThumbnail = z.infer<typeof ImageThumbnailSchema>;

// Provider inputs derived from gallery images (resized, padded or binarised). They live outside
// `image_records` so they never appear in the gallery and LRU eviction never counts them.
export const ProviderInputAssetSchema = namespaced_schema({
  media_type: z.enum(["image/png", "image/jpeg", "image/webp"]),
  byte_length: z.number().int().positive(),
  blob: image_blob_data_schema,
});
export type ProviderInputAsset = z.infer<typeof ProviderInputAssetSchema>;

const generation_arguments_schema = z.strictObject({
  generation_anchor: Sha256Schema,
  scene_description: z.string().trim().min(1).max(12_000),
  negative_constraints: z.string().trim().max(4_000).optional(),
  context_turns: z.number().int().min(0).max(12).optional(),
  style_preset_id: UuidSchema.optional(),
  image_count: z.number().int().min(1).max(4).optional(),
});

export const GenerationJobSchema = namespaced_schema({
  request_id: UuidSchema,
  request_digest: Sha256Schema,
  generation_anchor: Sha256Schema,
  source_anchor: Sha256Schema,
  chat_id: z.string().min(1).max(512),
  requested_swipe_id: z.number().int().nonnegative(),
  provider_id: provider_id_schema,
  arguments: generation_arguments_schema,
  state: z.enum([
    "queued",
    "preparing",
    "submitting",
    "running",
    "completed",
    "failed",
    "cancelled",
    "attached",
    "orphaned",
  ]),
  error: ProviderErrorSchema.nullable(),
  image_ids: z.array(UuidSchema),
  automatic: z.boolean().optional(),
});
export type GenerationJob = z.infer<typeof GenerationJobSchema>;

export type NamespacedRecord = {
  schema_version: 1;
  id: string;
  namespace: string;
  record_key: string;
  created_at: string;
  updated_at: string;
  payload?: JsonValue | undefined;
};

export type BusinessRecord =
  | ProviderProfile
  | AssetRecord
  | PromptPreset
  | ComfyWorkflow
  | NovelAiVibe
  | CharacterProfile
  | VocabularyPackage
  | VocabularyShard
  | ImageRecord
  | NovelAiVibeEncoding
  | ProviderInputAsset
  | OutfitProfile
  | LoraProfile
  | PromptTagPreset
  | CreationRecord
  | OpeningRecord;
export type ImageBlobRecord = ImageBlob;
export type ImageRecordRecord = ImageRecord;
export type GenerationJobRecord = GenerationJob;

export type RecordByStore = {
  provider_profiles: ProviderProfile;
  assets: AssetRecord;
  settings_documents: SettingsDocument;
  custom_vocabulary_tags: CustomVocabularyTag;
  vocabulary_packages: VocabularyPackage;
  vocabulary_shards: VocabularyShard;
  vocabulary_source_files: VocabularySourceFile;
  image_records: ImageRecord;
  image_blobs: ImageBlob;
  image_thumbnails: ImageThumbnail;
  generation_jobs: GenerationJob;
  novelai_vibe_encodings: NovelAiVibeEncoding;
  provider_input_assets: ProviderInputAsset;
};

export interface DBSchema extends IdbDBSchema {
  provider_profiles: {
    key: string;
    value: ProviderProfile;
    indexes: {
      namespace: IDBValidKey;
      provider_id: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
  assets: {
    key: string;
    value: AssetRecord;
    indexes: {
      namespace: IDBValidKey;
      category: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
  settings_documents: {
    key: string;
    value: SettingsDocument;
    indexes: {
      namespace: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
  custom_vocabulary_tags: {
    key: string;
    value: CustomVocabularyTag;
    indexes: {
      namespace: IDBValidKey;
      tag: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
  vocabulary_packages: {
    key: string;
    value: VocabularyPackage;
    indexes: {
      namespace: IDBValidKey;
      data_version: IDBValidKey;
      state: IDBValidKey;
    };
  };
  vocabulary_shards: {
    key: string;
    value: VocabularyShard;
    indexes: {
      namespace: IDBValidKey;
      data_version: IDBValidKey;
      kind: IDBValidKey;
    };
  };
  vocabulary_source_files: {
    key: string;
    value: VocabularySourceFile;
  };
  image_records: {
    key: string;
    value: ImageRecord;
    indexes: {
      namespace: IDBValidKey;
      sha256: IDBValidKey;
      created_at: IDBValidKey;
      last_accessed_at: IDBValidKey;
      pinned: IDBValidKey;
    };
  };
  image_blobs: {
    key: string;
    value: ImageBlob;
    indexes: {
      ref_count: IDBValidKey;
      byte_length: IDBValidKey;
    };
  };
  image_thumbnails: {
    key: string;
    value: ImageThumbnail;
  };
  generation_jobs: {
    key: string;
    value: GenerationJob;
    indexes: {
      namespace: IDBValidKey;
      request_id: IDBValidKey;
      request_digest: IDBValidKey;
      state: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
  novelai_vibe_encodings: {
    key: string;
    value: NovelAiVibeEncoding;
    indexes: {
      namespace: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
  provider_input_assets: {
    key: string;
    value: ProviderInputAsset;
    indexes: {
      namespace: IDBValidKey;
      updated_at: IDBValidKey;
    };
  };
}

export const RECORD_SCHEMAS: {
  [Store in UuidNamespacedStoreName]: z.ZodType<RecordByStore[Store]>;
} = {
  provider_profiles: ProviderProfileSchema,
  vocabulary_packages: VocabularyPackageSchema,
  vocabulary_shards: VocabularyShardSchema,
  image_records: ImageRecordSchema,
  generation_jobs: GenerationJobSchema,
  novelai_vibe_encodings: NovelAiVibeEncodingSchema,
  provider_input_assets: ProviderInputAssetSchema,
};

export const IMAGE_BLOB_SCHEMA: z.ZodType<ImageBlob> = ImageBlobSchema;

export function parse_json_value(value: unknown): JsonValue {
  return validate_and_clone_json(value, "payload", false, new WeakSet<object>());
}

export function parse_safe_provider_payload(payload: unknown): JsonValue {
  return validate_and_clone_json(payload, "payload", true, new WeakSet<object>());
}

export function assert_safe_provider_payload(payload: unknown): void {
  validate_and_clone_json(payload, "payload", true, new WeakSet<object>());
}

export function validate_record_key(namespace: string, id: string, record_key: string): void {
  NamespaceSchema.parse(namespace);
  UuidSchema.parse(id);
  if (record_key !== `${namespace}:${id}`) {
    throw new TypeError("record_key must equal namespace + ':' + id");
  }
}

export function validate_asset_record_key(
  namespace: string,
  category: AssetRecordCategory,
  id: string,
  record_key: string,
): void {
  NamespaceSchema.parse(namespace);
  AssetRecordCategorySchema.parse(category);
  UuidSchema.parse(id);
  if (record_key !== `${namespace}:${category}:${id}`) {
    throw new TypeError("record_key must equal namespace + ':' + category + ':' + id");
  }
}

export function validate_settings_document_key(
  namespace: string,
  key: string,
  record_key: string,
): void {
  NamespaceSchema.parse(namespace);
  SettingsDocumentKeySchema.parse(key);
  if (record_key !== `${namespace}:${key}`) {
    throw new TypeError("record_key must equal namespace + ':' + key");
  }
}

export function validate_custom_vocabulary_tag_key(
  namespace: string,
  tag: string,
  record_key: string,
): void {
  NamespaceSchema.parse(namespace);
  const parsed_tag = CustomVocabularyTagNameSchema.parse(tag);
  if (record_key !== `${namespace}:${parsed_tag}`) {
    throw new TypeError("record_key must equal namespace + ':' + tag");
  }
}

function build_migrated_asset_row(
  raw_row: unknown,
  category: AssetRecordCategory,
): Record<string, unknown> | null {
  if (typeof raw_row !== "object" || raw_row === null || Array.isArray(raw_row)) {
    return null;
  }
  const row = raw_row as Record<string, unknown>;
  const namespace = row.namespace;
  const id = row.id;
  const record_key =
    typeof namespace === "string" && typeof id === "string"
      ? `${namespace}:${category}:${id}`
      : typeof row.record_key === "string" && row.record_key.length > 0
        ? `${category}:${row.record_key}`
        : null;
  if (record_key === null) {
    return null;
  }
  return {
    ...row,
    category,
    record_key,
  };
}

export function upgrade_database(
  database: IDBPDatabase<DBSchema>,
  old_version: number,
  _new_version: number | null,
  transaction: IDBPTransaction<DBSchema, StoreName[], "versionchange">,
  _event: IDBVersionChangeEvent,
): void {
  if (old_version >= DATABASE_VERSION) {
    return;
  }
  for (const store_name of REMOVED_STORES) {
    if (database.objectStoreNames.contains(store_name as never)) {
      database.deleteObjectStore(store_name as never);
    }
  }
  for (const [store_name, definition] of Object.entries(STORE_DEFINITIONS) as [
    StoreName,
    StoreDefinition,
  ][]) {
    const exists = database.objectStoreNames.contains(store_name);
    // Only an explicit reset_version drops rows; it marks a release whose rows the code can no longer read.
    const reset = exists && (definition.reset_version ?? 0) > old_version;
    if (reset) {
      database.deleteObjectStore(store_name);
    }
    if (!exists || reset) {
      const store = database.createObjectStore(store_name, { keyPath: definition.key_path });
      for (const index_name of definition.indexes) {
        store.createIndex(index_name as never, index_name);
      }
      continue;
    }
    const store = transaction.objectStore(store_name);
    for (const index_name of definition.indexes) {
      if (!store.indexNames.contains(index_name as never)) {
        store.createIndex(index_name as never, index_name);
      }
    }
  }

  const stores_to_migrate: LegacyAssetStoreMigration[] = [];
  for (const legacy of LEGACY_ASSET_STORE_MIGRATIONS) {
    if (!database.objectStoreNames.contains(legacy.store_name as never)) {
      continue;
    }
    if ((legacy.reset_version ?? 0) > old_version) {
      database.deleteObjectStore(legacy.store_name as never);
      continue;
    }
    stores_to_migrate.push(legacy);
  }

  if (stores_to_migrate.length === 0) {
    return;
  }

  const raw_database = unwrap(database);
  const raw_transaction = unwrap(transaction);
  const raw_assets_store = raw_transaction.objectStore("assets");
  let remaining = stores_to_migrate.length;

  for (const legacy of stores_to_migrate) {
    const legacy_store = raw_transaction.objectStore(legacy.store_name);
    const read_request = legacy_store.getAll();
    read_request.onsuccess = () => {
      try {
        const rows = read_request.result as readonly unknown[];
        for (const row of rows) {
          const migrated = build_migrated_asset_row(row, legacy.category);
          if (migrated !== null) {
            raw_assets_store.put(migrated);
          }
        }
        remaining -= 1;
        if (remaining === 0) {
          for (const migrated_legacy of stores_to_migrate) {
            if (raw_database.objectStoreNames.contains(migrated_legacy.store_name)) {
              raw_database.deleteObjectStore(migrated_legacy.store_name);
            }
          }
        }
      } catch {
        raw_transaction.abort();
      }
    };
    read_request.onerror = () => {
      raw_transaction.abort();
    };
  }
}
