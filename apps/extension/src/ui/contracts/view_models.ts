import type {
  TavernCanvasSettings,
  UiDensity,
  UiMood,
  UiRadius,
  UiRail,
  Uuid,
  VocabularyCatalogEntry,
  WindowBounds,
} from "@tavern-canvas/contracts";
import type { BrowserSecretVaultStatus } from "../../storage/browser_secret_vault.js";

import type {
  AssetCategory,
  AssetRecordSummary,
  DiagnosticsSnapshot,
  GalleryRecordSummary,
  GenerationJobSummary,
  PromptPresetDraft,
  PromptPresetSummary,
  ProviderProfileSummary,
  SupportBundle,
  TaskTimelineEntry,
} from "./ui_capabilities.js";

/** `code` is a locale lookup key, never a rendered sentence; `params` holds only stable data. */
export interface UiFailure {
  readonly code: string;
  readonly params?: Readonly<Record<string, string | number>>;
}

export type CommandState<TResult> =
  | { readonly status: "idle" }
  | { readonly status: "pending" }
  | { readonly status: "success"; readonly result: TResult }
  | { readonly status: "error"; readonly failure: UiFailure };

export const IDLE_COMMAND_STATE: CommandState<never> = { status: "idle" };

export type StudioMood = UiMood;
export type StudioRadius = UiRadius;
export type StudioDensity = UiDensity;
export type StudioRailMode = UiRail;
export type StudioWindowBounds = WindowBounds;

export const STUDIO_MOODS: readonly StudioMood[] = ["atelier", "mist", "sage"];

/** The 8 consolidated Library tabs exposed in `AssetsView`. */
export type LibraryCategory =
  | "character"
  | "outfit"
  | "lora"
  | "vibe"
  | "workflow"
  | "prompt_preset"
  | "prompt_tag"
  | "vocabulary";

export const LIBRARY_CATEGORIES: readonly LibraryCategory[] = [
  "character",
  "outfit",
  "lora",
  "vibe",
  "workflow",
  "prompt_preset",
  "prompt_tag",
  "vocabulary",
];

export interface GenerationViewModel {
  readonly profiles: readonly ProviderProfileSummary[];
  readonly active_profile_id: Uuid | null;
  readonly jobs: readonly GenerationJobSummary[];
}

export interface PromptViewModel {
  readonly presets: readonly PromptPresetSummary[];
  readonly selected_preset_id: Uuid | null;
  readonly draft: PromptPresetDraft | null;
  readonly save_command: CommandState<PromptPresetSummary>;
}

export interface AssetsViewModel {
  readonly active_category: AssetCategory;
  readonly records: Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>>;
  readonly vocabulary_catalog: readonly VocabularyCatalogEntry[];
  readonly vocabulary_install_command: CommandState<void>;
}

export interface GalleryViewModel {
  readonly records: readonly GalleryRecordSummary[];
  readonly selected_record_id: Uuid | null;
}

export interface DiagnosticsViewModel {
  readonly snapshot: DiagnosticsSnapshot | null;
  readonly timeline: readonly TaskTimelineEntry[];
  readonly support_bundle_command: CommandState<SupportBundle>;
}

export interface SettingsViewModel {
  readonly settings: TavernCanvasSettings | null;
  readonly browser_secret_vault: BrowserSecretVaultStatus;
  readonly update_command: CommandState<TavernCanvasSettings>;
}

export interface InspectorSelection {
  readonly kind: "gallery_record";
  readonly record_id: Uuid;
}

export interface InspectorViewModel {
  readonly collapsed: boolean;
  readonly width: number;
  readonly selected_record: InspectorSelection | null;
}

export interface TaskStripItemViewModel {
  readonly id: string;
  readonly label_code: string;
  readonly status: "pending" | "success" | "error";
  readonly progress: number | null;
  /** The provider error code of a failed job. */
  readonly error: string | null;
}

/** Four consolidated Settings sections; `"prompts"` moved into Library and `"diagnostics"` into General. */
export type SettingsSection = "illustration" | "providers" | "translation" | "general";

export type LegacySettingsSection = SettingsSection | "prompts" | "diagnostics";

export interface NormalizedSectionTarget {
  readonly route: StudioRoute;
  readonly settings_section: SettingsSection;
  readonly settings_anchor: string | null;
  readonly library_category: LibraryCategory | null;
}

/** Maps both current and legacy settings sections onto the consolidated v4 navigation structure. */
export function normalize_settings_section(
  section: LegacySettingsSection,
): NormalizedSectionTarget {
  if (section === "prompts") {
    return {
      route: "library",
      settings_section: "illustration",
      settings_anchor: null,
      library_category: "prompt_preset",
    };
  }
  if (section === "diagnostics") {
    return {
      route: "settings",
      settings_section: "general",
      settings_anchor: "diagnostics",
      library_category: null,
    };
  }
  return {
    route: "settings",
    settings_section: section,
    settings_anchor: null,
    library_category: null,
  };
}

/** What a deletion removes: one item by the name the user gave it, or a number of unnamed items. */
export interface DeletionSubject {
  readonly label: string | null;
  readonly count: number;
}

/** A deletion shown with an undo button until it is carried out. */
export interface PendingDeletionView extends DeletionSubject {
  readonly id: string;
}

export interface DeletionFailureView extends DeletionSubject {
  readonly message: string;
}

export interface StudioState {
  route: "opening" | "create" | "library" | "gallery" | "settings";
  pending_deletions: readonly PendingDeletionView[];
  /** The last deletion that failed; its item is shown again. */
  deletion_failure: DeletionFailureView | null;
  settings_section: SettingsSection;
  color_mode: "light" | "dark";
  loading: ReadonlySet<string>;
  failures: ReadonlyMap<string, UiFailure>;
  generation: GenerationViewModel;
  prompt: PromptViewModel;
  assets: AssetsViewModel;
  gallery: GalleryViewModel;
  diagnostics: DiagnosticsViewModel;
  settings: SettingsViewModel;
  inspector: InspectorViewModel;
  tasks: readonly TaskStripItemViewModel[];
}

export type StudioRoute = StudioState["route"];
export type ColorMode = StudioState["color_mode"];
