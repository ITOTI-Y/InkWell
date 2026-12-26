import { mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../i18n/locales/en.js";
import { useShellStore } from "../stores/index.js";
import FloatingStudioWindow from "./FloatingStudioWindow.vue";

function mount_window() {
  const pinia = createPinia();
  const i18n = createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    messages: { en: en_messages },
  });
  const host = document.createElement("div");
  document.body.append(host);

  const wrapper = mount(FloatingStudioWindow, {
    props: { label: "Inkwell" },
    slots: {
      default: '<div data-window-drag-handle style="height:56px">Header</div>',
    },
    global: { plugins: [pinia, i18n] },
    attachTo: host,
  });

  return { wrapper, pinia };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("FloatingStudioWindow", () => {
  it("toggles maximized class and removes resize handle when maximized", async () => {
    Object.defineProperty(window, "innerWidth", { value: 1440, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
    const { wrapper, pinia } = mount_window();
    const shell = useShellStore(pinia);

    expect(wrapper.find('[data-testid="window-resize-handle"]').exists()).toBe(true);
    expect(wrapper.classes()).not.toContain("iw-floating-window--maximized");

    shell.toggle_maximized();
    await nextTick();

    expect(wrapper.classes()).toContain("iw-floating-window--maximized");
    expect(wrapper.find('[data-testid="window-resize-handle"]').exists()).toBe(false);

    shell.toggle_maximized();
    await nextTick();
    expect(wrapper.classes()).not.toContain("iw-floating-window--maximized");
    expect(wrapper.find('[data-testid="window-resize-handle"]').exists()).toBe(true);
  });

  it("resizes window bounds from the corner handle and clamps within limits", async () => {
    Object.defineProperty(window, "innerWidth", { value: 1600, configurable: true });
    Object.defineProperty(window, "innerHeight", { value: 1000, configurable: true });
    const { wrapper, pinia } = mount_window();
    const shell = useShellStore(pinia);
    shell.set_window_bounds({ width: 900, height: 640, maximized: false }, false);
    await nextTick();

    const handle = wrapper.get('[data-testid="window-resize-handle"]');
    (handle.element as HTMLElement).setPointerCapture = vi.fn();
    (handle.element as HTMLElement).releasePointerCapture = vi.fn();
    (handle.element as HTMLElement).hasPointerCapture = vi.fn(() => true);

    handle.element.dispatchEvent(
      new PointerEvent("pointerdown", {
        isPrimary: true,
        button: 0,
        clientX: 900,
        clientY: 640,
        pointerId: 1,
        bubbles: true,
      }),
    );
    handle.element.dispatchEvent(
      new PointerEvent("pointermove", { clientX: 1020, clientY: 720, pointerId: 1 }),
    );
    handle.element.dispatchEvent(
      new PointerEvent("pointerup", { clientX: 1020, clientY: 720, pointerId: 1 }),
    );
    await nextTick();

    expect(shell.window_bounds.width).toBe(1020);
    expect(shell.window_bounds.height).toBe(720);
    expect(shell.window_bounds.maximized).toBe(false);
  });
});
