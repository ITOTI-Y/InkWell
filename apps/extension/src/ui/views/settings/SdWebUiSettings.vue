<script setup lang="ts">
import { Check } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import { normalize_http_origin } from "../../../transport/http_origin.js";
import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import AppSlider from "../../components/AppSlider.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import type {
  ProviderModelCatalog,
  ProviderProfileSummary,
  SdWebUiGenerationDefaults,
} from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useToastStore } from "../../stores/index.js";
import ImageSizeField from "./ImageSizeField.vue";
import { use_saved_draft } from "./saved_draft.js";

const props = defineProps<{
  readonly profile: ProviderProfileSummary;
  readonly catalog: ProviderModelCatalog | null;
  readonly controller: StudioController;
}>();

const emit = defineEmits<{
  /** Whether the server address on screen differs from the saved one. */
  "update:addressChanged": [changed: boolean];
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

const DEFAULT_SD_WEBUI_URL = "http://127.0.0.1:7860";
const VAE_AUTO = "__auto__";
const FALLBACK_SAMPLERS = ["DPM++ 2M", "Euler a", "Euler", "DPM++ 2M SDE", "DPM++ 3M SDE", "UniPC"];
const FALLBACK_SCHEDULERS = ["Automatic", "Karras", "Exponential", "SGM Uniform", "Beta"];
const QUICK_SIZES = [
  { width: 832, height: 1216 },
  { width: 1024, height: 1024 },
  { width: 1216, height: 832 },
] as const;

interface SdDraft {
  base_url: string;
  width: number;
  height: number;
  steps: number;
  cfg_scale: number;
  denoise_strength: number;
  sampler: string;
  scheduler: string;
  vae_id: string;
  hires_enabled: boolean;
  hires_scale: number;
  hires_upscaler_id: string;
  hires_steps: number;
  hires_denoise_strength: number;
}

function build_draft(profile: ProviderProfileSummary): SdDraft {
  const defaults = profile.sd_webui_defaults;
  return {
    base_url: profile.base_url ?? DEFAULT_SD_WEBUI_URL,
    width: defaults?.width ?? 1024,
    height: defaults?.height ?? 1024,
    steps: defaults?.steps ?? 28,
    cfg_scale: defaults?.cfg_scale ?? 7,
    denoise_strength: defaults?.denoise_strength ?? 0.7,
    sampler: defaults?.sampler ?? "DPM++ 2M",
    scheduler: defaults?.scheduler ?? "Automatic",
    vae_id: defaults?.vae_id ?? VAE_AUTO,
    hires_enabled: defaults?.hires_fix != null,
    hires_scale: defaults?.hires_fix?.scale ?? 1.5,
    hires_upscaler_id: defaults?.hires_fix?.upscaler_id ?? "R-ESRGAN 4x+ Anime6B",
    hires_steps: defaults?.hires_fix?.steps ?? 14,
    hires_denoise_strength: defaults?.hires_fix?.denoise_strength ?? 0.45,
  };
}

const draft = ref<SdDraft>(build_draft(props.profile));
const { is_dirty, begin_save } = use_saved_draft(draft);
defineExpose({ is_dirty });
watch(
  () =>
    normalized_origin(draft.value.base_url) !== (props.profile.base_url ?? DEFAULT_SD_WEBUI_URL),
  (changed) => {
    emit("update:addressChanged", changed);
  },
  { immediate: true },
);

const sampler_options = computed(() => {
  const listed = props.catalog?.samplers?.length ? props.catalog.samplers : FALLBACK_SAMPLERS;
  return [...new Set([draft.value.sampler, ...listed])].map((value) => ({ value, label: value }));
});

const scheduler_options = computed(() => {
  const listed = props.catalog?.schedulers?.length ? props.catalog.schedulers : FALLBACK_SCHEDULERS;
  return [...new Set([draft.value.scheduler, ...listed])].map((value) => ({
    value,
    label: value,
  }));
});

const vae_options = computed(() => {
  const listed = props.catalog?.vaes ?? [];
  const saved = draft.value.vae_id === VAE_AUTO ? [] : [draft.value.vae_id];
  return [
    { value: VAE_AUTO, label: t("settings.sd_webui.vae_auto") },
    ...[...new Set([...saved, ...listed])].map((value) => ({ value, label: value })),
  ];
});

const save_pending = ref(false);
const save_error = ref<string | null>(null);

function normalized_origin(raw: string): string | null {
  try {
    return normalize_http_origin(raw.trim());
  } catch {
    return null;
  }
}

async function save(): Promise<void> {
  if (save_pending.value) {
    return;
  }
  const base_url = normalized_origin(draft.value.base_url);
  if (base_url === null) {
    save_error.value = t("settings.provider_profiles.base_url_invalid");
    return;
  }
  const profile = props.profile;
  save_pending.value = true;
  const mark_saved = begin_save();
  save_error.value = null;
  try {
    if (base_url !== profile.base_url) {
      await props.controller.save_provider_profile({
        id: profile.id,
        provider_id: profile.provider_id,
        display_name: profile.display_name,
        model_id: profile.model_id ?? "sdxl",
        workflow_id: null,
        base_url,
        updated_at: new Date().toISOString(),
      });
    }
    const defaults: SdWebUiGenerationDefaults = {
      width: draft.value.width,
      height: draft.value.height,
      steps: draft.value.steps,
      cfg_scale: draft.value.cfg_scale,
      denoise_strength: draft.value.denoise_strength,
      sampler: draft.value.sampler,
      scheduler: draft.value.scheduler,
      ...(draft.value.vae_id === VAE_AUTO ? {} : { vae_id: draft.value.vae_id }),
      ...(draft.value.hires_enabled
        ? {
            hires_fix: {
              scale: draft.value.hires_scale,
              upscaler_id: draft.value.hires_upscaler_id.trim() || "Latent",
              steps: draft.value.hires_steps,
              denoise_strength: draft.value.hires_denoise_strength,
            },
          }
        : {}),
    };
    await props.controller.save_sd_webui_defaults(profile.id, defaults);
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
  <div class="iw-stack iw-stack--sm" data-testid="sd-webui-settings">
    <FieldGroup
      :label="t('settings.provider_profiles.base_url_label')"
      :hint="t('settings.provider_profiles.base_url_hint_sd_webui')"
    >
      <template #default="{ fieldId, describedBy }">
        <AppInput
          :id="fieldId"
          v-model="draft.base_url"
          type="url"
          placeholder="http://127.0.0.1:7860"
          :described-by="describedBy"
          data-testid="sd-webui-base-url-input"
        />
      </template>
    </FieldGroup>

    <div class="iw-row">
      <button
        v-for="size in QUICK_SIZES"
        :key="`${size.width}x${size.height}`"
        type="button"
        class="iw-chip iw-mono"
        :class="draft.width === size.width && draft.height === size.height && 'is-active'"
        @click="
          draft.width = size.width;
          draft.height = size.height;
        "
      >
        {{ size.width }}×{{ size.height }}
      </button>
    </div>

    <ImageSizeField
      :model-value="{ width: draft.width, height: draft.height }"
      @update:model-value="
        (size) => {
          draft.width = size.width;
          draft.height = size.height;
        }
      "
    />

    <div class="iw-grid-2">
      <div class="iw-field-row">
        <span class="iw-label">{{ t("settings.sd_webui.steps_label") }}</span>
        <NumberStepper
          :model-value="draft.steps"
          :label="t('settings.sd_webui.steps_label')"
          :min="1"
          :max="150"
          :increment-label="t('common.actions.increase')"
          :decrement-label="t('common.actions.decrease')"
          @update:model-value="(value) => (draft.steps = value)"
        />
      </div>
      <AppSlider
        :model-value="draft.cfg_scale"
        :label="t('settings.sd_webui.cfg_scale_label')"
        :min="0"
        :max="30"
        :step="0.5"
        :decimals="1"
        @update:model-value="(value) => (draft.cfg_scale = value)"
      />
    </div>

    <div class="iw-grid-3">
      <FieldGroup :label="t('settings.sd_webui.sampler_label')">
        <template #default="{ fieldId }">
          <AppSelect
            :id="fieldId"
            v-model="draft.sampler"
            :options="sampler_options"
            :placeholder="t('settings.sd_webui.sampler_label')"
          />
        </template>
      </FieldGroup>
      <FieldGroup :label="t('settings.sd_webui.scheduler_label')">
        <template #default="{ fieldId }">
          <AppSelect
            :id="fieldId"
            v-model="draft.scheduler"
            :options="scheduler_options"
            :placeholder="t('settings.sd_webui.scheduler_label')"
          />
        </template>
      </FieldGroup>
      <FieldGroup :label="t('settings.sd_webui.vae_label')">
        <template #default="{ fieldId }">
          <AppSelect
            :id="fieldId"
            v-model="draft.vae_id"
            :options="vae_options"
            :placeholder="t('settings.sd_webui.vae_auto')"
          />
        </template>
      </FieldGroup>
    </div>

    <div
      class="flex flex-col gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
    >
      <AppSwitch
        :model-value="draft.hires_enabled"
        :label="t('settings.sd_webui.hires_label')"
        :description="t('settings.sd_webui.hires_hint')"
        @update:model-value="(value) => (draft.hires_enabled = value)"
      />

      <template v-if="draft.hires_enabled">
        <div class="iw-grid-3">
          <div class="iw-field">
            <span class="iw-hint">{{ t("settings.sd_webui.hires_scale_label") }}</span>
            <NumberStepper
              :model-value="draft.hires_scale"
              :label="t('settings.sd_webui.hires_scale_label')"
              :min="1"
              :max="4"
              :step="0.1"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              @update:model-value="(value) => (draft.hires_scale = value)"
            />
          </div>
          <div class="iw-field">
            <span class="iw-hint">{{ t("settings.sd_webui.hires_steps_label") }}</span>
            <NumberStepper
              :model-value="draft.hires_steps"
              :label="t('settings.sd_webui.hires_steps_label')"
              :min="1"
              :max="150"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              @update:model-value="(value) => (draft.hires_steps = value)"
            />
          </div>
          <FieldGroup :label="t('settings.sd_webui.hires_upscaler_label')">
            <template #default="{ fieldId }">
              <AppInput :id="fieldId" v-model="draft.hires_upscaler_id" />
            </template>
          </FieldGroup>
        </div>

        <AppSlider
          :model-value="draft.hires_denoise_strength"
          :label="t('settings.sd_webui.hires_denoise_label')"
          :min="0"
          :max="1"
          :step="0.02"
          :decimals="2"
          @update:model-value="(value) => (draft.hires_denoise_strength = value)"
        />
      </template>
    </div>

    <p v-if="save_error" class="iw-field-error m-0" role="alert">{{ save_error }}</p>

    <div class="flex justify-end pt-2">
      <AppButton
        :label="t('settings.novelai.save')"
        :icon="Check"
        variant="primary"
        size="sm"
        :pending="save_pending"
        data-testid="sd-webui-save"
        @click="void save()"
      />
    </div>
  </div>
</template>
