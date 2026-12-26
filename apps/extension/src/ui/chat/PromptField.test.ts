import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../i18n/locales/en.js";
import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import PromptField from "./PromptField.vue";

function mount_field(translator: Partial<PromptTranslator>) {
  const i18n = createI18n({ legacy: false, locale: "en", messages: { en: en_messages } });
  const wrapper = mount(PromptField, {
    props: {
      modelValue: "girl",
      label: "Prompt",
      translator: {
        to_tags: (prompt: string) => Promise.resolve(prompt),
        read_in_chinese: () => Promise.resolve(""),
        suggest: () => Promise.resolve([]),
        prepare: () => Promise.resolve(),
        ...translator,
      },
      "onUpdate:modelValue": (value: string) => wrapper.setProps({ modelValue: value }),
    },
    global: { plugins: [i18n] },
    attachTo: document.body,
  });
  return wrapper;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("PromptField", () => {
  it("renders CodeMirror 6 in Source mode and switches cleanly to Tag Chips mode with autocomplete", async () => {
    vi.useFakeTimers();
    const suggest = vi.fn(() =>
      Promise.resolve([
        { tag: "kisaki (blue archive)", translation: "木崎", popularity: 12_698 },
        { tag: "kisaragi (kancolle)", translation: "如月", popularity: 2_387 },
      ]),
    );
    const wrapper = mount_field({ suggest });

    // Source mode uses real CodeMirror 6 instead of a raw textarea.
    expect(wrapper.find("textarea").exists()).toBe(false);
    expect(wrapper.find(".cm-content").text()).toContain("girl");

    // Switch to Tag Chips mode and complete a Danbooru suggestion with Tab.
    const chips_tab = wrapper.findAll('[role="tab"]').find((tab) => tab.text().trim() === "Tags");
    await chips_tab?.trigger("click");
    await flushPromises();

    const input = wrapper.get("input.iw-cm-chip-input");
    await input.setValue("kisa");
    await vi.advanceTimersByTimeAsync(200);
    await flushPromises();

    expect(suggest).toHaveBeenCalledWith("kisa");
    const options = [...document.querySelectorAll('[role="option"]')];
    expect(options.map((option) => option.textContent)).toEqual([
      expect.stringContaining("kisaki (blue archive)"),
      expect.stringContaining("kisaragi (kancolle)"),
    ]);

    await input.trigger("keydown", { key: "ArrowDown" });
    await input.trigger("keydown", { key: "Tab" });
    await flushPromises();

    expect(wrapper.props("modelValue")).toBe("girl, kisaragi (kancolle)");
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    wrapper.unmount();
  });

  it("says the vocabulary is still being prepared when suggest returns null", async () => {
    vi.useFakeTimers();
    const wrapper = mount_field({ suggest: () => Promise.resolve(null) });

    const chips_tab = wrapper.findAll('[role="tab"]').find((tab) => tab.text().trim() === "Tags");
    await chips_tab?.trigger("click");
    await flushPromises();

    const input = wrapper.get("input.iw-cm-chip-input");
    await input.setValue("kisa");
    await vi.advanceTimersByTimeAsync(200);
    await flushPromises();

    expect(wrapper.find('[data-testid="vocabulary-preparing"]').text()).toContain(
      "The vocabulary takes about a minute to prepare",
    );
    wrapper.unmount();
  });

  it("supports Translate to English tags and Read in Chinese toggles", async () => {
    const to_tags = vi.fn((prompt: string) => Promise.resolve(`${prompt}, smile`));
    const read_in_chinese = vi.fn(() => Promise.resolve("女孩"));
    const wrapper = mount_field({ to_tags, read_in_chinese });

    await wrapper.get('[data-testid="read-in-chinese"]').trigger("click");
    await flushPromises();
    expect(read_in_chinese).toHaveBeenCalledWith("girl");
    expect(wrapper.text()).toContain("女孩");

    await wrapper.get('[data-testid="read-in-chinese"]').trigger("click");
    expect(wrapper.text()).not.toContain("女孩");

    await wrapper.get('[data-testid="translate-to-tags"]').trigger("click");
    await flushPromises();
    expect(to_tags).toHaveBeenCalledWith("girl");
    expect(wrapper.props("modelValue")).toBe("girl, smile");
    wrapper.unmount();
  });
});
