<script setup lang="ts">
import {
  createListCollection,
  SelectContent,
  SelectControl,
  SelectHiddenSelect,
  SelectIndicator,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPositioner,
  SelectRoot,
  SelectTrigger,
  SelectValueText,
} from "@ark-ui/vue/select";
import { Check, ChevronDown } from "lucide-vue-next";
import { computed, inject } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import { drop_undefined } from "./_prop_utils.js";
import AppIcon from "./AppIcon.vue";

export interface AppSelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    readonly modelValue: string | undefined;
    readonly options: readonly AppSelectOption[];
    readonly placeholder: string;
    readonly disabled?: boolean;
    readonly size?: "sm" | "md";
    readonly id?: string | undefined;
    readonly describedBy?: string | undefined;
    readonly ariaLabel?: string | undefined;
  }>(),
  {
    disabled: false,
    size: "md",
    id: undefined,
    describedBy: undefined,
    ariaLabel: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const portal_target = inject(PORTAL_TARGET_KEY, undefined);

const collection = computed(() =>
  createListCollection({
    items: [...props.options],
    itemToString: (item) => item.label,
    itemToValue: (item) => item.value,
    isItemDisabled: (item) => item.disabled === true,
  }),
);

const selected_values = computed<string[]>(() =>
  props.modelValue !== undefined && props.modelValue !== "" ? [props.modelValue] : [],
);

function handle_value_change(values: string[]): void {
  const next = values[0];
  if (next !== undefined) {
    emit("update:modelValue", next);
  }
}

/** The list is placed next to the element with this id, so it has to reach the select itself. */
const root_props = computed(() =>
  drop_undefined({ ids: props.id === undefined ? undefined : { trigger: props.id } }),
);

const trigger_props = computed(() =>
  drop_undefined({
    "aria-describedby": props.describedBy,
    "aria-label": props.ariaLabel,
  }),
);
</script>

<template>
  <SelectRoot
    v-bind="root_props"
    :collection="collection"
    :model-value="selected_values"
    :disabled="disabled"
    :positioning="{ sameWidth: true, gutter: 6 }"
    lazy-mount
    unmount-on-exit
    @update:model-value="handle_value_change"
  >
    <SelectControl>
      <SelectTrigger
        v-bind="trigger_props"
        class="iw-select-trigger"
        :class="size === 'sm' && 'iw-select-trigger--sm'"
      >
        <SelectValueText class="iw-select-value" :placeholder="placeholder" />
        <SelectIndicator class="iw-select-indicator">
          <AppIcon :icon="ChevronDown" :size="15" />
        </SelectIndicator>
      </SelectTrigger>
    </SelectControl>
    <Teleport :to="portal_target" :disabled="!portal_target">
      <SelectPositioner class="iw-select-positioner">
        <SelectContent class="iw-select-content">
          <SelectItem
            v-for="option in collection.items"
            :key="option.value"
            :item="option"
            class="iw-select-item"
          >
            <SelectItemText class="iw-select-item-text">{{ option.label }}</SelectItemText>
            <SelectItemIndicator class="iw-select-item-indicator">
              <AppIcon :icon="Check" :size="14" />
            </SelectItemIndicator>
          </SelectItem>
        </SelectContent>
      </SelectPositioner>
    </Teleport>
    <SelectHiddenSelect />
  </SelectRoot>
</template>
