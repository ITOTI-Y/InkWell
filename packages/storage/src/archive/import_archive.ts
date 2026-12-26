import type { BlobReader, Entry, FileEntry, Uint8ArrayReader, ZipReader } from "@zip.js/zip.js";
import type { IDBPDatabase } from "idb";
import type { ZodType } from "zod";

import {
  ARCHIVE_RECORD_STORES,
  ARCHIVE_SCHEMA_VERSION,
  ArchiveChecksumsSchema,
  ArchiveManifestSchema,
  LEGACY_ARCHIVE_RECORD_STORES,
  OPTIONAL_ARCHIVE_RECORD_STORES,
  type ArchiveChecksums,
  type ArchiveManifest,
  type ArchiveRecordStore,
} from "@tavern-canvas/contracts";

import {
  CharacterProfileSchema,
  ComfyWorkflowSchema,
  CreationRecordSchema,
  CustomVocabularyTagSchema,
  GenerationJobSchema,
  LoraProfileSchema,
  NovelAiVibeSchema,
  OpeningRecordSchema,
  OutfitProfileSchema,
  PromptPresetSchema,
  PromptTagPresetSchema,
  ProviderProfileSchema,
  SettingsDocumentSchema,
  type CustomVocabularyTag,
  type DBSchema,
  type GenerationJob,
  type NamespacedRecord,
  type SettingsDocument,
  type StoreName,
} from "../database_schema.js";
import {
  detect_image_media_type,
  ImageRecordUnionSchema,
  type ImageRecordUnion,
} from "../images/image_schema.js";
import { release_image_blob } from "../images/image_store.js";
import {
  create_business_repositories,
  type BusinessRepositories,
  type ImageBlobRepository,
} from "../repositories/business_repositories.js";
import { with_transaction } from "../transaction.js";
import { load_zip_module } from "./_zip_module.js";
import {
  CHECKSUMS_PATH,
  MANIFEST_PATH,
  MAX_ENTRY_UNCOMPRESSED_BYTES,
  compute_sha256_hex,
  create_empty_record_counts,
  is_known_archive_path,
  parse_asset_path,
  record_path,
} from "./archive_manifest.js";

export type ArchiveImportFailureReason =
  | "invalid_input"
  | "unsupported_schema"
  | "invalid_manifest"
  | "invalid_checksums"
  | "unexpected_path"
  | "duplicate_path"
  | "missing_file"
  | "undeclared_file"
  | "checksum_mismatch"
  | "size_limit_exceeded"
  | "malformed_record"
  | "invalid_record"
  | "count_mismatch"
  | "reference_mismatch"
  | "cancelled";

export class ArchiveImportError extends Error {
  readonly reason: ArchiveImportFailureReason;
  readonly namespace: string | undefined;

  constructor(reason: ArchiveImportFailureReason, message: string, namespace?: string) {
    super(message);
    this.name = "ArchiveImportError";
    this.reason = reason;
    this.namespace = namespace;
  }
}

export interface ImportArchiveOptions {
  readonly database: IDBPDatabase<DBSchema>;
  readonly archive: Blob | ArrayBuffer;
  /** The namespace the archive's records are merged into. */
  readonly namespace: string;
  readonly signal?: AbortSignal;
}

export interface ImportArchiveResult {
  readonly manifest: ArchiveManifest;
  readonly asset_count: number;
}

const OPTIONAL_STORE_SET: ReadonlySet<ArchiveRecordStore> = new Set(OPTIONAL_ARCHIVE_RECORD_STORES);

const ARCHIVE_PHYSICAL_STAGING_STORES = [
  "provider_profiles",
  "assets",
  "settings_documents",
  "custom_vocabulary_tags",
  "image_records",
  "generation_jobs",
] as const satisfies readonly StoreName[];

type ArchivePhysicalStagingStore = (typeof ARCHIVE_PHYSICAL_STAGING_STORES)[number];

type ArchiveRow = NamespacedRecord | SettingsDocument | CustomVocabularyTag;

function physical_store_for(store: ArchiveRecordStore): ArchivePhysicalStagingStore {
  switch (store) {
    case "provider_profiles":
      return "provider_profiles";
    case "settings_documents":
      return "settings_documents";
    case "custom_vocabulary_tags":
      return "custom_vocabulary_tags";
    case "image_records":
      return "image_records";
    case "generation_jobs":
      return "generation_jobs";
    case "prompt_presets":
    case "comfy_workflows":
    case "novelai_vibes":
    case "character_profiles":
    case "outfit_profiles":
    case "lora_profiles":
    case "prompt_tag_presets":
    case "creation_records":
    case "opening_records":
      return "assets";
  }
}

function record_schema_for(store: ArchiveRecordStore): ZodType<ArchiveRow> {
  switch (store) {
    case "provider_profiles":
      return ProviderProfileSchema;
    case "prompt_presets":
      return PromptPresetSchema;
    case "comfy_workflows":
      return ComfyWorkflowSchema;
    case "novelai_vibes":
      return NovelAiVibeSchema;
    case "character_profiles":
      return CharacterProfileSchema;
    case "outfit_profiles":
      return OutfitProfileSchema;
    case "lora_profiles":
      return LoraProfileSchema;
    case "prompt_tag_presets":
      return PromptTagPresetSchema;
    case "creation_records":
      return CreationRecordSchema;
    case "opening_records":
      return OpeningRecordSchema;
    case "settings_documents":
      return SettingsDocumentSchema;
    case "custom_vocabulary_tags":
      return CustomVocabularyTagSchema;
    case "image_records":
      return ImageRecordUnionSchema;
    case "generation_jobs":
      return GenerationJobSchema;
  }
}

function is_abort_error(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

function assert_not_aborted(signal: AbortSignal | undefined): void {
  if (signal?.aborted === true) {
    throw new ArchiveImportError("cancelled", "Import was cancelled");
  }
}

async function to_zip_reader(archive: Blob | ArrayBuffer): Promise<BlobReader | Uint8ArrayReader> {
  const zip = await load_zip_module();
  if (typeof Blob !== "undefined" && archive instanceof Blob) {
    return new zip.BlobReader(archive);
  }
  return new zip.Uint8ArrayReader(new Uint8Array(archive as ArrayBuffer));
}

async function close_quietly(zip_reader: ZipReader<unknown>): Promise<void> {
  try {
    await zip_reader.close();
  } catch {
    // The archive is already being rejected; the close failure is not the reportable cause.
  }
}

async function read_entry_bytes(
  entry: FileEntry,
  signal: AbortSignal | undefined,
): Promise<Uint8Array> {
  if (entry.uncompressedSize > MAX_ENTRY_UNCOMPRESSED_BYTES) {
    throw new ArchiveImportError(
      "size_limit_exceeded",
      `Entry exceeds the maximum allowed uncompressed size: ${entry.filename}`,
    );
  }
  const zip = await load_zip_module();
  return entry.getData(new zip.Uint8ArrayWriter(), signal === undefined ? {} : { signal });
}

function extract_schema_version(value: unknown): number | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }
  const candidate = (value as Record<string, unknown>).schema_version;
  return typeof candidate === "number" ? candidate : undefined;
}

interface ManifestRead {
  readonly bytes: Uint8Array;
  readonly manifest: ArchiveManifest;
}

async function read_manifest(
  entries_by_path: ReadonlyMap<string, FileEntry>,
  signal: AbortSignal | undefined,
): Promise<ManifestRead> {
  const entry = entries_by_path.get(MANIFEST_PATH);
  if (entry === undefined) {
    throw new ArchiveImportError("missing_file", `Archive is missing ${MANIFEST_PATH}`);
  }
  const bytes = await read_entry_bytes(entry, signal);
  let parsed_json: unknown;
  try {
    parsed_json = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ArchiveImportError("invalid_manifest", `${MANIFEST_PATH} is not valid JSON`);
  }
  if (extract_schema_version(parsed_json) !== ARCHIVE_SCHEMA_VERSION) {
    throw new ArchiveImportError(
      "unsupported_schema",
      `Archive declares an unsupported schema version`,
    );
  }
  const result = ArchiveManifestSchema.safeParse(parsed_json);
  if (!result.success) {
    throw new ArchiveImportError("invalid_manifest", `${MANIFEST_PATH} failed schema validation`);
  }
  return { bytes, manifest: result.data };
}

async function read_checksums(
  entries_by_path: ReadonlyMap<string, FileEntry>,
  signal: AbortSignal | undefined,
): Promise<ArchiveChecksums> {
  const entry = entries_by_path.get(CHECKSUMS_PATH);
  if (entry === undefined) {
    throw new ArchiveImportError("missing_file", `Archive is missing ${CHECKSUMS_PATH}`);
  }
  const bytes = await read_entry_bytes(entry, signal);
  let parsed_json: unknown;
  try {
    parsed_json = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new ArchiveImportError("invalid_checksums", `${CHECKSUMS_PATH} is not valid JSON`);
  }
  const result = ArchiveChecksumsSchema.safeParse(parsed_json);
  if (!result.success) {
    throw new ArchiveImportError("invalid_checksums", `${CHECKSUMS_PATH} failed schema validation`);
  }
  return result.data;
}

function validate_path_sets(
  entries_by_path: ReadonlyMap<string, FileEntry>,
  checksums: ArchiveChecksums,
): void {
  for (const path of Object.keys(checksums)) {
    if (!entries_by_path.has(path)) {
      throw new ArchiveImportError(
        "missing_file",
        `Archive is missing a file declared in ${CHECKSUMS_PATH}: ${path}`,
      );
    }
  }
  for (const path of entries_by_path.keys()) {
    if (path === CHECKSUMS_PATH) {
      continue;
    }
    if (!(path in checksums)) {
      throw new ArchiveImportError(
        "undeclared_file",
        `Archive contains a file not declared in ${CHECKSUMS_PATH}: ${path}`,
      );
    }
  }
}

function verify_checksum(path: string, bytes: Uint8Array, checksums: ArchiveChecksums): void {
  const expected = checksums[path];
  if (expected === undefined) {
    throw new ArchiveImportError("missing_file", `${CHECKSUMS_PATH} has no entry for ${path}`);
  }
  if (bytes.byteLength !== expected.byte_length || compute_sha256_hex(bytes) !== expected.sha256) {
    throw new ArchiveImportError("checksum_mismatch", `Checksum mismatch for ${path}`);
  }
}

function parse_jsonl_records(
  store: ArchiveRecordStore,
  path: string,
  bytes: Uint8Array,
): ArchiveRow[] {
  const text = new TextDecoder().decode(bytes);
  if (text.length === 0) {
    return [];
  }
  const schema = record_schema_for(store);
  return text
    .split("\n")
    .filter((line) => line.length > 0)
    .map((line, index) => {
      let parsed_json: unknown;
      try {
        parsed_json = JSON.parse(line);
      } catch {
        throw new ArchiveImportError(
          "malformed_record",
          `${path}:${String(index + 1)} is not valid JSON`,
        );
      }
      const result = schema.safeParse(parsed_json);
      if (!result.success) {
        throw new ArchiveImportError(
          "invalid_record",
          `${path}:${String(index + 1)} failed schema validation`,
        );
      }
      return result.data;
    });
}

function count_legacy_jsonl_records(path: string, bytes: Uint8Array): number {
  const text = new TextDecoder().decode(bytes);
  if (text.length === 0) {
    return 0;
  }
  const lines = text.split("\n").filter((line) => line.length > 0);
  for (const [index, line] of lines.entries()) {
    try {
      JSON.parse(line);
    } catch {
      throw new ArchiveImportError(
        "malformed_record",
        `${path}:${String(index + 1)} is not valid JSON`,
      );
    }
  }
  return lines.length;
}

function restage_record(
  store: ArchiveRecordStore,
  record: ArchiveRow,
  namespace: string,
): ArchiveRow {
  if (store === "settings_documents") {
    const document = record as SettingsDocument;
    return { ...document, namespace, record_key: `${namespace}:${document.key}` };
  }
  if (store === "custom_vocabulary_tags") {
    const custom_tag = record as CustomVocabularyTag;
    return { ...custom_tag, namespace, record_key: `${namespace}:${custom_tag.tag}` };
  }
  const namespaced = record as NamespacedRecord;
  return { ...namespaced, namespace, record_key: `${namespace}:${namespaced.id}` };
}

function record_identifier(store: ArchiveRecordStore, record: ArchiveRow): string {
  if (store === "settings_documents") {
    return (record as SettingsDocument).key;
  }
  if (store === "custom_vocabulary_tags") {
    return (record as CustomVocabularyTag).tag;
  }
  return (record as NamespacedRecord).id;
}

interface BlobDelta {
  readonly created: boolean;
  readonly delta: number;
}

async function write_image_blob(
  repository: ImageBlobRepository,
  sha256_hex: string,
  bytes: Uint8Array,
  ref_count: number,
  blob_deltas: Map<string, BlobDelta>,
): Promise<void> {
  const existing = await repository.get(sha256_hex);
  if (existing === null) {
    const media_type = detect_image_media_type(bytes);
    const blob_bytes = new Uint8Array(bytes);
    await repository.create({
      sha256: sha256_hex,
      ref_count,
      byte_length: bytes.byteLength,
      blob:
        media_type === undefined
          ? new Blob([blob_bytes])
          : new Blob([blob_bytes], { type: media_type }),
    });
    blob_deltas.set(sha256_hex, { created: true, delta: ref_count });
  } else {
    await repository.update({ ...existing, ref_count: existing.ref_count + ref_count });
    blob_deltas.set(sha256_hex, { created: false, delta: ref_count });
  }
}

/**
 * Deletes every staged row belonging to `staging_namespace` directly via each physical store's
 * `namespace` index so no `import:<uuid>` orphan can survive even after a partial failure.
 */
async function rollback_staged_records(
  database: IDBPDatabase<DBSchema>,
  staging_namespace: string,
): Promise<void> {
  for (const store_name of ARCHIVE_PHYSICAL_STAGING_STORES) {
    try {
      await with_transaction(database, [store_name], async (transaction) => {
        const store = transaction.objectStore(store_name);
        const index = store.index("namespace");
        const keys = await index.getAllKeys(staging_namespace);
        for (const key of keys) {
          await store.delete(key);
        }
      });
    } catch {
      // Keep sweeping remaining stores so every staging row is removed on failure.
    }
  }
}

async function rollback_image_blobs(
  database: IDBPDatabase<DBSchema>,
  repository: ImageBlobRepository,
  blob_deltas: ReadonlyMap<string, BlobDelta>,
): Promise<void> {
  if (blob_deltas.size === 0) {
    return;
  }
  try {
    await with_transaction(database, ["image_blobs", "image_thumbnails"], async (transaction) => {
      for (const [sha256_hex, delta] of blob_deltas) {
        if (delta.created) {
          await repository.delete(sha256_hex, transaction);
          await transaction.objectStore("image_thumbnails").delete(sha256_hex);
          continue;
        }
        const existing = await repository.get(sha256_hex, transaction);
        if (existing === null) {
          continue;
        }
        const restored_ref_count = existing.ref_count - delta.delta;
        if (restored_ref_count <= 0) {
          await repository.delete(sha256_hex, transaction);
          await transaction.objectStore("image_thumbnails").delete(sha256_hex);
        } else {
          await repository.update({ ...existing, ref_count: restored_ref_count }, transaction);
        }
      }
    });
  } catch {
    // Preserve the original import failure; best-effort per-blob rollback below if needed.
    for (const [sha256_hex, delta] of blob_deltas) {
      try {
        if (delta.created) {
          await repository.delete(sha256_hex);
          continue;
        }
        const existing = await repository.get(sha256_hex);
        if (existing !== null) {
          const restored = existing.ref_count - delta.delta;
          if (restored <= 0) {
            await repository.delete(sha256_hex);
          } else {
            await repository.update({ ...existing, ref_count: restored });
          }
        }
      } catch {
        // Continue rolling back remaining blob entries.
      }
    }
  }
}

/**
 * Moves every staged record into the target namespace in one transaction. A record replaces the
 * target record with the same identifier; a replaced image record gives up its blob reference.
 */
async function merge_staged_records(
  database: IDBPDatabase<DBSchema>,
  repositories: BusinessRepositories,
  staging_namespace: string,
  target_namespace: string,
): Promise<void> {
  await with_transaction(
    database,
    [...ARCHIVE_PHYSICAL_STAGING_STORES, "image_blobs", "image_thumbnails"],
    async (transaction) => {
      for (const store of ARCHIVE_RECORD_STORES) {
        const repository = repositories[store];
        const staged_records = await repository.list(staging_namespace, transaction);
        for (const record of staged_records) {
          const identifier = record_identifier(store, record);
          if (store === "image_records") {
            const replaced = await repositories.image_records.get(
              target_namespace,
              identifier,
              transaction,
            );
            if (replaced !== null) {
              await release_image_blob(transaction, repositories.image_blobs, replaced.sha256);
            }
          }
          await repository.put(
            target_namespace,
            restage_record(store, record, target_namespace) as never,
            transaction,
          );
          await repository.delete(staging_namespace, identifier, transaction);
        }
      }
    },
  );
}

// Records are staged in a namespace of their own and merged only after the whole archive has been
// verified; any failure or cancellation sweeps the staging namespace and blob deltas before rejecting.
export async function import_archive(options: ImportArchiveOptions): Promise<ImportArchiveResult> {
  const { database, signal } = options;
  const zip = await load_zip_module();
  const reader = await to_zip_reader(options.archive);
  const zip_reader = new zip.ZipReader(reader, signal === undefined ? {} : { signal });

  let entries: Entry[];
  try {
    entries = await zip_reader.getEntries();
  } catch (error) {
    await close_quietly(zip_reader);
    if (is_abort_error(error) || signal?.aborted === true) {
      throw new ArchiveImportError("cancelled", "Import was cancelled");
    }
    throw new ArchiveImportError(
      "invalid_input",
      `Archive could not be read: ${error instanceof Error ? error.message : String(error)}`,
    );
  }

  const entries_by_path = new Map<string, FileEntry>();
  for (const entry of entries) {
    if (entry.directory) {
      await close_quietly(zip_reader);
      throw new ArchiveImportError(
        "unexpected_path",
        `Unexpected directory entry: ${entry.filename}`,
      );
    }
    if (entries_by_path.has(entry.filename)) {
      await close_quietly(zip_reader);
      throw new ArchiveImportError(
        "duplicate_path",
        `Duplicate path in archive: ${entry.filename}`,
      );
    }
    if (!is_known_archive_path(entry.filename)) {
      await close_quietly(zip_reader);
      throw new ArchiveImportError(
        "unexpected_path",
        `Unexpected path in archive: ${entry.filename}`,
      );
    }
    entries_by_path.set(entry.filename, entry);
  }

  const staging_namespace = `import:${crypto.randomUUID()}`;
  const repositories = create_business_repositories(database);
  const blob_deltas = new Map<string, BlobDelta>();

  try {
    const manifest_read = await read_manifest(entries_by_path, signal);
    const checksums = await read_checksums(entries_by_path, signal);
    validate_path_sets(entries_by_path, checksums);
    verify_checksum(MANIFEST_PATH, manifest_read.bytes, checksums);
    const manifest = manifest_read.manifest;

    for (const legacy_store of LEGACY_ARCHIVE_RECORD_STORES) {
      assert_not_aborted(signal);
      const path = record_path(legacy_store);
      const entry = entries_by_path.get(path);
      const declared_count = manifest.record_counts[legacy_store];
      if (entry === undefined) {
        if (declared_count !== undefined) {
          throw new ArchiveImportError("missing_file", `Archive is missing ${path}`);
        }
        continue;
      }
      const bytes = await read_entry_bytes(entry, signal);
      verify_checksum(path, bytes, checksums);
      const actual_count = count_legacy_jsonl_records(path, bytes);
      if (declared_count !== undefined && declared_count !== actual_count) {
        throw new ArchiveImportError(
          "count_mismatch",
          `Declared record count for ${legacy_store} does not match the archive contents`,
        );
      }
    }

    const record_counts = create_empty_record_counts();
    const image_record_ids = new Set<string>();
    const referenced_asset_hashes = new Map<string, number>();

    for (const store of ARCHIVE_RECORD_STORES) {
      assert_not_aborted(signal);
      const path = record_path(store);
      const entry = entries_by_path.get(path);
      const declared_count = manifest.record_counts[store];
      if (entry === undefined) {
        if (OPTIONAL_STORE_SET.has(store) && declared_count === undefined) {
          record_counts[store] = 0;
          continue;
        }
        throw new ArchiveImportError("missing_file", `Archive is missing ${path}`);
      }
      const bytes = await read_entry_bytes(entry, signal);
      verify_checksum(path, bytes, checksums);
      const records = parse_jsonl_records(store, path, bytes);
      record_counts[store] = records.length;
      const restaged = records.map((record) => restage_record(store, record, staging_namespace));
      // A job may still name an image deleted before the export; the stale reference is dropped.
      const staged =
        store === "generation_jobs"
          ? (restaged as GenerationJob[]).map((record) => ({
              ...record,
              image_ids: record.image_ids.filter((image_id) => image_record_ids.has(image_id)),
            }))
          : restaged;

      const physical_store = physical_store_for(store);
      await with_transaction(database, [physical_store], async (transaction) => {
        for (const record of staged) {
          await repositories[store].create(staging_namespace, record as never, transaction);
        }
      });

      if (store === "image_records") {
        for (const record of staged as ImageRecordUnion[]) {
          image_record_ids.add(record.id);
          referenced_asset_hashes.set(
            record.sha256,
            (referenced_asset_hashes.get(record.sha256) ?? 0) + 1,
          );
        }
      }
    }

    let asset_count = 0;
    const encountered_asset_hashes = new Set<string>();
    for (const [path, entry] of entries_by_path) {
      const parsed = parse_asset_path(path);
      if (parsed === null) {
        continue;
      }
      assert_not_aborted(signal);
      const bytes = await read_entry_bytes(entry, signal);
      verify_checksum(path, bytes, checksums);
      const actual_sha256 = compute_sha256_hex(bytes);
      if (actual_sha256 !== parsed.sha256) {
        throw new ArchiveImportError(
          "checksum_mismatch",
          `Asset content hash does not match its filename: ${path}`,
        );
      }
      const ref_count = referenced_asset_hashes.get(parsed.sha256);
      if (ref_count === undefined) {
        throw new ArchiveImportError(
          "reference_mismatch",
          `Asset is not referenced by any image_record: ${path}`,
        );
      }
      await write_image_blob(
        repositories.image_blobs,
        parsed.sha256,
        bytes,
        ref_count,
        blob_deltas,
      );
      encountered_asset_hashes.add(parsed.sha256);
      asset_count += 1;
    }

    for (const sha256_hex of referenced_asset_hashes.keys()) {
      if (!encountered_asset_hashes.has(sha256_hex)) {
        throw new ArchiveImportError(
          "missing_file",
          `image_records reference asset ${sha256_hex} with no matching archive asset file`,
        );
      }
    }

    for (const store of ARCHIVE_RECORD_STORES) {
      const expected_count = manifest.record_counts[store] ?? 0;
      if (expected_count !== record_counts[store]) {
        throw new ArchiveImportError(
          "count_mismatch",
          `Declared record count for ${store} does not match the archive contents`,
        );
      }
    }
    if (manifest.asset_count !== asset_count) {
      throw new ArchiveImportError(
        "count_mismatch",
        "Declared asset count does not match the archive contents",
      );
    }

    assert_not_aborted(signal);
    await merge_staged_records(database, repositories, staging_namespace, options.namespace);

    await close_quietly(zip_reader);
    return { manifest, asset_count };
  } catch (error) {
    try {
      await rollback_staged_records(database, staging_namespace);
    } finally {
      try {
        await rollback_image_blobs(database, repositories.image_blobs, blob_deltas);
      } finally {
        await close_quietly(zip_reader);
      }
    }
    if (error instanceof ArchiveImportError) {
      throw new ArchiveImportError(error.reason, error.message, staging_namespace);
    }
    if (is_abort_error(error) || signal?.aborted === true) {
      throw new ArchiveImportError("cancelled", "Import was cancelled", staging_namespace);
    }
    // Any other failure (a corrupt compressed stream, a bad CRC caught by zip.js itself, etc.)
    // still means the archive is not trustworthy; report it through the same typed contract.
    throw new ArchiveImportError(
      "invalid_input",
      `Archive could not be imported: ${error instanceof Error ? error.message : String(error)}`,
      staging_namespace,
    );
  }
}
