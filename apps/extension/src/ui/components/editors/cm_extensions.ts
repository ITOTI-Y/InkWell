import {
  autocompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from "@codemirror/autocomplete";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { type Extension, RangeSetBuilder } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  type ViewUpdate,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";

import type { TagSuggestion } from "../../../modules/translation/prompt_translator.js";

const CJK_PATTERN = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/u;

export function resolve_editor_root(
  container: HTMLElement,
  injected_root?: ShadowRoot | Document | null,
): ShadowRoot | Document {
  if (injected_root instanceof ShadowRoot) {
    return injected_root;
  }
  const root_node = container.getRootNode();
  if (root_node instanceof ShadowRoot) {
    return root_node;
  }
  return container.ownerDocument;
}

/** Keeps CodeMirror caret and layout synchronized when mobile virtual keyboards resize the visual viewport. */
export function bind_visual_viewport_measure(view: EditorView): () => void {
  const viewport = typeof window !== "undefined" ? window.visualViewport : null;
  if (!viewport) {
    return () => {
      // No visualViewport in this environment.
    };
  }
  const handle_resize = (): void => {
    view.requestMeasure();
  };
  viewport.addEventListener("resize", handle_resize);
  return () => {
    viewport.removeEventListener("resize", handle_resize);
  };
}

function build_regex_decorations(
  view: EditorView,
  pattern: RegExp,
  classify: (match: RegExpExecArray) => string | null,
): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  for (const { from, to } of view.visibleRanges) {
    const slice = view.state.doc.sliceString(from, to);
    pattern.lastIndex = 0;
    let match = pattern.exec(slice);
    while (match !== null) {
      if (match[0].length === 0) {
        pattern.lastIndex += 1;
        match = pattern.exec(slice);
        continue;
      }
      const css_class = classify(match);
      if (css_class !== null) {
        const start = from + match.index;
        builder.add(start, start + match[0].length, Decoration.mark({ class: css_class }));
      }
      match = pattern.exec(slice);
    }
  }
  return builder.finish();
}

function create_pattern_highlighter(
  factory: () => RegExp,
  classify: (match: RegExpExecArray) => string | null,
): Extension {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      constructor(view: EditorView) {
        this.decorations = build_regex_decorations(view, factory(), classify);
      }
      update(update: ViewUpdate): void {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = build_regex_decorations(update.view, factory(), classify);
        }
      }
    },
    { decorations: (plugin) => plugin.decorations },
  );
}

const DANBOORU_TOKEN_SOURCE =
  "<lora:[^<>\\n]+>|(?:-?\\d+(?:\\.\\d+)?::[^,\\n]+?::)|\\{+[^{}\\n]+?\\}+|\\[+[^\\[\\]\\n]+?\\]+|\\([^()\\n]+?:\\d+(?:\\.\\d+)?\\)|[\\u4e00-\\u9fff]+|[,()]";

const TEMPLATE_TOKEN_SOURCE = "\\{\\{[^{}\\n]+\\}\\}|^#{1,3}\\s[^\\n]+";

const REGEX_TOKEN_SOURCE =
  "(\\\\[dDwWsSbBntr0]|\\\\.)|(\\[(?:\\\\.|[^\\]])*\\])|(\\(\\?:|\\(\\?=|\\(\\?!|\\(|\\))|([*+?]|\\{\\d+(?:,\\d*)?\\})|([\\^$|])";

export function danbooru_highlighter(mode: "danbooru" | "template"): Extension {
  if (mode === "template") {
    return create_pattern_highlighter(
      () => new RegExp(TEMPLATE_TOKEN_SOURCE, "gmu"),
      (match) => (match[0].startsWith("{{") ? "iw-syn-var" : "iw-syn-weight-hi"),
    );
  }

  return create_pattern_highlighter(
    () => new RegExp(DANBOORU_TOKEN_SOURCE, "gu"),
    (match) => {
      const token = match[0];
      if (token.startsWith("<lora:")) {
        return "iw-syn-lora";
      }
      if (token.startsWith("{")) {
        return "iw-syn-weight-hi";
      }
      if (token.startsWith("[")) {
        return "iw-syn-weight-lo";
      }
      if (/^-?\d+(?:\.\d+)?::/u.test(token)) {
        const numeric = Number.parseFloat(token);
        return numeric >= 1 ? "iw-syn-weight-hi" : "iw-syn-weight-lo";
      }
      if (token.startsWith("(") && token.endsWith(")")) {
        const colon_idx = token.lastIndexOf(":");
        if (colon_idx !== -1) {
          const weight = Number.parseFloat(token.slice(colon_idx + 1, -1));
          if (Number.isFinite(weight)) {
            return weight >= 1 ? "iw-syn-weight-hi" : "iw-syn-weight-lo";
          }
        }
        return "iw-syn-punct";
      }
      if (/^[\u4e00-\u9fff]+$/u.test(token)) {
        return "iw-syn-zh";
      }
      return "iw-syn-punct";
    },
  );
}

export function regex_highlighter(): Extension {
  return create_pattern_highlighter(
    () => new RegExp(REGEX_TOKEN_SOURCE, "gu"),
    (match) => {
      if (match[1]) return "iw-syn-rx-escape";
      if (match[2]) return "iw-syn-rx-class";
      if (match[3] || match[5]) return "iw-syn-rx-group";
      if (match[4]) return "iw-syn-rx-quant";
      return null;
    },
  );
}

export function json_highlight_style(): Extension {
  return syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.propertyName, color: "var(--iw-syn-json-key)" },
      { tag: tags.string, color: "var(--iw-syn-json-str)" },
      { tag: tags.number, color: "var(--iw-syn-json-num)" },
      { tag: [tags.bool, tags.null], color: "var(--iw-syn-json-bool)" },
      { tag: [tags.punctuation, tags.brace, tags.squareBracket], color: "var(--iw-syn-punct)" },
    ]),
  );
}

/** Overrides CodeMirror's default light stylesheet injected into the Shadow Root. */
export function inkwell_cm_theme(): Extension {
  return EditorView.theme({
    "&": {
      backgroundColor: "transparent",
      color: "var(--iw-text)",
      fontFamily: "var(--iw-font-mono)",
      fontSize: "13px",
      lineHeight: "1.65",
    },
    "&.cm-focused": {
      outline: "none",
    },
    ".cm-content": {
      padding: "10px 12px",
      caretColor: "var(--iw-accent)",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "var(--iw-accent)",
    },
    ".cm-gutters": {
      backgroundColor: "var(--iw-sunken)",
      color: "var(--iw-text-muted)",
      borderRight: "1px solid var(--iw-hairline)",
      paddingRight: "4px",
    },
    ".cm-activeLine": {
      backgroundColor: "var(--iw-hover)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "var(--iw-hover)",
      color: "var(--iw-text-secondary)",
    },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
      {
        backgroundColor: "var(--iw-accent-ring)",
      },
    ".cm-placeholder": {
      color: "var(--iw-text-muted)",
      opacity: "0.72",
    },
    ".cm-tooltip": {
      borderRadius: "12px",
      backgroundColor: "var(--iw-glass-strong)",
      border: "1px solid var(--iw-border-hover)",
      boxShadow: "var(--iw-shadow-float)",
      color: "var(--iw-text)",
    },
    ".cm-tooltip-autocomplete > ul > li[aria-selected]": {
      backgroundColor: "var(--iw-accent-soft)",
      color: "var(--iw-accent-text)",
    },
  });
}

export function danbooru_autocomplete(
  suggest: (query: string) => Promise<readonly TagSuggestion[] | null>,
  format_count: (count: number) => string,
): Extension {
  const source = async (context: CompletionContext): Promise<CompletionResult | null> => {
    const line = context.state.doc.lineAt(context.pos);
    const before = line.text.slice(0, context.pos - line.from);
    const sep_index = Math.max(before.lastIndexOf(","), before.lastIndexOf("，"));
    const raw_segment = before.slice(sep_index + 1);
    const leading_spaces = raw_segment.length - raw_segment.trimStart().length;
    const raw_query = raw_segment.trim();
    const cleaned_query = raw_query.replace(/^[{[(]+/u, "").trim();

    if (cleaned_query === "") {
      return null;
    }
    const long_enough = CJK_PATTERN.test(cleaned_query)
      ? cleaned_query.length >= 1
      : cleaned_query.length >= 2;
    if (!context.explicit && !long_enough) {
      return null;
    }

    const results = await suggest(cleaned_query);
    if (!results || results.length === 0) {
      return null;
    }

    const prefix_len = raw_query.length - cleaned_query.length;
    const from = line.from + sep_index + 1 + leading_spaces + prefix_len;
    const options: Completion[] = results.map((item) => {
      const count_label = format_count(item.popularity);
      return {
        label: item.tag,
        detail: item.translation ? `${item.translation} · ${count_label}` : count_label,
        type: "keyword",
        apply: item.tag,
      };
    });

    return {
      from,
      options,
      filter: false,
    };
  };

  return autocompletion({
    override: [source],
    activateOnTyping: true,
    defaultKeymap: true,
    maxRenderedOptions: 10,
  });
}

const TAG_SEPARATOR = /[,，\n]/u;
const OPENING = "{[(<";
const CLOSING = "}])>";

/** Commas inside a weighted group, such as `{a, b}` or `1.2::a, b::`, do not separate tags. */
function split_tags(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let in_weight = false;
  let start = 0;
  for (let index = 0; index < value.length; index += 1) {
    const character = value.charAt(index);
    if (OPENING.includes(character)) {
      depth += 1;
    } else if (CLOSING.includes(character)) {
      depth -= 1;
    } else if (value.startsWith("::", index)) {
      in_weight = !in_weight && /-?\d+(?:\.\d+)?$/u.test(value.slice(start, index));
      index += 1;
    } else if (TAG_SEPARATOR.test(character) && depth === 0 && !in_weight) {
      parts.push(value.slice(start, index));
      start = index + 1;
    }
  }
  return depth === 0 && !in_weight ? [...parts, value.slice(start)] : value.split(TAG_SEPARATOR);
}

export function parse_danbooru_tags(value: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of split_tags(value)) {
    const trimmed = part.trim();
    if (trimmed !== "" && !seen.has(trimmed)) {
      seen.add(trimmed);
      result.push(trimmed);
    }
  }
  return result;
}

export function classify_tag_kind(raw: string): "hi" | "lo" | "lora" | "normal" {
  const trimmed = raw.trim();
  if (/^<lora:[^<>]+>$/iu.test(trimmed)) {
    return "lora";
  }
  const nai = /^(-?\d+(?:\.\d+)?)::(.*?)::$/u.exec(trimmed);
  if (nai) {
    return Number.parseFloat(nai[1] ?? "1") >= 1 ? "hi" : "lo";
  }
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return "hi";
  }
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return "lo";
  }
  return "normal";
}

export function adjust_tag_weight(raw: string, delta: 1 | -1): string {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return raw;
  }

  const lora_match = /^<lora:([^:>]+)(?::([^>]+))?>$/iu.exec(trimmed);
  if (lora_match) {
    const name = lora_match[1] ?? "";
    const current = Number.parseFloat(lora_match[2] ?? "0.7");
    const next = Math.max(0.1, Math.min(1.5, Number((current + delta * 0.1).toFixed(2))));
    return `<lora:${name}:${String(next)}>`;
  }

  const nai_match = /^(-?\d+(?:\.\d+)?)::(.*?)::$/u.exec(trimmed);
  if (nai_match) {
    const current = Number.parseFloat(nai_match[1] ?? "1");
    const body = (nai_match[2] ?? "").trim();
    const next = Math.max(0.4, Math.min(2.2, Number((current + delta * 0.1).toFixed(2))));
    if (Math.abs(next - 1) < 0.02) {
      return body;
    }
    return `${String(next)}::${body}::`;
  }

  let braces = 0;
  let brackets = 0;
  let inner = trimmed;
  while (inner.startsWith("{") && inner.endsWith("}")) {
    braces += 1;
    inner = inner.slice(1, -1).trim();
  }
  while (inner.startsWith("[") && inner.endsWith("]")) {
    brackets += 1;
    inner = inner.slice(1, -1).trim();
  }

  const level = braces - brackets + delta;
  if (level === 0) {
    return inner;
  }
  if (level > 0) {
    const count = Math.min(4, level);
    return `${"{".repeat(count)}${inner}${"}".repeat(count)}`;
  }
  const count = Math.min(4, -level);
  return `${"[".repeat(count)}${inner}${"]".repeat(count)}`;
}
