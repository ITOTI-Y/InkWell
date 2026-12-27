<script setup lang="ts">
import { LoaderCircle, Pencil, RefreshCw } from "lucide-vue-next";
import { computed, ref, useId } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import IconButton from "../../components/IconButton.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import type { CreationScene } from "../../../modules/creation/creation_record.js";
import { error_label } from "../../error_label.js";
import CreationImage from "./CreationImage.vue";

const props = defineProps<{
  readonly scene: CreationScene;
  readonly index: number;
  readonly pending: boolean;
  readonly numbered: boolean;
  /** `page` lays the panel out as part of a comic page, with its actions inside the frame. */
  readonly layout: "page" | "list";
  /** The chat text the panel retells, shown under it; `null` hides it. */
  readonly source: string | null;
  readonly readImage: (image_id: string) => Promise<Blob>;
}>();

const emit = defineEmits<{
  regenerate: [];
  "update:prompt": [value: string];
}>();

const { t } = useI18n();

const editing = ref(false);
const tags_id = useId();

const aspect_ratio = computed(
  () => `${String(props.scene.size.width)} / ${String(props.scene.size.height)}`,
);
const caption = computed(() => props.scene.scene || props.scene.positive_prompt);
const failure = computed(() =>
  props.scene.last_error === null
    ? null
    : t("create.scene_failed", { reason: error_label(t, props.scene.last_error) }),
);
</script>

<template>
  <figure
    class="iw-card iw-card--flush m-0 min-w-0"
    :data-layout="layout"
    data-testid="panel-figure"
  >
    <div
      class="relative w-full overflow-hidden bg-[var(--iw-sunken)]"
      :style="{ aspectRatio: aspect_ratio }"
    >
      <div
        v-if="pending"
        class="flex flex-col items-center justify-center gap-2.5 w-full h-full p-4 text-center text-xs text-[var(--iw-text-muted)]"
        data-testid="panel-pending-state"
      >
        <span class="inline-flex animate-spin text-[var(--iw-accent)]" aria-hidden="true">
          <AppIcon :icon="LoaderCircle" :size="20" />
        </span>
        <span class="font-medium text-[var(--iw-text-secondary)]">
          {{ t("create.panel_pending") }}
        </span>
      </div>

      <CreationImage
        v-else-if="scene.active_image_id !== null"
        :key="scene.active_image_id"
        :image-id="scene.active_image_id"
        :alt="caption"
        :read-image="readImage"
        image-class="block w-full h-full object-cover"
        zoomable
      >
        <div
          class="flex items-center justify-center w-full h-full p-4 text-center text-xs text-[var(--iw-error)]"
          data-testid="panel-missing"
        >
          {{ t("create.panel_missing") }}
        </div>
      </CreationImage>

      <div
        v-else
        class="flex flex-col items-center justify-center gap-1.5 w-full h-full p-4 text-center text-xs"
        :class="failure !== null ? 'text-[var(--iw-error)]' : 'text-[var(--iw-text-muted)]'"
        :data-error="String(failure !== null)"
      >
        {{ failure ?? t("create.panel_empty") }}
      </div>

      <span
        v-if="numbered"
        class="absolute top-2 left-2 z-10 inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-[rgba(14,14,20,0.76)] backdrop-blur-md text-[#f5f3ee] iw-mono text-xs font-semibold"
      >
        {{ index + 1 }}
      </span>

      <span
        v-if="layout === 'page'"
        class="iw-art-toolbar absolute top-2 right-2 z-10 inline-flex items-center gap-1 p-1 rounded-[10px] bg-[rgba(14,14,20,0.68)] backdrop-blur-md"
      >
        <IconButton
          :icon="RefreshCw"
          size="sm"
          :label="t('create.panel_regenerate')"
          :disabled="pending"
          @click="emit('regenerate')"
        />
        <IconButton
          :icon="Pencil"
          size="sm"
          :label="t('create.panel_edit_prompt')"
          :pressed="editing"
          @click="editing = !editing"
        />
      </span>
    </div>

    <p
      v-if="failure !== null && !pending && scene.active_image_id !== null"
      class="iw-field-error m-0 px-3 py-2"
      role="alert"
    >
      {{ failure }}
    </p>

    <figcaption
      v-if="source !== null"
      class="px-3 py-2 text-xs text-[var(--iw-text-secondary)] bg-[var(--iw-surface)] border-t border-[var(--iw-hairline)] line-clamp-2"
      :title="source"
    >
      {{ source }}
    </figcaption>

    <figcaption
      v-if="layout === 'list'"
      class="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--iw-surface)] border-t border-[var(--iw-hairline)] mt-auto"
    >
      <span class="text-xs text-[var(--iw-text-secondary)] truncate min-w-0 flex-1">
        {{ caption }}
      </span>

      <div class="hidden sm:flex items-center gap-1 shrink-0">
        <AppButton
          :icon="RefreshCw"
          :label="t('create.panel_regenerate')"
          variant="ghost"
          size="xs"
          :disabled="pending"
          @click="emit('regenerate')"
        />
        <AppButton
          :icon="Pencil"
          :label="t('create.panel_edit_prompt')"
          variant="ghost"
          size="xs"
          @click="editing = !editing"
        />
      </div>

      <div class="flex sm:hidden items-center gap-1 shrink-0">
        <IconButton
          :icon="RefreshCw"
          size="sm"
          :label="t('create.panel_regenerate')"
          :disabled="pending"
          @click="emit('regenerate')"
        />
        <IconButton
          :icon="Pencil"
          size="sm"
          :label="t('create.panel_edit_prompt')"
          :pressed="editing"
          @click="editing = !editing"
        />
      </div>
    </figcaption>

    <div v-if="editing" class="p-3 border-t border-[var(--iw-hairline)] bg-[var(--iw-surface)]">
      <PromptCodeEditor
        :id="tags_id"
        mode="danbooru"
        compact
        :label="t('create.scene_tags_label')"
        :model-value="scene.positive_prompt"
        @update:model-value="emit('update:prompt', $event)"
      />
    </div>
  </figure>
</template>
