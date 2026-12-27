<script setup lang="ts">
import type { Component } from "vue";
import { computed, useSlots } from "vue";

import { is_composing } from "../keyboard.js";
import AppIcon from "./AppIcon.vue";

withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly type?: "text" | "search" | "password" | "url" | "email" | "number";
    readonly placeholder?: string | undefined;
    readonly size?: "sm" | "md";
    readonly leadingIcon?: Component | undefined;
    readonly multiline?: boolean;
    readonly rows?: number;
    readonly disabled?: boolean;
    readonly readonly?: boolean;
    readonly invalid?: boolean;
    readonly autocomplete?: string | undefined;
    readonly id?: string | undefined;
    readonly describedBy?: string | undefined;
    readonly ariaLabel?: string | undefined;
  }>(),
  {
    type: "text",
    placeholder: undefined,
    size: "md",
    leadingIcon: undefined,
    multiline: false,
    rows: 3,
    disabled: false,
    readonly: false,
    invalid: false,
    autocomplete: undefined,
    id: undefined,
    describedBy: undefined,
    ariaLabel: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
}>();

const slots = useSlots();
const has_tail = computed(() => Boolean(slots.tail));

function handle_input(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  emit("update:modelValue", target.value);
}

/** Enter that confirms an input method's candidate is not a submit. */
function handle_keydown(event: KeyboardEvent): void {
  if (!is_composing(event)) {
    emit("keydown", event);
  }
}
</script>

<template>
  <textarea
    v-if="multiline"
    :id="id"
    :value="modelValue"
    :rows="rows"
    class="iw-textarea"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-describedby="describedBy"
    :aria-label="ariaLabel"
    @input="handle_input"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
    @keydown="handle_keydown"
  />
  <div
    v-else-if="leadingIcon || has_tail"
    class="iw-input-group"
    :class="[leadingIcon && 'iw-input-group--lead', has_tail && 'iw-input-group--tail']"
  >
    <span v-if="leadingIcon" class="iw-input-lead" aria-hidden="true">
      <AppIcon :icon="leadingIcon" :size="15" />
    </span>
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      class="iw-input"
      :class="size === 'sm' && 'iw-input--sm'"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :autocomplete="autocomplete"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="describedBy"
      :aria-label="ariaLabel"
      @input="handle_input"
      @blur="emit('blur', $event)"
      @focus="emit('focus', $event)"
      @keydown="handle_keydown"
    />
    <span v-if="has_tail" class="iw-input-tail">
      <slot name="tail" />
    </span>
  </div>
  <input
    v-else
    :id="id"
    :type="type"
    :value="modelValue"
    class="iw-input"
    :class="size === 'sm' && 'iw-input--sm'"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :autocomplete="autocomplete"
    :aria-invalid="invalid ? 'true' : undefined"
    :aria-describedby="describedBy"
    :aria-label="ariaLabel"
    @input="handle_input"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
    @keydown="handle_keydown"
  />
</template>
