<script setup lang="ts">
import { ScanEye, Sparkles, Trash2, Upload, User } from "lucide-vue-next";
import { computed, inject, ref } from "vue";
import { useI18n } from "vue-i18n";

import type { CharacterReferenceMode } from "../../../modules/wardrobe/wardrobe_library.js";
import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSlider from "../../components/AppSlider.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SegmentedControl, {
  type SegmentedControlOption,
} from "../../components/SegmentedControl.vue";
import ZoomableImage from "../../components/ZoomableImage.vue";
import { REFERENCE_IMAGE_KEY } from "../../contracts/portal_keys.js";
import { error_label } from "../../error_label.js";
import { read_reference_image } from "./reference_image.js";
import { try_assets_store, use_asset_image_src } from "./store_helpers.js";

const props = withDefaults(
  defineProps<{
    readonly image: string | null;
    readonly blobSha256?: string | null;
    readonly send: boolean;
    readonly mode: CharacterReferenceMode;
    readonly vibeStrength?: number;
    readonly informationExtracted?: number;
    readonly img2imgStrength?: number;
    readonly img2imgNoise?: number;
    readonly preciseFidelity?: number;
    readonly preciseStrength?: number;
    readonly readingCharacter?: boolean;
    /** The prompt the generator starts from, built from the character's current form values. */
    readonly defaultPrompt: { readonly positive_prompt: string; readonly negative_prompt: string };
  }>(),
  {
    blobSha256: null,
    vibeStrength: 0.6,
    informationExtracted: 1,
    img2imgStrength: 0.7,
    img2imgNoise: 0,
    preciseFidelity: 1,
    preciseStrength: 1,
    readingCharacter: false,
  },
);

const emit = defineEmits<{
  "update:image": [image: string | null];
  "update:send": [send: boolean];
  "update:mode": [mode: CharacterReferenceMode];
  "update:vibeStrength": [value: number];
  "update:informationExtracted": [value: number];
  "update:img2imgStrength": [value: number];
  "update:img2imgNoise": [value: number];
  "update:preciseFidelity": [value: number];
  "update:preciseStrength": [value: number];
  /** A newly generated reference, after `update:image` carried it. */
  generated: [image: string];
  /** A newly uploaded reference, after `update:image` carried it. */
  uploaded: [image: string];
  /** User explicitly asked to extract appearance and outfit from the current image. */
  "read-character": [image: string];
}>();

const { t } = useI18n();
const generator = inject(REFERENCE_IMAGE_KEY, null);
const file_input = ref<HTMLInputElement | null>(null);
const error = ref<string | null>(null);
const composing = ref(false);
const generating = ref(false);
const positive_prompt = ref("");
const negative_prompt = ref("");

const display_image = use_asset_image_src(
  () => props.image,
  () => props.blobSha256 ?? null,
);

const mode_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "vibe", label: t("assets.characters.reference_mode_vibe") },
  { value: "img2img", label: t("assets.characters.reference_mode_img2img") },
  { value: "precise", label: t("assets.characters.reference_mode_precise") },
]);

async function choose_file(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file === undefined) {
    return;
  }
  error.value = null;
  let image: string;
  try {
    image = await read_reference_image(file);
  } catch {
    error.value = t("assets.characters.reference_image_unreadable");
    return;
  }
  emit("update:image", image);
  emit("uploaded", image);
}

function start_composing(): void {
  positive_prompt.value = props.defaultPrompt.positive_prompt;
  negative_prompt.value = props.defaultPrompt.negative_prompt;
  error.value = null;
  composing.value = true;
}

async function generate(): Promise<void> {
  if (generator === null) {
    return;
  }
  generating.value = true;
  error.value = null;
  try {
    const blob = await generator.generate({
      positive_prompt: positive_prompt.value,
      negative_prompt: negative_prompt.value,
    });
    const image = await read_reference_image(blob);
    emit("update:image", image);
    emit("generated", image);
    composing.value = false;
  } catch (cause) {
    error.value = t("assets.characters.reference_generate_failed", {
      reason: error_label(t, cause),
    });
  } finally {
    generating.value = false;
  }
}

/** The model is sent a data URL, so an image kept only in storage is read back first. */
async function stored_image(sha256: string): Promise<string | null> {
  const bytes = (await try_assets_store()?.read_blob(sha256)) ?? null;
  return bytes === null ? null : read_reference_image(new Blob([new Uint8Array(bytes)]));
}

async function trigger_read_character(): Promise<void> {
  if (props.image !== null) {
    emit("read-character", props.image);
    return;
  }
  if (props.blobSha256 === null) {
    return;
  }
  error.value = null;
  const image = await stored_image(props.blobSha256).catch(() => null);
  if (image === null) {
    error.value = t("assets.characters.reference_image_unreadable");
  } else {
    emit("read-character", image);
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-5 items-start md:grid-cols-[196px_minmax(0,1fr)]">
    <div class="flex flex-col gap-2 min-w-0 max-w-[220px] md:max-w-none">
      <div
        v-if="display_image !== null"
        class="rounded-[12px] overflow-hidden bg-[var(--iw-sunken)] aspect-[3/4]"
      >
        <ZoomableImage
          :src="display_image"
          :alt="t('assets.characters.reference_image_label')"
          image-class="w-full h-full object-cover block"
        />
      </div>
      <div
        v-else
        class="aspect-[3/4] rounded-[12px] bg-[var(--iw-sunken)] border border-dashed border-[var(--iw-border-hover)] flex flex-col items-center justify-center gap-2 p-4 text-center text-[var(--iw-text-muted)] text-[12.5px]"
      >
        <AppIcon :icon="User" :size="22" />
        <span>{{ t("assets.characters.reference_image_label") }}</span>
      </div>
      <span v-if="blobSha256" class="iw-badge truncate">
        {{ t("assets.blob_stored_badge") }}
      </span>
    </div>

    <div class="iw-stack iw-stack--sm">
      <p class="iw-hint m-0">{{ t("assets.characters.reference_image_hint") }}</p>

      <div class="iw-row">
        <input
          ref="file_input"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          data-testid="character-reference-input"
          @change="choose_file"
        />
        <AppButton
          :label="t('assets.characters.reference_upload')"
          :icon="Upload"
          size="sm"
          @click="file_input?.click()"
        />
        <AppButton
          v-if="generator !== null"
          :label="t('assets.characters.reference_generate')"
          :icon="Sparkles"
          variant="soft"
          size="sm"
          :disabled="composing"
          data-testid="character-reference-generate"
          @click="start_composing"
        />
        <AppButton
          v-if="generator !== null && display_image !== null"
          :label="t('assets.characters.read_from_image_action')"
          :icon="ScanEye"
          size="sm"
          :pending="readingCharacter"
          data-testid="character-reference-read"
          @click="() => void trigger_read_character()"
        />
        <AppButton
          v-if="display_image !== null"
          :label="t('assets.characters.reference_image_remove')"
          :icon="Trash2"
          variant="ghost"
          size="sm"
          @click="emit('update:image', null)"
        />
      </div>

      <p v-if="error !== null" class="iw-field-error m-0" role="alert">{{ error }}</p>

      <div v-if="composing" class="iw-card iw-card--sunken p-4 gap-3">
        <p class="iw-hint m-0">{{ t("assets.characters.reference_generate_hint") }}</p>
        <FieldGroup :label="t('assets.characters.reference_prompt_label')">
          <template #default="{ fieldId }">
            <AppInput
              :id="fieldId"
              v-model="positive_prompt"
              multiline
              :rows="3"
              class="iw-mono"
              data-testid="character-reference-positive"
            />
          </template>
        </FieldGroup>
        <FieldGroup :label="t('assets.characters.reference_negative_label')">
          <template #default="{ fieldId }">
            <AppInput
              :id="fieldId"
              v-model="negative_prompt"
              multiline
              :rows="2"
              class="iw-mono"
              data-testid="character-reference-negative"
            />
          </template>
        </FieldGroup>
        <div class="iw-row justify-end">
          <AppButton
            :label="t('common.actions.cancel')"
            variant="ghost"
            size="sm"
            @click="composing = false"
          />
          <AppButton
            :label="
              display_image === null
                ? t('assets.characters.reference_generate_submit')
                : t('assets.characters.reference_regenerate_submit')
            "
            variant="primary"
            size="sm"
            :pending="generating"
            data-testid="character-reference-submit"
            @click="generate"
          />
        </div>
      </div>

      <template v-if="display_image !== null">
        <AppSwitch
          :model-value="send"
          :label="t('assets.characters.reference_send_label')"
          @update:model-value="(value) => emit('update:send', value)"
        />

        <FieldGroup
          :label="t('assets.characters.reference_mode_label')"
          :hint="t('assets.characters.reference_mode_hint')"
        >
          <template #default>
            <SegmentedControl
              :model-value="mode"
              :options="mode_options"
              :label="t('assets.characters.reference_mode_label')"
              @update:model-value="(value) => emit('update:mode', value as CharacterReferenceMode)"
            />
          </template>
        </FieldGroup>

        <div v-if="mode === 'vibe'" class="iw-grid-2">
          <AppSlider
            :model-value="vibeStrength"
            :min="0"
            :max="1"
            :step="0.05"
            :decimals="2"
            :label="t('assets.characters.reference_vibe_strength_label')"
            @update:model-value="(val) => emit('update:vibeStrength', val)"
          />
          <AppSlider
            :model-value="informationExtracted"
            :min="0"
            :max="1"
            :step="0.05"
            :decimals="2"
            :label="t('assets.characters.reference_info_extracted_label')"
            @update:model-value="(val) => emit('update:informationExtracted', val)"
          />
        </div>

        <div v-else-if="mode === 'img2img'" class="iw-grid-2">
          <AppSlider
            :model-value="img2imgStrength"
            :min="0.05"
            :max="0.99"
            :step="0.05"
            :decimals="2"
            :label="t('assets.characters.reference_img2img_strength_label')"
            @update:model-value="(val) => emit('update:img2imgStrength', val)"
          />
          <AppSlider
            :model-value="img2imgNoise"
            :min="0"
            :max="0.5"
            :step="0.02"
            :decimals="2"
            :label="t('assets.characters.reference_img2img_noise_label')"
            @update:model-value="(val) => emit('update:img2imgNoise', val)"
          />
        </div>

        <div v-else class="iw-grid-2">
          <AppSlider
            :model-value="preciseFidelity"
            :min="0"
            :max="1"
            :step="0.05"
            :decimals="2"
            :label="t('assets.characters.reference_precise_fidelity_label')"
            @update:model-value="(val) => emit('update:preciseFidelity', val)"
          />
          <AppSlider
            :model-value="preciseStrength"
            :min="0"
            :max="1"
            :step="0.05"
            :decimals="2"
            :label="t('assets.characters.reference_precise_strength_label')"
            @update:model-value="(val) => emit('update:preciseStrength', val)"
          />
        </div>
      </template>
    </div>
  </div>
</template>
