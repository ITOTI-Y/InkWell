<script setup lang="ts">
import {
  DialogBackdrop,
  DialogCloseTrigger,
  DialogContent,
  DialogDescription,
  DialogPositioner,
  DialogRoot,
  DialogTitle,
} from "@ark-ui/vue/dialog";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ImageOff,
  PanelRight,
  Pin,
  PinOff,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../../components/AppIcon.vue";
import { PORTAL_TARGET_KEY } from "../../contracts/portal_keys.js";
import type { GalleryRecordSummary } from "../../contracts/ui_capabilities.js";
import ImageMetadataInspector from "./ImageMetadataInspector.vue";
import { use_gallery_object_url } from "./use_gallery_object_url.js";

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.25;

const props = withDefaults(
  defineProps<{
    readonly open: boolean;
    readonly record: GalleryRecordSummary | null;
    readonly currentIndex?: number;
    readonly totalCount?: number;
    readonly hasPrevious: boolean;
    readonly hasNext: boolean;
    readonly readBytes: (id: string) => Promise<Uint8Array>;
  }>(),
  {
    currentIndex: 0,
    totalCount: 0,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
  previous: [];
  next: [];
  "toggle-pin": [];
  download: [];
  "quick-edit": [record_id: string];
}>();

const { t } = useI18n();
const portal_target = inject(PORTAL_TARGET_KEY, undefined);

const record_id = computed(() => props.record?.id ?? "");
const media_type = computed(() => props.record?.media_type ?? "image/png");
const active = computed(() => props.open && props.record !== null);
const { url, status } = use_gallery_object_url(record_id, media_type, active, props.readBytes);

const zoom = ref(MIN_ZOOM);
const pan_x = ref(0);
const pan_y = ref(0);
const dragging = ref(false);
const show_inspector = ref(true);

let drag_start_x = 0;
let drag_start_y = 0;
let origin_x = 0;
let origin_y = 0;

function reset_zoom(): void {
  zoom.value = MIN_ZOOM;
  pan_x.value = 0;
  pan_y.value = 0;
  dragging.value = false;
}

function set_zoom(next: number): void {
  const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(next * 100) / 100));
  zoom.value = clamped;
  if (clamped <= MIN_ZOOM) {
    pan_x.value = 0;
    pan_y.value = 0;
  }
}

watch(
  () => [props.open, props.record?.id] as const,
  () => {
    reset_zoom();
  },
);

function on_wheel(event: WheelEvent): void {
  if (!props.open) {
    return;
  }
  event.preventDefault();
  set_zoom(zoom.value + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP));
}

function on_pointer_down(event: PointerEvent): void {
  if (zoom.value <= MIN_ZOOM || event.button !== 0) {
    return;
  }
  dragging.value = true;
  drag_start_x = event.clientX;
  drag_start_y = event.clientY;
  origin_x = pan_x.value;
  origin_y = pan_y.value;
  const el = event.currentTarget as HTMLElement | null;
  if (el !== null && typeof el.setPointerCapture === "function") {
    el.setPointerCapture(event.pointerId);
  }
}

function on_pointer_move(event: PointerEvent): void {
  if (!dragging.value) {
    return;
  }
  pan_x.value = origin_x + (event.clientX - drag_start_x);
  pan_y.value = origin_y + (event.clientY - drag_start_y);
}

function on_pointer_up(): void {
  dragging.value = false;
}

function on_keydown(event: KeyboardEvent): void {
  if (!props.open) {
    return;
  }
  const target = event.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
  ) {
    return;
  }
  if (event.key === "ArrowLeft" && props.hasPrevious) {
    event.preventDefault();
    emit("previous");
  } else if (event.key === "ArrowRight" && props.hasNext) {
    event.preventDefault();
    emit("next");
  } else if (event.key === "+" || event.key === "=") {
    event.preventDefault();
    set_zoom(zoom.value + ZOOM_STEP);
  } else if (event.key === "-") {
    event.preventDefault();
    set_zoom(zoom.value - ZOOM_STEP);
  } else if (event.key === "0") {
    event.preventDefault();
    reset_zoom();
  }
}

onMounted(() => {
  window.addEventListener("keydown", on_keydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", on_keydown);
});

const zoom_percent = computed(() => `${String(Math.round(zoom.value * 100))}%`);
const canvas_style = computed(() => ({
  transform: `translate3d(${String(pan_x.value)}px, ${String(pan_y.value)}px, 0) scale(${String(zoom.value)})`,
}));

const counter_label = computed(() => {
  if (props.totalCount <= 0) {
    return "";
  }
  return `${String(props.currentIndex + 1)} / ${String(props.totalCount)}`;
});

const title_label = computed(() => {
  const note = props.record?.note.trim();
  if (note) {
    return note.split(/\r?\n/u)[0] ?? note;
  }
  return props.record?.id.slice(0, 8) ?? t("gallery.open_preview_action");
});

function handle_open_change(value: boolean): void {
  emit("update:open", value);
}
</script>

<template>
  <DialogRoot :open="open" lazy-mount unmount-on-exit @update:open="handle_open_change">
    <Teleport :to="portal_target" :disabled="!portal_target">
      <DialogBackdrop class="iw-dialog-backdrop !bg-[rgba(8,9,14,0.88)] !backdrop-blur-xl" />
      <DialogPositioner class="iw-dialog-positioner !p-0">
        <DialogContent
          class="pointer-events-auto flex flex-col w-full h-[100dvh] bg-[rgba(10,11,16,0.94)] text-[#f5f3ee] outline-none overflow-hidden"
          data-testid="gallery-preview-dialog"
        >
          <DialogTitle class="iw-sr-only">{{ title_label }}</DialogTitle>
          <DialogDescription class="iw-sr-only">
            {{ t("gallery.metadata_inspector.title") }}
          </DialogDescription>

          <template v-if="record">
            <header
              class="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 shrink-0"
            >
              <div class="flex items-center gap-2.5 min-w-0">
                <strong class="text-sm font-semibold truncate">{{ title_label }}</strong>
                <span
                  v-if="counter_label !== ''"
                  class="iw-badge iw-mono !bg-white/12 !text-[#f4f2ec]"
                >
                  {{ counter_label }}
                </span>
              </div>

              <div class="flex items-center gap-1.5 flex-wrap justify-end shrink-0">
                <button
                  type="button"
                  class="inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors"
                  :aria-label="t('gallery.preview.zoom_out')"
                  :disabled="zoom <= MIN_ZOOM"
                  @click="set_zoom(zoom - ZOOM_STEP)"
                >
                  <AppIcon :icon="ZoomOut" :size="15" />
                </button>
                <button
                  type="button"
                  class="inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 iw-mono text-xs font-medium transition-colors"
                  :aria-label="t('gallery.preview.zoom_reset')"
                  @click="reset_zoom"
                >
                  {{ zoom_percent }}
                </button>
                <button
                  type="button"
                  class="inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors"
                  :aria-label="t('gallery.preview.zoom_in')"
                  :disabled="zoom >= MAX_ZOOM"
                  @click="set_zoom(zoom + ZOOM_STEP)"
                >
                  <AppIcon :icon="ZoomIn" :size="15" />
                </button>

                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors"
                  :class="
                    record.pinned
                      ? 'bg-[var(--iw-accent)] text-[var(--iw-on-accent)] border-transparent'
                      : 'border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16'
                  "
                  :aria-label="record.pinned ? t('gallery.unpin_action') : t('gallery.pin_action')"
                  :aria-pressed="record.pinned"
                  @click="emit('toggle-pin')"
                >
                  <AppIcon :icon="record.pinned ? PinOff : Pin" :size="15" />
                  <span class="hidden sm:inline">
                    {{ record.pinned ? t("gallery.unpin_action") : t("gallery.pin_action") }}
                  </span>
                </button>

                <button
                  type="button"
                  class="hidden sm:inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 text-xs font-medium transition-colors"
                  :aria-label="t('gallery.download_action')"
                  @click="emit('download')"
                >
                  <AppIcon :icon="Download" :size="15" />
                  <span>{{ t("gallery.download_action") }}</span>
                </button>

                <button
                  type="button"
                  class="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors"
                  :class="
                    show_inspector
                      ? 'bg-white/20 border-white/30 text-white'
                      : 'border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16'
                  "
                  :aria-pressed="show_inspector"
                  :aria-label="t('gallery.preview.toggle_inspector')"
                  @click="show_inspector = !show_inspector"
                >
                  <AppIcon :icon="PanelRight" :size="15" />
                  <span class="hidden sm:inline">{{ t("gallery.preview.toggle_inspector") }}</span>
                </button>

                <DialogCloseTrigger
                  class="inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors"
                  :aria-label="t('common.actions.close')"
                >
                  <AppIcon :icon="X" :size="16" />
                </DialogCloseTrigger>
              </div>
            </header>

            <div class="flex flex-1 min-h-0 overflow-hidden">
              <div
                class="relative flex-1 min-w-0 flex items-center justify-center overflow-hidden p-4 select-none"
                @wheel="on_wheel"
              >
                <button
                  v-if="hasPrevious"
                  type="button"
                  class="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-grid place-items-center w-11 h-11 rounded-full border border-white/20 bg-[rgba(18,18,24,0.72)] text-[#f6f4ee] backdrop-blur-md hover:bg-[rgba(34,34,46,0.92)] transition-colors"
                  :aria-label="t('common.actions.back')"
                  @click="emit('previous')"
                >
                  <AppIcon :icon="ChevronLeft" :size="20" />
                </button>

                <div
                  class="max-w-full max-h-full flex items-center justify-center"
                  :class="[
                    zoom > MIN_ZOOM
                      ? dragging
                        ? 'cursor-grabbing'
                        : 'cursor-grab'
                      : 'cursor-zoom-in',
                    !dragging && 'transition-transform duration-150',
                  ]"
                  :style="canvas_style"
                  @pointerdown="on_pointer_down"
                  @pointermove="on_pointer_move"
                  @pointerup="on_pointer_up"
                  @pointercancel="on_pointer_up"
                  @dblclick="zoom > MIN_ZOOM ? reset_zoom() : set_zoom(2)"
                >
                  <img
                    v-if="status === 'ready' && url"
                    :src="url"
                    alt=""
                    draggable="false"
                    class="max-w-[min(86vw,1080px)] max-h-[82dvh] object-contain rounded-[var(--iw-r-art)] shadow-2xl"
                    decoding="async"
                  />
                  <div
                    v-else-if="status === 'error'"
                    class="flex flex-col items-center justify-center gap-2 p-8 rounded-[var(--iw-r-card)] bg-white/5 text-white/75 text-sm"
                  >
                    <AppIcon :icon="ImageOff" :size="24" />
                    <span>{{ t("gallery.thumbnail_failed") }}</span>
                  </div>
                  <div
                    v-else
                    class="iw-skeleton-block w-64 h-64 rounded-[var(--iw-r-art)] animate-pulse"
                    data-testid="preview-skeleton"
                    aria-hidden="true"
                  />
                </div>

                <button
                  v-if="hasNext"
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-grid place-items-center w-11 h-11 rounded-full border border-white/20 bg-[rgba(18,18,24,0.72)] text-[#f6f4ee] backdrop-blur-md hover:bg-[rgba(34,34,46,0.92)] transition-colors"
                  :aria-label="t('common.actions.next')"
                  @click="emit('next')"
                >
                  <AppIcon :icon="ChevronRight" :size="20" />
                </button>
              </div>

              <aside
                v-if="show_inspector"
                class="hidden md:flex flex-col w-[360px] shrink-0 border-l border-[var(--iw-hairline)] bg-[var(--iw-surface)] text-[var(--iw-text)] overflow-y-auto p-4"
              >
                <ImageMetadataInspector
                  :record="record"
                  :read-bytes="readBytes"
                  :show-preview="false"
                  @close="handle_open_change(false)"
                  @quick-edit="(id) => emit('quick-edit', id)"
                />
              </aside>
            </div>
          </template>
        </DialogContent>
      </DialogPositioner>
    </Teleport>
  </DialogRoot>
</template>
