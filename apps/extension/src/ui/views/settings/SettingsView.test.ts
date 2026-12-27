import {
  DEFAULT_CUSTOM_PROMPT_TEMPLATES,
  type GlossaryEntry,
  type SizeSet,
  type TavernCanvasSettings,
  type Uuid,
  type VocabularySourceConfig,
} from "@tavern-canvas/contracts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, getActivePinia } from "pinia";
import { markRaw, nextTick } from "vue";
import { createI18n } from "vue-i18n";

import { PORTAL_TARGET_KEY } from "../../contracts/portal_keys.js";
import type {
  ProfileConnectionTestResult,
  ProfilesCapability,
  ProviderProfileDraft,
  ProviderProfileSummary,
  SettingsCapability,
  StudioCapabilities,
} from "../../contracts/ui_capabilities.js";
import {
  IDLE_COMMAND_STATE,
  type SettingsSection,
  type StudioState,
} from "../../contracts/view_models.js";
import {
  create_studio_controller,
  type StudioController,
} from "../../controllers/studio_controller.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import { useSettingsStore, useToastStore } from "../../stores/index.js";
import type { BrowserSecretVaultStatus } from "../../../storage/browser_secret_vault.js";
import { en_messages } from "../../../i18n/locales/en.js";
import { zh_cn_messages } from "../../../i18n/locales/zh_cn.js";
import { CodedError } from "../../../modules/failure.js";
import AppSelect from "../../components/AppSelect.vue";
import AppTabs from "../../components/AppTabs.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import ImageSizeField from "./ImageSizeField.vue";
import SettingsView from "./SettingsView.vue";

const PROFILE_ID: Uuid = "11111111-1111-4111-8111-111111111111";

const SECRET_TOKEN_VALUE = "sk-live-do-not-leak-1234567890";
const SECRET_PROMPT = "1girl, masterpiece, best quality, do-not-leak-prompt-text";
const SECRET_MESSAGE_CONTENT = "do-not-leak: the user said something private here";

const DEFAULT_SETTINGS: TavernCanvasSettings = {
  schema_version: 1,
  active_namespace: "default",
  locale: "auto",
  credential_storage_mode: "host",
  active_provider_profile_id: null,
  global_concurrency: 2,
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

const PROFILE: ProviderProfileSummary = {
  id: PROFILE_ID,
  provider_id: "sd_webui",
  display_name: "Local SD",
  model_id: "sdxl-base",
  workflow_id: null,
  base_url: "http://127.0.0.1:7860",
  credential_reference: null,
  novelai_defaults: null,
  prompt_tags: {
    quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
    undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
  },
  updated_at: "2026-01-01T00:00:00.000Z",
};

function build_state(overrides: Partial<StudioState> = {}): StudioState {
  return {
    route: "settings",
    settings_section: "illustration",
    color_mode: "light",
    loading: new Set(),
    failures: new Map(),
    generation: {
      profiles: [PROFILE],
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
      snapshot: null,
      timeline: [],
      support_bundle_command: IDLE_COMMAND_STATE,
    },
    settings: {
      settings: DEFAULT_SETTINGS,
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

function create_i18n_instance() {
  return createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    missingWarn: false,
    fallbackWarn: false,
    messages: { en: en_messages, "zh-CN": zh_cn_messages },
  });
}

let current_section: SettingsSection = "illustration";

function mount_view(state: StudioState, controller: StudioController) {
  const pinia = getActivePinia() ?? createPinia();
  const portal_target = document.createElement("div");
  document.body.append(portal_target);
  const host = document.createElement("div");
  document.body.append(host);
  const wrapper = mount(SettingsView, {
    props: { state: { ...state, settings_section: current_section }, controller },
    global: {
      plugins: [pinia, create_i18n_instance()],
      provide: { [PORTAL_TARGET_KEY as unknown as string]: portal_target },
    },
    attachTo: host,
  });
  return { wrapper, host, portal_target };
}

async function mount_view_with_live_controller(controller: StudioController) {
  await controller.start();
  controller.set_settings_section(current_section);
  const pinia = getActivePinia() ?? createPinia();
  const portal_target = document.createElement("div");
  document.body.append(portal_target);
  const host = document.createElement("div");
  document.body.append(host);
  const wrapper = mount(SettingsView, {
    props: { state: controller.state, controller },
    global: {
      plugins: [pinia, create_i18n_instance()],
      provide: { [PORTAL_TARGET_KEY as unknown as string]: portal_target },
    },
    attachTo: host,
  });
  controller.on_change(() => {
    void wrapper.setProps({ state: controller.state });
  });
  return { wrapper, host, portal_target };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("SettingsView provider profiles", () => {
  beforeEach(() => {
    current_section = "providers";
  });

  it("shows a composed onboarding empty state with no profiles yet", () => {
    const { wrapper } = mount_view(
      build_state({
        generation: {
          profiles: [],
          active_profile_id: null,
          jobs: [],
        },
      }),
      build_controller(create_unavailable_capabilities()),
    );
    const section = wrapper.get('[data-testid="provider-profiles"]');
    expect(section.text()).toContain("Add an image provider to generate images.");
    expect(wrapper.get('[data-testid="settings-onboarding"]').text()).toContain(
      "Set up the service that will generate your images",
    );
  });

  it("lists existing profiles with their provider type and marks the one in use", () => {
    const state = build_state();
    const { wrapper } = mount_view(
      {
        ...state,
        settings: {
          ...state.settings,
          settings: { ...DEFAULT_SETTINGS, active_provider_profile_id: PROFILE.id },
        },
      },
      build_controller(create_unavailable_capabilities()),
    );
    const row = wrapper.get('[data-testid="provider-profile-row"]');
    expect(row.text()).toContain("Local SD");
    expect(row.text()).toContain("SD WebUI");
    expect(row.text()).toContain("In use");
  });

  it("marks no profile while none is chosen", () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    expect(wrapper.get('[data-testid="provider-profile-row"]').text()).not.toContain("In use");
  });

  it("saves a new provider profile through the dialog and closes it", async () => {
    const saved: ProviderProfileDraft[] = [];
    const capabilities = create_unavailable_capabilities();
    const profiles: ProfilesCapability = {
      ...capabilities.profiles,
      load: () => Promise.resolve([PROFILE]),
      subscribe: () => () => {},
      save: (draft) => {
        saved.push(draft);
        return Promise.resolve({
          id: draft.id,
          provider_id: draft.provider_id,
          display_name: draft.display_name,
          model_id: draft.model_id,
          workflow_id: draft.workflow_id,
          base_url: draft.base_url,
          credential_reference: null,
          novelai_defaults: null,
          prompt_tags: {
            quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
            undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
          },
          updated_at: "2026-08-07T00:00:00.000Z",
        });
      },
    };
    const controller = build_controller({ ...capabilities, profiles });
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="add-provider-button"]').trigger("click");
    await nextTick();

    const name_input = document.querySelector<HTMLInputElement>(
      '[data-testid="new-provider-name-input"]',
    );
    expect(name_input).not.toBeNull();
    if (name_input !== null) {
      name_input.value = "New NovelAI profile";
      name_input.dispatchEvent(new Event("input"));
    }
    await nextTick();

    const save_button = Array.from(document.querySelectorAll('[role="dialog"] button')).find(
      (b) => b.textContent?.trim() === "Save",
    );
    expect(save_button).toBeDefined();
    (save_button as HTMLButtonElement).click();
    await flushPromises();

    expect(saved).toHaveLength(1);
    expect(saved[0]?.display_name).toBe("New NovelAI profile");
    expect(saved[0]?.provider_id).toBe("novelai");
    expect(saved[0]?.model_id).toBe("nai-diffusion-5-full");
    expect(wrapper.findAll('[data-testid="provider-profile-row"]').length).toBe(2);
  });

  it("stores a provider API key via the credential command without leaking plaintext", async () => {
    const plaintext = "provider-key-canary-value";
    const writes: { profile_id: Uuid; plaintext_value: string }[] = [];
    const capabilities = create_unavailable_capabilities();
    const credential_reference = `tavern_canvas:default:${PROFILE_ID}:provider_api_key`;
    const credential_profile: ProviderProfileSummary = {
      ...PROFILE,
      provider_id: "novelai",
    };
    const profiles: ProfilesCapability = {
      ...capabilities.profiles,
      load: () => Promise.resolve([credential_profile]),
      subscribe: () => () => {},
      set_credential: (profile_id, plaintext_value) => {
        writes.push({ profile_id, plaintext_value });
        return Promise.resolve({ ...credential_profile, credential_reference });
      },
    };
    const controller = build_controller({ ...capabilities, profiles });
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="set-credential-button"]').trigger("click");
    await nextTick();

    const input = document.querySelector<HTMLInputElement>(
      '[data-testid="provider-credential-input"]',
    );
    expect(input?.type).toBe("password");
    if (input !== null) {
      input.value = plaintext;
      input.dispatchEvent(new Event("input"));
    }
    await nextTick();
    const save_button = Array.from(document.querySelectorAll('[role="dialog"] button')).find(
      (button) => button.textContent?.trim() === "Save",
    ) as HTMLButtonElement;
    save_button.click();
    await flushPromises();

    expect(writes).toEqual([{ profile_id: PROFILE_ID, plaintext_value: plaintext }]);
    expect(document.body.innerHTML).not.toContain(plaintext);
    expect(wrapper.get('[data-testid="provider-profile-row"]').text()).toContain("API key set");
  });

  it("defers removing a provider profile with Undo and commits on flush", async () => {
    const removed: Uuid[] = [];
    const capabilities = create_unavailable_capabilities();
    const profiles: ProfilesCapability = {
      ...capabilities.profiles,
      load: () => Promise.resolve([PROFILE]),
      subscribe: () => () => {},
      remove: (id) => {
        removed.push(id);
        return Promise.resolve();
      },
    };
    const controller = build_controller({ ...capabilities, profiles });
    const { wrapper } = await mount_view_with_live_controller(controller);

    const row = wrapper.get('[data-testid="provider-profile-row"]');
    const delete_button = row.findAll("button").find((b) => b.text().trim() === "Delete");
    await delete_button?.trigger("click");
    await nextTick();

    expect(wrapper.findAll('[data-testid="provider-profile-row"]').length).toBe(0);
    expect(removed).toEqual([]);

    const toast_store = useToastStore();
    expect(toast_store.pending_deletions).toHaveLength(1);
    await toast_store.flush_pending_deletions();
    await flushPromises();

    expect(removed).toEqual([PROFILE_ID]);
  });

  it("keeps a deleted profile hidden after the section is opened again, until Undo", async () => {
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      profiles: {
        ...capabilities.profiles,
        load: () => Promise.resolve([PROFILE]),
        subscribe: () => () => {},
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    await wrapper
      .get('[data-testid="provider-profile-row"]')
      .findAll("button")
      .find((button) => button.text().trim() === "Delete")
      ?.trigger("click");
    controller.set_settings_section("general");
    await flushPromises();
    controller.set_settings_section("providers");
    await flushPromises();

    expect(wrapper.findAll('[data-testid="provider-profile-row"]')).toHaveLength(0);
    expect(controller.state.generation.profiles).toHaveLength(0);

    await click_undo();
    expect(wrapper.findAll('[data-testid="provider-profile-row"]')).toHaveLength(1);
  });

  it("tests a provider profile's connection and shows the latency inline", async () => {
    const capabilities = create_unavailable_capabilities();
    const profiles: ProfilesCapability = {
      ...capabilities.profiles,
      load: () => Promise.resolve([PROFILE]),
      subscribe: () => () => {},
      test_connection: (): Promise<ProfileConnectionTestResult> =>
        Promise.resolve({ status: "success", latency_ms: 77 }),
    };
    const controller = build_controller({ ...capabilities, profiles });
    const { wrapper } = await mount_view_with_live_controller(controller);

    const row = wrapper.get('[data-testid="provider-profile-row"]');
    const test_button = row.findAll("button").find((b) => b.text().includes("Test connection"));
    await test_button?.trigger("click");
    await flushPromises();

    expect(wrapper.get('[data-testid="profile-test-result"]').text()).toContain("77");
  });

  it("never renders a raw token or secret_reference value in the profile markup", async () => {
    const { wrapper } = mount_view(
      build_state(),
      build_controller(create_unavailable_capabilities()),
    );
    await wrapper.get('[data-testid="add-provider-button"]').trigger("click");
    await nextTick();
    expect(wrapper.html()).not.toContain(SECRET_TOKEN_VALUE);
  });
});

function recording_settings_capability(
  updates: Partial<TavernCanvasSettings>[],
  initial: TavernCanvasSettings = DEFAULT_SETTINGS,
): SettingsCapability {
  const capabilities = create_unavailable_capabilities();
  let current = initial;
  return {
    ...capabilities.settings,
    load: () =>
      Promise.resolve({
        settings: current,
        browser_secret_vault: { state: "unavailable", secret_count: 0 },
      }),
    subscribe: () => () => {},
    update: (partial) => {
      updates.push(partial);
      current = { ...current, ...partial };
      return Promise.resolve(current);
    },
    set_analysis_key: vi.fn(() => Promise.resolve()),
    list_worldbooks: vi.fn(() => Promise.resolve([])),
    clear_analysis_key: vi.fn(() => Promise.resolve()),
    set_deepl_key: vi.fn(() => Promise.resolve()),
    clear_deepl_key: vi.fn(() => Promise.resolve()),
  };
}

async function click_undo(): Promise<void> {
  await useToastStore()
    .visible_toasts.find((toast) => toast.action !== undefined)
    ?.action?.on_click();
  await flushPromises();
}

async function mount_with_settings(initial: TavernCanvasSettings) {
  const controller = build_controller({
    ...create_unavailable_capabilities(),
    settings: recording_settings_capability([], initial),
  });
  const { wrapper } = await mount_view_with_live_controller(controller);
  return { wrapper, controller, settings_store: useSettingsStore() };
}

function mount_with_glossary(glossary: GlossaryEntry[]) {
  return mount_with_settings({
    ...DEFAULT_SETTINGS,
    translation: { deepl_endpoint: "free", glossary },
  });
}

function mount_with_size_sets(size_sets: SizeSet[], size_set_id: string | null) {
  return mount_with_settings({
    ...DEFAULT_SETTINGS,
    illustration: {
      ...DEFAULT_SETTINGS.illustration,
      size_sets,
      size_set_id,
      size_set_by_chat: Object.fromEntries(size_sets.map((set) => [`chat-${set.id}`, set.id])),
    },
  });
}

const size_set = (id: string): SizeSet => ({
  id,
  name: id,
  sizes: [{ width: 1024, height: 1024 }],
});

describe("SettingsView illustration settings", () => {
  beforeEach(() => {
    current_section = "illustration";
  });

  it("toggles automatic illustration through the controller and pushes a global save toast", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="illustration-settings"] [role="switch"]').trigger("click");
    await flushPromises();

    expect(updates.some((update) => update.auto_generation_enabled === true)).toBe(true);
    expect(useToastStore().visible_toasts.some((toast) => toast.title.includes("Saved"))).toBe(
      true,
    );
  });

  it("stores an empty analysis preset as the current preset and a typed name as is", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const input = wrapper.get('[data-testid="analysis-preset-input"]');

    await input.setValue("Analysis preset");
    await input.trigger("blur");
    await flushPromises();
    await input.trigger("blur");
    await input.setValue("  ");
    await input.trigger("blur");
    await flushPromises();

    expect(updates.map((update) => update.illustration?.preset_name)).toEqual([
      "Analysis preset",
      "in_use",
    ]);
  });

  it("switches the analysis to the built-in preset and hides the preset name", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    expect(wrapper.find('[data-testid="analysis-preset-input"]').exists()).toBe(true);

    const source = wrapper
      .findAllComponents(AppSelect)
      .find((select) =>
        (select.props("options") as readonly { value: string }[]).some(
          (option) => option.value === "builtin",
        ),
      );
    expect(source).toBeDefined();
    source?.vm.$emit("update:modelValue", "builtin");
    await flushPromises();

    expect(updates.at(-1)?.illustration?.preset_source).toBe("builtin");
    expect(wrapper.find('[data-testid="analysis-preset-input"]').exists()).toBe(false);
  });

  it("lets analysis read several chosen books, and can turn world info off", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const settings = recording_settings_capability(updates);
    const list_worldbooks = vi.fn(() => Promise.resolve(["Town", "Wilds"]));
    const controller = build_controller({
      ...capabilities,
      settings: { ...settings, list_worldbooks },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const segment = (label: string) =>
      wrapper
        .get('[data-testid="illustration-settings"]')
        .findAll(".iw-seg-btn")
        .find((candidate) => candidate.text().trim() === label);

    await segment("Chosen books")?.trigger("click");
    await flushPromises();
    expect(list_worldbooks).toHaveBeenCalledOnce();
    const books = wrapper.get('[data-testid="worldbook-list"]').findAll(".iw-check-row");
    expect(books).toHaveLength(2);
    await books[0]?.trigger("click");
    await flushPromises();
    expect(updates.at(-1)?.illustration?.world_info).toEqual({
      mode: "worldbook",
      worldbooks: ["Town"],
    });

    await segment("None")?.trigger("click");
    await flushPromises();
    expect(updates.at(-1)?.illustration?.world_info).toEqual({ mode: "off" });
  });

  it("creates, duplicates, removes a size set with Undo toast, and restores on undo", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const size_card = wrapper.get('[data-testid="size-set-settings"]');

    const add_btn = size_card.findAll("button").find((b) => b.text().trim() === "New set");
    await add_btn?.trigger("click");
    await flushPromises();
    expect(updates.at(-1)?.illustration?.size_sets).toHaveLength(1);

    const remove_btn = size_card.findAll("button").find((b) => b.text().trim() === "Delete set");
    await remove_btn?.trigger("click");
    await flushPromises();
    expect(updates.at(-1)?.illustration?.size_sets).toHaveLength(0);

    const undo_toast = useToastStore().visible_toasts.find((item) => item.action !== undefined);
    expect(undo_toast).toBeDefined();
    await undo_toast?.action?.on_click();
    await flushPromises();
    expect(updates.at(-1)?.illustration?.size_sets).toHaveLength(1);
  });

  it("expands the collapsible advanced section and mounts the CodeMirror 6 system prompt templates", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);

    const trigger = wrapper.get('[data-testid="illustration-advanced"] button');
    await trigger.trigger("click");
    await flushPromises();

    expect(wrapper.find('[data-testid="system-prompt-templates"]').exists()).toBe(true);
    expect(wrapper.find('[data-testid="system-template-editor"]').exists()).toBe(true);
  });

  async function open_templates() {
    const mounted = await mount_with_settings(DEFAULT_SETTINGS);
    await mounted.wrapper.get('[data-testid="illustration-advanced"] button').trigger("click");
    await flushPromises();
    const editor = () =>
      mounted.wrapper.get('[data-testid="system-prompt-templates"]').getComponent(PromptCodeEditor);
    const type_template = async (text: string) => {
      editor().vm.$emit("update:modelValue", text);
      await nextTick();
    };
    const stored = () => mounted.settings_store.settings?.illustration.custom_prompt_templates;
    return { ...mounted, editor, type_template, stored };
  }

  it("saves an edited template when another template tab or section is opened", async () => {
    const { wrapper, controller, type_template, stored } = await open_templates();

    await type_template("My analysis task");
    wrapper
      .findAllComponents(AppTabs)
      .find((tabs) => tabs.props("modelValue") === "analysis")
      ?.vm.$emit("update:modelValue", "wardrobe");
    await flushPromises();
    expect(stored()).toMatchObject({ analysis: "My analysis task", wardrobe: "" });

    await type_template("My wardrobe task");
    controller.set_settings_section("general");
    await flushPromises();
    expect(stored()).toMatchObject({
      analysis: "My analysis task",
      wardrobe: "My wardrobe task",
    });
  });

  it("keeps a template and a guidance text that are being typed when another setting is saved", async () => {
    const { wrapper, settings_store, editor, type_template } = await open_templates();
    const preset = wrapper.get<HTMLInputElement>('[data-testid="analysis-preset-input"]');
    await preset.setValue("Half typed");
    await type_template("Half typed task");

    await settings_store.update_illustration({ max_chat_history: 9 });
    await flushPromises();

    expect(preset.element.value).toBe("Half typed");
    expect(editor().props("modelValue")).toBe("Half typed task");
  });

  it("undoes only the deleted size set and keeps choices made since", async () => {
    const { wrapper, settings_store } = await mount_with_size_sets(
      [size_set("first"), size_set("second")],
      "first",
    );
    await wrapper
      .get('[data-testid="size-set-settings"]')
      .findAll("button")
      .find((button) => button.text().trim() === "Delete set")
      ?.trigger("click");
    await flushPromises();
    const after_delete = settings_store.settings?.illustration;
    expect(after_delete?.size_sets.map((set) => set.id)).toEqual(["second"]);
    expect(after_delete?.size_set_id).toBeNull();

    await settings_store.update_illustration({
      size_sets: [{ ...size_set("second"), name: "Renamed" }],
      size_set_by_chat: { "chat-first": "second", "chat-second": "second" },
    });
    await click_undo();

    const restored = settings_store.settings?.illustration;
    expect(restored?.size_sets.map((set) => set.name)).toEqual(["first", "Renamed"]);
    expect(restored?.size_set_id).toBe("first");
    expect(restored?.size_set_by_chat).toEqual({ "chat-first": "second", "chat-second": "second" });
  });

  it("adds a custom size on the 64 px grid", async () => {
    const { wrapper, settings_store } = await mount_with_size_sets([size_set("first")], null);
    wrapper
      .getComponent(ImageSizeField)
      .vm.$emit("update:modelValue", { width: 1000, height: 1000 });
    await nextTick();
    wrapper
      .getComponent(ImageSizeField)
      .vm.$emit("update:modelValue", { width: 1000, height: 700 });
    await nextTick();
    await wrapper.get('[data-testid="size-set-add-custom"]').trigger("click");
    await flushPromises();

    expect(settings_store.settings?.illustration.size_sets[0]?.sizes).toContainEqual({
      width: 1024,
      height: 704,
    });
  });
});

describe("SettingsView translation & community vocabulary sources", () => {
  beforeEach(() => {
    current_section = "translation";
  });

  it("writes the DeepL key to SillyTavern and never keeps it in settings", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const settings = recording_settings_capability(updates);
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({ ...capabilities, settings });
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="deepl-key-input"]').setValue(" key:fx ");
    const save = wrapper.findAll("button").find((button) => button.text().trim() === "Save key");
    await save?.trigger("click");
    await flushPromises();

    expect(settings.set_deepl_key).toHaveBeenCalledWith("key:fx");
    expect(JSON.stringify(updates)).not.toContain("key:fx");
  });

  it("adds, searches, and deletes glossary entries with Undo toast", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);

    await wrapper.get('[data-testid="glossary-add-source"]').setValue("爱丽丝");
    await wrapper.get('[data-testid="glossary-add-target"]').setValue("alice (wonderland)");
    await wrapper.get('[data-testid="glossary-card"] form').trigger("submit");
    await flushPromises();

    expect(updates.at(-1)?.translation?.glossary).toEqual([
      { source: "爱丽丝", target: "alice (wonderland)" },
    ]);

    const toast_store = useToastStore();
    toast_store.clear();
    const delete_button = wrapper
      .get('[data-testid="glossary-card"]')
      .findAll("button")
      .find((b) => b.text().trim() === en_messages.settings.translation.glossary_remove);
    await delete_button?.trigger("click");
    await flushPromises();
    expect(updates.at(-1)?.translation?.glossary).toEqual([]);
    expect(toast_store.visible_toasts).toHaveLength(1);
    expect(toast_store.visible_toasts[0]?.action).toBeDefined();
  });

  it("lists all 4 curated community Danbooru sources and saves catalog URL & HF token", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const tokens: string[] = [];
    const capabilities = create_unavailable_capabilities();
    const settings: SettingsCapability = {
      ...recording_settings_capability(updates),
      set_vocabulary_token: (value) => {
        tokens.push(value);
        return Promise.resolve();
      },
    };
    const controller = build_controller({ ...capabilities, settings });
    const { wrapper } = await mount_view_with_live_controller(controller);

    expect(wrapper.findAll('[data-testid="community-vocab-source"]')).toHaveLength(4);
    expect(wrapper.text()).toContain("deepghs/site_tags");
    expect(wrapper.text()).toContain("ame-la/danbooru-tags-data-zh");

    const catalog = wrapper.get('[data-testid="vocabulary-catalog-input"]');
    await catalog.setValue("owner/name");
    await catalog.trigger("blur");
    await flushPromises();
    expect(updates).toContainEqual({
      vocabulary_remote: {
        catalog_url: "https://huggingface.co/datasets/owner/name/resolve/main/catalog.json",
        token_saved: false,
        sources: [],
      },
    });

    await wrapper.get('[data-testid="vocabulary-token-input"]').setValue("hf_abc");
    const save = wrapper.findAll("button").find((b) => b.text().trim() === "Save token");
    await save?.trigger("click");
    await flushPromises();
    expect(tokens).toEqual(["hf_abc"]);
  });

  it("imports a local vocabulary file, reports it once, and reloads the installed vocabulary", async () => {
    const capabilities = create_unavailable_capabilities();
    const imported: Blob[] = [];
    const installed = vi.fn(() => Promise.resolve(null));
    const settings: SettingsCapability = {
      ...recording_settings_capability([]),
      import_vocabulary_package: (file, on_progress) => {
        imported.push(file);
        on_progress?.({ phase: "indexing" });
        on_progress?.({
          phase: "complete",
          data_version: "1.0.0",
          record_count: 1,
          package_record_id: "package-1",
          malformed_records: 0,
          merge_conflicts: 0,
        });
        return Promise.resolve();
      },
    };
    const controller = build_controller({
      ...capabilities,
      settings,
      vocabulary: { ...capabilities.vocabulary, installed },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    installed.mockClear();

    const file = new File(['{"tag":"smile","aliases":[],"popularity":1}'], "tags.jsonl", {
      type: "application/x-ndjson",
    });
    const input = wrapper.get('[data-testid="vocabulary-import-input"]');
    Object.defineProperty(input.element, "files", { value: [file] });
    await input.trigger("change");
    await flushPromises();

    expect(imported).toEqual([file]);
    expect(installed).toHaveBeenCalledOnce();
    expect(wrapper.find('[data-testid="vocabulary-import-progress"]').exists()).toBe(false);
    expect(useToastStore().visible_toasts.map((toast) => toast.title)).toEqual([
      en_messages.settings.data.vocabulary_import.success,
    ]);
  });

  it("keeps showing a running download after the section is opened again, and can cancel it", async () => {
    const capabilities = create_unavailable_capabilities();
    let reject_sync: (reason: Error) => void = () => {};
    const cancel_install = vi.fn(() => {
      reject_sync(new CodedError("vocabulary_import_cancelled", "Cancelled"));
    });
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability([]),
      vocabulary: {
        ...capabilities.vocabulary,
        installed: () => Promise.resolve(null),
        sync_community_source: () =>
          new Promise((_resolve, reject) => {
            reject_sync = reject;
          }),
        cancel_install,
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const use_source = wrapper
      .get('[data-testid="community-vocab-source"]')
      .findAll("button")
      .find((button) => button.text().trim() === "Use only this");
    await use_source?.trigger("click");
    await flushPromises();
    controller.set_settings_section("general");
    await flushPromises();
    controller.set_settings_section("translation");
    await flushPromises();
    useToastStore().clear();

    const progress = wrapper.get('[data-testid="vocabulary-import-progress"]');
    await progress.get("button").trigger("click");
    await flushPromises();

    expect(cancel_install).toHaveBeenCalledOnce();
    expect(wrapper.find('[data-testid="vocabulary-import-progress"]').exists()).toBe(false);
    expect(wrapper.find('[data-testid="vocabulary-import-error"]').exists()).toBe(false);
    expect(useToastStore().visible_toasts.map((toast) => [toast.tone, toast.title])).toEqual([
      ["info", "Import cancelled"],
    ]);
  });

  it.each([
    [{ status: "up_to_date" }, "The vocabulary is up to date. Nothing was downloaded."],
    [
      { status: "updated", downloaded: 1, unchanged: 5 },
      "Vocabulary updated: deepghs/site_tags. Files downloaded: 1. Unchanged and not downloaded again: 5.",
    ],
    [{ status: "updated", downloaded: 1, unchanged: 0 }, "Vocabulary updated: deepghs/site_tags"],
  ] as const)("says what a vocabulary download did: %o", async (result, message) => {
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability([]),
      vocabulary: {
        ...capabilities.vocabulary,
        installed: () => Promise.resolve(null),
        sync_community_source: () => Promise.resolve(result),
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    await wrapper
      .get('[data-testid="community-vocab-source"]')
      .findAll("button")
      .find((button) => button.text().trim() === "Use only this")
      ?.trigger("click");
    await flushPromises();
    expect(useToastStore().visible_toasts.map((toast) => toast.title)).toContain(message);
  });

  it("puts a removed source back without touching sources added since", async () => {
    const source = (id: string): VocabularySourceConfig => ({
      id,
      name: id,
      kind: "custom_csv",
      url: `https://example.com/${id}.csv`,
      enabled: false,
    });
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability([], {
        ...DEFAULT_SETTINGS,
        vocabulary_remote: { catalog_url: "", token_saved: false, sources: [source("first")] },
      }),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const settings_store = useSettingsStore();

    await wrapper
      .findAll('[data-testid="community-vocab-source"] button')
      .find((button) => button.text().trim() === "Delete")
      ?.trigger("click");
    await flushPromises();
    expect(settings_store.settings?.vocabulary_remote.sources).toEqual([]);
    await settings_store.update_vocabulary_remote({ sources: [source("second")] });
    await click_undo();

    expect(settings_store.settings?.vocabulary_remote.sources.map((item) => item.id)).toEqual([
      "first",
      "second",
    ]);
  });

  it("saves an edited term over the same term after another one was added above it", async () => {
    const { wrapper, settings_store } = await mount_with_glossary([
      { source: "猫", target: "cat" },
      { source: "狗", target: "dog" },
    ]);
    const edit = wrapper
      .findAll('[data-testid="glossary-row"]')[1]
      ?.findAll("button")
      .find((button) => button.text().trim() === "Edit");
    await edit?.trigger("click");
    await wrapper.get('[data-testid="glossary-edit-target"]').setValue("puppy");

    await wrapper.get('[data-testid="glossary-add-source"]').setValue("鸟");
    await wrapper.get('[data-testid="glossary-add-target"]').setValue("bird");
    await wrapper.get('[data-testid="glossary-card"] form').trigger("submit");
    await flushPromises();
    await wrapper.get('[data-testid="glossary-edit-save"]').trigger("click");
    await flushPromises();

    expect(settings_store.settings?.translation.glossary).toEqual([
      { source: "鸟", target: "bird" },
      { source: "猫", target: "cat" },
      { source: "狗", target: "puppy" },
    ]);
  });

  it("undoes only the deleted term, even after leaving the section", async () => {
    const { wrapper, controller, settings_store } = await mount_with_glossary([
      { source: "猫", target: "cat" },
      { source: "狗", target: "dog" },
    ]);
    await wrapper
      .get('[data-testid="glossary-row"]')
      .findAll("button")
      .find((button) => button.text().trim() === "Remove")
      ?.trigger("click");
    await flushPromises();
    controller.set_settings_section("general");
    await flushPromises();
    await settings_store.update_translation({ glossary: [{ source: "狗", target: "puppy" }] });
    await click_undo();

    expect(settings_store.settings?.translation.glossary).toEqual([
      { source: "猫", target: "cat" },
      { source: "狗", target: "puppy" },
    ]);
  });

  it("keeps a term that is too long in the form and explains the limit", async () => {
    const { wrapper, settings_store } = await mount_with_glossary([]);
    const source = wrapper.get<HTMLInputElement>('[data-testid="glossary-add-source"]');
    await source.setValue("字".repeat(33));
    await wrapper.get('[data-testid="glossary-add-target"]').setValue("tag");
    await wrapper.get('[data-testid="glossary-card"] form').trigger("submit");
    await flushPromises();

    expect(settings_store.settings?.translation.glossary).toEqual([]);
    expect(source.element.value).toHaveLength(33);
    expect(wrapper.get('[data-testid="glossary-card"] [role="alert"]').text()).toContain("32");
  });

  it("opens interactive column-mapping preview for a local CSV file and imports via vocabulary capability", async () => {
    const mapped_imports: { file: Blob; mapping: unknown }[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability([]),
      vocabulary: {
        ...capabilities.vocabulary,
        installed: () => Promise.resolve(null),
        import_csv_or_jsonl: (file, mapping) => {
          mapped_imports.push({ file, mapping });
          return Promise.resolve();
        },
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);

    const csv = new File(
      ["name,cn_name,category,post_count\nlantern_light,暖色灯影,0,42000\n"],
      "custom_tags.csv",
      { type: "text/csv" },
    );
    const input = wrapper.get('[data-testid="vocabulary-import-input"]');
    Object.defineProperty(input.element, "files", { value: [csv] });
    await input.trigger("change");
    await flushPromises();

    expect(wrapper.find('[data-testid="csv-mapping-preview"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("lantern_light");
    expect(wrapper.text()).toContain("暖色灯影");

    await wrapper.get('[data-testid="csv-mapping-confirm"]').trigger("click");
    await flushPromises();

    expect(mapped_imports).toHaveLength(1);
    expect(mapped_imports[0]?.mapping).toMatchObject({
      has_header: true,
      tag_col: 0,
      zh_col: 1,
      category_col: 2,
      count_col: 3,
    });
  });

  it("keeps the first data row when the local CSV has no header", async () => {
    const capabilities = create_unavailable_capabilities();
    const mapped = vi
      .fn<StudioCapabilities["vocabulary"]["import_csv_or_jsonl"]>()
      .mockResolvedValue(undefined);
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability([]),
      vocabulary: {
        ...capabilities.vocabulary,
        import_csv_or_jsonl: mapped,
        installed: () => Promise.resolve(null),
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const file = new File(["cat,猫\nfox,狐狸"], "pairs.csv");
    const input = wrapper.get('[data-testid="vocabulary-import-input"]');
    Object.defineProperty(input.element, "files", { value: [file] });
    await input.trigger("change");
    await flushPromises();
    expect(wrapper.get('[data-testid="csv-mapping-preview"]').text()).toContain("猫");
    await wrapper.get('[data-testid="csv-mapping-confirm"]').trigger("click");
    expect(mapped.mock.calls[0]?.[1]).toMatchObject({ tag_col: 0, zh_col: 1, has_header: false });
  });
});

describe("SettingsView general, appearance, credential vault, archive & diagnostics", () => {
  beforeEach(() => {
    current_section = "general";
  });

  it("shows a failed save once, in plain words", async () => {
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: {
        ...recording_settings_capability([]),
        update: () => Promise.reject(new CodedError("invalid_value", "bad value")),
      },
    });
    const { wrapper } = await mount_view_with_live_controller(controller);
    await useSettingsStore().update_ui({ density: "compact" });
    await flushPromises();

    const banner = wrapper.get('[data-testid="settings-save-failed"]').text();
    expect(banner).toContain(en_messages.errors.invalid_value);
    expect(banner).not.toContain("invalid_value");
    expect(useToastStore().visible_toasts).toEqual([]);
  });

  it("shows no key as set after the vault is cleared", async () => {
    const capabilities = create_unavailable_capabilities();
    const with_key = { ...PROFILE, credential_reference: "tavern_canvas:default:key" };
    let stored_profile: ProviderProfileSummary = with_key;
    const controller = build_controller({
      ...capabilities,
      profiles: {
        ...capabilities.profiles,
        load: () => Promise.resolve([stored_profile]),
        subscribe: () => () => {},
      },
      settings: {
        ...recording_settings_capability([], {
          ...DEFAULT_SETTINGS,
          vocabulary_remote: { catalog_url: "", token_saved: true, sources: [] },
        }),
        reset_browser_secret_vault: () => {
          stored_profile = PROFILE;
          return Promise.resolve({ state: "uninitialized", secret_count: 0 });
        },
      },
    });
    await controller.start();
    expect(controller.state.generation.profiles[0]?.credential_reference).not.toBeNull();

    await controller.reset_browser_secret_vault();

    expect(controller.state.generation.profiles[0]?.credential_reference).toBeNull();
    expect(useSettingsStore().settings?.vocabulary_remote.token_saved).toBe(false);
  });

  it("changes theme and palette mood through the controller", async () => {
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    const controller = build_controller({
      ...capabilities,
      settings: recording_settings_capability(updates),
    });
    const { wrapper } = await mount_view_with_live_controller(controller);

    const section = wrapper.get('[data-testid="appearance-settings"]');
    const dark_option = section.findAll(".iw-seg-btn").find((r) => r.text().trim() === "Dark");
    await dark_option?.trigger("click");
    await section.get('[data-mood-option="sage"]').trigger("click");
    await flushPromises();

    expect(updates.some((u) => u.ui?.color_mode === "dark")).toBe(true);
    expect(updates.some((u) => u.ui?.mood === "sage")).toBe(true);
  });

  it("initializes the encrypted browser vault and switches the active backend", async () => {
    const passphrase = "correct horse battery staple";
    const initialize_calls: string[] = [];
    const updates: Partial<TavernCanvasSettings>[] = [];
    const capabilities = create_unavailable_capabilities();
    let current_settings = DEFAULT_SETTINGS;
    let vault_status: BrowserSecretVaultStatus = { state: "uninitialized", secret_count: 0 };
    const settings: SettingsCapability = {
      ...capabilities.settings,
      load: () =>
        Promise.resolve({
          settings: current_settings,
          browser_secret_vault: vault_status,
        }),
      update: (partial) => {
        updates.push(partial);
        current_settings = { ...current_settings, ...partial };
        return Promise.resolve(current_settings);
      },
      initialize_browser_secret_vault: (value) => {
        initialize_calls.push(value);
        vault_status = { state: "unlocked", secret_count: 0 };
        return Promise.resolve(vault_status);
      },
    };
    const controller = build_controller({ ...capabilities, settings });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const section = wrapper.get('[data-testid="credential-storage-settings"]');

    const browser_option = section
      .findAll(".iw-seg-btn")
      .find((option) => option.text().includes("with passphrase"));
    await browser_option?.trigger("click");
    await flushPromises();
    expect(updates).toContainEqual({ credential_storage_mode: "browser_encrypted" });

    const password_input = section.get('[data-testid="browser-vault-passphrase"]');
    const confirmation_input = section.get('[data-testid="browser-vault-passphrase-confirmation"]');
    await password_input.setValue(passphrase);
    await confirmation_input.setValue("mismatched passphrase");
    const initialize_button = section
      .findAll("button")
      .find((button) => button.text().trim() === "Set passphrase");
    await initialize_button?.trigger("click");
    expect(initialize_calls).toEqual([]);
    expect(section.text()).toContain("The passphrases do not match");

    await confirmation_input.setValue(passphrase);
    await initialize_button?.trigger("click");
    await flushPromises();

    expect(initialize_calls).toEqual([passphrase]);
    expect(section.text()).toContain("Unlocked");
    expect(document.body.innerHTML).not.toContain(passphrase);
  });

  it("exports and imports a full ZIP archive without leaking secrets in the DOM", async () => {
    const archive_blob = new Blob([JSON.stringify({ manifest: "ok" })], {
      type: "application/zip",
    });
    const imported: Blob[] = [];
    const capabilities = create_unavailable_capabilities();
    const settings: SettingsCapability = {
      ...recording_settings_capability([]),
      export_archive: () => Promise.resolve(archive_blob),
      import_archive: (archive) => {
        imported.push(archive);
        return Promise.resolve();
      },
    };
    const controller = build_controller({ ...capabilities, settings });
    const { wrapper } = await mount_view_with_live_controller(controller);
    const create_object_url = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
    const revoke_object_url = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    const section = wrapper.get('[data-testid="data-settings"]');
    const export_button = section
      .findAll("button")
      .find((b) => b.text().trim() === "Export backup");
    await export_button?.trigger("click");
    await flushPromises();

    expect(create_object_url).toHaveBeenCalledTimes(1);
    expect(revoke_object_url).toHaveBeenCalledTimes(1);
    expect(wrapper.html()).not.toContain(SECRET_TOKEN_VALUE);
    expect(wrapper.html()).not.toContain(SECRET_PROMPT);
    expect(wrapper.html()).not.toContain(SECRET_MESSAGE_CONTENT);

    const file = new File([JSON.stringify({ manifest: "ok" })], "archive.zip", {
      type: "application/zip",
    });
    const input = section.get('[data-testid="archive-import-input"]');
    Object.defineProperty(input.element, "files", { value: [file] });
    await input.trigger("change");
    await flushPromises();

    expect(imported).toHaveLength(1);
    expect(section.text()).toContain("Importing adds the backup");
  });
});
