import type {
  CapabilityMatrix,
  GenerationState,
  GoogleImageDefaults,
  ImageGenerationRequest,
  NovelAiAccountStatus,
  NovelAiCostEstimate,
  NovelAiGenerationDefaults,
  NovelAiRequest,
  OpenAiImageDefaults,
  PromptTagSelection,
  ProviderError,
  ProviderId,
  ResolvedNovelAiModel,
  SdWebUiDefaults,
  TavernCanvasSettings,
  Uuid,
  VocabularyCatalogEntry,
  VocabularyCategory,
  VocabularySearchResult,
} from "@tavern-canvas/contracts";
import type { BrowserSecretVaultStatus } from "../../storage/browser_secret_vault.js";
import type { ComfyUiInspection } from "../../modules/comfyui/server_inspection.js";
import type { ServerWorkflow } from "../../modules/comfyui/server_workflows.js";
import type { ComfyUiDefaults } from "../../modules/comfyui/workflow_mapping.js";

export type Unsubscribe = () => void;

export interface GenerationJobSummary {
  readonly job_id: Uuid;
  readonly request_id: Uuid;
  readonly provider_id: ProviderId;
  readonly state: GenerationState;
  readonly image_count: number;
  readonly completed_image_ids: readonly Uuid[];
  readonly error: ProviderError | null;
  readonly submitted_at: string;
}

export interface GenerationSubmitCommand {
  readonly profile_id: Uuid;
  readonly request: ImageGenerationRequest;
}

export type GenerationDomainEvent =
  | { readonly type: "job_updated"; readonly job: GenerationJobSummary }
  | { readonly type: "job_removed"; readonly job_id: Uuid };

export interface GenerationCapability {
  load(): Promise<readonly GenerationJobSummary[]>;
  subscribe(handler: (event: GenerationDomainEvent) => void): Unsubscribe;
  /** Carries a profile ID and a typed request only; credential resolution stays server/adapter-side. */
  submit(command: GenerationSubmitCommand): Promise<GenerationJobSummary>;
  cancel(job_id: Uuid): Promise<GenerationJobSummary>;
  retry(job_id: Uuid): Promise<GenerationJobSummary>;
  /** Deletes jobs that failed or were cancelled; other jobs are left as they are. */
  dismiss(job_ids: readonly Uuid[]): Promise<void>;
}

export type SdWebUiGenerationDefaults = SdWebUiDefaults;
export type OpenAiImageGenerationDefaults = OpenAiImageDefaults;
export type GoogleImageGenerationDefaults = GoogleImageDefaults;

export interface ProviderModelOption {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
}

export interface ProviderModelCatalog {
  readonly models: readonly ProviderModelOption[];
  readonly samplers?: readonly string[];
  readonly schedulers?: readonly string[];
  readonly vaes?: readonly string[];
  readonly loras?: readonly string[];
}

export interface ProviderProfileSummary {
  readonly id: Uuid;
  readonly provider_id: ProviderId;
  readonly display_name: string;
  readonly model_id?: string | null;
  readonly workflow_id?: string | null;
  /** The origin of the user's SD WebUI or ComfyUI server. */
  readonly base_url?: string | null;
  readonly credential_reference: string | null;
  readonly updated_at: string;
  /** Only a NovelAI profile has them; `null` until saved once. */
  readonly novelai_defaults: NovelAiGenerationDefaults | null;
  /** `null` until saved once; the provider's default selection applies until then. */
  readonly prompt_tags: PromptTagSelection | null;
  /** Only a ComfyUI profile has them; the sampling values it sets over the workflow's own. */
  readonly comfyui_defaults?: ComfyUiDefaults | null;
  /** Only an SD WebUI profile has them; `null` until saved once. */
  readonly sd_webui_defaults?: SdWebUiGenerationDefaults | null;
  /** Only an OpenAI Image profile has them; `null` until saved once. */
  readonly openai_defaults?: OpenAiImageGenerationDefaults | null;
  /** Only a Google Image profile has them; `null` until saved once. */
  readonly google_defaults?: GoogleImageGenerationDefaults | null;
}

export interface ProviderProfileDraft {
  readonly id: Uuid;
  readonly provider_id: ProviderId;
  readonly display_name: string;
  readonly model_id: string;
  readonly workflow_id: string | null;
  readonly base_url: string | null;
  readonly updated_at: string;
  /** Read for a ComfyUI profile only. */
  readonly comfyui_defaults?: ComfyUiDefaults;
  /** Read for an SD WebUI profile only. */
  readonly sd_webui_defaults?: SdWebUiGenerationDefaults;
  /** Read for an OpenAI Image profile only. */
  readonly openai_defaults?: OpenAiImageGenerationDefaults;
  /** Read for a Google Image profile only. */
  readonly google_defaults?: GoogleImageGenerationDefaults;
}

export interface ComfyUiInspectionInput {
  readonly base_url: string;
  /** `null` checks the connection only. */
  readonly workflow_id: Uuid | null;
}

export type ProfileConnectionTestResult =
  | { readonly status: "success"; readonly latency_ms: number }
  | { readonly status: "failed"; readonly error: ProviderError };

export type ProfilesDomainEvent =
  | { readonly type: "profile_upserted"; readonly profile: ProviderProfileSummary }
  | { readonly type: "profile_removed"; readonly profile_id: Uuid };

export interface ProfilesCapability {
  load(): Promise<readonly ProviderProfileSummary[]>;
  subscribe(handler: (event: ProfilesDomainEvent) => void): Unsubscribe;
  save(profile: ProviderProfileDraft): Promise<ProviderProfileSummary>;
  duplicate(profile_id: Uuid, display_name: string): Promise<ProviderProfileSummary>;
  remove(profile_id: Uuid): Promise<void>;
  test_connection(profile_id: Uuid): Promise<ProfileConnectionTestResult>;
  /** Tier, expiry and Anlas balance of the account behind this NovelAI profile. */
  load_novelai_account(profile_id: Uuid): Promise<NovelAiAccountStatus>;
  /** Dynamically queries available models (and samplers/schedulers/VAEs/LoRAs for local servers). */
  list_provider_models(profile_id: Uuid): Promise<ProviderModelCatalog>;
  /** Asks a ComfyUI server for its version, its choices for the workflow's inputs, and what the workflow needs that it lacks. Rejects when the server cannot be reached. */
  inspect_comfyui(input: ComfyUiInspectionInput): Promise<ComfyUiInspection>;
  /** The workflows saved on a ComfyUI server, each with its format. Rejects when the server cannot be reached. */
  list_comfyui_workflows(base_url: string): Promise<readonly ServerWorkflow[]>;
  /** A saved workflow's JSON text; rejects unless it is in API format. */
  read_comfyui_workflow(base_url: string, path: string): Promise<string>;
  set_credential(profile_id: Uuid, plaintext_value: string): Promise<ProviderProfileSummary>;
  clear_credential(profile_id: Uuid): Promise<ProviderProfileSummary>;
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
}

// A credential is never part of a save payload; `set_credential` hands the plaintext straight to the credential backend.

export interface NovelAiCapability {
  /** Tier, expiry and Anlas balance of the account behind the active NovelAI profile. */
  get_account(): Promise<NovelAiAccountStatus>;
  /** The selectable models known without a network request. */
  load(): Promise<readonly ResolvedNovelAiModel[]>;
  /** Re-reads the published model list from novelai.net through an available host relay. */
  refresh_models(): Promise<readonly ResolvedNovelAiModel[]>;
  /** Uses the balance from the last `get_account` call to decide whether the Opus free image applies. */
  estimate_cost(request: NovelAiRequest): Promise<NovelAiCostEstimate>;
}

export interface PromptPresetSummary {
  readonly id: Uuid;
  readonly display_name: string;
  readonly group: string | null;
  readonly updated_at: string;
}

export interface PromptReplacementRule {
  readonly id: string;
  readonly triggers: readonly string[];
  readonly replacement: string;
}

export interface PromptRegexRule {
  readonly id: string;
  readonly pattern: string;
  readonly flags: string;
  readonly replacement: string;
}

export interface PromptPresetDraft {
  readonly id: Uuid | null;
  readonly display_name: string;
  readonly group: string | null;
  readonly fixed_positive_prompt: string;
  readonly fixed_negative_prompt: string;
  readonly replacement_rules: readonly PromptReplacementRule[];
  readonly regex_rules: readonly PromptRegexRule[];
}

export type PromptPresetsDomainEvent =
  | { readonly type: "preset_upserted"; readonly preset: PromptPresetSummary }
  | { readonly type: "preset_removed"; readonly preset_id: Uuid };

export interface PromptPresetsCapability {
  load(): Promise<readonly PromptPresetSummary[]>;
  subscribe(handler: (event: PromptPresetsDomainEvent) => void): Unsubscribe;
  load_draft(preset_id: Uuid): Promise<PromptPresetDraft>;
  save_draft(draft: PromptPresetDraft): Promise<PromptPresetSummary>;
  duplicate(preset_id: Uuid, display_name?: string): Promise<PromptPresetSummary>;
  remove(preset_id: Uuid): Promise<void>;
  bulk_remove(preset_ids: readonly Uuid[]): Promise<void>;
  test_regex(rule: PromptRegexRule, sample_text: string): Promise<string>;
}

export type AssetCategory =
  "character" | "outfit" | "lora" | "vibe" | "workflow" | "prompt_tag" | "creation" | "opening";

export interface AssetRecordSummary {
  readonly id: Uuid;
  readonly category: AssetCategory;
  readonly record_key: string;
  readonly display_name: string;
  readonly updated_at: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

export type AssetsDomainEvent =
  | { readonly type: "asset_upserted"; readonly asset: AssetRecordSummary }
  | { readonly type: "asset_removed"; readonly category: AssetCategory; readonly asset_id: Uuid };

export interface AssetsCapability {
  load(): Promise<Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>>>;
  /** Optional single-category loader to avoid full 8-table scans when refreshing one slice. */
  load_category?(category: AssetCategory): Promise<readonly AssetRecordSummary[]>;
  subscribe(handler: (event: AssetsDomainEvent) => void): Unsubscribe;
  save(
    category: AssetCategory,
    asset: Omit<AssetRecordSummary, "updated_at">,
  ): Promise<AssetRecordSummary>;
  duplicate(
    category: AssetCategory,
    asset_id: Uuid,
    display_name?: string,
  ): Promise<AssetRecordSummary>;
  remove(category: AssetCategory, asset_id: Uuid): Promise<void>;
  bulk_remove(category: AssetCategory, asset_ids: readonly Uuid[]): Promise<void>;
  reorder(category: AssetCategory, ordered_ids: readonly Uuid[]): Promise<void>;
  /** Optional content-addressed blob storage for character/outfit/vibe reference images. */
  store_blob?(bytes: Uint8Array, media_type: GalleryMediaType): Promise<string>;
  read_blob?(sha256: string): Promise<Uint8Array | null>;
}

export type GalleryMediaType = "image/png" | "image/jpeg" | "image/webp";

export interface GalleryRecordSummary {
  readonly id: Uuid;
  /** `null` for an imported picture that does not say where it was made. */
  readonly provider_id: ProviderId | null;
  readonly source_chat_id: string | null;
  readonly source_message_id: number | null;
  readonly media_type: GalleryMediaType;
  readonly width: number | null;
  readonly height: number | null;
  readonly pinned: boolean;
  /** Legacy compatibility flag; true when either `detached_from_message` or `corrupted` is true. */
  readonly quarantined: boolean;
  readonly detached_from_message: boolean;
  readonly corrupted: boolean;
  readonly note: string;
  readonly tags: readonly string[];
  readonly positive_prompt: string | null;
  readonly negative_prompt: string | null;
  readonly model_id: string | null;
  readonly seed: string | null;
  readonly steps: number | null;
  readonly cfg_scale: number | null;
  readonly sampler: string | null;
  readonly created_at: string;
}

export interface GalleryMetadataPatch {
  readonly note?: string;
  readonly tags?: readonly string[];
  readonly positive_prompt?: string | null;
  readonly negative_prompt?: string | null;
  readonly model_id?: string | null;
  readonly seed?: string | null;
  readonly steps?: number | null;
  readonly cfg_scale?: number | null;
  readonly sampler?: string | null;
}

export interface GalleryImportInput {
  readonly bytes: Uint8Array;
  readonly media_type: GalleryMediaType;
  readonly provider_id?: ProviderId;
  readonly note?: string;
  readonly tags?: readonly string[];
  readonly positive_prompt?: string | null;
  readonly negative_prompt?: string | null;
  readonly model_id?: string | null;
  readonly seed?: string | null;
  readonly steps?: number | null;
  readonly cfg_scale?: number | null;
  readonly sampler?: string | null;
}

export type GalleryDomainEvent =
  | { readonly type: "record_upserted"; readonly record: GalleryRecordSummary }
  | { readonly type: "record_removed"; readonly record_id: Uuid };

export type SourceRevealOutcome = "revealed" | "other_chat" | "not_found";

export interface GalleryCapability {
  load(): Promise<readonly GalleryRecordSummary[]>;
  subscribe(handler: (event: GalleryDomainEvent) => void): Unsubscribe;
  read_bytes(record_id: Uuid): Promise<Uint8Array>;
  /** A small preview of the image, made and stored on first request. */
  read_thumbnail(record_id: Uuid): Promise<Uint8Array>;
  pin(record_id: Uuid, pinned: boolean): Promise<void>;
  /** Detaching from a message and deleting the record are distinct confirmed actions. */
  detach_from_message(record_id: Uuid): Promise<void>;
  delete_record(record_id: Uuid): Promise<void>;
  /** Scrolls the chat to the message the image was generated for. */
  reveal_source(record_id: Uuid): Promise<SourceRevealOutcome>;
  bulk_delete(record_ids: readonly Uuid[]): Promise<void>;
  import_image(input: GalleryImportInput): Promise<GalleryRecordSummary>;
  update_metadata(record_id: Uuid, patch: GalleryMetadataPatch): Promise<GalleryRecordSummary>;
}

export interface VocabularySearchPageView {
  readonly results: readonly VocabularySearchResult[];
  readonly next_cursor: string | null;
}

export interface CustomVocabularyTag {
  readonly tag: string;
  readonly category: VocabularyCategory;
  readonly zh: string;
  readonly aliases: readonly string[];
  readonly notes: string;
  readonly updated_at: string;
}

export interface CustomVocabularyTagDraft {
  readonly tag: string;
  readonly category: VocabularyCategory;
  readonly zh: string;
  readonly aliases?: readonly string[];
  readonly notes?: string;
}

export interface VocabularyColumnMapping {
  readonly tag_col?: string | number;
  readonly zh_col?: string | number;
  readonly category_col?: string | number;
  readonly count_col?: string | number;
  readonly aliases_col?: string | number;
  readonly has_header?: boolean;
}

export interface CommunityVocabularySourceInput {
  readonly id: string;
  readonly minimum_posts?: number;
  readonly url: string;
  readonly format: "csv" | "jsonl" | "auto";
  readonly mapping?: VocabularyColumnMapping;
}

export type VocabularyInstallProgressView =
  | { readonly phase: "verifying_catalog_manifest" }
  | { readonly phase: "downloading"; readonly received_bytes: number; readonly total_bytes: number }
  | { readonly phase: "verifying_package" }
  | { readonly phase: "installing" };

/** `unchanged` counts files read from the copy on this device instead of being downloaded. */
export type VocabularySyncResult =
  | { readonly status: "up_to_date" }
  | { readonly status: "updated"; readonly downloaded: number; readonly unchanged: number };

export type VocabularyImportProgressView =
  | { readonly phase: "checking" }
  | {
      readonly phase: "reading";
      readonly received_bytes: number;
      readonly total_bytes: number;
    }
  | {
      readonly phase: "batch";
      readonly batch_index: number;
      readonly batch_count: number;
      readonly accepted_records: number;
      readonly malformed_records: number;
    }
  | { readonly phase: "indexing" }
  | {
      readonly phase: "staging_shard";
      readonly shard_index: number;
      readonly shard_count: number;
    }
  | { readonly phase: "activating" }
  | {
      readonly phase: "complete";
      readonly data_version: string;
      readonly record_count: number;
      readonly package_record_id: string;
      readonly malformed_records: number;
      readonly merge_conflicts: number;
    }
  | { readonly phase: "cancelled" };

export interface InstalledVocabularyView {
  readonly package_id: string;
  readonly data_version: string;
  readonly record_count: number;
}

export interface VocabularyCapability {
  /** The remote update catalog; requested only when the user asks for updates. */
  load(): Promise<readonly VocabularyCatalogEntry[]>;
  /** Prepares the search Worker, installing the bundled package on first use, then names the active package. */
  installed(): Promise<InstalledVocabularyView | null>;
  search(query: string, category?: VocabularyCategory): Promise<VocabularySearchPageView>;
  /**
   * One query that runs alongside others; `null` while the search Worker is still opening its
   * package, which on first use means installing the bundled one and takes about a minute.
   */
  lookup(query: string): Promise<VocabularySearchPageView | null>;
  /** Starts the search Worker so its first-use install runs before anyone waits on it. */
  prepare(): Promise<void>;
  next_page(cursor: string): Promise<VocabularySearchPageView>;
  /** A live VocabularyClient Worker does not see a package installed mid-session; recreate the search session after this resolves. */
  install(
    entry: VocabularyCatalogEntry,
    on_progress?: (progress: VocabularyInstallProgressView) => void,
  ): Promise<void>;
  cancel_install(): void;
  list_custom_tags(): Promise<readonly CustomVocabularyTag[]>;
  upsert_custom_tag(draft: CustomVocabularyTagDraft): Promise<CustomVocabularyTag>;
  delete_custom_tag(tag: string): Promise<void>;
  sync_community_source(
    source: CommunityVocabularySourceInput | readonly CommunityVocabularySourceInput[],
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<VocabularySyncResult>;
  import_csv_or_jsonl(
    file: Blob,
    mapping?: VocabularyColumnMapping,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void>;
}

export interface DiagnosticsSnapshot {
  readonly capability_matrix: CapabilityMatrix;
  readonly helper_version: string | null;
  readonly storage_usage_bytes: number | null;
  readonly storage_quota_bytes: number | null;
}

/** Correlation fields only; never prompt/message content or secrets. */
export interface TaskTimelineEntry {
  readonly event_id: string;
  readonly occurred_at: string;
  readonly event_code: string;
  readonly module_id: string;
  readonly generation_anchor: string | null;
  readonly request_id: Uuid | null;
  readonly job_id: Uuid | null;
  readonly provider_id: ProviderId | null;
  readonly error_code: string | null;
}

export interface SupportBundle {
  readonly version: string;
  readonly capability_matrix: CapabilityMatrix;
  readonly redacted_settings: Readonly<Record<string, unknown>>;
  readonly error_codes: readonly string[];
  readonly timeline: readonly TaskTimelineEntry[];
}

export type DiagnosticsDomainEvent =
  | {
      readonly type: "timeline_entry_appended";
      readonly entry: TaskTimelineEntry;
    }
  | {
      readonly type: "snapshot_updated";
      readonly snapshot: DiagnosticsSnapshot;
    };

export interface DiagnosticsCapability {
  load(): Promise<DiagnosticsSnapshot>;
  refresh(): Promise<DiagnosticsSnapshot>;
  subscribe(handler: (event: DiagnosticsDomainEvent) => void): Unsubscribe;
  load_timeline(): Promise<readonly TaskTimelineEntry[]>;
  export_support_bundle(): Promise<SupportBundle>;
}

export interface WorldInfoSlimEntry {
  readonly hash: string;
  readonly slim: string;
}

export interface StoredWorldInfoSlim extends WorldInfoSlimEntry {
  readonly uid: number;
}

export type WorldInfoSlimBookMap = Readonly<
  Record<string, Readonly<Record<string, WorldInfoSlimEntry>>>
>;

export interface SettingsSnapshot {
  readonly settings: TavernCanvasSettings;
  readonly browser_secret_vault: BrowserSecretVaultStatus;
}

export type SettingsDomainEvent = {
  readonly type: "settings_changed";
  readonly settings: TavernCanvasSettings;
};

export interface SettingsCapability {
  load(): Promise<SettingsSnapshot>;
  subscribe(handler: (event: SettingsDomainEvent) => void): Unsubscribe;
  update(partial: Partial<TavernCanvasSettings>): Promise<TavernCanvasSettings>;
  /** Hands the custom analysis API key to the selected backend; settings never hold it. */
  set_analysis_key(plaintext_value: string): Promise<void>;
  clear_analysis_key(): Promise<void>;
  /** Names of every SillyTavern world info book, for choosing the one paragraph analysis reads. */
  list_worldbooks(): Promise<readonly string[]>;
  /** Writes SillyTavern's own DeepL key, which its translate route and translate extension share. */
  set_deepl_key(plaintext_value: string): Promise<void>;
  clear_deepl_key(): Promise<void>;
  initialize_browser_secret_vault(passphrase: string): Promise<BrowserSecretVaultStatus>;
  unlock_browser_secret_vault(passphrase: string): Promise<BrowserSecretVaultStatus>;
  lock_browser_secret_vault(): Promise<BrowserSecretVaultStatus>;
  reset_browser_secret_vault(): Promise<BrowserSecretVaultStatus>;
  /** Stores the Hugging Face token sent with requests for the remote vocabulary catalog. */
  set_vocabulary_token(plaintext_value: string): Promise<void>;
  clear_vocabulary_token(): Promise<void>;
  import_vocabulary_package(
    file: Blob,
    on_progress?: (progress: VocabularyImportProgressView) => void,
  ): Promise<void>;
  cancel_vocabulary_import(): void;
  export_archive(): Promise<Blob>;
  import_archive(archive: Blob): Promise<void>;
  /** IndexedDB-backed worldbook slim cache operations (`settings_documents`). */
  load_world_info_slims?(): Promise<WorldInfoSlimBookMap>;
  save_world_info_slims?(book: string, entries: readonly StoredWorldInfoSlim[]): Promise<void>;
  remove_world_info_slim?(book: string, uid: number): Promise<void>;
}

export interface StudioCapabilities {
  readonly generation: GenerationCapability;
  readonly profiles: ProfilesCapability;
  readonly novelai: NovelAiCapability;
  readonly prompt_presets: PromptPresetsCapability;
  readonly assets: AssetsCapability;
  readonly gallery: GalleryCapability;
  readonly vocabulary: VocabularyCapability;
  readonly diagnostics: DiagnosticsCapability;
  readonly settings: SettingsCapability;
}

export type CapabilityId = keyof StudioCapabilities;
