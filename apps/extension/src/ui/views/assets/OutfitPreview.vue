<script setup lang="ts">
import { ImagePlus, Shirt, Trash2 } from "lucide-vue-next";
import { inject, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import ZoomableImage from "../../components/ZoomableImage.vue";
import { REFERENCE_IMAGE_KEY } from "../../contracts/portal_keys.js";
import { error_label } from "../../error_label.js";
import { read_reference_image } from "./reference_image.js";
import { use_asset_image_src } from "./store_helpers.js";

const props = withDefaults(
  defineProps<{
    readonly image: string | null;
    readonly blobSha256?: string | null;
    /** Built from the outfit's current tags when the composer opens. */
    readonly prompt: () => { readonly positive_prompt: string; readonly negative_prompt: string };
  }>(),
  { blobSha256: null },
);

const emit = defineEmits<{
  "update:image": [image: string | null];
}>();

const { t } = useI18n();
const generator = inject(REFERENCE_IMAGE_KEY, null);
const composing = ref(false);
const generating = ref(false);
const error = ref<string | null>(null);
const positive_prompt = ref("");

const display_image = use_asset_image_src(
  () => props.image,
  () => props.blobSha256 ?? null,
);

function start_composing(): void {
  positive_prompt.value = props.prompt().positive_prompt;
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
    const prompt_text = composing.value ? positive_prompt.value : props.prompt().positive_prompt;
    const blob = await generator.generate({
      positive_prompt: prompt_text,
      negative_prompt: props.prompt().negative_prompt,
    });
    emit("update:image", await read_reference_image(blob));
    composing.value = false;
  } catch (cause) {
    error.value = t("assets.outfits.preview_failed", {
      reason: error_label(t, cause),
    });
  } finally {
    generating.value = false;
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
          :alt="t('assets.outfits.preview_label')"
          image-class="w-full h-full object-cover block"
        />
      </div>
      <div
        v-else
        class="aspect-[3/4] rounded-[12px] bg-[var(--iw-sunken)] border border-dashed border-[var(--iw-border-hover)] flex flex-col items-center justify-center gap-2 p-4 text-center text-[var(--iw-text-muted)] text-[12.5px]"
      >
        <AppIcon :icon="Shirt" :size="22" />
        <span>{{ t("assets.outfits.preview_label") }}</span>
      </div>
      <span v-if="blobSha256" class="iw-badge truncate">
        {{ t("assets.blob_stored_badge") }}
      </span>
    </div>

    <div class="iw-stack iw-stack--sm">
      <slot name="identity-fields" />

      <p v-if="generator !== null" class="iw-hint m-0">{{ t("assets.outfits.preview_hint") }}</p>

      <div v-if="generator !== null || display_image !== null" class="iw-row">
        <AppButton
          v-if="generator !== null"
          :label="
            display_image === null
              ? t('assets.outfits.preview_generate')
              : t('assets.outfits.preview_regenerate')
          "
          :icon="ImagePlus"
          variant="soft"
          size="sm"
          :pending="generating && !composing"
          data-testid="outfit-preview-generate"
          @click="() => void generate()"
        />
        <AppButton
          v-if="generator !== null"
          :label="t('assets.outfits.preview_compose_action')"
          size="sm"
          :disabled="composing"
          data-testid="outfit-preview-compose"
          @click="start_composing"
        />
        <AppButton
          v-if="display_image !== null"
          :label="t('assets.outfits.preview_remove')"
          :icon="Trash2"
          variant="ghost"
          size="sm"
          @click="emit('update:image', null)"
        />
      </div>

      <p v-if="error !== null" class="iw-field-error m-0" role="alert">{{ error }}</p>

      <div v-if="composing" class="iw-card iw-card--sunken p-4 gap-3">
        <FieldGroup :label="t('assets.outfits.preview_prompt_label')">
          <template #default="{ fieldId }">
            <AppInput
              :id="fieldId"
              v-model="positive_prompt"
              multiline
              :rows="3"
              class="iw-mono"
              data-testid="outfit-preview-prompt"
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
            :label="t('assets.outfits.preview_generate')"
            :icon="ImagePlus"
            variant="primary"
            size="sm"
            :pending="generating"
            data-testid="outfit-preview-compose-submit"
            @click="() => void generate()"
          />
        </div>
      </div>
    </div>
  </div>
</template>
