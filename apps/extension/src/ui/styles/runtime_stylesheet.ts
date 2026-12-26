import main_stylesheet from "./main.css?inline";

const ASSET_URL_MARKER_PATTERN = /__TAVERN_CANVAS_ASSET_URL__(.*?)__/gu;
const ROOT_SELECTOR_PATTERN = /(?<![\w-]):root(?![\w-])/gu;
const DUPLICATE_HOST_PATTERN = /:host\s*,\s*:host(?![(\w-])/gu;

export interface SplitShadowStylesheet {
  readonly shadow_css: string;
  readonly document_properties_css: string;
}

/** Replaces `renderBuiltUrl` asset markers with absolute URLs resolved from `import.meta.url`. */
export function resolve_asset_urls(css: string): string {
  return css.replaceAll(
    ASSET_URL_MARKER_PATTERN,
    (_match, relative_path: string) => new URL(relative_path, import.meta.url).href,
  );
}

const DOCUMENT_AT_RULES = ["@property", "@font-face"] as const;

function find_next_document_at_rule(
  css: string,
  from: number,
): { index: number; keyword: string } | null {
  let best_index = -1;
  let best_keyword = "";

  for (const keyword of DOCUMENT_AT_RULES) {
    let cursor = from;
    while (cursor < css.length) {
      const idx = css.indexOf(keyword, cursor);
      if (idx === -1) {
        break;
      }
      const prev = idx > 0 ? (css[idx - 1] ?? "") : "";
      const next = css[idx + keyword.length] ?? "";
      const valid_boundary =
        (prev === "" || !/[\w-]/u.test(prev)) && (next === "" || /[\s{]/u.test(next));
      if (valid_boundary) {
        if (best_index === -1 || idx < best_index) {
          best_index = idx;
          best_keyword = keyword;
        }
        break;
      }
      cursor = idx + keyword.length;
    }
  }

  return best_index === -1 ? null : { index: best_index, keyword: best_keyword };
}

/**
 * Extracts Tailwind v4 `@property` rules and `@font-face` declarations so `create_shadow_root.ts`
 * can register them in `document.head` (Chromium ignores both inside Shadow DOM stylesheets), and
 * rewrites standalone `:root` selectors to `:host` so `@theme` custom properties resolve in Shadow DOM.
 */
export function split_shadow_stylesheet(css: string): SplitShadowStylesheet {
  const hoisted: string[] = [];
  let shadow = "";
  let cursor = 0;

  while (cursor < css.length) {
    const found = find_next_document_at_rule(css, cursor);
    if (found === null) {
      shadow += css.slice(cursor);
      break;
    }

    shadow += css.slice(cursor, found.index);

    const open_brace = css.indexOf("{", found.index);
    if (open_brace === -1) {
      shadow += css.slice(found.index);
      break;
    }

    let depth = 1;
    let index = open_brace + 1;
    while (index < css.length && depth > 0) {
      const char = css[index];
      if (char === "{") {
        depth += 1;
      } else if (char === "}") {
        depth -= 1;
      }
      index += 1;
    }

    hoisted.push(css.slice(found.index, index).trim());
    cursor = index;
  }

  const normalized_shadow = shadow
    .replaceAll(ROOT_SELECTOR_PATTERN, ":host")
    .replaceAll(DUPLICATE_HOST_PATTERN, ":host");

  return {
    shadow_css: normalized_shadow,
    document_properties_css: hoisted.join("\n"),
  };
}

export const FIRST_PARTY_STYLESHEET = resolve_asset_urls(main_stylesheet);
