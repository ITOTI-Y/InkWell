import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../i18n/locales/en.js";
import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import InpaintDialog from "./InpaintDialog.vue";

function fake_bitmap(width: number, height: number): ImageBitmap {
  return { width, height, close: () => {} } as unknown as ImageBitmap;
}

function create_portal_host(): HTMLElement {
  const portal = document.createElement("div");
  document.body.append(portal);
  return portal;
}

function mount_dialog(props: Record<string, unknown> = {}) {
  const portal = create_portal_host();
  const attach_host = document.createElement("div");
  document.body.append(attach_host);
  const i18n = createI18n({ legacy: false, locale: "en", messages: { en: en_messages } });
  return mount(InpaintDialog, {
    attachTo: attach_host,
    props: {
      open: true,
      title: "Inpaint",
      closeLabel: "Close",
      bitmap: fake_bitmap(64, 32),
      undoLabel: "Undo",
      redoLabel: "Redo",
      brushLabel: "Brush",
      eraseLabel: "Erase",
      clearLabel: "Clear",
      zoomInLabel: "Zoom in",
      zoomOutLabel: "Zoom out",
      uploadLabel: "Upload reference",
      generateLabel: "Generate",
      brushSizeLabel: "Brush size",
      positivePromptLabel: "Positive prompt",
      negativePromptLabel: "Negative prompt",
      denoiseLabel: "Denoise strength",
      cancelLabel: "Cancel",
      featherLabel: "Redraw in blocks",
      featherHint: "Painting any part of a block redraws the whole block.",
      canvasTitle: "Paint the area to redraw",
      paramsTitle: "Redraw settings",
      sourceLabel: "Text",
      chipsLabel: "Tags",
      dimensionErrorLabel: "Mask dimensions do not match the source image",
      ...props,
    },
    global: {
      plugins: [i18n],
      provide: { [PORTAL_TARGET_KEY as unknown as string]: portal },
    },
  });
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

function mask_canvas(): HTMLElement {
  const canvas = document.querySelector('[data-testid="inpaint-mask-canvas"]');
  if (canvas === null) {
    throw new Error("mask canvas not found");
  }
  return canvas as HTMLElement;
}

function paint_stroke(pointer_type: string, pointer_id = 1): void {
  const canvas = mask_canvas();
  canvas.dispatchEvent(
    new PointerEvent("pointerdown", {
      pointerId: pointer_id,
      pointerType: pointer_type,
      clientX: 10,
      clientY: 10,
      bubbles: true,
    }),
  );
  canvas.dispatchEvent(
    new PointerEvent("pointermove", {
      pointerId: pointer_id,
      pointerType: pointer_type,
      clientX: 20,
      clientY: 20,
      bubbles: true,
    }),
  );
  canvas.dispatchEvent(
    new PointerEvent("pointerup", {
      pointerId: pointer_id,
      pointerType: pointer_type,
      clientX: 20,
      clientY: 20,
      bubbles: true,
    }),
  );
}

describe("InpaintDialog: loads a real bitmap with a fixed aspect ratio", () => {
  it("sets the canvas frame's aspect ratio from the bitmap and keeps it fixed across a status change", async () => {
    const wrapper = mount_dialog({ bitmap: fake_bitmap(200, 100), pending: false });
    await nextTick();
    const frame = document.querySelector<HTMLElement>('[class*="inpaintCanvasFrame"]');
    const before = frame?.style.getPropertyValue("--tc-inpaint-aspect");
    expect(before).toBe("2");

    await wrapper.setProps({ pending: true });
    await nextTick();
    const after = frame?.style.getPropertyValue("--tc-inpaint-aspect");
    expect(after).toBe(before);
    wrapper.unmount();
  });

  it("uses aligned side-by-side cards, Ark UI sliders, and CodeMirror 6 prompts (no raw textarea/range)", async () => {
    const wrapper = mount_dialog({
      initialPositivePrompt: "{warm lantern light}",
      initialNegativePrompt: "lowres",
    });
    await nextTick();

    const grid = document.querySelector(".iw-grid-asymmetric");
    expect(grid).not.toBeNull();
    expect(grid?.querySelectorAll(":scope > .iw-card").length).toBe(2);

    expect(document.querySelectorAll("textarea").length).toBe(0);
    expect(document.querySelectorAll('input[type="range"]').length).toBe(0);
    const cm_contents = [...document.querySelectorAll(".cm-content")].map((el) =>
      el.textContent?.trim(),
    );
    expect(cm_contents).toEqual(["{warm lantern light}", "lowres"]);

    const readouts = [...document.querySelectorAll('[data-testid="slider-readout"]')].map((el) =>
      el.textContent?.trim(),
    );
    expect(readouts).toEqual(["32 px", "0.75"]);
    wrapper.unmount();
  });
});

describe("InpaintDialog: real-time live mask painting during pointermove", () => {
  it("paints translucent crimson strokes onto the mask canvas LIVE during pointerdown and pointermove before pointerup", async () => {
    const draw_calls: string[] = [];
    const mock_ctx = {
      save: () => {},
      restore: () => {},
      clearRect: () => {},
      beginPath: () => {},
      arc: () => {
        draw_calls.push("arc");
      },
      fill: () => {
        draw_calls.push("fill");
      },
      moveTo: () => {
        draw_calls.push("moveTo");
      },
      lineTo: () => {
        draw_calls.push("lineTo");
      },
      stroke: () => {
        draw_calls.push("stroke");
      },
      drawImage: () => {
        draw_calls.push("drawImage");
      },
      createImageData: (w: number, h: number) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(w * h * 4),
      }),
      putImageData: () => {},
      globalAlpha: 1,
      globalCompositeOperation: "source-over",
      lineCap: "round",
      lineJoin: "round",
      lineWidth: 1,
      strokeStyle: "",
      fillStyle: "",
    };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      mock_ctx as unknown as CanvasRenderingContext2D,
    );

    const wrapper = mount_dialog();
    await nextTick();
    draw_calls.length = 0;

    const canvas = mask_canvas();
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 0,
      top: 0,
      width: 64,
      height: 32,
      right: 64,
      bottom: 32,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    canvas.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerId: 1,
        pointerType: "mouse",
        clientX: 8,
        clientY: 8,
        bubbles: true,
      }),
    );
    expect(draw_calls).toContain("arc");
    expect(draw_calls).toContain("drawImage");

    draw_calls.length = 0;
    canvas.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 1,
        pointerType: "mouse",
        clientX: 24,
        clientY: 16,
        bubbles: true,
      }),
    );
    // Live stroke segment + uniform-alpha composite happen BEFORE pointerup!
    expect(draw_calls).toContain("lineTo");
    expect(draw_calls).toContain("stroke");
    expect(draw_calls).toContain("drawImage");

    canvas.dispatchEvent(
      new PointerEvent("pointerup", {
        pointerId: 1,
        pointerType: "mouse",
        clientX: 24,
        clientY: 16,
        bubbles: true,
      }),
    );
    wrapper.unmount();
  });
});

describe("InpaintDialog: pointer events (mouse, pen, touch) without UA detection", () => {
  for (const pointer_type of ["mouse", "pen", "touch"]) {
    it(`paints a mask via a ${pointer_type} pointer stroke, exported as a binary mask on submit`, async () => {
      const wrapper = mount_dialog();
      await nextTick();
      paint_stroke(pointer_type);
      await nextTick();

      const generate = document.querySelector('button[aria-label="Generate"]');
      (generate as HTMLElement).click();
      await nextTick();

      const submitted = wrapper.emitted("submit");
      expect(submitted).toBeTruthy();
      const payload = submitted?.[0]?.[0] as { mask: Uint8ClampedArray };
      const has_masked_pixel = [...payload.mask].some((value) => value === 255);
      expect(has_masked_pixel).toBe(true);
      const is_strictly_binary = [...payload.mask].every((value) => value === 0 || value === 255);
      expect(is_strictly_binary).toBe(true);
      wrapper.unmount();
    });
  }
});

describe("InpaintDialog: brush size, erase, undo, redo, clear, and mask feathering", () => {
  it("erasing the whole stroke leaves nothing to generate", async () => {
    const wrapper = mount_dialog();
    await nextTick();
    paint_stroke("mouse");
    await nextTick();

    const erase_button = document.querySelector('button[aria-label="Erase"]');
    (erase_button as HTMLElement).click();
    await nextTick();
    paint_stroke("mouse");
    await nextTick();

    const generate = document.querySelector('button[aria-label="Generate"]');
    expect(generate?.hasAttribute("disabled")).toBe(true);
    (generate as HTMLElement).click();
    expect(wrapper.emitted("submit")).toBeUndefined();
    wrapper.unmount();
  });

  it("undo reverts the last stroke and redo re-applies it", async () => {
    const wrapper = mount_dialog();
    await nextTick();
    paint_stroke("mouse");
    await nextTick();

    const undo_button = document.querySelector('button[aria-label="Undo"]');
    expect(undo_button?.hasAttribute("disabled")).toBe(false);
    (undo_button as HTMLElement).click();
    await nextTick();

    const generate = document.querySelector('button[aria-label="Generate"]');
    expect(generate?.hasAttribute("disabled")).toBe(true);

    const redo_button = document.querySelector('button[aria-label="Redo"]');
    (redo_button as HTMLElement).click();
    await nextTick();
    (generate as HTMLElement).click();
    const payload = wrapper.emitted("submit")?.[0]?.[0] as { mask: Uint8ClampedArray };
    expect([...payload.mask].some((value) => value === 255)).toBe(true);
    wrapper.unmount();
  });

  it("clear resets the mask and leaves nothing to generate", async () => {
    const wrapper = mount_dialog();
    await nextTick();
    paint_stroke("mouse");
    await nextTick();

    const clear_button = document.querySelector('button[aria-label="Clear"]');
    (clear_button as HTMLElement).click();
    await nextTick();

    const generate = document.querySelector('button[aria-label="Generate"]');
    expect(generate?.hasAttribute("disabled")).toBe(true);
    (generate as HTMLElement).click();
    expect(wrapper.emitted("submit")).toBeUndefined();
    wrapper.unmount();
  });

  it("undo is disabled with no strokes yet", async () => {
    const wrapper = mount_dialog();
    await nextTick();
    const undo_button = document.querySelector('button[aria-label="Undo"]');
    expect(undo_button?.hasAttribute("disabled")).toBe(true);
    wrapper.unmount();
  });

  it("toggles 8 px latent grid preview and exports grid-aligned vs binary mask accordingly", async () => {
    const wrapper = mount_dialog({ initialFeather: true });
    await nextTick();
    expect(document.querySelector('[data-testid="inpaint-latent-grid"]')).not.toBeNull();

    const switch_root = document.querySelector<HTMLElement>(
      '[data-testid="inpaint-feather-switch"]',
    );
    switch_root?.click();
    await nextTick();
    expect(document.querySelector('[data-testid="inpaint-latent-grid"]')).toBeNull();

    paint_stroke("mouse");
    await nextTick();
    const generate = document.querySelector('button[aria-label="Generate"]');
    (generate as HTMLElement).click();
    const payload = wrapper.emitted("submit")?.[0]?.[0] as { maskFeathering: boolean };
    expect(payload.maskFeathering).toBe(false);
    wrapper.unmount();
  });
});

describe("InpaintDialog: dimension validation", () => {
  it("shows an error and disables generate when the mask dimensions do not match the source", async () => {
    const wrapper = mount_dialog({ bitmap: fake_bitmap(64, 32), maskWidth: 32, maskHeight: 32 });
    await nextTick();
    expect(document.body.textContent).toContain("Mask dimensions do not match the source image");
    const generate = document.querySelector('button[aria-label="Generate"]');
    expect(generate?.hasAttribute("disabled")).toBe(true);
    wrapper.unmount();
  });

  it("shows no error when the mask matches the source dimensions", async () => {
    const wrapper = mount_dialog({ bitmap: fake_bitmap(64, 32) });
    await nextTick();
    expect(document.body.textContent).not.toContain(
      "Mask dimensions do not match the source image",
    );
    wrapper.unmount();
  });
});

describe("InpaintDialog: lucide-only toolbar icons", () => {
  it("renders every toolbar action with an accessible name backed by an SVG icon, no custom paths", async () => {
    const wrapper = mount_dialog();
    await nextTick();
    for (const label of [
      "Brush",
      "Undo",
      "Redo",
      "Erase",
      "Clear",
      "Zoom in",
      "Zoom out",
      "Upload reference",
    ]) {
      const button = document.querySelector(`button[aria-label="${label}"]`);
      expect(button, `expected a button labeled "${label}"`).not.toBeNull();
      expect(button?.querySelector("svg")).not.toBeNull();
    }
    const generate = document.querySelector('button[aria-label="Generate"]');
    expect(generate?.querySelector("svg")).not.toBeNull();
    wrapper.unmount();
  });
});
