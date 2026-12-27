<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import { PanelRight, Pin, RotateCcw, Search, Upload } from "lucide-vue-next";
import { computed, inject, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";

import { format_byte_size } from "../../../i18n/create_i18n.js";
import AppButton from "../../components/AppButton.vue";
import AppDialog from "../../components/AppDialog.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect, { type AppSelectOption } from "../../components/AppSelect.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import StateSurface from "../../components/StateSurface.vue";
import { EntityInspector, PageHeader } from "../../components/layout/index.js";
import { SHELL_INSPECTOR_HOST_KEY } from "../../contracts/portal_keys.js";
import type { GalleryRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import {
  IMPORTED_PROVIDER,
  useDiagnosticsStore,
  useGalleryStore,
  useShellStore,
  useToastStore,
  type GalleryStatusFilter,
  type GalleryTimeFilter,
} from "../../stores/index.js";
import BulkActionBar from "./BulkActionBar.vue";
import { gallery_provider_label } from "./gallery_provider_label.js";
import ImageGrid from "./ImageGrid.vue";
import ImageMetadataInspector from "./ImageMetadataInspector.vue";
import ImagePreviewDialog from "./ImagePreviewDialog.vue";
import { extract_generation_parameters, image_media_type } from "./image_metadata.js";
import { use_gallery_action } from "./use_gallery_action.js";

const props = defineProps<{
  readonly state?: StudioState;
  readonly controller?: StudioController;
  readonly gridWidthOverride?: number;
}>();

const { t, locale } = useI18n();
const gallery = useGalleryStore();
const shell = useShellStore();
const diagnostics = useDiagnosticsStore();
const toast = useToastStore();
const attempt = use_gallery_action();
const shell_hosts_inspector = inject(SHELL_INSPECTOR_HOST_KEY, false);

const ALL_PROVIDERS = "all";

const provider_options = computed<readonly AppSelectOption[]>(() => [
  { value: ALL_PROVIDERS, label: t("gallery.filters.all_providers") },
  ...gallery.available_providers.map((provider_id) => ({
    value: provider_id,
    label: gallery_provider_label(t, provider_id === IMPORTED_PROVIDER ? null : provider_id),
  })),
]);

const time_options = computed<readonly AppSelectOption[]>(() => [
  { value: "all", label: t("gallery.filters.range_all") },
  { value: "today", label: t("gallery.filters.range_today") },
  { value: "week", label: t("gallery.filters.range_week") },
  { value: "month", label: t("gallery.filters.range_month") },
]);

const status_options = computed<readonly AppSelectOption[]>(() => [
  { value: "all", label: t("gallery.filters.status_all") },
  { value: "pinned", label: t("gallery.filters.status_pinned") },
  { value: "detached", label: t("gallery.filters.status_detached") },
  { value: "corrupted", label: t("gallery.filters.status_corrupted") },
]);

const has_active_filters = computed(
  () =>
    gallery.search_query.trim() !== "" ||
    gallery.provider_filter !== ALL_PROVIDERS ||
    gallery.time_filter !== "all" ||
    gallery.status_filter !== "all",
);

const pinned_count = computed(() => gallery.records.filter((record) => record.pinned).length);
const corrupted_count = computed(() => gallery.records.filter((record) => record.corrupted).length);
const detached_count = computed(
  () =>
    gallery.records.filter(
      (record) => !record.corrupted && (record.detached_from_message || record.quarantined),
    ).length,
);

const header_subtitle = computed(() =>
  t("gallery.summary", {
    total: gallery.records.length,
    pinned: pinned_count.value,
    detached: detached_count.value,
    corrupted: corrupted_count.value,
  }),
);

const resolved_locale = computed<"en" | "zh-CN">(() => (locale.value === "zh-CN" ? "zh-CN" : "en"));

const cache_occupancy = computed<{ label: string; fraction: number } | null>(() => {
  const snapshot = diagnostics.snapshot ?? props.state?.diagnostics.snapshot ?? null;
  if (!snapshot || snapshot.storage_usage_bytes === null || snapshot.storage_quota_bytes === null) {
    return null;
  }
  const quota = snapshot.storage_quota_bytes;
  return {
    label: t("gallery.cache_occupancy.description", {
      used: format_byte_size(snapshot.storage_usage_bytes, resolved_locale.value),
      limit: format_byte_size(quota, resolved_locale.value),
    }),
    fraction: quota > 0 ? Math.min(1, snapshot.storage_usage_bytes / quota) : 0,
  };
});

const all_visible_selected = computed(
  () =>
    gallery.filtered_records.length > 0 &&
    gallery.filtered_records.every((record) => gallery.checked_ids.has(record.id)),
);

const selected_count_label = computed(() =>
  t("gallery.selection.selected_count", gallery.checked_ids.size),
);

function toggle_pinned_chip(): void {
  gallery.status_filter = gallery.status_filter === "pinned" ? "all" : "pinned";
}

function toggle_inspector(): void {
  if (shell.inspector_open) {
    shell.close_inspector();
    return;
  }
  const target = gallery.selected_record ?? gallery.filtered_records[0] ?? gallery.records[0];
  if (target) {
    gallery.select_record(target.id, true);
  } else {
    shell.open_inspector();
  }
}

function select_tile(record_id: string): void {
  gallery.select_record(record_id, true);
}

function open_preview(record_id: string): void {
  gallery.select_record(record_id, false);
  gallery.open_preview(record_id);
}

/** The images shown when the preview opened, so unpinning one there does not end the browsing. */
const preview_ids = shallowRef<readonly Uuid[]>([]);
watch(
  () => gallery.preview_record_id,
  (record_id, previous_id) => {
    if (record_id !== null && (previous_id ?? null) === null) {
      const shown = gallery.filtered_records.map((record) => record.id);
      preview_ids.value = shown.includes(record_id) ? shown : [record_id];
    }
  },
  { immediate: true },
);
const preview_list = computed(() => {
  const existing = new Set(gallery.records.map((record) => record.id));
  return preview_ids.value.filter((id) => existing.has(id));
});
const preview_index = computed(() =>
  gallery.preview_record_id === null ? -1 : preview_list.value.indexOf(gallery.preview_record_id),
);
const has_previous = computed(() => preview_index.value > 0);
const has_next = computed(
  () => preview_index.value >= 0 && preview_index.value < preview_list.value.length - 1,
);

function step_preview(direction: -1 | 1): void {
  const next = preview_list.value[preview_index.value + direction];
  if (next !== undefined) {
    gallery.open_preview(next);
  }
}

const EXTENSION_BY_MEDIA_TYPE: Readonly<Record<string, string>> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

async function download_record(record: GalleryRecordSummary): Promise<void> {
  const bytes = await gallery.read_bytes(record.id);
  const extension = EXTENSION_BY_MEDIA_TYPE[record.media_type] ?? "png";
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: record.media_type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${record.id}.${extension}`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function download_preview(): void {
  const record = gallery.preview_record;
  if (record !== null) {
    void attempt(() => download_record(record));
  }
}

function toggle_preview_pin(): void {
  const record = gallery.preview_record;
  if (record !== null) {
    void attempt(() => gallery.pin(record.id, !record.pinned));
  }
}

async function download_selected(): Promise<void> {
  const targets = gallery.records.filter((record) => gallery.checked_ids.has(record.id));
  const failures: unknown[] = [];
  for (const record of targets) {
    try {
      await download_record(record);
    } catch (error) {
      failures.push(error);
    }
  }
  if (failures.length > 0) {
    toast.error(
      t("gallery.selection.download_failed", {
        n: failures.length,
        reason: error_label(t, failures[0]),
      }),
    );
  }
}

async function bulk_delete_selected(): Promise<void> {
  const ids = [...gallery.checked_ids];
  if (ids.length === 0) {
    return;
  }
  await gallery.bulk_delete(ids, {
    undo_label: t("app.deletion.undo"),
    failure_title: t("app.deletion.failed"),
  });
}

const checked_linked_ids = computed(() =>
  gallery.records
    .filter((record) => gallery.checked_ids.has(record.id) && record.source_message_id !== null)
    .map((record) => record.id),
);

async function bulk_detach_selected(): Promise<void> {
  if (await attempt(() => gallery.bulk_detach(checked_linked_ids.value))) {
    gallery.clear_checked();
    toast.info(t("gallery.metadata_inspector.detached_toast"));
  }
}

/* ---------- Bulk Tag Dialog ---------- */

const bulk_tag_open = ref(false);
const bulk_tag_input = ref("");
const bulk_tagging = ref(false);

async function apply_bulk_tags(): Promise<void> {
  const ids = [...gallery.checked_ids];
  const tags = bulk_tag_input.value
    .split(/[,，、]/u)
    .map((item) => item.trim())
    .filter((item) => item !== "");
  if (ids.length === 0 || tags.length === 0 || bulk_tagging.value) {
    return;
  }
  bulk_tagging.value = true;
  const applied = await attempt(async () => {
    for (const tag of tags) {
      await gallery.bulk_add_tag(ids, tag);
    }
  });
  bulk_tagging.value = false;
  if (applied) {
    bulk_tag_open.value = false;
    bulk_tag_input.value = "";
    toast.success(t("gallery.selection.tag_applied", { n: ids.length }));
  }
}

/* ---------- Import Image Dialog ---------- */

const import_open = ref(false);
const import_file = ref<File | null>(null);
const import_note = ref("");
const import_tags = ref("");
const import_pin = ref(false);
const importing = ref(false);
const import_file_input = ref<HTMLInputElement | null>(null);

function on_import_file_change(event: Event): void {
  const input = event.target as HTMLInputElement;
  import_file.value = input.files?.[0] ?? null;
}

function open_import_dialog(): void {
  import_file.value = null;
  import_note.value = "";
  import_tags.value = "";
  import_pin.value = false;
  import_open.value = true;
}

async function confirm_import(): Promise<void> {
  const file = import_file.value;
  if (!file || importing.value) {
    return;
  }
  importing.value = true;
  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const media_type = image_media_type(bytes);
    if (media_type === null) {
      toast.error(t("gallery.import.failed", { reason: t("gallery.import.unsupported") }));
      return;
    }
    const extracted = extract_generation_parameters(bytes);
    const tags = import_tags.value
      .split(/[,，、]/u)
      .map((item) => item.trim())
      .filter((item) => item !== "");
    const steps_num = extracted?.steps ? Number.parseInt(extracted.steps, 10) : null;
    const record = await gallery.import_image({
      bytes,
      media_type,
      ...(extracted === null ? {} : { provider_id: extracted.source }),
      note: import_note.value.trim(),
      tags,
      positive_prompt: extracted?.positive_prompt ?? null,
      negative_prompt: extracted?.negative_prompt ?? null,
      model_id: extracted?.model ?? null,
      seed: extracted?.seed ?? null,
      steps: steps_num !== null && Number.isFinite(steps_num) ? steps_num : null,
      sampler: extracted?.sampler ?? null,
    });
    if (import_pin.value) {
      await gallery.pin(record.id, true);
    }
    import_open.value = false;
    gallery.select_record(record.id, true);
    toast.success(t("gallery.import.success"));
  } catch (caught) {
    toast.error(t("gallery.import.failed", { reason: error_label(t, caught) }));
  } finally {
    importing.value = false;
  }
}

/** The cached thumbnail, or the full image when no thumbnail can be made for it. */
async function read_tile_image(record: GalleryRecordSummary): Promise<Blob> {
  try {
    const thumbnail = await gallery.read_thumbnail(record.id);
    return new Blob([new Uint8Array(thumbnail)], { type: "image/webp" });
  } catch {
    const bytes = await gallery.read_bytes(record.id);
    return new Blob([new Uint8Array(bytes)], { type: record.media_type });
  }
}

const is_loading = computed(
  () => shell.loading.has("gallery") || props.state?.loading.has("gallery") === true,
);

const grid_status = computed(() => {
  if (is_loading.value) {
    return "loading" as const;
  }
  return gallery.filtered_records.length === 0 ? ("empty" as const) : ("ready" as const);
});
</script>

<template>
  <div class="iw-gallery-shell" data-testid="gallery-view">
    <div class="iw-gallery-canvas">
      <PageHeader :title="t('nav.gallery')" :subtitle="header_subtitle">
        <template #actions>
          <AppButton
            :icon="Upload"
            :label="t('gallery.import.action')"
            variant="soft"
            size="sm"
            data-testid="gallery-import-open"
            @click="open_import_dialog"
          />
          <AppButton
            :icon="PanelRight"
            :label="t('common.inspector.title')"
            :variant="shell.inspector_open ? 'soft' : 'ghost'"
            size="sm"
            data-testid="gallery-inspector-toggle"
            @click="toggle_inspector"
          />
        </template>
      </PageHeader>

      <section class="iw-card !p-3.5 !gap-3 shrink-0" :aria-label="t('gallery.filters.title')">
        <div class="flex items-center flex-wrap gap-2.5 min-w-0">
          <div class="flex-1 basis-[220px] min-w-[160px] max-md:basis-full">
            <AppInput
              v-model="gallery.search_query"
              type="search"
              :leading-icon="Search"
              :placeholder="t('gallery.filters.search_placeholder')"
              :aria-label="t('gallery.filters.search_placeholder')"
              data-testid="gallery-search"
            />
          </div>

          <div class="w-[152px] max-md:flex-1 max-md:basis-[calc(50%-5px)] min-w-[124px]">
            <AppSelect
              :key="`provider-${locale}`"
              :model-value="gallery.provider_filter"
              :options="provider_options"
              :placeholder="t('gallery.filters.provider_label')"
              :aria-label="t('gallery.filters.provider_label')"
              data-testid="gallery-provider-filter"
              @update:model-value="
                (value) => {
                  gallery.provider_filter = value;
                }
              "
            />
          </div>

          <div class="w-[144px] max-md:flex-1 max-md:basis-[calc(50%-5px)] min-w-[120px]">
            <AppSelect
              :key="`time-${locale}`"
              :model-value="gallery.time_filter"
              :options="time_options"
              :placeholder="t('gallery.filters.date_range_label')"
              :aria-label="t('gallery.filters.date_range_label')"
              data-testid="gallery-range"
              @update:model-value="
                (value) => {
                  gallery.time_filter = value as GalleryTimeFilter;
                }
              "
            />
          </div>

          <div class="w-[156px] max-md:flex-1 max-md:basis-full min-w-[126px]">
            <AppSelect
              :key="`status-${locale}`"
              :model-value="gallery.status_filter"
              :options="status_options"
              :placeholder="t('gallery.filters.status_label')"
              :aria-label="t('gallery.filters.status_label')"
              data-testid="gallery-status-filter"
              @update:model-value="
                (value) => {
                  gallery.status_filter = value as GalleryStatusFilter;
                }
              "
            />
          </div>
        </div>

        <div class="flex items-center justify-between flex-wrap gap-2.5 min-w-0">
          <div class="flex items-center flex-wrap gap-2 min-w-0">
            <button
              type="button"
              class="iw-chip"
              :class="gallery.status_filter === 'pinned' && 'is-active'"
              :aria-pressed="gallery.status_filter === 'pinned'"
              data-testid="gallery-pinned-only"
              @click="toggle_pinned_chip"
            >
              <AppIcon :icon="Pin" :size="14" />
              {{ t("gallery.filters.pinned_only_label") }}
            </button>

            <span class="iw-badge iw-badge--pill iw-num tc-tabular-nums">
              {{
                t("gallery.filters.summary", {
                  shown: gallery.filtered_records.length,
                  total: gallery.records.length,
                })
              }}
            </span>

            <AppButton
              v-if="has_active_filters"
              :icon="RotateCcw"
              :label="t('gallery.filters.reset')"
              variant="ghost"
              size="xs"
              data-testid="gallery-reset-filters"
              @click="gallery.reset_filters()"
            />
          </div>

          <div
            v-if="cache_occupancy"
            class="flex items-center gap-3 px-3 py-1.5 rounded-[var(--iw-r-control)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] max-md:w-full max-md:flex-wrap max-md:justify-between max-md:gap-y-1.5 min-w-0"
            data-testid="gallery-cache-meter"
          >
            <span class="text-xs text-[var(--iw-text-muted)] whitespace-nowrap">
              {{ t("gallery.cache_occupancy.label") }}
            </span>
            <div
              class="iw-meter-track w-24 max-md:order-last max-md:w-full shrink-0"
              aria-hidden="true"
            >
              <div
                class="iw-meter-fill"
                :style="{
                  width: `${String(Math.max(2, Math.round(cache_occupancy.fraction * 100)))}%`,
                }"
              />
            </div>
            <span
              class="text-xs font-semibold text-[var(--iw-text-secondary)] iw-mono tc-tabular-nums whitespace-nowrap"
            >
              {{ cache_occupancy.label }}
            </span>
          </div>
        </div>
      </section>

      <StateSurface
        :status="grid_status"
        :empty-title="
          gallery.records.length === 0 ? t('gallery.empty_title') : t('common.labels.no_match')
        "
        :empty-message="
          gallery.records.length === 0
            ? t('gallery.empty_description')
            : t('gallery.filters.no_match_hint')
        "
        min-height="240px"
      >
        <template #skeleton>
          <div
            class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full"
            aria-hidden="true"
          >
            <div
              v-for="index in 12"
              :key="index"
              class="iw-skeleton-block aspect-[3/4] rounded-[var(--iw-r-art)] animate-pulse"
              data-testid="gallery-skeleton-tile"
            />
          </div>
        </template>

        <template #action>
          <div class="iw-row justify-center">
            <AppButton
              v-if="has_active_filters"
              :icon="RotateCcw"
              :label="t('gallery.filters.reset')"
              variant="soft"
              size="sm"
              @click="gallery.reset_filters()"
            />
            <AppButton
              :icon="Upload"
              :label="t('gallery.import.action')"
              variant="primary"
              size="sm"
              @click="open_import_dialog"
            />
          </div>
        </template>

        <ImageGrid
          :records="gallery.filtered_records"
          :selected-ids="gallery.checked_ids"
          :active-id="shell.inspector_open ? gallery.selected_record_id : null"
          :read-image="read_tile_image"
          :thumbnail-failed-label="t('gallery.thumbnail_failed')"
          :pinned-label="t('gallery.filters.status_pinned')"
          :detached-label="t('gallery.status.detached')"
          :corrupted-label="t('gallery.status.corrupted')"
          :corrupted-title="t('gallery.status.corrupted_title')"
          :select-label="t('gallery.select_image_action')"
          :open-label="t('gallery.open_preview_action')"
          :preview-label="t('common.actions.enlarge')"
          :grid-label="t('nav.gallery')"
          :width-override="gridWidthOverride ?? null"
          @open="select_tile"
          @preview="open_preview"
          @toggle-select="(id) => gallery.toggle_checked(id)"
          @select-ids="(ids, mode) => gallery.set_checked(ids, mode)"
        />
      </StateSurface>
    </div>

    <EntityInspector
      v-if="!shell_hosts_inspector"
      :open="shell.inspector_open && gallery.selected_record !== null"
      :title="t('common.inspector.title')"
      :close-label="t('common.actions.close')"
      @update:open="(value) => !value && shell.close_inspector()"
      @close="shell.close_inspector()"
    >
      <ImageMetadataInspector
        v-if="gallery.selected_record"
        :record="gallery.selected_record"
        :show-preview="true"
        @close="shell.close_inspector()"
        @open-preview="open_preview"
      />
    </EntityInspector>

    <BulkActionBar
      v-if="gallery.checked_ids.size > 0"
      :selected-count-label="selected_count_label"
      :select-all-label="t('common.actions.select_all')"
      :all-selected="all_visible_selected"
      :tag-label="t('gallery.selection.tag_action')"
      :download-label="t('gallery.selection.download_action')"
      :delete-label="t('gallery.selection.delete_action')"
      :detach-label="t('gallery.selection.detach_action')"
      :clear-label="t('common.actions.deselect_all')"
      :can-detach="checked_linked_ids.length > 0"
      @select-all="gallery.toggle_select_all_visible()"
      @tag="bulk_tag_open = true"
      @download="() => void download_selected()"
      @delete="() => void bulk_delete_selected()"
      @detach="() => void bulk_detach_selected()"
      @clear="gallery.clear_checked()"
    />

    <ImagePreviewDialog
      :open="gallery.preview_record !== null"
      :record="gallery.preview_record"
      :current-index="preview_index"
      :total-count="preview_list.length"
      :has-previous="has_previous"
      :has-next="has_next"
      :read-bytes="(id) => gallery.read_bytes(id)"
      @update:open="(value) => !value && gallery.close_preview()"
      @previous="step_preview(-1)"
      @next="step_preview(1)"
      @toggle-pin="toggle_preview_pin"
      @download="download_preview"
    />

    <AppDialog
      :open="bulk_tag_open"
      :title="t('gallery.selection.tag_dialog_title')"
      :description="t('gallery.selection.tag_dialog_description', { n: gallery.checked_ids.size })"
      :close-label="t('common.actions.close')"
      size="sm"
      @update:open="(value) => (bulk_tag_open = value)"
    >
      <FieldGroup :label="t('gallery.import.tags_label')">
        <template #default="{ fieldId }">
          <AppInput
            :id="fieldId"
            v-model="bulk_tag_input"
            :placeholder="t('gallery.import.tags_placeholder')"
            @keydown.enter.prevent="() => void apply_bulk_tags()"
          />
        </template>
      </FieldGroup>
      <template #footer>
        <AppButton
          :label="t('common.actions.cancel')"
          variant="ghost"
          @click="bulk_tag_open = false"
        />
        <AppButton
          :label="t('gallery.selection.tag_apply')"
          variant="primary"
          :pending="bulk_tagging"
          :disabled="bulk_tag_input.trim() === ''"
          @click="() => void apply_bulk_tags()"
        />
      </template>
    </AppDialog>

    <AppDialog
      :open="import_open"
      :title="t('gallery.import.title')"
      :description="t('gallery.import.description')"
      :close-label="t('common.actions.close')"
      @update:open="(value) => (import_open = value)"
    >
      <div class="iw-stack iw-stack--sm">
        <div
          class="flex items-center justify-between flex-wrap gap-3 p-4 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-dashed border-[var(--iw-border-hover)]"
        >
          <div class="min-w-0">
            <strong class="block text-[13.5px] font-medium text-[var(--iw-text)]">
              {{ import_file?.name ?? t("gallery.import.no_file") }}
            </strong>
            <span class="iw-hint">PNG / WebP / JPEG</span>
          </div>
          <input
            ref="import_file_input"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            class="hidden"
            @change="on_import_file_change"
          />
          <AppButton
            :icon="Upload"
            :label="t('gallery.import.choose_file')"
            variant="soft"
            size="sm"
            @click="import_file_input?.click()"
          />
        </div>

        <FieldGroup :label="t('gallery.import.note_label')">
          <template #default="{ fieldId }">
            <AppInput
              :id="fieldId"
              v-model="import_note"
              :placeholder="t('gallery.import.note_placeholder')"
            />
          </template>
        </FieldGroup>

        <FieldGroup :label="t('gallery.import.tags_label')">
          <template #default="{ fieldId }">
            <AppInput
              :id="fieldId"
              v-model="import_tags"
              :placeholder="t('gallery.import.tags_placeholder')"
            />
          </template>
        </FieldGroup>

        <AppSwitch v-model="import_pin" :label="t('gallery.import.pin_label')" />
      </div>

      <template #footer>
        <AppButton
          :label="t('common.actions.cancel')"
          variant="ghost"
          @click="import_open = false"
        />
        <AppButton
          :label="t('gallery.import.confirm')"
          variant="primary"
          :pending="importing"
          :disabled="import_file === null"
          @click="() => void confirm_import()"
        />
      </template>
    </AppDialog>
  </div>
</template>
