import { z } from "zod";

import { VocabularyRecordSchema } from "@tavern-canvas/contracts";

import {
  ImportSourceFormatError,
  type ImportBatchParseResult,
  type ImportedRecordDraft,
  type MalformedImportRecord,
} from "./import_source.js";

export const CommunityImportFormatSchema = z.enum([
  "community_csv",
  "community_jsonl",
  "deepghs_site_tags_csv",
  "amenorira_zh_csv",
  "tagcomplete_csv",
]);
export type CommunityImportFormat = z.infer<typeof CommunityImportFormatSchema>;

export interface VocabularyColumnMapping {
  readonly default_category?: string;
  readonly tag_col?: string | number;
  readonly zh_col?: string | number;
  readonly category_col?: string | number;
  readonly count_col?: string | number;
  readonly aliases_col?: string | number;
  readonly notes_col?: string | number;
  /** Override whether the first non-empty row is treated as a header row; auto-detected when omitted. */
  readonly has_header?: boolean;
}

export interface CsvParseOptions {
  readonly column_mapping?: VocabularyColumnMapping;
  /** Header row captured from batch 0 when parsing subsequent CSV chunks. */
  readonly header_columns?: readonly string[];
  readonly preset_hint?: CommunityImportFormat;
}

export interface CsvPreviewResult {
  readonly has_header: boolean;
  readonly columns: readonly string[];
  readonly resolved_mapping: {
    readonly tag_col: string | number | null;
    readonly zh_col: string | number | null;
    readonly category_col: string | number | null;
    readonly count_col: string | number | null;
    readonly aliases_col: string | number | null;
    readonly notes_col: string | number | null;
  };
  readonly sample_rows: readonly (readonly string[])[];
  readonly sample_records: readonly ImportedRecordDraft[];
  readonly malformed_count: number;
}

const ImportedRecordDraftSchema = VocabularyRecordSchema.omit({ record_id: true });

const DANBOORU_NUMERIC_CATEGORY: Readonly<Record<string, string>> = {
  "0": "general",
  "1": "artist",
  "2": "studio",
  "3": "copyright",
  "4": "character",
  "5": "meta",
  "6": "deprecated",
};

const TAG_HEADER_ALIASES: readonly string[] = [
  "tag",
  "name",
  "en",
  "english",
  "tag_name",
  "danbooru_tag",
  "key",
];
const ZH_HEADER_ALIASES: readonly string[] = [
  "zh",
  "zh_cn",
  "cn_name",
  "zh-cn",
  "cn",
  "chinese",
  "translation",
  "translate",
  "trans",
  "desc",
  "zh_trans",
  "中文",
  "翻译",
];
const CATEGORY_HEADER_ALIASES: readonly string[] = [
  "category",
  "cat",
  "type",
  "group",
  "tag_type",
  "分类",
];
const COUNT_HEADER_ALIASES: readonly string[] = [
  "post_count",
  "count",
  "popularity",
  "freq",
  "frequency",
  "uses",
  "posts",
  "热度",
];
const ALIASES_HEADER_ALIASES: readonly string[] = [
  "aliases",
  "alias",
  "alt",
  "synonyms",
  "other_names",
  "别名",
];
const NOTES_HEADER_ALIASES: readonly string[] = [
  "notes",
  "note",
  "description",
  "wiki",
  "remark",
  "备注",
];

const ALL_KNOWN_HEADERS: ReadonlySet<string> = new Set([
  "id",
  "is_deprecated",
  "created_at",
  "updated_at",
  ...TAG_HEADER_ALIASES,
  ...ZH_HEADER_ALIASES,
  ...CATEGORY_HEADER_ALIASES,
  ...COUNT_HEADER_ALIASES,
  ...ALIASES_HEADER_ALIASES,
  ...NOTES_HEADER_ALIASES,
]);

function strip_bom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/** RFC 4180 CSV parser supporting quoted fields, escaped quotes (`""`), and embedded newlines. */
export function parse_csv_rows(text: string): string[][] {
  const input = strip_bom(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let in_quotes = false;
  let index = 0;

  while (index < input.length) {
    const ch = input[index];
    if (in_quotes) {
      if (ch === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        in_quotes = false;
        index += 1;
        continue;
      }
      field += ch ?? "";
      index += 1;
      continue;
    }

    if (ch === '"' && field.length === 0) {
      in_quotes = true;
      index += 1;
      continue;
    }
    if (ch === ",") {
      row.push(field);
      field = "";
      index += 1;
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && input[index + 1] === "\n") {
        index += 2;
      } else {
        index += 1;
      }
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
      continue;
    }
    field += ch ?? "";
    index += 1;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.trim().length > 0)) {
      rows.push(row);
    }
  }
  return rows;
}

function normalize_header(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/gu, "_");
}

function looks_like_header_row(row: readonly string[]): boolean {
  if (row.length === 0) {
    return false;
  }
  let matched = 0;
  for (const cell of row) {
    if (ALL_KNOWN_HEADERS.has(normalize_header(cell))) {
      matched += 1;
    }
  }
  if (matched >= 2) {
    return true;
  }
  if (row.length === 1 && matched === 1) {
    return true;
  }
  // If second column is numeric (Danbooru category or count) and first is not a known header, it is data.
  const first_norm = normalize_header(row[0] ?? "");
  return (
    TAG_HEADER_ALIASES.includes(first_norm) &&
    row.length >= 2 &&
    !/^\d+$/u.test((row[1] ?? "").trim())
  );
}

function has_cjk(value: string): boolean {
  return /[\u3400-\u9fff\uf900-\ufaff]/u.test(value);
}

interface ResolvedColumnIndices {
  readonly tag: number | null;
  readonly zh: number | null;
  readonly category: number | null;
  readonly count: number | null;
  readonly aliases: number | null;
  readonly notes: number | null;
}

function resolve_selector(
  selector: string | number | undefined,
  normalized_headers: readonly string[] | null,
): number | null {
  if (selector === undefined) {
    return null;
  }
  if (typeof selector === "number") {
    return Number.isInteger(selector) && selector >= 0 ? selector : null;
  }
  const trimmed = selector.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (/^\d+$/u.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }
  if (normalized_headers === null) {
    return null;
  }
  const target = normalize_header(trimmed);
  const index = normalized_headers.indexOf(target);
  return index >= 0 ? index : null;
}

function find_header_index(
  normalized_headers: readonly string[],
  aliases: readonly string[],
): number | null {
  for (const alias of aliases) {
    const index = normalized_headers.indexOf(alias);
    if (index >= 0) {
      return index;
    }
  }
  return null;
}

function infer_headerless_indices(
  sample_rows: readonly (readonly string[])[],
  preset_hint: CommunityImportFormat | undefined,
): ResolvedColumnIndices {
  const first = sample_rows[0] ?? [];
  if (preset_hint === "deepghs_site_tags_csv") {
    return { tag: 0, category: 1, count: 2, aliases: null, zh: null, notes: null };
  }
  if (preset_hint === "amenorira_zh_csv") {
    return { tag: 0, category: 1, aliases: 2, zh: 3, count: 4, notes: 5 };
  }
  if (first.length === 2) {
    const second_is_int = /^\d+$/u.test((first[1] ?? "").trim());
    const second_has_cjk = sample_rows.slice(0, 10).some((row) => has_cjk(row[1] ?? ""));
    if (second_has_cjk) {
      return { tag: 0, zh: 1, category: null, count: null, aliases: null, notes: null };
    }
    if (second_is_int) {
      return { tag: 0, category: 1, zh: null, count: null, aliases: null, notes: null };
    }
    return { tag: 0, zh: 1, category: null, count: null, aliases: null, notes: null };
  }
  if (first.length === 3) {
    // Either `tag,category,post_count` or `tag,zh,category` or `tag,category,zh`.
    const col1_int = /^\d+$/u.test((first[1] ?? "").trim());
    const col2_int = /^\d+$/u.test((first[2] ?? "").trim());
    if (col1_int && col2_int) {
      return { tag: 0, category: 1, count: 2, zh: null, aliases: null, notes: null };
    }
    if (col1_int && has_cjk(first[2] ?? "")) {
      return { tag: 0, category: 1, zh: 2, count: null, aliases: null, notes: null };
    }
    if (has_cjk(first[1] ?? "") && col2_int) {
      return { tag: 0, category: 2, zh: 1, count: null, aliases: null, notes: null };
    }
    return { tag: 0, category: 1, count: 2, zh: null, aliases: null, notes: null };
  }
  if (first.length >= 4) {
    // Standard tagcomplete CSV: `tag,category,post_count,aliases` (and optional 5th col `zh`).
    const col1_int = /^\d+$/u.test((first[1] ?? "").trim());
    const col2_int = /^\d+$/u.test((first[2] ?? "").trim());
    if (col1_int && col2_int) {
      const has_fifth_zh =
        first.length >= 5 && sample_rows.slice(0, 10).some((row) => has_cjk(row[4] ?? ""));
      return {
        tag: 0,
        category: 1,
        count: 2,
        aliases: 3,
        zh: has_fifth_zh ? 4 : null,
        notes: first.length >= 6 ? 5 : null,
      };
    }
    // Bilingual CSV variant: `tag,category,aliases,zh,count,notes`
    const col3_zh = sample_rows.slice(0, 10).some((row) => has_cjk(row[3] ?? ""));
    if (col3_zh) {
      return {
        tag: 0,
        category: 1,
        aliases: 2,
        zh: 3,
        count: first.length >= 5 ? 4 : null,
        notes: first.length >= 6 ? 5 : null,
      };
    }
    return {
      tag: 0,
      category: 1,
      count: 2,
      aliases: 3,
      zh: first.length >= 5 ? 4 : null,
      notes: first.length >= 6 ? 5 : null,
    };
  }
  return { tag: 0, zh: null, category: null, count: null, aliases: null, notes: null };
}

function resolve_column_indices(
  headers: readonly string[] | null,
  sample_rows: readonly (readonly string[])[],
  mapping: VocabularyColumnMapping | undefined,
  preset_hint: CommunityImportFormat | undefined,
): ResolvedColumnIndices {
  const normalized_headers = headers === null ? null : headers.map(normalize_header);
  const inferred =
    normalized_headers !== null
      ? {
          tag: find_header_index(normalized_headers, TAG_HEADER_ALIASES) ?? 0,
          zh: find_header_index(normalized_headers, ZH_HEADER_ALIASES),
          category: find_header_index(normalized_headers, CATEGORY_HEADER_ALIASES),
          count: find_header_index(normalized_headers, COUNT_HEADER_ALIASES),
          aliases: find_header_index(normalized_headers, ALIASES_HEADER_ALIASES),
          notes: find_header_index(normalized_headers, NOTES_HEADER_ALIASES),
        }
      : infer_headerless_indices(sample_rows, preset_hint);

  if (mapping === undefined) {
    return inferred;
  }
  const pick = (selector: string | number | undefined, fallback: number | null): number | null => {
    if (selector === undefined) {
      return fallback;
    }
    return resolve_selector(selector, normalized_headers);
  };
  return {
    tag: pick(mapping.tag_col, inferred.tag),
    zh: pick(mapping.zh_col, inferred.zh),
    category: pick(mapping.category_col, inferred.category),
    count: pick(mapping.count_col, inferred.count),
    aliases: pick(mapping.aliases_col, inferred.aliases),
    notes: pick(mapping.notes_col, inferred.notes),
  };
}

export function normalize_danbooru_category(raw: unknown): string | undefined {
  if (typeof raw === "number" && Number.isInteger(raw)) {
    return DANBOORU_NUMERIC_CATEGORY[String(raw)] ?? String(raw);
  }
  if (typeof raw !== "string") {
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return undefined;
  }
  return (DANBOORU_NUMERIC_CATEGORY[trimmed] ?? trimmed).slice(0, 64);
}

function parse_popularity(raw: unknown): number {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(0, Math.floor(raw));
  }
  if (typeof raw !== "string") {
    return 0;
  }
  const cleaned = raw.trim().replace(/[,_\s]/gu, "");
  if (cleaned.length === 0) {
    return 0;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
}

function parse_aliases(raw: unknown, primary_tag: string): string[] {
  const pieces: string[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === "string") {
        pieces.push(item);
      }
    }
  } else if (typeof raw === "string" && raw.trim().length > 0) {
    const trimmed = raw.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (typeof item === "string") {
              pieces.push(item);
            }
          }
        }
      } catch {
        pieces.push(...trimmed.split(/[,;|/\n]/gu));
      }
    } else {
      pieces.push(...trimmed.split(/[,;|/\n]/gu));
    }
  }
  const primary_lower = primary_tag.toLowerCase();
  const seen = new Set<string>();
  const aliases: string[] = [];
  for (const piece of pieces) {
    const candidate = piece.trim().slice(0, 256);
    if (candidate.length === 0) {
      continue;
    }
    const lower = candidate.toLowerCase();
    if (lower === primary_lower || seen.has(lower)) {
      continue;
    }
    seen.add(lower);
    aliases.push(candidate);
    if (aliases.length >= 32) {
      break;
    }
  }
  return aliases;
}

function build_draft(raw: {
  readonly tag: unknown;
  readonly translation?: unknown;
  readonly category?: unknown;
  readonly popularity?: unknown;
  readonly aliases?: unknown;
  readonly description?: unknown;
}):
  | { readonly ok: true; readonly draft: ImportedRecordDraft }
  | { readonly ok: false; readonly reason: string } {
  if (typeof raw.tag !== "string") {
    return { ok: false, reason: "missing tag" };
  }
  const tag = raw.tag.trim();
  if (tag.length === 0 || tag.length > 256) {
    return { ok: false, reason: "tag is empty or exceeds 256 characters" };
  }
  const translation =
    typeof raw.translation === "string" && raw.translation.trim().length > 0
      ? raw.translation.trim().slice(0, 512)
      : undefined;
  const category = normalize_danbooru_category(raw.category);
  const popularity = parse_popularity(raw.popularity);
  const aliases = parse_aliases(raw.aliases, tag);
  const description =
    typeof raw.description === "string" && raw.description.trim().length > 0
      ? raw.description.trim().slice(0, 4_096)
      : undefined;

  const candidate = {
    tag,
    aliases,
    popularity,
    ...(translation !== undefined ? { translation } : {}),
    ...(category !== undefined ? { category } : {}),
    ...(description !== undefined ? { description } : {}),
  };
  const parsed = ImportedRecordDraftSchema.safeParse(candidate);
  if (!parsed.success) {
    return { ok: false, reason: parsed.error.message };
  }
  return { ok: true, draft: parsed.data };
}

function cell_at(row: readonly string[], index: number | null): string | undefined {
  if (index === null || index < 0 || index >= row.length) {
    return undefined;
  }
  return row[index];
}

function detect_header_row(
  first_row: readonly string[],
  mapping: VocabularyColumnMapping | undefined,
): boolean {
  if (mapping?.has_header !== undefined) {
    return mapping.has_header;
  }
  if (mapping !== undefined) {
    const normalized_first = first_row.map(normalize_header);
    const selectors = [
      mapping.tag_col,
      mapping.zh_col,
      mapping.category_col,
      mapping.count_col,
      mapping.aliases_col,
      mapping.notes_col,
    ];
    for (const selector of selectors) {
      if (
        typeof selector === "string" &&
        selector.trim().length > 0 &&
        !/^\d+$/u.test(selector.trim())
      ) {
        if (normalized_first.includes(normalize_header(selector))) {
          return true;
        }
      }
    }
  }
  return looks_like_header_row(first_row);
}

export function parse_community_csv(
  payload: string,
  options: CsvParseOptions = {},
): ImportBatchParseResult {
  const rows = parse_csv_rows(payload);
  if (rows.length === 0) {
    return { records: [], malformed: [] };
  }

  let headers: readonly string[] | null = null;
  let data_start = 0;

  if (options.header_columns !== undefined) {
    headers = options.header_columns;
    data_start = 0;
  } else {
    const first_row = rows[0] ?? [];
    const has_header = detect_header_row(first_row, options.column_mapping);
    if (has_header) {
      headers = first_row;
      data_start = 1;
    }
  }

  const data_rows = rows.slice(data_start);
  const indices = resolve_column_indices(
    headers,
    data_rows,
    options.column_mapping,
    options.preset_hint,
  );
  if (indices.tag === null) {
    throw new ImportSourceFormatError("Could not resolve a tag column for CSV vocabulary import");
  }

  const records: ImportedRecordDraft[] = [];
  const malformed: MalformedImportRecord[] = [];
  for (let offset = 0; offset < data_rows.length; offset += 1) {
    const row = data_rows[offset];
    if (row === undefined) {
      continue;
    }
    const position = data_start + offset + 1;
    const built = build_draft({
      tag: cell_at(row, indices.tag),
      translation: cell_at(row, indices.zh),
      category: cell_at(row, indices.category) ?? options.column_mapping?.default_category,
      popularity: cell_at(row, indices.count),
      aliases: cell_at(row, indices.aliases),
      description: cell_at(row, indices.notes),
    });
    if (!built.ok) {
      malformed.push({ position, reason: built.reason });
      continue;
    }
    records.push(built.draft);
  }
  return { records, malformed };
}

function read_object_field(
  object: Readonly<Record<string, unknown>>,
  explicit_key: string | number | undefined,
  aliases: readonly string[],
): unknown {
  if (typeof explicit_key === "string" && explicit_key.trim().length > 0) {
    if (explicit_key in object) {
      return object[explicit_key];
    }
    const normalized_target = normalize_header(explicit_key);
    for (const [key, value] of Object.entries(object)) {
      if (normalize_header(key) === normalized_target) {
        return value;
      }
    }
    return undefined;
  }
  const by_normalized = new Map<string, unknown>();
  for (const [key, value] of Object.entries(object)) {
    by_normalized.set(normalize_header(key), value);
  }
  for (const alias of aliases) {
    if (by_normalized.has(alias)) {
      return by_normalized.get(alias);
    }
  }
  return undefined;
}

export function parse_community_jsonl(
  payload: string,
  mapping?: VocabularyColumnMapping,
): ImportBatchParseResult {
  const records: ImportedRecordDraft[] = [];
  const malformed: MalformedImportRecord[] = [];
  const lines = strip_bom(payload).split(/\r?\n/u);

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      return;
    }
    const position = index + 1;
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch (error) {
      malformed.push({
        position,
        reason: `not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
      });
      return;
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      malformed.push({ position, reason: "expected a JSON object per line" });
      return;
    }
    const object = parsed as Record<string, unknown>;
    const built = build_draft({
      tag: read_object_field(object, mapping?.tag_col, TAG_HEADER_ALIASES),
      translation: read_object_field(object, mapping?.zh_col, ZH_HEADER_ALIASES),
      category: read_object_field(object, mapping?.category_col, CATEGORY_HEADER_ALIASES),
      popularity: read_object_field(object, mapping?.count_col, COUNT_HEADER_ALIASES),
      aliases: read_object_field(object, mapping?.aliases_col, ALIASES_HEADER_ALIASES),
      description: read_object_field(object, mapping?.notes_col, NOTES_HEADER_ALIASES),
    });
    if (!built.ok) {
      malformed.push({ position, reason: built.reason });
      return;
    }
    records.push(built.draft);
  });

  return { records, malformed };
}

/** Extracts header columns from CSV text if the first row is a header, for multi-batch CSV streaming. */
export function extract_csv_header(
  text: string,
  mapping?: VocabularyColumnMapping,
): {
  readonly has_header: boolean;
  readonly header_columns: readonly string[] | undefined;
  readonly body: string;
} {
  const normalized = strip_bom(text);
  const first_newline = normalized.indexOf("\n");
  const first_line = first_newline === -1 ? normalized : normalized.slice(0, first_newline);
  const first_rows = parse_csv_rows(first_line);
  const first_row = first_rows[0];
  if (first_row === undefined) {
    return { has_header: false, header_columns: undefined, body: normalized };
  }
  const has_header = detect_header_row(first_row, mapping);
  if (!has_header) {
    return { has_header: false, header_columns: undefined, body: normalized };
  }
  const body = first_newline === -1 ? "" : normalized.slice(first_newline + 1);
  return { has_header: true, header_columns: first_row, body };
}

/** Previews CSV column detection and sample parsed records for the Settings column-mapping UI. */
export function preview_community_csv(
  sample_text: string,
  options: CsvParseOptions & { readonly max_rows?: number } = {},
): CsvPreviewResult {
  const max_rows = options.max_rows ?? 10;
  const rows = parse_csv_rows(sample_text);
  if (rows.length === 0) {
    return {
      has_header: false,
      columns: [],
      resolved_mapping: {
        tag_col: null,
        zh_col: null,
        category_col: null,
        count_col: null,
        aliases_col: null,
        notes_col: null,
      },
      sample_rows: [],
      sample_records: [],
      malformed_count: 0,
    };
  }
  const first_row = rows[0] ?? [];
  const has_header = detect_header_row(first_row, options.column_mapping);
  const headers = has_header ? first_row : null;
  const data_rows = (has_header ? rows.slice(1) : rows).slice(0, max_rows);
  const indices = resolve_column_indices(
    headers,
    data_rows,
    options.column_mapping,
    options.preset_hint,
  );
  const label_for = (index: number | null): string | number | null => {
    if (index === null) {
      return null;
    }
    return headers !== null ? (headers[index] ?? index) : index;
  };
  const columns = headers ?? first_row.map((_, idx) => `col_${String(idx)}`);

  const sample_records: ImportedRecordDraft[] = [];
  let malformed_count = 0;
  if (indices.tag !== null) {
    for (const row of data_rows) {
      const built = build_draft({
        tag: cell_at(row, indices.tag),
        translation: cell_at(row, indices.zh),
        category: cell_at(row, indices.category),
        popularity: cell_at(row, indices.count),
        aliases: cell_at(row, indices.aliases),
        description: cell_at(row, indices.notes),
      });
      if (built.ok) {
        sample_records.push(built.draft);
      } else {
        malformed_count += 1;
      }
    }
  }

  return {
    has_header,
    columns,
    resolved_mapping: {
      tag_col: label_for(indices.tag),
      zh_col: label_for(indices.zh),
      category_col: label_for(indices.category),
      count_col: label_for(indices.count),
      aliases_col: label_for(indices.aliases),
      notes_col: label_for(indices.notes),
    },
    sample_rows: data_rows,
    sample_records,
    malformed_count,
  };
}
