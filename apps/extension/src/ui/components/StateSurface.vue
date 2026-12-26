<script setup lang="ts">
withDefaults(
  defineProps<{
    readonly status: "loading" | "empty" | "error" | "ready";
    readonly minHeight?: string;
    readonly emptyTitle?: string;
    readonly emptyMessage?: string;
    readonly errorMessage?: string;
  }>(),
  {
    emptyTitle: "",
    emptyMessage: "",
    errorMessage: "",
    minHeight: "160px",
  },
);
</script>

<template>
  <div :class="status === 'ready' ? 'min-w-0' : 'iw-state-surface'" :style="{ minHeight }">
    <div
      v-if="status === 'loading'"
      class="w-full max-w-[420px] flex flex-col gap-3"
      aria-hidden="true"
    >
      <slot name="skeleton">
        <div class="iw-skeleton-block" style="width: 70%" />
        <div class="iw-skeleton-block" style="width: 100%" />
        <div class="iw-skeleton-block" style="width: 85%" />
      </slot>
    </div>
    <template v-else-if="status === 'empty'">
      <div class="flex flex-col gap-1.5 items-center">
        <p v-if="emptyTitle" class="iw-card-title">{{ emptyTitle }}</p>
        <p v-if="emptyMessage" class="iw-hint">{{ emptyMessage }}</p>
      </div>
      <div v-if="$slots.action" class="mt-2">
        <slot name="action" />
      </div>
    </template>
    <div v-else-if="status === 'error'" class="flex flex-col gap-2 items-center" role="alert">
      <p class="iw-field-error">{{ errorMessage }}</p>
      <div v-if="$slots.action" class="mt-1">
        <slot name="action" />
      </div>
    </div>
    <slot v-else />
  </div>
</template>
