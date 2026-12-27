import type { IDBPDatabase } from "idb";

import {
  type AssetRecord,
  type AssetRecordCategory,
  AssetRecordCategorySchema,
  AssetRecordSchema,
  type CharacterProfile,
  type ComfyWorkflow,
  type CreationRecord,
  type CustomVocabularyTag,
  CustomVocabularyTagNameSchema,
  CustomVocabularyTagSchema,
  type DBSchema,
  type ImageBlob,
  ImageBlobSchema,
  type JsonValue,
  type LoraProfile,
  type NamespacedRecord,
  NamespaceSchema,
  type NovelAiVibe,
  type NovelAiVibeEncoding,
  NovelAiVibeEncodingSchema,
  type OpeningRecord,
  type OutfitProfile,
  parse_json_value,
  type PromptPreset,
  type PromptTagPreset,
  type ProviderInputAsset,
  ProviderInputAssetSchema,
  type ProviderProfile,
  ProviderProfileSchema,
  type SettingsDocument,
  SettingsDocumentKeySchema,
  SettingsDocumentSchema,
  Sha256Schema,
  type StoreName,
  UuidSchema,
  validate_asset_record_key,
  validate_custom_vocabulary_tag_key,
  validate_settings_document_key,
  type VocabularyPackage,
  VocabularyPackageSchema,
  type VocabularyShard,
  type VocabularySourceFile,
  VocabularyShardSchema,
  VocabularySourceFileSchema,
} from "../database_schema.js";
import { type ImageRecordUnion, ImageRecordUnionSchema } from "../images/image_schema.js";
import {
  IndexedDbRepository,
  RepositoryDuplicateError,
  RepositoryNotFoundError,
  type Repository,
  RepositoryValidationError,
} from "../repository.js";
import { type StorageTransaction, type StorageWriteTransaction } from "../transaction.js";
import { GenerationJobRepository } from "./job_repository.js";

function is_constraint_error(error: unknown): boolean {
  return error instanceof Error && error.name === "ConstraintError";
}

function assert_plain_record(value: unknown, message: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new RepositoryValidationError(message);
  }
  if (Object.getOwnPropertySymbols(value).length > 0) {
    throw new RepositoryValidationError(message);
  }
  return value as Record<string, unknown>;
}

function strip_payload(source: Record<string, unknown>): Record<string, unknown> {
  const envelope: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (key !== "payload") {
      envelope[key] = value;
    }
  }
  return envelope;
}

async function run_read<T>(
  database: IDBPDatabase<DBSchema>,
  store_name: StoreName,
  transaction: StorageTransaction | undefined,
  callback: (active_transaction: StorageTransaction) => Promise<T>,
): Promise<T> {
  if (transaction !== undefined) {
    return callback(transaction);
  }
  const created_transaction = database.transaction(store_name, "readonly");
  try {
    const result = await callback(created_transaction);
    await created_transaction.done;
    return result;
  } catch (error) {
    try {
      await created_transaction.done;
    } catch {
      // Preserve the request or validation error.
    }
    throw error;
  }
}

async function run_write<T>(
  database: IDBPDatabase<DBSchema>,
  store_name: StoreName,
  transaction: StorageTransaction | undefined,
  callback: (active_transaction: StorageWriteTransaction) => Promise<T>,
): Promise<T> {
  if (transaction !== undefined) {
    if (transaction.mode === "readonly") {
      throw new TypeError("A readwrite transaction is required for this repository method");
    }
    return callback(transaction as StorageWriteTransaction);
  }
  const created_transaction = database.transaction(store_name, "readwrite");
  try {
    const result = await callback(created_transaction);
    await created_transaction.done;
    return result;
  } catch (error) {
    try {
      created_transaction.abort();
    } catch {
      // The transaction may already be inactive; its completion promise remains authoritative.
    }
    try {
      await created_transaction.done;
    } catch {
      // Preserve the original repository error.
    }
    throw error;
  }
}

export class ProviderProfileRepository extends IndexedDbRepository<
  "provider_profiles",
  ProviderProfile
> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "provider_profiles", ProviderProfileSchema, true);
  }
}

/** Unified IndexedDB repository for all 9 JSON asset categories stored in `assets`. */
export class AssetRepository {
  constructor(private readonly database: IDBPDatabase<DBSchema>) {}

  async get(
    namespace: string,
    category: AssetRecordCategory,
    id: string,
    transaction?: StorageTransaction,
  ): Promise<AssetRecord | null> {
    const record_key = this.record_key(namespace, category, id);
    return run_read(this.database, "assets", transaction, async (active_transaction) => {
      const raw = await active_transaction.objectStore("assets").get(record_key);
      if (raw === undefined) {
        return null;
      }
      return this.validate_loaded(raw);
    });
  }

  async list(
    namespace: string,
    category?: AssetRecordCategory,
    transaction?: StorageTransaction,
  ): Promise<AssetRecord[]> {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const valid_category =
      category === undefined ? undefined : AssetRecordCategorySchema.parse(category);
    return run_read(this.database, "assets", transaction, async (active_transaction) => {
      const raw_records = (await active_transaction
        .objectStore("assets")
        .index("namespace")
        .getAll(valid_namespace)) as readonly unknown[];
      const records: AssetRecord[] = [];
      for (const raw of raw_records) {
        if (
          valid_category !== undefined &&
          typeof raw === "object" &&
          raw !== null &&
          (raw as { category?: unknown }).category !== valid_category
        ) {
          continue;
        }
        records.push(this.validate_loaded(raw));
      }
      records.sort((left, right) => {
        if (left.category !== right.category) {
          return left.category < right.category ? -1 : 1;
        }
        return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
      });
      return records;
    });
  }

  async create(
    namespace: string,
    record: AssetRecord,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(this.database, "assets", transaction, async (active_transaction) => {
      try {
        await active_transaction.objectStore("assets").add(valid_record);
      } catch (error) {
        if (is_constraint_error(error)) {
          throw new RepositoryDuplicateError("assets", valid_record.record_key);
        }
        throw error;
      }
    });
  }

  async update(
    namespace: string,
    record: AssetRecord,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(this.database, "assets", transaction, async (active_transaction) => {
      const store = active_transaction.objectStore("assets");
      const existing = await store.get(valid_record.record_key);
      if (existing === undefined) {
        throw new RepositoryNotFoundError("assets", valid_record.record_key);
      }
      this.validate_loaded(existing);
      await store.put(valid_record);
    });
  }

  async put(
    namespace: string,
    record: AssetRecord,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(this.database, "assets", transaction, async (active_transaction) => {
      await active_transaction.objectStore("assets").put(valid_record);
    });
  }

  async delete(
    namespace: string,
    category: AssetRecordCategory,
    id: string,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const record_key = this.record_key(namespace, category, id);
    await run_write(this.database, "assets", transaction, async (active_transaction) => {
      await active_transaction.objectStore("assets").delete(record_key);
    });
  }

  private record_key(namespace: string, category: AssetRecordCategory, id: string): string {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const valid_category = AssetRecordCategorySchema.parse(category);
    const valid_id = UuidSchema.parse(id);
    return `${valid_namespace}:${valid_category}:${valid_id}`;
  }

  private prepare_record(namespace: string, record: AssetRecord): AssetRecord {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const source = assert_plain_record(record, "Asset record must be a plain object");
    if (source.namespace !== undefined && source.namespace !== valid_namespace) {
      throw new RepositoryValidationError("Record namespace does not match the method namespace");
    }
    const valid_category = AssetRecordCategorySchema.safeParse(source.category);
    if (!valid_category.success) {
      throw new RepositoryValidationError("Asset category is invalid", valid_category.error.issues);
    }
    const valid_id = UuidSchema.safeParse(source.id);
    if (!valid_id.success) {
      throw new RepositoryValidationError("Record id must be a UUID", valid_id.error.issues);
    }
    const record_key = `${valid_namespace}:${valid_category.data}:${valid_id.data}`;
    if (source.record_key !== undefined && source.record_key !== record_key) {
      throw new RepositoryValidationError("Record key does not match namespace, category, and id");
    }
    let payload: JsonValue | undefined;
    const has_payload = Object.hasOwn(source, "payload");
    if (has_payload) {
      if (source.payload === undefined) {
        throw new RepositoryValidationError("Payload must be serializable JSON");
      }
      try {
        payload = parse_json_value(source.payload);
      } catch (error) {
        throw new RepositoryValidationError(
          error instanceof Error ? error.message : "Payload must be serializable JSON",
        );
      }
    }
    const envelope = strip_payload(source);
    envelope.namespace = valid_namespace;
    envelope.record_key = record_key;
    const parsed = AssetRecordSchema.safeParse(envelope);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Asset record failed schema validation",
        parsed.error.issues,
      );
    }
    validate_asset_record_key(
      parsed.data.namespace,
      parsed.data.category,
      parsed.data.id,
      parsed.data.record_key,
    );
    return has_payload && payload !== undefined ? { ...parsed.data, payload } : parsed.data;
  }

  private validate_loaded(raw: unknown): AssetRecord {
    const source = assert_plain_record(raw, "Stored asset record must be a plain object");
    let payload: JsonValue | undefined;
    const has_payload = Object.hasOwn(source, "payload");
    if (has_payload) {
      if (source.payload === undefined) {
        throw new RepositoryValidationError("Stored payload must be serializable JSON");
      }
      try {
        payload = parse_json_value(source.payload);
      } catch (error) {
        throw new RepositoryValidationError(
          error instanceof Error ? error.message : "Stored payload must be serializable JSON",
        );
      }
    }
    const envelope = has_payload ? strip_payload(source) : source;
    const parsed = AssetRecordSchema.safeParse(envelope);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Stored asset record failed schema validation",
        parsed.error.issues,
      );
    }
    try {
      validate_asset_record_key(
        parsed.data.namespace,
        parsed.data.category,
        parsed.data.id,
        parsed.data.record_key,
      );
    } catch (error) {
      throw new RepositoryValidationError(
        error instanceof Error
          ? error.message
          : "Stored asset record failed derived-key validation",
      );
    }
    return has_payload && payload !== undefined ? { ...parsed.data, payload } : parsed.data;
  }
}

/** Category-scoped facade backed by the unified `assets` store, preserving the legacy Repository<TRecord> contract. */
export class CategoryAssetRepository<
  TRecord extends NamespacedRecord,
> implements Repository<TRecord> {
  private readonly assets: AssetRepository;

  constructor(
    database: IDBPDatabase<DBSchema>,
    private readonly category: AssetRecordCategory,
  ) {
    this.assets = new AssetRepository(database);
  }

  async get(
    namespace: string,
    id: string,
    transaction?: StorageTransaction,
  ): Promise<TRecord | null> {
    const record = await this.assets.get(namespace, this.category, id, transaction);
    return record === null ? null : this.from_asset(record);
  }

  async list(namespace: string, transaction?: StorageTransaction): Promise<TRecord[]> {
    const records = await this.assets.list(namespace, this.category, transaction);
    return records.map((record) => this.from_asset(record));
  }

  async create(
    namespace: string,
    record: TRecord,
    transaction?: StorageTransaction,
  ): Promise<void> {
    await this.assets.create(namespace, this.to_asset(namespace, record), transaction);
  }

  async update(
    namespace: string,
    record: TRecord,
    transaction?: StorageTransaction,
  ): Promise<void> {
    await this.assets.update(namespace, this.to_asset(namespace, record), transaction);
  }

  async put(namespace: string, record: TRecord, transaction?: StorageTransaction): Promise<void> {
    await this.assets.put(namespace, this.to_asset(namespace, record), transaction);
  }

  async delete(namespace: string, id: string, transaction?: StorageTransaction): Promise<void> {
    await this.assets.delete(namespace, this.category, id, transaction);
  }

  private to_asset(namespace: string, record: TRecord): AssetRecord {
    const source = assert_plain_record(record, "Record must be a plain object");
    const valid_namespace = NamespaceSchema.parse(namespace);
    if (source.namespace !== undefined && source.namespace !== valid_namespace) {
      throw new RepositoryValidationError("Record namespace does not match the method namespace");
    }
    const valid_id = UuidSchema.safeParse(source.id);
    if (!valid_id.success) {
      throw new RepositoryValidationError("Record id must be a UUID", valid_id.error.issues);
    }
    const expected_legacy_key = `${valid_namespace}:${valid_id.data}`;
    if (source.record_key !== undefined && source.record_key !== expected_legacy_key) {
      throw new RepositoryValidationError("Record key does not match namespace and id");
    }
    const asset: Record<string, unknown> = {
      ...source,
      namespace: valid_namespace,
      category: this.category,
      record_key: `${valid_namespace}:${this.category}:${valid_id.data}`,
    };
    return asset as AssetRecord;
  }

  private from_asset(asset: AssetRecord): TRecord {
    const record: NamespacedRecord = {
      schema_version: asset.schema_version,
      id: asset.id,
      namespace: asset.namespace,
      record_key: `${asset.namespace}:${asset.id}`,
      created_at: asset.created_at,
      updated_at: asset.updated_at,
      ...(asset.payload === undefined ? {} : { payload: asset.payload }),
    };
    return record as TRecord;
  }
}

export class PromptPresetRepository extends CategoryAssetRepository<PromptPreset> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "prompt_preset");
  }
}

export class ComfyWorkflowRepository extends CategoryAssetRepository<ComfyWorkflow> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "workflow");
  }
}

export class NovelAiVibeRepository extends CategoryAssetRepository<NovelAiVibe> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "vibe");
  }
}

export class CharacterProfileRepository extends CategoryAssetRepository<CharacterProfile> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "character");
  }
}

export class OutfitProfileRepository extends CategoryAssetRepository<OutfitProfile> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "outfit");
  }
}

export class PromptTagPresetRepository extends CategoryAssetRepository<PromptTagPreset> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "prompt_tag");
  }
}

export class CreationRecordRepository extends CategoryAssetRepository<CreationRecord> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "creation");
  }
}

export class OpeningRecordRepository extends CategoryAssetRepository<OpeningRecord> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "opening");
  }
}

export class LoraProfileRepository extends CategoryAssetRepository<LoraProfile> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "lora");
  }
}

/** Stores large settings documents (full settings payload, worldbook slims) keyed by `namespace:key`. */
export class SettingsDocumentRepository {
  constructor(private readonly database: IDBPDatabase<DBSchema>) {}

  async get(
    namespace: string,
    key: string,
    transaction?: StorageTransaction,
  ): Promise<SettingsDocument | null> {
    const record_key = this.record_key(namespace, key);
    return run_read(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        const raw = await active_transaction.objectStore("settings_documents").get(record_key);
        if (raw === undefined) {
          return null;
        }
        return this.validate_loaded(raw);
      },
    );
  }

  async list(namespace: string, transaction?: StorageTransaction): Promise<SettingsDocument[]> {
    const valid_namespace = NamespaceSchema.parse(namespace);
    return run_read(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        const raw_records = await active_transaction
          .objectStore("settings_documents")
          .index("namespace")
          .getAll(valid_namespace);
        const records = raw_records.map((raw) => this.validate_loaded(raw));
        records.sort((left, right) => (left.key < right.key ? -1 : left.key > right.key ? 1 : 0));
        return records;
      },
    );
  }

  async create(
    namespace: string,
    record: SettingsDocument,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        try {
          await active_transaction.objectStore("settings_documents").add(valid_record);
        } catch (error) {
          if (is_constraint_error(error)) {
            throw new RepositoryDuplicateError("settings_documents", valid_record.record_key);
          }
          throw error;
        }
      },
    );
  }

  async update(
    namespace: string,
    record: SettingsDocument,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        const store = active_transaction.objectStore("settings_documents");
        const existing = await store.get(valid_record.record_key);
        if (existing === undefined) {
          throw new RepositoryNotFoundError("settings_documents", valid_record.record_key);
        }
        this.validate_loaded(existing);
        await store.put(valid_record);
      },
    );
  }

  async put(
    namespace: string,
    record: SettingsDocument,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        await active_transaction.objectStore("settings_documents").put(valid_record);
      },
    );
  }

  async upsert(
    namespace: string,
    key: string,
    payload: JsonValue,
    now = new Date().toISOString(),
    transaction?: StorageTransaction,
  ): Promise<SettingsDocument> {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const valid_key = SettingsDocumentKeySchema.parse(key);
    return run_write(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        const store = active_transaction.objectStore("settings_documents");
        const record_key = `${valid_namespace}:${valid_key}`;
        const existing = await store.get(record_key);
        const created_at = existing !== undefined ? this.validate_loaded(existing).created_at : now;
        const record = this.prepare_record(valid_namespace, {
          schema_version: 1,
          key: valid_key,
          namespace: valid_namespace,
          record_key,
          created_at,
          updated_at: now,
          payload,
        });
        await store.put(record);
        return record;
      },
    );
  }

  async delete(namespace: string, key: string, transaction?: StorageTransaction): Promise<void> {
    const record_key = this.record_key(namespace, key);
    await run_write(
      this.database,
      "settings_documents",
      transaction,
      async (active_transaction) => {
        await active_transaction.objectStore("settings_documents").delete(record_key);
      },
    );
  }

  private record_key(namespace: string, key: string): string {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const valid_key = SettingsDocumentKeySchema.parse(key);
    return `${valid_namespace}:${valid_key}`;
  }

  private prepare_record(namespace: string, record: SettingsDocument): SettingsDocument {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const source = assert_plain_record(record, "Settings document must be a plain object");
    if (source.namespace !== undefined && source.namespace !== valid_namespace) {
      throw new RepositoryValidationError("Document namespace does not match the method namespace");
    }
    const valid_key = SettingsDocumentKeySchema.safeParse(source.key);
    if (!valid_key.success) {
      throw new RepositoryValidationError("Document key is invalid", valid_key.error.issues);
    }
    const record_key = `${valid_namespace}:${valid_key.data}`;
    if (source.record_key !== undefined && source.record_key !== record_key) {
      throw new RepositoryValidationError("Record key does not match namespace and key");
    }
    if (!Object.hasOwn(source, "payload") || source.payload === undefined) {
      throw new RepositoryValidationError("Settings document payload must be serializable JSON");
    }
    let payload: JsonValue;
    try {
      payload = parse_json_value(source.payload);
    } catch (error) {
      throw new RepositoryValidationError(
        error instanceof Error
          ? error.message
          : "Settings document payload must be serializable JSON",
      );
    }
    const envelope = strip_payload(source);
    envelope.namespace = valid_namespace;
    envelope.key = valid_key.data;
    envelope.record_key = record_key;
    envelope.payload = null;
    const parsed = SettingsDocumentSchema.safeParse(envelope);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Settings document failed schema validation",
        parsed.error.issues,
      );
    }
    validate_settings_document_key(parsed.data.namespace, parsed.data.key, parsed.data.record_key);
    return { ...parsed.data, payload };
  }

  private validate_loaded(raw: unknown): SettingsDocument {
    const source = assert_plain_record(raw, "Stored settings document must be a plain object");
    if (!Object.hasOwn(source, "payload") || source.payload === undefined) {
      throw new RepositoryValidationError("Stored settings document payload is missing");
    }
    let payload: JsonValue;
    try {
      payload = parse_json_value(source.payload);
    } catch (error) {
      throw new RepositoryValidationError(
        error instanceof Error ? error.message : "Stored settings document payload must be JSON",
      );
    }
    const envelope = strip_payload(source);
    envelope.payload = null;
    const parsed = SettingsDocumentSchema.safeParse(envelope);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Stored settings document failed schema validation",
        parsed.error.issues,
      );
    }
    try {
      validate_settings_document_key(
        parsed.data.namespace,
        parsed.data.key,
        parsed.data.record_key,
      );
    } catch (error) {
      throw new RepositoryValidationError(
        error instanceof Error ? error.message : "Stored settings document failed key validation",
      );
    }
    return { ...parsed.data, payload };
  }
}

/** Stores user custom vocabulary tags and translation overrides keyed by `namespace:tag`. */
export class CustomVocabularyTagRepository {
  constructor(private readonly database: IDBPDatabase<DBSchema>) {}

  async get(
    namespace: string,
    tag: string,
    transaction?: StorageTransaction,
  ): Promise<CustomVocabularyTag | null> {
    const record_key = this.record_key(namespace, tag);
    return run_read(
      this.database,
      "custom_vocabulary_tags",
      transaction,
      async (active_transaction) => {
        const raw = await active_transaction.objectStore("custom_vocabulary_tags").get(record_key);
        if (raw === undefined) {
          return null;
        }
        return this.validate_loaded(raw);
      },
    );
  }

  async list(namespace: string, transaction?: StorageTransaction): Promise<CustomVocabularyTag[]> {
    const valid_namespace = NamespaceSchema.parse(namespace);
    return run_read(
      this.database,
      "custom_vocabulary_tags",
      transaction,
      async (active_transaction) => {
        const raw_records = await active_transaction
          .objectStore("custom_vocabulary_tags")
          .index("namespace")
          .getAll(valid_namespace);
        const records = raw_records.map((raw) => this.validate_loaded(raw));
        records.sort((left, right) => (left.tag < right.tag ? -1 : left.tag > right.tag ? 1 : 0));
        return records;
      },
    );
  }

  async create(
    namespace: string,
    record: CustomVocabularyTag,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(
      this.database,
      "custom_vocabulary_tags",
      transaction,
      async (active_transaction) => {
        try {
          await active_transaction.objectStore("custom_vocabulary_tags").add(valid_record);
        } catch (error) {
          if (is_constraint_error(error)) {
            throw new RepositoryDuplicateError("custom_vocabulary_tags", valid_record.record_key);
          }
          throw error;
        }
      },
    );
  }

  async update(
    namespace: string,
    record: CustomVocabularyTag,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(
      this.database,
      "custom_vocabulary_tags",
      transaction,
      async (active_transaction) => {
        const store = active_transaction.objectStore("custom_vocabulary_tags");
        const existing = await store.get(valid_record.record_key);
        if (existing === undefined) {
          throw new RepositoryNotFoundError("custom_vocabulary_tags", valid_record.record_key);
        }
        this.validate_loaded(existing);
        await store.put(valid_record);
      },
    );
  }

  async put(
    namespace: string,
    record: CustomVocabularyTag,
    transaction?: StorageTransaction,
  ): Promise<void> {
    const valid_record = this.prepare_record(namespace, record);
    await run_write(
      this.database,
      "custom_vocabulary_tags",
      transaction,
      async (active_transaction) => {
        await active_transaction.objectStore("custom_vocabulary_tags").put(valid_record);
      },
    );
  }

  async delete(namespace: string, tag: string, transaction?: StorageTransaction): Promise<void> {
    const record_key = this.record_key(namespace, tag);
    await run_write(
      this.database,
      "custom_vocabulary_tags",
      transaction,
      async (active_transaction) => {
        await active_transaction.objectStore("custom_vocabulary_tags").delete(record_key);
      },
    );
  }

  private record_key(namespace: string, tag: string): string {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const valid_tag = CustomVocabularyTagNameSchema.parse(tag);
    return `${valid_namespace}:${valid_tag}`;
  }

  private prepare_record(namespace: string, record: CustomVocabularyTag): CustomVocabularyTag {
    const valid_namespace = NamespaceSchema.parse(namespace);
    const source = assert_plain_record(record, "Custom vocabulary tag must be a plain object");
    if (source.namespace !== undefined && source.namespace !== valid_namespace) {
      throw new RepositoryValidationError("Record namespace does not match the method namespace");
    }
    const valid_tag = CustomVocabularyTagNameSchema.safeParse(source.tag);
    if (!valid_tag.success) {
      throw new RepositoryValidationError("Vocabulary tag is invalid", valid_tag.error.issues);
    }
    const record_key = `${valid_namespace}:${valid_tag.data}`;
    if (source.record_key !== undefined && source.record_key !== record_key) {
      throw new RepositoryValidationError("Record key does not match namespace and tag");
    }
    const parsed = CustomVocabularyTagSchema.safeParse({
      ...source,
      namespace: valid_namespace,
      tag: valid_tag.data,
      record_key,
    });
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Custom vocabulary tag failed schema validation",
        parsed.error.issues,
      );
    }
    validate_custom_vocabulary_tag_key(
      parsed.data.namespace,
      parsed.data.tag,
      parsed.data.record_key,
    );
    return parsed.data;
  }

  private validate_loaded(raw: unknown): CustomVocabularyTag {
    const source = assert_plain_record(raw, "Stored custom vocabulary tag must be a plain object");
    const parsed = CustomVocabularyTagSchema.safeParse(source);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Stored custom vocabulary tag failed schema validation",
        parsed.error.issues,
      );
    }
    try {
      validate_custom_vocabulary_tag_key(
        parsed.data.namespace,
        parsed.data.tag,
        parsed.data.record_key,
      );
    } catch (error) {
      throw new RepositoryValidationError(
        error instanceof Error
          ? error.message
          : "Stored custom vocabulary tag failed key validation",
      );
    }
    return parsed.data;
  }
}

export class VocabularyPackageRepository extends IndexedDbRepository<
  "vocabulary_packages",
  VocabularyPackage
> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "vocabulary_packages", VocabularyPackageSchema);
  }
}

export class VocabularyShardRepository extends IndexedDbRepository<
  "vocabulary_shards",
  VocabularyShard
> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "vocabulary_shards", VocabularyShardSchema);
  }
}

// Validates through `ImageRecordUnionSchema`: `image_records` holds both migrated and gallery rows,
// and a single-shape schema would fail archive export/import and blob-corruption marking.
export class ImageRecordRepository extends IndexedDbRepository<"image_records", ImageRecordUnion> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "image_records", ImageRecordUnionSchema);
  }
}

export class VocabularySourceFileRepository {
  constructor(private readonly database: IDBPDatabase<DBSchema>) {}

  async get(url: string): Promise<VocabularySourceFile | null> {
    const raw = await this.database.get("vocabulary_source_files", url);
    return raw === undefined ? null : VocabularySourceFileSchema.parse(raw);
  }

  async put(record: VocabularySourceFile): Promise<void> {
    await this.database.put("vocabulary_source_files", VocabularySourceFileSchema.parse(record));
  }

  /** Deletes every file whose address is not in `urls`. */
  async keep_only(urls: ReadonlySet<string>): Promise<void> {
    for (const url of await this.database.getAllKeys("vocabulary_source_files")) {
      if (!urls.has(url)) {
        await this.database.delete("vocabulary_source_files", url);
      }
    }
  }
}

export class NovelAiVibeEncodingRepository extends IndexedDbRepository<
  "novelai_vibe_encodings",
  NovelAiVibeEncoding
> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "novelai_vibe_encodings", NovelAiVibeEncodingSchema);
  }
}

export class ProviderInputAssetRepository extends IndexedDbRepository<
  "provider_input_assets",
  ProviderInputAsset
> {
  constructor(database: IDBPDatabase<DBSchema>) {
    super(database, "provider_input_assets", ProviderInputAssetSchema);
  }
}

export class ImageBlobRepository {
  constructor(private readonly database: IDBPDatabase<DBSchema>) {}

  async get(sha256: string, transaction?: StorageTransaction): Promise<ImageBlob | null> {
    const key = Sha256Schema.parse(sha256);
    return run_read(this.database, "image_blobs", transaction, async (active_transaction) => {
      const raw = await active_transaction.objectStore("image_blobs").get(key);
      if (raw === undefined) {
        return null;
      }
      return this.validate(raw);
    });
  }

  async list(transaction?: StorageTransaction): Promise<ImageBlob[]> {
    return run_read(this.database, "image_blobs", transaction, async (active_transaction) => {
      const raw_records = await active_transaction.objectStore("image_blobs").getAll();
      return raw_records
        .map((raw) => this.validate(raw))
        .sort((left, right) =>
          left.sha256 < right.sha256 ? -1 : left.sha256 > right.sha256 ? 1 : 0,
        );
    });
  }

  async create(record: ImageBlob, transaction?: StorageTransaction): Promise<void> {
    const valid_record = this.prepare(record);
    await run_write(this.database, "image_blobs", transaction, async (active_transaction) => {
      try {
        await active_transaction.objectStore("image_blobs").add(valid_record);
      } catch (error) {
        if (is_constraint_error(error)) {
          throw new RepositoryDuplicateError("image_blobs", valid_record.sha256);
        }
        throw error;
      }
    });
  }

  async update(record: ImageBlob, transaction?: StorageTransaction): Promise<void> {
    const valid_record = this.prepare(record);
    await run_write(this.database, "image_blobs", transaction, async (active_transaction) => {
      const store = active_transaction.objectStore("image_blobs");
      if ((await store.get(valid_record.sha256)) === undefined) {
        throw new RepositoryNotFoundError("image_blobs", valid_record.sha256);
      }
      await store.put(valid_record);
    });
  }

  async put(record: ImageBlob, transaction?: StorageTransaction): Promise<void> {
    const valid_record = this.prepare(record);
    await run_write(this.database, "image_blobs", transaction, async (active_transaction) => {
      await active_transaction.objectStore("image_blobs").put(valid_record);
    });
  }

  async delete(sha256: string, transaction?: StorageTransaction): Promise<void> {
    const key = Sha256Schema.parse(sha256);
    await run_write(this.database, "image_blobs", transaction, async (active_transaction) => {
      await active_transaction.objectStore("image_blobs").delete(key);
    });
  }

  private prepare(record: ImageBlob): ImageBlob {
    const parsed = ImageBlobSchema.safeParse(record);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Image blob failed schema validation",
        parsed.error.issues,
      );
    }
    const actual_byte_length =
      parsed.data.blob instanceof Blob ? parsed.data.blob.size : parsed.data.blob.byteLength;
    if (actual_byte_length !== parsed.data.byte_length) {
      throw new RepositoryValidationError("Image blob byte_length does not match blob data");
    }
    return parsed.data;
  }

  private validate(raw: unknown): ImageBlob {
    const parsed = ImageBlobSchema.safeParse(raw);
    if (!parsed.success) {
      throw new RepositoryValidationError(
        "Stored image blob failed schema validation",
        parsed.error.issues,
      );
    }
    const actual_byte_length =
      parsed.data.blob instanceof Blob ? parsed.data.blob.size : parsed.data.blob.byteLength;
    if (actual_byte_length !== parsed.data.byte_length) {
      throw new RepositoryValidationError("Image blob byte_length does not match blob data");
    }
    return parsed.data;
  }
}

export interface BusinessRepositories {
  provider_profiles: ProviderProfileRepository;
  assets: AssetRepository;
  settings_documents: SettingsDocumentRepository;
  custom_vocabulary_tags: CustomVocabularyTagRepository;
  prompt_presets: PromptPresetRepository;
  comfy_workflows: ComfyWorkflowRepository;
  novelai_vibes: NovelAiVibeRepository;
  character_profiles: CharacterProfileRepository;
  outfit_profiles: OutfitProfileRepository;
  lora_profiles: LoraProfileRepository;
  prompt_tag_presets: PromptTagPresetRepository;
  creation_records: CreationRecordRepository;
  opening_records: OpeningRecordRepository;
  vocabulary_packages: VocabularyPackageRepository;
  vocabulary_shards: VocabularyShardRepository;
  image_records: ImageRecordRepository;
  image_blobs: ImageBlobRepository;
  generation_jobs: GenerationJobRepository;
  novelai_vibe_encodings: NovelAiVibeEncodingRepository;
  provider_input_assets: ProviderInputAssetRepository;
}

export function create_business_repositories(
  database: IDBPDatabase<DBSchema>,
): BusinessRepositories {
  return {
    provider_profiles: new ProviderProfileRepository(database),
    assets: new AssetRepository(database),
    settings_documents: new SettingsDocumentRepository(database),
    custom_vocabulary_tags: new CustomVocabularyTagRepository(database),
    prompt_presets: new PromptPresetRepository(database),
    comfy_workflows: new ComfyWorkflowRepository(database),
    novelai_vibes: new NovelAiVibeRepository(database),
    character_profiles: new CharacterProfileRepository(database),
    outfit_profiles: new OutfitProfileRepository(database),
    lora_profiles: new LoraProfileRepository(database),
    prompt_tag_presets: new PromptTagPresetRepository(database),
    creation_records: new CreationRecordRepository(database),
    opening_records: new OpeningRecordRepository(database),
    vocabulary_packages: new VocabularyPackageRepository(database),
    vocabulary_shards: new VocabularyShardRepository(database),
    image_records: new ImageRecordRepository(database),
    image_blobs: new ImageBlobRepository(database),
    generation_jobs: new GenerationJobRepository(database),
    novelai_vibe_encodings: new NovelAiVibeEncodingRepository(database),
    provider_input_assets: new ProviderInputAssetRepository(database),
  };
}

export const business_repositories = create_business_repositories;

export type AnyBusinessRepository = Repository<NamespacedRecord>;
