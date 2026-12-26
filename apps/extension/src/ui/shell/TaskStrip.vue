<script setup lang="ts">
import { Trash2 } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import { slot_error_label } from "../chat/slot_error_label.js";
import AppIcon from "../components/AppIcon.vue";
import type { TaskStripItemViewModel } from "../contracts/view_models.js";

const props = defineProps<{
  tasks: readonly TaskStripItemViewModel[];
}>();

const emit = defineEmits<{
  "clear-failed": [];
}>();

const { t, n } = useI18n();

// Literal translate calls are required by tools/locale_check's dynamic-key rule; an unknown code falls back to the raw code.
const TASK_LABEL_RESOLVERS: Readonly<Record<string, () => string>> = {
  "status.loading": () => t("status.loading"),
  "status.empty": () => t("status.empty"),
  "status.partial": () => t("status.partial"),
  "status.error": () => t("status.error"),
  "status.disabled": () => t("status.disabled"),
  "status.success": () => t("status.success"),
  "status.pending": () => t("status.pending"),
  "status.running": () => t("status.running"),
  "status.cancelled": () => t("status.cancelled"),
  "status.completed": () => t("status.completed"),
  "status.failed": () => t("status.failed"),
  "status.retrying": () => t("status.retrying"),
  "status.online": () => t("status.online"),
  "status.offline": () => t("status.offline"),
  "status.connected": () => t("status.connected"),
  "status.blocked": () => t("status.blocked"),
  "status.unknown": () => t("status.unknown"),
};

function resolve_task_label(label_code: string): string {
  return TASK_LABEL_RESOLVERS[label_code]?.() ?? label_code;
}

function chip_label(item: TaskStripItemViewModel): string {
  const label = resolve_task_label(item.label_code);
  return item.error === null
    ? label
    : label + t("nav.task_strip_error", { reason: slot_error_label(t, item.error) });
}

function status_dot_class(status: TaskStripItemViewModel["status"]): string {
  if (status === "error") {
    return "bg-iw-error";
  }
  if (status === "success") {
    return "bg-iw-success";
  }
  return "bg-iw-accent";
}

const has_failed = computed(() => props.tasks.some((item) => item.status === "error"));
</script>

<template>
  <div class="iw-stack iw-stack--xs min-w-[260px] max-w-[340px]" data-testid="task-list">
    <div class="iw-row iw-row--between">
      <span class="iw-num text-xs font-semibold text-iw-text-muted">
        {{ t("nav.task_strip_count", props.tasks.length) }}
      </span>
      <button
        v-if="has_failed"
        type="button"
        class="iw-icon-btn iw-icon-btn--sm iw-icon-btn--danger"
        :aria-label="t('nav.task_strip_clear_failed')"
        :title="t('nav.task_strip_clear_failed')"
        data-testid="task-strip-clear-failed"
        @click="emit('clear-failed')"
      >
        <AppIcon :icon="Trash2" :size="15" />
      </button>
    </div>
    <div class="iw-stack iw-stack--xs max-h-[260px] overflow-y-auto">
      <div
        v-for="item in props.tasks"
        :key="item.id"
        class="flex items-center gap-2 rounded-[10px] bg-iw-sunken px-3 py-2 text-xs text-iw-text"
      >
        <span
          class="inline-block h-2 w-2 shrink-0 rounded-full"
          :class="status_dot_class(item.status)"
          :data-status="item.status"
        />
        <span class="min-w-0 flex-1 truncate">{{ chip_label(item) }}</span>
        <span v-if="item.progress !== null" class="iw-num shrink-0 text-iw-text-muted">
          {{ n(item.progress, "percent") }}
        </span>
      </div>
    </div>
  </div>
</template>
