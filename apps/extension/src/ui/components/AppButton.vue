<script setup lang="ts">
import { LoaderCircle } from "lucide-vue-next";
import type { Component } from "vue";
import { computed } from "vue";

import AppIcon from "./AppIcon.vue";

export type AppButtonVariant = "primary" | "soft" | "secondary" | "ghost" | "destructive";
export type AppButtonSize = "xs" | "sm" | "md";

const props = withDefaults(
  defineProps<{
    readonly label?: string | undefined;
    readonly icon?: Component | undefined;
    readonly variant?: AppButtonVariant;
    readonly size?: AppButtonSize;
    readonly pending?: boolean;
    readonly disabled?: boolean;
    readonly type?: "button" | "submit" | "reset";
  }>(),
  {
    label: undefined,
    icon: undefined,
    variant: "secondary",
    size: "md",
    pending: false,
    disabled: false,
    type: "button",
  },
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const VARIANT_CLASS: Readonly<Record<AppButtonVariant, string | undefined>> = {
  primary: "iw-btn--primary",
  soft: "iw-btn--soft",
  secondary: undefined,
  ghost: "iw-btn--ghost",
  destructive: "iw-btn--danger",
};

const SIZE_CLASS: Readonly<Record<AppButtonSize, string | undefined>> = {
  xs: "iw-btn--xs",
  sm: "iw-btn--sm",
  md: undefined,
};

const ICON_SIZE: Readonly<Record<AppButtonSize, number>> = {
  xs: 14,
  sm: 15,
  md: 16,
};

const variant_class = computed(() => VARIANT_CLASS[props.variant]);
const size_class = computed(() => SIZE_CLASS[props.size]);
const icon_size = computed(() => ICON_SIZE[props.size]);
const is_disabled = computed(() => props.disabled || props.pending);

function handle_click(event: MouseEvent): void {
  if (is_disabled.value) {
    return;
  }
  emit("click", event);
}
</script>

<template>
  <button
    :type="type"
    class="iw-btn"
    :class="[variant_class, size_class]"
    :disabled="is_disabled"
    :aria-busy="pending"
    :aria-label="label"
    @click="handle_click"
  >
    <span
      class="iw-btn-content"
      :class="{ 'iw-btn-content--pending': pending }"
      :aria-hidden="label ? 'true' : undefined"
    >
      <AppIcon v-if="icon" :icon="icon" :size="icon_size" />
      <span v-if="label" class="iw-btn-label">{{ label }}</span>
      <slot v-else />
    </span>
    <span v-if="pending" class="iw-btn-spinner" aria-hidden="true">
      <AppIcon :icon="LoaderCircle" :size="icon_size" />
    </span>
  </button>
</template>
