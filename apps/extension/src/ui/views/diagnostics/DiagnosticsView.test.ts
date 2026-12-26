import {
  DEFAULT_CUSTOM_PROMPT_TEMPLATES,
  type TavernCanvasSettings,
} from "@tavern-canvas/contracts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPinia, getActivePinia } from "pinia";
import { defineComponent, h, markRaw, nextTick } from "vue";
import { createI18n } from "vue-i18n";

import type {
  DiagnosticsCapability,
  DiagnosticsSnapshot,
  StudioCapabilities,
  SupportBundle,
  TaskTimelineEntry,
} from "../../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE, type StudioState } from "../../contracts/view_models.js";
import {
  create_studio_controller,
  type StudioController,
} from "../../controllers/studio_controller.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import { en_messages } from "../../../i18n/locales/en.js";
import { zh_cn_messages } from "../../../i18n/locales/zh_cn.js";
import DiagnosticsView from "./DiagnosticsView.vue";
import TaskTimeline from "./TaskTimeline.vue";

const NUMBER_FORMATS = {
  decimal: { style: "decimal" as const, maximumFractionDigits: 2 },
  percent: { style: "percent" as const, maximumFractionDigits: 1 },
};
const DATETIME_FORMATS = {
  short_date: { year: "numeric" as const, month: "short" as const, day: "numeric" as const },
  short_time: { hour: "2-digit" as const, minute: "2-digit" as const },
};

const FULL_MATRIX = {
  main_generation_events: { available: true },
  preset_generation: {
    available: false,
    reason: "TavernHelper.generate, stopGenerationById or the world info functions are unavailable",
  },
  message_swipe_metadata: { available: true },
  tavern_regex: { available: true },
  tavern_helper: { available: true },
};

const SNAPSHOT: DiagnosticsSnapshot = {
  capability_matrix: FULL_MATRIX,
  helper_version: "4.11.1",
  storage_usage_bytes: 1_000_000,
  storage_quota_bytes: 10_000_000,
};

const SECRET_TOKEN_VALUE = "sk-live-do-not-leak-1234567890";
const SECRET_BEARER = "Bearer do-not-leak-token";
const SECRET_BASE64_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABAQAAAAA";
const SECRET_PROMPT = "1girl, masterpiece, best quality, do-not-leak-prompt-text";
const SECRET_MESSAGE_CONTENT = "do-not-leak: the user said something private here";

const SETTINGS: TavernCanvasSettings = {
  schema_version: 1,
  active_namespace: "default",
  locale: "auto",
  credential_storage_mode: "host",
  active_provider_profile_id: null,
  global_concurrency: 1,
  auto_generation_enabled: false,
  vocabulary_remote: { catalog_url: "", token_saved: false, sources: [] },
  illustration: {
    preset_source: "sillytavern",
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
    custom_prompt_templates: { ...DEFAULT_CUSTOM_PROMPT_TEMPLATES },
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

function build_timeline(count: number): TaskTimelineEntry[] {
  return Array.from({ length: count }, (_unused, index) => ({
    event_id: `event-${String(index)}`,
    occurred_at: "2026-08-07T12:00:00.000Z",
    event_code: index % 7 === 0 ? "generation_failed" : "generation_completed",
    module_id: index % 2 === 0 ? "generation" : "vocabulary",
    generation_anchor: null,
    request_id: null,
    job_id: null,
    provider_id: "sd_webui",
    error_code: index % 7 === 0 ? "provider_unavailable" : null,
  }));
}

function build_state(overrides: Partial<StudioState> = {}): StudioState {
  return {
    route: "settings",
    settings_section: "general",
    color_mode: "light",
    loading: new Set(),
    failures: new Map(),
    generation: {
      profiles: [],
      active_profile_id: null,
      jobs: [],
    },
    prompt: {
      presets: [],
      selected_preset_id: null,
      draft: null,
      save_command: IDLE_COMMAND_STATE,
    },
    assets: {
      active_category: "character",
      records: {
        character: [],
        outfit: [],
        lora: [],
        vibe: [],
        workflow: [],
        prompt_tag: [],
        creation: [],
        opening: [],
      },
      vocabulary_catalog: [],
      vocabulary_install_command: IDLE_COMMAND_STATE,
    },
    gallery: { records: [], selected_record_id: null },
    diagnostics: {
      snapshot: SNAPSHOT,
      timeline: [],
      support_bundle_command: IDLE_COMMAND_STATE,
    },
    settings: {
      settings: SETTINGS,
      browser_secret_vault: { state: "unavailable", secret_count: 0 },
      update_command: IDLE_COMMAND_STATE,
    },
    inspector: { collapsed: false, width: 320, selected_record: null },
    tasks: [],
    pending_deletions: [],
    deletion_failure: null,
    ...overrides,
  };
}

function build_controller(capabilities: StudioCapabilities): StudioController {
  return markRaw(create_studio_controller({ capabilities }));
}

function mount_view(state: StudioState, controller: StudioController) {
  const pinia = getActivePinia() ?? createPinia();
  const i18n = createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    missingWarn: false,
    fallbackWarn: false,
    messages: { en: en_messages, "zh-CN": zh_cn_messages },
    numberFormats: { en: NUMBER_FORMATS, "zh-CN": NUMBER_FORMATS },
    datetimeFormats: { en: DATETIME_FORMATS, "zh-CN": DATETIME_FORMATS },
  });
  const host = document.createElement("div");
  document.body.append(host);
  const wrapper = mount(DiagnosticsView, {
    props: { state, controller },
    global: { plugins: [pinia, i18n] },
    attachTo: host,
  });
  return { wrapper, host };
}

async function mount_view_with_live_controller(controller: StudioController) {
  await controller.start();
  const pinia = getActivePinia() ?? createPinia();
  const i18n = createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    missingWarn: false,
    fallbackWarn: false,
    messages: { en: en_messages, "zh-CN": zh_cn_messages },
    numberFormats: { en: NUMBER_FORMATS, "zh-CN": NUMBER_FORMATS },
    datetimeFormats: { en: DATETIME_FORMATS, "zh-CN": DATETIME_FORMATS },
  });
  const host = document.createElement("div");
  document.body.append(host);
  const wrapper = mount(DiagnosticsView, {
    props: { state: controller.state, controller },
    global: { plugins: [pinia, i18n] },
    attachTo: host,
  });
  controller.on_change(() => {
    void wrapper.setProps({ state: controller.state });
  });
  return { wrapper, host };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("DiagnosticsView capability matrix", () => {
  it("displays all five host capability IDs with their availability", () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    const rows = wrapper.findAll("[data-capability-id]");
    expect(rows).toHaveLength(5);
    const ids = rows.map((row) => row.attributes("data-capability-id"));
    expect(new Set(ids).size).toBe(5);
    expect(wrapper.text()).toContain("JS Slash Runner");
  });

  it("renders unavailable capabilities distinctly from available ones", () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    const preset_row = wrapper.get('[data-capability-id="preset_generation"]');
    expect(preset_row.find('[data-available="false"]').exists()).toBe(true);
    const helper_row = wrapper.get('[data-capability-id="tavern_helper"]');
    expect(helper_row.find('[data-available="true"]').exists()).toBe(true);
  });

  it("refreshes diagnostics live when clicking recheck", async () => {
    const refresh = vi.fn(() => Promise.resolve({ ...SNAPSHOT, storage_usage_bytes: 2_500_000 }));
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      diagnostics: {
        ...capabilities.diagnostics,
        load: () => Promise.resolve(SNAPSHOT),
        refresh,
        load_timeline: () => Promise.resolve([]),
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="diagnostics-recheck"]').trigger("click");
    await flushPromises();

    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

describe("DiagnosticsView versions", () => {
  it("shows the helper version", () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    expect(wrapper.text()).toContain("4.11.1");
  });

  it("falls back to an unknown label when the snapshot has no version yet", () => {
    const { wrapper } = mount_view(
      build_state({
        diagnostics: {
          snapshot: null,
          timeline: [],
          support_bundle_command: IDLE_COMMAND_STATE,
        },
      }),
      build_controller(create_unavailable_capabilities()),
    );
    expect(wrapper.text()).toContain("Unknown");
  });
});

const VirtualListStub = defineComponent({
  props: {
    items: { type: Array as () => readonly TaskTimelineEntry[], required: true },
    itemSize: { type: Number, required: true },
    height: { type: String, required: true },
    ariaLabel: { type: String, required: false, default: undefined },
    getKey: { type: Function, required: false, default: undefined },
  },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        props.items.map((item, index) => slots.default?.({ item, index })),
      );
  },
});

describe("DiagnosticsView task timeline", () => {
  it("shows a composed empty state with zero log entries", () => {
    const { wrapper } = mount_view(
      build_state({
        diagnostics: {
          snapshot: SNAPSHOT,
          timeline: [],
          support_bundle_command: IDLE_COMMAND_STATE,
        },
      }),
      build_controller(create_unavailable_capabilities()),
    );
    const timeline = wrapper.get('[data-testid="task-timeline"]');
    expect(timeline.text()).toContain("Generation and sync activity");
    expect(timeline.findAll('[data-testid="timeline-row"]')).toHaveLength(0);
  });

  it("virtualizes 1,000 timeline events: fixed viewport height, full scroll extent reserved", () => {
    const { wrapper } = mount_view(
      build_state({
        diagnostics: {
          snapshot: SNAPSHOT,
          timeline: build_timeline(1000),
          support_bundle_command: IDLE_COMMAND_STATE,
        },
      }),
      build_controller(create_unavailable_capabilities()),
    );
    const list = wrapper.get('[role="list"]');
    expect((list.element as HTMLElement).style.height).toBe("320px");
    const sizer = list.element.firstElementChild as HTMLElement;
    expect(sizer.style.height).toBe("32000px");
    expect(wrapper.findAll('[data-testid="timeline-row"]').length).toBeLessThan(1000);
  });

  it("renders only stable, non-content fields per timeline row (redaction is structural)", () => {
    const i18n = createI18n({
      legacy: false,
      locale: "en",
      fallbackLocale: "en",
      missingWarn: false,
      fallbackWarn: false,
      messages: { en: en_messages, "zh-CN": zh_cn_messages },
    });
    const wrapper = mount(TaskTimeline, {
      props: { entries: build_timeline(5) },
      global: { plugins: [i18n], stubs: { VirtualList: VirtualListStub } },
    });
    expect(wrapper.text()).toContain("generation_completed");
    expect(wrapper.text()).toContain("provider_unavailable");
    expect(wrapper.html()).not.toContain(SECRET_PROMPT);
    expect(wrapper.html()).not.toContain(SECRET_MESSAGE_CONTENT);
  });

  it("filters timeline rows by error status", async () => {
    const i18n = createI18n({
      legacy: false,
      locale: "en",
      fallbackLocale: "en",
      missingWarn: false,
      fallbackWarn: false,
      messages: { en: en_messages, "zh-CN": zh_cn_messages },
    });
    const host = document.createElement("div");
    document.body.append(host);
    const wrapper = mount(TaskTimeline, {
      props: { entries: build_timeline(10) },
      global: { plugins: [i18n], stubs: { VirtualList: VirtualListStub } },
      attachTo: host,
    });

    expect(wrapper.findAll('[data-testid="timeline-row"]')).toHaveLength(10);
    const error_btn = wrapper.findAll(".iw-seg-btn")[2];
    await error_btn?.trigger("click");
    await flushPromises();
    expect(wrapper.findAll('[data-testid="timeline-row"]')).toHaveLength(2);
  });
});

describe("DiagnosticsView storage usage", () => {
  it("shows the usage estimate and quota", () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    const section = wrapper.get('[data-testid="storage-usage"]');
    expect(section.find('[data-testid="storage-quota-value"]').exists()).toBe(true);
  });

  it("shows an unavailable message when the host cannot report a quota", () => {
    const { wrapper } = mount_view(
      build_state({
        diagnostics: {
          snapshot: { ...SNAPSHOT, storage_quota_bytes: null },
          timeline: [],
          support_bundle_command: IDLE_COMMAND_STATE,
        },
      }),
      build_controller(create_unavailable_capabilities()),
    );
    expect(wrapper.find('[data-testid="storage-quota-unavailable"]').exists()).toBe(true);
  });

  it("shows a high-pressure warning when usage is close to quota", () => {
    const { wrapper } = mount_view(
      build_state({
        diagnostics: {
          snapshot: {
            ...SNAPSHOT,
            storage_usage_bytes: 9_500_000,
            storage_quota_bytes: 10_000_000,
          },
          timeline: [],
          support_bundle_command: IDLE_COMMAND_STATE,
        },
      }),
      build_controller(create_unavailable_capabilities()),
    );
    expect(wrapper.find('[data-testid="storage-quota-high-pressure"]').exists()).toBe(true);
  });

  it("shows cache references as an honest unavailable state, never a fabricated count", () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    const value = wrapper.get('[data-testid="cache-references-value"]');
    expect(value.text()).not.toMatch(/^\d+$/u);
  });
});

describe("DiagnosticsView support bundle export", () => {
  const BUNDLE: SupportBundle = {
    version: "4.0.0-alpha.1",
    capability_matrix: FULL_MATRIX,
    redacted_settings: { active_namespace: "default", global_concurrency: 1 },
    error_codes: ["provider_unavailable", "timed_out"],
    timeline: build_timeline(3),
  };

  function build_capabilities(): StudioCapabilities {
    const capabilities = create_unavailable_capabilities();
    const diagnostics: DiagnosticsCapability = {
      load: () => Promise.resolve(SNAPSHOT),
      refresh: () => Promise.resolve(SNAPSHOT),
      subscribe: () => () => {},
      load_timeline: () => Promise.resolve([]),
      export_support_bundle: () => Promise.resolve(BUNDLE),
    };
    return {
      ...capabilities,
      diagnostics,
      settings: {
        ...capabilities.settings,
        load: () =>
          Promise.resolve({
            settings: SETTINGS,
            browser_secret_vault: { state: "unavailable" as const, secret_count: 0 },
          }),
      },
    };
  }

  it("exports a bundle containing only version, capability matrix, redacted settings, error codes, and timeline", async () => {
    const controller = build_controller(build_capabilities());
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="support-bundle"] button').trigger("click");
    await nextTick();
    await nextTick();

    const preview = wrapper.get('[data-testid="support-bundle-preview"]');
    const parsed: unknown = JSON.parse(preview.text());
    expect(Object.keys(parsed as object).sort()).toEqual(
      ["capability_matrix", "error_codes", "redacted_settings", "timeline", "version"].sort(),
    );
  });

  it("never renders prompt text, message content, secrets, bearer tokens, base64 blobs, provider bodies, or image names in the DOM", async () => {
    const controller = build_controller(build_capabilities());
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="support-bundle"] button').trigger("click");
    await nextTick();
    await nextTick();

    const html = wrapper.html();
    for (const forbidden of [
      SECRET_TOKEN_VALUE,
      SECRET_BEARER,
      SECRET_BASE64_IMAGE,
      SECRET_PROMPT,
      SECRET_MESSAGE_CONTENT,
      "Bearer ",
      "data:image",
      "base64,",
    ]) {
      expect(html).not.toContain(forbidden);
    }
  });

  it("offers a file download once the bundle export succeeds", async () => {
    const controller = build_controller(build_capabilities());
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="support-bundle"] button').trigger("click");
    await nextTick();
    await nextTick();

    const buttons = wrapper.get('[data-testid="support-bundle"]').findAll("button");
    expect(buttons.some((button) => button.text() === "Download")).toBe(true);
  });
});
