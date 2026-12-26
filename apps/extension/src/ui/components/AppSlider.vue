<script setup lang="ts">
import {
  SliderControl,
  SliderHiddenInput,
  SliderLabel,
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from "@ark-ui/vue/slider";
import { computed } from "vue";

import { drop_undefined } from "./_prop_utils.js";

const props = withDefaults(
  defineProps<{
    readonly modelValue: number;
    readonly min?: number;
    readonly max?: number;
    readonly step?: number;
    readonly label?: string | undefined;
    readonly unit?: string;
    readonly decimals?: number | undefined;
    readonly showReadout?: boolean;
    readonly disabled?: boolean;
    readonly ariaLabel?: string | undefined;
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
    label: undefined,
    unit: "",
    decimals: undefined,
    showReadout: true,
    disabled: false,
    ariaLabel: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: number];
  changeEnd: [value: number];
}>();

const formatted_value = computed(() => {
  const numeric =
    props.decimals !== undefined
      ? props.modelValue.toFixed(props.decimals)
      : String(props.modelValue);
  return `${numeric}${props.unit}`;
});

function handle_update(values: number[]): void {
  const next = values[0];
  if (next !== undefined && Number.isFinite(next)) {
    emit("update:modelValue", next);
  }
}

function handle_change_end(details: { value: number[] }): void {
  const next = details.value[0];
  if (next !== undefined && Number.isFinite(next)) {
    emit("changeEnd", next);
  }
}
const root_props = computed(() =>
  drop_undefined({
    "aria-label": props.ariaLabel ? [props.ariaLabel] : undefined,
  }),
);
</script>

<template>
  <SliderRoot
    v-bind="root_props"
    class="iw-slider-wrap"
    :model-value="[modelValue]"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    @update:model-value="handle_update"
    @value-change-end="handle_change_end"
  >
    <div v-if="label || showReadout" class="iw-slider-head">
      <SliderLabel v-if="label" class="iw-label">{{ label }}</SliderLabel>
      <span v-else />
      <span v-if="showReadout" class="iw-slider-val" data-testid="slider-readout">{{
        formatted_value
      }}</span>
    </div>
    <SliderControl class="iw-slider-control">
      <SliderTrack class="iw-slider-track">
        <SliderRange class="iw-slider-range" />
      </SliderTrack>
      <SliderThumb :index="0" class="iw-slider-thumb">
        <SliderHiddenInput />
      </SliderThumb>
    </SliderControl>
  </SliderRoot>
</template>
