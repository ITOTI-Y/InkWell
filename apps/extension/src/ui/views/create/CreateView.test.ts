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
  useToastStore,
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

describe("CreateView: deleting a creation", () => {
  async function mount_with_creation() {
    const pinia = createPinia();
    setActivePinia(pinia);
    const base_caps = create_unavailable_capabilities();
    const save = vi.fn((_category: string, asset: { readonly display_name: string }) =>
      Promise.resolve({ ...asset, updated_at: "2026-12-26T12:00:00.000Z" }),
    );
    const remove = vi.fn(() => Promise.resolve());
    useStudioRuntimeStore().bind({
      ...base_caps,
      assets: { ...base_caps.assets, save: save as never, remove },
      settings: { ...base_caps.settings, list_worldbooks: vi.fn(() => Promise.resolve([])) },
    });
    const store = useCreationStore();
    await store.add(make_creation("c-del", [make_scene("sc-1")]));
    store.select("c-del");
    const port: CreationPort = {
      plan_story: vi.fn(),
      strip_messages: vi.fn(),
      plan_strip: vi.fn(),
      generate: vi.fn(),
    };
    const wrapper = mount(CreateView, {
      global: { plugins: [pinia, make_i18n()], provide: { [CREATION_KEY as symbol]: port } },
      attachTo: document.body,
    });
    await flushPromises();
    return { wrapper, store, remove, toast: useToastStore() };
  }

  it("shows a single Undo toast, and undoing it keeps the creation for good", async () => {
    const { wrapper, store, remove, toast } = await mount_with_creation();

    const delete_button = wrapper
      .findAll("button")
      .find((button) => button.text().trim() === en_messages.create.delete);
    await delete_button?.trigger("click");
    await flushPromises();
    expect(toast.visible_toasts).toHaveLength(1);
    expect(store.list).toHaveLength(0);

    await toast.visible_toasts[0]?.action?.on_click();
    await toast.flush_pending_deletions();
    expect(toast.visible_toasts).toHaveLength(0);
    expect(store.list.map((creation) => creation.id)).toEqual(["c-del"]);
    expect(store.selected_id).toBe("c-del");
    expect(remove).not.toHaveBeenCalled();
  });

  it("restores an edit that was still waiting to be saved", async () => {
    const { store, toast } = await mount_with_creation();
    store.edit("c-del", (creation) => (creation.display_name = "Renamed"), { debounce: true });

    await store.remove("c-del");
    await toast.visible_toasts[0]?.action?.on_click();
    expect(store.list[0]?.display_name).toBe("Renamed");
  });
});

describe("CreateView: keeping work", () => {
  type Saved = (category: string, asset: { readonly id: string }) => Promise<unknown>;
  const save_ok: Saved = (_category, asset) =>
    Promise.resolve({ ...asset, updated_at: "2026-12-26T12:00:00.000Z" });

  async function setup(port_overrides: Partial<CreationPort> = {}) {
    const pinia = createPinia();
    setActivePinia(pinia);
    const base_caps = create_unavailable_capabilities();
    const save = vi.fn<Saved>(save_ok);
    useStudioRuntimeStore().bind({
      ...base_caps,
      assets: {
        ...base_caps.assets,
        save: save as never,
        remove: vi.fn(() => Promise.resolve()),
      },
      settings: { ...base_caps.settings, list_worldbooks: vi.fn(() => Promise.resolve([])) },
    });
    const store = useCreationStore();
    await store.add(make_creation("c-a", [make_scene("a-1", { active_image_id: "img-old" })]));
    await store.add({ ...make_creation("c-b", [make_scene("b-1")]), story: "Story B" });
    const port: CreationPort = {
      plan_story: vi.fn(),
      strip_messages: vi.fn(),
      plan_strip: vi.fn(),
      generate: vi.fn(),
      ...port_overrides,
    };
    const open = () =>
      mount(CreateView, {
        global: {
          plugins: [pinia, make_i18n()],
          provide: { [CREATION_KEY as symbol]: port },
          stubs: { PromptCodeEditor: true, ImageSizeField: true },
        },
        attachTo: document.body,
      });
    return { store, save, port, open, toast: useToastStore() };
  }

  function deferred<T>() {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((resolve_fn) => {
      resolve = resolve_fn;
    });
    return { promise, resolve };
  }

  it("writes a finished plan to the creation it was started from and keeps its title", async () => {
    const planned = deferred<CreationScene[]>();
    const { store, open } = await setup({ plan_story: () => planned.promise });
    store.select("c-b");
    const wrapper = open();
    await flushPromises();

    await wrapper.get('button[aria-label="Split again"]').trigger("click");
    store.select("c-a");
    planned.resolve([make_scene("new-1")]);
    await flushPromises();

    expect(store.selected_id).toBe("c-a");
    expect(store.get("c-a")?.scenes.map((scene) => scene.id)).toEqual(["a-1"]);
    expect(store.get("c-b")?.scenes.map((scene) => scene.id)).toEqual(["new-1"]);
    expect(store.get("c-b")?.display_name).toBe("Rainy Bookstore");
  });

  it("keeps the scenes when rewriting the story is cancelled while it is being split", async () => {
    const planned = deferred<CreationScene[]>();
    const { store, open } = await setup({ plan_story: () => planned.promise });
    store.select("c-b");
    const wrapper = open();
    await wrapper.get('button[aria-label="Edit story"]').trigger("click");
    await wrapper.get('button[aria-label="Split into scenes"]').trigger("click");
    await wrapper.get('button[aria-label="Cancel"]').trigger("click");
    planned.resolve([make_scene("new-1")]);
    await flushPromises();

    expect(store.get("c-b")?.scenes.map((scene) => scene.id)).toEqual(["b-1"]);
  });

  it("keeps the text typed for a new story and for an existing one after leaving the page", async () => {
    const { store, open } = await setup();
    const first = open();
    await first.get("textarea").setValue("A story in progress");
    store.select("c-b");
    await flushPromises();
    await first.get('button[aria-label="Edit story"]').trigger("click");
    await first.get("textarea").setValue("Story B, rewritten");
    first.unmount();

    const second = open();
    expect(second.get<HTMLTextAreaElement>("textarea").element.value).toBe("Story B, rewritten");
    store.select(null);
    await flushPromises();
    expect(second.get<HTMLTextAreaElement>("textarea").element.value).toBe("A story in progress");
  });

  it("generates a new prompt once when the button is tapped twice", async () => {
    const generate = vi.fn(() => new Promise<string>(() => undefined));
    const { store, open } = await setup({ generate });
    store.mode = "prompt";
    store.new_prompt = { ...store.new_prompt, positive: "1girl" };
    const wrapper = open();
    const button = wrapper.get<HTMLButtonElement>('button[aria-label="Generate (1)"]');
    button.element.click();
    button.element.click();
    await flushPromises();

    expect(generate).toHaveBeenCalledTimes(1);
    expect(store.list).toHaveLength(3);
    expect(store.selected?.scenes).toHaveLength(1);
  });

  it("gives a copy its own scene ids", async () => {
    const { store } = await setup();
    const copy = await store.duplicate("c-a", "Copy");
    const scene = store.get(copy?.id ?? "")?.scenes[0];
    expect(scene?.active_image_id).toBe("img-old");
    expect(scene?.id).not.toBe("a-1");
  });

  it("reports a copy that was not saved as an error only, and saves it later", async () => {
    const { store, save, open, toast } = await setup();
    store.select("c-a");
    const wrapper = open();
    save.mockRejectedValue(new DOMException("full", "QuotaExceededError"));
    await wrapper.get('button[aria-label="Duplicate"]').trigger("click");
    await flushPromises();

    expect(toast.visible_toasts).toHaveLength(0);
    expect(wrapper.get('[role="alert"]').text()).toContain("Saving failed");
    expect(store.list).toHaveLength(3);

    save.mockImplementation(save_ok);
    await store.flush_all();
    await flushPromises();
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(useAssetsStore().records.creation).toHaveLength(3);
  });

  it("brings back a creation whose first save failed when its deletion is undone", async () => {
    const { store, save, toast } = await setup();
    save.mockRejectedValue(new Error("no storage"));
    expect(await store.add(make_creation("c-new", [make_scene("n-1")]))).toBe(false);
    await store.remove("c-new");
    expect(store.get("c-new")).toBeNull();
    await toast.visible_toasts[0]?.action?.on_click();
    expect(store.get("c-new")?.scenes).toHaveLength(1);
  });

  it.each(["scene", "creation"] as const)(
    "keeps a picture that arrives between deleting a %s and undoing it",
    async (deleted) => {
      const image = deferred<string>();
      const { store, port, toast } = await setup({ generate: () => image.promise });
      const generating = store.generate(port, "c-b", ["b-1"]);
      if (deleted === "scene") {
        store.remove_scene("c-b", "b-1", "Scene b-1");
      } else {
        await store.remove("c-b");
      }
      image.resolve("img-late");
      await generating;
      await toast.visible_toasts[0]?.action?.on_click();
      await flushPromises();

      expect(store.get("c-b")?.scenes[0]?.active_image_id).toBe("img-late");
      expect(
        useAssetsStore().records.creation.find((record) => record.id === "c-b")?.payload,
      ).toMatchObject({ scenes: [{ id: "b-1", active_image_id: "img-late" }] });
    },
  );

  it("shows a record replaced by an import instead of the version edited earlier", async () => {
    const { store } = await setup();
    store.edit("c-a", (creation) => (creation.display_name = "Edited"));
    await flushPromises();
    const assets = useAssetsStore();
    assets.set_category_records(
      "creation",
      assets.records.creation.map((record) => ({
        ...record,
        payload: { ...record.payload, display_name: "Imported" },
      })),
    );
    expect(store.get("c-a")?.display_name).toBe("Imported");
  });
});

describe("PanelFigure: failures", () => {
  function mount_panel(scene: CreationScene, readImage: () => Promise<Blob>) {
    return mount(PanelFigure, {
      props: {
        scene,
        index: 0,
        pending: false,
        numbered: true,
        layout: "page",
        source: null,
        readImage,
      },
      global: { plugins: [make_i18n()] },
    });
  }

  it("shows why regenerating failed under the older picture", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:old");
    const wrapper = mount_panel(
      make_scene("p1", { active_image_id: "img-old", last_error: "rate_limited" }),
      () => Promise.resolve(new Blob()),
    );
    await flushPromises();
    expect(wrapper.find("img").exists()).toBe(true);
    expect(wrapper.get('[role="alert"]').text()).toContain(en_messages.errors.rate_limited);
  });

  it("says that the picture is missing when it cannot be read or decoded", async () => {
    const scene = make_scene("p1", { active_image_id: "img-gone" });
    const unread = mount_panel(scene, () => Promise.reject(new Error("evicted")));
    await flushPromises();
    expect(unread.text()).toContain(en_messages.create.panel_missing);

    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:broken");
    const broken = mount_panel(scene, () => Promise.resolve(new Blob()));
    await flushPromises();
    await broken.get("img").trigger("error");
    expect(broken.text()).toContain(en_messages.create.panel_missing);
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
