<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import {
  Check,
  Copy,
  ScanSearch,
  Server,
  Shuffle,
  Trash2,
  Upload,
  Workflow as WorkflowIcon,
} from "lucide-vue-next";
import { computed, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { ServerWorkflow } from "../../../modules/comfyui/server_workflows.js";
import {
  detect_workflow_mapping,
  missing_required,
  NODE_MAP_FIELD,
  parse_workflow,
  read_mapped_workflow,
  REQUIRED_TARGETS,
  target_value_type,
  WORKFLOW_JSON_FIELD,
  WORKFLOW_TARGETS,
  workflow_input_choices,
  workflow_model_input_choices,
  workflow_output_choices,
  WorkflowFormatError,
  type Workflow,
  type WorkflowMapping,
  type WorkflowTarget,
} from "../../../modules/comfyui/workflow_mapping.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppDialog from "../../components/AppDialog.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import SegmentedControl, {
  type SegmentedControlOption,
} from "../../components/SegmentedControl.vue";
import StateSurface from "../../components/StateSurface.vue";
import { drop_undefined } from "../../components/_prop_utils.js";
import { JsonCodeEditor } from "../../components/editors/index.js";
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
import { workflow_target_label } from "./workflow_target_label.js";

const props = defineProps<{
  readonly records: readonly AssetRecordSummary[];
  readonly loading: boolean;
  readonly controller: StudioController;
}>();

const { t, locale } = useI18n();

const search_query = ref("");
const checked = reactive(new Set<Uuid>());
const file_input = ref<HTMLInputElement | null>(null);
const EMPTY_MAPPING: WorkflowMapping = { inputs: {}, output_node_ids: [] };
const mapping = ref<WorkflowMapping>(EMPTY_MAPPING);

const UNMAPPED = "unmapped";
const CHOICE_SEPARATOR = "\n";
const REQUIRED_SET = new Set<string>(REQUIRED_TARGETS);

interface SelectOption {
  readonly value: string;
  readonly label: string;
}

const FIELDS: readonly AssetFieldSpec[] = [
  { key: WORKFLOW_JSON_FIELD, label: "", kind: "textarea" },
];

const panel = use_asset_category_panel(
  "workflow",
  props.controller,
  () => FIELDS,
  () => t("errors.validation_required"),
  [NODE_MAP_FIELD, "character_prompt_mode"],
);

function open_create(): void {
  panel.open_create();
  panel.values.character_prompt_mode = "sentence";
  mapping.value = EMPTY_MAPPING;
}

function payload_text(record: AssetRecordSummary, key: string): string {
  const value = record.payload[key];
  return typeof value === "string" ? value : "";
}

const filtered_records = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  if (needle === "") {
    return props.records;
  }
  return props.records.filter(
    (record) =>
      record.display_name.toLowerCase().includes(needle) ||
      payload_text(record, WORKFLOW_JSON_FIELD).toLowerCase().includes(needle),
  );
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
    const mode = record.payload.character_prompt_mode === "tags" ? "tags" : "sentence";
    return {
      id: record.id,
      title: record.display_name,
      subtitle:
        mode === "tags"
          ? t("assets.workflow.character_prompt_mode_tags")
          : t("assets.workflow.character_prompt_mode_sentence"),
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

function workflow_json(): string {
  const raw = panel.values[WORKFLOW_JSON_FIELD];
  return typeof raw === "string" ? raw : "";
}

const parsed = computed<
  | { readonly workflow: Workflow; readonly error: null }
  | { readonly workflow: null; readonly error: string }
>(() => {
  try {
    return { workflow: parse_workflow(workflow_json()), error: null };
  } catch (error) {
    return {
      workflow: null,
      error:
        error instanceof WorkflowFormatError && error.reason === "not_api_format"
          ? t("assets.workflow.format_not_api")
          : t("assets.workflow.format_not_json"),
    };
  }
});

const input_choices = computed(() =>
  parsed.value.workflow === null ? [] : workflow_input_choices(parsed.value.workflow),
);

function target_options(target: WorkflowTarget): readonly SelectOption[] {
  const type = target_value_type(target);
  return [
    { value: UNMAPPED, label: t("assets.workflow.unmapped") },
    ...input_choices.value
      .filter((choice) => choice.type === type)
      .map((choice) => ({
        value: `${choice.node_id}${CHOICE_SEPARATOR}${choice.property}`,
        label: `${choice.title} · ${choice.property}`,
      })),
  ];
}

const output_options = computed<readonly SelectOption[]>(() => [
  { value: UNMAPPED, label: t("assets.workflow.unmapped") },
  ...(parsed.value.workflow === null ? [] : workflow_output_choices(parsed.value.workflow)).map(
    (choice) => ({ value: choice.node_id, label: choice.title }),
  ),
]);

const lora_model_options = computed<readonly SelectOption[]>(() => [
  { value: UNMAPPED, label: t("assets.workflow.unmapped") },
  ...(parsed.value.workflow === null
    ? []
    : workflow_model_input_choices(parsed.value.workflow)
  ).map((choice) => ({
    value: `${choice.node_id}${CHOICE_SEPARATOR}${choice.property}`,
    label: `${choice.title} · ${choice.property}`,
  })),
]);

const lora_model_value = computed(() => {
  const input = mapping.value.lora_model;
  const value =
    input === undefined ? UNMAPPED : `${input.node_id}${CHOICE_SEPARATOR}${input.property}`;
  return lora_model_options.value.some((option) => option.value === value) ? value : UNMAPPED;
});

function sync_mapping_value(): void {
  panel.values[NODE_MAP_FIELD] = JSON.stringify(mapping.value);
}

function set_lora_model(value: string): void {
  const [node_id, property] = value.split(CHOICE_SEPARATOR);
  const { lora_model: _previous, ...rest } = mapping.value;
  mapping.value =
    value === UNMAPPED || node_id === undefined || property === undefined
      ? rest
      : { ...rest, lora_model: { node_id, property } };
  sync_mapping_value();
}

function target_value(target: WorkflowTarget): string {
  const input = mapping.value.inputs[target];
  const value =
    input === undefined ? UNMAPPED : `${input.node_id}${CHOICE_SEPARATOR}${input.property}`;
  return target_options(target).some((option) => option.value === value) ? value : UNMAPPED;
}

function set_target(target: WorkflowTarget, value: string): void {
  const inputs = { ...mapping.value.inputs };
  const [node_id, property] = value.split(CHOICE_SEPARATOR);
  if (value === UNMAPPED || node_id === undefined || property === undefined) {
    Reflect.deleteProperty(inputs, target);
  } else {
    inputs[target] = { node_id, property };
  }
  mapping.value = { ...mapping.value, inputs };
  sync_mapping_value();
}

const output_value = computed(() => {
  const node_id = mapping.value.output_node_ids[0] ?? UNMAPPED;
  return output_options.value.some((option) => option.value === node_id) ? node_id : UNMAPPED;
});

function set_output(value: string): void {
  mapping.value = { ...mapping.value, output_node_ids: value === UNMAPPED ? [] : [value] };
  sync_mapping_value();
}

const missing_labels = computed(() =>
  missing_required(mapping.value).map((name) => workflow_target_label(t, name)),
);

const character_prompt_mode_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "sentence", label: t("assets.workflow.character_prompt_mode_sentence") },
  { value: "tags", label: t("assets.workflow.character_prompt_mode_tags") },
]);

const character_prompt_mode = computed<"sentence" | "tags">(() =>
  panel.values.character_prompt_mode === "tags" ? "tags" : "sentence",
);

watch(
  () => panel.editing_record.value,
  (record) => {
    if (!record) {
      mapping.value = EMPTY_MAPPING;
      return;
    }
    try {
      mapping.value = read_mapped_workflow(record.payload).mapping;
    } catch {
      mapping.value = EMPTY_MAPPING;
    }
  },
  { immediate: true },
);

function detect_mapping(): void {
  mapping.value =
    parsed.value.workflow === null ? EMPTY_MAPPING : detect_workflow_mapping(parsed.value.workflow);
  sync_mapping_value();
}

function discard_workflow(): void {
  panel.discard();
  const record = panel.editing_record.value;
  if (!record) {
    mapping.value = EMPTY_MAPPING;
    return;
  }
  try {
    mapping.value = read_mapped_workflow(record.payload).mapping;
  } catch {
    mapping.value = EMPTY_MAPPING;
  }
}

function trigger_import(): void {
  file_input.value?.click();
}

async function handle_file_selected(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) {
    return;
  }
  const text = await file.text();
  panel.open_create();
  panel.name.value = file.name.replace(/\.json$/iu, "");
  panel.values[WORKFLOW_JSON_FIELD] = text;
  panel.values.character_prompt_mode = "sentence";
  detect_mapping();
}

/* ---------- Workflows saved on the ComfyUI server ---------- */

const server_open = ref(false);
const server_url = ref<string | undefined>(undefined);
const server_workflows = ref<readonly ServerWorkflow[]>([]);
const server_loading = ref(false);
const server_error = ref<string | null>(null);
const server_options = ref<readonly SelectOption[]>([]);

async function load_server_workflows(): Promise<void> {
  server_workflows.value = [];
  server_error.value = null;
  const url = server_url.value;
  if (url === undefined) {
    return;
  }
  server_loading.value = true;
  try {
    server_workflows.value = await props.controller.list_comfyui_workflows(url);
  } catch (error) {
    server_error.value = t("assets.workflow.server_failed", {
      reason: error instanceof Error ? error.message : String(error),
    });
  } finally {
    server_loading.value = false;
  }
}

function open_server(): void {
  server_options.value = props.controller.state.generation.profiles.flatMap((profile) =>
    profile.provider_id === "comfyui" &&
    typeof profile.base_url === "string" &&
    profile.base_url !== ""
      ? [{ value: profile.base_url, label: `${profile.display_name} · ${profile.base_url}` }]
      : [],
  );
  server_url.value = server_options.value[0]?.value;
  server_open.value = true;
  void load_server_workflows();
}

function choose_server(value: string | undefined): void {
  server_url.value = value;
  void load_server_workflows();
}

function server_format_label(format: ServerWorkflow["format"]): string {
  switch (format) {
    case "api":
      return t("assets.workflow.format_api");
    case "editor":
      return t("assets.workflow.format_editor");
    case "unreadable":
      return t("assets.workflow.format_unreadable");
  }
}

async function import_server_workflow(path: string): Promise<void> {
  const url = server_url.value;
  if (url === undefined) {
    return;
  }
  try {
    const text = await props.controller.read_comfyui_workflow(url, path);
    server_open.value = false;
    panel.open_create();
    panel.name.value = (path.split("/").at(-1) ?? path).replace(/\.json$/iu, "");
    panel.values[WORKFLOW_JSON_FIELD] = text;
    panel.values.character_prompt_mode = "sentence";
    detect_mapping();
  } catch (error) {
    server_error.value = t("assets.workflow.server_failed", {
      reason: error instanceof Error ? error.message : String(error),
    });
  }
}

async function save_workflow(): Promise<void> {
  if (parsed.value.workflow === null) {
    return;
  }
  panel.values[NODE_MAP_FIELD] = JSON.stringify(mapping.value);
  panel.values.character_prompt_mode = character_prompt_mode.value;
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
  () => panel.editing_record.value?.display_name ?? t("assets.workflow.edit_action"),
);
</script>

<template>
  <input
    ref="file_input"
    type="file"
    accept="application/json,.json"
    hidden
    :aria-label="t('assets.workflow.import_action')"
    data-testid="workflow-file-input"
    @change="(event) => void handle_file_selected(event)"
  />

  <SplitWorkspace
    v-model:detail-open="panel.detail_open.value"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('assets.tabs.workflow')"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.tabs.workflow')"
        :items="rail_items"
        :selected-id="panel.dialog_open.value ? panel.record_id.value : null"
        :checked-ids="checked_ids"
        :search-query="search_query"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('assets.workflow.new_action')"
        :empty-text="t('assets.workflow.empty_title')"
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
          <div class="iw-row gap-1.5">
            <AppButton
              :label="t('assets.workflow.import_action')"
              :icon="Upload"
              variant="soft"
              size="sm"
              class="flex-1"
              @click="trigger_import"
            />
            <AppButton
              :label="t('assets.workflow.server_action')"
              :icon="Server"
              size="sm"
              class="flex-1"
              @click="open_server"
            />
          </div>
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
            <AppIcon :icon="WorkflowIcon" :size="16" class="text-[var(--iw-text-muted)]" />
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
        :empty-title="t('assets.workflow.empty_title')"
        :empty-message="t('assets.workflow.empty_description')"
        min-height="220px"
      >
        <template #action>
          <div class="iw-row">
            <AppButton
              :label="t('assets.workflow.import_action')"
              :icon="Upload"
              variant="primary"
              @click="trigger_import"
            />
            <AppButton
              :label="t('assets.workflow.server_action')"
              :icon="Server"
              @click="open_server"
            />
          </div>
        </template>
      </StateSurface>

      <form
        v-else
        class="iw-stack"
        data-testid="asset-editor"
        @submit.prevent="() => void save_workflow()"
      >
        <PageHeader :title="editor_title" :subtitle="t('assets.workflow.mapping_hint')">
          <template #badges>
            <span
              class="iw-badge iw-badge--pill"
              :class="parsed.error === null ? 'iw-badge--success' : 'iw-badge--error'"
            >
              {{
                parsed.error === null
                  ? t("assets.workflow.format_api")
                  : t("assets.workflow.format_unreadable")
              }}
            </span>
          </template>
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

        <SectionCard :title="t('assets.workflow.identity_section')">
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

            <FieldGroup :label="t('assets.workflow.character_prompt_mode_label')">
              <template #default>
                <SegmentedControl
                  :model-value="character_prompt_mode"
                  :options="character_prompt_mode_options"
                  :label="t('assets.workflow.character_prompt_mode_label')"
                  @update:model-value="(val) => (panel.values.character_prompt_mode = val)"
                />
              </template>
            </FieldGroup>
          </div>
        </SectionCard>

        <!-- Equal-height side-by-side CodeMirror 6 JSON editor + Auto-detected Node Input Mapping table -->
        <div class="iw-grid-asymmetric">
          <SectionCard :title="t('assets.workflow.json_label')">
            <template #header-action>
              <AppButton
                :label="t('assets.workflow.detect_action')"
                :icon="ScanSearch"
                variant="soft"
                size="xs"
                :disabled="parsed.workflow === null"
                @click="detect_mapping"
              />
            </template>

            <JsonCodeEditor
              :model-value="workflow_json()"
              :label="t('assets.workflow.json_label')"
              :format-label="t('assets.workflow.format_action')"
              :valid-label="t('assets.workflow.format_api')"
              :invalid-label="t('assets.workflow.format_not_json')"
              tall
              @update:model-value="(val) => (panel.values[WORKFLOW_JSON_FIELD] = val)"
            />

            <p v-if="parsed.error !== null" class="iw-field-error m-0" role="alert">
              {{ parsed.error }}
            </p>
          </SectionCard>

          <SectionCard :title="t('assets.workflow.mapping_section')">
            <template v-if="parsed.workflow !== null">
              <div class="iw-table-wrap">
                <table class="iw-table">
                  <thead>
                    <tr>
                      <th>{{ t("assets.workflow.col_target") }}</th>
                      <th>{{ t("assets.workflow.col_node_input") }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <!-- eslint-disable vue/attribute-hyphenation -- ariaLabel binds AppSelect's prop -->
                    <tr v-for="target in WORKFLOW_TARGETS" :key="target">
                      <td>
                        <div class="font-medium text-[var(--iw-text)]">
                          {{ workflow_target_label(t, target) }}
                          <span v-if="REQUIRED_SET.has(target)" class="text-[var(--iw-accent-text)]"
                            >*</span
                          >
                        </div>
                        <div class="iw-mono text-[11px] text-[var(--iw-text-muted)]">
                          {{ target }}
                        </div>
                      </td>
                      <td>
                        <AppSelect
                          :key="`${locale}:${target}`"
                          :model-value="target_value(target)"
                          :options="target_options(target)"
                          :placeholder="t('assets.workflow.unmapped')"
                          :ariaLabel="workflow_target_label(t, target)"
                          size="sm"
                          @update:model-value="(value) => set_target(target, value)"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <div class="font-medium text-[var(--iw-text)]">
                          {{ workflow_target_label(t, "lora_model") }}
                        </div>
                        <div class="iw-mono text-[11px] text-[var(--iw-text-muted)]">
                          lora_model
                        </div>
                      </td>
                      <td>
                        <AppSelect
                          :key="`${locale}:lora_model`"
                          :model-value="lora_model_value"
                          :options="lora_model_options"
                          :placeholder="t('assets.workflow.unmapped')"
                          :ariaLabel="workflow_target_label(t, 'lora_model')"
                          size="sm"
                          @update:model-value="set_lora_model"
                        />
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <div class="font-medium text-[var(--iw-text)]">
                          {{ workflow_target_label(t, "output") }}
                          <span class="text-[var(--iw-accent-text)]">*</span>
                        </div>
                        <div class="iw-mono text-[11px] text-[var(--iw-text-muted)]">output</div>
                      </td>
                      <td>
                        <AppSelect
                          :key="`${locale}:output`"
                          :model-value="output_value"
                          :options="output_options"
                          :placeholder="t('assets.workflow.unmapped')"
                          :ariaLabel="workflow_target_label(t, 'output')"
                          size="sm"
                          @update:model-value="set_output"
                        />
                      </td>
                    </tr>
                    <!-- eslint-enable vue/attribute-hyphenation -->
                  </tbody>
                </table>
              </div>

              <p v-if="missing_labels.length > 0" class="iw-field-error m-0" role="alert">
                {{ t("assets.workflow.mapping_missing", { names: missing_labels.join(", ") }) }}
              </p>
              <span v-else class="iw-badge iw-badge--success w-fit">
                <AppIcon :icon="Check" :size="13" />
                {{ t("assets.workflow.mapping_complete_badge") }}
              </span>
            </template>

            <div v-else class="iw-empty py-6 px-4">
              <span>{{ parsed.error }}</span>
            </div>
          </SectionCard>
        </div>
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
          @click="discard_workflow"
        />
        <AppButton
          :label="t('common.actions.save')"
          :icon="Check"
          variant="primary"
          size="sm"
          :pending="panel.saving.value"
          :disabled="parsed.workflow === null"
          data-testid="asset-save"
          @click="() => void save_workflow()"
        />
      </div>
    </template>
  </SplitWorkspace>

  <AppDialog
    v-model:open="server_open"
    :title="t('assets.workflow.server_title')"
    :description="t('assets.workflow.server_description')"
    :close-label="t('common.actions.close')"
  >
    <p v-if="server_options.length === 0" class="iw-hint m-0">
      {{ t("assets.workflow.server_no_profile") }}
    </p>
    <div v-else class="iw-stack iw-stack--sm">
      <AppSelect
        v-if="server_options.length > 1"
        :model-value="server_url"
        :options="server_options"
        :placeholder="t('assets.workflow.server_label')"
        :aria-label="t('assets.workflow.server_label')"
        @update:model-value="choose_server"
      />
      <p v-if="server_loading" class="iw-hint m-0" role="status">
        {{ t("assets.workflow.server_loading") }}
      </p>
      <p v-else-if="server_error !== null" class="iw-field-error m-0" role="alert">
        {{ server_error }}
      </p>
      <p v-else-if="server_workflows.length === 0" class="iw-hint m-0">
        {{ t("assets.workflow.server_empty") }}
      </p>
      <ul v-else class="iw-stack iw-stack--xs list-none p-0 m-0">
        <li
          v-for="item in server_workflows"
          :key="item.path"
          class="iw-card iw-card--tinted px-3.5 py-3 flex-row items-center justify-between gap-3 flex-wrap"
        >
          <div class="min-w-0 flex-1">
            <div class="iw-mono text-[13px] font-medium truncate">{{ item.path }}</div>
            <span class="iw-badge mt-1">{{ server_format_label(item.format) }}</span>
          </div>
          <AppButton
            :label="t('assets.workflow.server_import')"
            variant="primary"
            size="sm"
            :disabled="item.format === 'unreadable'"
            @click="() => void import_server_workflow(item.path)"
          />
        </li>
      </ul>
    </div>
  </AppDialog>
</template>
