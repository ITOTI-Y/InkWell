import type { VocabularyCatalogEntry, VocabularySearchResult } from "@tavern-canvas/contracts";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../../i18n/locales/en.js";
import type {
  CustomVocabularyTag,
  VocabularySearchPageView,
} from "../../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import { useStudioRuntimeStore, useVocabularyStore } from "../../stores/index.js";
import VocabularyPanel from "./VocabularyPanel.vue";

const ENTRY = {
  package_id: "extra",
  display_name: { en: "Extra pack", "zh-CN": "扩展包" },
  record_count: 5,
} as VocabularyCatalogEntry;

function custom_tag(tag: string): CustomVocabularyTag {
  return { tag, category: "general", zh: "译名", aliases: [], notes: "", updated_at: "" };
}

function page(display_text: string): VocabularySearchPageView {
  const result: VocabularySearchResult = {
    record_id: 1,
    display_text,
    popularity: 1,
    match_kind: "exact",
    score: 1,
  };
  return { results: [result], next_cursor: null };
}

function mount_panel(search = vi.fn(() => Promise.resolve(page("smile")))) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const base = create_unavailable_capabilities();
  const upsert_custom_tag = vi.fn((draft: { tag: string }) =>
    Promise.resolve(custom_tag(draft.tag)),
  );
  const delete_custom_tag = vi.fn(() => Promise.resolve());
  useStudioRuntimeStore().bind({
    ...base,
    vocabulary: {
      ...base.vocabulary,
      list_custom_tags: () => Promise.resolve([custom_tag("a"), custom_tag("c")]),
      upsert_custom_tag,
      delete_custom_tag,
    },
  });
  const load_vocabulary_catalog = vi.fn(() => Promise.resolve());
  const wrapper = mount(VocabularyPanel, {
    props: {
      catalog: [ENTRY],
      installCommand: IDLE_COMMAND_STATE,
      loading: false,
      catalogFailure: null,
      controller: {
        load_installed_vocabulary: () => Promise.resolve(null),
        search_vocabulary: search,
        load_vocabulary_catalog,
      } as unknown as StudioController,
      locale: "en",
    },
    global: {
      plugins: [pinia, createI18n({ legacy: false, locale: "en", messages: { en: en_messages } })],
    },
    attachTo: document.body,
  });
  return { wrapper, upsert_custom_tag, delete_custom_tag, load_vocabulary_catalog };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("VocabularyPanel", () => {
  it("renames a custom tag instead of adding a second one, and never overwrites another", async () => {
    const { wrapper, upsert_custom_tag, delete_custom_tag } = mount_panel();
    await flushPromises();
    await wrapper.findAll(".iw-rail-item")[0]?.trigger("click");

    const input = wrapper.find('[data-testid="vocab-custom-tag"]');
    await input.setValue("c");
    await wrapper.find('[data-testid="vocab-custom-save"]').trigger("click");
    expect(upsert_custom_tag).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain("There is already a tag “c”");

    await input.setValue("b");
    await wrapper.find('[data-testid="vocab-custom-save"]').trigger("click");
    await flushPromises();
    expect(delete_custom_tag).toHaveBeenCalledWith("a");
    expect(useVocabularyStore().custom_tags.map((item) => item.tag)).toEqual(["b", "c"]);
  });

  it("asks before another tag replaces unsaved edits", async () => {
    const { wrapper } = mount_panel();
    await flushPromises();
    await wrapper.find('[data-testid="vocab-custom-zh"]').setValue("typed");
    await wrapper.findAll(".iw-rail-item")[0]?.trigger("click");
    expect(wrapper.find<HTMLInputElement>('[data-testid="vocab-custom-zh"]').element.value).toBe(
      "typed",
    );
    expect(document.body.textContent).toContain("Discard unsaved changes?");
  });

  it("keeps the newest search result and clears a search error with the search box", async () => {
    const pending: {
      resolve: (value: VocabularySearchPageView) => void;
      reject: (error: Error) => void;
    }[] = [];
    const { wrapper } = mount_panel(
      vi.fn(
        () =>
          new Promise<VocabularySearchPageView>((resolve, reject) => {
            pending.push({ resolve, reject });
          }),
      ),
    );
    const box = wrapper.find("#vocabulary-search-input");
    await box.setValue("smi");
    await vi.advanceTimersByTimeAsync(300);
    await box.setValue("smile");
    await vi.advanceTimersByTimeAsync(300);
    pending[1]?.resolve(page("newest"));
    pending[0]?.reject(new Error("cancelled"));
    await flushPromises();
    expect(wrapper.find("table").text()).toContain("newest");
    expect(wrapper.text()).not.toContain("Search failed");

    await box.setValue("smiles");
    await vi.advanceTimersByTimeAsync(300);
    pending[2]?.reject(new Error("broken"));
    await flushPromises();
    expect(wrapper.text()).toContain("Search failed");
    await box.setValue("");
    await vi.advanceTimersByTimeAsync(300);
    expect(wrapper.text()).not.toContain("Search failed");
  });

  it("offers a failed update check again and disables imports while one is running", async () => {
    const { wrapper, load_vocabulary_catalog } = mount_panel();
    await wrapper.find('[data-testid="vocabulary-check-updates"]').trigger("click");
    await wrapper.setProps({ catalogFailure: { code: "network_failed" } });
    await wrapper.find('[data-testid="vocabulary-retry-updates"]').trigger("click");
    expect(load_vocabulary_catalog).toHaveBeenCalledTimes(2);

    await wrapper.setProps({ catalogFailure: null });
    const button = wrapper.find('button[aria-label="Import package"]');
    expect(button.attributes("disabled")).toBeUndefined();
    useVocabularyStore().importing = true;
    await flushPromises();
    expect(button.attributes("disabled")).toBeDefined();
  });
});
