<script setup lang="ts">
import { X } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, defineAsyncComponent, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../components/AppIcon.vue";
import type { GalleryRecordSummary } from "../contracts/ui_capabilities.js";
import type { InspectorSelection } from "../contracts/view_models.js";
import { useGalleryStore } from "../stores/index.js";

const MIN_STORED_WIDTH = 240;
const MAX_STORED_WIDTH = 720;
const KEYBOARD_RESIZE_STEP = 16;

const ImageMetadataInspector = defineAsyncComponent(
  () => import("../views/gallery/ImageMetadataInspector.vue"),
);

const props = defineProps<{
  width: number;
  selection?: InspectorSelection | null;
}>();

const emit = defineEmits<{
  resize: [width: number];
  close: [];
}>();

const { t } = useI18n();
const is_dragging = ref(false);

const active_pinia = getActivePinia();
const gallery_store = active_pinia !== undefined ? useGalleryStore(active_pinia) : null;

const matched_record = computed<GalleryRecordSummary | null>(() => {
  const id = props.selection?.record_id;
  if (id === undefined || gallery_store === null) {
    return null;
  }
  return gallery_store.records.find((record) => record.id === id) ?? null;
});

const selection_kind_label = computed(() =>
  props.selection ? t("common.inspector.selection.kind_gallery_record") : null,
);

const selection_id = computed(() => props.selection?.record_id ?? null);

const inspector_style = computed(() => ({
  "--iw-inspector-w": `${String(clamp_width(props.width))}px`,
}));

function clamp_width(value: number): number {
  return Math.min(MAX_STORED_WIDTH, Math.max(MIN_STORED_WIDTH, value));
}

function on_pointer_down(event: PointerEvent): void {
  if (event.button !== 0) {
    return;
  }
  event.preventDefault();
  const start_x = event.clientX;
  const start_width = props.width;
  const pointer_id = event.pointerId;
  const target = event.currentTarget as HTMLElement;
  target.setPointerCapture(pointer_id);
  is_dragging.value = true;

  function on_pointer_move(move_event: PointerEvent): void {
    const delta = start_x - move_event.clientX;
    emit("resize", clamp_width(start_width + delta));
  }

  function stop_dragging(): void {
    if (target.hasPointerCapture(pointer_id)) {
      target.releasePointerCapture(pointer_id);
    }
    target.removeEventListener("pointermove", on_pointer_move);
    target.removeEventListener("pointerup", stop_dragging);
    target.removeEventListener("pointercancel", stop_dragging);
    is_dragging.value = false;
  }

  target.addEventListener("pointermove", on_pointer_move);
  target.addEventListener("pointerup", stop_dragging);
  target.addEventListener("pointercancel", stop_dragging);
}

function on_key_down(event: KeyboardEvent): void {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    emit("resize", clamp_width(props.width + KEYBOARD_RESIZE_STEP));
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    emit("resize", clamp_width(props.width - KEYBOARD_RESIZE_STEP));
  }
}

function handle_open_preview(record_id: string): void {
  gallery_store?.open_preview(record_id);
}

function handle_quick_edit(record_id: string): void {
  gallery_store?.open_quick_edit(record_id);
}
</script>

<template>
  <aside
    class="iw-inspector is-open relative"
    :style="inspector_style"
    :aria-label="t('common.inspector.title')"
    data-testid="context-inspector"
  >
    <div
      role="separator"
      aria-orientation="vertical"
      tabindex="0"
      class="absolute inset-y-0 left-0 z-10 w-2 cursor-col-resize touch-none"
      :data-dragging="is_dragging"
      :aria-valuenow="props.width"
      :aria-valuemin="MIN_STORED_WIDTH"
      :aria-valuemax="MAX_STORED_WIDTH"
      :aria-label="t('common.inspector.title')"
      @pointerdown="on_pointer_down"
      @keydown="on_key_down"
    />

    <header class="iw-inspector-head">
      <h2 class="iw-card-title truncate">{{ t("common.inspector.title") }}</h2>
      <button
        type="button"
        class="iw-icon-btn iw-icon-btn--sm"
        :aria-label="t('common.actions.close')"
        @click="emit('close')"
      >
        <AppIcon :icon="X" :size="16" />
      </button>
    </header>

    <div class="iw-inspector-body">
      <ImageMetadataInspector
        v-if="matched_record"
        :record="matched_record"
        :record-id="matched_record.id"
        :show-preview="true"
        @close="emit('close')"
        @open-preview="handle_open_preview"
        @quick-edit="handle_quick_edit"
      />
      <template v-else-if="selection">
        <p class="text-xs font-semibold text-iw-text-muted">{{ selection_kind_label }}</p>
        <dl class="iw-stack iw-stack--xs text-xs">
          <div class="iw-row iw-row--between">
            <dt class="text-iw-text-muted">{{ t("common.inspector.selection.id_label") }}</dt>
            <dd class="iw-mono iw-num truncate">{{ selection_id }}</dd>
          </div>
        </dl>
      </template>
      <template v-else>
        <div class="iw-state-surface">
          <p class="iw-state-title">{{ t("common.inspector.empty_title") }}</p>
          <p class="iw-state-desc">{{ t("common.inspector.empty_description") }}</p>
        </div>
      </template>
    </div>
  </aside>
</template>
