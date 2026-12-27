<script setup lang="ts">
import type { NovelAiAugmentTool, NovelAiCostEstimate } from "@tavern-canvas/contracts";
import { Layers, Sparkles, Wand2, ZoomIn } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { IllustrationService } from "../../modules/illustration/illustration_service.js";
import type { NovelAiEmotion, SlotEdit } from "../../modules/illustration/slot_edits.js";
import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import AppButton from "../components/AppButton.vue";
import AppDialog from "../components/AppDialog.vue";
import AppSlider from "../components/AppSlider.vue";
import AppTabs, { type AppTabItem } from "../components/AppTabs.vue";
import ZoomableImage from "../components/ZoomableImage.vue";
import { PromptCodeEditor } from "../components/editors/index.js";
import type { NovelAiCapability } from "../contracts/ui_capabilities.js";
import { error_label } from "../error_label.js";
import { AUGMENT_TOOLS, augment_tool_label, EMOTIONS, emotion_label } from "./quick_edit_labels.js";
import type { QuickEditRequest } from "./quick_edit_request.js";

type QuickEditMode = "img2img" | "upscale" | "augment";

const props = withDefaults(
  defineProps<{
    /** Inpainting has its own dialog; every other kind is edited here. */
    readonly request: QuickEditRequest | null;
    readonly service: IllustrationService;
    readonly novelai: NovelAiCapability;
    readonly translator?: PromptTranslator | null;
    readonly loadBitmap: (image_id: string) => Promise<ImageBitmap>;
  }>(),
  {
    translator: null,
  },
);

const emit = defineEmits<{
  close: [];
}>();

const { t } = useI18n();

const active_mode = ref<QuickEditMode>("img2img");
const positive_prompt = ref("");
const negative_prompt = ref("");
const strength = ref(0.6);
const noise = ref(0);
const tool = ref<NovelAiAugmentTool>("lineart");
const emotion = ref<NovelAiEmotion>("happy");
const tool_prompt = ref("");
const defry = ref(0);
const source_size = ref<{ width: number; height: number } | null>(null);
const preview_url = ref<string | null>(null);
/** Why the source image could not be opened; nothing can be submitted without it. */
const source_error = ref<string | null>(null);
const estimate = ref<NovelAiCostEstimate | null>(null);
const submitting = ref(false);
const error = ref<string | null>(null);

const mode_tabs = computed<readonly AppTabItem[]>(() => [
  { value: "img2img", label: t("chat.quick_edit.img2img"), icon: Layers },
  { value: "upscale", label: t("chat.quick_edit.upscale"), icon: ZoomIn },
  { value: "augment", label: t("chat.quick_edit.director"), icon: Wand2 },
]);

const takes_prompt = computed(() => tool.value === "colorize" || tool.value === "emotion");
const title = computed(() => {
  switch (active_mode.value) {
    case "img2img":
      return t("chat.quick_edit.img2img");
    case "upscale":
      return t("chat.quick_edit.upscale");
    default:
      return t("chat.quick_edit.director");
  }
});

function bitmap_to_preview_url(bitmap: ImageBitmap): string | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (context === null) {
      return null;
    }
    context.drawImage(bitmap, 0, 0);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

function set_mode(value: string): void {
  if (value === "img2img" || value === "upscale" || value === "augment") {
    active_mode.value = value;
  }
}

function current_edit(): Exclude<SlotEdit, { readonly kind: "inpaint" }> | null {
  const request = props.request;
  if (request === null || source_size.value === null) {
    return null;
  }
  switch (active_mode.value) {
    case "img2img":
      return {
        kind: "img2img",
        image_id: request.image_id,
        source: source_size.value,
        positive_prompt: positive_prompt.value,
        negative_prompt: negative_prompt.value,
        strength: strength.value,
        noise: noise.value,
      };
    case "upscale":
      return { kind: "upscale", image_id: request.image_id };
    case "augment":
      return {
        kind: "augment",
        image_id: request.image_id,
        tool: tool.value,
        ...(tool.value === "emotion" ? { emotion: emotion.value } : {}),
        ...(takes_prompt.value
          ? {
              defry: defry.value,
              ...(tool_prompt.value.trim() ? { tool_prompt: tool_prompt.value.trim() } : {}),
            }
          : {}),
      };
  }
}

let estimate_token = 0;

async function refresh_estimate(): Promise<void> {
  const token = (estimate_token += 1);
  const edit = current_edit();
  estimate.value = null;
  if (edit === null) {
    return;
  }
  try {
    const request = await props.service.preview_edit(edit);
    const cost =
      request.provider_id === "novelai" ? await props.novelai.estimate_cost(request) : null;
    if (token === estimate_token) {
      estimate.value = cost;
    }
  } catch {
    // The price is shown only when it is known.
  }
}

async function load_source_preview(request: QuickEditRequest): Promise<void> {
  try {
    const bitmap = await props.loadBitmap(request.image_id);
    if (props.request === request) {
      source_size.value = { width: bitmap.width, height: bitmap.height };
      preview_url.value = bitmap_to_preview_url(bitmap);
    }
    bitmap.close();
  } catch (caught) {
    if (props.request === request) {
      source_error.value = error_label(t, caught);
    }
  }
}

watch(
  () => props.request,
  async (request) => {
    if (request === null || request.kind === "inpaint") {
      return;
    }
    active_mode.value = request.kind;
    positive_prompt.value = request.positive_prompt;
    negative_prompt.value = request.negative_prompt;
    tool_prompt.value = "";
    error.value = null;
    source_size.value = null;
    source_error.value = null;
    preview_url.value = null;
    await load_source_preview(request);
    await refresh_estimate();
  },
  { immediate: true },
);

watch([active_mode, strength, noise, tool, emotion, defry], () => {
  void refresh_estimate();
});

onBeforeUnmount(() => {
  preview_url.value = null;
});

const estimate_text = computed(() => {
  if (estimate.value === null) {
    return "";
  }
  if (estimate.value.opus_free) {
    return t("chat.dialog.cost_free");
  }
  return estimate.value.anlas === null
    ? t("chat.dialog.cost_rejected")
    : t("chat.dialog.cost_anlas", { anlas: estimate.value.anlas });
});

const estimate_badge_class = computed(() => {
  if (estimate.value?.opus_free) {
    return "iw-badge iw-badge--success iw-badge--pill";
  }
  if (estimate.value?.anlas === null) {
    return "iw-badge iw-badge--error iw-badge--pill";
  }
  return "iw-badge iw-badge--accent iw-badge--pill";
});

async function confirm(): Promise<void> {
  const request = props.request;
  const edit = current_edit();
  if (request === null || edit === null) {
    return;
  }
  submitting.value = true;
  error.value = null;
  try {
    await props.service.edit(request.location, request.slot_id, edit);
    emit("close");
  } catch (caught) {
    error.value = error_label(t, caught);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <AppDialog
    :open="request !== null && request.kind !== 'inpaint'"
    :title="title"
    :close-label="t('chat.dialog.close')"
    size="lg"
    @update:open="(open) => !open && emit('close')"
  >
    <div class="iw-stack iw-stack--sm">
      <AppTabs
        :model-value="active_mode"
        :items="mode_tabs"
        :aria-label="t('chat.quick_edit.mode_tabs')"
        @update:model-value="set_mode"
      />

      <div class="iw-grid-asymmetric">
        <section class="iw-card">
          <div class="iw-card-head">
            <h3 class="iw-card-title">{{ t("chat.quick_edit.source_preview") }}</h3>
            <span v-if="source_size !== null" class="iw-badge iw-mono">
              {{ source_size.width }}x{{ source_size.height }}
            </span>
          </div>

          <div class="iw-card-body">
            <div
              class="iw-art-plate flex min-h-[200px] flex-1 items-center justify-center border border-[var(--iw-hairline)]"
            >
              <ZoomableImage
                v-if="preview_url !== null"
                :src="preview_url"
                :alt="t('chat.quick_edit.source_preview')"
                image-class="max-h-[360px] w-full object-contain"
              />
              <p v-else-if="source_error !== null" class="iw-field-error m-0" role="alert">
                {{ source_error }}
              </p>
              <span v-else class="iw-hint">{{ t("chat.quick_edit.source_preview") }}</span>
            </div>

            <div
              v-if="active_mode === 'augment'"
              class="iw-row iw-row--between rounded-[10px] bg-[var(--iw-sunken)] px-3 py-2"
            >
              <span class="iw-hint">{{ t("chat.quick_edit.tool") }}</span>
              <span class="iw-badge iw-badge--accent">
                {{ augment_tool_label(t, tool) }}
                <template v-if="tool === 'emotion'"> · {{ emotion_label(t, emotion) }}</template>
              </span>
            </div>
          </div>
        </section>

        <section class="iw-card">
          <div class="iw-card-head">
            <h3 class="iw-card-title">{{ title }}</h3>
          </div>

          <div class="iw-card-body">
            <template v-if="active_mode === 'img2img'">
              <div class="iw-grid-2">
                <AppSlider
                  v-model="strength"
                  :min="0.01"
                  :max="0.99"
                  :step="0.01"
                  :decimals="2"
                  :label="t('chat.quick_edit.strength_label')"
                  :aria-label="t('chat.quick_edit.strength_label')"
                />
                <AppSlider
                  v-model="noise"
                  :min="0"
                  :max="0.6"
                  :step="0.01"
                  :decimals="2"
                  :label="t('chat.quick_edit.noise')"
                  :aria-label="t('chat.quick_edit.noise')"
                />
              </div>

              <PromptCodeEditor
                v-model="positive_prompt"
                :label="t('chat.dialog.positive_prompt')"
                :source-label="t('chat.dialog.editor_source')"
                :chips-label="t('chat.dialog.editor_chips')"
                :translator="translator"
                mode="danbooru"
                :compact="true"
                :allow-chips="true"
                :show-translate="translator !== null"
                :show-reading="translator !== null"
              />

              <PromptCodeEditor
                v-model="negative_prompt"
                :label="t('chat.dialog.negative_prompt')"
                :source-label="t('chat.dialog.editor_source')"
                :chips-label="t('chat.dialog.editor_chips')"
                :translator="translator"
                mode="danbooru"
                :compact="true"
                :allow-chips="true"
                :show-translate="translator !== null"
                :show-reading="translator !== null"
              />
            </template>

            <template v-else-if="active_mode === 'upscale'">
              <p class="iw-secondary m-0 text-[13.5px] leading-relaxed">
                {{ t("chat.quick_edit.upscale_description") }}
              </p>

              <div v-if="source_size !== null" class="iw-card iw-card--tinted p-4">
                <div class="iw-grid-2">
                  <div class="iw-field-meta">
                    <span class="iw-hint">{{ t("chat.quick_edit.upscale_input") }}</span>
                    <span class="iw-label iw-mono text-[15px]">
                      {{ source_size.width }} x {{ source_size.height }}
                    </span>
                  </div>
                  <div class="iw-field-meta">
                    <span class="iw-hint">{{ t("chat.quick_edit.upscale_output") }}</span>
                    <span class="iw-label iw-mono iw-accent-text text-[15px]">
                      {{ source_size.width * 2 }} x {{ source_size.height * 2 }}
                    </span>
                  </div>
                </div>
              </div>
            </template>

            <template v-else>
              <div class="iw-field">
                <span class="iw-label">{{ t("chat.quick_edit.tool") }}</span>
                <div
                  class="grid grid-cols-2 gap-2 sm:grid-cols-3"
                  role="radiogroup"
                  :aria-label="t('chat.quick_edit.tool')"
                  data-testid="director-tool-grid"
                >
                  <button
                    v-for="candidate in AUGMENT_TOOLS"
                    :key="candidate"
                    type="button"
                    role="radio"
                    :aria-checked="tool === candidate"
                    class="rounded-[10px] border px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors"
                    :class="
                      tool === candidate
                        ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)] text-[var(--iw-accent-text)]'
                        : 'border-[var(--iw-border-soft)] bg-[var(--iw-sunken)] text-[var(--iw-text-secondary)] hover:bg-[var(--iw-raised)] hover:text-[var(--iw-text)]'
                    "
                    @click="tool = candidate"
                  >
                    {{ augment_tool_label(t, candidate) }}
                  </button>
                </div>
              </div>

              <div v-if="tool === 'emotion'" class="iw-field">
                <div class="iw-row iw-row--between">
                  <span class="iw-label">{{ t("chat.quick_edit.emotion") }}</span>
                  <span class="iw-badge iw-badge--accent">{{ emotion_label(t, emotion) }}</span>
                </div>
                <div
                  class="grid grid-cols-4 gap-1.5 sm:grid-cols-6"
                  role="group"
                  :aria-label="t('chat.quick_edit.emotion')"
                  data-testid="director-emotion-grid"
                >
                  <button
                    v-for="candidate in EMOTIONS"
                    :key="candidate"
                    type="button"
                    :aria-pressed="emotion === candidate"
                    class="min-h-[32px] rounded-[8px] border px-1.5 text-center text-[12px] font-medium transition-colors"
                    :class="
                      emotion === candidate
                        ? 'border-transparent bg-[var(--iw-accent)] text-[var(--iw-on-accent)]'
                        : 'border-[var(--iw-hairline)] bg-[var(--iw-sunken)] text-[var(--iw-text-secondary)] hover:bg-[var(--iw-raised)] hover:text-[var(--iw-text)]'
                    "
                    @click="emotion = candidate"
                  >
                    {{ emotion_label(t, candidate) }}
                  </button>
                </div>
              </div>

              <template v-if="takes_prompt">
                <AppSlider
                  v-model="defry"
                  :min="0"
                  :max="5"
                  :step="1"
                  :label="t('chat.quick_edit.defry_label')"
                  :aria-label="t('chat.quick_edit.defry_label')"
                />

                <PromptCodeEditor
                  v-model="tool_prompt"
                  :label="t('chat.quick_edit.tool_prompt')"
                  :source-label="t('chat.dialog.editor_source')"
                  :chips-label="t('chat.dialog.editor_chips')"
                  :translator="translator"
                  mode="danbooru"
                  :compact="true"
                  :allow-chips="true"
                  :show-translate="translator !== null"
                  :show-reading="translator !== null"
                />
              </template>
            </template>

            <p v-if="error !== null" class="iw-field-error m-0" role="alert">{{ error }}</p>
          </div>
        </section>
      </div>
    </div>

    <template #footer>
      <div class="flex w-full flex-wrap items-center justify-between gap-3">
        <span v-if="estimate_text" :class="estimate_badge_class">{{ estimate_text }}</span>
        <span v-else />
        <div class="iw-row">
          <AppButton variant="ghost" :label="t('chat.dialog.cancel')" @click="emit('close')" />
          <AppButton
            variant="primary"
            :icon="Sparkles"
            :label="t('chat.quick_edit.submit')"
            :pending="submitting"
            :disabled="current_edit() === null"
            @click="confirm"
          />
        </div>
      </div>
    </template>
  </AppDialog>
</template>
