<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Palette, Plus, Shuffle, Trash2, Upload } from "lucide-vue-next";
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSlider from "../../components/AppSlider.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import SegmentedControl, {
  type SegmentedControlOption,
} from "../../components/SegmentedControl.vue";
import StateSurface from "../../components/StateSurface.vue";
import ZoomableImage from "../../components/ZoomableImage.vue";
import { drop_undefined } from "../../components/_prop_utils.js";
import {
  CrudRail,
  PageHeader,
  SectionCard,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import type { AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import type { AssetFieldSpec } from "./asset_field_schema.js";
import { read_reference_image } from "./reference_image.js";
import { report_failure, try_toast_store, use_asset_image_src } from "./store_helpers.js";
import SaveStateBadge from "./SaveStateBadge.vue";
import { use_asset_category_panel } from "./use_asset_category_panel.js";

const NOVELAI = "novelai";
const GOOGLE = "google";

const props = defineProps<{
  readonly records: readonly AssetRecordSummary[];
  readonly loading: boolean;
  readonly controller: StudioController;
}>();

const { t } = useI18n();

const search_query = ref("");
const provider_filter = ref<"all" | "novelai" | "google">("all");
const checked = reactive(new Set<Uuid>());
const file_input = ref<HTMLInputElement | null>(null);
const image_error = ref<string | null>(null);

const filter_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "all", label: t("assets.vibe.provider_all") },
  { value: NOVELAI, label: "NovelAI" },
  { value: GOOGLE, label: "Google" },
]);

const provider_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: NOVELAI, label: t("assets.vibe.provider_novelai") },
  { value: GOOGLE, label: t("assets.vibe.provider_google") },
]);

const FIELDS = computed<readonly AssetFieldSpec[]>(() => [
  { key: "notes", label: t("assets.vibe.notes_label"), kind: "textarea" },
]);

const panel = use_asset_category_panel(
  "vibe",
  props.controller,
  () => FIELDS.value,
  () => t("errors.validation_required"),
  ["provider", "image", "image_sha256", "strength", "information_extracted"],
  { image: "image_thumbnail" },
);

function create_new(): void {
  panel.guard(() => {
    panel.open_create({
      provider: provider_filter.value === GOOGLE ? GOOGLE : NOVELAI,
      strength: 0.6,
      information_extracted: 1,
    });
  });
}

function payload_text(record: AssetRecordSummary, key: string): string {
  const value = record.payload[key];
  return typeof value === "string" ? value : "";
}

function record_provider(record: AssetRecordSummary): "novelai" | "google" {
  return record.payload.provider === GOOGLE ? GOOGLE : NOVELAI;
}

function record_cached_models(record: AssetRecordSummary | null): readonly string[] {
  const raw = record?.payload.cached_models;
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.filter((item): item is string => typeof item === "string" && item.trim() !== "");
}

const filtered_records = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  return props.records.filter((record) => {
    const prov = record_provider(record);
    if (provider_filter.value !== "all" && prov !== provider_filter.value) {
      return false;
    }
    if (needle === "") {
      return true;
    }
    return [record.display_name, payload_text(record, "notes"), prov]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
});

panel.follow_list(() => filtered_records.value);

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_records.value.map((record, index) => {
    const thumb = payload_text(record, "image_thumbnail") || payload_text(record, "image");
    const prov = record_provider(record);
    const strength = record.payload.strength;
    const subtitle =
      prov === GOOGLE
        ? t("assets.vibe.provider_google")
        : typeof strength === "number"
          ? `${t("assets.vibe.strength_label")} ${strength.toFixed(2)}`
          : t("assets.vibe.provider_novelai");
    const cached_count = record_cached_models(record).length;
    return {
      id: record.id,
      title: record.display_name,
      subtitle,
      badge: cached_count > 0 ? String(cached_count) : undefined,
      thumbnail: thumb === "" ? undefined : thumb,
      canMoveUp: index > 0,
      canMoveDown: index < filtered_records.value.length - 1,
    };
  }),
);

const checked_ids = computed<readonly Uuid[]>(() =>
  filtered_records.value.filter((record) => checked.has(record.id)).map((record) => record.id),
);

const select_all_state = computed<boolean | "indeterminate">(() => {
  const shown = filtered_records.value;
  const count = shown.filter((record) => checked.has(record.id)).length;
  if (count === 0) {
    return false;
  }
  return count === shown.length ? true : "indeterminate";
});

function toggle_check(id: string, value: boolean): void {
  if (value) {
    checked.add(id);
  } else {
    checked.delete(id);
  }
}

function toggle_select_all(): void {
  const select = select_all_state.value !== true;
  for (const record of filtered_records.value) {
    toggle_check(record.id, select);
  }
}

function select_by_id(id: string): void {
  const found = filtered_records.value.find((record) => record.id === id);
  if (found !== undefined) {
    panel.select(found);
  }
}

function handle_move(id: string, direction: "up" | "down"): void {
  const list = filtered_records.value;
  const index = list.findIndex((record) => record.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= list.length) {
    return;
  }
  const ordered = [...list];
  const [moved] = ordered.splice(index, 1);
  if (moved === undefined) {
    return;
  }
  ordered.splice(target, 0, moved);
  void report_failure(t, () => panel.reorder(ordered.map((record) => record.id)));
}

function pick_random(): void {
  const list = filtered_records.value;
  if (list.length === 0) {
    return;
  }
  const chosen = list[Math.floor(Math.random() * list.length)];
  if (chosen !== undefined) {
    panel.select(chosen);
  }
}

const image_sha256 = computed(() =>
  typeof panel.values.image_sha256 === "string" && panel.values.image_sha256 !== ""
    ? panel.values.image_sha256
    : null,
);

const display_image = use_asset_image_src(
  () =>
    typeof panel.values.image === "string" && panel.values.image !== "" ? panel.values.image : null,
  () => image_sha256.value,
);

async function choose_image(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file === undefined) {
    return;
  }
  image_error.value = null;
  const id = panel.record_id.value;
  const image = await read_reference_image(file).catch(() => null);
  if (panel.record_id.value !== id) {
    return;
  }
  if (image === null) {
    image_error.value = t("assets.vibe.image_unreadable");
  } else {
    panel.values.image = image;
  }
}

watch(panel.record_id, () => {
  image_error.value = null;
});

function remove_image(): void {
  Reflect.deleteProperty(panel.values, "image");
  Reflect.deleteProperty(panel.values, "image_sha256");
}

const provider_value = computed<string>(() =>
  panel.values.provider === GOOGLE ? GOOGLE : NOVELAI,
);

function set_provider(value: string): void {
  panel.values.provider = value;
}

const strength_value = computed<number>(() => {
  const raw = panel.values.strength;
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 0.6;
});

const info_extracted_value = computed<number>(() => {
  const raw = panel.values.information_extracted;
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 1;
});

/** The models that processed the saved image, while the form still holds that image. */
const cached_models = computed(() => {
  const record = panel.editing_record.value;
  return record?.payload.image === panel.values.image &&
    record?.payload.image_sha256 === panel.values.image_sha256
    ? record_cached_models(record)
    : [];
});

async function save(): Promise<void> {
  const ok = await panel.save();
  if (ok) {
    try_toast_store()?.success(t("assets.saved_toast", { name: panel.name.value }));
  }
}

async function batch_delete(): Promise<void> {
  const ids = [...checked_ids.value];
  if (ids.length === 0) {
    return;
  }
  checked.clear();
  await panel.remove_many(ids);
}

function handle_duplicate(): void {
  const record = panel.editing_record.value;
  if (record === null) {
    return;
  }
  panel.guard(() => {
    void report_failure(t, async () => {
      const copy = await panel.duplicate(
        record,
        t("common.labels.copy_name", { name: record.display_name }),
      );
      if (copy !== null) {
        try_toast_store()?.success(t("assets.duplicated_toast", { name: copy.display_name }));
      }
    });
  });
}

async function handle_delete_current(): Promise<void> {
  if (panel.editing_record.value === null) {
    panel.close_dialog();
    return;
  }
  await panel.remove(panel.editing_record.value.id);
}

const editor_title = computed(
  () => panel.editing_record.value?.display_name ?? t("assets.vibe.add_action"),
);
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="panel.detail_open.value"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('assets.tabs.vibe')"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.tabs.vibe')"
        :items="rail_items"
        :selected-id="panel.dialog_open.value ? panel.record_id.value : null"
        :checked-ids="checked_ids"
        :search-query="search_query"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('assets.vibe.add_action')"
        :empty-text="
          records.length === 0 ? t('assets.vibe.empty_title') : t('common.labels.no_match')
        "
        selectable
        searchable
        reorderable
        @update:search-query="(val) => (search_query = val)"
        @select="select_by_id"
        @create="create_new"
        @toggle-check="toggle_check"
        @move="handle_move"
      >
        <template #filters>
          <SegmentedControl
            :model-value="provider_filter"
            :options="filter_options"
            :label="t('assets.vibe.provider_label')"
            @update:model-value="(val) => (provider_filter = val as 'all' | 'novelai' | 'google')"
          />
          <div v-if="filtered_records.length > 0" class="iw-row iw-row--between">
            <AppCheckbox
              :model-value="select_all_state"
              :label="t('common.actions.select_all')"
              data-testid="asset-select-all"
              @update:model-value="toggle_select_all"
            />
            <IconButton
              :icon="Shuffle"
              size="sm"
              :label="t('assets.random_selection_action')"
              @click="pick_random"
            />
          </div>
        </template>

        <template #batch-actions="{ count }">
          <span class="iw-num text-[12px] font-semibold">
            {{ t("assets.selected_count", { n: count }) }}
          </span>
          <AppButton
            :label="t('assets.delete_selected_action')"
            :icon="Trash2"
            variant="destructive"
            size="xs"
            data-testid="asset-delete-selected"
            @click="() => void batch_delete()"
          />
        </template>

        <template #item-leading="{ item }">
          <div class="iw-rail-thumb">
            <img v-if="item.thumbnail" :src="item.thumbnail" :alt="item.title" />
            <AppIcon v-else :icon="Palette" :size="16" class="text-[var(--iw-text-muted)]" />
          </div>
        </template>

        <template #footer>
          <span>{{ t("assets.reorder_hint") }}</span>
        </template>
      </CrudRail>
    </template>

    <div class="iw-main-inner">
      <StateSurface
        v-if="!panel.dialog_open.value"
        :status="loading ? 'loading' : 'empty'"
        :empty-title="
          records.length === 0 ? t('assets.vibe.empty_title') : t('common.labels.no_match')
        "
        :empty-message="records.length === 0 ? t('assets.vibe.empty_description') : ''"
        min-height="220px"
      >
        <template #action>
          <AppButton
            :label="t('assets.vibe.add_action')"
            :icon="Plus"
            variant="primary"
            @click="create_new"
          />
        </template>
      </StateSurface>

      <form v-else class="iw-stack" data-testid="asset-editor" @submit.prevent="() => void save()">
        <PageHeader
          :title="editor_title"
          :subtitle="t('assets.vibe.empty_description')"
          :badge="
            provider_value === GOOGLE
              ? t('assets.vibe.provider_google')
              : t('assets.vibe.provider_novelai')
          "
          badge-variant="accent"
        >
          <template #actions>
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('assets.duplicate_action')"
              :icon="Copy"
              size="sm"
              @click="handle_duplicate"
            />
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('common.actions.delete')"
              :icon="Trash2"
              variant="destructive"
              size="sm"
              @click="() => void handle_delete_current()"
            />
          </template>
        </PageHeader>

        <SectionCard :title="t('assets.vibe.source_section')">
          <div class="grid grid-cols-1 gap-5 items-start md:grid-cols-[196px_minmax(0,1fr)]">
            <div class="flex flex-col gap-2 min-w-0 max-w-[220px] md:max-w-none">
              <div
                v-if="display_image !== null"
                class="rounded-[12px] overflow-hidden bg-[var(--iw-sunken)] aspect-[3/4]"
              >
                <ZoomableImage
                  :src="display_image"
                  :alt="t('assets.vibe.image_label')"
                  image-class="w-full h-full object-cover block"
                />
              </div>
              <div
                v-else
                class="aspect-[3/4] rounded-[12px] bg-[var(--iw-sunken)] border border-dashed border-[var(--iw-border-hover)] flex flex-col items-center justify-center gap-2 p-4 text-center text-[var(--iw-text-muted)] text-[12.5px]"
              >
                <AppIcon :icon="Palette" :size="22" />
                <span>{{ t("assets.vibe.image_label") }}</span>
              </div>
              <input
                ref="file_input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                data-testid="vibe-image-input"
                @change="choose_image"
              />
              <div class="iw-row gap-1.5">
                <AppButton
                  :label="t('assets.vibe.upload_action')"
                  :icon="Upload"
                  size="sm"
                  class="flex-1"
                  @click="file_input?.click()"
                />
                <AppButton
                  v-if="display_image !== null"
                  :label="t('assets.vibe.remove_image_action')"
                  variant="ghost"
                  size="sm"
                  @click="remove_image"
                />
              </div>
              <span v-if="image_sha256" class="iw-badge truncate">
                {{ t("assets.blob_stored_badge") }}
              </span>
              <p class="iw-hint m-0">{{ t("assets.vibe.image_hint") }}</p>
              <p v-if="image_error !== null" class="iw-field-error m-0" role="alert">
                {{ image_error }}
              </p>
            </div>

            <div class="iw-stack iw-stack--sm">
              <FieldGroup :label="t('common.labels.name')" :error="panel.name_error.value" required>
                <template #default="{ fieldId, describedBy, invalid }">
                  <AppInput
                    :id="fieldId"
                    :model-value="panel.name.value"
                    :placeholder="t('common.labels.name')"
                    :invalid="invalid"
                    v-bind="drop_undefined({ describedBy })"
                    @update:model-value="(val) => (panel.name.value = val)"
                  />
                </template>
              </FieldGroup>

              <FieldGroup :label="t('assets.vibe.provider_label')">
                <template #default>
                  <SegmentedControl
                    :model-value="provider_value"
                    :options="provider_options"
                    :label="t('assets.vibe.provider_label')"
                    @update:model-value="set_provider"
                  />
                </template>
              </FieldGroup>

              <FieldGroup :label="t('assets.vibe.notes_label')">
                <template #default="{ fieldId, describedBy }">
                  <AppInput
                    :id="fieldId"
                    :model-value="String(panel.values.notes ?? '')"
                    multiline
                    :rows="3"
                    v-bind="drop_undefined({ describedBy })"
                    @update:model-value="(val) => (panel.values.notes = val)"
                  />
                </template>
              </FieldGroup>
            </div>
          </div>
        </SectionCard>

        <SectionCard v-if="provider_value !== GOOGLE" :title="t('assets.vibe.params_section')">
          <div class="iw-grid-2">
            <AppSlider
              :model-value="strength_value"
              :min="0"
              :max="1"
              :step="0.05"
              :decimals="2"
              :label="t('assets.vibe.strength_label')"
              @update:model-value="(val) => (panel.values.strength = val)"
            />
            <AppSlider
              :model-value="info_extracted_value"
              :min="0"
              :max="1"
              :step="0.05"
              :decimals="2"
              :label="t('assets.vibe.information_extracted_label')"
              @update:model-value="(val) => (panel.values.information_extracted = val)"
            />
          </div>

          <div class="iw-field">
            <span class="iw-label">{{ t("assets.vibe.cached_models_label") }}</span>
            <div v-if="cached_models.length > 0" class="iw-row gap-2">
              <span
                v-for="model_id in cached_models"
                :key="model_id"
                class="iw-badge iw-badge--success iw-badge--pill"
                data-testid="vibe-cached-model"
              >
                <span class="iw-dot" aria-hidden="true" />
                {{ model_id }}
              </span>
            </div>
            <p v-else class="iw-hint m-0">{{ t("assets.vibe.cached_models_empty") }}</p>
          </div>
        </SectionCard>

        <SectionCard v-else variant="tinted">
          <p class="iw-hint m-0">{{ t("assets.vibe.google_note") }}</p>
        </SectionCard>
      </form>
    </div>

    <template v-if="panel.dialog_open.value" #dock>
      <div class="iw-row">
        <SaveStateBadge :state="panel.save_state.value" />
        <span v-if="panel.save_error.value" class="iw-field-error" role="alert">
          {{ error_label(t, panel.save_error.value) }}
        </span>
      </div>
      <div class="iw-row">
        <AppButton
          :label="t('assets.discard_action')"
          variant="ghost"
          size="sm"
          :disabled="!panel.is_dirty.value && panel.editing_record.value !== null"
          @click="panel.discard"
        />
        <AppButton
          :label="t('common.actions.save')"
          :icon="Check"
          variant="primary"
          size="sm"
          :pending="panel.saving.value"
          data-testid="asset-save"
          @click="() => void save()"
        />
      </div>
    </template>
  </SplitWorkspace>
</template>
