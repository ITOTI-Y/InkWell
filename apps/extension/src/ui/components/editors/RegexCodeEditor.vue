<script setup lang="ts">
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, placeholder as cmPlaceholder } from "@codemirror/view";
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from "vue";

import { SHADOW_ROOT_KEY } from "../../contracts/portal_keys.js";
import {
  bind_visual_viewport_measure,
  inkwell_cm_theme,
  regex_highlighter,
  resolve_editor_root,
} from "./cm_extensions.js";

const props = withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly flags?: string;
    readonly label?: string | undefined;
    readonly placeholder?: string | undefined;
    readonly readonly?: boolean;
    readonly disabled?: boolean;
    readonly ariaLabel?: string | undefined;
    readonly validLabel?: string;
    readonly invalidLabel?: string;
  }>(),
  {
    flags: "gu",
    label: undefined,
    placeholder: undefined,
    readonly: false,
    disabled: false,
    ariaLabel: undefined,
    validLabel: "RegExp",
    invalidLabel: "Invalid RegExp",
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

const regex_state = computed<{ readonly valid: boolean; readonly error: string | null }>(() => {
  try {
    new RegExp(props.modelValue, props.flags);
    return { valid: true, error: null };
  } catch (cause) {
    return { valid: false, error: cause instanceof Error ? cause.message : String(cause) };
  }
});

watch(
  regex_state,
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
  const single_line_filter = EditorState.transactionFilter.of((tr) =>
    tr.newDoc.lines > 1 ? [] : tr,
  );
  const extensions = [
    history(),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    inkwell_cm_theme(),
    regex_highlighter(),
    single_line_filter,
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
  <div class="iw-cm iw-cm--compact">
    <div class="iw-cm-bar">
      <div class="iw-cm-bar-left">
        <span v-if="label" class="iw-cm-title">{{ label }}</span>
        <span
          class="iw-badge iw-badge--pill"
          :class="regex_state.valid ? 'iw-badge--success' : 'iw-badge--error'"
          data-testid="regex-validity"
        >
          {{ regex_state.valid ? validLabel : invalidLabel }}
        </span>
      </div>
      <span v-if="flags" class="iw-badge iw-mono">/{{ flags }}</span>
    </div>

    <div ref="host_el" class="iw-cm-host" />

    <p
      v-if="!regex_state.valid && regex_state.error"
      class="iw-field-error px-3 py-1.5"
      role="alert"
    >
      {{ regex_state.error }}
    </p>
  </div>
</template>
