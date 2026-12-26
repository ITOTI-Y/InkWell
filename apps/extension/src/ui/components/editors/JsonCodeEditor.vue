<script setup lang="ts">
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { json } from "@codemirror/lang-json";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, placeholder as cmPlaceholder } from "@codemirror/view";
import { WandSparkles } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from "vue";

import { SHADOW_ROOT_KEY } from "../../contracts/portal_keys.js";
import AppIcon from "../AppIcon.vue";
import {
  bind_visual_viewport_measure,
  inkwell_cm_theme,
  json_highlight_style,
  resolve_editor_root,
} from "./cm_extensions.js";

const props = withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly label?: string | undefined;
    readonly placeholder?: string | undefined;
    readonly readonly?: boolean;
    readonly disabled?: boolean;
    readonly tall?: boolean;
    readonly ariaLabel?: string | undefined;
    readonly validLabel?: string;
    readonly invalidLabel?: string;
    readonly formatLabel?: string;
  }>(),
  {
    label: undefined,
    placeholder: undefined,
    readonly: false,
    disabled: false,
    tall: true,
    ariaLabel: undefined,
    validLabel: "JSON",
    invalidLabel: "Invalid JSON",
    formatLabel: "Format",
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  "validity-change": [valid: boolean, error: string | null];
}>();

const injected_shadow_root = inject(SHADOW_ROOT_KEY, null);
const host_el = ref<HTMLElement | null>(null);
let editor_view: EditorView | null = null;
let unbind_viewport: (() => void) | null = null;
let applying_external = false;

const parse_state = computed<{ readonly valid: boolean; readonly error: string | null }>(() => {
  const trimmed = props.modelValue.trim();
  if (trimmed === "") {
    return { valid: true, error: null };
  }
  try {
    JSON.parse(trimmed);
    return { valid: true, error: null };
  } catch (cause) {
    return { valid: false, error: cause instanceof Error ? cause.message : String(cause) };
  }
});

watch(
  parse_state,
  (next) => {
    emit("validity-change", next.valid, next.error);
  },
  { immediate: true },
);

function mount_editor(): void {
  unbind_viewport?.();
  editor_view?.destroy();
  const host = host_el.value;
  if (!host) {
    return;
  }
  const extensions = [
    lineNumbers(),
    history(),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    json(),
    inkwell_cm_theme(),
    json_highlight_style(),
    EditorView.editable.of(!props.disabled && !props.readonly),
    EditorState.readOnly.of(props.disabled || props.readonly),
    EditorView.updateListener.of((update) => {
      if (update.docChanged && !applying_external) {
        emit("update:modelValue", update.state.doc.toString());
      }
    }),
  ];
  if (props.placeholder) {
    extensions.push(cmPlaceholder(props.placeholder));
  }
  if (props.ariaLabel || props.label) {
    extensions.push(
      EditorView.contentAttributes.of({ "aria-label": props.ariaLabel ?? props.label ?? "" }),
    );
  }
  const root = resolve_editor_root(host, injected_shadow_root);
  editor_view = new EditorView({
    state: EditorState.create({ doc: props.modelValue, extensions }),
    parent: host,
    root,
  });
  unbind_viewport = bind_visual_viewport_measure(editor_view);
}

function format_json(): void {
  if (!parse_state.value.valid || props.modelValue.trim() === "") {
    return;
  }
  const parsed: unknown = JSON.parse(props.modelValue);
  emit("update:modelValue", JSON.stringify(parsed, null, 2));
}

watch(
  () => props.modelValue,
  (next) => {
    if (!editor_view) {
      return;
    }
    const current = editor_view.state.doc.toString();
    if (current !== next) {
      applying_external = true;
      editor_view.dispatch({ changes: { from: 0, to: current.length, insert: next } });
      applying_external = false;
    }
  },
);

watch(
  () => [props.disabled, props.readonly] as const,
  () => {
    mount_editor();
  },
);

onMounted(mount_editor);
onBeforeUnmount(() => {
  unbind_viewport?.();
  editor_view?.destroy();
});
</script>

<template>
  <div class="iw-cm" :class="tall && 'iw-cm--tall'">
    <div class="iw-cm-bar">
      <div class="iw-cm-bar-left">
        <span v-if="label" class="iw-cm-title">{{ label }}</span>
        <span
          class="iw-badge iw-badge--pill"
          :class="parse_state.valid ? 'iw-badge--success' : 'iw-badge--error'"
          data-testid="json-validity"
        >
          {{ parse_state.valid ? validLabel : invalidLabel }}
        </span>
      </div>
      <div class="iw-cm-bar-right">
        <button
          type="button"
          class="iw-btn iw-btn--ghost iw-btn--xs"
          :disabled="!parse_state.valid || disabled || readonly || modelValue.trim() === ''"
          @click="format_json"
        >
          <AppIcon :icon="WandSparkles" :size="13" />
          <span>{{ formatLabel }}</span>
        </button>
      </div>
    </div>

    <div ref="host_el" class="iw-cm-host" />

    <p
      v-if="!parse_state.valid && parse_state.error"
      class="iw-field-error px-3 py-1.5"
      role="alert"
    >
      {{ parse_state.error }}
    </p>
  </div>
</template>
