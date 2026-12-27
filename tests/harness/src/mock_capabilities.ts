import {
  list_novelai_models,
  type CapabilityMatrix,
  type NovelAiAccountStatus,
  type ProviderId,
  type TavernCanvasSettings,
  type Uuid,
  type VocabularyCatalogEntry,
  type VocabularyCategory,
} from "@tavern-canvas/contracts";

import type {
  AssetCategory,
  AssetRecordSummary,
  AssetsCapability,
  AssetsDomainEvent,
  CustomVocabularyTag,
  DiagnosticsCapability,
  DiagnosticsDomainEvent,
  DiagnosticsSnapshot,
  GalleryCapability,
  GalleryDomainEvent,
  GalleryRecordSummary,
  GenerationCapability,
  GenerationDomainEvent,
  GenerationJobSummary,
  GenerationSubmitCommand,
  NovelAiCapability,
  ProfileConnectionTestResult,
  ProfilesCapability,
  ProfilesDomainEvent,
  ProviderModelCatalog,
  ProviderProfileDraft,
  ProviderProfileSummary,
  PromptPresetDraft,
  PromptPresetsCapability,
  PromptPresetsDomainEvent,
  PromptPresetSummary,
  PromptRegexRule,
  SettingsCapability,
  SettingsDomainEvent,
  SettingsSnapshot,
  StudioCapabilities,
  SupportBundle,
  TaskTimelineEntry,
  VocabularyCapability,
  VocabularySearchPageView,
  WorldInfoSlimBookMap,
  WorldInfoSlimEntry,
} from "../../../apps/extension/src/ui/contracts/ui_capabilities.js";
import { BITMAP_FIXTURES, read_bitmap_fixture_bytes } from "./bitmap_fixtures.js";

export type ScenarioName = "full" | "empty" | "loading" | "partial" | "error" | "large";

function uuid(seq: number): Uuid {
  return `00000000-0000-4000-8000-${seq.toString().padStart(12, "0")}`;
}

// Fixture indices are always in range; throwing avoids non-null assertions under noUncheckedIndexedAccess.
function required<T>(value: T | undefined, label: string): T {
  if (value === undefined) {
    throw new Error(`mock_capabilities: expected ${label} to be defined`);
  }
  return value;
}

// Resolving on the same microtask would make pending UI state (e.g. aria-busy) unobservable.
function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const PROFILE_SD: ProviderProfileSummary = {
  id: uuid(1),
  provider_id: "sd_webui",
  display_name: "Local SD WebUI",
  model_id: "sd_xl_base_1.0.safetensors",
  base_url: "http://127.0.0.1:7860",
  credential_reference: null,
  novelai_defaults: null,
  sd_webui_defaults: {
    width: 1024,
    height: 1024,
    steps: 28,
    cfg_scale: 6.5,
    denoise_strength: 0.7,
    sampler: "DPM++ 2M",
    scheduler: "Karras",
  },
  prompt_tags: {
    quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
    undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
  },
  updated_at: "2026-07-01T09:00:00.000Z",
};

const PROFILE_NOVELAI: ProviderProfileSummary = {
  id: uuid(2),
  provider_id: "novelai",
  display_name:
    "NovelAI production account with an unusually long profile name for truncation testing 测试账号名称非常长用于验证省略号截断效果",
  model_id: "nai-diffusion-4-5-full",
  credential_reference: null,
  novelai_defaults: null,
  prompt_tags: {
    quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
    undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
  },
  updated_at: "2026-07-02T09:00:00.000Z",
};

const PROFILE_COMFYUI: ProviderProfileSummary = {
  id: uuid(3),
  provider_id: "comfyui",
  display_name: "ComfyUI (workflow, cannot illustrate yet)",
  base_url: "http://127.0.0.1:8188",
  credential_reference: null,
  novelai_defaults: null,
  prompt_tags: {
    quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
    undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
  },
  updated_at: "2026-07-03T09:00:00.000Z",
};

const CHARACTER_ASSET: AssetRecordSummary = {
  id: uuid(11),
  category: "character",
  record_key: "mock-character-narrator",
  display_name: "Mock character: Narrator",
  updated_at: "2026-07-04T09:05:00.000Z",
  payload: {
    role_label: "Narrator",
    appearance: "Silver hair, teal coat, mock fixture data only.",
    context_notes: "Used across the harness's Library scenarios.",
    world_info_reference: "",
  },
};

const OUTFIT_ASSET: AssetRecordSummary = {
  id: uuid(12),
  category: "outfit",
  record_key: "mock-outfit-formal",
  display_name: "Mock outfit: Formal coat",
  updated_at: "2026-07-04T09:06:00.000Z",
  payload: {
    description: "Long teal coat, mock fixture data only.",
    character_id: CHARACTER_ASSET.id,
  },
};

const LORA_ASSET: AssetRecordSummary = {
  id: uuid(13),
  category: "lora",
  record_key: "mock-lora-ink",
  display_name: "Mock LoRA: Ink wash style",
  updated_at: "2026-07-04T09:07:00.000Z",
  payload: { weight: 0.8, trigger_words: "ink wash, mock fixture" },
};

const VIBE_ASSET: AssetRecordSummary = {
  id: uuid(14),
  category: "vibe",
  record_key: "mock-vibe-warm",
  display_name: "Mock vibe: Warm evening",
  updated_at: "2026-07-04T09:08:00.000Z",
  payload: { provider: "novelai", notes: "Mock fixture data only.", strength: 0.6 },
};

const WORKFLOW_ASSET: AssetRecordSummary = {
  id: uuid(15),
  category: "workflow",
  record_key: "mock-workflow-basic",
  display_name: "Mock workflow: Basic txt2img",
  updated_at: "2026-07-04T09:09:00.000Z",
  payload: { workflow_json: "{}" },
};

const ASSET_RECORDS: Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>> = {
  character: [CHARACTER_ASSET],
  outfit: [OUTFIT_ASSET],
  lora: [LORA_ASSET],
  vibe: [VIBE_ASSET],
  workflow: [WORKFLOW_ASSET],
  prompt_tag: [],
  creation: [],
  opening: [],
};

const EMPTY_ASSET_RECORDS: Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>> = {
  character: [],
  outfit: [],
  lora: [],
  vibe: [],
  workflow: [],
  prompt_tag: [],
  creation: [],
  opening: [],
};

const PRESET_SHORT: PromptPresetSummary = {
  id: uuid(20),
  display_name: "Mock preset: Portrait",
  group: "Characters",
  updated_at: "2026-07-05T09:00:00.000Z",
};

const PRESET_LONG_NAME: PromptPresetSummary = {
  id: uuid(21),
  display_name:
    "Mock preset with a deliberately long English display name for overflow and ellipsis truncation testing across every viewport width",
  group: null,
  updated_at: "2026-07-05T09:10:00.000Z",
};

const PRESET_LONG_NAME_ZH: PromptPresetSummary = {
  id: uuid(22),
  display_name:
    "用于验证在各种视口宽度下文本省略号截断效果的一个故意设置得很长的简体中文预设显示名称示例",
  group: null,
  updated_at: "2026-07-05T09:20:00.000Z",
};

const PRESET_DRAFTS = new Map<Uuid, PromptPresetDraft>([
  [
    PRESET_SHORT.id,
    {
      id: PRESET_SHORT.id,
      display_name: PRESET_SHORT.display_name,
      group: PRESET_SHORT.group,
      fixed_positive_prompt: "a detailed portrait, mock fixture",
      fixed_negative_prompt: "blurry, low detail",
      replacement_rules: [{ id: "r1", triggers: ["mock"], replacement: "fixture" }],
      regex_rules: [{ id: "x1", pattern: "\\bmock\\b", flags: "giu", replacement: "fixture" }],
    },
  ],
  [
    PRESET_LONG_NAME.id,
    {
      id: PRESET_LONG_NAME.id,
      display_name: PRESET_LONG_NAME.display_name,
      group: PRESET_LONG_NAME.group,
      fixed_positive_prompt: "",
      fixed_negative_prompt: "",
      replacement_rules: [],
      regex_rules: [],
    },
  ],
  [
    PRESET_LONG_NAME_ZH.id,
    {
      id: PRESET_LONG_NAME_ZH.id,
      display_name: PRESET_LONG_NAME_ZH.display_name,
      group: PRESET_LONG_NAME_ZH.group,
      fixed_positive_prompt: "",
      fixed_negative_prompt: "",
      replacement_rules: [],
      regex_rules: [],
    },
  ],
]);

const CAPABILITY_MATRIX: CapabilityMatrix = {
  native_tool_manager: { available: true },
  main_generation_events: { available: true },
  private_prompt_generation: { available: false, reason: "Mock fixture: not wired in the harness" },
  message_swipe_metadata: { available: true },
  host_image_upload: { available: true },
  tavern_helper: { available: true },
  tauri_chat_surface: { available: false, reason: "Mock fixture: browser harness, not Tauri" },
  tauri_world_info_activation: {
    available: false,
    reason: "Mock fixture: browser harness, not Tauri",
  },
};

const DIAGNOSTICS_SNAPSHOT: DiagnosticsSnapshot = {
  capability_matrix: CAPABILITY_MATRIX,
  helper_version: "4.9.1",
  storage_usage_bytes: 41_943_040,
  storage_quota_bytes: 2_147_483_648,
};

const TIMELINE: readonly TaskTimelineEntry[] = [
  {
    event_id: "evt-1",
    occurred_at: "2026-07-06T08:00:00.000Z",
    event_code: "generation.submitting",
    module_id: "generation",
    generation_anchor: null,
    request_id: null,
    job_id: null,
    provider_id: "sd_webui",
    error_code: null,
  },
  {
    event_id: "evt-2",
    occurred_at: "2026-07-06T08:00:12.000Z",
    event_code: "generation.failed",
    module_id: "generation",
    generation_anchor: null,
    request_id: null,
    job_id: null,
    provider_id: "novelai",
    error_code: "provider_unavailable",
  },
];

function build_settings(): TavernCanvasSettings {
  return {
    schema_version: 1,
    active_namespace: "default",
    locale: "auto",
    credential_storage_mode: "host",
    active_provider_profile_id: PROFILE_SD.id,
    global_concurrency: 2,
    auto_generation_enabled: false,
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
      strip: {
        style: "strip",
        max_panels: 6,
        style_tags: "",
        no_text_tags: "",
        symbol_bubbles: true,
      },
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
      custom_prompt_templates: {
        analysis: "",
        wardrobe: "",
        storyboard: "",
        slim: "",
      },
    },
    world_info_overrides: {
      no_recursion_books: [],
      slim_books: [],
      slim_guidance: "",
      slim_min_length: 300,
      slim_max_ratio: 0.75,
      slim_concurrency: 4,
    },
    translation: { deepl_endpoint: "free", glossary: [] },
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
  };
}

const VOCABULARY_CATALOG: readonly VocabularyCatalogEntry[] = [
  {
    package_id: "tavern-canvas-baseline",
    display_name: { en: "Baseline Vocabulary (mock)", "zh-CN": "基础词汇表（mock）" },
    description: {
      en: "Mock fixture standing in for the bundled baseline package.",
      "zh-CN": "用于替代内置基线包的 mock 固件数据。",
    },
    data_version: "1.1.0",
    record_count: 50_000,
    compressed_bytes: 3_882_215,
    manifest_sha256: "c9292db97c41a4fed52dd720437a126d54bc77718488b217d7af724ac39fc69"
      .padEnd(64, "0")
      .slice(0, 64),
    languages: ["en", "zh-CN"],
    min_extension_version: "3.0.0-alpha.1",
    base_url: null,
    bundled: true,
    updated_at: "2026-08-06T18:36:34.789Z",
  },
];

function build_gallery_records(): readonly GalleryRecordSummary[] {
  const providers: readonly ProviderId[] = [
    "sd_webui",
    "novelai",
    "sd_webui",
    "google_image",
    "sd_webui",
    "novelai",
  ];
  const models = [
    "sd_xl_base_1.0.safetensors",
    "nai-diffusion-4-5-full",
    "sd_xl_base_1.0.safetensors",
    "gemini-3.1-flash-image",
    "sd_xl_base_1.0.safetensors",
    "nai-diffusion-4-5-full",
  ];
  return BITMAP_FIXTURES.map((fixture, index) => ({
    id: uuid(200 + index),
    provider_id: providers[index] ?? "sd_webui",
    source_chat_id: index === 5 ? null : "mock-chat-1",
    source_message_id: index === 5 ? null : 100 + index,
    media_type: fixture.media_type,
    width: fixture.width,
    height: fixture.height,
    pinned: index === 0,
    quarantined: index === 5,
    detached_from_message: index === 5,
    corrupted: false,
    note: index === 0 ? "Warm evening portrait reference" : "",
    tags: index === 0 ? ["portrait", "evening"] : index === 1 ? ["landscape"] : [],
    positive_prompt:
      index === 5
        ? "mosaic tile study, warm lantern light, detailed brushwork"
        : "1girl, silver hair, teal coat, rainy alley, warm streetlamp light",
    negative_prompt: "blurry, low detail, worst quality",
    model_id: models[index] ?? "sd_xl_base_1.0.safetensors",
    seed: String(123_456_784 + index),
    steps: 28,
    cfg_scale: 6.5,
    sampler: "DPM++ 2M",
    created_at: new Date(Date.UTC(2026, 6, 10, 8, index * 7)).toISOString(),
  }));
}

const GALLERY_RECORDS = build_gallery_records();
const GALLERY_RECORD_TO_FIXTURE = new Map(
  GALLERY_RECORDS.map(
    (record, index) =>
      [record.id, required(BITMAP_FIXTURES[index], `bitmap fixture ${String(index)}`)] as const,
  ),
);

function build_jobs(): GenerationJobSummary[] {
  const completed_record = required(GALLERY_RECORDS[2], "gallery record 2 (square)");
  return [
    {
      job_id: uuid(300),
      request_id: uuid(310),
      provider_id: "sd_webui",
      state: "running",
      image_count: 2,
      completed_image_ids: [],
      error: null,
      submitted_at: "2026-07-06T08:10:00.000Z",
    },
    {
      job_id: uuid(301),
      request_id: uuid(311),
      provider_id: "sd_webui",
      state: "completed",
      image_count: 1,
      completed_image_ids: [completed_record.id],
      error: null,
      submitted_at: "2026-07-06T08:05:00.000Z",
    },
    {
      job_id: uuid(302),
      request_id: uuid(312),
      provider_id: "novelai",
      state: "failed",
      image_count: 1,
      completed_image_ids: [],
      error: { code: "provider_unavailable", retryable: true },
      submitted_at: "2026-07-06T08:02:00.000Z",
    },
    {
      job_id: uuid(303),
      request_id: uuid(313),
      provider_id: "sd_webui",
      state: "queued",
      image_count: 1,
      completed_image_ids: [],
      error: null,
      submitted_at: "2026-07-06T08:12:00.000Z",
    },
  ];
}

function create_generation_capability(initial_jobs: GenerationJobSummary[]): GenerationCapability {
  const jobs = new Map(initial_jobs.map((job) => [job.job_id, job]));
  const listeners = new Set<(event: GenerationDomainEvent) => void>();
  let sequence = 1000;

  function emit(event: GenerationDomainEvent): void {
    for (const listener of listeners) {
      listener(event);
    }
  }

  function update(job: GenerationJobSummary): void {
    jobs.set(job.job_id, job);
    emit({ type: "job_updated", job });
  }

  return {
    load: () => Promise.resolve([...jobs.values()]),
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    submit: (command: GenerationSubmitCommand) => {
      sequence += 1;
      const job_id = uuid(9000 + sequence);
      const image_count = command.request.output_count;
      const job: GenerationJobSummary = {
        job_id,
        request_id: command.request.request_id,
        provider_id: command.request.provider_id,
        state: "running",
        image_count,
        completed_image_ids: [],
        error: null,
        submitted_at: new Date().toISOString(),
      };
      update(job);
      // A running job completes on its own after a short deterministic delay.
      setTimeout(() => {
        const completed_ids = BITMAP_FIXTURES.slice(0, image_count).map(
          (_, index) =>
            required(GALLERY_RECORDS[index % GALLERY_RECORDS.length], "gallery record").id,
        );
        update({ ...job, state: "completed", completed_image_ids: completed_ids });
      }, 400);
      return delay(80).then(() => job);
    },
    cancel: (job_id) => {
      const job = jobs.get(job_id);
      if (!job) {
        return Promise.reject(new Error("mock: unknown job"));
      }
      const next: GenerationJobSummary = { ...job, state: "cancelled" };
      update(next);
      return Promise.resolve(next);
    },
    retry: (job_id) => {
      const job = jobs.get(job_id);
      if (!job) {
        return Promise.reject(new Error("mock: unknown job"));
      }
      const next: GenerationJobSummary = { ...job, state: "running", error: null };
      update(next);
      setTimeout(() => {
        update({
          ...next,
          state: "completed",
          completed_image_ids: [required(GALLERY_RECORDS[3], "gallery record 3").id],
        });
      }, 400);
      return Promise.resolve(next);
    },
    dismiss: (job_ids) => {
      for (const job_id of job_ids) {
        const state = jobs.get(job_id)?.state;
        if (state === "failed" || state === "cancelled") {
          jobs.delete(job_id);
          emit({ type: "job_removed", job_id });
        }
      }
      return Promise.resolve();
    },
  };
}

function create_gallery_capability(
  initial_records: readonly GalleryRecordSummary[],
): GalleryCapability {
  const records = new Map(initial_records.map((record) => [record.id, record]));
  const imported_bytes = new Map<Uuid, Uint8Array>();
  const listeners = new Set<(event: GalleryDomainEvent) => void>();
  let sequence = 2000;

  function emit(event: GalleryDomainEvent): void {
    for (const listener of listeners) {
      listener(event);
    }
  }

  return {
    load: () => Promise.resolve([...records.values()]),
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    read_bytes: async (record_id) => {
      const custom = imported_bytes.get(record_id);
      if (custom !== undefined) {
        return custom;
      }
      const fixture =
        GALLERY_RECORD_TO_FIXTURE.get(record_id) ??
        required(BITMAP_FIXTURES[0], "bitmap fixture 0");
      return read_bitmap_fixture_bytes(fixture);
    },
    read_thumbnail: async (record_id) => {
      const custom = imported_bytes.get(record_id);
      if (custom !== undefined) {
        return custom;
      }
      const fixture =
        GALLERY_RECORD_TO_FIXTURE.get(record_id) ??
        required(BITMAP_FIXTURES[0], "bitmap fixture 0");
      return read_bitmap_fixture_bytes(fixture);
    },
    pin: (record_id, pinned) => {
      const record = records.get(record_id);
      if (!record) {
        return Promise.reject(new Error("mock: unknown gallery record"));
      }
      const next = { ...record, pinned };
      records.set(record_id, next);
      emit({ type: "record_upserted", record: next });
      return Promise.resolve();
    },
    detach_from_message: (record_id) => {
      const record = records.get(record_id);
      if (!record) {
        return Promise.reject(new Error("mock: unknown gallery record"));
      }
      const next: GalleryRecordSummary = {
        ...record,
        detached_from_message: true,
        quarantined: true,
      };
      records.set(record_id, next);
      emit({ type: "record_upserted", record: next });
      return Promise.resolve();
    },
    reveal_source: () => Promise.resolve("revealed" as const),
    delete_record: (record_id) => {
      records.delete(record_id);
      imported_bytes.delete(record_id);
      emit({ type: "record_removed", record_id });
      return Promise.resolve();
    },
    bulk_delete: (record_ids) => {
      for (const record_id of record_ids) {
        records.delete(record_id);
        imported_bytes.delete(record_id);
        emit({ type: "record_removed", record_id });
      }
      return Promise.resolve();
    },
    import_image: (input) => {
      sequence += 1;
      const id = uuid(9500 + sequence);
      imported_bytes.set(id, new Uint8Array(input.bytes));
      const record: GalleryRecordSummary = {
        id,
        provider_id: input.provider_id ?? "sd_webui",
        source_chat_id: null,
        source_message_id: null,
        media_type: input.media_type,
        width: 1024,
        height: 1024,
        pinned: false,
        quarantined: false,
        detached_from_message: false,
        corrupted: false,
        note: input.note ?? "",
        tags: input.tags ? [...input.tags] : [],
        positive_prompt: input.positive_prompt ?? null,
        negative_prompt: input.negative_prompt ?? null,
        model_id: input.model_id ?? null,
        seed: input.seed ?? null,
        steps: input.steps ?? null,
        cfg_scale: input.cfg_scale ?? null,
        sampler: input.sampler ?? null,
        created_at: new Date().toISOString(),
      };
      records.set(id, record);
      emit({ type: "record_upserted", record });
      return Promise.resolve(record);
    },
    update_metadata: (record_id, patch) => {
      const record = records.get(record_id);
      if (!record) {
        return Promise.reject(new Error("mock: unknown gallery record"));
      }
      const next: GalleryRecordSummary = {
        ...record,
        ...(patch.note !== undefined ? { note: patch.note } : {}),
        ...(patch.tags !== undefined ? { tags: [...patch.tags] } : {}),
        ...(patch.positive_prompt !== undefined ? { positive_prompt: patch.positive_prompt } : {}),
        ...(patch.negative_prompt !== undefined ? { negative_prompt: patch.negative_prompt } : {}),
        ...(patch.model_id !== undefined ? { model_id: patch.model_id } : {}),
        ...(patch.seed !== undefined ? { seed: patch.seed } : {}),
        ...(patch.steps !== undefined ? { steps: patch.steps } : {}),
        ...(patch.cfg_scale !== undefined ? { cfg_scale: patch.cfg_scale } : {}),
        ...(patch.sampler !== undefined ? { sampler: patch.sampler } : {}),
      };
      records.set(record_id, next);
      emit({ type: "record_upserted", record: next });
      return Promise.resolve(next);
    },
  };
}

function create_profiles_capability(initial: ProviderProfileSummary[]): ProfilesCapability {
  const profiles = new Map(initial.map((profile) => [profile.id, profile]));
  const listeners = new Set<(event: ProfilesDomainEvent) => void>();
  let sequence = 3000;

  function emit(event: ProfilesDomainEvent): void {
    for (const listener of listeners) {
      listener(event);
    }
  }

  return {
    load: () => Promise.resolve([...profiles.values()]),
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    save: (draft: ProviderProfileDraft) => {
      const existing = profiles.get(draft.id);
      const summary: ProviderProfileSummary = {
        id: draft.id,
        provider_id: draft.provider_id,
        display_name: draft.display_name,
        model_id: draft.model_id,
        workflow_id: draft.workflow_id,
        base_url: draft.base_url,
        credential_reference: existing?.credential_reference ?? null,
        novelai_defaults: existing?.novelai_defaults ?? null,
        comfyui_defaults: draft.comfyui_defaults ?? existing?.comfyui_defaults ?? null,
        sd_webui_defaults: draft.sd_webui_defaults ?? existing?.sd_webui_defaults ?? null,
        openai_defaults: draft.openai_defaults ?? existing?.openai_defaults ?? null,
        google_defaults: draft.google_defaults ?? existing?.google_defaults ?? null,
        prompt_tags: existing?.prompt_tags ?? {
          quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
          undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
        },
        updated_at: new Date().toISOString(),
      };
      profiles.set(summary.id, summary);
      emit({ type: "profile_upserted", profile: summary });
      return Promise.resolve(summary);
    },
    load_novelai_account: () => Promise.resolve(NOVELAI_ACCOUNT),
    duplicate: (profile_id, display_name) => {
      const existing = profiles.get(profile_id);
      if (existing === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      sequence += 1;
      const id = uuid(9100 + sequence);
      const copy: ProviderProfileSummary = {
        ...existing,
        id,
        display_name,
        credential_reference: null,
        updated_at: new Date().toISOString(),
      };
      profiles.set(id, copy);
      emit({ type: "profile_upserted", profile: copy });
      return Promise.resolve(copy);
    },
    remove: (profile_id) => {
      profiles.delete(profile_id);
      emit({ type: "profile_removed", profile_id });
      return Promise.resolve();
    },
    set_credential: (profile_id) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = {
        ...profile,
        credential_reference: `tavern_canvas:default:${profile_id}:provider_api_key`,
      };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    clear_credential: (profile_id) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = { ...profile, credential_reference: null };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    save_novelai_defaults: (profile_id, defaults) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = { ...profile, novelai_defaults: defaults };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    save_sd_webui_defaults: (profile_id, defaults) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = { ...profile, sd_webui_defaults: defaults };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    save_openai_defaults: (profile_id, defaults) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = { ...profile, openai_defaults: defaults };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    save_google_defaults: (profile_id, defaults) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = { ...profile, google_defaults: defaults };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    save_prompt_tags: (profile_id, selection) => {
      const profile = profiles.get(profile_id);
      if (profile === undefined) {
        return always_rejects("unknown_provider_profile");
      }
      const updated = { ...profile, prompt_tags: selection };
      profiles.set(profile_id, updated);
      emit({ type: "profile_upserted", profile: updated });
      return Promise.resolve(updated);
    },
    list_provider_models: (profile_id): Promise<ProviderModelCatalog> => {
      const profile = profiles.get(profile_id);
      if (profile?.provider_id === "sd_webui") {
        return Promise.resolve({
          models: [
            { id: "sd_xl_base_1.0.safetensors", label: "SDXL Base 1.0" },
            { id: "illustrious_xl_v2.safetensors", label: "Illustrious XL v2" },
          ],
          samplers: ["DPM++ 2M", "Euler a", "DPM++ SDE"],
          schedulers: ["Karras", "Automatic", "Exponential"],
          vaes: ["Automatic", "sdxl_vae.safetensors"],
          loras: ["ink_wash_v1", "portrait_light_v2"],
        });
      }
      if (profile?.provider_id === "openai_image") {
        return Promise.resolve({
          models: [
            { id: "gpt-image-1.5", label: "GPT Image 1.5" },
            { id: "gpt-image-1", label: "GPT Image 1" },
          ],
        });
      }
      if (profile?.provider_id === "google_image") {
        return Promise.resolve({
          models: [
            { id: "gemini-3.1-flash-image", label: "Gemini 3.1 Flash Image" },
            { id: "imagen-4.0-generate-001", label: "Imagen 4.0" },
          ],
        });
      }
      if (profile?.provider_id === "novelai") {
        return Promise.resolve({
          models: list_novelai_models().map((model) => ({
            id: model.profile.model_id,
            label: model.profile.display_name,
          })),
        });
      }
      return Promise.resolve({ models: [] });
    },
    list_comfyui_workflows: () => Promise.resolve([]),
    read_comfyui_workflow: () => Promise.reject(new Error("no server workflows")),
    inspect_comfyui: () =>
      Promise.resolve({
        version: "0.45.3",
        options: { sampler_name: [], scheduler: [], model: [], text_encoder: [], vae: [] },
        lora_names: [],
        missing_node_types: [],
        missing_values: [],
      }),
    test_connection: (profile_id): Promise<ProfileConnectionTestResult> => {
      const profile = profiles.get(profile_id);
      if (profile?.provider_id === "novelai") {
        return Promise.resolve({
          status: "failed",
          error: { code: "auth_failed", retryable: true },
        });
      }
      return Promise.resolve({ status: "success", latency_ms: 128 });
    },
  };
}

const NOVELAI_ACCOUNT: NovelAiAccountStatus = {
  tier: "opus",
  tier_level: 3,
  active: true,
  expires_at: "2026-11-26T09:01:05.000Z",
  anlas: 14_327,
  fixed_anlas: 10_000,
  purchased_anlas: 4_327,
  usage: {
    percent: 97,
    purchased_percent: 0,
    is_negative: false,
    time_until_next_percent: 7_888,
  },
};

function create_novelai_capability(): NovelAiCapability {
  return {
    load: () => Promise.resolve(list_novelai_models()),
    get_account: () => Promise.resolve(NOVELAI_ACCOUNT),
    refresh_models: () => Promise.resolve(list_novelai_models()),
    estimate_cost: () =>
      Promise.resolve({ anlas: 0, opus_free: true, per_image: 26, vibe_encoding: 0 }),
  };
}

function create_prompt_presets_capability(
  initial_presets: PromptPresetSummary[],
  drafts: Map<Uuid, PromptPresetDraft>,
): PromptPresetsCapability {
  const presets = new Map(initial_presets.map((preset) => [preset.id, preset]));
  const listeners = new Set<(event: PromptPresetsDomainEvent) => void>();
  let sequence = 5000;

  function emit(event: PromptPresetsDomainEvent): void {
    for (const listener of listeners) {
      listener(event);
    }
  }

  return {
    load: () => Promise.resolve([...presets.values()]),
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    load_draft: (preset_id) => {
      const draft = drafts.get(preset_id);
      if (!draft) {
        return Promise.reject(new Error("mock: unknown preset"));
      }
      return Promise.resolve(draft);
    },
    save_draft: (draft) => {
      sequence += 1;
      const id = draft.id ?? uuid(9000 + sequence);
      const summary: PromptPresetSummary = {
        id,
        display_name: draft.display_name,
        group: draft.group,
        updated_at: new Date().toISOString(),
      };
      presets.set(id, summary);
      drafts.set(id, { ...draft, id });
      emit({ type: "preset_upserted", preset: summary });
      return Promise.resolve(summary);
    },
    duplicate: (preset_id, display_name) => {
      const existing = presets.get(preset_id);
      const existing_draft = drafts.get(preset_id);
      if (!existing || !existing_draft) {
        return Promise.reject(new Error("mock: unknown preset"));
      }
      sequence += 1;
      const id = uuid(9000 + sequence);
      const name = display_name ?? `${existing.display_name} copy`;
      const summary: PromptPresetSummary = {
        id,
        display_name: name,
        group: existing.group,
        updated_at: new Date().toISOString(),
      };
      presets.set(id, summary);
      drafts.set(id, { ...existing_draft, id, display_name: name });
      emit({ type: "preset_upserted", preset: summary });
      return Promise.resolve(summary);
    },
    remove: (preset_id) => {
      presets.delete(preset_id);
      drafts.delete(preset_id);
      emit({ type: "preset_removed", preset_id });
      return Promise.resolve();
    },
    bulk_remove: (preset_ids) => {
      for (const preset_id of preset_ids) {
        presets.delete(preset_id);
        drafts.delete(preset_id);
        emit({ type: "preset_removed", preset_id });
      }
      return Promise.resolve();
    },
    test_regex: (rule: PromptRegexRule, sample_text: string) => {
      try {
        const pattern = new RegExp(rule.pattern, rule.flags);
        return Promise.resolve(sample_text.replace(pattern, rule.replacement));
      } catch {
        return Promise.reject(
          Object.assign(new Error("mock: invalid pattern"), { code: "invalid_regex_pattern" }),
        );
      }
    },
  };
}

function create_assets_capability(
  initial: Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>>,
): AssetsCapability {
  const records: Record<AssetCategory, AssetRecordSummary[]> = {
    character: [...initial.character],
    outfit: [...initial.outfit],
    lora: [...initial.lora],
    vibe: [...initial.vibe],
    workflow: [...initial.workflow],
    prompt_tag: [...initial.prompt_tag],
    creation: [...initial.creation],
    opening: [...initial.opening],
  };
  const blobs = new Map<string, Uint8Array>();
  const listeners = new Set<(event: AssetsDomainEvent) => void>();
  let sequence = 6000;

  function emit(event: AssetsDomainEvent): void {
    for (const listener of listeners) {
      listener(event);
    }
  }

  return {
    load: () => Promise.resolve(records),
    load_category: (category) => Promise.resolve([...records[category]]),
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    save: (category, asset) => {
      const saved: AssetRecordSummary = { ...asset, updated_at: new Date().toISOString() };
      const list = records[category];
      const index = list.findIndex((existing) => existing.id === saved.id);
      if (index === -1) {
        list.push(saved);
      } else {
        list[index] = saved;
      }
      emit({ type: "asset_upserted", asset: saved });
      return Promise.resolve(saved);
    },
    duplicate: (category, asset_id, display_name) => {
      const existing = records[category].find((asset) => asset.id === asset_id);
      if (existing === undefined) {
        return Promise.reject(new Error("mock: unknown asset"));
      }
      sequence += 1;
      const id = uuid(9200 + sequence);
      const copy: AssetRecordSummary = {
        ...existing,
        id,
        record_key: `${existing.record_key}-copy-${String(sequence)}`,
        display_name: display_name ?? `${existing.display_name} copy`,
        updated_at: new Date().toISOString(),
        payload: structuredClone(existing.payload),
      };
      records[category].push(copy);
      emit({ type: "asset_upserted", asset: copy });
      return Promise.resolve(copy);
    },
    remove: (category, asset_id) => {
      records[category] = records[category].filter((asset) => asset.id !== asset_id);
      emit({ type: "asset_removed", category, asset_id });
      return Promise.resolve();
    },
    bulk_remove: (category, asset_ids) => {
      const removed = new Set(asset_ids);
      records[category] = records[category].filter((asset) => !removed.has(asset.id));
      for (const asset_id of asset_ids) {
        emit({ type: "asset_removed", category, asset_id });
      }
      return Promise.resolve();
    },
    reorder: (category, ordered_ids) => {
      const by_id = new Map(records[category].map((asset) => [asset.id, asset] as const));
      const ordered = ordered_ids
        .map((id) => by_id.get(id))
        .filter((asset): asset is AssetRecordSummary => asset !== undefined);
      const seen = new Set(ordered_ids);
      const remaining = records[category].filter((asset) => !seen.has(asset.id));
      records[category] = [...ordered, ...remaining];
      return Promise.resolve();
    },
    store_blob: (bytes) => {
      sequence += 1;
      const sha256 = `mockblob${String(sequence).padStart(56, "0")}`;
      blobs.set(sha256, new Uint8Array(bytes));
      return Promise.resolve(sha256);
    },
    read_blob: (sha256) => Promise.resolve(blobs.get(sha256) ?? null),
  };
}

function create_vocabulary_capability(): VocabularyCapability {
  const custom_tags = new Map<string, CustomVocabularyTag>([
    [
      "lantern_light",
      {
        tag: "lantern_light",
        category: "general",
        zh: "灯笼光",
        aliases: ["warm_lantern"],
        notes: "Mock custom tag override",
        updated_at: "2026-07-06T08:00:00.000Z",
      },
    ],
  ]);

  const search = (
    query: string,
    category?: VocabularyCategory,
  ): Promise<VocabularySearchPageView> => {
    const trimmed = query.trim();
    if (trimmed === "") {
      return Promise.resolve({ results: [], next_cursor: null });
    }
    const lower = trimmed.toLowerCase();
    const custom_matches = [...custom_tags.values()]
      .filter((entry) => {
        if (category !== undefined && entry.category !== category) {
          return false;
        }
        return (
          entry.tag.toLowerCase().includes(lower) ||
          entry.zh.toLowerCase().includes(lower) ||
          entry.aliases.some((alias) => alias.toLowerCase().includes(lower))
        );
      })
      .map((entry, index) => ({
        record_id: 100 + index,
        display_text: entry.tag,
        category: entry.category,
        popularity: 100,
        match_kind: "prefix" as const,
        score: 2,
        zh: entry.zh,
      }));
    const results =
      custom_matches.length > 0
        ? custom_matches
        : [
            {
              record_id: 1,
              display_text: trimmed,
              category: category ?? "general",
              popularity: 50,
              match_kind: "prefix" as const,
              score: 1,
            },
          ];
    return Promise.resolve({ results, next_cursor: null });
  };

  return {
    load: () => Promise.resolve(VOCABULARY_CATALOG),
    installed: () =>
      Promise.resolve({
        package_id: "tavern-canvas-baseline",
        data_version: "1.1.0",
        record_count: 50_000,
      }),
    search,
    lookup: (query) => search(query),
    prepare: () => Promise.resolve(),
    next_page: () => Promise.resolve({ results: [], next_cursor: null }),
    install: () => Promise.resolve(),
    cancel_install: () => {},
    list_custom_tags: () => Promise.resolve([...custom_tags.values()]),
    upsert_custom_tag: (draft) => {
      const normalized = draft.tag.trim();
      const entry: CustomVocabularyTag = {
        tag: normalized,
        category: draft.category,
        zh: draft.zh.trim(),
        aliases: draft.aliases ? [...draft.aliases] : [],
        notes: draft.notes ?? "",
        updated_at: new Date().toISOString(),
      };
      custom_tags.set(normalized, entry);
      return Promise.resolve(entry);
    },
    delete_custom_tag: (tag) => {
      custom_tags.delete(tag);
      return Promise.resolve();
    },
    sync_community_source: async (_source, on_progress) => {
      on_progress?.({ phase: "indexing" });
      await delay(20);
      on_progress?.({
        phase: "complete",
        data_version: "community-mock",
        record_count: 1200,
        package_record_id: "mock-community",
        malformed_records: 0,
        merge_conflicts: 0,
      });
      return { status: "updated", downloaded: 1, unchanged: 0 };
    },
    import_csv_or_jsonl: async (_file, _mapping, on_progress) => {
      on_progress?.({ phase: "indexing" });
      await delay(20);
      on_progress?.({
        phase: "complete",
        data_version: "local-mock",
        record_count: 250,
        package_record_id: "mock-local",
        malformed_records: 0,
        merge_conflicts: 0,
      });
    },
  };
}

function create_diagnostics_capability(): DiagnosticsCapability {
  const listeners = new Set<(event: DiagnosticsDomainEvent) => void>();
  return {
    load: () => Promise.resolve(DIAGNOSTICS_SNAPSHOT),
    refresh: () => {
      for (const listener of listeners) {
        listener({ type: "snapshot_updated", snapshot: DIAGNOSTICS_SNAPSHOT });
      }
      return Promise.resolve(DIAGNOSTICS_SNAPSHOT);
    },
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    load_timeline: () => Promise.resolve(TIMELINE),
    export_support_bundle: (): Promise<SupportBundle> =>
      Promise.resolve({
        version: "3.0.0-alpha.1-mock",
        capability_matrix: CAPABILITY_MATRIX,
        redacted_settings: { active_namespace: "default", global_concurrency: 2 },
        error_codes: ["provider_unavailable"],
        timeline: TIMELINE,
      }),
  };
}

function create_settings_capability(initial: TavernCanvasSettings): SettingsCapability {
  let current = initial;
  let browser_secret_vault: SettingsSnapshot["browser_secret_vault"] = {
    state: "uninitialized",
    secret_count: 0,
  };
  const listeners = new Set<(event: SettingsDomainEvent) => void>();
  const slims = new Map<string, Map<string, WorldInfoSlimEntry>>();

  function emit_settings(): void {
    for (const listener of listeners) {
      listener({ type: "settings_changed", settings: current });
    }
  }

  return {
    load: () =>
      Promise.resolve({
        settings: current,
        browser_secret_vault,
      }),
    subscribe: (handler) => {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    update: (partial) => {
      current = { ...current, ...partial };
      emit_settings();
      return Promise.resolve(current);
    },
    set_analysis_key: () => Promise.resolve(),
    list_worldbooks: () => Promise.resolve(["Mock world", "Mock city"]),
    clear_analysis_key: () => Promise.resolve(),
    set_deepl_key: () => Promise.resolve(),
    clear_deepl_key: () => Promise.resolve(),
    initialize_browser_secret_vault: () => {
      browser_secret_vault = { state: "unlocked", secret_count: 0 };
      return Promise.resolve(browser_secret_vault);
    },
    unlock_browser_secret_vault: () => {
      browser_secret_vault = { ...browser_secret_vault, state: "unlocked" };
      return Promise.resolve(browser_secret_vault);
    },
    lock_browser_secret_vault: () => {
      browser_secret_vault = { ...browser_secret_vault, state: "locked" };
      return Promise.resolve(browser_secret_vault);
    },
    reset_browser_secret_vault: () => {
      browser_secret_vault = { state: "uninitialized", secret_count: 0 };
      return Promise.resolve(browser_secret_vault);
    },
    set_vocabulary_token: () => {
      current = {
        ...current,
        vocabulary_remote: { ...current.vocabulary_remote, token_saved: true },
      };
      emit_settings();
      return Promise.resolve();
    },
    clear_vocabulary_token: () => {
      current = {
        ...current,
        vocabulary_remote: { ...current.vocabulary_remote, token_saved: false },
      };
      emit_settings();
      return Promise.resolve();
    },
    import_vocabulary_package: () => Promise.resolve(),
    cancel_vocabulary_import: () => {},
    export_archive: () => Promise.resolve(new Blob(["{}"], { type: "application/json" })),
    import_archive: () => Promise.resolve(),
    load_world_info_slims: () => {
      const result: Record<string, Record<string, WorldInfoSlimEntry>> = {};
      for (const [book, entries] of slims.entries()) {
        result[book] = Object.fromEntries(entries.entries());
      }
      return Promise.resolve(result as WorldInfoSlimBookMap);
    },
    save_world_info_slims: (book, entries) => {
      const book_map = slims.get(book) ?? new Map<string, WorldInfoSlimEntry>();
      for (const entry of entries) {
        book_map.set(String(entry.uid), { hash: entry.hash, slim: entry.slim });
      }
      slims.set(book, book_map);
      return Promise.resolve();
    },
    remove_world_info_slim: (book, uid) => {
      slims.get(book)?.delete(String(uid));
      return Promise.resolve();
    },
  };
}

// Never settles, so the "loading" scenario keeps the skeleton showing.
function forever_pending<T>(): Promise<T> {
  return new Promise<T>(() => {});
}

function always_rejects<T>(code: string): Promise<T> {
  return Promise.reject(Object.assign(new Error(`mock: ${code}`), { code }));
}

export function create_mock_capabilities(scenario: ScenarioName): StudioCapabilities {
  if (scenario === "loading") {
    return {
      generation: { ...create_generation_capability([]), load: forever_pending },
      profiles: { ...create_profiles_capability([]), load: forever_pending },
      prompt_presets: { ...create_prompt_presets_capability([], new Map()), load: forever_pending },
      assets: { ...create_assets_capability(EMPTY_ASSET_RECORDS), load: forever_pending },
      gallery: { ...create_gallery_capability([]), load: forever_pending },
      vocabulary: { ...create_vocabulary_capability(), load: forever_pending },
      diagnostics: { ...create_diagnostics_capability(), load: forever_pending },
      novelai: create_novelai_capability(),
      settings: { ...create_settings_capability(build_settings()), load: forever_pending },
    };
  }

  if (scenario === "error") {
    return {
      generation: {
        ...create_generation_capability([]),
        load: () => always_rejects("generation_unavailable"),
      },
      profiles: {
        ...create_profiles_capability([]),
        load: () => always_rejects("profiles_unavailable"),
      },
      prompt_presets: {
        ...create_prompt_presets_capability([], new Map()),
        load: () => always_rejects("prompt_presets_unavailable"),
      },
      assets: {
        ...create_assets_capability(EMPTY_ASSET_RECORDS),
        load: () => always_rejects("assets_unavailable"),
      },
      gallery: {
        ...create_gallery_capability([]),
        load: () => always_rejects("gallery_unavailable"),
      },
      vocabulary: {
        ...create_vocabulary_capability(),
        load: () => always_rejects("vocabulary_unavailable"),
      },
      diagnostics: {
        ...create_diagnostics_capability(),
        load: () => always_rejects("diagnostics_unavailable"),
      },
      novelai: create_novelai_capability(),
      settings: {
        ...create_settings_capability(build_settings()),
        load: () => always_rejects("settings_unavailable"),
      },
    };
  }

  if (scenario === "empty") {
    return {
      generation: create_generation_capability([]),
      profiles: create_profiles_capability([]),
      prompt_presets: create_prompt_presets_capability([], new Map()),
      assets: create_assets_capability(EMPTY_ASSET_RECORDS),
      gallery: create_gallery_capability([]),
      vocabulary: create_vocabulary_capability(),
      diagnostics: create_diagnostics_capability(),
      novelai: create_novelai_capability(),
      settings: create_settings_capability(build_settings()),
    };
  }

  if (scenario === "partial") {
    return {
      generation: create_generation_capability(build_jobs()),
      profiles: create_profiles_capability([PROFILE_SD, PROFILE_NOVELAI, PROFILE_COMFYUI]),
      prompt_presets: create_prompt_presets_capability(
        [PRESET_SHORT, PRESET_LONG_NAME, PRESET_LONG_NAME_ZH],
        PRESET_DRAFTS,
      ),
      assets: create_assets_capability(ASSET_RECORDS),
      gallery: {
        ...create_gallery_capability(GALLERY_RECORDS),
        load: () => always_rejects("gallery_unavailable"),
      },
      vocabulary: create_vocabulary_capability(),
      diagnostics: {
        ...create_diagnostics_capability(),
        load: () => always_rejects("diagnostics_unavailable"),
      },
      novelai: create_novelai_capability(),
      settings: create_settings_capability(build_settings()),
    };
  }

  return {
    generation: create_generation_capability(build_jobs()),
    profiles: create_profiles_capability([PROFILE_SD, PROFILE_NOVELAI, PROFILE_COMFYUI]),
    prompt_presets: create_prompt_presets_capability(
      [PRESET_SHORT, PRESET_LONG_NAME, PRESET_LONG_NAME_ZH],
      PRESET_DRAFTS,
    ),
    assets: create_assets_capability(
      scenario === "large"
        ? {
            ...ASSET_RECORDS,
            character: Array.from({ length: 17 }, (_, index) => ({
              ...CHARACTER_ASSET,
              id: uuid(8000 + index),
              record_key: "review-" + String(index),
              display_name: "角色 " + String(index + 1),
            })),
          }
        : ASSET_RECORDS,
    ),
    gallery: create_gallery_capability(
      scenario === "large"
        ? Array.from({ length: 120 }, (_, index) => ({
            ...required(GALLERY_RECORDS[index % GALLERY_RECORDS.length], "gallery record"),
            id: uuid(200 + index),
          }))
        : GALLERY_RECORDS,
    ),
    vocabulary: create_vocabulary_capability(),
    diagnostics: create_diagnostics_capability(),
    novelai: create_novelai_capability(),
    settings: create_settings_capability(build_settings()),
  };
}
