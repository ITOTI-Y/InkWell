<script setup lang="ts">
import { Check } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import type {
  GoogleImageGenerationDefaults,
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

const ASPECT_RATIOS: readonly GoogleImageGenerationDefaults["aspect_ratio"][] = [
  "1:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "4:5",
  "5:4",
  "9:16",
  "16:9",
  "21:9",
];

const IMAGE_SIZE_OPTIONS = [
  { value: "1K", label: "1K" },
  { value: "2K", label: "2K" },
  { value: "4K", label: "4K" },
] as const;

const MIME_OPTIONS = [
  { value: "image/png", label: "PNG" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/webp", label: "WebP" },
] as const;

interface GoogleDraft {
  aspect_ratio: GoogleImageGenerationDefaults["aspect_ratio"];
  image_size: GoogleImageGenerationDefaults["image_size"];
  output_mime_type: GoogleImageGenerationDefaults["output_mime_type"];
}

function build_draft(profile: ProviderProfileSummary): GoogleDraft {
  const defaults = profile.google_defaults;
  return {
    aspect_ratio: defaults?.aspect_ratio ?? "1:1",
    image_size: defaults?.image_size ?? "1K",
    output_mime_type: defaults?.output_mime_type ?? "image/png",
  };
}

const draft = ref<GoogleDraft>(build_draft(props.profile));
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
    await props.controller.save_google_defaults(props.profile.id, {
      aspect_ratio: draft.value.aspect_ratio,
      image_size: draft.value.image_size,
      output_mime_type: draft.value.output_mime_type,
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
  <div class="iw-stack iw-stack--sm" data-testid="google-image-settings">
    <div class="iw-field">
      <span class="iw-label">{{ t("settings.google_image.aspect_ratio_label") }}</span>
      <div class="iw-row">
        <button
          v-for="ratio in ASPECT_RATIOS"
          :key="ratio"
          type="button"
          class="iw-chip iw-mono"
          :class="draft.aspect_ratio === ratio && 'is-active'"
          :aria-pressed="draft.aspect_ratio === ratio"
          @click="draft.aspect_ratio = ratio"
        >
          {{ ratio }}
        </button>
      </div>
    </div>

    <div class="iw-grid-2">
      <div class="iw-field">
        <span class="iw-label">{{ t("settings.google_image.image_size_label") }}</span>
        <SegmentedControl
          :model-value="draft.image_size"
          :options="IMAGE_SIZE_OPTIONS"
          :label="t('settings.google_image.image_size_label')"
          @update:model-value="(value) => (draft.image_size = value as GoogleDraft['image_size'])"
        />
      </div>

      <div class="iw-field">
        <span class="iw-label">{{ t("settings.google_image.mime_type_label") }}</span>
        <div class="max-w-full overflow-x-auto">
          <SegmentedControl
            :model-value="draft.output_mime_type"
            :options="MIME_OPTIONS"
            :label="t('settings.google_image.mime_type_label')"
            @update:model-value="
              (value) => (draft.output_mime_type = value as GoogleDraft['output_mime_type'])
            "
          />
        </div>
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
        data-testid="google-image-save"
        @click="void save()"
      />
    </div>
  </div>
</template>
