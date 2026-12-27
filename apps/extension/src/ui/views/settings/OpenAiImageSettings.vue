<script setup lang="ts">
import { Check } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppSlider from "../../components/AppSlider.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import type {
  OpenAiImageGenerationDefaults,
  ProviderProfileSummary,
} from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useToastStore } from "../../stores/index.js";
import { use_saved_draft } from "./saved_draft.js";

const props = defineProps<{
  readonly profile: ProviderProfileSummary;
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

const size_options = computed(() => [
  { value: "auto", label: t("settings.openai_image.option_auto") },
  { value: "1024x1024", label: "1024×1024" },
  { value: "1536x1024", label: "1536×1024" },
  { value: "1024x1536", label: "1024×1536" },
]);

const quality_options = computed(() => [
  { value: "auto", label: t("settings.openai_image.option_auto") },
  { value: "low", label: t("settings.openai_image.quality_low") },
  { value: "medium", label: t("settings.openai_image.quality_medium") },
  { value: "high", label: t("settings.openai_image.quality_high") },
]);

const background_options = computed(() => [
  { value: "auto", label: t("settings.openai_image.option_auto") },
  { value: "opaque", label: t("settings.openai_image.background_opaque") },
  { value: "transparent", label: t("settings.openai_image.background_transparent") },
]);

const FORMAT_OPTIONS = [
  { value: "png", label: "PNG" },
  { value: "jpeg", label: "JPEG" },
  { value: "webp", label: "WebP" },
] as const;

interface OpenAiDraft {
  size: OpenAiImageGenerationDefaults["size"];
  quality: OpenAiImageGenerationDefaults["quality"];
  background: OpenAiImageGenerationDefaults["background"];
  output_format: OpenAiImageGenerationDefaults["output_format"];
  compression: number;
}

function build_draft(profile: ProviderProfileSummary): OpenAiDraft {
  const defaults = profile.openai_defaults;
  return {
    size: defaults?.size ?? "auto",
    quality: defaults?.quality ?? "auto",
    background: defaults?.background ?? "auto",
    output_format: defaults?.output_format ?? "png",
    compression: defaults?.compression ?? 85,
  };
}

const draft = ref<OpenAiDraft>(build_draft(props.profile));
const { is_dirty, begin_save } = use_saved_draft(draft);
defineExpose({ is_dirty });
const save_pending = ref(false);
const save_error = ref<string | null>(null);

async function save(): Promise<void> {
  if (save_pending.value) {
    return;
  }
  save_pending.value = true;
  const mark_saved = begin_save();
  save_error.value = null;
  try {
    const payload: OpenAiImageGenerationDefaults =
      draft.value.output_format === "png"
        ? {
            size: draft.value.size,
            quality: draft.value.quality,
            background: draft.value.background,
            output_format: "png",
          }
        : {
            size: draft.value.size,
            quality: draft.value.quality,
            background: draft.value.background,
            output_format: draft.value.output_format,
            compression: draft.value.compression,
          };
    await props.controller.save_openai_defaults(props.profile.id, payload);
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
  <div class="iw-stack iw-stack--sm" data-testid="openai-image-settings">
    <div class="iw-grid-2">
      <div class="iw-field">
        <span class="iw-label">{{ t("settings.openai_image.size_label") }}</span>
        <div class="max-w-full overflow-x-auto">
          <SegmentedControl
            :model-value="draft.size"
            :options="size_options"
            :label="t('settings.openai_image.size_label')"
            @update:model-value="(value) => (draft.size = value as OpenAiDraft['size'])"
          />
        </div>
      </div>

      <div class="iw-field">
        <span class="iw-label">{{ t("settings.openai_image.quality_label") }}</span>
        <div class="max-w-full overflow-x-auto">
          <SegmentedControl
            :model-value="draft.quality"
            :options="quality_options"
            :label="t('settings.openai_image.quality_label')"
            @update:model-value="(value) => (draft.quality = value as OpenAiDraft['quality'])"
          />
        </div>
      </div>
    </div>

    <div class="iw-grid-2">
      <div class="iw-field">
        <span class="iw-label">{{ t("settings.openai_image.background_label") }}</span>
        <div class="max-w-full overflow-x-auto">
          <SegmentedControl
            :model-value="draft.background"
            :options="background_options"
            :label="t('settings.openai_image.background_label')"
            @update:model-value="(value) => (draft.background = value as OpenAiDraft['background'])"
          />
        </div>
      </div>

      <div class="iw-field">
        <span class="iw-label">{{ t("settings.openai_image.output_format_label") }}</span>
        <div class="max-w-full overflow-x-auto">
          <SegmentedControl
            :model-value="draft.output_format"
            :options="FORMAT_OPTIONS"
            :label="t('settings.openai_image.output_format_label')"
            @update:model-value="
              (value) => (draft.output_format = value as OpenAiDraft['output_format'])
            "
          />
        </div>
      </div>
    </div>

    <AppSlider
      v-if="draft.output_format !== 'png'"
      :model-value="draft.compression"
      :label="t('settings.openai_image.compression_label')"
      :min="0"
      :max="100"
      :step="1"
      unit="%"
      @update:model-value="(value) => (draft.compression = value)"
    />

    <p v-if="save_error" class="iw-field-error m-0" role="alert">{{ save_error }}</p>

    <div class="flex justify-end pt-2">
      <AppButton
        :label="t('settings.novelai.save')"
        :icon="Check"
        variant="primary"
        size="sm"
        :pending="save_pending"
        data-testid="openai-image-save"
        @click="void save()"
      />
    </div>
  </div>
</template>
