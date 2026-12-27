import type {
  IllustrationSettings,
  TavernCanvasSettings,
  TavernCanvasUiSettings,
  TranslationSettings,
  VocabularyRemoteSettings,
  WorldInfoOverrides,
} from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { ref } from "vue";

import { failure_code } from "../../modules/failure.js";
import type { BrowserSecretVaultStatus } from "../../storage/browser_secret_vault.js";
import type {
  SettingsDomainEvent,
  SettingsSnapshot,
  VocabularyImportProgressView,
} from "../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE, type CommandState, type UiFailure } from "../contracts/view_models.js";
import { useProvidersStore } from "./use_providers_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";

export type SettingsSaveStatus = "saved" | "saving" | "error";

/**
 * Reactive settings, credential storage vault status, worldbook listing, and ZIP archive
 * backup/restore. Archive imports refresh slices silently without unmounting the workspace.
 */
export const useSettingsStore = defineStore("settings", () => {
  const settings = ref<TavernCanvasSettings | null>(null);
  const browser_secret_vault = ref<BrowserSecretVaultStatus>({
    state: "unavailable",
    secret_count: 0,
  });
  const update_command = ref<CommandState<TavernCanvasSettings>>(IDLE_COMMAND_STATE);
  const save_status = ref<SettingsSaveStatus>("saved");
  const save_error = ref<UiFailure | null>(null);
  const worldbooks = ref<readonly string[]>([]);
  const archiving = ref(false);

  let settings_queue: Promise<TavernCanvasSettings | null> = Promise.resolve(null);

  function apply_snapshot(snapshot: SettingsSnapshot): void {
    settings.value = snapshot.settings;
    browser_secret_vault.value = snapshot.browser_secret_vault;
  }

  function apply_event(event: SettingsDomainEvent): void {
    settings.value = event.settings;
  }

  async function load(): Promise<SettingsSnapshot> {
    const runtime = useStudioRuntimeStore();
    const snapshot = await runtime.capabilities.settings.load();
    apply_snapshot(snapshot);
    return snapshot;
  }

  async function save_partial(
    partial: Partial<TavernCanvasSettings>,
  ): Promise<TavernCanvasSettings> {
    const runtime = useStudioRuntimeStore();
    const updated = await runtime.capabilities.settings.update(partial);
    if (partial.credential_storage_mode === undefined) {
      settings.value = updated;
      return updated;
    }
    const [snapshot, profiles] = await Promise.all([
      runtime.capabilities.settings.load(),
      runtime.capabilities.profiles.load(),
    ]);
    apply_snapshot(snapshot);
    useProvidersStore().set_profiles(profiles);
    return snapshot.settings;
  }

  /** Serializes updates so edits triggered while another save is in flight are never lost. */
  function update(
    change:
      | Partial<TavernCanvasSettings>
      | ((current: TavernCanvasSettings) => Partial<TavernCanvasSettings>),
  ): Promise<TavernCanvasSettings | null> {
    const run = settings_queue.then(async () => {
      if (settings.value === null) {
        return null;
      }
      const partial = typeof change === "function" ? change(settings.value) : change;
      save_status.value = "saving";
      save_error.value = null;
      update_command.value = { status: "pending" };
      try {
        const result = await save_partial(partial);
        save_status.value = "saved";
        update_command.value = { status: "success", result };
        return result;
      } catch (error) {
        const failure = { code: failure_code(error) };
        save_status.value = "error";
        save_error.value = failure;
        update_command.value = { status: "error", failure };
        return null;
      }
    });
    settings_queue = run;
    return run;
  }

  function update_ui(
    partial: Partial<TavernCanvasUiSettings>,
  ): Promise<TavernCanvasSettings | null> {
    return update((current) => ({ ui: { ...current.ui, ...partial } }));
  }

  function update_illustration(
    partial: Partial<IllustrationSettings>,
  ): Promise<TavernCanvasSettings | null> {
    return update((current) => ({ illustration: { ...current.illustration, ...partial } }));
  }

  function update_translation(
    partial: Partial<TranslationSettings>,
  ): Promise<TavernCanvasSettings | null> {
    return update((current) => ({ translation: { ...current.translation, ...partial } }));
  }

  function update_world_info_overrides(
    partial: Partial<WorldInfoOverrides>,
  ): Promise<TavernCanvasSettings | null> {
    return update((current) => ({
      world_info_overrides: { ...current.world_info_overrides, ...partial },
    }));
  }

  function update_vocabulary_remote(
    partial: Partial<VocabularyRemoteSettings>,
  ): Promise<TavernCanvasSettings | null> {
    return update((current) => ({
      vocabulary_remote: { ...current.vocabulary_remote, ...partial },
    }));
  }

  async function list_worldbooks(): Promise<readonly string[]> {
    const runtime = useStudioRuntimeStore();
    const names = await runtime.capabilities.settings.list_worldbooks();
    worldbooks.value = names;
    return names;
  }

  function set_analysis_key(plaintext_value: string): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.set_analysis_key(plaintext_value);
  }

  function clear_analysis_key(): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.clear_analysis_key();
  }

  function set_deepl_key(plaintext_value: string): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.set_deepl_key(plaintext_value);
  }

  function clear_deepl_key(): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.clear_deepl_key();
  }

  async function initialize_browser_secret_vault(passphrase: string): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const status = await runtime.capabilities.settings.initialize_browser_secret_vault(passphrase);
    if (!runtime.stopped) {
      browser_secret_vault.value = status;
    }
  }

  async function unlock_browser_secret_vault(passphrase: string): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const status = await runtime.capabilities.settings.unlock_browser_secret_vault(passphrase);
    if (!runtime.stopped) {
      browser_secret_vault.value = status;
    }
  }

  async function lock_browser_secret_vault(): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const status = await runtime.capabilities.settings.lock_browser_secret_vault();
    if (!runtime.stopped) {
      browser_secret_vault.value = status;
    }
  }

  async function reset_browser_secret_vault(): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const status = await runtime.capabilities.settings.reset_browser_secret_vault();
    if (runtime.stopped) {
      return;
    }
    browser_secret_vault.value = status;
    useProvidersStore().set_profiles(await runtime.capabilities.profiles.load());
    if (settings.value?.vocabulary_remote.token_saved === true) {
      await update_vocabulary_remote({ token_saved: false });
    }
  }

  function set_vocabulary_token(plaintext_value: string): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.set_vocabulary_token(plaintext_value);
  }

  function clear_vocabulary_token(): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.clear_vocabulary_token();
  }

  function import_vocabulary_package(
    file: Blob,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void> {
    return useStudioRuntimeStore().capabilities.settings.import_vocabulary_package(
      file,
      on_progress,
    );
  }

  function cancel_vocabulary_import(): void {
    useStudioRuntimeStore().capabilities.settings.cancel_vocabulary_import();
  }

  async function export_archive(): Promise<Blob> {
    archiving.value = true;
    try {
      return await useStudioRuntimeStore().capabilities.settings.export_archive();
    } finally {
      archiving.value = false;
    }
  }

  async function import_archive(archive: Blob): Promise<void> {
    const runtime = useStudioRuntimeStore();
    archiving.value = true;
    try {
      await runtime.capabilities.settings.import_archive(archive);
      await runtime.reload_stored_slices({ silent: true });
    } finally {
      archiving.value = false;
    }
  }

  return {
    settings,
    browser_secret_vault,
    update_command,
    save_status,
    save_error,
    worldbooks,
    archiving,
    apply_snapshot,
    apply_event,
    load,
    update,
    update_ui,
    update_illustration,
    update_translation,
    update_world_info_overrides,
    update_vocabulary_remote,
    list_worldbooks,
    set_analysis_key,
    clear_analysis_key,
    set_deepl_key,
    clear_deepl_key,
    initialize_browser_secret_vault,
    unlock_browser_secret_vault,
    lock_browser_secret_vault,
    reset_browser_secret_vault,
    set_vocabulary_token,
    clear_vocabulary_token,
    import_vocabulary_package,
    cancel_vocabulary_import,
    export_archive,
    import_archive,
  };
});
