<script setup lang="ts">
import {
  SegmentGroupIndicator,
  SegmentGroupItem,
  SegmentGroupItemControl,
  SegmentGroupItemHiddenInput,
  SegmentGroupItemText,
  SegmentGroupRoot,
} from "@ark-ui/vue/segment-group";

export interface SegmentedControlOption {
  readonly value: string;
  readonly label: string;
}

withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly options: readonly SegmentedControlOption[];
    readonly label: string;
    readonly disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

function handle_update(value: string | null): void {
  if (value !== null) {
    emit("update:modelValue", value);
  }
}
</script>

<template>
  <SegmentGroupRoot
    class="iw-seg"
    :model-value="modelValue"
    :disabled="disabled"
    orientation="horizontal"
    :aria-label="label"
    @update:model-value="handle_update"
  >
    <SegmentGroupIndicator />
    <SegmentGroupItem
      v-for="option in options"
      :key="option.value"
      class="iw-seg-btn"
      :value="option.value"
    >
      <SegmentGroupItemText class="iw-seg-btn-label">{{ option.label }}</SegmentGroupItemText>
      <SegmentGroupItemControl />
      <SegmentGroupItemHiddenInput />
    </SegmentGroupItem>
  </SegmentGroupRoot>
</template>
