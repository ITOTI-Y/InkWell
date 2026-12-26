<script setup lang="ts">
import { TabList, TabsRoot, TabTrigger } from "@ark-ui/vue/tabs";
import type { Component } from "vue";
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

import AppIcon from "./AppIcon.vue";

export interface AppTabItem {
  readonly value: string;
  readonly label: string;
  readonly count?: number | undefined;
  readonly icon?: Component | undefined;
  readonly disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly items: readonly AppTabItem[];
    readonly ariaLabel?: string | undefined;
    readonly bar?: boolean;
  }>(),
  {
    ariaLabel: undefined,
    bar: false,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const wrap_el = ref<HTMLElement | null>(null);
const at_end = ref(true);
let resize_observer: ResizeObserver | null = null;
let scroll_el: HTMLElement | null = null;

function update_fade(): void {
  if (!scroll_el) {
    at_end.value = true;
    return;
  }
  at_end.value = scroll_el.scrollLeft + scroll_el.clientWidth >= scroll_el.scrollWidth - 4;
}

function handle_update(value: string): void {
  emit("update:modelValue", value);
}

onMounted(() => {
  scroll_el = wrap_el.value?.querySelector<HTMLElement>(".iw-subtabs") ?? null;
  if (scroll_el) {
    scroll_el.addEventListener("scroll", update_fade, { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      resize_observer = new ResizeObserver(update_fade);
      resize_observer.observe(scroll_el);
    }
    update_fade();
  }
});

watch(
  () => props.items.length,
  () => {
    update_fade();
  },
);

onBeforeUnmount(() => {
  scroll_el?.removeEventListener("scroll", update_fade);
  resize_observer?.disconnect();
});
</script>

<template>
  <TabsRoot
    :model-value="modelValue"
    class="flex flex-col min-w-0"
    @update:model-value="handle_update"
  >
    <div
      ref="wrap_el"
      class="iw-subtabs-wrap"
      :class="[bar && 'iw-subtabs-wrap--bar', at_end && 'is-end']"
    >
      <TabList class="iw-subtabs" :aria-label="ariaLabel">
        <TabTrigger
          v-for="item in items"
          :key="item.value"
          :value="item.value"
          :disabled="item.disabled"
          class="iw-tab"
        >
          <AppIcon v-if="item.icon" :icon="item.icon" :size="15" />
          <span>{{ item.label }}</span>
          <span v-if="item.count !== undefined" class="iw-tab-count">{{ item.count }}</span>
        </TabTrigger>
      </TabList>
    </div>
    <slot />
  </TabsRoot>
</template>
