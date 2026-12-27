import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../i18n/locales/en.js";
import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import { PORTAL_TARGET_KEY, SHADOW_ROOT_KEY } from "../contracts/portal_keys.js";
import AppCollapsible from "./AppCollapsible.vue";
import AppInput from "./AppInput.vue";
import AppPopover from "./AppPopover.vue";
import AppSlider from "./AppSlider.vue";
import AppTabs from "./AppTabs.vue";
import ToastHost from "./ToastHost.vue";
import JsonCodeEditor from "./editors/JsonCodeEditor.vue";
import PromptCodeEditor from "./editors/PromptCodeEditor.vue";
import RegexCodeEditor from "./editors/RegexCodeEditor.vue";
import CrudRail from "./layout/CrudRail.vue";
import EntityInspector from "./layout/EntityInspector.vue";
import PageHeader from "./layout/PageHeader.vue";
import SectionCard from "./layout/SectionCard.vue";
import SplitWorkspace from "./layout/SplitWorkspace.vue";

function make_i18n() {
  return createI18n({ legacy: false, locale: "en", messages: { en: en_messages } });
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("New Ark UI shared controls", () => {
  it("AppInput emits string updates in both single-line and multiline modes", async () => {
    const single = mount(AppInput, { props: { modelValue: "hello", placeholder: "Type" } });
    await single.get("input").setValue("world");
    expect(single.emitted("update:modelValue")?.[0]).toEqual(["world"]);

    const multi = mount(AppInput, { props: { modelValue: "a", multiline: true, rows: 4 } });
    await multi.get("textarea").setValue("line1\nline2");
    expect(multi.emitted("update:modelValue")?.[0]).toEqual(["line1\nline2"]);
  });

  it("AppSlider renders live formatted numeric readout badge", () => {
    const wrapper = mount(AppSlider, {
      props: { modelValue: 0.65, min: 0, max: 1, step: 0.05, decimals: 2, label: "Strength" },
    });
    expect(wrapper.get('[data-testid="slider-readout"]').text()).toBe("0.65");
    expect(wrapper.text()).toContain("Strength");
  });

  it("AppTabs switches tabs and displays optional live counts", async () => {
    const wrapper = mount(AppTabs, {
      props: {
        modelValue: "characters",
        items: [
          { value: "characters", label: "Characters", count: 4 },
          { value: "outfits", label: "Outfits", count: 7 },
        ],
      },
    });
    expect(wrapper.text()).toContain("Characters");
    expect(wrapper.text()).toContain("7");
    const buttons = wrapper.findAll('[role="tab"]');
    await buttons[1]?.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["outfits"]);
  });

  it("AppCollapsible toggles open state cleanly", async () => {
    const wrapper = mount(AppCollapsible, {
      props: { title: "Advanced", subtitle: "Optional tuning", badge: "4 items" },
      slots: { default: '<p class="inner-content">Details</p>' },
    });
    const trigger = wrapper.get("button");
    expect(trigger.attributes("aria-expanded")).toBe("false");
    await trigger.trigger("click");
    expect(trigger.attributes("aria-expanded")).toBe("true");
    expect(wrapper.text()).toContain("Details");
  });

  it("AppPopover portals content into PORTAL_TARGET_KEY", async () => {
    const portal = document.createElement("div");
    document.body.append(portal);
    const wrapper = mount(AppPopover, {
      props: { contentTestId: "demo-popover" },
      slots: {
        trigger: '<button type="button" id="pop-btn">Open</button>',
        default: "<p>Popover body</p>",
      },
      global: { provide: { [PORTAL_TARGET_KEY as symbol]: portal } },
      attachTo: document.body,
    });
    await wrapper.get("#pop-btn").trigger("click");
    await flushPromises();
    expect(portal.querySelector('[data-testid="demo-popover"]')?.textContent).toContain(
      "Popover body",
    );
    wrapper.unmount();
  });

  it("ToastHost executes Undo action at most once", async () => {
    const portal = document.createElement("div");
    document.body.append(portal);
    const undo = vi.fn();
    const wrapper = mount(ToastHost, {
      props: {
        viewportLabel: "Notifications",
        announceLabel: "Notification",
        closeLabel: "Close",
        toasts: [
          { id: "1", title: "One" },
          { id: "4", title: "Deleted 3 items", action: { label: "Undo", run: undo } },
        ],
      },
      global: { provide: { [PORTAL_TARGET_KEY as symbol]: portal } },
    });
    await nextTick();
    expect(portal.querySelectorAll(".iw-toast")).toHaveLength(2);
    const undo_btn = [...portal.querySelectorAll("button")].find(
      (btn) => btn.textContent?.trim() === "Undo",
    );
    undo_btn?.click();
    undo_btn?.click();
    expect(undo).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("dismiss")?.[0]).toEqual(["4"]);
    wrapper.unmount();
  });
});

describe("Shared layout and CRUD primitives", () => {
  it("PageHeader and SectionCard render semantic headers, badges, and slots", () => {
    const header = mount(PageHeader, {
      props: {
        title: "Providers",
        subtitle: "Manage services",
        badge: "5 active",
        badgeVariant: "success",
      },
      slots: { actions: "<button>Add</button>" },
    });
    expect(header.find(".iw-page-title").text()).toBe("Providers");
    expect(header.find(".iw-badge--success").text()).toBe("5 active");

    const card = mount(SectionCard, {
      props: { title: "General", subtitle: "Workspace defaults" },
      slots: { default: "<p>Body</p>", footer: "<button>Save</button>" },
    });
    expect(card.classes()).toContain("iw-card");
    expect(card.find(".iw-card-body").text()).toContain("Body");
    expect(card.find(".iw-card-foot").text()).toContain("Save");
  });

  it("SplitWorkspace emits back and closes mobile detail drawer", async () => {
    const wrapper = mount(SplitWorkspace, {
      props: { detailOpen: true, detailTitle: "Character A" },
      slots: { rail: "<div>Rail</div>", default: "<div>Detail</div>", dock: "<div>Dock</div>" },
      global: { plugins: [make_i18n()] },
    });
    expect(wrapper.find(".iw-split").classes()).toContain("is-detail-open");
    await wrapper.get(".iw-drawer-bar button").trigger("click");
    expect(wrapper.emitted("update:detailOpen")?.[0]).toEqual([false]);
    expect(wrapper.emitted("back")).toHaveLength(1);
    expect(wrapper.find(".iw-sticky-dock").text()).toContain("Dock");
  });

  it("CrudRail supports search, selection, batch toolbar, and Alt+Arrow reorder", async () => {
    const wrapper = mount(CrudRail, {
      props: {
        title: "Characters",
        items: [
          { id: "c1", title: "Alice", subtitle: "Global" },
          { id: "c2", title: "Bob", subtitle: "Chat" },
        ],
        selectedId: "c1",
        checkedIds: ["c1"],
        selectable: true,
        reorderable: true,
        newLabel: "New",
      },
      slots: {
        "batch-actions": '<button id="batch-del">Delete selected</button>',
      },
      global: { plugins: [make_i18n()] },
    });
    expect(wrapper.find("#batch-del").exists()).toBe(true);
    await wrapper.get('input[type="search"]').setValue("Al");
    expect(wrapper.emitted("update:searchQuery")?.[0]).toEqual(["Al"]);

    const rows = wrapper.findAll('[role="option"]');
    await rows[1]?.trigger("click");
    expect(wrapper.emitted("select")?.[0]).toEqual(["c2"]);

    await rows[1]?.trigger("keydown", { key: "ArrowUp", altKey: true });
    expect(wrapper.emitted("move")?.[0]).toEqual(["c2", "up"]);
  });

  it("EntityInspector opens cleanly and closes on Escape", async () => {
    const wrapper = mount(EntityInspector, {
      props: { open: true, title: "Image details", width: 380 },
      slots: { default: "<p>Metadata</p>", footer: "<button>Redraw</button>" },
      global: { plugins: [make_i18n()] },
      attachTo: document.body,
    });
    expect(wrapper.find(".iw-inspector").classes()).toContain("is-open");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("close")).toHaveLength(1);
    wrapper.unmount();
  });
});

describe("CodeMirror 6 editors", () => {
  it("PromptCodeEditor mounts CodeMirror 6 in ShadowRoot, decorates Danbooru syntax, switches to Chips, and invokes translate/reading", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    const mount_el = document.createElement("div");
    const portal_el = document.createElement("div");
    shadow.append(mount_el, portal_el);

    const translator: PromptTranslator = {
      to_tags: vi.fn(async () => "rainy street, silver hair"),
      read_in_chinese: vi.fn(async () => "雨夜街道，银发"),
      suggest: vi.fn(async () => []),
      prepare: vi.fn(async () => {}),
    };

    const wrapper = mount(PromptCodeEditor, {
      props: {
        modelValue: "{1girl}, <lora:ink:0.7>, solo",
        label: "Positive",
        translator,
      },
      attachTo: mount_el,
      global: {
        plugins: [make_i18n()],
        provide: {
          [SHADOW_ROOT_KEY as symbol]: shadow,
          [PORTAL_TARGET_KEY as symbol]: portal_el,
        },
      },
    });
    await nextTick();

    expect(wrapper.find(".cm-editor").exists()).toBe(true);
    expect(wrapper.find(".iw-syn-weight-hi").exists()).toBe(true);
    expect(wrapper.find(".iw-syn-lora").exists()).toBe(true);

    await wrapper.get('[data-testid="translate-to-tags"]').trigger("click");
    await flushPromises();
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["rainy street, silver hair"]);

    await wrapper.get('[data-testid="read-in-chinese"]').trigger("click");
    await flushPromises();
    expect(wrapper.find(".iw-cm-check-drawer").text()).toContain("雨夜街道，银发");

    const tabs = wrapper.findAll('[role="tab"]');
    await tabs[1]?.trigger("click");
    await nextTick();
    expect(wrapper.findAll(".iw-cm-tag-chip")).toHaveLength(3);
    wrapper.unmount();
  });

  it("JsonCodeEditor validates JSON live and formats valid documents", async () => {
    const wrapper = mount(JsonCodeEditor, {
      props: {
        modelValue: '{"a":1,"b":true}',
        label: "Workflow JSON",
        validLabel: "JSON",
        invalidLabel: "Invalid",
        formatLabel: "Format",
      },
      global: { plugins: [make_i18n()] },
      attachTo: document.body,
    });
    await nextTick();
    expect(wrapper.find(".cm-editor").exists()).toBe(true);
    expect(wrapper.get('[data-testid="json-validity"]').classes()).toContain("iw-badge--success");

    await wrapper.get("button").trigger("click");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(['{\n  "a": 1,\n  "b": true\n}']);

    await wrapper.setProps({ modelValue: "{broken" });
    await nextTick();
    expect(wrapper.get('[data-testid="json-validity"]').classes()).toContain("iw-badge--error");
    wrapper.unmount();
  });

  it("RegexCodeEditor highlights regex syntax and reports invalid patterns", async () => {
    const wrapper = mount(RegexCodeEditor, {
      props: {
        modelValue: "\\b(girl|boy)+\\b",
        flags: "gi",
        label: "Pattern",
        validLabel: "Valid",
        invalidLabel: "Invalid",
      },
      attachTo: document.body,
    });
    await nextTick();
    expect(wrapper.find(".cm-editor").exists()).toBe(true);
    expect(wrapper.find(".iw-syn-rx-escape").exists()).toBe(true);
    expect(wrapper.get('[data-testid="regex-validity"]').classes()).toContain("iw-badge--success");

    await wrapper.setProps({ modelValue: "[unclosed" });
    await nextTick();
    expect(wrapper.get('[data-testid="regex-validity"]').classes()).toContain("iw-badge--error");
    wrapper.unmount();
  });
});
