<script setup lang="ts">
import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  LoaderCircle,
  RefreshCw,
  Trash2,
} from "lucide-vue-next";
import { computed, useId } from "vue";
import { useI18n } from "vue-i18n";

import type { ImageSize } from "@tavern-canvas/contracts";

import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppSelect from "../../components/AppSelect.vue";
import IconButton from "../../components/IconButton.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import { FRAME_SIZES } from "../../../modules/creation/creation_planning.js";
import type { CreationScene, SceneFrame } from "../../../modules/creation/creation_record.js";
import { error_label } from "../../error_label.js";
import { ratio_label } from "../settings/image_size.js";
import CreationImage from "./CreationImage.vue";

export type ScenePatch = Partial<
  Pick<CreationScene, "enabled" | "scene" | "positive_prompt" | "size">
>;

const props = withDefaults(
  defineProps<{
    readonly scene: CreationScene;
    readonly index: number;
    readonly total?: number;
    readonly pending?: boolean;
    /** The active size set; empty offers the three standard frames instead. */
    readonly sizes: readonly ImageSize[];
    readonly readImage?: ((image_id: string) => Promise<Blob>) | undefined;
  }>(),
  {
    total: 1,
    pending: false,
    readImage: undefined,
  },
);

const emit = defineEmits<{
  change: [patch: ScenePatch, debounce: boolean];
  move: [direction: -1 | 1];
  generate: [];
  remove: [];
}>();

const { t } = useI18n();

const frame = computed<SceneFrame>(() => {
  const { width, height } = props.scene.size;
  return width === height ? "square" : width > height ? "landscape" : "portrait";
});

const frame_options = computed(() => [
  { value: "portrait", label: t("create.frame.portrait") },
  { value: "landscape", label: t("create.frame.landscape") },
  { value: "square", label: t("create.frame.square") },
]);

const tags_id = useId();

const number = computed(() => String(props.index + 1).padStart(2, "0"));

const aspect_ratio = computed(
  () => `${String(props.scene.size.width)} / ${String(props.scene.size.height)}`,
);

const size_key = (size: ImageSize): string => `${String(size.width)}x${String(size.height)}`;

/** The set's canvases, plus the scene's own when it is not one of them. */
const size_options = computed(() => {
  const listed = props.sizes.some((size) => size_key(size) === size_key(props.scene.size))
    ? props.sizes
    : [props.scene.size, ...props.sizes];
  return listed.map((size) => ({
    value: size_key(size),
    label: `${ratio_label(size)} · ${String(size.width)} × ${String(size.height)}`,
  }));
});

function set_size(value: string): void {
  const size = props.sizes.find((candidate) => size_key(candidate) === value);
  if (size !== undefined) {
    emit("change", { size: { ...size } }, false);
  }
}

function set_frame(value: string): void {
  const size = FRAME_SIZES[value as SceneFrame];
  emit("change", { size: { ...size } }, false);
}
</script>

<template>
  <article
    class="iw-card !p-4 transition-opacity"
    :class="!scene.enabled && 'opacity-60'"
    :data-disabled="String(!scene.enabled)"
  >
    <div class="grid grid-cols-1 sm:grid-cols-[152px_minmax(0,1fr)] gap-4 items-start">
      <div
        class="relative rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] max-sm:max-w-[220px]"
        :style="{ aspectRatio: aspect_ratio }"
      >
        <div
          class="absolute top-2 left-2 z-10 inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[rgba(14,14,20,0.76)] backdrop-blur-md text-[#f5f3ee] iw-mono text-[11.5px] font-semibold"
        >
          <AppCheckbox
            :model-value="scene.enabled"
            :label="t('create.scene_enabled', { n: index + 1 })"
            label-hidden
            @update:model-value="emit('change', { enabled: $event === true }, false)"
          />
          <span>{{ number }}</span>
        </div>

        <div
          v-if="pending"
          class="flex flex-col items-center justify-center gap-2 w-full h-full p-3 text-center text-xs text-[var(--iw-text-muted)]"
        >
          <span class="inline-flex animate-spin text-[var(--iw-accent)]" aria-hidden="true">
            <AppIcon :icon="LoaderCircle" :size="18" />
          </span>
          <span>{{ t("create.panel_pending") }}</span>
        </div>

        <CreationImage
          v-else-if="scene.active_image_id !== null && readImage !== undefined"
          :key="scene.active_image_id"
          :image-id="scene.active_image_id"
          :alt="scene.scene || scene.positive_prompt"
          :read-image="readImage"
          image-class="block w-full h-full object-cover"
          zoomable
        >
          <div
            class="flex items-center justify-center w-full h-full p-3 text-center text-xs text-[var(--iw-error)]"
          >
            {{ t("create.panel_missing") }}
          </div>
        </CreationImage>

        <div
          v-else
          class="flex flex-col items-center justify-center gap-1.5 w-full h-full p-3 text-center text-xs text-[var(--iw-text-muted)]"
        >
          <AppIcon :icon="ImageIcon" :size="20" />
          <span>{{ t("create.panel_empty") }}</span>
        </div>
      </div>

      <div class="iw-stack iw-stack--sm min-w-0">
        <div class="iw-row iw-row--between">
          <div class="iw-row flex-wrap gap-1.5">
            <span v-for="name in scene.characters" :key="name" class="iw-badge iw-badge--accent">
              {{ name }}
            </span>

            <div v-if="sizes.length > 0" class="min-w-[144px]">
              <AppSelect
                size="sm"
                :model-value="size_key(scene.size)"
                :options="size_options"
                :placeholder="t('create.frame_label')"
                :aria-label="t('create.frame_label')"
                @update:model-value="set_size"
              />
            </div>
            <SegmentedControl
              v-else
              :model-value="frame"
              :options="frame_options"
              :label="t('create.frame_label')"
              @update:model-value="set_frame"
            />
          </div>

          <div class="iw-row gap-1 shrink-0">
            <AppButton
              :icon="RefreshCw"
              :label="
                scene.active_image_id !== null
                  ? t('create.panel_regenerate')
                  : t('create.scene_generate')
              "
              variant="soft"
              size="xs"
              :pending="pending"
              :disabled="pending"
              @click="emit('generate')"
            />
            <IconButton
              :icon="ArrowUp"
              size="sm"
              :label="t('create.scene_move_up')"
              :disabled="index === 0"
              @click="emit('move', -1)"
            />
            <IconButton
              :icon="ArrowDown"
              size="sm"
              :label="t('create.scene_move_down')"
              :disabled="index >= total - 1"
              @click="emit('move', 1)"
            />
            <IconButton
              :icon="Trash2"
              size="sm"
              destructive
              :label="t('create.scene_remove')"
              @click="emit('remove')"
            />
          </div>
        </div>

        <textarea
          class="iw-textarea !min-h-[62px]"
          rows="2"
          :value="scene.scene"
          :aria-label="t('create.scene_text_label', { n: index + 1 })"
          @input="emit('change', { scene: ($event.target as HTMLTextAreaElement).value }, true)"
        />

        <div
          v-if="scene.excerpt !== ''"
          class="px-3 py-2 rounded-[10px] bg-[var(--iw-sunken)] text-[12.5px] text-[var(--iw-text-secondary)] leading-relaxed border-l-[2.5px] border-l-[var(--iw-accent)]"
        >
          {{ scene.excerpt }}
        </div>

        <PromptCodeEditor
          :id="tags_id"
          mode="danbooru"
          compact
          :label="t('create.scene_tags_label')"
          :model-value="scene.positive_prompt"
          @update:model-value="emit('change', { positive_prompt: $event }, true)"
        />

        <p v-if="scene.last_error !== null && !pending" class="iw-field-error" role="alert">
          {{ t("create.scene_failed", { reason: error_label(t, scene.last_error) }) }}
        </p>
      </div>
    </div>
  </article>
</template>
