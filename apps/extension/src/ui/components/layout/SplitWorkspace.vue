<script setup lang="ts">
import { ChevronLeft } from "lucide-vue-next";
import { computed, ref, useSlots } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../AppIcon.vue";

const props = withDefaults(
  defineProps<{
    readonly mode?: "drawer" | "nav-tabs";
    readonly railWidth?: "compact" | "default" | "wide";
    readonly detailOpen?: boolean;
    readonly detailTitle?: string | undefined;
    readonly backLabel?: string | undefined;
    readonly flushMain?: boolean;
    readonly railAriaLabel?: string | undefined;
  }>(),
  {
    mode: "drawer",
    railWidth: "default",
    detailOpen: false,
    detailTitle: undefined,
    backLabel: undefined,
    flushMain: false,
    railAriaLabel: undefined,
  },
);

const emit = defineEmits<{
  "update:detailOpen": [value: boolean];
  back: [];
}>();

const slots = useSlots();
const returned_to_list = ref(false);
const { t } = useI18n();

const split_classes = computed(() => [
  "iw-split",
  props.mode === "drawer" ? "iw-split--drawer" : "iw-split--nav-tabs",
  props.railWidth === "compact" && "iw-split--compact-rail",
  props.railWidth === "wide" && "iw-split--wide-rail",
  props.detailOpen && "is-detail-open",
]);

function handle_back(): void {
  returned_to_list.value = true;
  emit("update:detailOpen", false);
  emit("back");
}
</script>

<template>
  <div :class="split_classes">
    <aside v-if="slots.rail" class="iw-rail" :aria-label="railAriaLabel">
      <button
        v-if="mode === 'drawer' && returned_to_list && detailTitle"
        type="button"
        class="iw-btn iw-btn--soft min-[821px]:hidden shrink-0 m-2"
        @click="emit('update:detailOpen', true)"
      >
        <span class="truncate">{{
          t("common.actions.resume_detail", { title: detailTitle })
        }}</span>
      </button>
      <slot name="rail" />
    </aside>

    <div class="iw-split-detail">
      <div class="iw-main" :class="flushMain && 'iw-main--flush'">
        <div v-if="mode === 'drawer'" class="iw-drawer-bar">
          <button type="button" class="iw-btn iw-btn--ghost iw-btn--sm" @click="handle_back">
            <AppIcon :icon="ChevronLeft" :size="16" />
            <span>{{ backLabel ?? t("common.actions.back") }}</span>
          </button>
          <span v-if="detailTitle" class="iw-label truncate flex-1 text-center">{{
            detailTitle
          }}</span>
          <div class="iw-row">
            <slot name="drawer-actions" />
          </div>
        </div>

        <slot />
      </div>

      <div v-if="slots.dock" class="iw-sticky-dock">
        <slot name="dock" />
      </div>
    </div>
  </div>
</template>
