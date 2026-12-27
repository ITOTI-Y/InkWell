import {
  normalize_vocabulary_search_key,
  type VocabularyCatalogEntry,
  type VocabularyCategory,
  type VocabularyRemoteSettings,
  type VocabularySearchResult,
} from "@tavern-canvas/contracts";
import {
  CustomVocabularyTagRepository,
  type CustomVocabularyTag as StoredCustomTag,
  type StorageDatabase,
} from "@tavern-canvas/storage";

import type { SecretResolverPort } from "../../host/sillytavern_secret_resolver.js";
import type { VocabularyCatalogClient } from "../../modules/vocabulary/vocabulary_catalog_client.js";
import type { VocabularyClient } from "../../modules/vocabulary/vocabulary_client.js";
import type {
  CustomVocabularyTag,
  CustomVocabularyTagDraft,
  InstalledVocabularyView,
  VocabularyCapability,
  VocabularyInstallProgressView,
  VocabularySearchPageView,
  VocabularySyncResult,
} from "../../ui/contracts/ui_capabilities.js";
import { capability_unavailable_error } from "../capability_resolution.js";
import { VocabularyImportError } from "./_vocabulary_import_error.js";
import {
  start_community_source_sync,
  start_vocabulary_import,
  type VocabularyImportOperation,
} from "./vocabulary_import.js";

export interface VocabularyCapabilityDeps {
  /** Called on each use, so a changed catalog URL or token applies to the next check or install. */
  readonly load_catalog: () => Promise<VocabularyCatalogClient>;
  /** A fresh client is needed after an install: the search Worker holds a snapshot of the installed packages. */
  readonly create_client: () => Promise<VocabularyClient>;
  readonly read_active_package: () => Promise<InstalledVocabularyView | null>;
  /** Optional database for Custom Tag CRUD and community source / CSV-JSONL import. */
  readonly database?: StorageDatabase | null;
  readonly namespace?: () => string;
  readonly now?: () => string;
  readonly remote_settings?: () => VocabularyRemoteSettings | undefined;
  readonly secrets?: SecretResolverPort | null;
  readonly fetch_impl?: typeof fetch;
  /** Called whenever the active vocabulary package or custom tags change. */
  readonly on_vocabulary_mutated?: () => void;
  /** Optional hook allowing external callers (e.g. `settings.import_vocabulary_package`) to trigger `recreate_client()`. */
  readonly register_recreate?: (recreate: () => void) => void;
}

const CUSTOM_RECORD_ID_BASE = 2_000_000_000;
const CUSTOM_MATCH_BOOST = 10_000_000;
const MAX_MERGED_PAGE_SIZE = 50;

function to_progress_view(progress: {
  readonly phase: string;
  readonly received_bytes?: number;
  readonly total_bytes?: number;
}): VocabularyInstallProgressView | null {
  switch (progress.phase) {
    case "verifying_catalog_manifest":
      return { phase: "verifying_catalog_manifest" };
    case "downloading":
      return {
        phase: "downloading",
        received_bytes: progress.received_bytes ?? 0,
        total_bytes: progress.total_bytes ?? 0,
      };
    case "verifying_package":
      return { phase: "verifying_package" };
    case "installing":
      return { phase: "installing" };
    default:
      return null;
  }
}

function to_custom_tag_view(record: StoredCustomTag): CustomVocabularyTag {
  return {
    tag: record.tag,
    category: record.category ?? "general",
    zh: record.translation ?? "",
    aliases: record.aliases,
    notes: record.description ?? "",
    updated_at: record.updated_at,
  };
}

function stable_custom_record_id(normalized_tag: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < normalized_tag.length; index += 1) {
    hash = Math.imul(hash ^ normalized_tag.charCodeAt(index), 0x01000193) >>> 0;
  }
  return CUSTOM_RECORD_ID_BASE + (hash % 100_000_000);
}

function match_custom_tag(
  tag: CustomVocabularyTag,
  normalized_query: string,
  category: VocabularyCategory | undefined,
): VocabularySearchResult | null {
  if (category !== undefined && category !== "" && tag.category !== category) {
    return null;
  }
  const normalized_tag = normalize_vocabulary_search_key(tag.tag);
  const normalized_zh = normalize_vocabulary_search_key(tag.zh);
  const normalized_aliases = tag.aliases.map(normalize_vocabulary_search_key);

  if (normalized_query === "") {
    return {
      record_id: stable_custom_record_id(normalized_tag),
      display_text: tag.tag,
      ...(tag.zh !== "" ? { translation: tag.zh } : {}),
      ...(tag.category !== "" ? { category: tag.category } : {}),
      popularity: 1_000_000,
      match_kind: "hot",
      score: CUSTOM_MATCH_BOOST,
    };
  }

  let match_kind: VocabularySearchResult["match_kind"] | null = null;
  let score = 0;
  if (normalized_tag === normalized_query) {
    match_kind = "exact";
    score = CUSTOM_MATCH_BOOST + 5_000_000;
  } else if (normalized_zh !== "" && normalized_zh === normalized_query) {
    match_kind = "translation";
    score = CUSTOM_MATCH_BOOST + 4_000_000;
  } else if (normalized_tag.startsWith(normalized_query)) {
    match_kind = "prefix";
    score = CUSTOM_MATCH_BOOST + 3_000_000;
  } else if (
    normalized_aliases.some(
      (alias) => alias === normalized_query || alias.startsWith(normalized_query),
    )
  ) {
    match_kind = "alias";
    score = CUSTOM_MATCH_BOOST + 2_500_000;
  } else if (normalized_zh !== "" && normalized_zh.includes(normalized_query)) {
    match_kind = "translation";
    score = CUSTOM_MATCH_BOOST + 2_000_000;
  } else if (
    normalized_tag.includes(normalized_query) ||
    normalized_aliases.some((alias) => alias.includes(normalized_query))
  ) {
    match_kind = "trigram";
    score = CUSTOM_MATCH_BOOST + 1_000_000;
  }

  if (match_kind === null) {
    return null;
  }
  return {
    record_id: stable_custom_record_id(normalized_tag),
    display_text: tag.tag,
    ...(tag.zh !== "" ? { translation: tag.zh } : {}),
    ...(tag.category !== "" ? { category: tag.category } : {}),
    popularity: 1_000_000,
    match_kind,
    score,
  };
}

/** Merges user custom tags and Chinese translation overrides over Worker search results. */
export function merge_custom_tags_into_page(
  page: VocabularySearchPageView,
  custom_tags: readonly CustomVocabularyTag[],
  query: string,
  category?: VocabularyCategory,
): VocabularySearchPageView {
  if (custom_tags.length === 0) {
    return page;
  }
  const normalized_query = normalize_vocabulary_search_key(query);
  const custom_by_key = new Map<string, CustomVocabularyTag>();
  for (const custom of custom_tags) {
    custom_by_key.set(normalize_vocabulary_search_key(custom.tag), custom);
  }

  const seen_keys = new Set<string>();
  const overridden_worker: VocabularySearchResult[] = [];
  for (const item of page.results) {
    const key = normalize_vocabulary_search_key(item.display_text);
    if (seen_keys.has(key)) {
      continue;
    }
    seen_keys.add(key);
    const override = custom_by_key.get(key);
    if (override === undefined) {
      overridden_worker.push(item);
      continue;
    }
    const next_category = override.category !== "" ? override.category : item.category;
    if (category !== undefined && category !== "" && next_category !== category) {
      continue;
    }
    overridden_worker.push({
      ...item,
      ...(override.zh !== ""
        ? { translation: override.zh }
        : item.translation !== undefined
          ? { translation: item.translation }
          : {}),
      ...(next_category !== undefined ? { category: next_category } : {}),
    });
  }

  const matched_custom: VocabularySearchResult[] = [];
  for (const custom of custom_tags) {
    const key = normalize_vocabulary_search_key(custom.tag);
    if (seen_keys.has(key)) {
      continue;
    }
    const hit = match_custom_tag(custom, normalized_query, category);
    if (hit !== null) {
      seen_keys.add(key);
      matched_custom.push(hit);
    }
  }

  if (matched_custom.length === 0) {
    return { results: overridden_worker, next_cursor: page.next_cursor };
  }
  matched_custom.sort((left, right) => right.score - left.score);
  return {
    results: [...matched_custom, ...overridden_worker].slice(0, MAX_MERGED_PAGE_SIZE),
    next_cursor: page.next_cursor,
  };
}

export function create_vocabulary_capability(deps: VocabularyCapabilityDeps): VocabularyCapability {
  let installing: VocabularyCatalogClient | null = null;
  let active_import: Pick<VocabularyImportOperation, "cancel"> | null = null;
  let client: Promise<VocabularyClient> | null = null;
  let custom_tags_cache: readonly CustomVocabularyTag[] | null = null;
  let custom_tags_namespace: string | null = null;

  const database = deps.database ?? null;
  const custom_repo = database === null ? null : new CustomVocabularyTagRepository(database);
  const namespace = deps.namespace ?? (() => "primary");
  const now = deps.now ?? (() => new Date().toISOString());

  function active_client(): Promise<VocabularyClient> {
    return (client ??= deps.create_client());
  }

  function recreate_client(): void {
    const disposing = client;
    client = null;
    custom_tags_cache = null;
    void disposing?.then((instance) => {
      instance.dispose();
    });
  }

  deps.register_recreate?.(recreate_client);

  async function load_custom_tags(): Promise<readonly CustomVocabularyTag[]> {
    if (custom_repo === null) {
      return [];
    }
    const ns = namespace();
    if (custom_tags_cache !== null && custom_tags_namespace === ns) {
      return custom_tags_cache;
    }
    const records = await custom_repo.list(ns).catch(() => []);
    custom_tags_cache = records.map(to_custom_tag_view);
    custom_tags_namespace = ns;
    return custom_tags_cache;
  }

  return {
    async load() {
      return (await deps.load_catalog()).list();
    },
    async installed() {
      await (await active_client()).ready();
      return deps.read_active_package();
    },
    async search(query, category) {
      const [page, custom_tags] = await Promise.all([
        (await active_client()).search(query, category === undefined ? {} : { category }),
        load_custom_tags(),
      ]);
      return merge_custom_tags_into_page(page, custom_tags, query, category);
    },
    async lookup(query) {
      const instance = await active_client();
      if (!instance.is_ready && !instance.has_failed) {
        return null;
      }
      const [page, custom_tags] = await Promise.all([instance.lookup(query), load_custom_tags()]);
      return merge_custom_tags_into_page(page, custom_tags, query);
    },
    async prepare() {
      await (await active_client()).ready();
    },
    async next_page(cursor) {
      const [page, custom_tags] = await Promise.all([
        (await active_client()).next_page(cursor),
        load_custom_tags(),
      ]);
      // Only apply translation/category overrides on subsequent pages; new custom tags already appeared on page 1.
      if (custom_tags.length === 0) {
        return page;
      }
      const by_key = new Map(
        custom_tags.map((custom) => [normalize_vocabulary_search_key(custom.tag), custom] as const),
      );
      return {
        next_cursor: page.next_cursor,
        results: page.results.map((item) => {
          const override = by_key.get(normalize_vocabulary_search_key(item.display_text));
          if (override === undefined) {
            return item;
          }
          return {
            ...item,
            ...(override.zh !== "" ? { translation: override.zh } : {}),
            ...(override.category !== "" ? { category: override.category } : {}),
          };
        }),
      };
    },
    async install(entry: VocabularyCatalogEntry, on_progress) {
      const catalog = await deps.load_catalog();
      if (active_import || installing)
        throw new VocabularyImportError("vocabulary_import_busy", "Vocabulary import in progress");
      installing = catalog;
      try {
        await catalog.install(entry, (progress) => {
          const view = to_progress_view(progress);
          if (view !== null) {
            on_progress?.(view);
          }
        });
      } finally {
        installing = null;
      }
      recreate_client();
      deps.on_vocabulary_mutated?.();
    },
    cancel_install: () => {
      installing?.cancel();
      active_import?.cancel();
    },
    list_custom_tags: load_custom_tags,
    async upsert_custom_tag(draft: CustomVocabularyTagDraft) {
      if (custom_repo === null) {
        throw capability_unavailable_error(
          "Custom vocabulary tags require IndexedDB, which is unavailable on this host",
        );
      }
      const tag = draft.tag.trim();
      if (tag.length === 0) {
        throw new TypeError("A custom vocabulary tag must not be blank");
      }
      const ns = namespace();
      const existing = await custom_repo.get(ns, tag);
      const timestamp = now();
      const aliases = [
        ...new Set(
          (draft.aliases ?? [])
            .map((alias) => alias.trim())
            .filter((alias) => alias.length > 0 && alias.toLowerCase() !== tag.toLowerCase()),
        ),
      ].slice(0, 32);
      const zh = draft.zh.trim();
      const notes = (draft.notes ?? "").trim();
      const category = draft.category.trim();
      const record: StoredCustomTag = {
        schema_version: 1,
        namespace: ns,
        tag,
        record_key: `${ns}:${tag}`,
        ...(zh.length > 0 ? { translation: zh } : {}),
        aliases,
        ...(category.length > 0 ? { category } : {}),
        popularity: existing?.popularity ?? 0,
        ...(notes.length > 0 ? { description: notes } : {}),
        created_at: existing?.created_at ?? timestamp,
        updated_at: timestamp,
      };
      await custom_repo.put(ns, record);
      custom_tags_cache = null;
      deps.on_vocabulary_mutated?.();
      return to_custom_tag_view(record);
    },
    async delete_custom_tag(tag) {
      if (custom_repo === null) {
        throw capability_unavailable_error(
          "Custom vocabulary tags require IndexedDB, which is unavailable on this host",
        );
      }
      await custom_repo.delete(namespace(), tag.trim());
      custom_tags_cache = null;
      deps.on_vocabulary_mutated?.();
    },
    async sync_community_source(source, on_progress) {
      if (active_import || installing)
        throw new VocabularyImportError("vocabulary_import_busy", "Vocabulary import in progress");
      const remote = deps.remote_settings?.();
      const operation = start_community_source_sync(
        {
          database,
          ...(remote === undefined ? {} : { remote }),
          ...(deps.secrets === undefined ? {} : { secrets: deps.secrets }),
          ...(deps.fetch_impl === undefined ? {} : { fetch_impl: deps.fetch_impl }),
        },
        source,
        on_progress,
      );
      active_import = operation;
      let result: VocabularySyncResult;
      try {
        result = await operation.completed;
      } finally {
        if (active_import === operation) {
          active_import = null;
        }
      }
      if (result.status === "updated") {
        recreate_client();
        deps.on_vocabulary_mutated?.();
      }
      return result;
    },
    async import_csv_or_jsonl(file, mapping, on_progress) {
      if (active_import || installing)
        throw new VocabularyImportError("vocabulary_import_busy", "Vocabulary import in progress");
      const operation = start_vocabulary_import(
        database,
        file,
        on_progress,
        mapping === undefined ? {} : { column_mapping: mapping },
      );
      active_import = operation;
      try {
        await operation.completed;
      } finally {
        if (active_import === operation) {
          active_import = null;
        }
      }
      recreate_client();
      deps.on_vocabulary_mutated?.();
    },
  };
}
