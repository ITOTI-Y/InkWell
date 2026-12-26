<script setup lang="ts">
import { X } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, useSlots } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../AppIcon.vue";

const props = withDefaults(
  defineProps<{
    readonly open: boolean;
    readonly title: string;
    readonly subtitle?: string | undefined;
    readonly closeLabel?: string | undefined;
    readonly width?: number | undefined;
  }>(),
  {
    subtitle: undefined,
    closeLabel: undefined,
    width: undefined,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
  close: [];
}>();

const slots = useSlots();
const { t } = useI18n();

const inspector_style = computed(() =>
  props.width !== undefined ? { "--iw-inspector-w": `${String(props.width)}px` } : undefined,
);

function handle_close(): void {
  emit("update:open", false);
  emit("close");
}

function handle_keydown(event: KeyboardEvent): void {
  if (props.open && event.key === "Escape") {
    handle_close();
  }
}

onMounted(() => {
  window.addEventListener("keydown", handle_keydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handle_keydown);
});
</script>

<template>
  <div
    class="iw-sheet-backdrop"
    :class="open && 'is-open'"
    aria-hidden="true"
    @click="handle_close"
  />

  <aside
    class="iw-inspector"
    :class="open && 'is-open'"
    :style="inspector_style"
    :aria-hidden="!open"
    :aria-label="title"
  >
    <span class="iw-sheet-handle" aria-hidden="true" />

    <header class="iw-inspector-head">
      <div class="min-w-0 flex-1">
        <h2 class="iw-card-title truncate">{{ title }}</h2>
        <p v-if="subtitle" class="iw-hint truncate">{{ subtitle }}</p>
      </div>
      <div class="iw-row shrink-0">
        <slot name="header-actions" />
        <button
          type="button"
          class="iw-icon-btn iw-icon-btn--sm"
          :aria-label="closeLabel ?? t('common.actions.close')"
          @click="handle_close"
        >
          <AppIcon :icon="X" :size="16" />
        </button>
      </div>
    </header>

    <div class="iw-inspector-body">
      <slot />
    </div>

    <footer v-if="slots.footer" class="iw-inspector-foot">
      <slot name="footer" />
    </footer>
  </aside>
</template>
