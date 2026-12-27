<script setup lang="ts">
import {
  Brush,
  Eraser,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  ZoomIn,
  ZoomOut,
} from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

import {
  InpaintMaskSession,
  validate_mask_dimensions,
  type MaskPoint,
} from "../../modules/media/inpaint_session.js";
import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import AppButton from "../components/AppButton.vue";
import AppDialog from "../components/AppDialog.vue";
import AppSlider from "../components/AppSlider.vue";
import AppSwitch from "../components/AppSwitch.vue";
import IconButton from "../components/IconButton.vue";
import { PromptCodeEditor } from "../components/editors/index.js";

const props = withDefaults(
  defineProps<{
    readonly open: boolean;
    readonly title: string;
    readonly closeLabel: string;
    readonly bitmap: ImageBitmap;
    readonly maskWidth?: number | undefined;
    readonly maskHeight?: number | undefined;
    readonly undoLabel: string;
    readonly redoLabel: string;
    readonly brushLabel?: string;
    readonly eraseLabel: string;
    readonly clearLabel: string;
    readonly zoomInLabel: string;
    readonly zoomOutLabel: string;
    readonly uploadLabel: string;
    readonly generateLabel: string;
    readonly cancelLabel?: string;
    readonly brushSizeLabel: string;
    readonly positivePromptLabel: string;
    readonly negativePromptLabel: string;
    readonly denoiseLabel: string;
    readonly dimensionErrorLabel: string;
    readonly featherLabel?: string;
    readonly featherHint?: string;
    readonly canvasTitle?: string;
    readonly paramsTitle?: string;
    readonly sourceLabel?: string;
    readonly chipsLabel?: string;
    readonly translator?: PromptTranslator | null;
    readonly pending?: boolean;
    readonly initialPositivePrompt?: string;
    readonly initialNegativePrompt?: string;
    readonly initialFeather?: boolean;
    readonly showUpload?: boolean;
  }>(),
  {
    maskWidth: undefined,
    maskHeight: undefined,
    brushLabel: "Brush",
    cancelLabel: "Cancel",
    featherLabel: "Redraw in 8 × 8 px blocks",
    featherHint:
      "Painting any part of a block redraws the whole block, so the redrawn area is slightly larger than what you paint.",
    canvasTitle: "Paint the area to redraw",
    paramsTitle: "Redraw settings",
    sourceLabel: "Text",
    chipsLabel: "Tags",
    translator: null,
    pending: false,
    initialPositivePrompt: "",
    initialNegativePrompt: "",
    initialFeather: true,
    showUpload: true,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
  submit: [
    payload: {
      readonly mask: Uint8ClampedArray;
      readonly brushSize: number;
      readonly positivePrompt: string;
      readonly negativePrompt: string;
      readonly denoiseStrength: number;
      readonly maskFeathering: boolean;
    },
  ];
  "upload-reference": [];
}>();

const MASK_SOLID_COLOR = "#eb4854";
const MASK_SOLID_RGB = [235, 72, 84] as const;
const MASK_OVERLAY_ALPHA = 0.56;
const DEFAULT_BRUSH_SIZE = 32;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

function handle_open_change(value: boolean): void {
  emit("update:open", value);
}

const bitmap_canvas = ref<HTMLCanvasElement | null>(null);
const mask_canvas = ref<HTMLCanvasElement | null>(null);
const brush_size = ref(DEFAULT_BRUSH_SIZE);
const erase_mode = ref(false);
const mask_feathering = ref(props.initialFeather);
const zoom = ref(MIN_ZOOM);
const positive_prompt = ref(props.initialPositivePrompt);
const negative_prompt = ref(props.initialNegativePrompt);
const denoise_strength = ref(0.75);
const can_undo = ref(false);
const can_redo = ref(false);

const dimension_error = computed<string | null>(() => {
  const target_width = props.maskWidth ?? props.bitmap.width;
  const target_height = props.maskHeight ?? props.bitmap.height;
  try {
    validate_mask_dimensions(props.bitmap.width, props.bitmap.height, target_width, target_height);
    return null;
  } catch {
    return props.dimensionErrorLabel;
  }
});

const aspect_ratio = computed(() => props.bitmap.width / props.bitmap.height);
const frame_style = computed(() => ({
  "--tc-inpaint-aspect": String(aspect_ratio.value),
  aspectRatio: String(aspect_ratio.value),
}));

const zoom_percent = computed(() => `${String(Math.round(zoom.value * 100))}%`);

let session: InpaintMaskSession | null = null;
let mask_buffer: HTMLCanvasElement | null = null;
let active_pointer_id: number | null = null;
let stroke_points: MaskPoint[] = [];

function ensure_mask_buffer(width: number, height: number): HTMLCanvasElement {
  if (mask_buffer === null) {
    mask_buffer = document.createElement("canvas");
  }
  if (mask_buffer.width !== width || mask_buffer.height !== height) {
    mask_buffer.width = width;
    mask_buffer.height = height;
  }
  return mask_buffer;
}

function sync_history_flags(): void {
  can_undo.value = session?.can_undo() ?? false;
  can_redo.value = session?.can_redo() ?? false;
}

function create_session(): void {
  session = new InpaintMaskSession(props.bitmap.width, props.bitmap.height);
  sync_history_flags();
}

function draw_bitmap(): void {
  const canvas = bitmap_canvas.value;
  if (canvas === null) {
    return;
  }
  canvas.width = props.bitmap.width;
  canvas.height = props.bitmap.height;
  const context = canvas.getContext("2d");
  context?.drawImage(props.bitmap, 0, 0);
}

/** Composites the uniform-alpha offscreen mask buffer onto the visible overlay canvas. */
function composite_mask_canvas(): void {
  const canvas = mask_canvas.value;
  if (canvas === null || session === null || mask_buffer === null) {
    return;
  }
  if (canvas.width !== session.width || canvas.height !== session.height) {
    canvas.width = session.width;
    canvas.height = session.height;
  }
  const context = canvas.getContext("2d");
  if (context === null) {
    return;
  }
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.save();
  context.globalAlpha = MASK_OVERLAY_ALPHA;
  context.drawImage(mask_buffer, 0, 0);
  context.restore();
}

/** Syncs the offscreen solid-crimson buffer from authoritative session mask bytes and repaints. */
function redraw_mask(): void {
  if (session === null) {
    return;
  }
  const buffer = ensure_mask_buffer(session.width, session.height);
  const buffer_ctx = buffer.getContext("2d");
  if (buffer_ctx !== null) {
    const mask = session.mask;
    const image_data = buffer_ctx.createImageData(session.width, session.height);
    const [r, g, b] = MASK_SOLID_RGB;
    for (let index = 0; index < mask.length; index += 1) {
      if (mask[index] === 255) {
        const offset = index * 4;
        image_data.data[offset] = r;
        image_data.data[offset + 1] = g;
        image_data.data[offset + 2] = b;
        image_data.data[offset + 3] = 255;
      }
    }
    buffer_ctx.putImageData(image_data, 0, 0);
  }
  composite_mask_canvas();
}

/** Paints a single dot or segment into the offscreen uniform-alpha buffer immediately during drag. */
function paint_live_segment(from: MaskPoint, to: MaskPoint): void {
  if (session === null) {
    return;
  }
  const buffer = ensure_mask_buffer(session.width, session.height);
  const buffer_ctx = buffer.getContext("2d");
  if (buffer_ctx === null) {
    return;
  }
  buffer_ctx.save();
  buffer_ctx.lineCap = "round";
  buffer_ctx.lineJoin = "round";
  buffer_ctx.lineWidth = brush_size.value;
  if (erase_mode.value) {
    buffer_ctx.globalCompositeOperation = "destination-out";
    buffer_ctx.strokeStyle = "rgba(0, 0, 0, 1)";
    buffer_ctx.fillStyle = "rgba(0, 0, 0, 1)";
  } else {
    buffer_ctx.globalCompositeOperation = "source-over";
    buffer_ctx.strokeStyle = MASK_SOLID_COLOR;
    buffer_ctx.fillStyle = MASK_SOLID_COLOR;
  }

  if (from.x === to.x && from.y === to.y) {
    buffer_ctx.beginPath();
    buffer_ctx.arc(to.x, to.y, brush_size.value / 2, 0, Math.PI * 2);
    buffer_ctx.fill();
  } else {
    buffer_ctx.beginPath();
    buffer_ctx.moveTo(from.x, from.y);
    buffer_ctx.lineTo(to.x, to.y);
    buffer_ctx.stroke();
  }
  buffer_ctx.restore();
  composite_mask_canvas();
}

function handle_keydown(event: KeyboardEvent): void {
  if (!props.open) {
    return;
  }
  const target = event.target as HTMLElement | null;
  if (
    target !== null &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable ||
      target.closest(".cm-editor") !== null)
  ) {
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey) {
    event.preventDefault();
    undo();
  } else if (
    ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") ||
    ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "z")
  ) {
    event.preventDefault();
    redo();
  }
}

onMounted(() => {
  create_session();
  draw_bitmap();
  redraw_mask();
  document.addEventListener("keydown", handle_keydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handle_keydown);
});

watch(
  () => props.bitmap,
  () => {
    create_session();
    draw_bitmap();
    redraw_mask();
  },
);

watch(
  () => props.initialPositivePrompt,
  (next) => {
    positive_prompt.value = next;
  },
);

watch(
  () => props.initialNegativePrompt,
  (next) => {
    negative_prompt.value = next;
  },
);

function to_mask_point(event: PointerEvent): MaskPoint | null {
  const canvas = mask_canvas.value;
  if (canvas === null || session === null) {
    return null;
  }
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return { x: 0, y: 0 };
  }
  const scale_x = session.width / rect.width;
  const scale_y = session.height / rect.height;
  return { x: (event.clientX - rect.left) * scale_x, y: (event.clientY - rect.top) * scale_y };
}

function on_pointer_down(event: PointerEvent): void {
  if (active_pointer_id !== null) {
    return;
  }
  const point = to_mask_point(event);
  if (point === null) {
    return;
  }
  active_pointer_id = event.pointerId;
  try {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  } catch {
    // Synthetic pointer events in tests may not have an active pointer id to capture.
  }
  stroke_points = [point];
  paint_live_segment(point, point);
}

function on_pointer_move(event: PointerEvent): void {
  if (active_pointer_id !== event.pointerId) {
    return;
  }
  const point = to_mask_point(event);
  if (point === null) {
    return;
  }
  const prev = stroke_points.at(-1) ?? point;
  stroke_points.push(point);
  paint_live_segment(prev, point);
}

function on_pointer_up(event: PointerEvent): void {
  if (active_pointer_id !== event.pointerId) {
    return;
  }
  active_pointer_id = null;
  finish_stroke();
}

function finish_stroke(): void {
  if (session === null || stroke_points.length === 0) {
    stroke_points = [];
    return;
  }
  session.stroke(stroke_points, brush_size.value, erase_mode.value ? "erase" : "brush");
  stroke_points = [];
  sync_history_flags();
  redraw_mask();
}

function undo(): void {
  session?.undo();
  sync_history_flags();
  redraw_mask();
}

function redo(): void {
  session?.redo();
  sync_history_flags();
  redraw_mask();
}

function clear(): void {
  session?.clear();
  sync_history_flags();
  redraw_mask();
}

function zoom_in(): void {
  zoom.value = Math.min(MAX_ZOOM, zoom.value + 0.5);
}

function zoom_out(): void {
  zoom.value = Math.max(MIN_ZOOM, zoom.value - 0.5);
}

function submit(): void {
  if (session === null || dimension_error.value !== null) {
    return;
  }
  const exported_mask = mask_feathering.value
    ? session.export_grid_aligned_mask(8)
    : session.export_binary_mask();
  emit("submit", {
    mask: exported_mask,
    brushSize: brush_size.value,
    positivePrompt: positive_prompt.value,
    negativePrompt: negative_prompt.value,
    denoiseStrength: denoise_strength.value,
    maskFeathering: mask_feathering.value,
  });
}
</script>

<template>
  <AppDialog
    :open="open"
    :title="title"
    :close-label="closeLabel"
    size="lg"
    @update:open="handle_open_change"
  >
    <div class="iw-grid-asymmetric">
      <section class="iw-card">
        <div class="iw-card-head">
          <h3 class="iw-card-title">{{ canvasTitle }}</h3>
          <span class="iw-badge iw-mono">{{ bitmap.width }}x{{ bitmap.height }}</span>
        </div>

        <div class="iw-card-body">
          <div class="iw-toolbar iw-row--between">
            <div class="iw-row gap-1">
              <IconButton
                :icon="Brush"
                :label="brushLabel"
                size="sm"
                :pressed="!erase_mode"
                @click="erase_mode = false"
              />
              <IconButton
                :icon="Eraser"
                :label="eraseLabel"
                size="sm"
                :pressed="erase_mode"
                @click="erase_mode = true"
              />
            </div>

            <div class="iw-row gap-1">
              <IconButton
                :icon="Undo2"
                :label="undoLabel"
                size="sm"
                :disabled="!can_undo"
                @click="undo"
              />
              <IconButton
                :icon="Redo2"
                :label="redoLabel"
                size="sm"
                :disabled="!can_redo"
                @click="redo"
              />
              <IconButton :icon="Trash2" :label="clearLabel" size="sm" destructive @click="clear" />
              <IconButton :icon="ZoomOut" :label="zoomOutLabel" size="sm" @click="zoom_out" />
              <span class="iw-mono iw-muted min-w-[40px] text-center text-[12px]">{{
                zoom_percent
              }}</span>
              <IconButton :icon="ZoomIn" :label="zoomInLabel" size="sm" @click="zoom_in" />
              <IconButton
                v-if="showUpload"
                :icon="Upload"
                :label="uploadLabel"
                size="sm"
                @click="emit('upload-reference')"
              />
            </div>
          </div>

          <div
            class="inpaintCanvasFrame relative w-full overflow-hidden rounded-[var(--iw-r-art)] border border-[var(--iw-border-soft)] bg-[var(--iw-sunken)] touch-none select-none"
            :style="frame_style"
            data-testid="inpaint-canvas-frame"
          >
            <canvas
              ref="bitmap_canvas"
              class="absolute inset-0 h-full w-full origin-center transition-transform"
              :style="{ transform: `scale(${zoom})` }"
              data-testid="inpaint-bitmap-canvas"
            />
            <div
              v-if="mask_feathering"
              class="pointer-events-none absolute inset-0"
              style="
                background-image:
                  linear-gradient(to right, rgba(255, 255, 255, 0.12) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(255, 255, 255, 0.12) 1px, transparent 1px);
                background-size: 16px 16px;
              "
              aria-hidden="true"
              data-testid="inpaint-latent-grid"
            />
            <canvas
              ref="mask_canvas"
              class="absolute inset-0 h-full w-full origin-center cursor-crosshair transition-transform"
              :style="{
                transform: `scale(${zoom})`,
                touchAction: 'none',
                filter: mask_feathering ? 'blur(1.5px)' : 'none',
              }"
              data-testid="inpaint-mask-canvas"
              @pointerdown="on_pointer_down"
              @pointermove="on_pointer_move"
              @pointerup="on_pointer_up"
              @pointercancel="on_pointer_up"
            />
          </div>

          <p v-if="dimension_error" class="iw-field-error m-0" role="alert">
            {{ dimension_error }}
          </p>
        </div>
      </section>

      <section class="iw-card">
        <div class="iw-card-head">
          <h3 class="iw-card-title">{{ paramsTitle }}</h3>
        </div>

        <div class="iw-card-body">
          <div class="iw-grid-2">
            <AppSlider
              v-model="brush_size"
              :min="8"
              :max="96"
              :step="1"
              unit=" px"
              :label="brushSizeLabel"
              :aria-label="brushSizeLabel"
            />
            <AppSlider
              v-model="denoise_strength"
              :min="0.1"
              :max="1"
              :step="0.01"
              :decimals="2"
              :label="denoiseLabel"
              :aria-label="denoiseLabel"
            />
          </div>

          <AppSwitch
            v-model="mask_feathering"
            :label="featherLabel"
            :description="featherHint"
            data-testid="inpaint-feather-switch"
          />

          <PromptCodeEditor
            v-model="positive_prompt"
            :label="positivePromptLabel"
            :aria-label="positivePromptLabel"
            :source-label="sourceLabel"
            :chips-label="chipsLabel"
            :translator="translator"
            mode="danbooru"
            :compact="true"
            :allow-chips="true"
            :show-translate="translator !== null"
            :show-reading="translator !== null"
          />

          <PromptCodeEditor
            v-model="negative_prompt"
            :label="negativePromptLabel"
            :aria-label="negativePromptLabel"
            :source-label="sourceLabel"
            :chips-label="chipsLabel"
            :translator="translator"
            mode="danbooru"
            :compact="true"
            :allow-chips="true"
            :show-translate="translator !== null"
            :show-reading="translator !== null"
          />
        </div>
      </section>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2.5">
        <AppButton variant="ghost" :label="cancelLabel" @click="handle_open_change(false)" />
        <AppButton
          :label="generateLabel"
          :icon="Sparkles"
          variant="primary"
          :pending="pending"
          :disabled="dimension_error !== null"
          @click="submit"
        />
      </div>
    </template>
  </AppDialog>
</template>
