<script setup lang="ts">
import { Activity, Copy, Download, Eye } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";

import { copy_text } from "../../clipboard.js";
import AppButton from "../../components/AppButton.vue";
import AppDialog from "../../components/AppDialog.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useDiagnosticsStore, useToastStore } from "../../stores/index.js";
import CapabilityMatrix from "./CapabilityMatrix.vue";
import StorageUsage from "./StorageUsage.vue";
import TaskTimeline from "./TaskTimeline.vue";

/** Never reads any `secret_reference`: diagnostics must not render credential material. */
const props = withDefaults(
  defineProps<{
    readonly state: StudioState;
    readonly controller: StudioController;
    readonly embedded?: boolean;
  }>(),
  {
    embedded: false,
  },
);

const { t } = useI18n();
const active_pinia = getActivePinia();
const diagnostics_store = active_pinia !== undefined ? useDiagnosticsStore(active_pinia) : null;
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

const preview_dialog_open = ref(false);
const local_refreshing = ref(false);

const snapshot = computed(() => props.state.diagnostics.snapshot);
const support_bundle_command = computed(() => props.state.diagnostics.support_bundle_command);
const is_exporting = computed(() => support_bundle_command.value.status === "pending");
const is_refreshing = computed(
  () => local_refreshing.value || (diagnostics_store?.refreshing ?? false),
);

const formatted_bundle = computed(() =>
  support_bundle_command.value.status === "success"
    ? JSON.stringify(support_bundle_command.value.result, null, 2)
    : "",
);

onMounted(() => {
  void props.controller.load_diagnostics_timeline();
});

async function refresh_diagnostics(): Promise<void> {
  if (local_refreshing.value) {
    return;
  }
  local_refreshing.value = true;
  try {
    if (diagnostics_store !== null) {
      await diagnostics_store.refresh();
    }
    await props.controller.load_diagnostics_timeline();
  } finally {
    local_refreshing.value = false;
  }
}

function export_bundle(): void {
  void props.controller.export_support_bundle();
}

async function copy_bundle(): Promise<void> {
  if (formatted_bundle.value === "") {
    return;
  }
  try {
    await copy_text(formatted_bundle.value);
    toast_store?.success(t("diagnostics.support_bundle.copied_toast"));
  } catch (error) {
    toast_store?.error(error_label(t, error));
  }
}

function download_bundle(): void {
  if (formatted_bundle.value === "") {
    return;
  }
  const blob = new Blob([formatted_bundle.value], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "inkwell-diagnostic-report.json";
  anchor.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="iw-stack" data-testid="diagnostics-view">
    <p
      v-if="diagnostics_store?.refresh_error"
      class="iw-field-error m-0"
      role="alert"
      data-testid="diagnostics-refresh-error"
    >
      {{
        t("diagnostics.refresh_failed", { reason: error_label(t, diagnostics_store.refresh_error) })
      }}
    </p>

    <div class="iw-grid-2">
      <CapabilityMatrix
        :matrix="snapshot?.capability_matrix ?? {}"
        :helper-version="snapshot?.helper_version ?? null"
        :refreshing="is_refreshing"
        @refresh="void refresh_diagnostics()"
      />

      <StorageUsage
        :usage-bytes="snapshot?.storage_usage_bytes ?? null"
        :quota-bytes="snapshot?.storage_quota_bytes ?? null"
        :refreshing="is_refreshing"
        @refresh="void refresh_diagnostics()"
      />
    </div>

    <SectionCard
      :title="t('diagnostics.support_bundle.title')"
      :subtitle="t('diagnostics.support_bundle.description')"
      data-testid="support-bundle"
    >
      <template #header-action>
        <span class="iw-badge iw-badge--success iw-badge--pill">
          {{ t("diagnostics.support_bundle.redacted_badge") }}
        </span>
      </template>

      <div class="iw-toolbar">
        <AppButton
          :label="t('diagnostics.support_bundle.export_action')"
          :icon="Activity"
          variant="primary"
          size="sm"
          :pending="is_exporting"
          @click="export_bundle"
        />
        <AppButton
          v-if="support_bundle_command.status === 'success'"
          :label="t('common.actions.download')"
          :icon="Download"
          variant="secondary"
          size="sm"
          @click="download_bundle"
        />
        <AppButton
          v-if="support_bundle_command.status === 'success'"
          :label="t('diagnostics.support_bundle.copy_action')"
          :icon="Copy"
          variant="soft"
          size="sm"
          @click="void copy_bundle()"
        />
        <AppButton
          v-if="support_bundle_command.status === 'success'"
          :label="t('diagnostics.support_bundle.preview_action')"
          :icon="Eye"
          variant="ghost"
          size="sm"
          @click="preview_dialog_open = true"
        />
      </div>

      <p
        v-if="support_bundle_command.status === 'success'"
        class="text-[13px] text-[var(--iw-success)]"
        data-testid="support-bundle-summary"
      >
        {{
          t("diagnostics.support_bundle.summary", {
            errors: support_bundle_command.result.error_codes.length,
            entries: support_bundle_command.result.timeline.length,
          })
        }}
      </p>
      <p
        v-else-if="support_bundle_command.status === 'error'"
        class="text-[13px] text-[var(--iw-error)]"
        role="alert"
      >
        {{ error_label(t, support_bundle_command.failure.code) }}
      </p>

      <pre
        v-if="support_bundle_command.status === 'success'"
        class="iw-mono m-0 max-h-[260px] overflow-auto whitespace-pre rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5 text-[12px] leading-relaxed text-[var(--iw-text-secondary)]"
        data-testid="support-bundle-preview"
        >{{ formatted_bundle }}</pre>
    </SectionCard>

    <TaskTimeline :entries="state.diagnostics.timeline" />

    <AppDialog
      :open="preview_dialog_open && support_bundle_command.status === 'success'"
      :title="t('diagnostics.support_bundle.title')"
      :description="t('diagnostics.support_bundle.description')"
      :close-label="t('common.actions.close')"
      size="lg"
      @update:open="(open) => (preview_dialog_open = open)"
    >
      <pre
        class="iw-mono m-0 max-h-[380px] overflow-auto whitespace-pre rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5 text-[12px] leading-relaxed text-[var(--iw-text-secondary)]"
        >{{ formatted_bundle }}</pre>
      <template #footer>
        <span class="iw-badge iw-badge--success iw-badge--pill">
          {{ t("diagnostics.support_bundle.redacted_badge") }}
        </span>
        <div class="iw-row">
          <AppButton
            :label="t('diagnostics.support_bundle.copy_action')"
            :icon="Copy"
            variant="soft"
            size="sm"
            @click="void copy_bundle()"
          />
          <AppButton
            :label="t('common.actions.download')"
            :icon="Download"
            variant="primary"
            size="sm"
            @click="download_bundle"
          />
        </div>
      </template>
    </AppDialog>
  </div>
</template>
