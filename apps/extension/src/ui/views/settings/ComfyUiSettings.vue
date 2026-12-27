<script setup lang="ts">
import {
  UuidSchema,
  type ComfyUiCharacterPromptMode,
  type ComfyUiDefaults,
} from "@tavern-canvas/contracts";
import { AlertTriangle, Check, Plus, RefreshCw, Trash2 } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import {
  missing_values_with_choices,
  OPTION_TARGETS,
  type ComfyUiInspection,
} from "../../../modules/comfyui/server_inspection.js";
import {
  DEFAULT_TARGETS,
  read_mapped_workflow,
  workflow_value,
  type MappedWorkflow,
} from "../../../modules/comfyui/workflow_mapping.js";
import { normalize_http_origin } from "../../../transport/http_origin.js";
import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import type {
  AssetRecordSummary,
  ProviderProfileSummary,
} from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useToastStore } from "../../stores/index.js";
import { workflow_target_label } from "../assets/workflow_target_label.js";
import { use_saved_draft } from "./saved_draft.js";

const props = defineProps<{
  readonly profile: ProviderProfileSummary;
  readonly workflows: readonly AssetRecordSummary[];
  readonly controller: StudioController;
}>();

const emit = defineEmits<{
  /** Whether the server address on screen differs from the saved one. */
  "update:addressChanged": [changed: boolean];
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

type DefaultTarget = (typeof DEFAULT_TARGETS)[number];
type OptionTarget = (typeof OPTION_TARGETS)[number];

const KEEP_WORKFLOW_VALUE = "keep-workflow-value";
const COMFYUI_MODEL_ID = "workflow";
const DEFAULT_COMFYUI_URL = "http://127.0.0.1:8188";

function is_option_target(target: DefaultTarget): target is OptionTarget {
  return OPTION_TARGETS.some((candidate) => candidate === target);
}

interface ComfyDraft {
  base_url: string;
  workflow_id: string;
  character_prompt_mode: ComfyUiCharacterPromptMode;
  fields: Record<DefaultTarget, string>;
  loras: { lora_name: string; strength: string }[];
}

function build_draft(profile: ProviderProfileSummary): ComfyDraft {
  const defaults = profile.comfyui_defaults;
  return {
    base_url: profile.base_url ?? DEFAULT_COMFYUI_URL,
    workflow_id: profile.workflow_id ?? "",
    character_prompt_mode: defaults?.character_prompt_mode ?? "sentence",
    fields: {
      steps: defaults?.steps?.toString() ?? "",
      cfg: defaults?.cfg?.toString() ?? "",
      sampler_name: defaults?.sampler_name ?? "",
      scheduler: defaults?.scheduler ?? "",
      model: defaults?.model ?? "",
      text_encoder: defaults?.text_encoder ?? "",
      vae: defaults?.vae ?? "",
    },
    loras: (defaults?.loras ?? []).map((lora) => ({
      lora_name: lora.lora_name,
      strength: lora.strength.toString(),
    })),
  };
}

const draft = ref<ComfyDraft>(build_draft(props.profile));
const { is_dirty, begin_save } = use_saved_draft(draft);
defineExpose({ is_dirty });
const inspection = ref<ComfyUiInspection | null>(null);
const inspect_pending = ref(false);
const inspect_error = ref<string | null>(null);
const save_pending = ref(false);
const save_error = ref<string | null>(null);

watch(
  () => http_origin(draft.value.base_url) !== (props.profile.base_url ?? DEFAULT_COMFYUI_URL),
  (changed) => {
    emit("update:addressChanged", changed);
  },
  { immediate: true },
);

const workflow_options = computed(() =>
  props.workflows.map((workflow) => ({ value: workflow.id, label: workflow.display_name })),
);

const selected_workflow = computed<MappedWorkflow | null>(() => {
  const record = props.workflows.find((workflow) => workflow.id === draft.value.workflow_id);
  if (record === undefined) {
    return null;
  }
  try {
    return read_mapped_workflow(record.payload);
  } catch {
    return null;
  }
});

const default_targets = computed(() =>
  DEFAULT_TARGETS.filter((target) => selected_workflow.value?.mapping.inputs[target] !== undefined),
);

function workflow_default(target: DefaultTarget): string {
  const value =
    selected_workflow.value === null ? null : workflow_value(selected_workflow.value, target);
  return value === null ? "" : value.toString();
}

function target_options(target: OptionTarget): readonly { value: string; label: string }[] {
  const saved = draft.value.fields[target];
  const listed = inspection.value?.options[target] ?? [];
  return [
    {
      value: KEEP_WORKFLOW_VALUE,
      label: t("settings.provider_profiles.comfyui.keep_workflow_value", {
        value: workflow_default(target),
      }),
    },
    ...[...new Set([...(saved === "" ? [] : [saved]), ...listed])].map((value) => ({
      value,
      label: value,
    })),
  ];
}

function set_target(target: OptionTarget, value: string): void {
  draft.value.fields[target] = value === KEEP_WORKFLOW_VALUE ? "" : value;
}

const takes_loras = computed(() => selected_workflow.value?.mapping.lora_model !== undefined);

function lora_options(current: string): readonly { value: string; label: string }[] {
  const listed = inspection.value?.lora_names ?? [];
  return [...new Set([...(current === "" ? [] : [current]), ...listed])].map((value) => ({
    value,
    label: value,
  }));
}

function add_lora(): void {
  const first = inspection.value?.lora_names[0] ?? "";
  draft.value.loras.push({ lora_name: first, strength: "1" });
}

function remove_lora(index: number): void {
  draft.value.loras.splice(index, 1);
}

const missing_loras = computed(() => {
  const listed = inspection.value?.lora_names ?? [];
  return takes_loras.value && listed.length > 0
    ? [
        ...new Set(
          draft.value.loras
            .map((lora) => lora.lora_name)
            .filter((name) => name !== "" && !listed.includes(name)),
        ),
      ]
    : [];
});

const missing_values = computed(() => {
  const found = inspection.value;
  if (found === null) {
    return [];
  }
  return selected_workflow.value === null
    ? found.missing_values
    : missing_values_with_choices(found, selected_workflow.value, draft.value.fields);
});

const char_prompt_mode_options = computed(() => [
  { value: "sentence", label: t("settings.provider_profiles.comfyui.char_prompt_sentence") },
  { value: "tags", label: t("settings.provider_profiles.comfyui.char_prompt_tags") },
]);

function set_char_prompt_mode(value: string): void {
  if (value === "sentence" || value === "tags") {
    draft.value.character_prompt_mode = value;
  }
}

function http_origin(value: string): string | null {
  try {
    return normalize_http_origin(value.trim());
  } catch {
    return null;
  }
}

async function run_inspection(): Promise<void> {
  if (inspect_pending.value) {
    return;
  }
  const base_url = http_origin(draft.value.base_url);
  if (base_url === null) {
    inspect_error.value = t("settings.provider_profiles.base_url_invalid");
    return;
  }
  const workflow_id = UuidSchema.safeParse(draft.value.workflow_id);
  inspect_pending.value = true;
  inspect_error.value = null;
  inspection.value = null;
  try {
    inspection.value = await props.controller.inspect_comfyui({
      base_url,
      workflow_id: workflow_id.success ? workflow_id.data : null,
    });
  } catch {
    inspect_error.value = t("settings.provider_profiles.comfyui.unreachable");
  } finally {
    inspect_pending.value = false;
  }
}

function parse_defaults(): ComfyUiDefaults | null {
  const fields = draft.value.fields;
  const steps = fields.steps.trim() === "" ? undefined : Number(fields.steps);
  const cfg = fields.cfg.trim() === "" ? undefined : Number(fields.cfg);
  const loras = draft.value.loras
    .filter((row) => row.lora_name !== "")
    .map((row) => ({ lora_name: row.lora_name, strength: Number(row.strength) }));
  if (
    (steps !== undefined && (!Number.isInteger(steps) || steps < 1 || steps > 200)) ||
    (cfg !== undefined && (!Number.isFinite(cfg) || cfg < 0 || cfg > 100)) ||
    loras.some((lora) => !Number.isFinite(lora.strength) || Math.abs(lora.strength) > 10)
  ) {
    return null;
  }
  const text = (value: string): string | undefined =>
    value.trim() === "" ? undefined : value.trim();
  const sampler_name = text(fields.sampler_name);
  const scheduler = text(fields.scheduler);
  const model = text(fields.model);
  const text_encoder = text(fields.text_encoder);
  const vae = text(fields.vae);
  return {
    character_prompt_mode: draft.value.character_prompt_mode,
    ...(steps === undefined ? {} : { steps }),
    ...(cfg === undefined ? {} : { cfg }),
    ...(sampler_name === undefined ? {} : { sampler_name }),
    ...(scheduler === undefined ? {} : { scheduler }),
    ...(model === undefined ? {} : { model }),
    ...(text_encoder === undefined ? {} : { text_encoder }),
    ...(vae === undefined ? {} : { vae }),
    ...(loras.length === 0 ? {} : { loras }),
  };
}

async function save(): Promise<void> {
  if (save_pending.value) {
    return;
  }
  const comfyui_defaults = parse_defaults();
  if (comfyui_defaults === null) {
    save_error.value = t("settings.provider_profiles.comfyui.number_invalid");
    return;
  }
  const workflow_id = UuidSchema.safeParse(draft.value.workflow_id.trim());
  if (!workflow_id.success) {
    save_error.value = t("errors.validation_required");
    return;
  }
  const base_url = http_origin(draft.value.base_url);
  if (base_url === null) {
    save_error.value = t("settings.provider_profiles.base_url_invalid");
    return;
  }
  save_pending.value = true;
  const mark_saved = begin_save();
  save_error.value = null;
  try {
    await props.controller.save_provider_profile({
      id: props.profile.id,
      provider_id: "comfyui",
      display_name: props.profile.display_name,
      model_id: COMFYUI_MODEL_ID,
      workflow_id: workflow_id.data,
      base_url,
      updated_at: new Date().toISOString(),
      comfyui_defaults,
    });
    mark_saved();
    toast_store?.success(t("settings.novelai.saved"));
  } catch (error) {
    save_error.value = t("settings.novelai.save_failed", { reason: error_label(t, error) });
  } finally {
    save_pending.value = false;
  }
}
</script>

<template>
  <div class="iw-stack iw-stack--sm" data-testid="comfyui-settings">
    <div class="iw-grid-2">
      <FieldGroup
        :label="t('settings.provider_profiles.base_url_label')"
        :hint="t('settings.provider_profiles.base_url_hint_comfyui')"
      >
        <template #default="{ fieldId, describedBy }">
          <div class="iw-row">
            <div class="min-w-[160px] flex-1">
              <AppInput
                :id="fieldId"
                v-model="draft.base_url"
                type="url"
                placeholder="http://127.0.0.1:8188"
                :described-by="describedBy"
                data-testid="provider-base-url-input"
              />
            </div>
            <AppButton
              :label="t('settings.provider_profiles.comfyui.inspect_action')"
              :icon="RefreshCw"
              variant="soft"
              size="sm"
              :pending="inspect_pending"
              data-testid="comfyui-inspect"
              @click="void run_inspection()"
            />
          </div>
        </template>
      </FieldGroup>

      <FieldGroup
        :label="t('settings.provider_profiles.workflow_label')"
        :hint="
          workflow_options.length === 0
            ? t('settings.provider_profiles.comfyui.no_workflows')
            : undefined
        "
        required
      >
        <template #default="{ fieldId }">
          <AppSelect
            :id="fieldId"
            v-model="draft.workflow_id"
            :options="workflow_options"
            :placeholder="t('settings.provider_profiles.workflow_label')"
          />
        </template>
      </FieldGroup>
    </div>

    <p v-if="inspect_error" class="iw-field-error m-0" role="alert">{{ inspect_error }}</p>

    <div
      v-if="inspection"
      class="iw-stack iw-stack--xs rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5 text-[12.5px]"
      data-testid="comfyui-inspection"
    >
      <div class="iw-row">
        <AppIcon
          :icon="
            missing_loras.length === 0 &&
            inspection.missing_node_types.length === 0 &&
            missing_values.length === 0
              ? Check
              : AlertTriangle
          "
          :size="15"
          :class="
            missing_loras.length === 0 &&
            inspection.missing_node_types.length === 0 &&
            missing_values.length === 0
              ? 'text-[var(--iw-success)]'
              : 'text-[var(--iw-warning)]'
          "
        />
        <span class="font-medium text-[var(--iw-text)]">
          {{
            t("settings.provider_profiles.comfyui.connected", {
              version: inspection.version ?? "?",
            })
          }}
        </span>
      </div>
      <p v-if="inspection.missing_node_types.length > 0" class="iw-field-error m-0">
        {{
          t("settings.provider_profiles.comfyui.missing_nodes", {
            names: inspection.missing_node_types.join(", "),
          })
        }}
      </p>
      <p
        v-for="missing in missing_values"
        :key="`${missing.node_id}:${missing.property}`"
        class="iw-field-error m-0"
      >
        {{
          t("settings.provider_profiles.comfyui.missing_value", {
            node: missing.node_id,
            class_type: missing.class_type,
            property: missing.property,
            value: missing.value,
          })
        }}
      </p>
      <p v-for="name in missing_loras" :key="`lora:${name}`" class="iw-field-error m-0">
        {{ t("settings.provider_profiles.comfyui.missing_lora", { value: name }) }}
      </p>
      <p
        v-if="
          draft.workflow_id !== '' &&
          missing_loras.length === 0 &&
          inspection.missing_node_types.length === 0 &&
          missing_values.length === 0
        "
        class="m-0 text-[var(--iw-success)]"
      >
        {{ t("settings.provider_profiles.comfyui.workflow_ready") }}
      </p>
    </div>

    <div class="iw-field">
      <span class="iw-label">{{
        t("settings.provider_profiles.comfyui.char_prompt_mode_label")
      }}</span>
      <div class="max-w-full overflow-x-auto">
        <SegmentedControl
          :model-value="draft.character_prompt_mode"
          :options="char_prompt_mode_options"
          :label="t('settings.provider_profiles.comfyui.char_prompt_mode_label')"
          @update:model-value="set_char_prompt_mode"
        />
      </div>
      <span class="iw-hint">{{ t("settings.provider_profiles.comfyui.char_prompt_hint") }}</span>
    </div>

    <div v-if="default_targets.length > 0" class="iw-grid-2">
      <template v-for="target in default_targets" :key="target">
        <FieldGroup v-if="is_option_target(target)" :label="workflow_target_label(t, target)">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              :model-value="draft.fields[target] || KEEP_WORKFLOW_VALUE"
              :options="target_options(target)"
              :placeholder="workflow_target_label(t, target)"
              @update:model-value="(value) => set_target(target, value)"
            />
          </template>
        </FieldGroup>
        <FieldGroup
          v-else
          :label="workflow_target_label(t, target)"
          :hint="
            t('settings.provider_profiles.comfyui.default_hint', {
              value: workflow_default(target),
            })
          "
        >
          <template #default="{ fieldId, describedBy }">
            <input
              :id="fieldId"
              :value="draft.fields[target]"
              type="number"
              :step="target === 'cfg' ? 'any' : 1"
              :placeholder="workflow_default(target)"
              :aria-describedby="describedBy"
              class="iw-input iw-mono"
              :data-testid="`comfyui-default-${target}`"
              @input="(event) => (draft.fields[target] = (event.target as HTMLInputElement).value)"
            />
          </template>
        </FieldGroup>
      </template>
    </div>

    <div
      v-if="selected_workflow !== null"
      class="flex flex-col gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
      data-testid="comfyui-loras"
    >
      <div class="iw-row iw-row--between">
        <div class="iw-field-meta">
          <span class="iw-label text-[13px]">{{
            t("settings.provider_profiles.comfyui.loras_label")
          }}</span>
          <span class="iw-hint">
            {{
              takes_loras
                ? t("settings.provider_profiles.comfyui.loras_hint")
                : t("settings.provider_profiles.comfyui.loras_unmapped")
            }}
          </span>
        </div>
        <AppButton
          :label="t('settings.provider_profiles.comfyui.add_lora_action')"
          :icon="Plus"
          variant="soft"
          size="xs"
          :disabled="!takes_loras"
          data-testid="comfyui-add-lora"
          @click="add_lora"
        />
      </div>

      <div
        v-for="(lora, index) in draft.loras"
        :key="index"
        class="iw-row"
        data-testid="comfyui-lora-row"
      >
        <div class="min-w-[160px] flex-1">
          <AppSelect
            v-model="lora.lora_name"
            :options="lora_options(lora.lora_name)"
            :placeholder="t('settings.provider_profiles.comfyui.lora_placeholder')"
            :aria-label="t('settings.provider_profiles.comfyui.lora_placeholder')"
            size="sm"
          />
        </div>
        <input
          :value="lora.strength"
          type="number"
          step="0.05"
          :aria-label="t('settings.provider_profiles.comfyui.lora_strength_label')"
          class="iw-input iw-input--sm iw-mono w-[88px]"
          @input="(event) => (lora.strength = (event.target as HTMLInputElement).value)"
        />
        <AppButton
          :label="t('common.actions.delete')"
          :icon="Trash2"
          variant="ghost"
          size="xs"
          @click="remove_lora(index)"
        />
      </div>
    </div>

    <p v-if="save_error" class="iw-field-error m-0" role="alert">{{ save_error }}</p>

    <div class="flex justify-end pt-2">
      <AppButton
        :label="t('settings.novelai.save')"
        :icon="Check"
        variant="primary"
        size="sm"
        :pending="save_pending"
        data-testid="comfyui-save"
        @click="void save()"
      />
    </div>
  </div>
</template>
