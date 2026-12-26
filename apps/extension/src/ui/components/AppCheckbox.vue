<script setup lang="ts">
import {
  CheckboxControl,
  CheckboxHiddenInput,
  CheckboxIndicator,
  CheckboxLabel,
  CheckboxRoot,
  type CheckboxCheckedState,
} from "@ark-ui/vue/checkbox";
import { Check, Minus } from "lucide-vue-next";
import { computed } from "vue";

import AppIcon from "./AppIcon.vue";

const props = withDefaults(
  defineProps<{
    readonly modelValue: boolean | "indeterminate";
    readonly label: string;
    readonly labelHidden?: boolean;
    readonly disabled?: boolean;
  }>(),
  {
    labelHidden: false,
    disabled: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
}>();

const aria_checked = computed<boolean | "mixed">(() =>
  props.modelValue === "indeterminate" ? "mixed" : props.modelValue,
);

function handle_update(checked: CheckboxCheckedState): void {
  emit("update:modelValue", checked === true);
}
</script>

<template>
  <CheckboxRoot
    class="iw-check-row"
    :checked="modelValue"
    :disabled="disabled"
    @update:checked="handle_update"
  >
    <CheckboxControl class="iw-check-box">
      <CheckboxIndicator class="iw-check-indicator">
        <AppIcon :icon="Check" :size="13" />
      </CheckboxIndicator>
      <CheckboxIndicator indeterminate class="iw-check-indicator">
        <AppIcon :icon="Minus" :size="13" />
      </CheckboxIndicator>
    </CheckboxControl>
    <CheckboxLabel v-if="!labelHidden" class="iw-check-label">{{ label }}</CheckboxLabel>
    <CheckboxHiddenInput
      role="checkbox"
      :aria-checked="aria_checked"
      :aria-label="labelHidden ? label : undefined"
    />
  </CheckboxRoot>
</template>
