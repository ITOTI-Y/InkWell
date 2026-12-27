<script setup lang="ts">
import { acceptCompletion, closeCompletion, completionStatus } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { EditorState, type Extension } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers as cmLineNumbers,
  placeholder as cmPlaceholder,
} from "@codemirror/view";
import { BookOpenText, Languages, Minus, Plus, RotateCcw, X } from "lucide-vue-next";
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";

import type {
  PromptTranslator,
  TagSuggestion,
} from "../../../modules/translation/prompt_translator.js";
import {
  PORTAL_TARGET_KEY,
  SHADOW_ROOT_KEY,
  TAG_SUGGESTIONS_KEY,
} from "../../contracts/portal_keys.js";
import { CodedError } from "../../../modules/failure.js";
import { error_label } from "../../error_label.js";
import { is_composing } from "../../keyboard.js";
import AppIcon from "../AppIcon.vue";
import {
  adjust_tag_weight,
  bind_visual_viewport_measure,
  classify_tag_kind,
  danbooru_autocomplete,
  danbooru_highlighter,
  inkwell_cm_theme,
  parse_danbooru_tags,
  resolve_editor_root,
} from "./cm_extensions.js";

const SUGGEST_DELAY_MS = 150;
const READING_DELAY_MS = 700;
const SEPARATOR = /[,，]/u;
const CJK_PATTERN = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/u;

const props = withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly label?: string | undefined;
    readonly mode?: "danbooru" | "template";
    readonly initialView?: "source" | "chips";
    readonly allowChips?: boolean | undefined;
    readonly showHeader?: boolean;
    readonly placeholder?: string | undefined;
    readonly compact?: boolean;
    readonly tall?: boolean;
    readonly lineNumbers?: boolean;
    readonly readonly?: boolean;
    readonly disabled?: boolean;
    readonly translator?: PromptTranslator | null;
    readonly showTranslate?: boolean;
    readonly showReading?: boolean;
    readonly defaultValue?: string | undefined;
    readonly id?: string | undefined;
    readonly describedBy?: string | undefined;
    readonly ariaLabel?: string | undefined;
    readonly sourceLabel?: string | undefined;
    readonly chipsLabel?: string | undefined;
  }>(),
  {
    label: undefined,
    mode: "danbooru",
    initialView: "source",
    allowChips: undefined,
    showHeader: true,
    placeholder: undefined,
    compact: false,
    tall: false,
    lineNumbers: false,
    readonly: false,
    disabled: false,
    translator: null,
    showTranslate: true,
    showReading: true,
    defaultValue: undefined,
    id: undefined,
    describedBy: undefined,
    ariaLabel: undefined,
    sourceLabel: undefined,
    chipsLabel: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  blur: [];
}>();

const { t, locale } = useI18n();
const injected_shadow_root = inject(SHADOW_ROOT_KEY, null);
const injected_suggest = inject(TAG_SUGGESTIONS_KEY, null);
const portal_target = inject(PORTAL_TARGET_KEY, undefined);

const can_use_chips = computed(() =>
  props.allowChips !== undefined ? props.allowChips : props.mode === "danbooru",
);
const active_view = ref<"source" | "chips">(
  props.initialView === "chips" && can_use_chips.value ? "chips" : "source",
);

const suggest_source = computed<Pick<PromptTranslator, "suggest"> | null>(
  () => props.translator ?? injected_suggest,
);
const compact_number = computed(
  () => new Intl.NumberFormat(locale.value, { notation: "compact", maximumFractionDigits: 1 }),
);

// CodeMirror 6 instance state
const cm_host = ref<HTMLElement | null>(null);
let editor_view: EditorView | null = null;
let unbind_viewport: (() => void) | null = null;
let applying_external_doc = false;

function build_extensions(): Extension[] {
  const extensions: Extension[] = [
    history(),
    keymap.of([{ key: "Tab", run: acceptCompletion }, ...defaultKeymap, ...historyKeymap]),
    EditorView.lineWrapping,
    inkwell_cm_theme(),
    danbooru_highlighter(props.mode),
    EditorView.editable.of(!props.disabled && !props.readonly),
    EditorState.readOnly.of(props.disabled || props.readonly),
    EditorView.updateListener.of((update) => {
      if (update.docChanged && !applying_external_doc) {
        emit("update:modelValue", update.state.doc.toString());
      }
    }),
    EditorView.domEventHandlers({
      blur: () => {
        emit("blur");
      },
    }),
  ];

  if (props.lineNumbers || props.mode === "template") {
    extensions.push(cmLineNumbers());
  }
  if (props.placeholder) {
    extensions.push(cmPlaceholder(props.placeholder));
  }
  if (props.ariaLabel || props.label) {
    extensions.push(
      EditorView.contentAttributes.of({
        "aria-label": props.ariaLabel ?? props.label ?? "",
        ...(props.describedBy ? { "aria-describedby": props.describedBy } : {}),
      }),
    );
  }
  if (props.mode === "danbooru" && suggest_source.value !== null) {
    const source = suggest_source.value;
    extensions.push(
      danbooru_autocomplete(
        (query) => source.suggest(query),
        (count) => compact_number.value.format(count),
      ),
    );
  }
  return extensions;
}

function mount_cm(): void {
  destroy_cm();
  const host = cm_host.value;
  if (!host || active_view.value !== "source") {
    return;
  }
  const root = resolve_editor_root(host, injected_shadow_root);
  const state = EditorState.create({
    doc: props.modelValue,
    extensions: build_extensions(),
  });
  editor_view = new EditorView({ state, parent: host, root });
  unbind_viewport = bind_visual_viewport_measure(editor_view);
}

function destroy_cm(): void {
  unbind_viewport?.();
  unbind_viewport = null;
  editor_view?.destroy();
  editor_view = null;
}

watch(
  () => props.modelValue,
  (next) => {
    if (!editor_view) {
      return;
    }
    const current = editor_view.state.doc.toString();
    if (current !== next) {
      applying_external_doc = true;
      editor_view.dispatch({
        changes: { from: 0, to: current.length, insert: next },
      });
      applying_external_doc = false;
    }
  },
);

watch(
  () => [props.mode, props.disabled, props.readonly, props.lineNumbers, props.translator] as const,
  () => {
    if (active_view.value === "source") {
      mount_cm();
    }
  },
);

watch(active_view, async (mode) => {
  if (mode === "source") {
    await nextTick();
    mount_cm();
  } else {
    destroy_cm();
  }
});

// Two-way synced Tag Chips state
const chip_input = ref<HTMLInputElement | null>(null);
const chip_shell = ref<HTMLElement | null>(null);
const chip_draft = ref("");
const chip_suggestions = ref<readonly TagSuggestion[]>([]);
/** The text the suggestions belong to; Enter must not accept one left over from earlier text. */
const suggested_for = ref("");
const chip_highlighted = ref(0);
const listbox_id = `${useId()}-suggestions`;
let suggest_timer: ReturnType<typeof setTimeout> | null = null;
let suggest_sequence = 0;

const tags = computed(() => parse_danbooru_tags(props.modelValue));
const chips_open = computed(() => chip_suggestions.value.length > 0);
const dropdown_style = ref<Record<string, string>>({});

function emit_tags(next: readonly string[]): void {
  emit(
    "update:modelValue",
    [...new Set(next.map((item) => item.trim()).filter(Boolean))].join(", "),
  );
}

function add_tags(added: readonly string[]): void {
  const fresh = added.map((item) => item.trim()).filter((item) => item !== "");
  if (fresh.length > 0) {
    emit_tags([...tags.value, ...fresh]);
  }
}

function remove_tag(tag: string): void {
  emit_tags(tags.value.filter((candidate) => candidate !== tag));
  chip_input.value?.focus();
}

function nudge_tag_weight(index: number, delta: 1 | -1): void {
  const current = tags.value[index];
  if (current === undefined) {
    return;
  }
  const updated = [...tags.value];
  updated[index] = adjust_tag_weight(current, delta);
  emit_tags(updated);
}

function close_chip_suggestions(): void {
  suggest_sequence += 1;
  if (suggest_timer !== null) {
    clearTimeout(suggest_timer);
    suggest_timer = null;
  }
  chip_suggestions.value = [];
  chip_highlighted.value = 0;
}

function position_chip_dropdown(): void {
  const anchor = chip_shell.value;
  if (!anchor) {
    return;
  }
  const rect = anchor.getBoundingClientRect();
  dropdown_style.value = {
    position: "fixed",
    left: `${String(Math.max(8, rect.left))}px`,
    top: `${String(rect.bottom + 4)}px`,
    width: `${String(Math.max(220, rect.width))}px`,
    zIndex: "var(--iw-z-popover)",
  };
}

function schedule_chip_suggestions(): void {
  const query = chip_draft.value.trim();
  const long_enough = CJK_PATTERN.test(query) ? query.length >= 1 : query.length >= 2;
  const source = suggest_source.value;
  if (source === null || !long_enough) {
    close_chip_suggestions();
    return;
  }
  if (suggest_timer !== null) {
    clearTimeout(suggest_timer);
  }
  const sequence = ++suggest_sequence;
  suggest_timer = setTimeout(() => {
    void source.suggest(query).then((found) => {
      if (sequence !== suggest_sequence) {
        return;
      }
      chip_suggestions.value = (found ?? []).filter((item) => !tags.value.includes(item.tag));
      suggested_for.value = query;
      chip_highlighted.value = 0;
      if (chip_suggestions.value.length > 0) {
        position_chip_dropdown();
      }
    });
  }, SUGGEST_DELAY_MS);
}

function on_chip_input(event: Event): void {
  const parts = (event.target as HTMLInputElement).value.split(SEPARATOR);
  const rest = parts.pop() ?? "";
  add_tags(parts);
  chip_draft.value = parts.length > 0 ? rest.trimStart() : rest;
  schedule_chip_suggestions();
}

function commit_chip_draft(): void {
  if (chip_draft.value.trim() !== "") {
    add_tags([chip_draft.value]);
    chip_draft.value = "";
  }
  close_chip_suggestions();
  emit("blur");
}

function accept_chip_suggestion(index: number): void {
  const suggestion = chip_suggestions.value[index];
  if (suggestion === undefined) {
    return;
  }
  add_tags([suggestion.tag]);
  chip_draft.value = "";
  close_chip_suggestions();
  chip_input.value?.focus();
}

function on_chip_keydown(event: KeyboardEvent): void {
  if (is_composing(event)) {
    return;
  }
  const count = chip_suggestions.value.length;
  if ((event.key === "ArrowDown" || event.key === "ArrowUp") && count > 0) {
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    chip_highlighted.value = (chip_highlighted.value + step + count) % count;
  } else if (event.key === "Enter" || (event.key === "Tab" && count > 0)) {
    event.preventDefault();
    if (count > 0 && suggested_for.value === chip_draft.value.trim()) {
      accept_chip_suggestion(chip_highlighted.value);
    } else {
      add_tags([chip_draft.value]);
      chip_draft.value = "";
      close_chip_suggestions();
    }
  } else if (event.key === "Backspace" && chip_draft.value === "" && tags.value.length > 0) {
    emit_tags(tags.value.slice(0, -1));
  }
}

/** Runs before a surrounding dialog sees the key, so Escape closes the suggestions and not the dialog. */
function close_suggestions_on_escape(event: KeyboardEvent): void {
  if (event.key !== "Escape" || is_composing(event)) {
    return;
  }
  if (chips_open.value) {
    close_chip_suggestions();
  } else if (editor_view !== null && completionStatus(editor_view.state) === "active") {
    closeCompletion(editor_view);
  } else {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
}

function match_parts(tag: string): readonly [string, string] {
  const query = chip_draft.value.trim().toLowerCase();
  return tag.toLowerCase().startsWith(query) && query !== ""
    ? [tag.slice(0, query.length), tag.slice(query.length)]
    : ["", tag];
}

// Optional Translation (中→英) & Chinese Reading (中文核对)
const translating = ref(false);
const reading_open = ref(false);
const reading_text = ref<string | null>(null);
const action_error = ref<string | null>(null);
let reading_timer: ReturnType<typeof setTimeout> | null = null;
let reading_sequence = 0;

async function handle_translate(): Promise<void> {
  if (!props.translator) {
    return;
  }
  translating.value = true;
  action_error.value = null;
  try {
    const source = props.modelValue;
    const translated = await props.translator.to_tags(source);
    if (props.modelValue !== source) {
      throw new CodedError("translate_outdated", "The text changed during the translation");
    }
    emit("update:modelValue", translated);
  } catch (cause) {
    action_error.value = error_label(t, cause);
  } finally {
    translating.value = false;
  }
}

async function run_reading(): Promise<void> {
  if (!props.translator) {
    return;
  }
  const sequence = ++reading_sequence;
  action_error.value = null;
  try {
    const result = await props.translator.read_in_chinese(props.modelValue);
    if (sequence === reading_sequence) {
      reading_text.value = result;
    }
  } catch (cause) {
    if (sequence === reading_sequence) {
      action_error.value = error_label(t, cause);
    }
  }
}

function toggle_reading(): void {
  reading_open.value = !reading_open.value;
  reading_text.value = null;
  if (reading_open.value) {
    void run_reading();
  } else {
    reading_sequence += 1;
  }
}

function handle_reset(): void {
  if (props.defaultValue !== undefined) {
    emit("update:modelValue", props.defaultValue);
    emit("blur");
  }
}

watch(
  () => props.modelValue,
  () => {
    if (!reading_open.value) {
      return;
    }
    if (reading_timer !== null) {
      clearTimeout(reading_timer);
    }
    reading_timer = setTimeout(() => {
      void run_reading();
    }, READING_DELAY_MS);
  },
);

const chip_kind_class = (tag: string): string | undefined => {
  const kind = classify_tag_kind(tag);
  if (kind === "hi") return "iw-cm-tag-chip--hi";
  if (kind === "lo") return "iw-cm-tag-chip--lo";
  if (kind === "lora") return "iw-cm-tag-chip--lora";
  return undefined;
};

onMounted(() => {
  window.addEventListener("keydown", close_suggestions_on_escape, true);
  if (active_view.value === "source") {
    mount_cm();
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", close_suggestions_on_escape, true);
  destroy_cm();
  close_chip_suggestions();
  if (reading_timer !== null) {
    clearTimeout(reading_timer);
  }
});
</script>

<template>
  <div class="iw-cm" :class="[compact && 'iw-cm--compact', tall && 'iw-cm--tall']">
    <div v-if="showHeader" class="iw-cm-bar">
      <div class="iw-cm-bar-left">
        <span v-if="label" class="iw-cm-title">{{ label }}</span>
        <div v-if="can_use_chips" class="iw-seg" role="tablist">
          <button
            type="button"
            class="iw-seg-btn"
            :class="active_view === 'source' && 'is-active'"
            role="tab"
            :aria-selected="active_view === 'source'"
            @click="active_view = 'source'"
          >
            {{ sourceLabel ?? t("assets.source_mode") }}
          </button>
          <button
            type="button"
            class="iw-seg-btn"
            :class="active_view === 'chips' && 'is-active'"
            role="tab"
            :aria-selected="active_view === 'chips'"
            @click="active_view = 'chips'"
          >
            {{ chipsLabel ?? t("assets.chips_mode") }}
          </button>
        </div>
      </div>

      <div class="iw-cm-bar-right">
        <button
          v-if="showTranslate && translator !== null && mode === 'danbooru'"
          type="button"
          class="iw-btn iw-btn--ghost iw-btn--xs"
          :disabled="translating || disabled || readonly"
          data-testid="translate-to-tags"
          @click="handle_translate"
        >
          <AppIcon :icon="Languages" :size="14" />
          <span>{{ t("chat.dialog.translate_to_tags") }}</span>
        </button>

        <button
          v-if="showReading && translator !== null && mode === 'danbooru'"
          type="button"
          class="iw-btn iw-btn--ghost iw-btn--xs"
          :class="reading_open && 'iw-btn--soft'"
          :aria-pressed="reading_open"
          data-testid="read-in-chinese"
          @click="toggle_reading"
        >
          <AppIcon :icon="BookOpenText" :size="14" />
          <span>{{ t("chat.dialog.read_in_chinese") }}</span>
        </button>

        <button
          v-if="defaultValue !== undefined"
          type="button"
          class="iw-btn iw-btn--ghost iw-btn--xs"
          :disabled="disabled || readonly || modelValue === defaultValue"
          @click="handle_reset"
        >
          <AppIcon :icon="RotateCcw" :size="13" />
          <span>{{ t("common.actions.restore_default") }}</span>
        </button>
      </div>
    </div>

    <div v-show="active_view === 'source'" ref="cm_host" class="iw-cm-host" />

    <div
      v-if="active_view === 'chips'"
      ref="chip_shell"
      class="iw-cm-chips-shell"
      @click.self="chip_input?.focus()"
    >
      <span
        v-for="(tag, index) in tags"
        :key="tag"
        class="iw-cm-tag-chip"
        :class="chip_kind_class(tag)"
      >
        <span>{{ tag }}</span>
        <button
          v-if="!readonly && !disabled && showHeader"
          type="button"
          class="iw-cm-tag-act"
          :aria-label="t('common.actions.decrease')"
          @click="nudge_tag_weight(index, -1)"
        >
          <AppIcon :icon="Minus" :size="11" />
        </button>
        <button
          v-if="!readonly && !disabled && showHeader"
          type="button"
          class="iw-cm-tag-act"
          :aria-label="t('common.actions.increase')"
          @click="nudge_tag_weight(index, 1)"
        >
          <AppIcon :icon="Plus" :size="11" />
        </button>
        <button
          v-if="!readonly && !disabled"
          type="button"
          class="iw-cm-tag-act"
          :aria-label="t('common.tag_input.remove', { tag })"
          @click="remove_tag(tag)"
        >
          <AppIcon :icon="X" :size="12" />
        </button>
      </span>
      <input
        :id="id"
        ref="chip_input"
        :value="chip_draft"
        type="text"
        autocomplete="off"
        class="iw-cm-chip-input"
        :placeholder="placeholder ?? t('common.tag_input.placeholder')"
        :disabled="disabled"
        :readonly="readonly"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="chips_open"
        :aria-controls="chips_open ? listbox_id : undefined"
        :aria-activedescendant="chips_open ? `${listbox_id}-${chip_highlighted}` : undefined"
        :aria-describedby="describedBy"
        :aria-label="ariaLabel ?? label"
        @input="on_chip_input"
        @keydown="on_chip_keydown"
        @blur="commit_chip_draft"
      />
    </div>

    <Teleport :to="portal_target" :disabled="!portal_target">
      <div
        v-if="active_view === 'chips' && chips_open"
        class="iw-popover-content"
        :style="dropdown_style"
        data-scope="combobox"
      >
        <ul
          :id="listbox_id"
          role="listbox"
          :aria-label="t('common.tag_input.suggestions_label')"
          class="iw-cm-ac-list"
        >
          <li
            v-for="(suggestion, index) in chip_suggestions"
            :id="`${listbox_id}-${index}`"
            :key="suggestion.tag"
            role="option"
            :aria-selected="index === chip_highlighted"
            class="iw-cm-ac-item"
            @mousedown.prevent="accept_chip_suggestion(index)"
            @mousemove="chip_highlighted = index"
          >
            <span class="iw-mono text-[12.5px]">
              <b>{{ match_parts(suggestion.tag)[0] }}</b
              >{{ match_parts(suggestion.tag)[1] }}
            </span>
            <span class="iw-hint truncate flex-1 text-right">{{
              suggestion.translation ?? ""
            }}</span>
            <span class="iw-mono iw-muted text-[11.5px] shrink-0">{{
              compact_number.format(suggestion.popularity)
            }}</span>
          </li>
        </ul>
      </div>
    </Teleport>

    <div v-if="reading_open" class="iw-cm-check-drawer">
      {{ reading_text ?? t("chat.dialog.reading_pending") }}
    </div>

    <p v-if="action_error !== null" class="iw-field-error px-3 py-1.5" role="alert">
      {{ action_error }}
    </p>
  </div>
</template>
