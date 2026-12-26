<script setup lang="ts">
import {
  NumberInputControl,
  NumberInputDecrementTrigger,
  NumberInputIncrementTrigger,
  NumberInputInput,
  NumberInputRoot,
  type NumberInputValueChangeDetails,
} from "@ark-ui/vue/number-input";
import { Minus, Plus } from "lucide-vue-next";
import { computed } from "vue";

import { drop_undefined } from "./_prop_utils.js";
import AppIcon from "./AppIcon.vue";

const props = withDefaults(
  defineProps<{
    readonly modelValue: number | undefined;
    readonly label: string;
    readonly incrementLabel: string;
    readonly decrementLabel: string;
    readonly min?: number | undefined;
    readonly max?: number | undefined;
    readonly step?: number;
    readonly disabled?: boolean;
    readonly id?: string | undefined;
    readonly describedBy?: string | undefined;
  }>(),
  {
    min: undefined,
    max: undefined,
    step: 1,
    disabled: false,
    id: undefined,
    describedBy: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: number];
}>();

const string_value = computed(() =>
  props.modelValue === undefined || !Number.isFinite(props.modelValue)
    ? ""
    : String(props.modelValue),
);

function handle_value_change(details: NumberInputValueChangeDetails): void {
  if (Number.isFinite(details.valueAsNumber)) {
    emit("update:modelValue", details.valueAsNumber);
  }
}

const root_props = computed(() =>
  drop_undefined({
    min: props.min,
    max: props.max,
  }),
);

const input_props = computed(() =>
  drop_undefined({
    id: props.id,
    "aria-label": props.label,
    "aria-describedby": props.describedBy,
  }),
);
</script>

<template>
  <NumberInputRoot
    v-bind="root_props"
    :model-value="string_value"
    :step="step"
    :disabled="disabled"
    :allow-overflow="false"
    @value-change="handle_value_change"
  >
    <NumberInputControl class="iw-stepper">
      <NumberInputDecrementTrigger class="iw-stepper-btn" :aria-label="decrementLabel">
        <AppIcon :icon="Minus" :size="14" />
      </NumberInputDecrementTrigger>
      <NumberInputInput v-bind="input_props" class="iw-stepper-input iw-num tc-tabular-nums" />
      <NumberInputIncrementTrigger class="iw-stepper-btn" :aria-label="incrementLabel">
        <AppIcon :icon="Plus" :size="14" />
      </NumberInputIncrementTrigger>
    </NumberInputControl>
  </NumberInputRoot>
</template>
