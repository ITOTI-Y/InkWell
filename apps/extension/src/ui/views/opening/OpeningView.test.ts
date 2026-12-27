import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages as opening_en } from "../../../i18n/locales/deferred/opening_en.js";
import { en_messages } from "../../../i18n/locales/en.js";
import { CodedError } from "../../../modules/failure.js";
import type { OpeningBookEntry, OpeningHost } from "../../../modules/opening/opening_host.js";
import { content_hash } from "../../../modules/world_info/slim_store.js";
import { OPENING_KEY, type OpeningPort } from "../../contracts/opening_port.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import { useOpeningStore, useSettingsStore, useStudioRuntimeStore } from "../../stores/index.js";
import AppSwitch from "../../components/AppSwitch.vue";
import OpeningBooks from "./OpeningBooks.vue";
import OpeningView from "./OpeningView.vue";
import OpeningWriteDialog from "./OpeningWriteDialog.vue";

function make_i18n() {
  return createI18n({
    legacy: false,
    locale: "en",
    messages: { en: { ...en_messages, ...opening_en } },
  });
}

function make_host(entries: readonly OpeningBookEntry[]): OpeningHost {
  return {
    list_worldbooks: () => ["Mist Harbor"],
    read_entries: vi.fn(() => Promise.resolve(entries)),
    create_worldbook: vi.fn(() => Promise.resolve()),
    save_entries: vi.fn(() => Promise.resolve()),
    delete_worldbook: vi.fn(() => Promise.resolve()),
    rename_worldbook: vi.fn(() => Promise.resolve()),
    chat_name: () => "Harbor Story",
    character: () => null,
    chat_worldbook: () => "Mist Harbor",
    bind_chat_worldbook: vi.fn(() => Promise.resolve()),
    preset_names: () => ["in_use"],
    proxy_preset_names: () => [],
    append_character_message: vi.fn(() => Promise.resolve()),
  };
}

function make_port(host: OpeningHost): OpeningPort {
  return {
    request: vi.fn(),
    request_lean: vi.fn(),
    host: vi.fn(() => Promise.resolve(host)),
  };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("OpeningBooks: zero localStorage, entries first, collapsed synced slim config", () => {
  it("never accesses localStorage, places entry table before collapsed slim config, and syncs slim counts", async () => {
    const get_item_spy = vi.spyOn(Storage.prototype, "getItem");
    const set_item_spy = vi.spyOn(Storage.prototype, "setItem");

    const pinia = createPinia();
    setActivePinia(pinia);
    const base_caps = create_unavailable_capabilities();
    useStudioRuntimeStore().bind(base_caps);
    useSettingsStore().settings = (await base_caps.settings.load()).settings;

    const long_text = "A".repeat(360);
    const second_long_text = "B".repeat(360);
    const entries: OpeningBookEntry[] = [
      {
        uid: 1,
        name: "Harbor Geography",
        enabled: true,
        constant: true,
        keys: [],
        content: long_text,
        order: 10,
      },
      {
        uid: 2,
        name: "Lin Qingshu",
        enabled: true,
        constant: false,
        keys: ["Lin"],
        content: second_long_text,
        order: 20,
      },
    ];

    const opening_store = useOpeningStore();
    await opening_store.save_slims("Mist Harbor", [
      { uid: 1, hash: content_hash(long_text), slim: "A".repeat(120) },
    ]);

    const host = make_host(entries);
    const port = make_port(host);

    const wrapper = mount(OpeningBooks, {
      props: {
        host,
        hostError: null,
        lists: {
          books: ["Mist Harbor"],
          presets: ["in_use"],
          proxies: [],
          chat_book: "Mist Harbor",
        },
        noRecursionBooks: [],
        slimBooks: ["Mist Harbor"],
        slimGuidance: "Keep numbers",
        slimMinLength: 300,
        slimMaxRatio: 0.75,
        slimConcurrency: 4,
        port,
      },
      global: {
        plugins: [pinia, make_i18n()],
        provide: { [OPENING_KEY as symbol]: port },
      },
      attachTo: document.body,
    });
    await flushPromises();

    // Zero direct localStorage access
    expect(get_item_spy).not.toHaveBeenCalled();
    expect(set_item_spy).not.toHaveBeenCalled();

    // Entry table appears BEFORE the collapsible slim config in DOM order
    const entries_el = wrapper.get('[data-testid="worldbook-entries-card"]').element;
    const slim_el = wrapper.get('[data-testid="worldbook-slim-collapsible"]').element;
    expect(
      entries_el.compareDocumentPosition(slim_el) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    // Slim config is collapsed by default and shows synced slim entry counts (1 / 2)
    const trigger = slim_el.querySelector("button");
    expect(trigger?.getAttribute("aria-expanded")).toBe("false");
    expect(slim_el.textContent).toContain("Condensed 1 / 2");
  });
});

describe("OpeningWriteDialog: de-hardcoded editable depth (0 to 99)", () => {
  it("writes the configured insertion depth instead of hardcoded 4", async () => {
    const pinia = createPinia();
    setActivePinia(pinia);

    const host = make_host([]);
    const wrapper = mount(OpeningWriteDialog, {
      props: {
        open: false,
        host,
        entries: [
          {
            id: "e1",
            title: "World Rules",
            constant: true,
            keys: [],
            content: "Tides rise at eleven.",
          },
        ],
        defaultName: "Harbor Book",
        defaultDepth: 12,
        lists: {
          books: ["Mist Harbor"],
          presets: ["in_use"],
          proxies: [],
          chat_book: "Mist Harbor",
        },
        written: {},
      },
      global: {
        plugins: [pinia, make_i18n()],
      },
      attachTo: document.body,
    });

    await wrapper.setProps({ open: true });
    await flushPromises();

    const body = new DOMWrapper(document.body);
    const depth_input = body.get('[data-testid="opening-write-depth"] input');
    expect((depth_input.element as HTMLInputElement).value).toBe("12");

    // Submit write and verify placement carries depth: 12
    const write_btn = body.get('button[aria-label="Write 1 entries"]');
    await write_btn.trigger("click");
    await flushPromises();

    expect(host.save_entries).toHaveBeenCalledTimes(1);
    const changes = vi.mocked(host.save_entries).mock.calls[0]?.[1];
    expect(changes?.upsert[0]?.placement?.depth).toBe(12);
  });
});

const FOG: OpeningBookEntry = {
  uid: 1,
  name: "Fog",
  enabled: true,
  constant: true,
  keys: ["/fog{1,2}/i", "mist"],
  content: "The fog rolls in.",
  order: 10,
};

async function mount_books(host: OpeningHost, books: readonly string[]) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const wrapper = mount(OpeningBooks, {
    props: {
      host,
      hostError: null,
      lists: { books, presets: [], proxies: [], chat_book: null },
      noRecursionBooks: [],
      slimBooks: [],
      slimGuidance: "",
      port: null,
    },
    global: { plugins: [pinia, make_i18n()] },
    attachTo: document.body,
  });
  await flushPromises();
  return wrapper;
}

function button(label: string) {
  return new DOMWrapper(document.body).get(`button[aria-label="${label}"]`);
}

describe("OpeningBooks: entries stay with their book", () => {
  it("ignores the late entries of a book the user already left", async () => {
    const host = make_host([]);
    let answer_a: (entries: OpeningBookEntry[]) => void = () => undefined;
    vi.mocked(host.read_entries).mockImplementation((name) =>
      name === "A"
        ? new Promise((resolve) => {
            answer_a = resolve;
          })
        : Promise.resolve([{ ...FOG, name: "Lamp" }]),
    );
    const wrapper = await mount_books(host, ["A", "B"]);

    await wrapper.findAll('[role="option"]')[1]?.trigger("click");
    await flushPromises();
    answer_a([FOG]);
    await flushPromises();

    const table = wrapper.get('[data-testid="worldbook-entries-card"]');
    expect(table.text()).toContain("Lamp");
    expect(table.text()).not.toContain("Fog");
  });

  it("keeps the table in place while an entry is switched and read again", async () => {
    const host = make_host([FOG]);
    const wrapper = await mount_books(host, ["A"]);
    const table = wrapper.get('[data-testid="worldbook-entries-card"]').element;

    vi.mocked(host.read_entries)
      .mockResolvedValueOnce([FOG])
      .mockReturnValue(new Promise(() => undefined));
    wrapper.getComponent(AppSwitch).vm.$emit("update:modelValue", false);
    await flushPromises();

    expect(host.save_entries).toHaveBeenCalledWith("A", {
      upsert: [{ ...FOG, enabled: false }],
      remove: [],
    });
    expect(wrapper.get('[data-testid="worldbook-entries-card"]').element).toBe(table);
  });

  it("writes only the edited field and keeps regex keys and unused keys", async () => {
    const host = make_host([FOG]);
    await mount_books(host, ["A"]);

    await button("Edit entry").trigger("click");
    await flushPromises();
    await new DOMWrapper(document.body).get("[role=dialog] textarea").setValue("Clear sky.");
    await button("Save").trigger("click");
    await flushPromises();

    expect(host.save_entries).toHaveBeenCalledWith("A", {
      upsert: [{ ...FOG, content: "Clear sky." }],
      remove: [],
    });
  });

  it("copies an entry once on a double click", async () => {
    const host = make_host([FOG]);
    await mount_books(host, ["A"]);

    await button("Duplicate entry").trigger("click");
    await flushPromises();
    await button("Duplicate entry").trigger("click");
    await flushPromises();

    expect(host.save_entries).toHaveBeenCalledTimes(1);
  });

  it("shows why a world book was not created inside the dialog", async () => {
    const host = make_host([]);
    vi.mocked(host.create_worldbook).mockRejectedValue(
      new CodedError("book_exists", "exists", "Harbor"),
    );
    await mount_books(host, []);

    await button("New world book").trigger("click");
    await flushPromises();
    await new DOMWrapper(document.body).get("[role=dialog] input").setValue("Harbor");
    await button("Save").trigger("click");
    await flushPromises();

    expect(new DOMWrapper(document.body).get("[role=dialog]").text()).toContain(
      "There is already a world book named “Harbor”",
    );
  });
});

describe("OpeningView", () => {
  async function mount_view(host: OpeningHost, section: "build" | "books") {
    const pinia = createPinia();
    setActivePinia(pinia);
    const base_caps = create_unavailable_capabilities();
    useStudioRuntimeStore().bind({
      ...base_caps,
      assets: {
        ...base_caps.assets,
        save: (_category, asset) => Promise.resolve({ ...asset, updated_at: "" }),
      },
    });
    const opening_store = useOpeningStore();
    opening_store.active_section = section;
    const wrapper = mount(OpeningView, {
      global: {
        plugins: [pinia, make_i18n()],
        provide: { [OPENING_KEY as symbol]: make_port(host) },
      },
      attachTo: document.body,
    });
    await flushPromises();
    return { wrapper, opening_store };
  }

  it("keeps a deleted world book hidden after the user leaves the list and comes back", async () => {
    const host = make_host([]);
    host.list_worldbooks = () => ["Mist Harbor", "Lamp Street"];
    const { wrapper, opening_store } = await mount_view(host, "books");

    await button("Delete world book").trigger("click");
    await flushPromises();
    await button("Delete").trigger("click");
    await flushPromises();
    opening_store.active_section = "build";
    await flushPromises();
    opening_store.active_section = "books";
    await flushPromises();

    expect(wrapper.findAll('[role="option"]').map((item) => item.text())).toEqual(["Lamp Street"]);
    expect(host.delete_worldbook).not.toHaveBeenCalled();
  });

  it("creates one draft on a double click, and offers to start a step that was interrupted", async () => {
    const { wrapper, opening_store } = await mount_view(make_host([]), "build");

    const create = wrapper.findAll("button").find((item) => item.text() === "New draft");
    await create?.trigger("click");
    await create?.trigger("click");
    await flushPromises();
    expect(opening_store.drafts).toHaveLength(1);

    const [draft] = opening_store.drafts;
    if (draft === undefined) {
      throw new Error("no draft");
    }
    opening_store.edit(draft, (item) => {
      item.started = true;
    });
    await flushPromises();
    expect(button("Start this step").attributes("disabled")).toBeUndefined();
  });
});

describe("OpeningWriteDialog: a write that failed halfway", () => {
  async function open_dialog(host: OpeningHost) {
    const pinia = createPinia();
    setActivePinia(pinia);
    const wrapper = mount(OpeningWriteDialog, {
      props: {
        open: false,
        host,
        entries: [{ id: "e1", title: "Rules", constant: true, keys: [], content: "Tides." }],
        defaultName: "Harbor Book",
        lists: { books: ["Mist Harbor"], presets: [], proxies: [], chat_book: null },
        written: {},
      },
      global: { plugins: [pinia, make_i18n()] },
      attachTo: document.body,
    });
    await wrapper.setProps({ open: true });
    await flushPromises();
    return wrapper;
  }

  it("does not create the new book again", async () => {
    const host = make_host([]);
    vi.mocked(host.save_entries).mockRejectedValueOnce(new Error("offline"));
    const wrapper = await open_dialog(host);

    await button("Write 1 entries").trigger("click");
    await flushPromises();
    await wrapper.setProps({
      lists: { books: ["Mist Harbor", "Harbor Book"], presets: [], proxies: [], chat_book: null },
    });
    await button("Write 1 entries").trigger("click");
    await flushPromises();

    expect(host.create_worldbook).toHaveBeenCalledTimes(1);
    expect(host.save_entries).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted("finished")).toEqual([["Harbor Book"]]);
  });

  it("only binds the book when the entries were already written", async () => {
    const host = make_host([]);
    vi.mocked(host.bind_chat_worldbook).mockRejectedValueOnce(new Error("offline"));
    const wrapper = await open_dialog(host);

    await button("Write 1 entries").trigger("click");
    await flushPromises();
    expect(wrapper.emitted("written")).toHaveLength(1);
    expect(wrapper.emitted("finished")).toBeUndefined();
    await button("Finish the remaining steps").trigger("click");
    await flushPromises();

    expect(host.save_entries).toHaveBeenCalledTimes(1);
    expect(host.bind_chat_worldbook).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted("written")).toHaveLength(1);
    expect(wrapper.emitted("finished")).toEqual([["Harbor Book"]]);
  });
});
