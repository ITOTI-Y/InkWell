<script setup lang="ts">
import type { TavernCanvasSettings } from "@tavern-canvas/contracts";
import { Download, Upload } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { StudioController } from "../../controllers/studio_controller.js";
import { useToastStore } from "../../stores/index.js";

const props = withDefaults(
  defineProps<{
    readonly settings: TavernCanvasSettings | null;
    readonly assetCount?: number;
    readonly galleryCount?: number;
    readonly controller: StudioController;
  }>(),
  {
    assetCount: 0,
    galleryCount: 0,
  },
);

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

const archive_export_pending = ref(false);
const archive_export_error = ref<string | null>(null);
const archive_import_pending = ref(false);
const archive_import_error = ref<string | null>(null);
const file_input = ref<HTMLInputElement | null>(null);

const glossary_count = computed(() => props.settings?.translation.glossary.length ?? 0);
const size_set_count = computed(() => props.settings?.illustration.size_sets.length ?? 0);

/** Lightweight host pointer estimate (< 4 KiB) persisted inside SillyTavern extensionSettings. */
const host_pointer_kib = computed(() => {
  const s = props.settings;
  if (s === null) {
    return "0.40 KiB";
  }
  const pointer = {
    schema_version: s.schema_version,
    active_namespace: s.active_namespace,
    locale: s.locale,
    credential_storage_mode: s.credential_storage_mode,
    active_provider_profile_id: s.active_provider_profile_id,
    global_concurrency: s.global_concurrency,
    auto_generation_enabled: s.auto_generation_enabled,
    ui: s.ui,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(pointer)).byteLength;
  return `${(bytes / 1024).toFixed(2)} KiB`;
});

async function export_archive(): Promise<void> {
  if (archive_export_pending.value) {
    return;
  }
  archive_export_pending.value = true;
  archive_export_error.value = null;
  try {
    const blob = await props.controller.export_settings_archive();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "inkwell-archive.zip";
    anchor.click();
    URL.revokeObjectURL(url);
    toast_store?.success(t("settings.data.archive_exported_toast"));
  } catch {
    archive_export_error.value = t("errors.unexpected");
    toast_store?.error(t("errors.unexpected"));
  } finally {
    archive_export_pending.value = false;
  }
}

function trigger_import_picker(): void {
  file_input.value?.click();
}

async function handle_import_file(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file || archive_import_pending.value) {
    return;
  }
  archive_import_pending.value = true;
  archive_import_error.value = null;
  try {
    await props.controller.import_settings_archive(file);
    toast_store?.success(t("settings.data.archive_imported_toast"));
  } catch {
    archive_import_error.value = t("errors.unexpected");
    toast_store?.error(t("errors.unexpected"));
  } finally {
    archive_import_pending.value = false;
  }
}
</script>

<template>
  <SectionCard
    :title="t('settings.data.archive_title')"
    :subtitle="t('settings.data.archive_subtitle')"
    data-testid="data-settings"
  >
    <template #header-action>
      <div class="iw-row">
        <span class="iw-badge iw-badge--success iw-badge--pill">
          {{ t("settings.data.idb_badge") }}
        </span>
        <span
          class="iw-badge iw-badge--accent iw-badge--pill iw-mono"
          data-testid="host-pointer-badge"
        >
          {{ t("settings.data.host_pointer_badge", { size: host_pointer_kib }) }}
        </span>
      </div>
    </template>

    <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      <div
        class="flex flex-col gap-0.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
      >
        <span class="iw-hint">{{ t("settings.data.archive_item_settings") }}</span>
        <span class="iw-num text-[13px] font-semibold text-[var(--iw-text)]">
          {{ t("settings.data.archive_item_settings_val") }}
        </span>
      </div>
      <div
        class="flex flex-col gap-0.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
      >
        <span class="iw-hint">{{ t("settings.data.archive_item_glossary") }}</span>
        <span class="iw-num text-[13px] font-semibold text-[var(--iw-text)]">
          {{ t("settings.data.archive_item_glossary_val", { count: glossary_count }) }}
        </span>
      </div>
      <div
        class="flex flex-col gap-0.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
      >
        <span class="iw-hint">{{ t("settings.data.archive_item_sizesets") }}</span>
        <span class="iw-num text-[13px] font-semibold text-[var(--iw-text)]">
          {{ t("settings.data.archive_item_sizesets_val", { count: size_set_count }) }}
        </span>
      </div>
      <div
        class="flex flex-col gap-0.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
      >
        <span class="iw-hint">{{ t("settings.data.archive_item_assets") }}</span>
        <span class="iw-num text-[13px] font-semibold text-[var(--iw-text)]">
          {{ t("settings.data.archive_item_assets_val", { count: assetCount }) }}
        </span>
      </div>
      <div
        class="flex flex-col gap-0.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
      >
        <span class="iw-hint">{{ t("settings.data.archive_item_gallery") }}</span>
        <span class="iw-num text-[13px] font-semibold text-[var(--iw-text)]">
          {{ t("settings.data.archive_item_gallery_val", { count: galleryCount }) }}
        </span>
      </div>
      <div
        class="flex flex-col gap-0.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5"
      >
        <span class="iw-hint">{{ t("settings.data.archive_item_security") }}</span>
        <span class="text-[13px] font-semibold text-[var(--iw-text)]">
          {{ t("settings.data.archive_item_security_val") }}
        </span>
      </div>
    </div>

    <div class="iw-toolbar">
      <AppButton
        :label="t('settings.data.archive_export_action')"
        :icon="Download"
        variant="primary"
        size="sm"
        :pending="archive_export_pending"
        @click="void export_archive()"
      />
      <AppButton
        :label="t('settings.data.archive_import_action')"
        :icon="Upload"
        variant="soft"
        size="sm"
        :pending="archive_import_pending"
        @click="trigger_import_picker"
      />
      <input
        ref="file_input"
        type="file"
        accept=".zip,application/zip"
        class="iw-sr-only"
        :aria-label="t('settings.data.archive_import_action')"
        data-testid="archive-import-input"
        @change="void handle_import_file($event)"
      />
    </div>

    <p class="iw-hint m-0">{{ t("settings.data.archive_import_description") }}</p>
    <p v-if="archive_export_error" class="iw-field-error m-0" role="alert">
      {{ archive_export_error }}
    </p>
    <p v-if="archive_import_error" class="iw-field-error m-0" role="alert">
      {{ archive_import_error }}
    </p>
  </SectionCard>
</template>
