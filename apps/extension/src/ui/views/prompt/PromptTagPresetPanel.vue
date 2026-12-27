<script setup lang="ts">
import { NOVELAI_PROMPT_PRESETS, type Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Plus, ShieldCheck, Trash2 } from "lucide-vue-next";
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import { split_tags } from "../../../modules/wardrobe/wardrobe_library.js";
import { copy_text } from "../../clipboard.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SegmentedControl, {
  type SegmentedControlOption,
} from "../../components/SegmentedControl.vue";
import StateSurface from "../../components/StateSurface.vue";
import { drop_undefined } from "../../components/_prop_utils.js";
import { PromptCodeEditor } from "../../components/editors/index.js";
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
import type { AssetFieldSpec } from "../assets/asset_field_schema.js";
import SaveStateBadge from "../assets/SaveStateBadge.vue";
import { try_toast_store } from "../assets/store_helpers.js";
import { use_asset_category_panel } from "../assets/use_asset_category_panel.js";
import { use_double_click_guard } from "./use_double_click_guard.js";

interface BuiltinTagPreset {
  readonly id: string;
  readonly name: string;
  readonly kind: "quality" | "undesired_content";
  readonly model_group: string;
  readonly text: string;
}

const MODEL_GROUP_LABELS: Readonly<Record<string, string>> = {
  v5: "NovelAI V5",
  v4_5_full: "NovelAI V4.5 Full",
  v4_5_curated: "NovelAI V4.5 Curated",
  v4_full: "NovelAI V4 Full",
  v4_curated: "NovelAI V4 Curated",
  v3: "NovelAI V3",
  furry_v3: "NovelAI Furry V3",
};

const PRESET_TIER_LABELS: Readonly<Record<string, string>> = {
  standard: "Standard",
  light: "Light",
  heavy: "Heavy",
  human_focus: "Human Focus",
  furry_focus: "Furry Focus",
};

const BUILTIN_PRESETS: readonly BuiltinTagPreset[] = (() => {
  const list: BuiltinTagPreset[] = [];
  const order = [
    "v5",
    "v4_5_full",
    "v4_5_curated",
    "v4_full",
    "v4_curated",
    "v3",
    "furry_v3",
  ] as const;
  for (const key of order) {
    const group_data = NOVELAI_PROMPT_PRESETS[key];
    const group_label = MODEL_GROUP_LABELS[key] ?? key;
    for (const [tier, text] of Object.entries(group_data.quality)) {
      if (typeof text !== "string" || text.trim() === "") {
        continue;
      }
      const tier_label = PRESET_TIER_LABELS[tier] ?? tier;
      list.push({
        id: `builtin:${key}:quality:${tier}`,
        name: `${group_label} · ${tier_label}`,
        kind: "quality",
        model_group: group_label,
        text,
      });
    }
    for (const [tier, text] of Object.entries(group_data.undesired_content)) {
      if (tier === "none" || typeof text !== "string" || text.trim() === "") {
        continue;
      }
      const tier_label = PRESET_TIER_LABELS[tier] ?? tier;
      list.push({
        id: `builtin:${key}:uc:${tier}`,
        name: `${group_label} · ${tier_label} UC`,
        kind: "undesired_content",
        model_group: group_label,
        text,
      });
    }
  }
  return list;
})();

const props = defineProps<{
  readonly records: readonly AssetRecordSummary[];
  readonly loading: boolean;
  readonly controller: StudioController;
}>();

const { t } = useI18n();

const search_query = ref("");
const kind_filter = ref<"all" | "quality" | "undesired_content">("all");
const selected_builtin_id = ref<string | null>(null);
const detail_open = ref(false);
const checked = reactive(new Set<Uuid>());
const text_error = ref<string | null>(null);
const { locked: copy_locked, run: run_copy } = use_double_click_guard();

const FIELDS = computed<readonly AssetFieldSpec[]>(() => [
  {
    key: "text",
    label: t("prompt_tags.text_label"),
    kind: "textarea",
    required: true,
    hint: t("prompt_tags.text_hint"),
  },
]);

const panel = use_asset_category_panel(
  "prompt_tag",
  props.controller,
  () => FIELDS.value,
  () => t("errors.validation_required"),
  ["kind"],
);

function open_create(): void {
  selected_builtin_id.value = null;
  text_error.value = null;
  panel.open_create({
    kind: kind_filter.value === "undesired_content" ? "undesired_content" : "quality",
  });
  detail_open.value = true;
}

const filter_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "all", label: t("prompt_tags.kind_all") },
  { value: "quality", label: t("prompt_tags.kind_quality") },
  { value: "undesired_content", label: t("prompt_tags.kind_undesired") },
]);

const kind_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "quality", label: t("prompt_tags.kind_quality") },
  { value: "undesired_content", label: t("prompt_tags.kind_undesired") },
]);

function record_kind(record: AssetRecordSummary): "quality" | "undesired_content" {
  return record.payload.kind === "undesired_content" ? "undesired_content" : "quality";
}

function record_text(record: AssetRecordSummary): string {
  return typeof record.payload.text === "string" ? record.payload.text : "";
}

const filtered_custom = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  return props.records.filter((record) => {
    const kind = record_kind(record);
    if (kind_filter.value !== "all" && kind !== kind_filter.value) {
      return false;
    }
    if (needle === "") {
      return true;
    }
    return (
      record.display_name.toLowerCase().includes(needle) ||
      record_text(record).toLowerCase().includes(needle)
    );
  });
});

const filtered_builtin = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  return BUILTIN_PRESETS.filter((preset) => {
    if (kind_filter.value !== "all" && preset.kind !== kind_filter.value) {
      return false;
    }
    if (needle === "") {
      return true;
    }
    return (
      preset.name.toLowerCase().includes(needle) ||
      preset.model_group.toLowerCase().includes(needle) ||
      preset.text.toLowerCase().includes(needle)
    );
  });
});

watch(
  [filtered_custom, filtered_builtin, panel.dialog_open],
  ([custom_list, builtin_list, editor_open]) => {
    if (!editor_open && selected_builtin_id.value === null) {
      if (custom_list[0] !== undefined) {
        panel.open_edit(custom_list[0], false);
      } else if (builtin_list[0] !== undefined) {
        selected_builtin_id.value = builtin_list[0].id;
      }
    }
  },
  { immediate: true },
);

const rail_items = computed<readonly CrudRailItem[]>(() => [
  ...filtered_custom.value.map((record) => ({
    id: record.id,
    title: record.display_name,
    subtitle: record_text(record).slice(0, 48),
    badge:
      record_kind(record) === "undesired_content"
        ? t("prompt_tags.kind_undesired")
        : t("prompt_tags.kind_quality"),
    group: t("prompt_tags.custom_group"),
  })),
  ...filtered_builtin.value.map((preset) => ({
    id: preset.id,
    title: preset.name,
    subtitle: preset.model_group,
    badge: t("prompt_tags.builtin_badge"),
    group: t("prompt_tags.builtin_group"),
  })),
]);

const active_rail_id = computed<string | null>(() => {
  if (selected_builtin_id.value !== null) {
    return selected_builtin_id.value;
  }
  return panel.dialog_open.value ? panel.record_id.value : null;
});

const active_builtin = computed<BuiltinTagPreset | null>(() =>
  selected_builtin_id.value === null
    ? null
    : (BUILTIN_PRESETS.find((preset) => preset.id === selected_builtin_id.value) ?? null),
);

const checked_ids = computed<readonly Uuid[]>(() =>
  filtered_custom.value.filter((record) => checked.has(record.id)).map((record) => record.id),
);

watch(
  () => props.records,
  (records) => {
    for (const id of [...checked]) {
      if (!records.some((record) => record.id === id)) {
        checked.delete(id);
      }
    }
  },
);

function toggle_check(id: string, value: boolean): void {
  if (value) {
    checked.add(id);
  } else {
    checked.delete(id);
  }
}

function open_item(id: string): void {
  text_error.value = null;
  if (id.startsWith("builtin:")) {
    panel.close_dialog();
    selected_builtin_id.value = id;
    detail_open.value = true;
    return;
  }
  const found = props.records.find((record) => record.id === id);
  if (found !== undefined) {
    selected_builtin_id.value = null;
    panel.open_edit(found, true);
    detail_open.value = true;
  }
}

function select_item(id: string): void {
  if (id === active_rail_id.value) {
    detail_open.value = true;
    return;
  }
  panel.guard(() => {
    open_item(id);
  });
}

async function clone_builtin(preset: BuiltinTagPreset): Promise<void> {
  const id = crypto.randomUUID();
  const display_name = t("common.labels.copy_name", { name: preset.name });
  const payload = { kind: preset.kind, text: preset.text };
  await props.controller.save_asset("prompt_tag", {
    id,
    category: "prompt_tag",
    record_key: id,
    display_name,
    payload,
  });
  selected_builtin_id.value = null;
  panel.open_edit(
    {
      id,
      category: "prompt_tag",
      record_key: id,
      display_name,
      updated_at: new Date().toISOString(),
      payload,
    },
    true,
  );
  detail_open.value = true;
  try_toast_store()?.success(t("prompt_tags.cloned_toast", { name: preset.name }));
}

async function copy_builtin_text(preset: BuiltinTagPreset): Promise<void> {
  try {
    await copy_text(preset.text);
    try_toast_store()?.info(t("common.actions.copied"));
  } catch (error) {
    try_toast_store()?.error(error_label(t, error));
  }
}

function request_clone(preset: BuiltinTagPreset): void {
  void run_copy(() =>
    clone_builtin(preset).catch((error: unknown) => {
      try_toast_store()?.error(error_label(t, error));
    }),
  );
}

async function save(): Promise<void> {
  if (panel.saving.value) {
    return;
  }
  if (String(panel.values.text ?? "").trim() === "") {
    text_error.value = t("errors.validation_required");
    return;
  }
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
  await panel.remove_many(ids);
}

async function duplicate_record(record: AssetRecordSummary): Promise<void> {
  try {
    const copy = await panel.duplicate(
      record,
      t("common.labels.copy_name", { name: record.display_name }),
    );
    if (copy !== null) {
      try_toast_store()?.success(t("assets.duplicated_toast", { name: copy.display_name }));
    }
  } catch (error) {
    try_toast_store()?.error(error_label(t, error));
  }
}

function request_duplicate(record: AssetRecordSummary): void {
  panel.guard(() => {
    void run_copy(() => duplicate_record(record));
  });
}

async function remove_record(record: AssetRecordSummary): Promise<void> {
  detail_open.value = false;
  await panel.remove(record.id);
}

function discard_edits(): void {
  text_error.value = null;
  if (panel.editing_record.value === null) {
    detail_open.value = false;
  }
  panel.discard();
}

function edit_text(value: string): void {
  text_error.value = null;
  panel.values.text = value;
}

const editor_title = computed(() => {
  if (active_builtin.value !== null) {
    return active_builtin.value.name;
  }
  return panel.editing_record.value?.display_name ?? t("prompt_tags.add_action");
});
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="detail_open"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('prompt_tags.panel_title')"
    data-testid="prompt-tag-presets"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.tabs.prompt_tags')"
        :items="rail_items"
        :selected-id="active_rail_id"
        :checked-ids="checked_ids"
        :search-query="search_query"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('prompt_tags.add_action')"
        :empty-text="t('prompt_tags.empty_title')"
        searchable
        @update:search-query="(val) => (search_query = val)"
        @select="select_item"
        @create="panel.guard(open_create)"
      >
        <template #filters>
          <SegmentedControl
            :model-value="kind_filter"
            :options="filter_options"
            :label="t('prompt_tags.kind_label')"
            @update:model-value="
              (val) => (kind_filter = val as 'all' | 'quality' | 'undesired_content')
            "
          />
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
          <div v-if="!item.id.startsWith('builtin:')" class="shrink-0" @click.stop>
            <AppCheckbox
              :model-value="checked.has(item.id)"
              :label="item.title"
              label-hidden
              @update:model-value="(value) => toggle_check(item.id, value)"
            />
          </div>
          <div class="iw-rail-thumb">
            <AppIcon :icon="ShieldCheck" :size="16" class="text-[var(--iw-text-muted)]" />
          </div>
        </template>
      </CrudRail>
    </template>

    <div class="iw-main-inner">
      <template v-if="active_builtin !== null">
        <PageHeader
          :title="active_builtin.name"
          :subtitle="t('prompt_tags.panel_description')"
          :badge="t('prompt_tags.builtin_badge')"
        >
          <template #badges>
            <span
              class="iw-badge iw-badge--pill"
              :class="active_builtin.kind === 'quality' ? 'iw-badge--success' : 'iw-badge--warning'"
            >
              {{
                active_builtin.kind === "quality"
                  ? t("prompt_tags.kind_quality")
                  : t("prompt_tags.kind_undesired")
              }}
            </span>
          </template>
          <template #actions>
            <AppButton
              :label="t('prompt_tags.copy_text_action')"
              :icon="Copy"
              variant="soft"
              size="sm"
              @click="copy_builtin_text(active_builtin)"
            />
          </template>
        </PageHeader>

        <SectionCard :title="active_builtin.model_group" :subtitle="t('prompt_tags.text_hint')">
          <div
            class="rounded-[10px] border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-4 py-3.5 iw-mono text-[13px] leading-relaxed break-words"
          >
            {{ active_builtin.text }}
          </div>
          <div class="iw-row gap-1.5">
            <span
              v-for="tag in split_tags(active_builtin.text)"
              :key="tag"
              class="iw-chip iw-chip--tag iw-mono text-[12px]"
            >
              {{ tag }}
            </span>
          </div>
        </SectionCard>
      </template>

      <StateSurface
        v-else-if="!panel.dialog_open.value"
        :status="loading ? 'loading' : 'empty'"
        :empty-title="t('prompt_tags.empty_title')"
        :empty-message="t('prompt_tags.empty_description')"
        min-height="220px"
      >
        <template #action>
          <AppButton
            :label="t('prompt_tags.add_action')"
            :icon="Plus"
            variant="primary"
            @click="panel.guard(open_create)"
          />
        </template>
      </StateSurface>

      <form v-else class="iw-stack" data-testid="asset-editor" @submit.prevent="() => void save()">
        <PageHeader
          :title="editor_title"
          :subtitle="t('prompt_tags.panel_description')"
          :badge="
            panel.values.kind === 'undesired_content'
              ? t('prompt_tags.kind_undesired')
              : t('prompt_tags.kind_quality')
          "
          :badge-variant="panel.values.kind === 'undesired_content' ? 'warning' : 'success'"
        >
          <template #actions>
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('assets.duplicate_action')"
              :icon="Copy"
              size="sm"
              :disabled="copy_locked"
              data-testid="duplicate-tag-preset"
              @click="request_duplicate(panel.editing_record.value)"
            />
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('common.actions.delete')"
              :icon="Trash2"
              variant="destructive"
              size="sm"
              :disabled="copy_locked"
              data-testid="delete-tag-preset"
              @click="remove_record(panel.editing_record.value)"
            />
          </template>
        </PageHeader>

        <SectionCard :title="t('prompt_tags.panel_title')">
          <div class="iw-grid-2">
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

            <FieldGroup :label="t('prompt_tags.kind_label')">
              <template #default>
                <SegmentedControl
                  :model-value="
                    panel.values.kind === 'undesired_content' ? 'undesired_content' : 'quality'
                  "
                  :options="kind_options"
                  :label="t('prompt_tags.kind_label')"
                  @update:model-value="(kind) => (panel.values.kind = kind)"
                />
              </template>
            </FieldGroup>
          </div>

          <FieldGroup
            :label="t('prompt_tags.text_label')"
            :hint="t('prompt_tags.text_hint')"
            :error="text_error"
            required
          >
            <template #default="{ fieldId, describedBy }">
              <PromptCodeEditor
                :id="fieldId"
                :key="panel.record_id.value"
                :model-value="String(panel.values.text ?? '')"
                :aria-label="t('prompt_tags.text_label')"
                initial-view="chips"
                :source-label="t('assets.source_mode')"
                :chips-label="t('assets.chips_mode')"
                v-bind="drop_undefined({ describedBy })"
                @update:model-value="edit_text"
              />
            </template>
          </FieldGroup>
        </SectionCard>
      </form>
    </div>

    <template v-if="active_builtin !== null" #dock>
      <span class="iw-hint">{{ t("prompt_tags.builtin_readonly_hint") }}</span>
      <AppButton
        :label="t('prompt_tags.clone_action')"
        :icon="Copy"
        variant="primary"
        size="sm"
        :pending="copy_locked"
        data-testid="clone-builtin-preset"
        @click="request_clone(active_builtin)"
      />
    </template>

    <template v-else-if="panel.dialog_open.value" #dock>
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
          @click="discard_edits"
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
