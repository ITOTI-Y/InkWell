import type {
  NovelAiAccountStatus,
  NovelAiGenerationDefaults,
  PromptTagSelection,
  ResolvedNovelAiModel,
  TavernCanvasSettings,
  Uuid,
  VocabularyCatalogEntry,
  VocabularyCategory,
} from "@tavern-canvas/contracts";
import { createPinia, setActivePinia, type Pinia } from "pinia";
import { computed, effectScope, watch } from "vue";

import type { ComfyUiInspection } from "../../modules/comfyui/server_inspection.js";
import type { ServerWorkflow } from "../../modules/comfyui/server_workflows.js";
import type {
  AssetCategory,
  AssetRecordSummary,
  ComfyUiInspectionInput,
  GoogleImageGenerationDefaults,
  InstalledVocabularyView,
  OpenAiImageGenerationDefaults,
  ProfileConnectionTestResult,
  PromptPresetDraft,
  PromptPresetSummary,
  PromptRegexRule,
  ProviderModelCatalog,
  ProviderProfileDraft,
  ProviderProfileSummary,
  SdWebUiGenerationDefaults,
  SourceRevealOutcome,
  StudioCapabilities,
  Unsubscribe,
  VocabularyImportProgressView,
  VocabularyInstallProgressView,
  VocabularySearchPageView,
} from "../contracts/ui_capabilities.js";
import type {
  AssetsViewModel,
  ColorMode,
  DeletionSubject,
  DiagnosticsViewModel,
  GalleryViewModel,
  GenerationViewModel,
  InspectorSelection,
  InspectorViewModel,
  LegacySettingsSection,
  PromptViewModel,
  SettingsViewModel,
  StudioRoute,
  StudioState,
} from "../contracts/view_models.js";
import {
  DELETION_UNDO_MS,
  useAssetsStore,
  useDiagnosticsStore,
  useGalleryStore,
  useProvidersStore,
  useSettingsStore,
  useShellStore,
  useStudioRuntimeStore,
  useToastStore,
  useVocabularyStore,
} from "../stores/index.js";

export { DELETION_UNDO_MS };

export interface StudioControllerOptions {
  readonly capabilities: StudioCapabilities;
  readonly initial_route?: StudioRoute;
  readonly initial_color_mode?: ColorMode;
  readonly initial_inspector_width?: number;
  readonly pinia?: Pinia;
}

export interface DeferredDeletionActions {
  readonly commit: () => Promise<void>;
  readonly restore: () => void;
}

export interface StudioController {
  readonly state: Readonly<StudioState>;
  on_change(listener: () => void): Unsubscribe;
  start(): Promise<void>;
  stop(): Promise<void>;
  set_route(route: StudioRoute): void;
  /** Also switches to the settings route (or Library for legacy `"prompts"`). */
  set_settings_section(section: LegacySettingsSection): void;
  set_inspector_width(width: number): void;
  set_inspector_collapsed(collapsed: boolean): void;
  select_inspector_record(selection: InspectorSelection | null): void;
  select_prompt_preset(preset_id: Uuid): Promise<void>;
  start_new_prompt_preset(): void;
  update_prompt_draft(patch: Partial<PromptPresetDraft>): void;
  duplicate_prompt_preset(preset_id: Uuid, display_name?: string): Promise<PromptPresetSummary>;
  bulk_remove_prompt_presets(preset_ids: readonly Uuid[]): Promise<void>;
  test_prompt_regex(rule: PromptRegexRule, sample_text: string): Promise<string>;
  save_prompt_preset(draft: PromptPresetDraft): Promise<void>;
  install_vocabulary_package(
    entry: VocabularyCatalogEntry,
    on_progress?: (progress: VocabularyInstallProgressView) => void,
  ): Promise<void>;
  load_vocabulary_catalog(): Promise<void>;
  update_settings(partial: Partial<TavernCanvasSettings>): Promise<void>;
  export_support_bundle(): Promise<void>;

  load_diagnostics_timeline(): Promise<void>;
  save_provider_profile(draft: ProviderProfileDraft): Promise<ProviderProfileSummary>;
  duplicate_provider_profile(
    profile_id: Uuid,
    display_name: string,
  ): Promise<ProviderProfileSummary>;
  /** Chooses the one profile generation uses. */
  set_active_provider_profile(profile_id: Uuid | null): Promise<void>;
  remove_provider_profile(profile_id: Uuid): Promise<void>;
  test_provider_profile_connection(profile_id: Uuid): Promise<ProfileConnectionTestResult>;
  list_provider_models(profile_id: Uuid): Promise<ProviderModelCatalog>;
  inspect_comfyui(input: ComfyUiInspectionInput): Promise<ComfyUiInspection>;
  list_comfyui_workflows(base_url: string): Promise<readonly ServerWorkflow[]>;
  read_comfyui_workflow(base_url: string, path: string): Promise<string>;
  set_provider_profile_credential(
    profile_id: Uuid,
    plaintext_value: string,
  ): Promise<ProviderProfileSummary>;
  clear_provider_profile_credential(profile_id: Uuid): Promise<ProviderProfileSummary>;
  save_novelai_defaults(
    profile_id: Uuid,
    defaults: NovelAiGenerationDefaults,
  ): Promise<ProviderProfileSummary>;
  save_sd_webui_defaults(
    profile_id: Uuid,
    defaults: SdWebUiGenerationDefaults,
  ): Promise<ProviderProfileSummary>;
  save_openai_defaults(
    profile_id: Uuid,
    defaults: OpenAiImageGenerationDefaults,
  ): Promise<ProviderProfileSummary>;
  save_google_defaults(
    profile_id: Uuid,
    defaults: GoogleImageGenerationDefaults,
  ): Promise<ProviderProfileSummary>;
  save_prompt_tags(
    profile_id: Uuid,
    selection: PromptTagSelection,
  ): Promise<ProviderProfileSummary>;
  load_novelai_account(profile_id: Uuid): Promise<NovelAiAccountStatus>;
  load_novelai_models(): Promise<readonly ResolvedNovelAiModel[]>;
  set_deepl_key(plaintext_value: string): Promise<void>;
  clear_deepl_key(): Promise<void>;
  set_analysis_key(plaintext_value: string): Promise<void>;
  list_worldbooks(): Promise<readonly string[]>;
  clear_analysis_key(): Promise<void>;
  initialize_browser_secret_vault(passphrase: string): Promise<void>;
  unlock_browser_secret_vault(passphrase: string): Promise<void>;
  lock_browser_secret_vault(): Promise<void>;
  reset_browser_secret_vault(): Promise<void>;
  set_vocabulary_token(plaintext_value: string): Promise<void>;
  clear_vocabulary_token(): Promise<void>;
  import_vocabulary_package(
    file: Blob,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void>;
  cancel_vocabulary_import(): void;
  export_settings_archive(): Promise<Blob>;
  import_settings_archive(archive: Blob): Promise<void>;

  set_active_asset_category(category: AssetCategory): void;
  save_asset(category: AssetCategory, asset: Omit<AssetRecordSummary, "updated_at">): Promise<void>;
  duplicate_asset(
    category: AssetCategory,
    asset_id: Uuid,
    display_name?: string,
  ): Promise<AssetRecordSummary>;
  remove_asset(category: AssetCategory, asset_id: Uuid): Promise<void>;
  bulk_remove_assets(category: AssetCategory, asset_ids: readonly Uuid[]): Promise<void>;
  reorder_assets(category: AssetCategory, ordered_ids: readonly Uuid[]): Promise<void>;

  search_vocabulary(
    query: string,
    category?: VocabularyCategory,
  ): Promise<VocabularySearchPageView>;
  load_more_vocabulary(cursor: string): Promise<VocabularySearchPageView>;
  load_installed_vocabulary(): Promise<InstalledVocabularyView | null>;

  select_gallery_record(record_id: Uuid | null): void;
  read_gallery_bytes(record_id: Uuid): Promise<Uint8Array>;
  read_gallery_thumbnail(record_id: Uuid): Promise<Uint8Array>;
  pin_gallery_record(record_id: Uuid, pinned: boolean): Promise<void>;
  detach_gallery_record(record_id: Uuid): Promise<void>;
  delete_gallery_record(record_id: Uuid): Promise<void>;
  reveal_gallery_source(record_id: Uuid): Promise<SourceRevealOutcome>;
  bulk_delete_gallery_records(record_ids: readonly Uuid[]): Promise<void>;
  dismiss_failed_tasks(): Promise<void>;

  defer_deletion(subject: DeletionSubject, actions: DeferredDeletionActions): void;
  undo_deletion(pending_id: string): void;
  dismiss_deletion_failure(): void;
}

/**
 * Thin compatibility shim over the Pinia domain stores so legacy views, tests, and harnesses
 * continue operating against one unified reactive state container.
 */
export function create_studio_controller(options: StudioControllerOptions): StudioController {
  const pinia = options.pinia ?? createPinia();
  setActivePinia(pinia);

  const runtime = useStudioRuntimeStore(pinia);
  const shell = useShellStore(pinia);
  const settings = useSettingsStore(pinia);
  const providers = useProvidersStore(pinia);
  const assets = useAssetsStore(pinia);
  const gallery = useGalleryStore(pinia);
  const vocabulary = useVocabularyStore(pinia);
  const diagnostics = useDiagnosticsStore(pinia);
  const toast = useToastStore(pinia);

  runtime.bind(options.capabilities);
  if (options.initial_route !== undefined) {
    shell.set_route(options.initial_route);
  }
  if (options.initial_color_mode !== undefined) {
    shell.set_system_color_mode(options.initial_color_mode);
  }
  if (options.initial_inspector_width !== undefined) {
    shell.set_inspector_width(options.initial_inspector_width, false);
  }

  const listeners = new Set<() => void>();
  const scope = effectScope(true);

  const computed_state = scope.run(() => {
    const generation_vm = computed<GenerationViewModel>(() => ({
      profiles: providers.visible_profiles,
      active_profile_id: providers.active_profile_id,
      jobs: shell.jobs,
    }));

    const prompt_vm = computed<PromptViewModel>(() => ({
      presets: assets.prompt_presets,
      selected_preset_id: assets.selected_preset_id,
      draft: assets.preset_draft,
      save_command: assets.preset_save_command,
    }));

    const assets_vm = computed<AssetsViewModel>(() => ({
      active_category: assets.active_category,
      records: assets.records,
      vocabulary_catalog: vocabulary.catalog,
      vocabulary_install_command: vocabulary.install_command,
    }));

    const gallery_vm = computed<GalleryViewModel>(() => ({
      records: gallery.records,
      selected_record_id: gallery.selected_record_id,
    }));

    const diagnostics_vm = computed<DiagnosticsViewModel>(() => ({
      snapshot: diagnostics.snapshot,
      timeline: diagnostics.timeline,
      support_bundle_command: diagnostics.support_bundle_command,
    }));

    const settings_vm = computed<SettingsViewModel>(() => ({
      settings: settings.settings,
      browser_secret_vault: settings.browser_secret_vault,
      update_command: settings.update_command,
    }));

    const inspector_vm = computed<InspectorViewModel>(() => ({
      collapsed: shell.inspector_collapsed,
      width: shell.inspector_width,
      selected_record: shell.inspector_selection,
    }));

    const full = computed<StudioState>(() => ({
      route: shell.route,
      settings_section: shell.settings_section,
      color_mode: shell.color_mode,
      loading: shell.loading,
      failures: shell.failures,
      generation: generation_vm.value,
      prompt: prompt_vm.value,
      assets: assets_vm.value,
      gallery: gallery_vm.value,
      diagnostics: diagnostics_vm.value,
      settings: settings_vm.value,
      inspector: inspector_vm.value,
      tasks: shell.tasks,
      pending_deletions: toast.pending_deletions,
      deletion_failure: toast.deletion_failure,
    }));

    watch(
      full,
      () => {
        for (const listener of listeners) {
          listener();
        }
      },
      { flush: "sync" },
    );

    return full;
  });

  if (computed_state === undefined) {
    throw new Error("Failed to initialize StudioController reactive scope");
  }

  return {
    get state(): Readonly<StudioState> {
      return computed_state.value;
    },
    on_change(listener: () => void): Unsubscribe {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start: () => runtime.start(options.capabilities),
    async stop() {
      try {
        await runtime.stop();
      } finally {
        scope.stop();
      }
    },
    set_route: (route) => {
      shell.set_route(route);
    },
    set_settings_section: (section) => {
      shell.set_settings_section(section);
    },
    set_inspector_width: (width) => {
      shell.set_inspector_width(width, false);
    },
    set_inspector_collapsed: (collapsed) => {
      shell.set_inspector_collapsed(collapsed, false);
    },
    select_inspector_record: (selection) => {
      shell.select_inspector_record(selection);
    },
    select_prompt_preset: async (preset_id) => {
      await assets.select_prompt_preset(preset_id);
    },
    start_new_prompt_preset: () => {
      assets.start_new_prompt_preset();
    },
    update_prompt_draft: (patch) => {
      assets.update_prompt_draft(patch);
    },
    duplicate_prompt_preset: (preset_id, display_name) =>
      assets.duplicate_prompt_preset(preset_id, display_name),
    bulk_remove_prompt_presets: (preset_ids) => assets.bulk_remove_prompt_presets(preset_ids),
    test_prompt_regex: (rule, sample_text) => assets.test_prompt_regex(rule, sample_text),
    save_prompt_preset: (draft) => assets.save_prompt_preset(draft),
    install_vocabulary_package: (entry, on_progress) =>
      vocabulary.install_package(entry, on_progress),
    load_vocabulary_catalog: () => vocabulary.load_catalog(),
    update_settings: async (partial) => {
      await settings.update(partial);
    },
    export_support_bundle: () => diagnostics.export_support_bundle(),
    load_diagnostics_timeline: async () => {
      await diagnostics.load_timeline();
    },
    save_provider_profile: (draft) => providers.save(draft),
    duplicate_provider_profile: (profile_id, display_name) =>
      providers.duplicate(profile_id, display_name),
    set_active_provider_profile: (profile_id) => providers.set_active(profile_id),
    remove_provider_profile: (profile_id) => providers.remove(profile_id),
    test_provider_profile_connection: (profile_id) => providers.test_connection(profile_id),
    list_provider_models: (profile_id) => providers.list_provider_models(profile_id),
    inspect_comfyui: (input) => providers.inspect_comfyui(input),
    list_comfyui_workflows: (base_url) => providers.list_comfyui_workflows(base_url),
    read_comfyui_workflow: (base_url, path) => providers.read_comfyui_workflow(base_url, path),
    set_provider_profile_credential: (profile_id, plaintext_value) =>
      providers.set_credential(profile_id, plaintext_value),
    clear_provider_profile_credential: (profile_id) => providers.clear_credential(profile_id),
    save_novelai_defaults: (profile_id, defaults) =>
      providers.save_novelai_defaults(profile_id, defaults),
    save_sd_webui_defaults: (profile_id, defaults) =>
      providers.save_sd_webui_defaults(profile_id, defaults),
    save_openai_defaults: (profile_id, defaults) =>
      providers.save_openai_defaults(profile_id, defaults),
    save_google_defaults: (profile_id, defaults) =>
      providers.save_google_defaults(profile_id, defaults),
    save_prompt_tags: (profile_id, selection) => providers.save_prompt_tags(profile_id, selection),
    load_novelai_account: (profile_id) => providers.load_novelai_account(profile_id),
    load_novelai_models: () => providers.load_novelai_models(),
    set_deepl_key: (value) => settings.set_deepl_key(value),
    clear_deepl_key: () => settings.clear_deepl_key(),
    set_analysis_key: (value) => settings.set_analysis_key(value),
    list_worldbooks: () => settings.list_worldbooks(),
    clear_analysis_key: () => settings.clear_analysis_key(),
    initialize_browser_secret_vault: (passphrase) =>
      settings.initialize_browser_secret_vault(passphrase),
    unlock_browser_secret_vault: (passphrase) => settings.unlock_browser_secret_vault(passphrase),
    lock_browser_secret_vault: () => settings.lock_browser_secret_vault(),
    reset_browser_secret_vault: () => settings.reset_browser_secret_vault(),
    set_vocabulary_token: (value) => settings.set_vocabulary_token(value),
    clear_vocabulary_token: () => settings.clear_vocabulary_token(),
    import_vocabulary_package: (file, on_progress) =>
      settings.import_vocabulary_package(file, on_progress),
    cancel_vocabulary_import: () => {
      settings.cancel_vocabulary_import();
    },
    export_settings_archive: () => settings.export_archive(),
    import_settings_archive: (archive) => settings.import_archive(archive),
    set_active_asset_category: (category) => {
      assets.set_active_category(category);
    },
    save_asset: async (category, asset) => {
      await assets.save(category, asset);
    },
    duplicate_asset: (category, asset_id, display_name) =>
      assets.duplicate(category, asset_id, display_name),
    remove_asset: (category, asset_id) => assets.remove(category, asset_id),
    bulk_remove_assets: (category, asset_ids) => assets.bulk_remove(category, asset_ids),
    reorder_assets: (category, ordered_ids) => assets.reorder(category, ordered_ids),
    search_vocabulary: (query, category) => vocabulary.search(query, category),
    load_more_vocabulary: async (cursor) => {
      const page = await vocabulary.load_more(cursor);
      return page ?? { results: [], next_cursor: null };
    },
    load_installed_vocabulary: () => vocabulary.load_installed(),
    select_gallery_record: (record_id) => {
      gallery.select_record(record_id, false);
    },
    read_gallery_bytes: (record_id) => gallery.read_bytes(record_id),
    read_gallery_thumbnail: (record_id) => gallery.read_thumbnail(record_id),
    pin_gallery_record: (record_id, pinned) => gallery.pin(record_id, pinned),
    detach_gallery_record: (record_id) => gallery.detach_from_message(record_id),
    delete_gallery_record: (record_id) => gallery.delete_record(record_id),
    reveal_gallery_source: (record_id) => gallery.reveal_source(record_id),
    bulk_delete_gallery_records: (record_ids) => gallery.bulk_delete(record_ids),
    dismiss_failed_tasks: () => shell.dismiss_failed_tasks(),
    defer_deletion: (subject, actions) => {
      toast.defer_deletion({
        subject,
        commit: actions.commit,
        restore: actions.restore,
      });
    },
    undo_deletion: (pending_id) => {
      toast.undo_deletion(pending_id);
    },
    dismiss_deletion_failure: () => {
      toast.dismiss_deletion_failure();
    },
  };
}
