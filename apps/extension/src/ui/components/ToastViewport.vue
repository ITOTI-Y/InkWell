<script setup lang="ts">
import ToastHost, { type ToastItem } from "./ToastHost.vue";

export type { ToastItem };

defineProps<{
  readonly toasts: readonly ToastItem[];
  readonly viewportLabel: string;
  readonly announceLabel: string;
  readonly closeLabel: string;
}>();

const emit = defineEmits<{
  dismiss: [id: string];
}>();
</script>

<template>
  <ToastHost
    :toasts="toasts"
    :viewport-label="viewportLabel"
    :announce-label="announceLabel"
    :close-label="closeLabel"
    @dismiss="(id) => emit('dismiss', id)"
  />
</template>
