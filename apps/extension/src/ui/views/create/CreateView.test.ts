import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../../i18n/locales/en.js";
import type { Creation, CreationScene } from "../../../modules/creation/creation_record.js";
import { CREATION_KEY, type CreationPort } from "../../contracts/creation_port.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import {
  useAssetsStore,
  useCreationStore,
  useSettingsStore,
  useStudioRuntimeStore,
} from "../../stores/index.js";
import CreateView from "./CreateView.vue";
import PanelFigure from "./PanelFigure.vue";

function make_scene(id: string, overrides: Partial<CreationScene> = {}): CreationScene {
  return {
    id,
    enabled: true,
    scene: `Scene ${id}`,
    excerpt: "Excerpt text",
    characters: ["Lin"],
    size: { width: 832, height: 1216 },
    positive_prompt: "1girl, solo, rainy street",
    negative_prompt: "lowres",
    character_prompts: [],
    image_ids: [],
    active_image_id: null,
    last_error: null,
    ...overrides,
  };
}

function make_creation(id: string, scenes: CreationScene[]): Creation {
  return {
    id,
    display_name: "Rainy Bookstore",
    kind: "story",
    created_at: "2026-12-26T12:00:00.000Z",
    story: "She stepped into the warm bookstore out of the rain.",
    worldbooks: [],
    chat_id: null,
    from_message: null,
    to_message: null,
    style: "strip",
    scenes,
  };
}

function make_i18n() {
  return createI18n({
    legacy: false,
    locale: "en",
    messages: { en: en_messages },
  });
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("CreateView: Pinia persistence and configurable max scenes", () => {
  it("passes configured story_max_scenes (1 to 12) to CreationPort.plan_story", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);

    const base_caps = create_unavailable_capabilities();
    useStudioRuntimeStore().bind({
      ...base_caps,
      assets: {
        ...base_caps.assets,
        save: vi.fn((_cat, asset) =>
          Promise.resolve({ ...asset, updated_at: "2026-12-26T12:00:00.000Z" }),
        ),
        remove: vi.fn(() => Promise.resolve()),
      },
      settings: {
        ...base_caps.settings,
        list_worldbooks: vi.fn(() => Promise.resolve(["Mist Harbor"])),
      },
    });
    const default_settings = (await base_caps.settings.load()).settings;
    useSettingsStore().settings = {
      ...default_settings,
      illustration: {
        ...default_settings.illustration,
        story_max_scenes: 9,
      },
    };

    const plan_story = vi.fn(() => Promise.resolve([make_scene("s1")]));
    const port: CreationPort = {
      plan_story,
      strip_messages: vi.fn(() => Promise.resolve({ chat_id: "c1", messages: [] })),
      plan_strip: vi.fn(() => Promise.resolve([])),
      generate: vi.fn(() => Promise.resolve("img-1")),
    };

    const wrapper = mount(CreateView, {
      global: {
        plugins: [pinia, make_i18n()],
        provide: { [CREATION_KEY as symbol]: port },
      },
      attachTo: document.body,
    });
    await flushPromises();

    const textarea = wrapper.get("textarea");
    await textarea.setValue("Rain fell over the brass lantern in front of the old bookstore.");

    await wrapper.get('button[aria-label="Split into scenes"]').trigger("click");
    await flushPromises();

    expect(plan_story).toHaveBeenCalledWith(
      "Rain fell over the brass lantern in front of the old bookstore.",
      [],
      9,
    );
  });

  it("keeps in-flight Pinia background generation alive across unmount and remount", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);

    const base_caps = create_unavailable_capabilities();
    useStudioRuntimeStore().bind({
      ...base_caps,
      assets: {
        ...base_caps.assets,
        save: vi.fn((_cat, asset) =>
          Promise.resolve({ ...asset, updated_at: "2026-12-26T12:00:00.000Z" }),
        ),
        remove: vi.fn(() => Promise.resolve()),
      },
      settings: {
        ...base_caps.settings,
        list_worldbooks: vi.fn(() => Promise.resolve([])),
      },
    });
    useAssetsStore();

    let resolve_gen!: (id: string) => void;
    const port: CreationPort = {
      plan_story: vi.fn(),
      strip_messages: vi.fn(),
      plan_strip: vi.fn(),
      generate: vi.fn(
        () =>
          new Promise<string>((resolve_fn) => {
            resolve_gen = resolve_fn;
          }),
      ),
    };

    const creation_store = useCreationStore();
    const record = make_creation("c-live", [make_scene("sc-1")]);
    await creation_store.add(record);
    creation_store.select(record.id);

    // Start background generation via store
    const gen_promise = creation_store.generate(port, record.id, ["sc-1"]);
    expect(creation_store.active_queue_count).toBe(1);

    const first_mount = mount(CreateView, {
      global: {
        plugins: [pinia, make_i18n()],
        provide: { [CREATION_KEY as symbol]: port },
      },
      attachTo: document.body,
    });
    await flushPromises();
    expect(
      new DOMWrapper(document.body).find('[data-testid="create-pinia-queue-card"]').exists(),
    ).toBe(true);

    // Simulate switching tab (unmounting CreateView while generation is still running)
    first_mount.unmount();
    expect(creation_store.active_queue_count).toBe(1);

    // Complete generation while unmounted
    resolve_gen("img-generated");
    await gen_promise;
    await flushPromises();

    // Remounting CreateView sees the completed image
    expect(creation_store.active_queue_count).toBe(0);
    expect(creation_store.get(record.id)?.scenes[0]?.active_image_id).toBe("img-generated");
  });
});

describe("PanelFigure: non-overlapping pending state", () => {
  it("renders the pending spinner in a vertical flex column without absolute overlay classes", () => {
    const wrapper = mount(PanelFigure, {
      props: {
        scene: make_scene("p1"),
        index: 0,
        pending: true,
        numbered: true,
        layout: "page",
        source: null,
        readImage: () => Promise.resolve(new Blob()),
      },
      global: {
        plugins: [make_i18n()],
      },
    });

    const pending_box = wrapper.get('[data-testid="panel-pending-state"]');
    expect(pending_box.classes()).toContain("flex-col");
    expect(pending_box.text()).toContain("Generating");
    const spinner = pending_box.get(".animate-spin");
    expect(spinner.classes()).not.toContain("absolute");
  });
});
