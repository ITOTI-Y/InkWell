<script setup lang="ts">
import {
  SwitchControl,
  SwitchHiddenInput,
  SwitchLabel,
  SwitchRoot,
  SwitchThumb,
} from "@ark-ui/vue/switch";
import { computed } from "vue";

import { drop_undefined } from "./_prop_utils.js";

const props = withDefaults(
  defineProps<{
    readonly modelValue: boolean;
    readonly label: string;
    readonly labelHidden?: boolean;
    readonly description?: string | undefined;
    readonly disabled?: boolean;
    readonly id?: string | undefined;
    readonly describedBy?: string | undefined;
  }>(),
  {
    labelHidden: false,
    description: undefined,
    disabled: false,
    id: undefined,
    describedBy: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
}>();

function handle_update(checked: boolean): void {
  emit("update:modelValue", checked);
}

const input_props = computed(() =>
  drop_undefined({
    id: props.id,
    "aria-describedby": props.describedBy,
    "aria-label": props.labelHidden ? props.label : undefined,
  }),
);
</script>

<template>
  <SwitchRoot
    class="iw-switch-row"
    :checked="modelValue"
    :disabled="disabled"
    @update:checked="handle_update"
  >
    <SwitchLabel v-if="!labelHidden" class="iw-field-meta">
      <span class="iw-label">{{ label }}</span>
      <span v-if="description" class="iw-hint">{{ description }}</span>
    </SwitchLabel>
    <SwitchControl class="iw-switch-track">
      <SwitchThumb class="iw-switch-thumb" />
    </SwitchControl>
    <SwitchHiddenInput v-bind="input_props" role="switch" :aria-checked="modelValue" />
  </SwitchRoot>
</template>
