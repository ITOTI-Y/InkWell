<script setup lang="ts">
import {
  CollapsibleContent,
  CollapsibleIndicator,
  CollapsibleRoot,
  CollapsibleTrigger,
} from "@ark-ui/vue/collapsible";
import { ChevronDown } from "lucide-vue-next";
import { computed } from "vue";

import { drop_undefined } from "./_prop_utils.js";
import AppIcon from "./AppIcon.vue";

const props = withDefaults(
  defineProps<{
    readonly open?: boolean | undefined;
    readonly defaultOpen?: boolean;
    readonly title: string;
    readonly subtitle?: string | undefined;
    readonly badge?: string | undefined;
    readonly disabled?: boolean;
  }>(),
  {
    open: undefined,
    defaultOpen: false,
    subtitle: undefined,
    badge: undefined,
    disabled: false,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const root_props = computed(() => drop_undefined({ open: props.open }));

function handle_open_change(value: boolean): void {
  emit("update:open", value);
}
</script>

<template>
  <CollapsibleRoot
    v-bind="root_props"
    :default-open="defaultOpen"
    :disabled="disabled"
    class="iw-collapsible"
    @update:open="handle_open_change"
  >
    <CollapsibleTrigger class="iw-collapsible-trigger">
      <div class="iw-field-meta">
        <div class="iw-row">
          <span class="iw-card-title">{{ title }}</span>
          <span v-if="badge" class="iw-badge iw-badge--accent iw-badge--pill">{{ badge }}</span>
        </div>
        <span v-if="subtitle" class="iw-card-sub">{{ subtitle }}</span>
      </div>
      <div class="iw-row">
        <slot name="header-extra" />
        <CollapsibleIndicator class="iw-collapsible-chevron">
          <AppIcon :icon="ChevronDown" :size="18" />
        </CollapsibleIndicator>
      </div>
    </CollapsibleTrigger>
    <CollapsibleContent class="iw-collapsible-panel">
      <div class="iw-collapsible-inner">
        <div class="iw-collapsible-content">
          <slot />
        </div>
      </div>
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
