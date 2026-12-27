<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppSelect from "../../components/AppSelect.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import StateSurface from "../../components/StateSurface.vue";
import VirtualList from "../../components/VirtualList.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { TaskTimelineEntry } from "../../contracts/ui_capabilities.js";
import { provider_type_label } from "../settings/provider_labels.js";
import { entry_label, entry_outcome, module_label } from "./timeline_labels.js";

const props = defineProps<{
  readonly entries: readonly TaskTimelineEntry[];
}>();

const { t, d } = useI18n();

const ROW_HEIGHT = 44;
const LIST_HEIGHT = "320px";
const ALL = "all";

const status_filter = ref<"all" | "success" | "error">("all");
const module_filter = ref<string>(ALL);

const status_options = computed(() => [
  { value: "all", label: t("diagnostics.task_timeline.filter_all") },
  { value: "success", label: t("diagnostics.task_timeline.filter_success") },
  { value: "error", label: t("diagnostics.task_timeline.filter_error") },
]);

const module_options = computed(() => {
  const modules = [...new Set(props.entries.map((entry) => entry.module_id))].sort((a, b) =>
    a.localeCompare(b),
  );
  return [
    { value: ALL, label: t("diagnostics.task_timeline.module_all") },
    ...modules.map((name) => ({ value: name, label: module_label(t, name) })),
  ];
});

const filtered_entries = computed(() =>
  props.entries.filter((entry) => {
    if (status_filter.value !== ALL && entry_outcome(entry) !== status_filter.value) {
      return false;
    }
    if (module_filter.value !== ALL && entry.module_id !== module_filter.value) {
      return false;
    }
    return true;
  }),
);

const status = computed(() => (filtered_entries.value.length === 0 ? "empty" : "ready"));

function set_status_filter(value: string): void {
  if (value === "all" || value === "success" || value === "error") {
    status_filter.value = value;
  }
}

/** The recorded codes, for quoting in a bug report. */
function code_title(entry: TaskTimelineEntry): string {
  return entry.error_code === null
    ? entry.event_code
    : `${entry.event_code} · ${t("diagnostics.task_timeline.error_code_label")}: ${entry.error_code}`;
}

function occurred_at_label(iso: string): string {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? iso : d(parsed, "short_time");
}
</script>

<template>
  <SectionCard :title="t('diagnostics.task_timeline.title')" data-testid="task-timeline">
    <template #header-action>
      <span v-if="entries.length > 0" class="iw-badge iw-badge--pill iw-num tc-tabular-nums">
        {{ t("diagnostics.task_timeline.count_label", filtered_entries.length) }}
      </span>
    </template>

    <div v-if="entries.length > 0" class="iw-toolbar">
      <div class="max-w-full overflow-x-auto">
        <SegmentedControl
          :model-value="status_filter"
          :options="status_options"
          :label="t('diagnostics.task_timeline.title')"
          @update:model-value="set_status_filter"
        />
      </div>
      <div class="min-w-[150px]">
        <AppSelect
          v-model="module_filter"
          :options="module_options"
          :placeholder="t('diagnostics.task_timeline.module_all')"
          :aria-label="t('diagnostics.task_timeline.module_filter_label')"
          size="sm"
        />
      </div>
    </div>

    <StateSurface
      :status="status"
      :empty-message="
        entries.length > 0
          ? t('common.labels.no_match')
          : t('diagnostics.task_timeline.empty_description')
      "
      min-height="80px"
    >
      <div
        class="flex flex-col overflow-hidden rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)]"
      >
        <div
          v-if="filtered_entries.length > 0"
          class="grid grid-cols-[minmax(68px,0.75fr)_minmax(140px,2fr)_minmax(90px,1fr)_minmax(110px,1.2fr)] max-[820px]:grid-cols-[62px_minmax(0,1fr)_auto] max-[820px]:gap-2 items-center gap-3 border-b border-[var(--iw-hairline)] bg-[var(--iw-raised)] px-3 py-2 text-[12px] font-semibold text-[var(--iw-text-muted)]"
          data-testid="timeline-header"
        >
          <span class="truncate">{{ t("diagnostics.task_timeline.time_label") }}</span>
          <span class="truncate">{{ t("diagnostics.task_timeline.event_label") }}</span>
          <span class="truncate max-[820px]:hidden">{{
            t("diagnostics.task_timeline.module_label")
          }}</span>
          <span class="truncate">{{ t("diagnostics.task_timeline.provider_label") }}</span>
        </div>
        <VirtualList
          :items="filtered_entries"
          :item-size="ROW_HEIGHT"
          :height="LIST_HEIGHT"
          :aria-label="t('diagnostics.task_timeline.title')"
          :get-key="(entry: TaskTimelineEntry) => entry.event_id"
        >
          <template #default="{ item }">
            <div
              v-if="item"
              class="grid h-11 grid-cols-[minmax(68px,0.75fr)_minmax(140px,2fr)_minmax(90px,1fr)_minmax(110px,1.2fr)] max-[820px]:grid-cols-[62px_minmax(0,1fr)_auto] max-[820px]:gap-2 items-center gap-3 border-b border-[var(--iw-hairline)] px-3 text-[12.5px]"
              data-testid="timeline-row"
            >
              <span class="iw-mono tc-tabular-nums truncate text-[var(--iw-text-muted)]">
                {{ occurred_at_label(item.occurred_at) }}
              </span>
              <span
                class="line-clamp-2 leading-4"
                :class="
                  entry_outcome(item) === 'error'
                    ? 'text-[var(--iw-error)]'
                    : 'text-[var(--iw-text)]'
                "
                :title="code_title(item)"
                >{{ entry_label(t, item) }}</span
              >
              <span class="truncate max-[820px]:hidden text-[var(--iw-text-secondary)]">{{
                module_label(t, item.module_id)
              }}</span>
              <span class="truncate text-[var(--iw-text-secondary)]">{{
                item.provider_id ? provider_type_label(t, item.provider_id) : ""
              }}</span>
            </div>
          </template>
        </VirtualList>
      </div>
    </StateSurface>
  </SectionCard>
</template>
