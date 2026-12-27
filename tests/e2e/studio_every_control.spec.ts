import { expect, test, type Page } from "@playwright/test";

import { goto_studio, MOBILE_LARGE, TAB_COUNT, type Viewport } from "./studio_harness_utils.js";

const DESKTOP: Viewport = { name: "desktop-1280x850", width: 1280, height: 850 };
const STEPS_PER_PAGE = 45;
/** Text that only appears when an error message or a value reaches the screen untranslated. */
const RAW_TEXT = /\bundefined\b|\bNaN\b|\[object |Failed to |TypeError|is not a |Cannot read/u;

interface Screen {
  readonly toasts: readonly string[];
  readonly raw_text: readonly string[];
  readonly scrolled_hidden: readonly string[];
  readonly lists_off_screen: number;
}

/** Two deletions of the same kind may each offer Undo; any other message is shown once. */
const UNDO = "撤销";

function new_items(earlier: readonly string[], now: readonly string[]): readonly string[] {
  const left = [...earlier];
  return now.filter((item) => {
    const index = left.indexOf(item);
    if (index !== -1) {
      left.splice(index, 1);
    }
    return index === -1;
  });
}

/** The same sequence for the same seed, so a failure can be repeated. */
function sequence(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1_103_515_245) + 12_345) >>> 0;
    return (state >>> 8) / 2 ** 24;
  };
}

function read_screen(page: Page): Promise<Screen> {
  return page.evaluate((raw_text_source) => {
    const raw_text = new RegExp(raw_text_source, "u");
    const root = document.getElementById("tavern-canvas-root")?.shadowRoot;
    if (!root) {
      throw new Error("The studio is gone");
    }
    const visible = [...root.querySelectorAll<HTMLElement>("*")].filter((element) =>
      element.checkVisibility(),
    );
    return {
      toasts: [...root.querySelectorAll<HTMLElement>(".iw-toast")].map((toast) => toast.innerText),
      raw_text: visible
        .filter((element) => element.closest(".cm-content") === null)
        .flatMap((element) => [...element.childNodes])
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent ?? "")
        .filter((text) => raw_text.test(text)),
      scrolled_hidden: visible
        .filter((element) => element.scrollTop > 0 || element.scrollLeft > 0)
        .filter((element) => {
          const style = getComputedStyle(element);
          return (
            (style.overflowY === "hidden" && element.scrollTop > 0) ||
            (style.overflowX === "hidden" && element.scrollLeft > 0)
          );
        })
        .map((element) => element.className),
      lists_off_screen: visible
        .filter((element) => element.matches(".iw-select-content"))
        .filter((element) => element.getBoundingClientRect().bottom <= 0).length,
    };
  }, RAW_TEXT.source);
}

/** Marks one of the controls that can be used now: those of the topmost dialog when one is open. */
function pick_control(page: Page, share: number): Promise<string | null> {
  return page.evaluate((position) => {
    const root = document.getElementById("tavern-canvas-root")?.shadowRoot;
    if (!root) {
      return null;
    }
    root.querySelector("[data-picked]")?.removeAttribute("data-picked");
    const dialog = [...root.querySelectorAll<HTMLElement>("[role=dialog], [role=alertdialog]")]
      .filter((element) => element.checkVisibility())
      .at(-1);
    const controls = [
      ...root.querySelectorAll<HTMLElement>(
        "button, [role=tab], [role=option], label.iw-check-row, label.iw-switch-row, input:not([type=file]), textarea",
      ),
    ].filter(
      (element) =>
        element.checkVisibility() &&
        element.getBoundingClientRect().width > 0 &&
        !element.matches(":disabled, [aria-disabled=true]") &&
        element.closest(".iw-topbar") === null &&
        (dialog === undefined ||
          dialog.contains(element) ||
          element.closest(".iw-toast, [role=listbox]") !== null),
    );
    const picked = controls[Math.floor(position * controls.length)];
    picked?.setAttribute("data-picked", "");
    return picked === undefined
      ? null
      : `${picked.tagName} ${picked.getAttribute("aria-label") ?? picked.innerText}`.slice(0, 60);
  }, share);
}

async function use_picked_control(page: Page, share: number): Promise<boolean> {
  const control = page.locator("[data-picked]");
  try {
    if (await control.evaluate((element) => element.matches("input, textarea"))) {
      await control.fill(["测试", "12", ""][Math.floor(share * 3)] ?? "", { timeout: 800 });
    } else {
      await control.click({ timeout: 800, clickCount: share < 0.2 ? 2 : 1 });
    }
    return true;
  } catch {
    // Covered by another layer, moved away, or not a field that takes this text.
    return false;
  }
}

for (const viewport of [DESKTOP, MOBILE_LARGE]) {
  for (let tab = 0; tab < TAB_COUNT; tab += 1) {
    test(`controls of page ${String(tab + 1)} behave on ${viewport.name}`, async ({ page }) => {
      const page_errors: string[] = [];
      page.on("pageerror", (error) => page_errors.push(error.message));
      const next = sequence(tab * 7 + viewport.width);
      await goto_studio(page, { viewport, locale: "zh-CN" });
      const navigation = page.locator(
        viewport === DESKTOP
          ? '[data-testid="studio-tabs"] button'
          : '[data-testid="studio-bottom-nav"] button',
      );
      await navigation.nth(tab).click();

      let earlier: readonly string[] = [];
      const steps: string[] = [];
      for (let step = 0; step < STEPS_PER_PAGE; step += 1) {
        const picked = await pick_control(page, next());
        if (picked === null) {
          await page.waitForTimeout(120);
          continue;
        }
        if (!(await use_picked_control(page, next()))) {
          continue;
        }
        steps.push(picked);
        await page.waitForTimeout(120);
        const screen = await read_screen(page);
        const added = new_items(earlier, screen.toasts);
        const plain = screen.toasts.filter((toast) => !toast.includes(UNDO));
        earlier = screen.toasts;
        const context = steps.slice(-5).join(" > ");
        expect(page_errors, context).toEqual([]);
        expect(new Set(plain).size, `repeated message after ${context}`).toBe(plain.length);
        expect(added.length, `${added.join(" | ")} after ${context}`).toBeLessThanOrEqual(1);
        expect(screen.raw_text, context).toEqual([]);
        expect(screen.scrolled_hidden, context).toEqual([]);
        expect(screen.lists_off_screen, context).toBe(0);
      }
      expect(steps.length).toBeGreaterThan(5);
    });
  }
}
