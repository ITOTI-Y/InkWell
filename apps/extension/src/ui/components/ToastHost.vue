<script setup lang="ts">
import { X } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, watch } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import AppIcon from "./AppIcon.vue";

export interface ToastItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string | undefined;
  readonly variant?: "info" | "success" | "warning" | "error";
  readonly duration?: number;
  /** Optional action such as Undo; clicking runs once and dismisses the toast. */
  readonly action?: { readonly label: string; readonly run: () => void };
}

const DEFAULT_DURATION_MS = 5000;

const props = withDefaults(
  defineProps<{
    readonly toasts: readonly ToastItem[];
    readonly viewportLabel?: string;
    readonly announceLabel?: string;
    readonly closeLabel?: string;
    readonly maxVisible?: number;
  }>(),
  {
    viewportLabel: "Notifications",
    announceLabel: "Notification",
    closeLabel: "Close",
    maxVisible: 3,
  },
);

const emit = defineEmits<{
  dismiss: [id: string];
}>();

const portal_target = inject(PORTAL_TARGET_KEY, undefined);
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const executed_actions = new Set<string>();

const visible_toasts = computed(() => props.toasts.slice(-props.maxVisible));

function clear_timer(id: string): void {
  const handle = timers.get(id);
  if (handle !== undefined) {
    clearTimeout(handle);
    timers.delete(id);
  }
}

function dismiss_toast(id: string): void {
  clear_timer(id);
  executed_actions.delete(id);
  emit("dismiss", id);
}

function run_action(item: ToastItem): void {
  if (!item.action || executed_actions.has(item.id)) {
    return;
  }
  executed_actions.add(item.id);
  clear_timer(item.id);
  item.action.run();
  emit("dismiss", item.id);
}

watch(
  () => props.toasts,
  (list) => {
    const active_ids = new Set(list.map((item) => item.id));
    for (const id of [...timers.keys()]) {
      if (!active_ids.has(id)) {
        clear_timer(id);
        executed_actions.delete(id);
      }
    }
    for (const item of list) {
      if (timers.has(item.id)) {
        continue;
      }
      const duration = item.duration ?? DEFAULT_DURATION_MS;
      if (duration > 0) {
        timers.set(
          item.id,
          setTimeout(() => {
            dismiss_toast(item.id);
          }, duration),
        );
      }
    }
  },
  { immediate: true, deep: false },
);

onBeforeUnmount(() => {
  for (const id of [...timers.keys()]) {
    clear_timer(id);
  }
});

function variant_class(variant: ToastItem["variant"]): string | undefined {
  if (variant === "success") return "iw-toast--success";
  if (variant === "warning") return "iw-toast--warning";
  if (variant === "error") return "iw-toast--error";
  return undefined;
}
</script>

<template>
  <Teleport :to="portal_target" :disabled="!portal_target">
    <section
      class="iw-toast-stack"
      role="region"
      :aria-label="viewportLabel"
      aria-live="polite"
      aria-atomic="false"
    >
      <div
        v-for="toast in visible_toasts"
        :key="toast.id"
        class="iw-toast"
        :class="variant_class(toast.variant)"
        :role="toast.variant === 'error' ? 'alert' : 'status'"
        :aria-label="announceLabel"
      >
        <span class="iw-toast-dot" aria-hidden="true" />
        <div class="iw-toast-body">
          <div class="iw-toast-title">{{ toast.title }}</div>
          <div v-if="toast.description" class="iw-toast-desc">{{ toast.description }}</div>
        </div>
        <button
          v-if="toast.action"
          type="button"
          class="iw-btn iw-btn--soft iw-btn--xs"
          @click="run_action(toast)"
        >
          {{ toast.action.label }}
        </button>
        <button
          type="button"
          class="iw-icon-btn iw-icon-btn--sm"
          :aria-label="closeLabel"
          @click="dismiss_toast(toast.id)"
        >
          <AppIcon :icon="X" :size="14" />
        </button>
      </div>
    </section>
  </Teleport>
</template>
