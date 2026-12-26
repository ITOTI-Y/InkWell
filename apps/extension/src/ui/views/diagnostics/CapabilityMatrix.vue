<script setup lang="ts">
import type { CapabilityMatrix } from "@tavern-canvas/contracts";
import { Check, RefreshCw, X } from "lucide-vue-next";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import { CAPABILITY_MATRIX_IDS, capability_label } from "./capability_labels.js";

withDefaults(
  defineProps<{
    readonly matrix: CapabilityMatrix;
    readonly helperVersion?: string | null;
    readonly refreshing?: boolean;
  }>(),
  {
    helperVersion: null,
    refreshing: false,
  },
);

const emit = defineEmits<{
  refresh: [];
}>();

const { t } = useI18n();
</script>

<template>
  <SectionCard
    :title="t('diagnostics.capability_matrix.title')"
    :subtitle="t('diagnostics.versions.title')"
    data-testid="capability-matrix"
  >
    <template #header-action>
      <AppButton
        :label="t('diagnostics.capability_matrix.refresh_action')"
        :icon="RefreshCw"
        variant="ghost"
        size="xs"
        :pending="refreshing"
        data-testid="diagnostics-recheck"
        @click="emit('refresh')"
      />
    </template>

    <div
      class="flex items-center justify-between gap-3 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
    >
      <span class="iw-hint">{{ t("diagnostics.versions.helper_label") }}</span>
      <span class="iw-mono tc-tabular-nums text-[12.5px] font-semibold text-[var(--iw-text)]">
        {{ helperVersion ?? t("status.unknown") }}
      </span>
    </div>

    <div class="flex flex-col divide-y divide-[var(--iw-hairline)]">
      <div
        v-for="id in CAPABILITY_MATRIX_IDS"
        :key="id"
        class="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
        :data-capability-id="id"
      >
        <span class="text-[13px] text-[var(--iw-text)]">{{ capability_label(t, id) }}</span>
        <span
          class="iw-badge iw-badge--pill"
          :class="matrix[id]?.available ? 'iw-badge--success' : 'iw-badge--error'"
          :data-available="matrix[id]?.available === true"
        >
          <AppIcon :icon="matrix[id]?.available ? Check : X" :size="13" />
          <span>
            {{
              matrix[id]?.available
                ? t("diagnostics.capability_matrix.available")
                : t("diagnostics.capability_matrix.unavailable")
            }}
          </span>
        </span>
      </div>
    </div>
  </SectionCard>
</template>
