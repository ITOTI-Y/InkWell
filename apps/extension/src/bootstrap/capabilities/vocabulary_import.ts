import {
  VOCABULARY_TOKEN_REFERENCE,
  type VocabularyRemoteSettings,
} from "@tavern-canvas/contracts";
import { VocabularySourceFileRepository, type StorageDatabase } from "@tavern-canvas/storage";
import {
  COMMUNITY_VOCABULARY_SOURCES,
  DEFAULT_MAX_BATCH_PAYLOAD_LENGTH,
  extract_csv_header,
  preview_community_csv,
  ImportBuilder,
  VocabularyPackageStore,
  type ExtendedVocabularyImportFormat,
  type ImportedRecordDraft,
  type VocabularyColumnMapping,
  type VocabularySourceVersion,
} from "@tavern-canvas/vocabulary";

import type { SecretResolverPort } from "../../host/sillytavern_secret_resolver.js";
import { with_hub_token } from "../../modules/vocabulary/vocabulary_catalog_client.js";
import type {
  CommunityVocabularySourceInput,
  VocabularyImportProgressView,
  VocabularySyncResult,
} from "../../ui/contracts/ui_capabilities.js";
import { VocabularyImportError } from "./_vocabulary_import_error.js";

const VOCABULARY_NAMESPACE = "vocabulary";
const LOCAL_IMPORT_PACKAGE_ID = "local-import";
const LOCAL_IMPORT_DATA_VERSION = "1.0.0";
const LOCAL_IMPORT_MINIMUM_EXTENSION_VERSION = "3.0.0";
const LOCAL_IMPORT_CHANGELOG = "Imported from a local file";
const MAX_REMOTE_SOURCE_BYTES = 256 * 1024 * 1024;

export interface VocabularyImportOperation<Result = void> {
  readonly completed: Promise<Result>;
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

const STREAM_BATCH = 256 * 1024;
type ProgressListener = (progress: VocabularyImportProgressView) => void;

function create_builder(
  database: StorageDatabase,
  options: VocabularyImportOptions,
  on_progress?: ProgressListener,
): ImportBuilder {
  return new ImportBuilder({
    store: new VocabularyPackageStore(database, VOCABULARY_NAMESPACE),
    package_id: sanitize_package_id(options.package_id),
    data_version: LOCAL_IMPORT_DATA_VERSION,
    minimum_extension_version: LOCAL_IMPORT_MINIMUM_EXTENSION_VERSION,
    changelog: options.changelog ?? LOCAL_IMPORT_CHANGELOG,
    max_total_records: 2_000_000,
    ...(on_progress ? { on_progress } : {}),
  });
}

async function append_stream(
  builder: ImportBuilder,
  stream: ReadableStream<Uint8Array>,
  name: string,
  options: VocabularyImportOptions,
  total: number,
  signal: AbortSignal,
  on_progress?: ProgressListener,
  minimum_posts = 0,
  byte_limit = Infinity,
  on_records?: (records: readonly ImportedRecordDraft[]) => void,
): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let received = 0;
  let accepted = 0;
  let format: ExtendedVocabularyImportFormat | undefined;
  let headers: readonly string[] | undefined;
  let mapping = options.column_mapping;
  let first = true;
  let pending = "";
  let scanned = 0;
  let boundary = 0;
  let quoted = false;
  let field_start = true;
  const csv =
    options.format_override === "csv" ||
    (options.format_override !== "jsonl" && !/\.(?:jsonl|ndjson)$/iu.test(name));

  function flush(end: number): void {
    let payload = pending.slice(0, end);
    pending = pending.slice(end);
    scanned -= end;
    boundary = 0;
    if (!payload.trim()) return;
    format ??= infer_import_format(name, payload, options);
    if (first && format === "community_csv") {
      const header = extract_csv_header(payload.trimStart(), options.column_mapping);
      headers = header.header_columns;
      payload = header.body;
      if (!headers) {
        const inferred = preview_community_csv(payload, {
          column_mapping: { has_header: false },
        }).resolved_mapping;
        mapping = {
          tag_col: inferred.tag_col ?? 0,
          zh_col: inferred.zh_col ?? -1,
          aliases_col: inferred.aliases_col ?? -1,
          count_col: inferred.count_col ?? -1,
          category_col: inferred.category_col ?? -1,
          notes_col: inferred.notes_col ?? -1,
          ...mapping,
          has_header: false,
        };
      }
    }
    first = false;
    if (!payload.trim()) return;
    const result = builder.append(
      {
        format,
        payload,
        ...(mapping ? { column_mapping: mapping } : {}),
        ...(headers ? { header_columns: headers } : {}),
      },
      minimum_posts,
    );
    accepted += result.records.length;
    on_records?.(result.records);
  }

  const cancel = (): void => {
    void reader.cancel().catch(() => undefined);
  };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    for (;;) {
      signal.throwIfAborted();
      const { value, done } = await reader.read();
      signal.throwIfAborted();
      received += value?.byteLength ?? 0;
      if (received > byte_limit) {
        throw new VocabularyImportError(
          "vocabulary_import_size_limit",
          "Download: " + String(received) + " / " + String(byte_limit) + " bytes",
        );
      }
      pending += decoder.decode(value, { stream: !done });
      // Only a newline outside a quoted CSV field ends a record. Escaped quotes may span chunks.
      while (scanned < pending.length) {
        const ch = pending[scanned];
        if (csv && ch === '"' && (quoted || field_start)) {
          if (quoted && scanned + 1 === pending.length && !done) break;
          if (quoted && pending[scanned + 1] === '"') scanned++;
          else quoted = !quoted;
          field_start = false;
        } else if (!quoted) {
          field_start = ch === "," || ch === "\r" || ch === "\n";
          if (ch === "\n" || ch === "\r") boundary = scanned + 1;
        }
        scanned++;
        if (scanned > DEFAULT_MAX_BATCH_PAYLOAD_LENGTH)
          throw new VocabularyImportError(
            "vocabulary_import_size_limit",
            "Record length: " +
              String(scanned) +
              " / " +
              String(DEFAULT_MAX_BATCH_PAYLOAD_LENGTH) +
              " characters",
          );
        if (boundary >= STREAM_BATCH || (scanned >= STREAM_BATCH && boundary > 0)) flush(boundary);
      }
      on_progress?.({ phase: "reading", received_bytes: received, total_bytes: total });
      if (done) break;
    }
    if (quoted)
      throw new VocabularyImportError(
        "vocabulary_import_invalid_format",
        "Unclosed quoted CSV field",
      );
    flush(pending.length);
    if (!accepted)
      throw new VocabularyImportError("vocabulary_import_invalid_file", "No valid tags to import");
  } catch (error) {
    cancel();
    throw error;
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

export function start_vocabulary_import(
  database: StorageDatabase | null,
  file: Blob,
  on_progress?: (progress: VocabularyImportProgressView) => void,
  options: VocabularyImportOptions = {},
): VocabularyImportOperation {
  const controller = new AbortController();
  let builder: ImportBuilder | null = null;

  function cancel(): void {
    controller.abort();
    builder?.cancel();
  }

  function throw_if_cancelled(): void {
    if (controller.signal.aborted) {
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
    try {
      const name = file_name(file);
      if (
        /\.(csv|tsv)$/iu.test(name) ||
        (file.size > STREAM_BATCH && /\.(jsonl|ndjson)$/iu.test(name))
      ) {
        builder = create_builder(database, options, on_progress);
        await append_stream(
          builder,
          file.stream(),
          name,
          options,
          file.size,
          controller.signal,
          on_progress,
        );
        throw_if_cancelled();
        await builder.finish();
        return;
      }
      const text = await file.text();
      throw_if_cancelled();
      on_progress?.({ phase: "reading", received_bytes: file.size, total_bytes: file.size });
      const format = infer_import_format(name, text, options);
      builder = create_builder(database, options, on_progress);
      await builder.import_batch({
        format,
        batch_index: 0,
        batch_count: 1,
        payload: text,
        ...(options.column_mapping ? { column_mapping: options.column_mapping } : {}),
      });
      throw_if_cancelled();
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

/** Raise this when the same file would be read into different tags, or old copies keep the old tags. */
const SOURCE_READER_REVISION = 1;

function reading_options(source: CommunityVocabularySourceInput): string {
  return JSON.stringify([
    SOURCE_READER_REVISION,
    source.format,
    source.minimum_posts ?? 0,
    source.mapping ?? null,
  ]);
}

function parse_source_url(source: CommunityVocabularySourceInput): URL {
  if (!URL.canParse(source.url) || new URL(source.url).protocol !== "https:")
    throw new VocabularyImportError(
      "vocabulary_import_invalid_format",
      source.id + ": Community vocabulary sources require HTTPS",
    );
  return new URL(source.url);
}

/** A server marks the same version as weak (`W/`) when it compresses the response. */
function response_version(response: Response): string | null {
  return (
    response.headers.get("etag")?.replace(/^W\//u, "") ?? response.headers.get("last-modified")
  );
}

/** Null when the server does not tell; the file is then downloaded. */
async function current_version(
  fetch_fn: typeof fetch,
  url: URL,
  signal: AbortSignal,
): Promise<string | null> {
  try {
    const response = await fetch_fn(url.href, { method: "HEAD", cache: "no-cache", signal });
    return response.ok ? response_version(response) : null;
  } catch {
    signal.throwIfAborted();
    return null;
  }
}

async function save_source_copy(
  files: VocabularySourceFileRepository,
  source: VocabularySourceVersion,
  lines: readonly Blob[],
): Promise<void> {
  const content = new Blob([...lines]);
  const gzip = await new Response(
    content.stream().pipeThrough(new CompressionStream("gzip")),
  ).arrayBuffer();
  await files.put({ ...source, byte_length: content.size, gzip });
}

export function start_community_source_sync(
  deps: CommunitySourceSyncDeps,
  source: CommunityVocabularySourceInput | readonly CommunityVocabularySourceInput[],
  on_progress?: ProgressListener,
): VocabularyImportOperation<VocabularySyncResult> {
  const sources: readonly CommunityVocabularySourceInput[] = Array.isArray(source)
    ? source
    : [source];
  const controller = new AbortController();
  const { signal } = controller;
  let builder: ImportBuilder | null = null;

  async function run(): Promise<VocabularySyncResult> {
    if (!deps.database)
      throw new VocabularyImportError(
        "vocabulary_import_unavailable",
        "Vocabulary import requires IndexedDB",
      );
    const first = sources[0];
    if (!first)
      throw new VocabularyImportError("vocabulary_import_invalid_file", "Select a source");
    let fetch_fn: typeof fetch = deps.fetch_impl ?? ((input, init) => fetch(input, init));
    if (deps.remote?.token_saved && deps.secrets) {
      const token = await deps.secrets.resolve_secret(VOCABULARY_TOKEN_REFERENCE);
      if (token.trim()) fetch_fn = with_hub_token(fetch_fn, token);
    }

    on_progress?.({ phase: "checking" });
    const files = new VocabularySourceFileRepository(deps.database);
    const active = await new VocabularyPackageStore(
      deps.database,
      VOCABULARY_NAMESPACE,
    ).find_active_or_confirmed();
    const installed = active?.sources ?? [];
    const checked = await Promise.all(
      sources.map(async (entry) => {
        const url = parse_source_url(entry);
        const options = reading_options(entry);
        const same_file = (held: VocabularySourceVersion): boolean =>
          held.url === url.href && held.options === options;
        const copy = await files.get(url.href);
        const held = [...installed, ...(copy === null ? [] : [copy])].filter(same_file);
        const latest = held.length > 0 ? await current_version(fetch_fn, url, signal) : null;
        return { entry, url, options, latest };
      }),
    );
    signal.throwIfAborted();
    if (
      installed.length === checked.length &&
      checked.every(({ url, options, latest }, index) => {
        const current = installed[index];
        return (
          current?.url === url.href && current.options === options && current.version === latest
        );
      })
    ) {
      return { status: "up_to_date" };
    }

    builder = create_builder(
      deps.database,
      {
        package_id: sources.every((s) => s.id === first.id) ? first.id : "community-merged",
        changelog:
          "Community vocabulary: " +
          [...new Set(sources.map((s) => s.id))].join(", ").slice(0, 4000),
      },
      on_progress,
    );
    const versions: VocabularySourceVersion[] = [];
    let unchanged = 0;
    for (const { entry, url, options, latest } of checked) {
      signal.throwIfAborted();
      try {
        const copy = latest === null ? null : await files.get(url.href);
        if (copy?.options === options && copy.version === latest) {
          await append_stream(
            builder,
            new Blob([copy.gzip]).stream().pipeThrough(new DecompressionStream("gzip")),
            "copy.jsonl",
            { format_override: "jsonl" },
            copy.byte_length,
            signal,
            on_progress,
          );
          versions.push({ url: url.href, options, version: copy.version });
          unchanged += 1;
          continue;
        }
        on_progress?.({ phase: "reading", received_bytes: 0, total_bytes: 0 });
        const response = await fetch_fn(url.href, { cache: "no-cache", signal });
        if (!response.ok || !response.body) {
          await response.body?.cancel();
          throw new VocabularyImportError(
            "vocabulary_import_failed",
            "HTTP " + String(response.status),
          );
        }
        const total = Number(response.headers.get("content-length")) || 0;
        if (total > MAX_REMOTE_SOURCE_BYTES) {
          await response.body.cancel();
          throw new VocabularyImportError(
            "vocabulary_import_size_limit",
            "Download: " + String(total) + " / " + String(MAX_REMOTE_SOURCE_BYTES) + " bytes",
          );
        }
        const version = response_version(response);
        const lines: Blob[] = [];
        await append_stream(
          builder,
          response.body,
          url.pathname,
          {
            format_override: entry.format,
            ...(entry.mapping ? { column_mapping: entry.mapping } : {}),
          },
          total,
          signal,
          on_progress,
          entry.minimum_posts,
          MAX_REMOTE_SOURCE_BYTES,
          version === null
            ? undefined
            : (records) => {
                lines.push(new Blob(records.map((record) => JSON.stringify(record) + "\n")));
              },
        );
        if (version !== null) {
          const downloaded = { url: url.href, options, version };
          versions.push(downloaded);
          // Without a copy, for example when storage is full, the file is downloaded again next time.
          await save_source_copy(files, downloaded, lines).catch(() => undefined);
        }
      } catch (error) {
        const failure = normalize_import_error(error);
        throw new VocabularyImportError(failure.code, entry.id + ": " + failure.message);
      }
    }
    signal.throwIfAborted();
    await files.keep_only(
      new Set([
        ...checked.map(({ url }) => url.href),
        ...COMMUNITY_VOCABULARY_SOURCES.flatMap((preset) => [
          preset.url,
          ...(preset.additional_urls ?? []),
        ]),
        ...(deps.remote?.sources ?? []).map((saved) => new URL(saved.url).href),
      ]),
    );
    await builder.finish(versions.length === checked.length ? versions : undefined);
    return { status: "updated", downloaded: checked.length - unchanged, unchanged };
  }
  return {
    cancel() {
      controller.abort();
      builder?.cancel();
    },
    completed: run().catch((error: unknown) => {
      throw normalize_import_error(error);
    }),
  };
}
