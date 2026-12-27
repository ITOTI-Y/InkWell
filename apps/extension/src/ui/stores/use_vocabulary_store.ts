import type {
  VocabularyCatalogEntry,
  VocabularyCategory,
  VocabularySearchResult,
} from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { ref } from "vue";

import type {
  CommunityVocabularySourceInput,
  CustomVocabularyTag,
  CustomVocabularyTagDraft,
  InstalledVocabularyView,
  VocabularyColumnMapping,
  VocabularyImportProgressView,
  VocabularyInstallProgressView,
  VocabularySearchPageView,
} from "../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE, type CommandState } from "../contracts/view_models.js";
import { run_command, upsert_by_id } from "../controllers/studio_state.js";
import { useDiagnosticsStore } from "./use_diagnostics_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";

/**
 * Active vocabulary package, remote catalog & community Danbooru source syncing,
 * local CSV/JSONL import progress, tag search state, and Custom Tag CRUD.
 */
export const useVocabularyStore = defineStore("vocabulary", () => {
  const installed = ref<InstalledVocabularyView | null>(null);
  const installed_loading = ref(false);
  const catalog = ref<readonly VocabularyCatalogEntry[]>([]);
  const install_command = ref<CommandState<void>>(IDLE_COMMAND_STATE);
  const install_progress = ref<VocabularyInstallProgressView | null>(null);
  const import_progress = ref<VocabularyImportProgressView | null>(null);
  const importing = ref(false);
  const syncing_source_id = ref<string | null>(null);

  const custom_tags = ref<readonly CustomVocabularyTag[]>([]);

  const search_query = ref("");
  const search_category = ref<VocabularyCategory | undefined>(undefined);
  const search_results = ref<readonly VocabularySearchResult[]>([]);
  const next_cursor = ref<string | null>(null);
  const searching = ref(false);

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
    search_query.value = query;
    search_category.value = category;
    searching.value = true;
    try {
      const page = await runtime.capabilities.vocabulary.search(query, category);
      if (!runtime.stopped) {
        search_results.value = page.results;
        next_cursor.value = page.next_cursor;
      }
      return page;
    } finally {
      searching.value = false;
    }
  }

  async function load_more(cursor?: string): Promise<VocabularySearchPageView | null> {
    const token = cursor ?? next_cursor.value;
    if (token === null) {
      return null;
    }
    const runtime = useStudioRuntimeStore();
    searching.value = true;
    try {
      const page = await runtime.capabilities.vocabulary.next_page(token);
      if (!runtime.stopped) {
        search_results.value = [...search_results.value, ...page.results];
        next_cursor.value = page.next_cursor;
      }
      return page;
    } finally {
      searching.value = false;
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
        install_progress.value = null;
        try {
          await runtime.capabilities.vocabulary.install(entry, (progress) => {
            install_progress.value = progress;
            on_progress?.(progress);
          });
          await load_installed();
          void useDiagnosticsStore().refresh();
        } finally {
          install_progress.value = null;
        }
      },
    );
  }

  function cancel_install(): void {
    useStudioRuntimeStore().capabilities.vocabulary.cancel_install();
  }

  async function sync_community_source(
    sources: readonly CommunityVocabularySourceInput[],
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void> {
    const runtime = useStudioRuntimeStore();
    syncing_source_id.value = sources[0]?.id ?? null;
    importing.value = true;
    import_progress.value = null;
    try {
      await runtime.capabilities.vocabulary.sync_community_source(sources, (progress) => {
        import_progress.value = progress;
        on_progress?.(progress);
      });
      await load_installed();
      void useDiagnosticsStore().refresh();
    } finally {
      syncing_source_id.value = null;
      importing.value = false;
    }
  }

  async function import_csv_or_jsonl(
    file: Blob,
    mapping?: VocabularyColumnMapping,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void> {
    const runtime = useStudioRuntimeStore();
    importing.value = true;
    import_progress.value = null;
    try {
      await runtime.capabilities.vocabulary.import_csv_or_jsonl(file, mapping, (progress) => {
        import_progress.value = progress;
        on_progress?.(progress);
      });
      await load_installed();
      void useDiagnosticsStore().refresh();
    } finally {
      importing.value = false;
    }
  }

  async function import_local_package(
    file: Blob,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void> {
    const runtime = useStudioRuntimeStore();
    importing.value = true;
    import_progress.value = null;
    try {
      await runtime.capabilities.settings.import_vocabulary_package(file, (progress) => {
        import_progress.value = progress;
        on_progress?.(progress);
      });
      await load_installed();
      void useDiagnosticsStore().refresh();
    } finally {
      importing.value = false;
    }
  }

  function cancel_import(): void {
    useStudioRuntimeStore().capabilities.settings.cancel_vocabulary_import();
  }

  async function load_custom_tags(): Promise<readonly CustomVocabularyTag[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.vocabulary.list_custom_tags();
    if (!runtime.stopped) {
      custom_tags.value = list;
    }
    return list;
  }

  async function upsert_custom_tag(draft: CustomVocabularyTagDraft): Promise<CustomVocabularyTag> {
    const runtime = useStudioRuntimeStore();
    const saved = await runtime.capabilities.vocabulary.upsert_custom_tag(draft);
    if (!runtime.stopped) {
      custom_tags.value = upsert_by_id(custom_tags.value, saved, (item) => item.tag);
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

  return {
    installed,
    installed_loading,
    catalog,
    install_command,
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
  };
});
