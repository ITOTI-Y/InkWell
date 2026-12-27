import {
  CredentialStorageModeSchema,
  DEFAULT_CUSTOM_PROMPT_TEMPLATES,
  DEFAULT_STRIP_SETTINGS,
  IllustrationSettingsSchema,
  TavernCanvasSettingsSchema,
  TavernCanvasUiSettingsSchema,
  TranslationSettingsSchema,
  VocabularyRemoteSettingsSchema,
  WorldInfoOverridesSchema,
  type TavernCanvasSettings,
} from "@tavern-canvas/contracts";
import {
  SettingsDocumentRepository,
  type JsonValue,
  type StorageDatabase,
} from "@tavern-canvas/storage";
import { find_community_vocabulary_source } from "@tavern-canvas/vocabulary";
import type { z } from "zod";

import type { SillyTavernSettingsHostOptions } from "./settings_port.js";

export const TAVERN_CANVAS_SETTINGS_KEY = "tavern_canvas" as const;
export const MAX_SETTINGS_SERIALIZED_BYTES = 65_536 as const;
export const MAX_HOST_BOOT_POINTER_BYTES = 4_096 as const;
export const SETTINGS_DOCUMENT_KEY = "tavern_canvas_settings" as const;

// Business, image and vocabulary data belong in IndexedDB and logs are excluded; naming them
// reports `disallowed_category` instead of `unknown_field`.
const DISALLOWED_SMALL_SETTINGS_CATEGORIES: ReadonlySet<string> = new Set([
  "profiles",
  "workflows",
  "image_data",
  "vocabulary_data",
  "logs",
]);

// Fields earlier versions or the IndexedDB boot pointer wrote; recovery drops them without a diagnostic.
const RETIRED_KEYS: ReadonlySet<string> = new Set([
  "gateway",
  "vocabulary_update_channel",
  "storage_backed",
]);

const TOP_LEVEL_KEYS: ReadonlySet<string> = new Set([
  ...Object.keys(TavernCanvasSettingsSchema.shape),
  ...RETIRED_KEYS,
]);
const UI_KEYS: ReadonlySet<string> = new Set(Object.keys(TavernCanvasUiSettingsSchema.shape));

export const DEFAULT_TAVERN_CANVAS_SETTINGS = {
  schema_version: 1,
  active_namespace: "primary",
  locale: "auto",
  credential_storage_mode: "browser_device",
  active_provider_profile_id: null,
  global_concurrency: 4,
  auto_generation_enabled: true,
  vocabulary_remote: { catalog_url: "", token_saved: false, sources: [] },
  illustration: {
    preset_source: "builtin",
    preset_name: "in_use",
    connection: { kind: "current" },
    max_chat_history: 4,
    max_images_per_message: 2,
    prompt_preset_id: null,
    world_info: { mode: "chat" },
    wardrobe_model: null,
    analysis_guidance: "",
    wardrobe_guidance: "",
    strip: DEFAULT_STRIP_SETTINGS,
    size_sets: [],
    size_set_id: null,
    size_set_by_chat: {},
    structured_output: "auto",
    analysis_reasoning: "preset",
    skip_thought: true,
    inline_analysis: false,
    story_max_scenes: 6,
    opening_default_depth: 4,
    analysis_timeout_ms: 180_000,
    analysis_retry_attempts: 3,
    analysis_retry_delay_ms: 2_000,
    reference_vibe_strength: 0.6,
    reference_img2img_strength: 0.7,
    reference_composition_prompt: "",
    outfit_preview_composition_prompt: "",
    custom_prompt_templates: { ...DEFAULT_CUSTOM_PROMPT_TEMPLATES },
  },
  world_info_overrides: {
    no_recursion_books: [],
    slim_books: [],
    slim_guidance: "",
    slim_min_length: 300,
    slim_max_ratio: 0.75,
    slim_concurrency: 4,
  },
  translation: {
    deepl_endpoint: "free",
    glossary: [],
  },
  ui: {
    color_mode: "system",
    mood: "atelier",
    radius: "soft",
    density: "comfortable",
    rail: "floating",
    inspector_width: 320,
    inspector_collapsed: false,
    optional_entry_enabled: false,
    window_bounds: null,
  },
} satisfies TavernCanvasSettings;

export type SettingsDiagnosticCode =
  "invalid_value" | "unknown_field" | "disallowed_category" | "serialized_size_exceeded";

export interface SettingsDiagnostic {
  path: string;
  code: SettingsDiagnosticCode;
}

export class SettingsSizeLimitError extends RangeError {
  readonly byte_length: number;
  readonly max_bytes: number;

  constructor(byte_length: number, max_bytes: number) {
    super(
      `Serialized settings payload (${String(byte_length)} bytes) exceeds the ${String(max_bytes)}-byte host limit`,
    );
    this.name = "SettingsSizeLimitError";
    this.byte_length = byte_length;
    this.max_bytes = max_bytes;
  }
}

/** Lightweight boot subset kept in `extensionSettings.tavern_canvas` (< 4 KiB) when IndexedDB stores the full document. */
export interface HostBootSettingsPointer {
  readonly schema_version: 1;
  readonly storage_backed: true;
  readonly active_namespace: string;
  readonly locale: TavernCanvasSettings["locale"];
  readonly credential_storage_mode: TavernCanvasSettings["credential_storage_mode"];
  readonly active_provider_profile_id: TavernCanvasSettings["active_provider_profile_id"];
  readonly global_concurrency: number;
  readonly auto_generation_enabled: boolean;
  readonly ui: TavernCanvasSettings["ui"];
}

export interface SillyTavernSettingsOptions {
  /** When provided, full `TavernCanvasSettings` persist in IndexedDB `settings_documents` while host settings hold only a `< 4 KiB` boot pointer. */
  readonly database?: StorageDatabase | null;
}

export interface SillyTavernSettings {
  readonly diagnostics: readonly SettingsDiagnostic[];
  get_settings(): TavernCanvasSettings;
  update_settings(partial: Partial<TavernCanvasSettings>): TavernCanvasSettings;
  replace_settings(candidate: TavernCanvasSettings): TavernCanvasSettings;
  /** Loads full settings from IndexedDB `settings_documents` or losslessly migrates legacy host settings on first boot. */
  hydrate(): Promise<TavernCanvasSettings>;
  /** Reloads settings from IndexedDB (e.g. after archive import). */
  reload_from_storage(): Promise<TavernCanvasSettings>;
  flush(): Promise<void>;
  stop(): Promise<void>;
}

function is_plain_record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clone_default(): TavernCanvasSettings {
  return structuredClone(DEFAULT_TAVERN_CANVAS_SETTINGS);
}

function stringify(value: unknown): string | undefined {
  return JSON.stringify(value);
}

export function measure_serialized_bytes(raw: unknown): number | null {
  try {
    const serialized = stringify(raw);
    return serialized === undefined ? 0 : new TextEncoder().encode(serialized).length;
  } catch {
    return null;
  }
}

export function build_host_boot_pointer(settings: TavernCanvasSettings): HostBootSettingsPointer {
  const pointer: HostBootSettingsPointer = {
    schema_version: 1,
    storage_backed: true,
    active_namespace: settings.active_namespace,
    locale: settings.locale,
    credential_storage_mode: settings.credential_storage_mode,
    active_provider_profile_id: settings.active_provider_profile_id,
    global_concurrency: settings.global_concurrency,
    auto_generation_enabled: settings.auto_generation_enabled,
    ui: structuredClone(settings.ui),
  };
  const byte_length = measure_serialized_bytes(pointer);
  if (byte_length === null || byte_length > MAX_HOST_BOOT_POINTER_BYTES) {
    throw new SettingsSizeLimitError(byte_length ?? 0, MAX_HOST_BOOT_POINTER_BYTES);
  }
  return pointer;
}

function report_unknown_fields(
  record: Record<string, unknown>,
  known_keys: ReadonlySet<string>,
  path_prefix: string,
  diagnostics: SettingsDiagnostic[],
): void {
  for (const key of Object.keys(record)) {
    if (known_keys.has(key)) {
      continue;
    }
    const path = path_prefix === "" ? key : `${path_prefix}.${key}`;
    const code: SettingsDiagnosticCode = DISALLOWED_SMALL_SETTINGS_CATEGORIES.has(key)
      ? "disallowed_category"
      : "unknown_field";
    diagnostics.push({ path, code });
  }
}

function recover_field<T>(
  schema: z.ZodType<T>,
  value: unknown,
  fallback: T,
  path: string,
  diagnostics: SettingsDiagnostic[],
): T {
  const parsed = schema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  diagnostics.push({ path, code: "invalid_value" });
  return fallback;
}

/** Recovers each field of a nested object on its own, so one invalid field keeps its valid siblings. */
function recover_fields<T extends Record<string, unknown>>(
  shape: { readonly [K in keyof T]: z.ZodType<T[K]> },
  raw: unknown,
  defaults: T,
  path: string,
  diagnostics: SettingsDiagnostic[],
): T {
  if (!is_plain_record(raw)) {
    if (raw !== undefined) {
      diagnostics.push({ path, code: "invalid_value" });
    }
    return structuredClone(defaults);
  }
  report_unknown_fields(raw, new Set(Object.keys(shape)), path, diagnostics);
  const recovered: Partial<T> = {};
  for (const key of Object.keys(shape) as (keyof T & string)[]) {
    if (raw[key] === undefined) {
      recovered[key] = structuredClone(defaults[key]);
      continue;
    }
    recovered[key] = recover_field(
      shape[key],
      raw[key],
      structuredClone(defaults[key]),
      `${path}.${key}`,
      diagnostics,
    );
  }
  return recovered as T;
}

function recover_ui(raw: unknown, diagnostics: SettingsDiagnostic[]): TavernCanvasSettings["ui"] {
  const default_ui = DEFAULT_TAVERN_CANVAS_SETTINGS.ui;
  if (!is_plain_record(raw)) {
    if (raw !== undefined) {
      diagnostics.push({ path: "ui", code: "invalid_value" });
    }
    return structuredClone(default_ui);
  }

  report_unknown_fields(raw, UI_KEYS, "ui", diagnostics);

  return recover_fields<TavernCanvasSettings["ui"]>(
    TavernCanvasUiSettingsSchema.shape,
    raw,
    default_ui,
    "ui",
    diagnostics,
  );
}

function recover_settings(
  raw: unknown,
  diagnostics: SettingsDiagnostic[],
  enforce_host_cap: boolean,
): TavernCanvasSettings {
  if (raw === undefined) {
    return clone_default();
  }

  const serialized_bytes = measure_serialized_bytes(raw);
  if (
    serialized_bytes === null ||
    (enforce_host_cap && serialized_bytes > MAX_SETTINGS_SERIALIZED_BYTES)
  ) {
    diagnostics.push({
      path: TAVERN_CANVAS_SETTINGS_KEY,
      code: serialized_bytes === null ? "invalid_value" : "serialized_size_exceeded",
    });
    return clone_default();
  }

  if (!is_plain_record(raw)) {
    diagnostics.push({ path: TAVERN_CANVAS_SETTINGS_KEY, code: "invalid_value" });
    return clone_default();
  }

  report_unknown_fields(raw, TOP_LEVEL_KEYS, "", diagnostics);
  const defaults = DEFAULT_TAVERN_CANVAS_SETTINGS;

  return {
    schema_version: recover_field(
      TavernCanvasSettingsSchema.shape.schema_version,
      raw.schema_version,
      defaults.schema_version,
      "schema_version",
      diagnostics,
    ),
    active_namespace: recover_field(
      TavernCanvasSettingsSchema.shape.active_namespace,
      raw.active_namespace,
      defaults.active_namespace,
      "active_namespace",
      diagnostics,
    ),
    locale: recover_field(
      TavernCanvasSettingsSchema.shape.locale,
      raw.locale,
      defaults.locale,
      "locale",
      diagnostics,
    ),
    credential_storage_mode: recover_field(
      CredentialStorageModeSchema,
      raw.credential_storage_mode,
      defaults.credential_storage_mode,
      "credential_storage_mode",
      diagnostics,
    ),
    active_provider_profile_id: recover_field(
      TavernCanvasSettingsSchema.shape.active_provider_profile_id,
      raw.active_provider_profile_id,
      defaults.active_provider_profile_id,
      "active_provider_profile_id",
      diagnostics,
    ),
    global_concurrency: recover_field(
      TavernCanvasSettingsSchema.shape.global_concurrency,
      raw.global_concurrency,
      defaults.global_concurrency,
      "global_concurrency",
      diagnostics,
    ),
    auto_generation_enabled: recover_field(
      TavernCanvasSettingsSchema.shape.auto_generation_enabled,
      raw.auto_generation_enabled,
      defaults.auto_generation_enabled,
      "auto_generation_enabled",
      diagnostics,
    ),
    vocabulary_remote: recover_fields<TavernCanvasSettings["vocabulary_remote"]>(
      VocabularyRemoteSettingsSchema.shape,
      raw.vocabulary_remote,
      defaults.vocabulary_remote,
      "vocabulary_remote",
      diagnostics,
    ),
    illustration: recover_fields<TavernCanvasSettings["illustration"]>(
      IllustrationSettingsSchema.shape,
      raw.illustration,
      defaults.illustration,
      "illustration",
      diagnostics,
    ),
    translation: recover_fields<TavernCanvasSettings["translation"]>(
      TranslationSettingsSchema.shape,
      raw.translation,
      defaults.translation,
      "translation",
      diagnostics,
    ),
    world_info_overrides: recover_fields<TavernCanvasSettings["world_info_overrides"]>(
      WorldInfoOverridesSchema.shape,
      raw.world_info_overrides,
      defaults.world_info_overrides,
      "world_info_overrides",
      diagnostics,
    ),
    ui: recover_ui(raw.ui, diagnostics),
  };
}

function migrate_vocabulary_sources(settings: TavernCanvasSettings): TavernCanvasSettings {
  const remote = settings.vocabulary_remote;
  const sources = remote.sources.flatMap((source) => {
    if (source.kind === "custom_csv" || source.kind === "custom_jsonl") return [source];
    const url = new URL(source.url);
    if (url.search || url.hash || url.username || url.password) return [source];
    if (
      source.id === "wangjue520-danbooru-zh-dict" &&
      url.origin === "https://github.com" &&
      url.pathname === "/wangjue520/danbooru-zh-dict/raw/main/danbooru.csv"
    )
      return [];
    if (url.origin !== "https://huggingface.co") return [source];
    const moved =
      (source.id === "amenorira-danbooru-zh" &&
        url.pathname ===
          "/datasets/amenorira/danbooru-tags-data-zh/resolve/main/danbooru_tags_zh.csv") ||
      (source.id === "newtextdoc1111-danbooru-tag-csv" &&
        url.pathname === "/datasets/newtextdoc1111/danbooru-tag-csv/resolve/main/danbooru.csv");
    const preset = moved && find_community_vocabulary_source(source.id);
    return preset ? [{ ...source, url: preset.url, name: preset.name }] : [source];
  });
  if (
    sources.length === remote.sources.length &&
    sources.every((s, i) => s === remote.sources[i])
  ) {
    return settings;
  }
  return { ...settings, vocabulary_remote: { ...remote, sources } };
}

function assert_within_host_limit(value: unknown): void {
  const bytes = measure_serialized_bytes(value);
  if (bytes === null || bytes > MAX_SETTINGS_SERIALIZED_BYTES) {
    throw new SettingsSizeLimitError(bytes ?? 0, MAX_SETTINGS_SERIALIZED_BYTES);
  }
}

export function create_sillytavern_settings(
  host: SillyTavernSettingsHostOptions,
  options: SillyTavernSettingsOptions = {},
): SillyTavernSettings {
  const { extension_settings, save_settings, scheduler } = host;
  const database = options.database ?? null;
  const documents = database === null ? null : new SettingsDocumentRepository(database);
  const diagnostics: SettingsDiagnostic[] = [];
  const raw_initial = extension_settings[TAVERN_CANVAS_SETTINGS_KEY];
  const was_pointer = is_plain_record(raw_initial) && raw_initial.storage_backed === true;
  // When IndexedDB is available, legacy host payloads exceeding 64 KiB are still migrated losslessly.
  const initial = recover_settings(raw_initial, diagnostics, documents === null);
  let current = migrate_vocabulary_sources(initial);
  extension_settings[TAVERN_CANVAS_SETTINGS_KEY] =
    documents === null ? current : build_host_boot_pointer(current);

  let dirty = false;
  let flush_scheduled = false;
  let pending_document_write: Promise<void> = Promise.resolve();

  function queue_document_write(snapshot: TavernCanvasSettings): void {
    if (documents === null) {
      return;
    }
    const payload = structuredClone(snapshot) as unknown as JsonValue;
    pending_document_write = pending_document_write
      .catch(() => undefined)
      .then(async () => {
        await documents.upsert(snapshot.active_namespace, SETTINGS_DOCUMENT_KEY, payload);
      });
  }

  async function flush(): Promise<void> {
    await pending_document_write.catch(() => undefined);
    if (!dirty) {
      return;
    }
    dirty = false;
    await save_settings();
  }

  function schedule_flush(): void {
    if (flush_scheduled) {
      return;
    }
    flush_scheduled = true;
    scheduler.schedule(async () => {
      flush_scheduled = false;
      await flush();
    });
  }

  function apply(candidate: TavernCanvasSettings): TavernCanvasSettings {
    const next = migrate_vocabulary_sources(candidate);
    if (documents !== null) {
      const pointer = build_host_boot_pointer(next);
      assert_within_host_limit(pointer);
      current = next;
      extension_settings[TAVERN_CANVAS_SETTINGS_KEY] = pointer;
      queue_document_write(next);
    } else {
      assert_within_host_limit(next);
      current = next;
      extension_settings[TAVERN_CANVAS_SETTINGS_KEY] = current;
    }
    dirty = true;
    schedule_flush();
    return current;
  }

  async function load_from_documents(migrate_if_missing: boolean): Promise<TavernCanvasSettings> {
    if (documents === null) {
      return current;
    }
    const namespace = current.active_namespace;
    const stored = await documents.get(namespace, SETTINGS_DOCUMENT_KEY);
    if (stored !== null) {
      const recovered = recover_settings(stored.payload, [], false);
      current = migrate_vocabulary_sources(recovered);
      if (
        current !== recovered &&
        is_plain_record(stored.payload) &&
        is_plain_record(stored.payload.vocabulary_remote)
      ) {
        await documents.upsert(namespace, SETTINGS_DOCUMENT_KEY, {
          ...stored.payload,
          vocabulary_remote: {
            ...stored.payload.vocabulary_remote,
            sources: current.vocabulary_remote.sources,
          },
        } as JsonValue);
      }
      extension_settings[TAVERN_CANVAS_SETTINGS_KEY] = build_host_boot_pointer(current);
      return current;
    }
    if (migrate_if_missing) {
      await documents.upsert(
        current.active_namespace,
        SETTINGS_DOCUMENT_KEY,
        structuredClone(current) as unknown as JsonValue,
      );
      extension_settings[TAVERN_CANVAS_SETTINGS_KEY] = build_host_boot_pointer(current);
      if (!was_pointer && raw_initial !== undefined) {
        dirty = true;
        schedule_flush();
      }
    }
    return current;
  }

  if (documents === null && current !== initial) {
    dirty = true;
    schedule_flush();
  }

  return {
    diagnostics,
    get_settings() {
      return current;
    },
    update_settings(partial) {
      const candidate = { ...current, ...partial };
      return apply(TavernCanvasSettingsSchema.parse(candidate));
    },
    replace_settings(candidate) {
      return apply(TavernCanvasSettingsSchema.parse(candidate));
    },
    hydrate: () => load_from_documents(true),
    reload_from_storage: () => load_from_documents(false),
    flush,
    async stop() {
      await flush();
    },
  };
}
