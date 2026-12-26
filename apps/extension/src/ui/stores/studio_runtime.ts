import { defineStore } from "pinia";
import { markRaw, ref, shallowRef } from "vue";

import type {
  CapabilityId,
  StudioCapabilities,
  Unsubscribe,
} from "../contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../controllers/unavailable_capabilities.js";
import { DEFAULT_FAILURE_CODE, to_ui_failure } from "../controllers/studio_state.js";
import { useAssetsStore } from "./use_assets_store.js";
import { useDiagnosticsStore } from "./use_diagnostics_store.js";
import { useGalleryStore } from "./use_gallery_store.js";
import { useProvidersStore } from "./use_providers_store.js";
import { useSettingsStore } from "./use_settings_store.js";
import { useShellStore } from "./use_shell_store.js";
import { useToastStore } from "./use_toast_store.js";

export interface ReloadStoredSlicesOptions {
  /** When true, skips toggling global loading flags so active views are never unmounted. */
  readonly silent?: boolean;
}

/**
 * Holds the bound `StudioCapabilities` instance for the active Pinia container and coordinates
 * domain-event subscriptions and initial hydration across all domain stores.
 */
export const useStudioRuntimeStore = defineStore("studio_runtime", () => {
  const capabilities = shallowRef<StudioCapabilities>(markRaw(create_unavailable_capabilities()));
  const started = ref(false);
  const stopped = ref(false);
  let unsubscribes: readonly Unsubscribe[] = [];

  function bind(next: StudioCapabilities): void {
    capabilities.value = markRaw(next);
  }

  function load_slice<TSnapshot>(
    id: CapabilityId,
    load: () => Promise<TSnapshot>,
    apply: (snapshot: TSnapshot) => void,
    silent = false,
  ): Promise<void> {
    const shell = useShellStore();
    if (!silent) {
      shell.set_loading(id, true);
    }
    return load()
      .then((snapshot) => {
        if (stopped.value) {
          return;
        }
        apply(snapshot);
        shell.set_failure(id, null);
      })
      .catch((error: unknown) => {
        if (stopped.value) {
          return;
        }
        shell.set_failure(id, to_ui_failure(error, DEFAULT_FAILURE_CODE));
      })
      .finally(() => {
        if (!silent) {
          shell.set_loading(id, false);
        }
      });
  }

  function load_stored_slices(options: ReloadStoredSlicesOptions = {}): Promise<void>[] {
    const silent = options.silent ?? false;
    const caps = capabilities.value;
    const shell = useShellStore();
    const providers = useProvidersStore();
    const assets = useAssetsStore();
    const gallery = useGalleryStore();

    return [
      load_slice(
        "generation",
        () => caps.generation.load(),
        (jobs) => {
          shell.set_jobs(jobs);
        },
        silent,
      ),
      load_slice(
        "profiles",
        () => caps.profiles.load(),
        (profiles) => {
          providers.set_profiles(profiles);
        },
        silent,
      ),
      load_slice(
        "prompt_presets",
        () => caps.prompt_presets.load(),
        (presets) => {
          assets.set_prompt_presets(presets);
        },
        silent,
      ),
      load_slice(
        "assets",
        () => caps.assets.load(),
        (records) => {
          assets.set_records(records);
        },
        silent,
      ),
      load_slice(
        "gallery",
        () => caps.gallery.load(),
        (records) => {
          gallery.set_records(records);
        },
        silent,
      ),
    ];
  }

  async function reload_stored_slices(options: ReloadStoredSlicesOptions = {}): Promise<void> {
    const silent = options.silent ?? true;
    const caps = capabilities.value;
    const settings_store = useSettingsStore();
    const diagnostics = useDiagnosticsStore();
    await Promise.allSettled([
      ...load_stored_slices({ silent }),
      load_slice(
        "settings",
        () => caps.settings.load(),
        (snapshot) => {
          settings_store.apply_snapshot(snapshot);
        },
        silent,
      ),
      load_slice(
        "diagnostics",
        () => caps.diagnostics.refresh(),
        (snapshot) => {
          diagnostics.set_snapshot(snapshot);
        },
        silent,
      ),
    ]);
  }

  async function start(next_capabilities?: StudioCapabilities): Promise<void> {
    if (next_capabilities !== undefined) {
      bind(next_capabilities);
    }
    if (started.value && !stopped.value) {
      return;
    }
    stopped.value = false;
    started.value = true;

    const caps = capabilities.value;
    const shell = useShellStore();
    const providers = useProvidersStore();
    const assets = useAssetsStore();
    const gallery = useGalleryStore();
    const diagnostics = useDiagnosticsStore();
    const settings_store = useSettingsStore();

    unsubscribes = [
      caps.generation.subscribe((event) => {
        if (!stopped.value) {
          shell.apply_generation_event(event);
        }
      }),
      caps.profiles.subscribe((event) => {
        if (!stopped.value) {
          providers.apply_event(event);
        }
      }),
      caps.prompt_presets.subscribe((event) => {
        if (!stopped.value) {
          assets.apply_preset_event(event);
        }
      }),
      caps.assets.subscribe((event) => {
        if (!stopped.value) {
          assets.apply_asset_event(event);
        }
      }),
      caps.gallery.subscribe((event) => {
        if (!stopped.value) {
          gallery.apply_event(event);
        }
      }),
      caps.diagnostics.subscribe((event) => {
        if (!stopped.value) {
          diagnostics.apply_event(event);
        }
      }),
      caps.settings.subscribe((event) => {
        if (!stopped.value) {
          settings_store.apply_event(event);
        }
      }),
    ];

    await Promise.allSettled([
      ...load_stored_slices({ silent: false }),
      load_slice(
        "diagnostics",
        () => caps.diagnostics.load(),
        (snapshot) => {
          diagnostics.set_snapshot(snapshot);
        },
      ),
      load_slice(
        "settings",
        () => caps.settings.load(),
        (snapshot) => {
          settings_store.apply_snapshot(snapshot);
          shell.hydrate_from_settings(snapshot.settings);
        },
      ),
    ]);
  }

  async function stop(): Promise<void> {
    const toast_store = useToastStore();
    const commits = toast_store.flush_pending_deletions();
    stopped.value = true;
    started.value = false;
    const cleanup_failures: unknown[] = [];
    for (const unsubscribe of [...unsubscribes].reverse()) {
      try {
        unsubscribe();
      } catch (error) {
        cleanup_failures.push(error);
      }
    }
    unsubscribes = [];
    if (cleanup_failures.length > 0) {
      await commits.catch(() => undefined);
      throw new AggregateError(cleanup_failures, "Studio runtime cleanup failed");
    }
    await commits;
  }

  return {
    capabilities,
    started,
    stopped,
    bind,
    load_slice,
    reload_stored_slices,
    start,
    stop,
  };
});
