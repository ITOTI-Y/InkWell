import type {
  VocabularyCatalogEntry,
  VocabularyCategory,
  VocabularySearchResult,
} from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { ref } from "vue";

import { CodedError } from "../../modules/failure.js";
import type {
  CommunityVocabularySourceInput,
  CustomVocabularyTag,
  CustomVocabularyTagDraft,
  InstalledVocabularyView,
  VocabularyColumnMapping,
  VocabularyImportProgressView,
  VocabularyInstallProgressView,
  VocabularySearchPageView,
  VocabularySyncResult,
} from "../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE, type CommandState } from "../contracts/view_models.js";
import { run_command, upsert_by_id } from "../controllers/studio_state.js";
import { useDiagnosticsStore } from "./use_diagnostics_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";
import { useToastStore } from "./use_toast_store.js";

function sorted_by_tag(tags: readonly CustomVocabularyTag[]): readonly CustomVocabularyTag[] {
  return [...tags].sort((left, right) => (left.tag < right.tag ? -1 : 1));
}

/**
 * Active vocabulary package, remote catalog & community Danbooru source syncing,
 * local CSV/JSONL import progress, tag search state, and Custom Tag CRUD.
 */
export const useVocabularyStore = defineStore("vocabulary", () => {
  const installed = ref<InstalledVocabularyView | null>(null);
  const installed_loading = ref(false);
  const catalog = ref<readonly VocabularyCatalogEntry[]>([]);
  const install_command = ref<CommandState<void>>(IDLE_COMMAND_STATE);
  const installing_package_id = ref<string | null>(null);
  const install_progress = ref<VocabularyInstallProgressView | null>(null);
  const import_progress = ref<VocabularyImportProgressView | null>(null);
  const importing = ref(false);
  const syncing_source_id = ref<string | null>(null);

  const custom_tags = ref<readonly CustomVocabularyTag[]>([]);
  /** Deleted tags whose deletion can still be undone. */
  const hidden_tags = new Set<string>();

  const search_query = ref("");
  const search_category = ref<VocabularyCategory | undefined>(undefined);
  const search_results = ref<readonly VocabularySearchResult[]>([]);
  const next_cursor = ref<string | null>(null);
  const searching = ref(false);
  let search_sequence = 0;

  async function load_installed(): Promise<InstalledVocabularyView | null> {
    const runtime = useStudioRuntimeStore();
    installed_loading.value = true;
    try {
      const view = await runtime.capabilities.vocabulary.installed();
      if (!runtime.stopped) {
        installed.value = view;
      }
      return view;
    } finally {
      installed_loading.value = false;
    }
  }

  function prepare(): Promise<void> {
    return useStudioRuntimeStore().capabilities.vocabulary.prepare();
  }

  function load_catalog(): Promise<void> {
    const runtime = useStudioRuntimeStore();
    return runtime.load_slice(
      "vocabulary",
      () => runtime.capabilities.vocabulary.load(),
      (entries) => {
        catalog.value = entries;
      },
    );
  }

  async function search(
    query: string,
    category?: VocabularyCategory,
  ): Promise<VocabularySearchPageView> {
    const runtime = useStudioRuntimeStore();
    search_sequence += 1;
    const sequence = search_sequence;
    search_query.value = query;
    search_category.value = category;
    searching.value = true;
    try {
      const page = await runtime.capabilities.vocabulary.search(query, category);
      if (!runtime.stopped && sequence === search_sequence) {
        search_results.value = page.results;
        next_cursor.value = page.next_cursor;
      }
      return page;
    } finally {
      if (sequence === search_sequence) {
        searching.value = false;
      }
    }
  }

  async function load_more(cursor?: string): Promise<VocabularySearchPageView | null> {
    const token = cursor ?? next_cursor.value;
    if (token === null) {
      return null;
    }
    const runtime = useStudioRuntimeStore();
    const sequence = search_sequence;
    searching.value = true;
    try {
      const page = await runtime.capabilities.vocabulary.next_page(token);
      if (!runtime.stopped && sequence === search_sequence) {
        search_results.value = [...search_results.value, ...page.results];
        next_cursor.value = page.next_cursor;
      }
      return page;
    } finally {
      if (sequence === search_sequence) {
        searching.value = false;
      }
    }
  }

  function lookup(query: string): Promise<VocabularySearchPageView | null> {
    return useStudioRuntimeStore().capabilities.vocabulary.lookup(query);
  }

  function install_package(
    entry: VocabularyCatalogEntry,
    on_progress?: (progress: VocabularyInstallProgressView) => void,
  ): Promise<void> {
    const runtime = useStudioRuntimeStore();
    return run_command(
      () => install_command.value,
      (next) => {
        install_command.value = next;
      },
      async () => {
        installing_package_id.value = entry.package_id;
        install_progress.value = null;
        try {
          await runtime.capabilities.vocabulary.install(entry, (progress) => {
            install_progress.value = progress;
            on_progress?.(progress);
          });
          await load_installed();
          void useDiagnosticsStore().refresh();
        } finally {
          installing_package_id.value = null;
          install_progress.value = null;
        }
      },
    );
  }

  function cancel_install(): void {
    useStudioRuntimeStore().capabilities.vocabulary.cancel_install();
  }

  /** One import at a time: a second one would overwrite the progress of the first. */
  async function run_import<Result>(
    source_id: string | null,
    operation: (report: (progress: VocabularyImportProgressView) => void) => Promise<Result>,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<Result> {
    if (importing.value || install_command.value.status === "pending") {
      throw new CodedError("vocabulary_import_busy", "Another vocabulary is being imported");
    }
    importing.value = true;
    syncing_source_id.value = source_id;
    import_progress.value = null;
    try {
      const result = await operation((progress) => {
        import_progress.value = progress;
        on_progress?.(progress);
      });
      await load_installed();
      void useDiagnosticsStore().refresh();
      return result;
    } finally {
      syncing_source_id.value = null;
      importing.value = false;
    }
  }

  function sync_community_source(
    sources: readonly CommunityVocabularySourceInput[],
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<VocabularySyncResult> {
    const { vocabulary } = useStudioRuntimeStore().capabilities;
    return run_import(
      sources[0]?.id ?? null,
      (report) => vocabulary.sync_community_source(sources, report),
      on_progress,
    );
  }

  function import_csv_or_jsonl(
    file: Blob,
    mapping?: VocabularyColumnMapping,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void> {
    const { vocabulary } = useStudioRuntimeStore().capabilities;
    return run_import(
      null,
      (report) => vocabulary.import_csv_or_jsonl(file, mapping, report),
      on_progress,
    );
  }

  function import_local_package(
    file: Blob,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void> {
    const { settings } = useStudioRuntimeStore().capabilities;
    return run_import(
      null,
      (report) => settings.import_vocabulary_package(file, report),
      on_progress,
    );
  }

  function cancel_import(): void {
    useStudioRuntimeStore().capabilities.settings.cancel_vocabulary_import();
  }

  async function load_custom_tags(): Promise<readonly CustomVocabularyTag[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.vocabulary.list_custom_tags();
    if (!runtime.stopped) {
      custom_tags.value = list.filter((item) => !hidden_tags.has(item.tag));
    }
    return list;
  }

  async function upsert_custom_tag(draft: CustomVocabularyTagDraft): Promise<CustomVocabularyTag> {
    const runtime = useStudioRuntimeStore();
    const saved = await runtime.capabilities.vocabulary.upsert_custom_tag(draft);
    // A tag saved again while its deletion is pending must outlive that deletion.
    hidden_tags.delete(saved.tag);
    if (!runtime.stopped) {
      custom_tags.value = sorted_by_tag(upsert_by_id(custom_tags.value, saved, (item) => item.tag));
    }
    return saved;
  }

  async function delete_custom_tag(tag: string): Promise<void> {
    const runtime = useStudioRuntimeStore();
    await runtime.capabilities.vocabulary.delete_custom_tag(tag);
    if (!runtime.stopped) {
      custom_tags.value = custom_tags.value.filter((item) => item.tag !== tag);
    }
  }

  /** Hides the tags at once and deletes them when the undo time is over. */
  function remove_custom_tags(tags: readonly string[]): void {
    const runtime = useStudioRuntimeStore();
    const removed = custom_tags.value.filter((item) => tags.includes(item.tag));
    if (removed.length === 0) {
      return;
    }
    for (const { tag } of removed) {
      hidden_tags.add(tag);
    }
    custom_tags.value = custom_tags.value.filter((item) => !hidden_tags.has(item.tag));

    useToastStore().defer_deletion({
      subject: {
        label: removed.length === 1 ? (removed[0]?.tag ?? null) : null,
        count: removed.length,
      },
      commit: async () => {
        for (const { tag } of removed) {
          if (hidden_tags.has(tag)) {
            await runtime.capabilities.vocabulary.delete_custom_tag(tag);
            hidden_tags.delete(tag);
          }
        }
      },
      restore: () => {
        const restored = removed.filter((item) => hidden_tags.delete(item.tag));
        custom_tags.value = sorted_by_tag([...custom_tags.value, ...restored]);
      },
    });
  }

  return {
    installed,
    installed_loading,
    catalog,
    install_command,
    installing_package_id,
    install_progress,
    import_progress,
    importing,
    syncing_source_id,
    custom_tags,
    search_query,
    search_category,
    search_results,
    next_cursor,
    searching,
    load_installed,
    prepare,
    load_catalog,
    search,
    load_more,
    lookup,
    install_package,
    cancel_install,
    sync_community_source,
    import_csv_or_jsonl,
    import_local_package,
    cancel_import,
    load_custom_tags,
    upsert_custom_tag,
    delete_custom_tag,
    remove_custom_tags,
  };
});
