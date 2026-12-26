import {
  VOCABULARY_TOKEN_REFERENCE,
  type VocabularyRemoteSettings,
} from "@tavern-canvas/contracts";
import type { StorageDatabase } from "@tavern-canvas/storage";
import {
  DEFAULT_MAX_BATCH_PAYLOAD_LENGTH,
  DEFAULT_MAX_TOTAL_RECORDS,
  extract_csv_header,
  ImportBuilder,
  VocabularyPackageStore,
  type ExtendedVocabularyImportFormat,
  type VocabularyColumnMapping,
} from "@tavern-canvas/vocabulary";

import type { SecretResolverPort } from "../../host/sillytavern_secret_resolver.js";
import { with_hub_token } from "../../modules/vocabulary/vocabulary_catalog_client.js";
import type {
  CommunityVocabularySourceInput,
  VocabularyImportProgressView,
} from "../../ui/contracts/ui_capabilities.js";
import { VocabularyImportError } from "./_vocabulary_import_error.js";

const VOCABULARY_NAMESPACE = "vocabulary";
const LOCAL_IMPORT_PACKAGE_ID = "local-import";
const LOCAL_IMPORT_DATA_VERSION = "1.0.0";
const LOCAL_IMPORT_MINIMUM_EXTENSION_VERSION = "3.0.0";
const LOCAL_IMPORT_CHANGELOG = "Imported from a local file";
const MAX_IMPORT_BATCH_PAYLOAD_LENGTH = DEFAULT_MAX_BATCH_PAYLOAD_LENGTH;
const MAX_REMOTE_SOURCE_BYTES = 64 * 1024 * 1024;

export interface VocabularyImportOperation {
  readonly completed: Promise<void>;
  cancel(): void;
}

export interface VocabularyImportOptions {
  readonly column_mapping?: VocabularyColumnMapping;
  readonly format_override?: "csv" | "jsonl" | "auto";
  readonly package_id?: string;
  readonly changelog?: string;
}

function file_name(file: Blob): string {
  if ("name" in file && typeof file.name === "string") {
    return file.name;
  }
  return "";
}

function is_legacy_v2_document(text: string): boolean {
  try {
    const parsed: unknown = JSON.parse(text);
    return (
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed) &&
      "tag_groups" in parsed &&
      "tag_tags" in parsed &&
      Array.isArray(parsed.tag_groups) &&
      Array.isArray(parsed.tag_tags)
    );
  } catch {
    return false;
  }
}

function looks_like_jsonl(text: string): boolean {
  const first_line = text.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
  return first_line.startsWith("{") && first_line.endsWith("}");
}

function is_tavern_canvas_jsonl_sample(text: string): boolean {
  const first_line = text.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
  if (!first_line.startsWith("{")) {
    return false;
  }
  try {
    const parsed: unknown = JSON.parse(first_line);
    return (
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed) &&
      "tag" in parsed &&
      !("zh" in parsed) &&
      !("post_count" in parsed) &&
      !("name" in parsed)
    );
  } catch {
    return false;
  }
}

function infer_import_format(
  name_hint: string,
  text: string,
  options: VocabularyImportOptions,
): ExtendedVocabularyImportFormat {
  if (options.format_override === "csv") {
    return "community_csv";
  }
  if (options.format_override === "jsonl") {
    return options.column_mapping !== undefined
      ? "community_jsonl"
      : is_tavern_canvas_jsonl_sample(text)
        ? "tavern_canvas_jsonl"
        : "community_jsonl";
  }
  const name = name_hint.toLowerCase();
  if (name.endsWith(".csv") || name.endsWith(".tsv")) {
    return "community_csv";
  }
  if (name.endsWith(".jsonl") || name.endsWith(".ndjson")) {
    return options.column_mapping !== undefined
      ? "community_jsonl"
      : is_tavern_canvas_jsonl_sample(text)
        ? "tavern_canvas_jsonl"
        : "community_jsonl";
  }
  if (name.endsWith(".json")) {
    return "legacy_v2";
  }
  if (name.length === 0) {
    if (is_legacy_v2_document(text)) {
      return "legacy_v2";
    }
    if (looks_like_jsonl(text)) {
      return options.column_mapping !== undefined
        ? "community_jsonl"
        : is_tavern_canvas_jsonl_sample(text)
          ? "tavern_canvas_jsonl"
          : "community_jsonl";
    }
    return "community_csv";
  }
  throw new VocabularyImportError(
    "vocabulary_import_invalid_format",
    "Vocabulary import accepts .csv, .jsonl, .ndjson, and legacy .json files",
  );
}

function split_line_batches(text: string): readonly string[] {
  const lines = text.replace(/\r\n?/gu, "\n").split("\n");
  const batches: string[] = [];
  let current_lines: string[] = [];
  let current_length = 0;

  for (const line of lines) {
    if (line.length > MAX_IMPORT_BATCH_PAYLOAD_LENGTH) {
      throw new VocabularyImportError(
        "vocabulary_import_size_limit",
        "A vocabulary import line exceeds the maximum batch size",
      );
    }
    const separator_length = current_lines.length === 0 ? 0 : 1;
    if (
      current_lines.length > 0 &&
      current_length + separator_length + line.length > MAX_IMPORT_BATCH_PAYLOAD_LENGTH
    ) {
      batches.push(current_lines.join("\n"));
      current_lines = [];
      current_length = 0;
    }
    current_lines.push(line);
    current_length += (current_lines.length === 1 ? 0 : 1) + line.length;
  }

  if (current_lines.length > 0) {
    batches.push(current_lines.join("\n"));
  }
  return batches;
}

function to_import_progress_view(progress: {
  readonly phase: string;
  readonly batch_index?: number;
  readonly batch_count?: number;
  readonly accepted_records?: number;
  readonly malformed_records?: number;
  readonly shard_index?: number;
  readonly shard_count?: number;
  readonly data_version?: string;
  readonly record_count?: number;
  readonly package_record_id?: string;
  readonly merge_conflicts?: number;
}): VocabularyImportProgressView | null {
  switch (progress.phase) {
    case "batch":
      return {
        phase: "batch",
        batch_index: progress.batch_index ?? 0,
        batch_count: progress.batch_count ?? 0,
        accepted_records: progress.accepted_records ?? 0,
        malformed_records: progress.malformed_records ?? 0,
      };
    case "indexing":
      return { phase: "indexing" };
    case "staging_shard":
      return {
        phase: "staging_shard",
        shard_index: progress.shard_index ?? 0,
        shard_count: progress.shard_count ?? 0,
      };
    case "activating":
      return { phase: "activating" };
    case "complete":
      return {
        phase: "complete",
        data_version: progress.data_version ?? LOCAL_IMPORT_DATA_VERSION,
        record_count: progress.record_count ?? 0,
        package_record_id: progress.package_record_id ?? "",
        malformed_records: progress.malformed_records ?? 0,
        merge_conflicts: progress.merge_conflicts ?? 0,
      };
    case "cancelled":
      return { phase: "cancelled" };
    default:
      return null;
  }
}

function normalize_import_error(error: unknown): VocabularyImportError {
  if (error instanceof VocabularyImportError) {
    return error;
  }
  if (error instanceof Error) {
    if (error.name === "ImportCancelledError" || error.name === "AbortError") {
      return new VocabularyImportError(
        "vocabulary_import_cancelled",
        "Vocabulary import cancelled",
      );
    }
    if (error.name === "ImportSizeLimitError") {
      return new VocabularyImportError("vocabulary_import_size_limit", error.message);
    }
    if (error.name === "ImportSourceFormatError") {
      return new VocabularyImportError("vocabulary_import_invalid_format", error.message);
    }
    return new VocabularyImportError("vocabulary_import_failed", error.message);
  }
  return new VocabularyImportError("vocabulary_import_failed", String(error));
}

function sanitize_package_id(raw: string | undefined): string {
  const normalized = (raw ?? LOCAL_IMPORT_PACKAGE_ID)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gu, "-")
    .replace(/^[^a-z]+/gu, "")
    .slice(0, 128);
  return normalized.length > 0 ? normalized : LOCAL_IMPORT_PACKAGE_ID;
}

async function import_text_into_database(
  database: StorageDatabase,
  text: string,
  name_hint: string,
  options: VocabularyImportOptions,
  state: {
    readonly is_cancelled: () => boolean;
    readonly set_builder: (builder: ImportBuilder) => void;
    readonly on_progress?: (progress: VocabularyImportProgressView) => void;
  },
): Promise<void> {
  if (text.trim().length === 0) {
    throw new VocabularyImportError(
      "vocabulary_import_invalid_file",
      "The vocabulary file is empty",
    );
  }
  const format = infer_import_format(name_hint, text, options);
  let header_columns: readonly string[] | undefined;
  let body = text;
  if (format === "community_csv") {
    const extracted = extract_csv_header(text, options.column_mapping);
    header_columns = extracted.header_columns;
    body = extracted.body;
  }
  const batches = format === "legacy_v2" ? [body] : split_line_batches(body);
  const builder = new ImportBuilder({
    store: new VocabularyPackageStore(database, VOCABULARY_NAMESPACE),
    package_id: sanitize_package_id(options.package_id),
    data_version: LOCAL_IMPORT_DATA_VERSION,
    minimum_extension_version: LOCAL_IMPORT_MINIMUM_EXTENSION_VERSION,
    changelog: options.changelog ?? LOCAL_IMPORT_CHANGELOG,
    max_batch_payload_length: MAX_IMPORT_BATCH_PAYLOAD_LENGTH,
    max_total_records: DEFAULT_MAX_TOTAL_RECORDS,
    on_progress: (progress) => {
      const view = to_import_progress_view(progress);
      if (view !== null) {
        state.on_progress?.(view);
      }
    },
  });
  state.set_builder(builder);
  if (state.is_cancelled()) {
    builder.cancel();
    throw new VocabularyImportError("vocabulary_import_cancelled", "Vocabulary import cancelled");
  }
  for (const [batch_index, payload] of batches.entries()) {
    await builder.import_batch({
      format,
      batch_index,
      batch_count: batches.length,
      payload,
      ...(options.column_mapping === undefined ? {} : { column_mapping: options.column_mapping }),
      ...(header_columns === undefined ? {} : { header_columns }),
    });
    if (state.is_cancelled()) {
      throw new VocabularyImportError("vocabulary_import_cancelled", "Vocabulary import cancelled");
    }
  }
}

export function start_vocabulary_import(
  database: StorageDatabase | null,
  file: Blob,
  on_progress?: (progress: VocabularyImportProgressView) => void,
  options: VocabularyImportOptions = {},
): VocabularyImportOperation {
  let cancelled = false;
  let builder: ImportBuilder | null = null;

  function cancel(): void {
    cancelled = true;
    builder?.cancel();
  }

  function throw_if_cancelled(): void {
    if (cancelled) {
      throw new VocabularyImportError("vocabulary_import_cancelled", "Vocabulary import cancelled");
    }
  }

  async function run(): Promise<void> {
    if (file.size === 0) {
      throw new VocabularyImportError(
        "vocabulary_import_invalid_file",
        "The vocabulary file is empty",
      );
    }
    if (database === null) {
      throw new VocabularyImportError(
        "vocabulary_import_unavailable",
        "Vocabulary import needs IndexedDB, which is unavailable on this host",
      );
    }

    on_progress?.({ phase: "reading", received_bytes: 0, total_bytes: file.size });
    throw_if_cancelled();
    const text = await file.text();
    throw_if_cancelled();
    on_progress?.({ phase: "reading", received_bytes: file.size, total_bytes: file.size });

    try {
      await import_text_into_database(database, text, file_name(file), options, {
        is_cancelled: () => cancelled,
        set_builder: (instance) => {
          builder = instance;
        },
        ...(on_progress === undefined ? {} : { on_progress }),
      });
    } catch (error) {
      throw normalize_import_error(error);
    }
  }

  return { cancel, completed: run() };
}

export interface CommunitySourceSyncDeps {
  readonly database: StorageDatabase | null;
  readonly remote?: VocabularyRemoteSettings;
  readonly secrets?: SecretResolverPort | null;
  readonly fetch_impl?: typeof fetch;
}

async function read_bounded_text_response(
  response: Response,
  on_progress: ((progress: VocabularyImportProgressView) => void) | undefined,
  is_cancelled: () => boolean,
): Promise<string> {
  const header_length = Number.parseInt(response.headers.get("content-length") ?? "", 10);
  const total_bytes = Number.isFinite(header_length) && header_length > 0 ? header_length : 0;
  if (response.body === null) {
    const text = await response.text();
    const byte_length = new TextEncoder().encode(text).byteLength;
    if (byte_length > MAX_REMOTE_SOURCE_BYTES) {
      throw new VocabularyImportError(
        "vocabulary_import_size_limit",
        "Remote vocabulary dataset exceeds the 64 MiB download limit",
      );
    }
    on_progress?.({ phase: "reading", received_bytes: byte_length, total_bytes: byte_length });
    return text;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received_bytes = 0;
  for (;;) {
    if (is_cancelled()) {
      await reader.cancel("cancelled").catch(() => undefined);
      throw new VocabularyImportError("vocabulary_import_cancelled", "Vocabulary import cancelled");
    }
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    received_bytes += value.byteLength;
    if (received_bytes > MAX_REMOTE_SOURCE_BYTES) {
      await reader.cancel("size_limit").catch(() => undefined);
      throw new VocabularyImportError(
        "vocabulary_import_size_limit",
        "Remote vocabulary dataset exceeds the 64 MiB download limit",
      );
    }
    chunks.push(value);
    on_progress?.({
      phase: "reading",
      received_bytes,
      total_bytes: Math.max(total_bytes, received_bytes),
    });
  }
  const combined = new Uint8Array(received_bytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(combined);
}

/** Downloads and imports a community Danbooru CSV or JSONL source over HTTPS into IndexedDB. */
export function start_community_source_sync(
  deps: CommunitySourceSyncDeps,
  source: CommunityVocabularySourceInput,
  on_progress?: (progress: VocabularyImportProgressView) => void,
): VocabularyImportOperation {
  let cancelled = false;
  let builder: ImportBuilder | null = null;
  const controller = new AbortController();

  function cancel(): void {
    cancelled = true;
    controller.abort();
    builder?.cancel();
  }

  async function run(): Promise<void> {
    if (deps.database === null) {
      throw new VocabularyImportError(
        "vocabulary_import_unavailable",
        "Vocabulary import needs IndexedDB, which is unavailable on this host",
      );
    }
    let parsed_url: URL;
    try {
      parsed_url = new URL(source.url);
    } catch {
      throw new VocabularyImportError(
        "vocabulary_import_invalid_format",
        "Community vocabulary source URL is invalid",
      );
    }
    if (parsed_url.protocol !== "https:") {
      throw new VocabularyImportError(
        "vocabulary_import_invalid_format",
        "Community vocabulary source URL must use https:",
      );
    }

    let fetch_fn: typeof fetch = deps.fetch_impl ?? ((input, init) => fetch(input, init));
    if (deps.remote?.token_saved === true && deps.secrets !== undefined && deps.secrets !== null) {
      const token = await deps.secrets.resolve_secret(VOCABULARY_TOKEN_REFERENCE).catch(() => null);
      if (token !== null && token.trim().length > 0) {
        fetch_fn = with_hub_token(fetch_fn, token);
      }
    }

    try {
      on_progress?.({ phase: "reading", received_bytes: 0, total_bytes: 0 });
      const response = await fetch_fn(parsed_url.href, { signal: controller.signal });
      if (!response.ok) {
        throw new VocabularyImportError(
          "vocabulary_import_failed",
          `Community source request failed with status ${String(response.status)}`,
        );
      }
      const text = await read_bounded_text_response(response, on_progress, () => cancelled);
      const path_name = parsed_url.pathname.split("/").at(-1) ?? "";
      await import_text_into_database(
        deps.database,
        text,
        path_name,
        {
          format_override: source.format,
          package_id: source.id,
          changelog: `Synced from ${parsed_url.hostname}`,
          ...(source.mapping === undefined ? {} : { column_mapping: source.mapping }),
        },
        {
          is_cancelled: () => cancelled,
          set_builder: (instance) => {
            builder = instance;
          },
          ...(on_progress === undefined ? {} : { on_progress }),
        },
      );
    } catch (error) {
      throw normalize_import_error(error);
    }
  }

  return { cancel, completed: run() };
}
