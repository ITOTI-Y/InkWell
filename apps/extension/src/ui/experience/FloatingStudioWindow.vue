<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import {
  clamp_floating_window_position,
  default_floating_window_position,
  FLOATING_WINDOW_MARGIN_PX,
  type FloatingWindowPosition,
  type FloatingWindowSize,
  type FloatingWindowViewport,
} from "../../modules/experience/floating_window.js";
import { DESKTOP_BREAKPOINT_PX } from "../shell/use_shell_viewport.js";
import {
  MAX_WINDOW_HEIGHT,
  MAX_WINDOW_WIDTH,
  MIN_WINDOW_HEIGHT,
  MIN_WINDOW_WIDTH,
  useShellStore,
} from "../stores/index.js";

const props = defineProps<{
  readonly label: string;
}>();

const { t } = useI18n();
const shell = useShellStore();

const window_element = ref<HTMLElement | null>(null);
const position = ref<FloatingWindowPosition>({ x: 20, y: 24 });
const positioned = ref(false);
const dragging = ref(false);
const resizing = ref(false);

const maximized = computed(() => shell.window_bounds.maximized);

function is_desktop(): boolean {
  return typeof window !== "undefined" && window.innerWidth >= DESKTOP_BREAKPOINT_PX;
}

function read_viewport(): FloatingWindowViewport {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
}

function effective_window_size(viewport: FloatingWindowViewport): FloatingWindowSize {
  const max_width = Math.max(MIN_WINDOW_WIDTH, viewport.width - FLOATING_WINDOW_MARGIN_PX * 2);
  const max_height = Math.max(MIN_WINDOW_HEIGHT, viewport.height - FLOATING_WINDOW_MARGIN_PX * 2);
  return {
    width: Math.min(Math.max(shell.window_bounds.width, MIN_WINDOW_WIDTH), max_width),
    height: Math.min(Math.max(shell.window_bounds.height, MIN_WINDOW_HEIGHT), max_height),
  };
}

function read_window_size(element: HTMLElement): FloatingWindowSize {
  const bounds = element.getBoundingClientRect();
  if (bounds.width > 0 && bounds.height > 0) {
    return { width: bounds.width, height: bounds.height };
  }
  return effective_window_size(read_viewport());
}

const window_style = computed<Record<string, string>>(() => {
  if (maximized.value || !is_desktop()) {
    return {};
  }
  const viewport = read_viewport();
  const size = effective_window_size(viewport);
  return {
    "--iw-window-x": `${String(position.value.x)}px`,
    "--iw-window-y": `${String(position.value.y)}px`,
    "--iw-window-w": `${String(size.width)}px`,
    "--iw-window-h": `${String(size.height)}px`,
  };
});

function reflow(): void {
  const element = window_element.value;
  if (element === null || !is_desktop() || maximized.value) {
    positioned.value = true;
    return;
  }
  const viewport = read_viewport();
  const size = read_window_size(element);
  position.value = positioned.value
    ? clamp_floating_window_position(position.value, viewport, size)
    : default_floating_window_position(viewport, size);
  positioned.value = true;
}

watch(maximized, (is_max) => {
  if (!is_max) {
    void nextTick(reflow);
  }
});

function on_pointerdown(event: PointerEvent): void {
  const candidate = window_element.value;
  const target = event.target;
  if (
    candidate === null ||
    !(target instanceof Element) ||
    !event.isPrimary ||
    event.button !== 0 ||
    !is_desktop() ||
    maximized.value ||
    target.closest("[data-window-drag-handle]") === null ||
    target.closest("button, a, input, select, textarea, [role='button']") !== null
  ) {
    return;
  }
  const element: HTMLElement = candidate;

  event.preventDefault();
  element.setPointerCapture(event.pointerId);
  dragging.value = true;
  const start_client = { x: event.clientX, y: event.clientY };
  const start_position = position.value;

  function on_pointermove(move_event: PointerEvent): void {
    position.value = clamp_floating_window_position(
      {
        x: start_position.x + move_event.clientX - start_client.x,
        y: start_position.y + move_event.clientY - start_client.y,
      },
      read_viewport(),
      read_window_size(element),
    );
  }

  function finish_drag(): void {
    element.removeEventListener("pointermove", on_pointermove);
    element.removeEventListener("pointerup", finish_drag);
    element.removeEventListener("pointercancel", finish_drag);
    if (element.hasPointerCapture(event.pointerId)) {
      element.releasePointerCapture(event.pointerId);
    }
    dragging.value = false;
  }

  element.addEventListener("pointermove", on_pointermove);
  element.addEventListener("pointerup", finish_drag);
  element.addEventListener("pointercancel", finish_drag);
}

function on_dblclick(event: MouseEvent): void {
  const target = event.target;
  if (
    !(target instanceof Element) ||
    !is_desktop() ||
    target.closest("[data-window-drag-handle]") === null ||
    target.closest("button, a, input, select, textarea, [role='button']") !== null
  ) {
    return;
  }
  shell.toggle_maximized();
}

function on_resize_pointerdown(event: PointerEvent): void {
  const handle = event.currentTarget;
  const element = window_element.value;
  if (
    !(handle instanceof HTMLElement) ||
    element === null ||
    !event.isPrimary ||
    event.button !== 0 ||
    !is_desktop() ||
    maximized.value
  ) {
    return;
  }
  const handle_el: HTMLElement = handle;

  event.preventDefault();
  event.stopPropagation();
  handle_el.setPointerCapture(event.pointerId);
  resizing.value = true;

  const start_client = { x: event.clientX, y: event.clientY };
  const start_size = read_window_size(element);
  let latest_width = start_size.width;
  let latest_height = start_size.height;

  function on_pointermove(move_event: PointerEvent): void {
    const viewport = read_viewport();
    const max_w = Math.min(
      MAX_WINDOW_WIDTH,
      Math.max(MIN_WINDOW_WIDTH, viewport.width - FLOATING_WINDOW_MARGIN_PX * 2),
    );
    const max_h = Math.min(
      MAX_WINDOW_HEIGHT,
      Math.max(MIN_WINDOW_HEIGHT, viewport.height - FLOATING_WINDOW_MARGIN_PX * 2),
    );
    latest_width = Math.min(
      max_w,
      Math.max(
        MIN_WINDOW_WIDTH,
        Math.round(start_size.width + (move_event.clientX - start_client.x)),
      ),
    );
    latest_height = Math.min(
      max_h,
      Math.max(
        MIN_WINDOW_HEIGHT,
        Math.round(start_size.height + (move_event.clientY - start_client.y)),
      ),
    );
    position.value = clamp_floating_window_position(position.value, viewport, {
      width: latest_width,
      height: latest_height,
    });
    shell.set_window_bounds(
      { width: latest_width, height: latest_height, maximized: false },
      false,
    );
  }

  function finish_resize(): void {
    handle_el.removeEventListener("pointermove", on_pointermove);
    handle_el.removeEventListener("pointerup", finish_resize);
    handle_el.removeEventListener("pointercancel", finish_resize);
    if (handle_el.hasPointerCapture(event.pointerId)) {
      handle_el.releasePointerCapture(event.pointerId);
    }
    resizing.value = false;
    shell.set_window_bounds({ width: latest_width, height: latest_height, maximized: false }, true);
  }

  handle_el.addEventListener("pointermove", on_pointermove);
  handle_el.addEventListener("pointerup", finish_resize);
  handle_el.addEventListener("pointercancel", finish_resize);
}

function on_window_resize(): void {
  reflow();
}

onMounted(() => {
  window.addEventListener("resize", on_window_resize);
  void nextTick(reflow);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", on_window_resize);
});
</script>

<template>
  <section
    ref="window_element"
    class="iw-floating-window"
    :class="maximized && 'iw-floating-window--maximized'"
    :style="window_style"
    :aria-label="props.label"
    :data-positioned="positioned"
    :data-dragging="dragging || resizing"
    :data-maximized="maximized"
    data-window-role="studio"
    role="dialog"
    @pointerdown="on_pointerdown"
    @dblclick="on_dblclick"
  >
    <slot />
    <div
      v-if="!maximized"
      class="iw-floating-window-resize"
      data-testid="window-resize-handle"
      role="separator"
      aria-orientation="horizontal"
      :aria-label="t('nav.window_resize')"
      @pointerdown="on_resize_pointerdown"
    />
  </section>
</template>
