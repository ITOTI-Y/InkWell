import type { TavernCanvasSettings, TavernCanvasUiSettings, Uuid } from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";

import type { GenerationDomainEvent, GenerationJobSummary } from "../contracts/ui_capabilities.js";
import {
  normalize_settings_section,
  STUDIO_MOODS,
  type ColorMode,
  type InspectorSelection,
  type LegacySettingsSection,
  type SettingsSection,
  type StudioDensity,
  type StudioMood,
  type StudioRadius,
  type StudioRailMode,
  type StudioRoute,
  type StudioWindowBounds,
  type TaskStripItemViewModel,
  type UiFailure,
} from "../contracts/view_models.js";
import { jobs_to_tasks, upsert_by_id } from "../controllers/studio_state.js";
import { useAssetsStore } from "./use_assets_store.js";
import { useSettingsStore } from "./use_settings_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";

export const DEFAULT_WINDOW_BOUNDS: StudioWindowBounds = {
  width: 1240,
  height: 820,
  maximized: false,
};

export const MIN_WINDOW_WIDTH = 640;
export const MAX_WINDOW_WIDTH = 2560;
export const MIN_WINDOW_HEIGHT = 480;
export const MAX_WINDOW_HEIGHT = 1600;
export const DEFAULT_INSPECTOR_WIDTH = 364;
export const MIN_INSPECTOR_WIDTH = 240;
export const MAX_INSPECTOR_WIDTH = 720;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function clamp_window_bounds(bounds: StudioWindowBounds): StudioWindowBounds {
  return {
    width: clamp(bounds.width, MIN_WINDOW_WIDTH, MAX_WINDOW_WIDTH),
    height: clamp(bounds.height, MIN_WINDOW_HEIGHT, MAX_WINDOW_HEIGHT),
    maximized: bounds.maximized,
  };
}

/**
 * Shell navigation, floating window bounds, appearance tokens, contextual inspector,
 * capability loading/failure state, and topbar task strip.
 */
export const useShellStore = defineStore("shell", () => {
  const studio_open = ref(false);
  const route = ref<StudioRoute>("settings");
  const settings_section = ref<SettingsSection>("illustration");
  const settings_anchor = ref<string | null>(null);

  const system_color_mode = ref<ColorMode>("light");
  const local_color_mode_override = ref<"system" | "light" | "dark" | null>(null);
  const local_mood_override = ref<StudioMood | null>(null);
  const local_radius_override = ref<StudioRadius | null>(null);
  const local_density_override = ref<StudioDensity | null>(null);
  const local_rail_override = ref<StudioRailMode | null>(null);

  const window_bounds = ref<StudioWindowBounds>({ ...DEFAULT_WINDOW_BOUNDS });

  /** Contextual inspector starts hidden until an item is selected or the user opens it. */
  const inspector_open = ref(false);
  const inspector_width = ref(DEFAULT_INSPECTOR_WIDTH);
  const inspector_selection = ref<InspectorSelection | null>(null);

  const loading = ref<ReadonlySet<string>>(new Set());
  const failures = ref<ReadonlyMap<string, UiFailure>>(new Map());
  const jobs = ref<readonly GenerationJobSummary[]>([]);

  const color_mode_preference = computed<"system" | "light" | "dark">(() => {
    const settings_store = useSettingsStore();
    return local_color_mode_override.value ?? settings_store.settings?.ui.color_mode ?? "system";
  });

  const color_mode = computed<ColorMode>(() =>
    color_mode_preference.value === "system"
      ? system_color_mode.value
      : color_mode_preference.value,
  );

  const mood = computed<StudioMood>(() => {
    const settings_store = useSettingsStore();
    return local_mood_override.value ?? settings_store.settings?.ui.mood ?? "atelier";
  });

  const radius = computed<StudioRadius>(() => {
    const settings_store = useSettingsStore();
    return local_radius_override.value ?? settings_store.settings?.ui.radius ?? "soft";
  });

  const density = computed<StudioDensity>(() => {
    const settings_store = useSettingsStore();
    return local_density_override.value ?? settings_store.settings?.ui.density ?? "comfortable";
  });

  const rail = computed<StudioRailMode>(() => {
    const settings_store = useSettingsStore();
    return local_rail_override.value ?? settings_store.settings?.ui.rail ?? "floating";
  });

  // Once a choice is stored, the stored value is the current one, whichever control changed it.
  watch(
    () => useSettingsStore().settings?.ui,
    () => {
      clear_overrides();
    },
    { flush: "sync" },
  );

  const inspector_collapsed = computed<boolean>(() => !inspector_open.value);
  const tasks = computed<readonly TaskStripItemViewModel[]>(() => jobs_to_tasks(jobs.value));

  function open_studio(): void {
    studio_open.value = true;
  }

  function close_studio(): void {
    studio_open.value = false;
  }

  function toggle_studio(): void {
    studio_open.value = !studio_open.value;
  }

  function set_system_color_mode(mode: ColorMode): void {
    system_color_mode.value = mode;
  }

  function clear_overrides(): void {
    local_color_mode_override.value = null;
    local_mood_override.value = null;
    local_radius_override.value = null;
    local_density_override.value = null;
    local_rail_override.value = null;
  }

  function hydrate_from_settings(settings: TavernCanvasSettings): void {
    const ui = settings.ui;
    clear_overrides();
    inspector_width.value = clamp(ui.inspector_width, MIN_INSPECTOR_WIDTH, MAX_INSPECTOR_WIDTH);
    if (ui.window_bounds !== null) {
      window_bounds.value = clamp_window_bounds(ui.window_bounds);
    }
  }

  function persist_ui_patch(patch: Partial<TavernCanvasUiSettings>): void {
    const settings_store = useSettingsStore();
    const current_ui = settings_store.settings?.ui;
    if (current_ui === undefined) {
      return;
    }
    void settings_store.update({
      ui: { ...current_ui, ...patch },
    });
  }

  function set_color_mode(preference: "system" | "light" | "dark"): void {
    local_color_mode_override.value = preference;
    persist_ui_patch({ color_mode: preference });
  }

  function toggle_color_mode(): void {
    const next: ColorMode = color_mode.value === "dark" ? "light" : "dark";
    set_color_mode(next);
  }

  function set_mood(next: StudioMood): void {
    local_mood_override.value = next;
    persist_ui_patch({ mood: next });
  }

  function cycle_mood(): void {
    const index = STUDIO_MOODS.indexOf(mood.value);
    const next = STUDIO_MOODS[(index + 1) % STUDIO_MOODS.length] ?? "atelier";
    set_mood(next);
  }

  function set_radius(next: StudioRadius): void {
    local_radius_override.value = next;
    persist_ui_patch({ radius: next });
  }

  function set_density(next: StudioDensity): void {
    local_density_override.value = next;
    persist_ui_patch({ density: next });
  }

  function set_rail(next: StudioRailMode): void {
    local_rail_override.value = next;
    persist_ui_patch({ rail: next });
  }

  function set_route(next: StudioRoute): void {
    route.value = next;
  }

  function set_settings_section(section: LegacySettingsSection): void {
    const normalized = normalize_settings_section(section);
    route.value = normalized.route;
    if (normalized.route === "settings") {
      settings_section.value = normalized.settings_section;
      settings_anchor.value = normalized.settings_anchor;
    } else if (normalized.library_category !== null) {
      useAssetsStore().set_active_tab(normalized.library_category);
    }
  }

  function clear_settings_anchor(): void {
    settings_anchor.value = null;
  }

  function set_window_bounds(bounds: StudioWindowBounds, persist = true): void {
    const clamped = clamp_window_bounds(bounds);
    window_bounds.value = clamped;
    if (persist) {
      persist_ui_patch({ window_bounds: clamped });
    }
  }

  function toggle_maximized(): void {
    set_window_bounds(
      {
        ...window_bounds.value,
        maximized: !window_bounds.value.maximized,
      },
      true,
    );
  }

  let inspector_width_timer: ReturnType<typeof setTimeout> | null = null;

  function set_inspector_width(width: number, persist = true): void {
    const clamped = clamp(width, MIN_INSPECTOR_WIDTH, MAX_INSPECTOR_WIDTH);
    inspector_width.value = clamped;
    if (!persist) {
      return;
    }
    if (inspector_width_timer !== null) {
      clearTimeout(inspector_width_timer);
    }
    inspector_width_timer = setTimeout(() => {
      inspector_width_timer = null;
      persist_ui_patch({ inspector_width: clamped });
    }, 300);
  }

  function set_inspector_collapsed(collapsed: boolean, persist = false): void {
    inspector_open.value = !collapsed;
    if (persist) {
      persist_ui_patch({ inspector_collapsed: collapsed });
    }
  }

  function open_inspector(selection?: InspectorSelection | null): void {
    if (selection !== undefined) {
      inspector_selection.value = selection;
    }
    inspector_open.value = true;
  }

  function close_inspector(): void {
    inspector_open.value = false;
  }

  function select_inspector_record(selection: InspectorSelection | null): void {
    inspector_selection.value = selection;
    inspector_open.value = selection !== null;
  }

  function set_loading(id: string, is_loading: boolean): void {
    const next = new Set(loading.value);
    if (is_loading) {
      next.add(id);
    } else {
      next.delete(id);
    }
    loading.value = next;
  }

  function set_failure(id: string, failure: UiFailure | null): void {
    const next = new Map(failures.value);
    if (failure === null) {
      next.delete(id);
    } else {
      next.set(id, failure);
    }
    failures.value = next;
  }

  function set_jobs(next_jobs: readonly GenerationJobSummary[]): void {
    jobs.value = next_jobs;
  }

  function apply_generation_event(event: GenerationDomainEvent): void {
    jobs.value =
      event.type === "job_updated"
        ? upsert_by_id(jobs.value, event.job, (job) => job.job_id)
        : jobs.value.filter((job) => job.job_id !== event.job_id);
  }

  async function dismiss_failed_tasks(): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const failed = jobs.value.filter((job) => job.state === "failed");
    await runtime.capabilities.generation.dismiss(failed.map((job) => job.job_id));
  }

  async function cancel_job(job_id: Uuid): Promise<GenerationJobSummary> {
    const runtime = useStudioRuntimeStore();
    const updated = await runtime.capabilities.generation.cancel(job_id);
    apply_generation_event({ type: "job_updated", job: updated });
    return updated;
  }

  async function retry_job(job_id: Uuid): Promise<GenerationJobSummary> {
    const runtime = useStudioRuntimeStore();
    const updated = await runtime.capabilities.generation.retry(job_id);
    apply_generation_event({ type: "job_updated", job: updated });
    return updated;
  }

  return {
    studio_open,
    route,
    settings_section,
    settings_anchor,
    system_color_mode,
    color_mode_preference,
    color_mode,
    mood,
    radius,
    density,
    rail,
    window_bounds,
    inspector_open,
    inspector_collapsed,
    inspector_width,
    inspector_selection,
    loading,
    failures,
    jobs,
    tasks,
    open_studio,
    close_studio,
    toggle_studio,
    set_system_color_mode,
    hydrate_from_settings,
    set_color_mode,
    toggle_color_mode,
    set_mood,
    cycle_mood,
    set_radius,
    set_density,
    set_rail,
    set_route,
    set_settings_section,
    clear_settings_anchor,
    set_window_bounds,
    toggle_maximized,
    set_inspector_width,
    set_inspector_collapsed,
    open_inspector,
    close_inspector,
    select_inspector_record,
    set_loading,
    set_failure,
    set_jobs,
    apply_generation_event,
    dismiss_failed_tasks,
    cancel_job,
    retry_job,
  };
});
