<script setup lang="ts">
import { AlertTriangle, RefreshCw } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import { format_byte_size } from "../../../i18n/create_i18n.js";
import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import SectionCard from "../../components/layout/SectionCard.vue";

const props = withDefaults(
  defineProps<{
    readonly usageBytes: number | null;
    readonly quotaBytes: number | null;
    readonly refreshing?: boolean;
  }>(),
  {
    refreshing: false,
  },
);

const emit = defineEmits<{
  refresh: [];
}>();

const { t, locale } = useI18n();

const HIGH_PRESSURE_RATIO = 0.9;

const ratio = computed<number | null>(() => {
  if (props.usageBytes === null || props.quotaBytes === null || props.quotaBytes <= 0) {
    return null;
  }
  return Math.min(1, Math.max(0, props.usageBytes / props.quotaBytes));
});

const percent_text = computed<string | null>(() =>
  ratio.value === null ? null : (ratio.value * 100).toFixed(1),
);

const is_high_pressure = computed(() => ratio.value !== null && ratio.value >= HIGH_PRESSURE_RATIO);

function format_bytes(value: number): string {
  return format_byte_size(value, locale.value as "en" | "zh-CN");
}
</script>

<template>
  <SectionCard :title="t('diagnostics.storage_usage.title')" data-testid="storage-usage">
    <template #header-action>
      <div class="iw-row">
        <span
          v-if="percent_text !== null"
          class="iw-badge iw-badge--pill iw-mono"
          :class="is_high_pressure ? 'iw-badge--warning' : 'iw-badge--success'"
        >
          {{ t("diagnostics.storage_usage.used_percent", { percent: percent_text }) }}
        </span>
        <AppButton
          :label="t('diagnostics.storage_usage.refresh_action')"
          :icon="RefreshCw"
          variant="ghost"
          size="xs"
          :pending="refreshing"
          data-testid="storage-usage-refresh"
          @click="emit('refresh')"
        />
      </div>
    </template>

    <div
      class="flex flex-col gap-3 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5"
    >
      <div class="flex items-center justify-between gap-3">
        <span class="iw-label text-[13px]">{{
          t("diagnostics.storage_usage.estimate_label")
        }}</span>
        <span class="iw-mono tc-tabular-nums text-[13px] font-semibold text-[var(--iw-text)]">
          {{ usageBytes === null ? t("status.unknown") : format_bytes(usageBytes) }}
        </span>
      </div>

      <div v-if="ratio !== null" class="iw-meter">
        <div class="iw-meter-track">
          <div
            class="iw-meter-fill"
            :class="is_high_pressure ? 'iw-meter-fill--warning' : 'iw-meter-fill--success'"
            :style="{ width: `${Math.max(1, ratio * 100).toFixed(1)}%` }"
          />
        </div>
      </div>

      <div class="flex items-center justify-between gap-3">
        <span class="iw-hint">{{ t("diagnostics.storage_usage.quota_label") }}</span>
        <span
          v-if="quotaBytes !== null"
          class="iw-mono tc-tabular-nums text-[12.5px] text-[var(--iw-text-secondary)]"
          data-testid="storage-quota-value"
        >
          {{ format_bytes(quotaBytes) }}
        </span>
        <span v-else class="iw-badge iw-badge--warning" data-testid="storage-quota-unavailable">
          {{ t("diagnostics.storage_usage.quota_unavailable") }}
        </span>
      </div>
    </div>

    <div
      v-if="is_high_pressure"
      class="flex items-start gap-2.5 rounded-lg bg-[var(--iw-warning-soft)] px-3.5 py-2.5 text-[13px] text-[var(--iw-text)]"
      role="alert"
      data-testid="storage-quota-high-pressure"
    >
      <AppIcon :icon="AlertTriangle" :size="15" class="mt-0.5 shrink-0 text-[var(--iw-warning)]" />
      <span>{{ t("diagnostics.storage_usage.quota_high_pressure") }}</span>
    </div>

    <div class="flex items-center justify-between gap-3 pt-1">
      <span class="text-[13px] text-[var(--iw-text-secondary)]">
        {{ t("diagnostics.storage_usage.cache_references_label") }}
      </span>
      <span class="iw-badge iw-badge--warning" data-testid="cache-references-value">
        {{ t("diagnostics.storage_usage.cache_references_unavailable") }}
      </span>
    </div>
  </SectionCard>
</template>
