<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Layers, Plus, Server, Shuffle, Trash2 } from "lucide-vue-next";
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect, { type AppSelectOption } from "../../components/AppSelect.vue";
import AppSlider from "../../components/AppSlider.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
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
import type { AssetFieldSpec } from "./asset_field_schema.js";
import { try_toast_store } from "./store_helpers.js";
import { use_asset_category_panel } from "./use_asset_category_panel.js";

const props = defineProps<{
  readonly records: readonly AssetRecordSummary[];
  readonly characterRecords: readonly AssetRecordSummary[];
  readonly loading: boolean;
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const ALL_CHARS = "__all__";
const UNLINKED_CHAR = "__unlinked__";
const WEIGHT_PRESETS = [0.45, 0.65, 0.85, 1] as const;

const search_query = ref("");
const character_filter = ref<string>(ALL_CHARS);
const checked = reactive(new Set<Uuid>());

const FIELDS = computed<readonly AssetFieldSpec[]>(() => [
  {
    key: "file_name",
    label: t("assets.lora.file_name_label"),
    kind: "text",
    required: true,
    hint: t("assets.lora.file_name_hint"),
  },
  {
    key: "trigger_words",
    label: t("assets.lora.trigger_words_label"),
    kind: "text",
  },
  {
    key: "weight",
    label: t("assets.lora.weight_label"),
    kind: "number",
    min: 0,
    max: 2,
    step: 0.05,
  },
]);

const panel = use_asset_category_panel(
  "lora",
  props.controller,
  () => FIELDS.value,
  () => t("errors.validation_required"),
  ["character_id"],
);

function open_create(): void {
  panel.open_create();
  panel.values.weight = 1;
}

function payload_text(record: AssetRecordSummary, key: string): string {
  const value = record.payload[key];
  return typeof value === "string" ? value : "";
}

function owner_name(record: AssetRecordSummary): string {
  const owner_id = payload_text(record, "character_id");
  if (owner_id === "") {
    return "";
  }
  return props.characterRecords.find((character) => character.id === owner_id)?.display_name ?? "";
}

const filtered_records = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  return props.records.filter((record) => {
    const owner_id = payload_text(record, "character_id");
    if (character_filter.value === UNLINKED_CHAR && owner_id !== "") {
      return false;
    }
    if (
      character_filter.value !== ALL_CHARS &&
      character_filter.value !== UNLINKED_CHAR &&
      owner_id !== character_filter.value
    ) {
      return false;
    }
    if (needle === "") {
      return true;
    }
    const haystack = [
      record.display_name,
      payload_text(record, "file_name"),
      payload_text(record, "trigger_words"),
      owner_name(record),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
});

watch(
  filtered_records,
  (list) => {
    if (!panel.dialog_open.value && list[0] !== undefined) {
      panel.open_edit(list[0], false);
    }
  },
  { immediate: true },
);

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_records.value.map((record, index) => {
    const raw_weight = record.payload.weight;
    const weight = typeof raw_weight === "number" ? raw_weight.toFixed(2) : "1.00";
    return {
      id: record.id,
      title: record.display_name,
      subtitle: payload_text(record, "file_name") || owner_name(record),
      badge: weight,
      canMoveUp: index > 0,
      canMoveDown: index < filtered_records.value.length - 1,
    };
  }),
);

const checked_ids = computed<readonly Uuid[]>(() =>
  props.records.filter((record) => checked.has(record.id)).map((record) => record.id),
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
    panel.open_edit(found, true);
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
  panel.reorder(ordered.map((record) => record.id));
}

function pick_random(): void {
  const list = filtered_records.value;
  if (list.length === 0) {
    return;
  }
  const chosen = list[Math.floor(Math.random() * list.length)];
  if (chosen !== undefined) {
    panel.random_select(chosen);
  }
}

/* ---------- Live Server LoRA Picker (ComfyUI & SD WebUI) ---------- */

const server_loras = ref<readonly string[]>([]);
const server_picker_open = ref(false);
const server_loading = ref(false);
const server_error = ref<string | null>(null);

async function fetch_server_loras(notify = false): Promise<void> {
  server_loading.value = true;
  server_error.value = null;
  try {
    const { generation, settings } = props.controller.state;
    const active_id = settings.settings?.active_provider_profile_id ?? null;
    const ordered_profiles = [...generation.profiles].sort(
      (left, right) => Number(right.id === active_id) - Number(left.id === active_id),
    );
    const names = new Set<string>();
    let attempted = false;
    let last_error_message: string | null = null;

    const comfy_profile = ordered_profiles.find(
      (candidate) => candidate.provider_id === "comfyui" && candidate.base_url,
    );
    if (comfy_profile?.base_url) {
      attempted = true;
      try {
        const inspection = await props.controller.inspect_comfyui({
          base_url: comfy_profile.base_url,
          workflow_id: null,
        });
        for (const name of inspection.lora_names) {
          names.add(name);
        }
      } catch (cause) {
        last_error_message = cause instanceof Error ? cause.message : String(cause);
      }
    }

    const sd_profile = ordered_profiles.find(
      (candidate) => candidate.provider_id === "sd_webui" && candidate.base_url,
    );
    if (
      sd_profile !== undefined &&
      typeof props.controller.list_provider_models === "function" &&
      names.size === 0
    ) {
      attempted = true;
      try {
        const catalog = await props.controller.list_provider_models(sd_profile.id);
        for (const name of catalog.loras ?? []) {
          names.add(name);
        }
      } catch (cause) {
        last_error_message = cause instanceof Error ? cause.message : String(cause);
      }
    }

    server_loras.value = [...names];
    if (notify) {
      server_picker_open.value = true;
      if (server_loras.value.length > 0) {
        try_toast_store()?.success(
          t(
            "assets.lora.server_fetched_toast",
            { n: server_loras.value.length },
            server_loras.value.length,
          ),
        );
      } else if (attempted && last_error_message !== null) {
        server_error.value = t("assets.lora.server_failed", {
          reason: last_error_message,
        });
      }
    }
  } finally {
    server_loading.value = false;
  }
}

onMounted(() => {
  void fetch_server_loras(false);
});

function pick_server_lora(file_name: string): void {
  panel.values.file_name = file_name;
}

const character_filter_options = computed<readonly AppSelectOption[]>(() => [
  { value: ALL_CHARS, label: t("assets.filter_all_characters") },
  { value: UNLINKED_CHAR, label: t("assets.filter_unlinked") },
  ...props.characterRecords.map((record) => ({ value: record.id, label: record.display_name })),
]);

const character_options = computed<readonly AppSelectOption[]>(() => [
  { value: UNLINKED_CHAR, label: t("assets.filter_unlinked") },
  ...props.characterRecords.map((record) => ({ value: record.id, label: record.display_name })),
]);

const selected_character_id = computed<string>(() => {
  const raw = panel.values.character_id;
  return typeof raw === "string" && raw !== "" ? raw : UNLINKED_CHAR;
});

function set_character_id(value: string): void {
  panel.values.character_id = value === UNLINKED_CHAR ? "" : value;
}

const weight_value = computed<number>(() => {
  const raw = panel.values.weight;
  return typeof raw === "number" && Number.isFinite(raw) ? raw : 1;
});

const syntax_preview = computed(() => {
  const file = String(panel.values.file_name ?? "").trim();
  const short_name = (file.split("/").at(-1) ?? file).replace(/\.safetensors$/iu, "") || "lora";
  const triggers = String(panel.values.trigger_words ?? "").trim();
  const base = `<lora:${short_name}:${weight_value.value.toFixed(2)}>`;
  return triggers === "" ? base : `${base}, ${triggers}`;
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

async function handle_duplicate(): Promise<void> {
  if (panel.editing_record.value === null) {
    return;
  }
  const copy = await panel.duplicate(panel.editing_record.value);
  if (copy !== null) {
    try_toast_store()?.success(t("assets.duplicated_toast", { name: copy.display_name }));
  }
}

async function handle_delete_current(): Promise<void> {
  if (panel.editing_record.value === null) {
    panel.close_dialog();
    return;
  }
  await panel.remove(panel.editing_record.value.id);
}

const editor_title = computed(
  () => panel.editing_record.value?.display_name ?? t("assets.lora.add_action"),
);
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="panel.detail_open.value"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('assets.tabs.lora')"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.tabs.lora')"
        :items="rail_items"
        :selected-id="panel.dialog_open.value ? panel.record_id.value : null"
        :checked-ids="checked_ids"
        :search-query="search_query"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('assets.lora.add_action')"
        :empty-text="t('assets.lora.empty_title')"
        :move-up-label="t('assets.move_up_action')"
        :move-down-label="t('assets.move_down_action')"
        selectable
        searchable
        reorderable
        @update:search-query="(val) => (search_query = val)"
        @select="select_by_id"
        @create="open_create"
        @toggle-check="toggle_check"
        @move="handle_move"
      >
        <template #filters>
          <AppSelect
            :model-value="character_filter"
            :options="character_filter_options"
            :placeholder="t('assets.filter_all_characters')"
            :aria-label="t('assets.lora.character_label')"
            size="sm"
            @update:model-value="(val) => (character_filter = val)"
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

        <template #item-leading>
          <div class="iw-rail-thumb">
            <AppIcon :icon="Layers" :size="16" class="text-[var(--iw-text-muted)]" />
          </div>
        </template>

        <template #footer>
          <span>{{ t("assets.reorder_hint") }}</span>
        </template>
      </CrudRail>
    </template>

    <template #drawer-actions>
      <span
        class="iw-badge iw-badge--pill"
        :class="panel.is_dirty.value ? 'iw-badge--warning' : 'iw-badge--success'"
      >
        {{ panel.is_dirty.value ? t("assets.unsaved_badge") : t("assets.saved_badge") }}
      </span>
    </template>

    <div class="iw-main-inner">
      <StateSurface
        v-if="!panel.dialog_open.value"
        :status="loading ? 'loading' : 'empty'"
        :empty-title="t('assets.lora.empty_title')"
        :empty-message="t('assets.lora.empty_description')"
        min-height="220px"
      >
        <template #action>
          <AppButton
            :label="t('assets.lora.add_action')"
            :icon="Plus"
            variant="primary"
            @click="open_create"
          />
        </template>
      </StateSurface>

      <form v-else class="iw-stack" data-testid="asset-editor" @submit.prevent="() => void save()">
        <PageHeader :title="editor_title" :subtitle="t('assets.lora.empty_description')">
          <template #actions>
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('assets.duplicate_action')"
              :icon="Copy"
              size="sm"
              @click="() => void handle_duplicate()"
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

        <SectionCard :title="t('assets.lora.model_section')">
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

            <FieldGroup
              :label="t('assets.lora.character_label')"
              :hint="t('assets.lora.character_hint')"
            >
              <template #default="{ fieldId, describedBy }">
                <AppSelect
                  :id="fieldId"
                  :model-value="selected_character_id"
                  :options="character_options"
                  :placeholder="t('assets.lora.character_placeholder')"
                  v-bind="drop_undefined({ describedBy })"
                  @update:model-value="set_character_id"
                />
              </template>
            </FieldGroup>
          </div>

          <FieldGroup
            :label="t('assets.lora.file_name_label')"
            :hint="t('assets.lora.file_name_hint')"
            required
          >
            <template #default="{ fieldId, describedBy }">
              <div class="iw-stack iw-stack--xs">
                <div class="iw-row">
                  <div class="flex-1 min-w-[200px]">
                    <AppInput
                      :id="fieldId"
                      :model-value="String(panel.values.file_name ?? '')"
                      class="iw-mono"
                      data-testid="lora-file-name-input"
                      v-bind="drop_undefined({ describedBy })"
                      @update:model-value="(val) => (panel.values.file_name = val)"
                    />
                  </div>
                  <AppButton
                    :label="t('assets.lora.fetch_server_action')"
                    :icon="Server"
                    variant="soft"
                    size="sm"
                    :pending="server_loading"
                    data-testid="lora-fetch-server"
                    @click="() => void fetch_server_loras(true)"
                  />
                </div>

                <p v-if="server_error !== null" class="iw-field-error m-0" role="alert">
                  {{ server_error }}
                </p>

                <div
                  v-if="server_picker_open || server_loras.length > 0"
                  class="rounded-[10px] border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-2 flex flex-col gap-1 max-h-[190px] overflow-y-auto"
                  role="listbox"
                  :aria-label="t('assets.lora.server_file_label')"
                >
                  <p class="iw-hint m-0 px-2 py-1">{{ t("assets.lora.server_file_hint") }}</p>
                  <p
                    v-if="server_loras.length === 0"
                    class="iw-hint m-0 px-2 py-2 text-[var(--iw-text-muted)]"
                  >
                    {{ t("assets.lora.server_empty") }}
                  </p>
                  <button
                    v-for="fname in server_loras"
                    :key="fname"
                    type="button"
                    class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-[8px] text-left text-[12.5px] border border-transparent hover:bg-[var(--iw-surface)] transition-colors"
                    :class="
                      panel.values.file_name === fname
                        ? 'bg-[var(--iw-accent-soft)] text-[var(--iw-accent-text)]'
                        : ''
                    "
                    @click="pick_server_lora(fname)"
                  >
                    <span class="iw-mono truncate">{{ fname }}</span>
                    <span
                      v-if="panel.values.file_name === fname"
                      class="iw-badge iw-badge--accent shrink-0"
                    >
                      <AppIcon :icon="Check" :size="12" />
                    </span>
                  </button>
                </div>
              </div>
            </template>
          </FieldGroup>

          <div class="iw-stack iw-stack--xs">
            <AppSlider
              :model-value="weight_value"
              :min="0"
              :max="2"
              :step="0.05"
              :decimals="2"
              :label="t('assets.lora.weight_label')"
              @update:model-value="(val) => (panel.values.weight = val)"
            />
            <div class="iw-row gap-1.5">
              <AppButton
                v-for="preset_w in WEIGHT_PRESETS"
                :key="preset_w"
                :label="preset_w.toFixed(2)"
                variant="ghost"
                size="xs"
                class="iw-mono"
                @click="panel.values.weight = preset_w"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard :title="t('assets.lora.trigger_words_label')">
          <PromptCodeEditor
            :model-value="String(panel.values.trigger_words ?? '')"
            :label="t('assets.lora.trigger_words_label')"
            initial-view="chips"
            :source-label="t('assets.source_mode')"
            :chips-label="t('assets.chips_mode')"
            data-testid="lora-trigger-words"
            @update:model-value="(val) => (panel.values.trigger_words = val)"
          />

          <div class="iw-field">
            <span class="iw-hint">{{ t("assets.lora.syntax_preview_label") }}</span>
            <div
              class="rounded-[10px] border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5 iw-mono text-[12.5px] text-[var(--iw-text-secondary)] break-words"
            >
              {{ syntax_preview }}
            </div>
          </div>
        </SectionCard>
      </form>
    </div>

    <template v-if="panel.dialog_open.value" #dock>
      <div class="iw-row">
        <span
          class="iw-badge iw-badge--pill"
          :class="panel.is_dirty.value ? 'iw-badge--warning' : 'iw-badge--success'"
        >
          {{ panel.is_dirty.value ? t("assets.unsaved_badge") : t("assets.saved_badge") }}
        </span>
        <span v-if="panel.save_error.value" class="iw-field-error" role="alert">
          {{ panel.save_error.value }}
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
