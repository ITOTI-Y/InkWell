import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages as opening_en } from "../../../i18n/locales/deferred/opening_en.js";
import { en_messages } from "../../../i18n/locales/en.js";
import type { OpeningBookEntry, OpeningHost } from "../../../modules/opening/opening_host.js";
import { content_hash } from "../../../modules/world_info/slim_store.js";
import { OPENING_KEY, type OpeningPort } from "../../contracts/opening_port.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import { useOpeningStore, useSettingsStore, useStudioRuntimeStore } from "../../stores/index.js";
import OpeningBooks from "./OpeningBooks.vue";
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
