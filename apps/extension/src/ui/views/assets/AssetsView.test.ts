import type { Uuid, VocabularyCatalogEntry } from "@tavern-canvas/contracts";
import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../../i18n/locales/en.js";
import { zh_cn_messages } from "../../../i18n/locales/zh_cn.js";
import {
  ACTIVE_CHAT_ID_KEY,
  PORTAL_TARGET_KEY,
  REFERENCE_IMAGE_KEY,
  type ReferenceImagePort,
} from "../../contracts/portal_keys.js";
import type {
  AssetCategory,
  AssetRecordSummary,
  CustomVocabularyTagDraft,
  PromptPresetSummary,
} from "../../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE, type StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import { use_studio_controller } from "../../controllers/use_studio_controller.js";
import { useToastStore } from "../../stores/index.js";
import AssetsView from "./AssetsView.vue";

vi.mock("./reference_image.js", () => ({
  read_reference_image: () => Promise.resolve("data:image/png;base64,AAAA"),
  card_thumbnail: () => Promise.resolve("data:image/webp;base64,THUMB"),
}));

function build_state(
  overrides: Partial<StudioState["assets"]> = {},
  extra: Partial<StudioState> = {},
): StudioState {
  return {
    route: "library",
    settings_section: "illustration",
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
      ...overrides,
    },
    gallery: { records: [], selected_record_id: null },
    diagnostics: {
      snapshot: null,
      timeline: [],
      support_bundle_command: IDLE_COMMAND_STATE,
    },
    settings: {
      settings: null,
      browser_secret_vault: { state: "unavailable", secret_count: 0 },
      update_command: IDLE_COMMAND_STATE,
    },
    inspector: { collapsed: false, width: 320, selected_record: null },
    tasks: [],
    pending_deletions: [],
    deletion_failure: null,
    ...extra,
  };
}

function build_controller(state: StudioState): StudioController & { state: StudioState } {
  return {
    state,
    on_change: vi.fn(() => () => {}),
    start: vi.fn(() => Promise.resolve()),
    stop: vi.fn(() => Promise.resolve()),
    set_route: vi.fn(),
    set_settings_section: vi.fn(),
    reveal_gallery_source: vi.fn(),
    set_inspector_width: vi.fn(),
    set_inspector_collapsed: vi.fn(),
    select_inspector_record: vi.fn(),
    save_prompt_preset: vi.fn(() => Promise.resolve()),
    duplicate_prompt_preset: vi.fn((id) =>
      Promise.resolve({
        id: "99999999-9999-4999-8999-999999999999" as Uuid,
        display_name: `Copy of ${id}`,
        group: null,
        updated_at: "2026-01-01T00:00:00.000Z",
      }),
    ),
    install_vocabulary_package: vi.fn(() => Promise.resolve()),
    load_vocabulary_catalog: vi.fn(() => Promise.resolve()),
    update_settings: vi.fn(() => Promise.resolve()),
    export_support_bundle: vi.fn(() => Promise.resolve()),
    set_active_asset_category: vi.fn(),
    save_asset: vi.fn(() => Promise.resolve()),
    duplicate_asset: vi.fn((category, _id, display_name) =>
      Promise.resolve({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" as Uuid,
        category,
        record_key: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        display_name: display_name ?? "Copy",
        updated_at: "2026-01-01T00:00:00.000Z",
        payload: {},
      }),
    ),
    remove_asset: vi.fn(() => Promise.resolve()),
    bulk_remove_assets: vi.fn(() => Promise.resolve()),
    reorder_assets: vi.fn(() => Promise.resolve()),
    search_vocabulary: vi.fn(() => Promise.resolve({ results: [], next_cursor: null })),
    load_more_vocabulary: vi.fn(() => Promise.resolve({ results: [], next_cursor: null })),
    load_installed_vocabulary: vi.fn(() => Promise.resolve(null)),
    select_gallery_record: vi.fn(),
    read_gallery_bytes: vi.fn(() => Promise.resolve(new Uint8Array())),
    read_gallery_thumbnail: vi.fn(() => Promise.resolve(new Uint8Array())),
    pin_gallery_record: vi.fn(() => Promise.resolve()),
    detach_gallery_record: vi.fn(() => Promise.resolve()),
    delete_gallery_record: vi.fn(() => Promise.resolve()),
    bulk_delete_gallery_records: vi.fn(() => Promise.resolve()),
    dismiss_failed_tasks: vi.fn(() => Promise.resolve()),
    defer_deletion: vi.fn(),
    undo_deletion: vi.fn(),
    dismiss_deletion_failure: vi.fn(),
    update_prompt_draft: vi.fn(),
    select_prompt_preset: vi.fn(() => Promise.resolve()),
    start_new_prompt_preset: vi.fn(),
    bulk_remove_prompt_presets: vi.fn(() => Promise.resolve()),
    test_prompt_regex: vi.fn(() => Promise.resolve("")),
    set_active_provider_profile: vi.fn(() => Promise.resolve()),
    save_provider_profile: vi.fn(
      () => Promise.resolve({}) as ReturnType<StudioController["save_provider_profile"]>,
    ),
    duplicate_provider_profile: vi.fn(
      () => Promise.resolve({}) as ReturnType<StudioController["duplicate_provider_profile"]>,
    ),
    remove_provider_profile: vi.fn(() => Promise.resolve()),
    list_provider_models: vi.fn(() => Promise.resolve({ models: [] })),
    inspect_comfyui: vi.fn(() =>
      Promise.resolve({
        version: "1.0.0",
        options: { sampler_name: [], scheduler: [], model: [], text_encoder: [], vae: [] },
        lora_names: [],
        missing_node_types: [],
        missing_values: [],
      }),
    ),
    list_comfyui_workflows: vi.fn(() => Promise.resolve([])),
    read_comfyui_workflow: vi.fn(() => Promise.resolve("{}")),
    test_provider_profile_connection: vi.fn(
      () => Promise.resolve({}) as ReturnType<StudioController["test_provider_profile_connection"]>,
    ),
    set_analysis_key: vi.fn(() => Promise.resolve()),
    list_worldbooks: vi.fn(() => Promise.resolve([])),
    clear_analysis_key: vi.fn(() => Promise.resolve()),
    set_deepl_key: vi.fn(() => Promise.resolve()),
    clear_deepl_key: vi.fn(() => Promise.resolve()),
    set_vocabulary_token: vi.fn(() => Promise.resolve()),
    clear_vocabulary_token: vi.fn(() => Promise.resolve()),
    import_vocabulary_package: vi.fn(() => Promise.resolve()),
    cancel_vocabulary_import: vi.fn(),
    export_settings_archive: vi.fn(() => Promise.resolve(new Blob())),
    import_settings_archive: vi.fn(() => Promise.resolve()),
    load_diagnostics_timeline: vi.fn(() => Promise.resolve()),
    set_provider_profile_credential: vi.fn(() => Promise.reject(new Error("unavailable"))),
    clear_provider_profile_credential: vi.fn(() => Promise.reject(new Error("unavailable"))),
    save_novelai_defaults: vi.fn(),
    save_sd_webui_defaults: vi.fn(),
    save_openai_defaults: vi.fn(),
    save_google_defaults: vi.fn(),
    save_prompt_tags: vi.fn(),
    load_novelai_account: vi.fn(),
    load_novelai_models: vi.fn(),
    initialize_browser_secret_vault: vi.fn(() => Promise.resolve()),
    unlock_browser_secret_vault: vi.fn(() => Promise.resolve()),
    lock_browser_secret_vault: vi.fn(() => Promise.resolve()),
    reset_browser_secret_vault: vi.fn(() => Promise.resolve()),
  };
}

function make_record(
  category: AssetCategory,
  id: string,
  display_name: string,
  payload: Record<string, unknown> = {},
): AssetRecordSummary {
  return {
    id: id as Uuid,
    category,
    record_key: id,
    display_name,
    updated_at: "2026-01-01T00:00:00.000Z",
    payload,
  };
}

function make_catalog_entry(
  overrides: Partial<VocabularyCatalogEntry> = {},
): VocabularyCatalogEntry {
  return {
    package_id: "tavern-canvas-extra",
    display_name: { en: "Extra pack", "zh-CN": "扩展包" },
    description: { en: "More tags", "zh-CN": "更多标签" },
    data_version: "1.0.0",
    record_count: 500,
    compressed_bytes: 1000,
    manifest_sha256: "a".repeat(64),
    languages: ["en"],
    min_extension_version: "3.0.0",
    base_url: "https://example.com/catalog/extra",
    updated_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

interface MountOptions {
  readonly state?: StudioState;
  readonly reference?: ReferenceImagePort;
  readonly configureController?: (controller: StudioController) => void;
}

function mount_assets_view(options: MountOptions = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const state = options.state ?? build_state();
  const controller = build_controller(state);
  options.configureController?.(controller);
  const i18n = createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    messages: { en: en_messages, "zh-CN": zh_cn_messages },
  });
  const portal_target = document.createElement("div");
  document.body.append(portal_target);

  const wrapper = mount(AssetsView, {
    props: { state, controller },
    global: {
      plugins: [pinia, i18n],
      provide: {
        [REFERENCE_IMAGE_KEY as symbol]: options.reference ?? null,
        [PORTAL_TARGET_KEY as symbol]: portal_target,
      },
    },
    attachTo: document.body,
  });

  return { wrapper, state, controller, pinia };
}

function dom(): DOMWrapper<HTMLElement> {
  return new DOMWrapper(document.body);
}

async function click_tab(label: string): Promise<void> {
  const tab = dom()
    .findAll('.iw-subtabs [role="tab"]')
    .find(
      (candidate) =>
        candidate
          .text()
          .replace(/\s*\d+$/u, "")
          .trim() === label,
    );
  if (!tab) {
    throw new Error(`No tab found with label "${label}"`);
  }
  await tab.trigger("click");
  await flushPromises();
}

async function click_button(label: string, within = "body"): Promise<void> {
  const button = dom()
    .findAll(`${within} button`)
    .find((candidate) => candidate.text().trim() === label);
  if (button === undefined) {
    throw new Error(`No button found with label "${label}"`);
  }
  await button.trigger("click");
  await flushPromises();
}

async function select_rail_item(title: string): Promise<void> {
  const item = dom()
    .findAll(".iw-rail-item")
    .find((candidate) => candidate.text().includes(title));
  await item?.trigger("click");
  await flushPromises();
}

function records_of(
  records: Partial<Record<AssetCategory, readonly AssetRecordSummary[]>>,
): Partial<StudioState["assets"]> {
  return { records: { ...build_state().assets.records, ...records } };
}

async function check_rail_item(index: number): Promise<void> {
  const checkboxes = dom().findAll('.iw-rail-item [data-part="root"]');
  await checkboxes[index]?.trigger("click");
  await flushPromises();
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("AssetsView 8 consolidated Library tabs", () => {
  it("renders all 8 consolidated library tabs", () => {
    mount_assets_view();
    const tab_text = dom().find(".iw-subtabs").text();
    expect(tab_text).toContain("Characters");
    expect(tab_text).toContain("Outfits");
    expect(tab_text).toContain("LoRA");
    expect(tab_text).toContain("Vibe transfer");
    expect(tab_text).toContain("Workflow");
    expect(tab_text).toContain("Prompt presets");
    expect(tab_text).toContain("Quality and negative tags");
    expect(tab_text).toContain("Vocabulary");
  });

  it("starts on the active category and notifies controller when switching asset tabs", async () => {
    const { controller } = mount_assets_view();
    expect(dom().text()).toContain("No characters saved yet");

    await click_tab("LoRA");
    expect(controller.set_active_asset_category).toHaveBeenCalledWith("lora");
  });
});

describe("Character panel CRUD, batch promote/delete, reorder, and reference reading", () => {
  it("creates a character with PromptCodeEditor tags and auto-locks edited slots", async () => {
    const { controller } = mount_assets_view();
    await dom().find('button[aria-label="Add character"]').trigger("click");
    await flushPromises();

    await dom().find('input[placeholder="Name"]').setValue("Kaede");
    const all_chips_btn = dom()
      .findAll(".iw-seg-btn")
      .find((btn) => btn.text().trim() === "Show all as tags");
    await all_chips_btn?.trigger("click");
    await flushPromises();

    const hair_input = dom().find('input[aria-label="Hair"]');
    await hair_input.setValue("silver hair, long hair");
    await hair_input.trigger("keydown", { key: "Enter" });
    await flushPromises();

    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();

    expect(controller.save_asset).toHaveBeenCalledWith(
      "character",
      expect.objectContaining({
        category: "character",
        display_name: "Kaede",
        payload: expect.objectContaining({
          hair: "silver hair, long hair",
          origin: "user",
          locked_fields: "hair",
        }),
      }),
    );
  });

  it("blocks saving with an empty name and never calls save_asset", async () => {
    const { controller } = mount_assets_view();
    await dom().find('button[aria-label="Add character"]').trigger("click");
    await flushPromises();

    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();

    expect(controller.save_asset).not.toHaveBeenCalled();
    expect(dom().text()).toContain("This field is required.");
  });

  it("preloads saved character fields and renders crisp 40x40 rail thumbnail", async () => {
    const record = make_record("character", "11111111-1111-4111-8111-111111111111", "Kaede", {
      reference_image: "data:image/png;base64,FULL",
      reference_thumbnail: "data:image/webp;base64,THUMB",
    });
    const state = build_state({
      records: {
        character: [record],
        outfit: [],
        lora: [],
        vibe: [],
        workflow: [],
        prompt_tag: [],
        creation: [],
        opening: [],
      },
    });
    mount_assets_view({ state });
    await flushPromises();

    const name_input = dom().find<HTMLInputElement>('input[placeholder="Name"]');
    expect(name_input.element.value).toBe("Kaede");
    expect(dom().find(".iw-rail-thumb img").attributes("src")).toBe("data:image/webp;base64,THUMB");
  });

  it("batch deletes checked characters in a single bulk_remove_assets call", async () => {
    const records = ["Alpha", "Beta", "Gamma"].map((name, index) =>
      make_record("character", `5656565${String(index)}-5656-4565-8565-565656565656`, name),
    );
    const state = build_state({
      records: {
        character: records,
        outfit: [],
        lora: [],
        vibe: [],
        workflow: [],
        prompt_tag: [],
        creation: [],
        opening: [],
      },
    });
    const { controller } = mount_assets_view({ state });
    await check_rail_item(0);
    await check_rail_item(2);
    expect(dom().text()).toContain("2 selected");

    await dom().find('[data-testid="asset-delete-selected"]').trigger("click");
    await flushPromises();

    expect(controller.bulk_remove_assets).toHaveBeenCalledWith("character", [
      records[0]?.id,
      records[2]?.id,
    ]);
  });

  it("batch promotes chat-scoped characters to global with a consolidated Undo toast", async () => {
    const chat_char = make_record("character", "12121212-1212-4121-8121-121212121212", "Bai Lu", {
      chat_id: "chat-1",
    });
    const state = build_state({
      records: {
        character: [chat_char],
        outfit: [],
        lora: [],
        vibe: [],
        workflow: [],
        prompt_tag: [],
        creation: [],
        opening: [],
      },
    });
    const { controller, pinia } = mount_assets_view({ state });
    // Turn on Show entries from all chats so the chat-1 entry is listed
    await dom().find('.iw-rail [data-part="root"][data-scope="switch"]').trigger("click");
    await flushPromises();

    await check_rail_item(0);
    await dom().find('[data-testid="asset-promote-selected"]').trigger("click");
    await flushPromises();

    expect(controller.save_asset).toHaveBeenCalledWith(
      "character",
      expect.objectContaining({
        id: chat_char.id,
        payload: expect.objectContaining({ chat_id: "" }),
      }),
    );
    const toast_store = useToastStore(pinia);
    expect(toast_store.toasts.length).toBeGreaterThan(0);
    expect(toast_store.toasts.at(-1)?.action?.label).toBe("Undo");
  });

  it("reorders characters via move down button and filters via search", async () => {
    const first = make_record("character", "44444444-4444-4444-8444-444444444444", "Alpha");
    const second = make_record("character", "55555555-5555-4555-8555-555555555555", "Beta");
    const state = build_state({
      records: {
        character: [first, second],
        outfit: [],
        lora: [],
        vibe: [],
        workflow: [],
        prompt_tag: [],
        creation: [],
        opening: [],
      },
    });
    const { controller } = mount_assets_view({ state });
    const move_down = dom().find('button[aria-label="Move down"]');
    await move_down.trigger("click");
    await flushPromises();
    expect(controller.reorder_assets).toHaveBeenCalledWith("character", [second.id, first.id]);

    const search = dom().find('.iw-rail input[type="search"]');
    await search.setValue("Alpha");
    expect(dom().find(".iw-rail-body").text()).toContain("Alpha");
    expect(dom().find(".iw-rail-body").text()).not.toContain("Beta");
  });

  it("fills empty appearance fields and default outfit from an uploaded reference", async () => {
    const read_character = vi.fn<ReferenceImagePort["read_character"]>(() =>
      Promise.resolve({
        subject: "boy",
        appearance: { hair: ["short hair", "black hair"], eyes: ["red eyes"] },
        outfit: { name: "Black coat", slots: { outerwear: ["black coat"] } },
      }),
    );
    const { controller } = mount_assets_view({
      reference: { generate: vi.fn(), read_outfit: vi.fn(), read_character },
    });
    await dom().find('button[aria-label="Add character"]').trigger("click");
    await flushPromises();

    await dom().find('input[placeholder="Name"]').setValue("Ren");
    const all_chips_btn = dom()
      .findAll(".iw-seg-btn")
      .find((btn) => btn.text().trim() === "Show all as tags");
    await all_chips_btn?.trigger("click");
    await flushPromises();

    const eyes_input = dom().find('input[aria-label="Eyes"]');
    await eyes_input.setValue("golden eyes");
    await eyes_input.trigger("keydown", { key: "Enter" });

    const input = dom().find<HTMLInputElement>('[data-testid="character-reference-input"]');
    const file = new File([new Uint8Array([1])], "ren.png", { type: "image/png" });
    Object.defineProperty(input.element, "files", { value: [file], configurable: true });
    await input.trigger("change");
    await flushPromises();

    const confirm = dom()
      .findAll("button")
      .find((button) => button.text().trim() === "Read and fill in");
    await confirm?.trigger("click");
    await flushPromises();

    expect(read_character).toHaveBeenCalledWith("data:image/png;base64,AAAA");
    expect(controller.save_asset).toHaveBeenCalledWith(
      "outfit",
      expect.objectContaining({
        display_name: "Black coat",
        payload: expect.objectContaining({ outerwear: "black coat", origin: "analysis" }),
      }),
    );
    const outfit_id = vi.mocked(controller.save_asset).mock.calls[0]?.[1].id;

    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();
    expect(controller.save_asset).toHaveBeenLastCalledWith(
      "character",
      expect.objectContaining({
        display_name: "Ren",
        payload: expect.objectContaining({
          subject: "boy",
          hair: "short hair, black hair",
          eyes: "golden eyes",
          default_outfit_id: outfit_id,
        }),
      }),
    );
  });
});

describe("Unsaved edits and results that arrive late", () => {
  const KAEDE = make_record("character", "71717171-7171-4717-8717-717171717171", "Kaede", {
    reference_image: "data:image/png;base64,FULL",
  });
  const REN = make_record("character", "72727272-7272-4727-8727-727272727272", "Ren");

  it("asks before another item, a copy or another tab replaces unsaved edits", async () => {
    const { controller } = mount_assets_view({
      state: build_state(records_of({ character: [KAEDE, REN] })),
    });
    const name = () => dom().get<HTMLInputElement>('input[placeholder="Name"]').element.value;
    await dom().get('input[placeholder="Name"]').setValue("Kaede v2");

    await select_rail_item("Ren");
    expect(name()).toBe("Kaede v2");
    await click_button("Keep editing", ".iw-dialog");
    expect(name()).toBe("Kaede v2");

    await dom().get('[data-testid="asset-duplicate"]').trigger("click");
    await flushPromises();
    expect(controller.duplicate_asset).not.toHaveBeenCalled();
    await click_button("Keep editing", ".iw-dialog");

    await click_tab("LoRA");
    expect(name()).toBe("Kaede v2");
    await click_button("Discard changes", ".iw-dialog");
    expect(dom().text()).toContain("No LoRA yet");
  });

  it("drops what was read from one character's image once another is open", async () => {
    let finish: (value: Awaited<ReturnType<ReferenceImagePort["read_character"]>>) => void = () =>
      undefined;
    const read_character = vi.fn<ReferenceImagePort["read_character"]>(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const { controller } = mount_assets_view({
      state: build_state(records_of({ character: [KAEDE, REN] })),
      reference: { generate: vi.fn(), read_outfit: vi.fn(), read_character },
    });
    await dom().get('[data-testid="character-reference-read"]').trigger("click");
    await select_rail_item("Ren");
    finish({
      subject: "girl",
      appearance: { hair: ["pink hair"] },
      outfit: { name: "Coat", slots: { outerwear: ["coat"] } },
    });
    await flushPromises();

    expect(controller.save_asset).not.toHaveBeenCalled();
    await dom().get('[data-testid="asset-save"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(controller.save_asset).mock.lastCall?.[1]).toMatchObject({
      display_name: "Ren",
      payload: { hair: "" },
    });
  });

  it("saves the vibe settings of a NovelAI entry opened after a Google one", async () => {
    const { controller } = mount_assets_view({
      state: build_state(
        records_of({
          vibe: [
            make_record("vibe", "73737373-7373-4737-8737-737373737373", "Poster", {
              provider: "google",
            }),
            make_record("vibe", "74747474-7474-4747-8747-747474747474", "Lantern", {
              provider: "novelai",
              strength: 0.35,
              information_extracted: 0.8,
            }),
          ],
        }),
      ),
    });
    await click_tab("Vibe transfer");
    await select_rail_item("Lantern");
    await dom().get('[data-testid="asset-save"]').trigger("click");
    await flushPromises();
    expect(vi.mocked(controller.save_asset).mock.lastCall?.[1].payload).toMatchObject({
      strength: 0.35,
      information_extracted: 0.8,
    });
  });
});

describe("Asset panels over the live store", () => {
  it("opens the next item after a deletion and keeps edits while entries change chats", async () => {
    const chat = { chat_id: "chat-1" };
    const list = [
      make_record("character", "81818181-8181-4818-8818-818181818181", "Aoi", chat),
      make_record("character", "82828282-8282-4828-8828-828282828282", "Bai", chat),
      make_record("character", "83838383-8383-4838-8838-838383838383", "Chen", chat),
    ];
    const pinia = createPinia();
    const base = create_unavailable_capabilities();
    const { controller, state } = use_studio_controller({
      pinia,
      capabilities: {
        ...base,
        assets: {
          ...base.assets,
          load: () =>
            Promise.resolve({ ...build_state().assets.records, character: [...list].reverse() }),
          save: (_category, asset) =>
            Promise.resolve({ ...asset, updated_at: "2026-03-01T00:00:00.000Z" }),
        },
      },
    });
    const host = defineComponent(
      () => () => h(AssetsView, { state: state.value, controller: controller }),
    );
    const portal_target = document.createElement("div");
    document.body.append(portal_target);
    mount(host, {
      global: {
        plugins: [
          pinia,
          createI18n({ legacy: false, locale: "en", messages: { en: en_messages } }),
        ],
        provide: {
          [PORTAL_TARGET_KEY as symbol]: portal_target,
          [ACTIVE_CHAT_ID_KEY as symbol]: ref("chat-1"),
        },
      },
      attachTo: document.body,
    });
    await flushPromises();
    const name = () => dom().get<HTMLInputElement>('input[placeholder="Name"]');
    expect(name().element.value).toBe("Chen");

    await select_rail_item("Bai");
    await dom().get('[data-testid="asset-delete-current"]').trigger("click");
    await flushPromises();
    expect(name().element.value).toBe("Aoi");

    await name().setValue("Aoi v2");
    await dom().get('[data-testid="asset-select-all"]').trigger("click");
    await dom().get('[data-testid="asset-promote-selected"]').trigger("click");
    await flushPromises();
    expect(dom().find('[data-testid="import-to-global"]').exists()).toBe(false);
    expect(name().element.value).toBe("Aoi v2");
    await click_button("Discard changes");
    expect(name().element.value).toBe("Aoi");
    expect(dom().find('[data-testid="import-to-global"]').exists()).toBe(false);
  });
});

describe("Outfit panel preview composer and character filter", () => {
  it("generates an outfit preview from editable composition prompt and saves thumbnail", async () => {
    const generate = vi.fn<ReferenceImagePort["generate"]>(() => Promise.resolve(new Blob()));
    const { controller } = mount_assets_view({
      reference: { generate, read_outfit: vi.fn(), read_character: vi.fn() },
    });
    await click_tab("Outfits");
    await dom().find('button[aria-label="Add outfit"]').trigger("click");
    await flushPromises();

    await dom().find('input[placeholder="Name"]').setValue("Sailor uniform");
    await dom().find('[data-testid="outfit-preview-compose"]').trigger("click");
    await flushPromises();

    const prompt_area = dom().find('[data-testid="outfit-preview-prompt"]');
    await prompt_area.setValue("1girl, sailor uniform, custom framing");
    await dom().find('[data-testid="outfit-preview-compose-submit"]').trigger("click");
    await flushPromises();

    expect(generate).toHaveBeenCalledWith({
      positive_prompt: "1girl, sailor uniform, custom framing",
      negative_prompt: "",
    });

    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();
    expect(controller.save_asset).toHaveBeenCalledWith(
      "outfit",
      expect.objectContaining({
        payload: expect.objectContaining({
          preview_image: "data:image/png;base64,AAAA",
          preview_thumbnail: "data:image/webp;base64,THUMB",
        }),
      }),
    );
  });
});

describe("LoRA panel with live server LoRA picker", () => {
  it("fetches server LoRAs, picks one into file_name, and saves with default weight 1", async () => {
    const state = build_state(
      {},
      {
        generation: {
          profiles: [
            {
              id: "10101010-1010-4101-8101-101010101010" as Uuid,
              provider_id: "comfyui",
              display_name: "Local Comfy",
              base_url: "http://127.0.0.1:8188",
              credential_reference: null,
              updated_at: "2026-01-01T00:00:00Z",
              novelai_defaults: null,
              prompt_tags: null,
            },
          ],
          active_profile_id: "10101010-1010-4101-8101-101010101010" as Uuid,
          jobs: [],
        },
      },
    );
    const { controller } = mount_assets_view({
      state,
      configureController: (ctrl) => {
        ctrl.inspect_comfyui = vi.fn(() =>
          Promise.resolve({
            version: "1.0.0",
            options: { sampler_name: [], scheduler: [], model: [], text_encoder: [], vae: [] },
            lora_names: ["characters/kaede_v2.safetensors"],
            missing_node_types: [],
            missing_values: [],
          }),
        );
      },
    });

    await click_tab("LoRA");
    await dom().find('button[aria-label="Add LoRA"]').trigger("click");
    await flushPromises();

    await dom().find('input[placeholder="Name"]').setValue("Kaede LoRA");
    await dom().find('[data-testid="lora-fetch-server"]').trigger("click");
    await flushPromises();

    const server_pick = dom()
      .findAll('[role="listbox"] button')
      .find((btn) => btn.text().includes("characters/kaede_v2.safetensors"));
    await server_pick?.trigger("click");
    await flushPromises();

    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();

    expect(controller.save_asset).toHaveBeenCalledWith(
      "lora",
      expect.objectContaining({
        payload: expect.objectContaining({
          file_name: "characters/kaede_v2.safetensors",
          weight: 1,
        }),
      }),
    );
  });
});

describe("LoRA panel without a file or a server", () => {
  it("requires a file name and says that no server is set up", async () => {
    const { controller } = mount_assets_view();
    await click_tab("LoRA");
    await dom().find('button[aria-label="Add LoRA"]').trigger("click");
    await flushPromises();
    await dom().find('input[placeholder="Name"]').setValue("Kaede LoRA");
    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();
    expect(controller.save_asset).not.toHaveBeenCalled();
    expect(dom().text()).toContain("This field is required.");

    await dom().find('[data-testid="lora-fetch-server"]').trigger("click");
    await flushPromises();
    expect(dom().text()).toContain("No ComfyUI or SD WebUI service yet");
    expect(dom().text()).not.toContain("No LoRA files were found");
  });
});

describe("Vibe panel with cached model badges and Google mode", () => {
  it("shows cached encoding model badges for NovelAI and hides strength sliders for Google", async () => {
    const vibe = make_record("vibe", "21212121-2121-4212-8212-212121212121", "Warm lantern", {
      provider: "novelai",
      strength: 0.6,
      information_extracted: 0.85,
      cached_models: ["nai-diffusion-4-5-full"],
    });
    const state = build_state({
      records: {
        character: [],
        outfit: [],
        lora: [],
        vibe: [vibe],
        workflow: [],
        prompt_tag: [],
        creation: [],
        opening: [],
      },
    });
    mount_assets_view({ state });
    await click_tab("Vibe transfer");

    expect(dom().find('[data-testid="vibe-cached-model"]').text()).toContain(
      "nai-diffusion-4-5-full",
    );
    expect(dom().text()).toContain("Strength");

    const google_btn = dom()
      .findAll('[data-testid="asset-editor"] .iw-seg-btn')
      .find((btn) => btn.text().includes("Google"));
    await google_btn?.trigger("click");
    await flushPromises();

    expect(dom().text()).not.toContain("Information extracted");
  });
});

describe("ComfyUI workflow panel with JsonCodeEditor and character_prompt_mode", () => {
  const API_WORKFLOW = JSON.stringify({
    "1": { class_type: "CLIPTextEncode", inputs: { text: "a cat" } },
    "2": { class_type: "CLIPTextEncode", inputs: { text: "blurry" } },
    "3": { class_type: "EmptyLatentImage", inputs: { width: 832, height: 1216, batch_size: 1 } },
    "4": {
      class_type: "KSampler",
      inputs: { seed: 7, steps: 8, positive: ["1", 0], negative: ["2", 0], latent_image: ["3", 0] },
    },
    "5": { class_type: "SaveImage", inputs: { images: ["4", 0] } },
  });

  async function import_workflow(text: string, file_name: string): Promise<void> {
    await click_tab("Workflow");
    const file = new File([text], file_name, { type: "application/json" });
    const file_input = dom().find<HTMLInputElement>('[data-testid="workflow-file-input"]');
    Object.defineProperty(file_input.element, "files", { value: [file], configurable: true });
    await file_input.trigger("change");
    await flushPromises();
  }

  it("imports an API workflow, toggles character_prompt_mode, and saves detected node mapping", async () => {
    const { controller } = mount_assets_view();
    await import_workflow(API_WORKFLOW, "my_workflow.json");

    const name_input = dom().find<HTMLInputElement>('input[placeholder="Name"]');
    expect(name_input.element.value).toBe("my_workflow");
    expect(dom().text()).toContain("Required items set");

    const tags_mode_btn = dom()
      .findAll('[data-testid="asset-editor"] .iw-seg-btn')
      .find((btn) => btn.text().includes("Comma-separated tags"));
    await tags_mode_btn?.trigger("click");
    await flushPromises();

    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();

    const saved = vi.mocked(controller.save_asset).mock.calls[0]?.[1];
    expect(saved?.payload.workflow_json).toBe(API_WORKFLOW);
    expect(saved?.payload.character_prompt_mode).toBe("tags");
    expect(JSON.parse(String(saved?.payload.node_map))).toEqual({
      inputs: {
        prompt: { node_id: "1", property: "text" },
        negative_prompt: { node_id: "2", property: "text" },
        seed: { node_id: "4", property: "seed" },
        steps: { node_id: "4", property: "steps" },
        width: { node_id: "3", property: "width" },
        height: { node_id: "3", property: "height" },
        output_count: { node_id: "3", property: "batch_size" },
      },
      output_node_ids: ["5"],
    });
  });

  it("detects the nodes of an import made while a saved workflow is open", async () => {
    const saved = make_record("workflow", "75757575-7575-4757-8757-757575757575", "Old", {
      workflow_json: API_WORKFLOW,
      node_map: JSON.stringify({ inputs: {}, output_node_ids: [] }),
    });
    const { controller } = mount_assets_view({
      state: build_state(records_of({ workflow: [saved] })),
    });
    await import_workflow(API_WORKFLOW, "new.json");
    expect(dom().text()).toContain("Required items set");
    await dom().find('[data-testid="asset-save"]').trigger("click");
    await flushPromises();
    const node_map = vi.mocked(controller.save_asset).mock.lastCall?.[1].payload.node_map;
    expect(JSON.parse(String(node_map))).toMatchObject({ output_node_ids: ["5"] });
  });

  it("names missing required targets and refuses to save non-API JSON", async () => {
    const { controller } = mount_assets_view();
    await import_workflow(
      JSON.stringify({ "1": { class_type: "CLIPTextEncode", inputs: { text: "a cat" } } }),
      "bare.json",
    );
    expect(dom().text()).toContain("Still to set: Positive prompt, Image count, Output node");

    await import_workflow(JSON.stringify({ nodes: [], links: [] }), "editor.json");
    await click_button("Discard changes", ".iw-dialog");
    expect(dom().text()).toContain("not in API format");
    expect(dom().find('[data-testid="asset-save"]').attributes("disabled")).toBeDefined();
    expect(controller.save_asset).not.toHaveBeenCalled();
  });
});

describe("Consolidated Prompt presets & Quality/UC tabs inside Library", () => {
  it("renders PromptView inside the Prompt presets tab and wires selection", async () => {
    const preset: PromptPresetSummary = {
      id: "31313131-3131-4313-8313-313131313131" as Uuid,
      display_name: "Atelier default",
      group: "Editorial",
      updated_at: "2026-01-01T00:00:00Z",
    };
    const state = build_state(
      {},
      {
        prompt: {
          presets: [preset],
          selected_preset_id: null,
          draft: null,
          save_command: IDLE_COMMAND_STATE,
        },
      },
    );
    const { controller } = mount_assets_view({ state });
    await click_tab("Prompt presets");

    expect(dom().find('[data-testid="prompt-view"]').exists()).toBe(true);
    await dom().find('[data-testid="preset-select"]').trigger("click");
    expect(controller.select_prompt_preset).toHaveBeenCalledWith(preset.id);
  });

  it("inspects built-in NovelAI presets and clones one to custom presets", async () => {
    const { controller } = mount_assets_view();
    await click_tab("Quality and negative tags");

    expect(dom().text()).toContain("Built-in NovelAI presets");
    await dom().find('[data-testid="clone-builtin-preset"]').trigger("click");
    await flushPromises();

    expect(controller.save_asset).toHaveBeenCalledWith(
      "prompt_tag",
      expect.objectContaining({
        category: "prompt_tag",
        payload: expect.objectContaining({
          kind: "quality",
          text: expect.stringContaining("very aesthetic"),
        }),
      }),
    );
  });
});

describe("Vocabulary panel: search, category chips, custom tag CRUD, install, NSFW opt-in", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("debounces search-as-you-type and filters by category chip", async () => {
    const { controller } = mount_assets_view();
    await click_tab("Vocabulary");

    const search_input = dom().find<HTMLInputElement>("#vocabulary-search-input");
    await search_input.setValue("smile");
    expect(controller.search_vocabulary).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(300);
    expect(controller.search_vocabulary).toHaveBeenCalledWith("smile");

    await dom().find('[data-testid="vocab-cat-character"]').trigger("click");
    await flushPromises();
    expect(controller.search_vocabulary).toHaveBeenCalledWith("smile", "character");
  });

  it("shows a load-more control when next_cursor is present and appends results on click", async () => {
    const { controller } = mount_assets_view({
      configureController: (ctrl) => {
        ctrl.search_vocabulary = vi.fn().mockResolvedValueOnce({
          results: [
            { record_id: 1, display_text: "smile", popularity: 10, match_kind: "exact", score: 1 },
          ],
          next_cursor: "cursor-1",
        });
        ctrl.load_more_vocabulary = vi.fn().mockResolvedValueOnce({
          results: [
            {
              record_id: 2,
              display_text: "smiling",
              popularity: 5,
              match_kind: "prefix",
              score: 0.5,
            },
          ],
          next_cursor: null,
        });
      },
    });

    await click_tab("Vocabulary");
    const search_input = dom().find<HTMLInputElement>("#vocabulary-search-input");
    await search_input.setValue("smile");
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();

    expect(dom().text()).toContain("smile");
    const load_more = dom().find('button[aria-label="Load more"]');
    expect(load_more.exists()).toBe(true);
    await load_more.trigger("click");
    await flushPromises();
    expect(controller.load_more_vocabulary).toHaveBeenCalledWith("cursor-1");
    expect(dom().text()).toContain("smiling");
  });

  it("shows installed package, fetches updates on demand, re-searches after install, and keeps NSFW opt-in", async () => {
    const entry = make_catalog_entry();
    const nsfw_entry = make_catalog_entry({
      package_id: "legacy-nsfw-group-tree",
      display_name: { en: "NSFW pack", "zh-CN": "NSFW 包" },
    });
    const state = build_state({ vocabulary_catalog: [entry, nsfw_entry] });
    const { controller } = mount_assets_view({
      state,
      configureController: (ctrl) => {
        ctrl.load_installed_vocabulary = vi.fn(() =>
          Promise.resolve({
            package_id: "tavern-canvas-baseline",
            data_version: "1.1.0",
            record_count: 50_000,
          }),
        );
        ctrl.install_vocabulary_package = vi.fn(async () => {
          state.assets = {
            ...state.assets,
            vocabulary_install_command: { status: "success", result: undefined },
          };
        });
      },
    });

    await click_tab("Vocabulary");
    await flushPromises();

    expect(dom().find('[data-testid="vocabulary-installed"]').text()).toContain(
      "Bundled vocabulary",
    );
    expect(controller.load_vocabulary_catalog).not.toHaveBeenCalled();
    expect(controller.install_vocabulary_package).not.toHaveBeenCalled();
    expect(dom().text()).not.toContain("NSFW pack");

    const search_input = dom().find<HTMLInputElement>("#vocabulary-search-input");
    await search_input.setValue("smile");
    await vi.advanceTimersByTimeAsync(300);
    await flushPromises();
    vi.mocked(controller.search_vocabulary).mockClear();

    await dom().find('[data-testid="vocabulary-check-updates"]').trigger("click");
    expect(controller.load_vocabulary_catalog).toHaveBeenCalledOnce();
    await dom().find('button[aria-label="Import package"]').trigger("click");
    await flushPromises();

    expect(controller.install_vocabulary_package).toHaveBeenCalledWith(entry);
    expect(controller.search_vocabulary).toHaveBeenCalledWith("smile");

    await dom().find('[data-testid="vocabulary-nsfw-toggle"]').trigger("click");
    expect(dom().text()).toContain("NSFW pack");
  });

  it("supports custom tag & translation override CRUD and refreshes active search", async () => {
    const { controller } = mount_assets_view({
      configureController: (ctrl) => {
        ctrl.search_vocabulary = vi.fn().mockResolvedValue({
          results: [
            {
              record_id: 10,
              display_text: "wet_clothes",
              category: "general",
              popularity: 100,
              match_kind: "exact",
              score: 1,
            },
          ],
          next_cursor: null,
        });
      },
    });
    const { DELETION_UNDO_MS, useStudioRuntimeStore, useVocabularyStore } =
      await import("../../stores/index.js");
    const { create_unavailable_capabilities } =
      await import("../../controllers/unavailable_capabilities.js");
    const base = create_unavailable_capabilities();
    const delete_custom_tag = vi.fn(() => Promise.resolve());
    useStudioRuntimeStore().bind({
      ...base,
      vocabulary: { ...base.vocabulary, delete_custom_tag },
    });
    const store = useVocabularyStore();
    store.load_custom_tags = vi.fn(() => Promise.resolve([]));
    store.upsert_custom_tag = vi.fn((draft: CustomVocabularyTagDraft) => {
      const saved = {
        tag: draft.tag,
        category: draft.category,
        zh: draft.zh,
        aliases: draft.aliases ?? [],
        notes: draft.notes ?? "",
        updated_at: "2026-01-01T00:00:00Z",
      };
      store.custom_tags = [saved, ...store.custom_tags.filter((item) => item.tag !== saved.tag)];
      return Promise.resolve(saved);
    });

    await click_tab("Vocabulary");
    await flushPromises();

    await dom().find('[data-testid="vocab-custom-tag"]').setValue("lantern_reflection");
    await dom().find('[data-testid="vocab-custom-zh"]').setValue("灯笼水面倒影");
    await dom().find('[data-testid="vocab-custom-save"]').trigger("click");
    await flushPromises();

    expect(store.upsert_custom_tag).toHaveBeenCalledWith(
      expect.objectContaining({
        tag: "lantern_reflection",
        zh: "灯笼水面倒影",
      }),
    );
    expect(dom().find(".iw-rail-body").text()).toContain("lantern_reflection");

    await dom().find('[data-testid="vocab-custom-delete"]').trigger("click");
    await flushPromises();
    expect(dom().find(".iw-rail-body").text()).not.toContain("lantern_reflection");
    await vi.advanceTimersByTimeAsync(DELETION_UNDO_MS);
    expect(delete_custom_tag).toHaveBeenCalledWith("lantern_reflection");
    expect(controller.search_vocabulary).not.toHaveBeenCalled();
  });
});
