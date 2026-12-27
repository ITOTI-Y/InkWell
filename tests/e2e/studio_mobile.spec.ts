import { expect, test } from "@playwright/test";
import {
  goto_studio,
  navigate_to_route,
  MOBILE_LARGE,
  MOBILE_SMALL,
} from "./studio_harness_utils.js";

for (const viewport of [MOBILE_SMALL, MOBILE_LARGE]) {
  test.describe(viewport.name, () => {
    test.use({ hasTouch: true, isMobile: true });
    test.beforeEach(async ({ page }) => {
      await goto_studio(page, { viewport, locale: "zh-CN", scenario: "large" });
    });
    test("character list uses the available height and returns from the last item", async ({
      page,
    }) => {
      await navigate_to_route(page, "library", "zh-CN");
      const list = page.locator('.iw-rail-body[role="listbox"]');
      await expect(list.getByRole("option")).toHaveCount(17);
      await expect(page.getByTestId("asset-editor")).toBeHidden();
      const count = await list.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [...el.querySelectorAll("[role=option]")].filter((row) => {
          const r = row.getBoundingClientRect();
          return r.top >= box.top && r.bottom <= box.bottom;
        }).length;
      });
      expect(count).toBeGreaterThanOrEqual(4);
      await list.getByRole("option").last().tap();
      await expect(page.getByTestId("asset-editor")).toBeVisible();
      await expect(list).toBeHidden();
      await page.locator(".iw-drawer-bar button").first().tap();
      await expect(list).toBeVisible();
      await expect(list.getByRole("option").last()).toBeInViewport();
    });
    test("virtual gallery mounts tiles after scrolling inside the shadow root", async ({
      page,
    }) => {
      await navigate_to_route(page, "gallery", "zh-CN");
      const canvas = page.locator(".iw-gallery-canvas");
      await expect(canvas.getByRole("listitem").first()).toBeVisible();
      for (const offset of [2500, 100000, 0]) {
        const position = await canvas.evaluate((el, y) => {
          el.scrollTop = y;
          return el.scrollTop;
        }, offset);
        expect(position).toBeGreaterThanOrEqual(Math.min(offset, 2500));
        await expect
          .poll(
            () =>
              canvas.evaluate((el) => {
                const box = el.getBoundingClientRect();
                return [...el.querySelectorAll("[role=listitem] img")].some((img) => {
                  const r = img.getBoundingClientRect();
                  return (
                    r.top < box.bottom &&
                    r.bottom > box.top &&
                    (img as HTMLImageElement).naturalWidth > 0
                  );
                });
              }),
            { timeout: 5000 },
          )
          .toBe(true);
      }
    });
    test("tapping a checkbox or switch keeps the settings page in place", async ({ page }) => {
      await navigate_to_route(page, "settings", "zh-CN");
      const settings = page.getByTestId("settings-view");
      const shell = settings.locator(".iw-split");

      await settings.getByRole("tab", { name: "翻译" }).tap();
      const source = page.getByTestId("community-vocab-source").nth(1);
      await source.locator(".iw-check-label").tap();
      await expect(source.getByRole("checkbox")).toBeChecked();
      await expect(source).toBeInViewport();
      expect(await shell.evaluate((el) => el.scrollTop)).toBe(0);

      await settings.getByRole("tab", { name: "插图" }).tap();
      const toggle = settings.locator(".iw-switch-row:visible").last();
      await toggle.tap();
      await expect(toggle).toBeInViewport();
      expect(await shell.evaluate((el) => el.scrollTop)).toBe(0);
    });
    test("archive and source headers retain readable lines", async ({ page }) => {
      await navigate_to_route(page, "settings", "zh-CN");
      const settings = page.getByTestId("settings-view");
      await settings.getByRole("tab", { name: "通用" }).tap();
      const header = page.getByTestId("data-settings").locator(".iw-card-head");
      await expect(header).toBeVisible();
      expect(await header.evaluate((el) => el.clientHeight)).toBeLessThan(220);
      await settings.getByRole("tab", { name: "翻译" }).tap();
      const sources = page.getByTestId("community-vocab-source");
      await expect(sources).toHaveCount(4);
      await expect(sources.first().locator("p")).toHaveCSS("word-break", "normal");
      expect(
        await sources.evaluateAll((items) =>
          items.every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
      ).toBe(true);
    });
  });
}
