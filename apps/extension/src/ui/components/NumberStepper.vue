<script setup lang="ts">
import {
  NumberInputControl,
  NumberInputDecrementTrigger,
  NumberInputIncrementTrigger,
  NumberInputInput,
  NumberInputRoot,
  type NumberInputFocusChangeDetails,
  type NumberInputValueChangeDetails,
} from "@ark-ui/vue/number-input";
import { Minus, Plus } from "lucide-vue-next";
import { computed, ref, watch } from "vue";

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

/** The text being typed; it may be incomplete ("1.") or not yet in range ("1" on the way to "120"). */
const draft = ref<string | null>(null);
let typing = false;

const string_value = computed(
  () =>
    draft.value ??
    (props.modelValue === undefined || !Number.isFinite(props.modelValue)
      ? ""
      : String(props.modelValue)),
);

watch(
  () => props.modelValue,
  (value) => {
    if (draft.value !== null && Number(draft.value) !== value) {
      draft.value = null;
    }
  },
);

function start_typing(): void {
  typing = true;
}

function in_range(value: number): boolean {
  return (
    Number.isFinite(value) &&
    value >= (props.min ?? Number.NEGATIVE_INFINITY) &&
    value <= (props.max ?? Number.POSITIVE_INFINITY)
  );
}

function handle_value_change(details: NumberInputValueChangeDetails): void {
  draft.value = typing ? details.value : null;
  if (in_range(details.valueAsNumber) && details.valueAsNumber !== props.modelValue) {
    emit("update:modelValue", details.valueAsNumber);
  }
}

function handle_focus_change(details: NumberInputFocusChangeDetails): void {
  if (!details.focused) {
    typing = false;
    draft.value = null;
  }
}

const root_props = computed(() =>
  drop_undefined({
    ids: props.id === undefined ? undefined : { input: props.id },
    min: props.min,
    max: props.max,
  }),
);

const input_props = computed(() =>
  drop_undefined({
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
    @focus-change="handle_focus_change"
  >
    <NumberInputControl class="iw-stepper">
      <NumberInputDecrementTrigger class="iw-stepper-btn" :aria-label="decrementLabel">
        <AppIcon :icon="Minus" :size="14" />
      </NumberInputDecrementTrigger>
      <NumberInputInput
        v-bind="input_props"
        class="iw-stepper-input iw-num tc-tabular-nums"
        @input.capture="start_typing"
      />
      <NumberInputIncrementTrigger class="iw-stepper-btn" :aria-label="incrementLabel">
        <AppIcon :icon="Plus" :size="14" />
      </NumberInputIncrementTrigger>
    </NumberInputControl>
  </NumberInputRoot>
</template>
