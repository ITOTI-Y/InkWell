import type { Uuid } from "@tavern-canvas/contracts";
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../../i18n/locales/en.js";
import type { AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { useToastStore } from "../../stores/index.js";
import { DISCARD_HOST_KEY } from "../assets/discard_guard.js";
import PromptTagPresetPanel from "./PromptTagPresetPanel.vue";

function record(id: string, display_name: string): AssetRecordSummary {
  return {
    id: id as Uuid,
    category: "prompt_tag",
    record_key: id,
    display_name,
    updated_at: "2026-01-01T00:00:00Z",
    payload: { kind: "quality", text: "best quality" },
  };
}

function mount_panel(
  records: readonly AssetRecordSummary[],
  save_asset = vi.fn(() => Promise.resolve()),
) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const remove_asset = vi.fn(() => Promise.resolve());
  const ask = vi.fn<(action: () => void) => void>();
  const wrapper = mount(PromptTagPresetPanel, {
    props: {
      records,
      loading: false,
      controller: {
        state: { assets: { records: { prompt_tag: records } } },
        save_asset,
        remove_asset,
      } as unknown as StudioController,
    },
    global: {
      provide: { [DISCARD_HOST_KEY as symbol]: { ask, attach: () => () => undefined } },
      plugins: [pinia, createI18n({ legacy: false, locale: "en", messages: { en: en_messages } })],
    },
    attachTo: document.body,
  });
  return { wrapper, save_asset, remove_asset, ask };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("PromptTagPresetPanel", () => {
  it("gives only the user's own presets a checkbox", () => {
    const { wrapper } = mount_panel([record("r1", "Mine")]);
    expect(wrapper.findAll(".iw-rail-item").length).toBeGreaterThan(1);
    expect(wrapper.findAll('.iw-rail-item input[type="checkbox"]')).toHaveLength(1);
  });

  it("does not delete the new copy when the copy button is double-clicked", async () => {
    const { wrapper, save_asset, remove_asset } = mount_panel([]);
    await wrapper.find('[data-testid="clone-builtin-preset"]').trigger("click");
    await flushPromises();
    await wrapper.find('[data-testid="delete-tag-preset"]').trigger("click");
    expect(save_asset).toHaveBeenCalledOnce();
    expect(remove_asset).not.toHaveBeenCalled();
  });

  it("reports a copy that could not be saved", async () => {
    const { wrapper } = mount_panel(
      [],
      vi.fn(() => Promise.reject(new Error("disk full"))),
    );
    await wrapper.find('[data-testid="clone-builtin-preset"]').trigger("click");
    await flushPromises();
    expect(useToastStore().toasts.map((toast) => toast.tone)).toEqual(["error"]);
    expect(wrapper.find('[data-testid="clone-builtin-preset"]').exists()).toBe(true);
  });

  it("asks before another preset replaces unsaved edits", async () => {
    const { wrapper, ask } = mount_panel([record("r1", "Mine"), record("r2", "Other")]);
    const name = () => wrapper.find<HTMLInputElement>('[data-testid="asset-editor"] input').element;
    await wrapper.find('[data-testid="asset-editor"] input').setValue("Edited");
    await wrapper.findAll(".iw-rail-item")[1]?.trigger("click");
    expect(name().value).toBe("Edited");

    await flushPromises();
    ask.mock.calls[0]?.[0]();
    await flushPromises();
    expect(name().value).toBe("Other");
  });

  it("opens the next preset after the open one was deleted", async () => {
    const records = [record("r1", "Mine"), record("r2", "Other")];
    const { wrapper, remove_asset } = mount_panel(records);
    remove_asset.mockImplementation(() => wrapper.setProps({ records: records.slice(1) }));
    await wrapper.find('[data-testid="delete-tag-preset"]').trigger("click");
    await flushPromises();
    expect(wrapper.find<HTMLInputElement>('[data-testid="asset-editor"] input').element.value).toBe(
      "Other",
    );
  });
});
