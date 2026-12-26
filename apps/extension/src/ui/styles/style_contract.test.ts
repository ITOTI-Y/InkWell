import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import postcss, { type Root } from "postcss";
import { beforeAll, describe, expect, it } from "vitest";

const main_css_path = resolve(import.meta.dirname, "main.css");

function collect_selector_tokens(root: Root, selector: string): Map<string, string> {
  const tokens = new Map<string, string>();
  root.walkRules((rule) => {
    const selectors = rule.selectors.map((item) => item.trim());
    if (!selectors.includes(selector)) {
      return;
    }
    rule.walkDecls((decl) => {
      if (decl.prop.startsWith("--iw-")) {
        tokens.set(decl.prop, decl.value.trim());
      }
    });
  });
  return tokens;
}

function merge_tokens(...maps: readonly Map<string, string>[]): Map<string, string> {
  const merged = new Map<string, string>();
  for (const map of maps) {
    for (const [key, value] of map) {
      merged.set(key, value);
    }
  }
  return merged;
}

function hex_to_rgb(hex: string): [number, number, number] {
  const normalized = hex.trim().replace("#", "");
  return [0, 2, 4].map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function channel_to_linear(channel: number): number {
  const s = channel / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relative_luminance(hex: string): number {
  const [r, g, b] = hex_to_rgb(hex);
  return (
    0.2126 * channel_to_linear(r) + 0.7152 * channel_to_linear(g) + 0.0722 * channel_to_linear(b)
  );
}

function contrast_ratio(hex_a: string, hex_b: string): number {
  const la = relative_luminance(hex_a);
  const lb = relative_luminance(hex_b);
  const [lighter, darker] = la >= lb ? [la, lb] : [lb, la];
  return (lighter + 0.05) / (darker + 0.05);
}

const AA_BODY_TEXT_RATIO = 4.5;

describe("style contract", () => {
  let root: Root;

  beforeAll(async () => {
    const content = await readFile(main_css_path, "utf8");
    root = postcss.parse(content, { from: main_css_path });
  });

  it("loads first-party Geist font from a relative local woff2 asset only", () => {
    const urls: string[] = [];
    root.walkAtRules("font-face", (at_rule) => {
      at_rule.walkDecls("src", (decl) => {
        for (const match of decl.value.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/giu)) {
          urls.push(match[1] ?? "");
        }
      });
    });
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(url).not.toMatch(/^(?:[a-z]+:)?\/\//iu);
      expect(url).not.toMatch(/^data:/iu);
      expect(url).toContain("geist_variable.woff2");
    }
  });

  it("disables nonessential transitions and animations under prefers-reduced-motion", () => {
    let found_transition = false;
    let found_animation = false;
    root.walkAtRules("media", (at_rule) => {
      if (!/prefers-reduced-motion\s*:\s*reduce/iu.test(at_rule.params)) {
        return;
      }
      at_rule.walkDecls((decl) => {
        if (/^transition(-duration)?$/iu.test(decl.prop)) {
          found_transition = true;
        }
        if (/^animation(-duration)?$/iu.test(decl.prop)) {
          found_animation = true;
        }
      });
    });
    expect(found_transition).toBe(true);
    expect(found_animation).toBe(true);
  });

  it("documents a distinct z-index scale as tokens", () => {
    const base_tokens = collect_selector_tokens(root, ":host");
    const z_values = [...base_tokens.entries()]
      .filter(([key]) => key.startsWith("--iw-z-"))
      .map(([, value]) => Number(value))
      .filter((value) => Number.isFinite(value));
    expect(z_values.length).toBeGreaterThanOrEqual(5);
    expect(new Set(z_values).size).toBe(z_values.length);
  });

  it("enforces equal-height alignment on all multi-column grids and flex-column cards", () => {
    const grid_selectors = [
      ".iw-grid-2",
      ".iw-grid-3",
      ".iw-grid-4",
      ".iw-grid-asymmetric",
      ".iw-grid-auto",
    ];
    for (const selector of grid_selectors) {
      let has_stretch = false;
      root.walkRules((rule) => {
        if (rule.selectors.includes(selector)) {
          rule.walkDecls("align-items", (decl) => {
            if (decl.value.trim() === "stretch") {
              has_stretch = true;
            }
          });
        }
      });
      expect(has_stretch, `${selector} must declare align-items: stretch`).toBe(true);
    }

    let card_flex = false;
    let card_col = false;
    let card_body_grow = false;
    root.walkRules((rule) => {
      if (rule.selectors.includes(".iw-card")) {
        rule.walkDecls("display", (decl) => {
          if (decl.value.trim() === "flex") card_flex = true;
        });
        rule.walkDecls("flex-direction", (decl) => {
          if (decl.value.trim() === "column") card_col = true;
        });
      }
      if (rule.selectors.includes(".iw-card-body")) {
        rule.walkDecls("flex", (decl) => {
          if (decl.value.trim() === "1 1 auto") card_body_grow = true;
        });
      }
    });
    expect(card_flex && card_col).toBe(true);
    expect(card_body_grow).toBe(true);
  });

  it("meets WCAG AA contrast (>= 4.5:1) across all 3 moods (atelier, mist, sage) in dark and light modes", () => {
    const base_dark = collect_selector_tokens(root, ":host");
    const atelier_light = merge_tokens(
      base_dark,
      collect_selector_tokens(root, ':host([data-color-mode="light"])'),
    );
    const mist_dark = merge_tokens(
      base_dark,
      collect_selector_tokens(root, ':host([data-mood="mist"])'),
    );
    const mist_light = merge_tokens(
      atelier_light,
      collect_selector_tokens(root, ':host([data-color-mode="light"][data-mood="mist"])'),
    );
    const sage_dark = merge_tokens(
      base_dark,
      collect_selector_tokens(root, ':host([data-mood="sage"])'),
    );
    const sage_light = merge_tokens(
      atelier_light,
      collect_selector_tokens(root, ':host([data-color-mode="light"][data-mood="sage"])'),
    );

    const palettes: readonly [string, Map<string, string>][] = [
      ["atelier-dark", base_dark],
      ["atelier-light", atelier_light],
      ["mist-dark", mist_dark],
      ["mist-light", mist_light],
      ["sage-dark", sage_dark],
      ["sage-light", sage_light],
    ];

    const backgrounds = ["--iw-canvas", "--iw-surface", "--iw-raised", "--iw-sunken"] as const;
    const foregrounds = [
      "--iw-text",
      "--iw-text-secondary",
      "--iw-text-muted",
      "--iw-accent-text",
      "--iw-success",
      "--iw-warning",
      "--iw-error",
    ] as const;

    for (const [palette_name, tokens] of palettes) {
      for (const fg of foregrounds) {
        const fg_hex = tokens.get(fg);
        expect(fg_hex, `${palette_name} missing ${fg}`).toMatch(/^#[0-9a-f]{6}$/iu);
        for (const bg of backgrounds) {
          const bg_hex = tokens.get(bg);
          expect(bg_hex, `${palette_name} missing ${bg}`).toMatch(/^#[0-9a-f]{6}$/iu);
          const ratio = contrast_ratio(fg_hex ?? "", bg_hex ?? "");
          expect(
            ratio,
            `${palette_name}: ${fg} (${fg_hex}) on ${bg} (${bg_hex}) = ${ratio.toFixed(2)}`,
          ).toBeGreaterThanOrEqual(AA_BODY_TEXT_RATIO);
        }
      }

      const on_accent = tokens.get("--iw-on-accent");
      expect(on_accent, `${palette_name} missing --iw-on-accent`).toMatch(/^#[0-9a-f]{6}$/iu);
      for (const fill of ["--iw-accent-base", "--iw-accent-hover"] as const) {
        const fill_hex = tokens.get(fill);
        expect(fill_hex, `${palette_name} missing ${fill}`).toMatch(/^#[0-9a-f]{6}$/iu);
        const ratio = contrast_ratio(on_accent ?? "", fill_hex ?? "");
        expect(
          ratio,
          `${palette_name}: --iw-on-accent on ${fill} = ${ratio.toFixed(2)}`,
        ).toBeGreaterThanOrEqual(AA_BODY_TEXT_RATIO);
      }
    }
  });
});
