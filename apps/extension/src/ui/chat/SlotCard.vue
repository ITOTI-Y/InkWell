<script setup lang="ts">
import type { IllustrationSlot, Uuid } from "@tavern-canvas/contracts";
import {
  AlertCircle,
  Brush,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Layers,
  Maximize2,
  Pencil,
  RefreshCw,
  Trash2,
  Wand2,
  ZoomIn,
} from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, watch, type Component } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../components/AppIcon.vue";
import styles from "./chat.module.css";
import type { QuickEditKind } from "./quick_edit_request.js";
import { error_label } from "../error_label.js";
import type { ImageUrlLoader } from "./use_image_urls.js";

const props = defineProps<{
  readonly entry: IllustrationSlot;
  /** A request id is in flight in this session; ids left over from a reload are not. */
  readonly pending: boolean;
  readonly loadImage: ImageUrlLoader;
  /** The active provider profile supports quick edits of an existing image. */
  readonly canEdit: boolean;
}>();

const emit = defineEmits<{
  generate: [];
  edit: [];
  delete: [];
  select: [image_id: Uuid];
  preview: [image_id: Uuid];
  "quick-edit": [kind: QuickEditKind, image_id: Uuid];
}>();

const { t } = useI18n();
const image_url = ref<string | null>(null);
const load_failed = ref(false);

const active_index = computed(() =>
  props.entry.active_image_id === null
    ? -1
    : props.entry.image_ids.indexOf(props.entry.active_image_id),
);
const interrupted = computed(() => !props.pending && props.entry.pending_request_ids.length > 0);
const has_error = computed(
  () => !props.pending && (load_failed.value || props.entry.last_error !== null),
);
const error_message = computed(() => {
  if (load_failed.value) {
    return t("chat.slot.image_missing");
  }
  if (props.entry.last_error !== null) {
    return t("chat.slot.failed", { reason: error_label(t, props.entry.last_error) });
  }
  return null;
});

/** `broken_url` is an address that did not display; getting the same one again means the file is bad. */
async function show_image(image_id: Uuid, broken_url: string | null): Promise<void> {
  const url = await props.loadImage(image_id).catch(() => null);
  if (props.entry.active_image_id === image_id) {
    load_failed.value = url === null || url === broken_url;
    image_url.value = load_failed.value ? null : url;
  }
}

watch(
  () => props.entry.active_image_id,
  (image_id) => {
    image_url.value = null;
    load_failed.value = false;
    if (image_id !== null) {
      void show_image(image_id, null);
    }
  },
  { immediate: true },
);

/** With many pictures in a chat, an address can be released before the picture is drawn. */
function on_image_error(): void {
  if (props.entry.active_image_id !== null) {
    void show_image(props.entry.active_image_id, image_url.value);
  }
}

const QUICK_EDITS: readonly {
  readonly kind: QuickEditKind;
  readonly icon: Component;
  readonly label: () => string;
}[] = [
  { kind: "inpaint", icon: Brush, label: () => t("chat.quick_edit.inpaint") },
  { kind: "img2img", icon: Layers, label: () => t("chat.quick_edit.img2img") },
  { kind: "upscale", icon: ZoomIn, label: () => t("chat.quick_edit.upscale") },
  { kind: "augment", icon: Wand2, label: () => t("chat.quick_edit.director") },
];

const menu_open = ref(false);
const menu_root = ref<HTMLElement | null>(null);

function close_menu_outside(event: PointerEvent): void {
  if (event.target instanceof Node && !menu_root.value?.contains(event.target)) {
    menu_open.value = false;
  }
}

watch(menu_open, (open) => {
  if (open) {
    document.addEventListener("pointerdown", close_menu_outside);
  } else {
    document.removeEventListener("pointerdown", close_menu_outside);
  }
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", close_menu_outside);
});

function quick_edit(kind: QuickEditKind): void {
  menu_open.value = false;
  if (props.entry.active_image_id !== null) {
    emit("quick-edit", kind, props.entry.active_image_id);
  }
}

function step(offset: number): void {
  const image_id = props.entry.image_ids[active_index.value + offset];
  if (image_id !== undefined) {
    emit("select", image_id);
  }
}
</script>

<template>
  <figure :class="styles.slot" data-tc-slot-card>
    <div :class="styles.frame">
      <template v-if="image_url !== null && entry.active_image_id !== null">
        <img
          :class="styles.image"
          :src="image_url"
          :alt="entry.scene"
          @error="on_image_error"
          @click="emit('preview', entry.active_image_id)"
        />
        <span :class="styles.zoom_hint" aria-hidden="true">{{ t("common.actions.enlarge") }}</span>
      </template>

      <div
        v-else-if="pending"
        :class="styles.state_stage"
        role="status"
        aria-live="polite"
        data-testid="slot-generating"
      >
        <span :class="styles.orbital" aria-hidden="true" />
        <span :class="styles.state_title">{{ t("chat.slot.generating") }}</span>
      </div>

      <div
        v-else-if="has_error"
        :class="[styles.state_stage, styles.state_stage_error]"
        role="alert"
        data-testid="slot-error"
      >
        <span :class="styles.error_icon" aria-hidden="true">
          <AppIcon :icon="AlertCircle" :size="18" />
        </span>
        <span :class="[styles.state_title, styles.error_text]">{{ error_message }}</span>
        <div :class="styles.state_actions">
          <button
            type="button"
            :class="[styles.button, styles.button_primary]"
            data-testid="slot-retry"
            @click="emit('generate')"
          >
            <AppIcon :icon="RefreshCw" :size="14" />
            <span>{{ t("chat.slot.regenerate") }}</span>
          </button>
          <button
            type="button"
            :class="[styles.button, styles.button_subtle]"
            data-testid="slot-error-edit"
            @click="emit('edit')"
          >
            <AppIcon :icon="Pencil" :size="14" />
            <span>{{ t("chat.slot.edit") }}</span>
          </button>
        </div>
      </div>

      <div v-else-if="interrupted" :class="styles.state_stage" role="status">
        <span :class="styles.error_icon" aria-hidden="true">
          <AppIcon :icon="AlertCircle" :size="18" />
        </span>
        <span :class="styles.state_title">{{ t("chat.slot.interrupted") }}</span>
        <div :class="styles.state_actions">
          <button
            type="button"
            :class="[styles.button, styles.button_primary]"
            @click="emit('generate')"
          >
            <AppIcon :icon="RefreshCw" :size="14" />
            <span>{{ t("chat.slot.generate") }}</span>
          </button>
        </div>
      </div>

      <div v-else :class="styles.state_stage">
        <div :class="styles.state_actions">
          <button
            type="button"
            :class="[styles.button, styles.button_primary]"
            @click="emit('generate')"
          >
            <AppIcon :icon="RefreshCw" :size="14" />
            <span>{{ t("chat.slot.generate") }}</span>
          </button>
          <button
            type="button"
            :class="[styles.button, styles.button_subtle]"
            @click="emit('edit')"
          >
            <AppIcon :icon="Pencil" :size="14" />
            <span>{{ t("chat.slot.edit") }}</span>
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="image_url !== null && !pending && entry.last_error !== null"
      :class="styles.error_banner"
      role="alert"
    >
      <span>{{ t("chat.slot.failed", { reason: error_label(t, entry.last_error) }) }}</span>
      <button
        type="button"
        :class="[styles.button, styles.button_subtle]"
        @click="emit('generate')"
      >
        <AppIcon :icon="RefreshCw" :size="13" />
        <span>{{ t("chat.slot.regenerate") }}</span>
      </button>
    </div>

    <figcaption :class="styles.toolbar">
      <span v-if="entry.image_ids.length > 1" :class="styles.pager">
        <button
          type="button"
          :class="[styles.button, styles.icon_button]"
          :disabled="active_index <= 0"
          :aria-label="t('chat.slot.previous')"
          @click="step(-1)"
        >
          <AppIcon :icon="ChevronLeft" :size="15" />
        </button>
        <span :class="styles.counter">{{ active_index + 1 }} / {{ entry.image_ids.length }}</span>
        <button
          type="button"
          :class="[styles.button, styles.icon_button]"
          :disabled="active_index >= entry.image_ids.length - 1"
          :aria-label="t('chat.slot.next')"
          @click="step(1)"
        >
          <AppIcon :icon="ChevronRight" :size="15" />
        </button>
      </span>

      <span :class="styles.scene" :title="entry.scene">{{ entry.scene }}</span>

      <span v-if="pending && image_url !== null" :class="styles.status_badge" role="status">
        <span :class="styles.status_dot" aria-hidden="true" />
        <span>{{ t("chat.slot.generating") }}</span>
      </span>

      <span :class="styles.actions">
        <button type="button" :class="styles.button" :disabled="pending" @click="emit('generate')">
          <AppIcon :icon="RefreshCw" :size="14" />
          <span :class="styles.button_label">{{
            entry.image_ids.length === 0 ? t("chat.slot.generate") : t("chat.slot.regenerate")
          }}</span>
        </button>
        <button type="button" :class="styles.button" @click="emit('edit')">
          <AppIcon :icon="Pencil" :size="14" />
          <span :class="styles.button_label">{{ t("chat.slot.edit") }}</span>
        </button>
        <button
          v-if="entry.active_image_id !== null && !load_failed"
          type="button"
          :class="[styles.button, styles.icon_button]"
          :aria-label="t('common.actions.enlarge')"
          :title="t('common.actions.enlarge')"
          @click="emit('preview', entry.active_image_id)"
        >
          <AppIcon :icon="Maximize2" :size="14" />
        </button>
        <span
          v-if="canEdit && entry.active_image_id !== null && !load_failed"
          ref="menu_root"
          :class="styles.more"
        >
          <button
            type="button"
            :class="[styles.button, styles.icon_button]"
            :aria-label="t('chat.slot.more')"
            aria-haspopup="menu"
            :aria-expanded="menu_open"
            @click="menu_open = !menu_open"
            @keydown.esc="menu_open = false"
          >
            <AppIcon :icon="Ellipsis" :size="15" />
          </button>
          <span v-if="menu_open" role="menu" :class="styles.menu" @keydown.esc="menu_open = false">
            <button
              v-for="kind in QUICK_EDITS"
              :key="kind.kind"
              type="button"
              role="menuitem"
              :class="styles.menu_item"
              :disabled="pending"
              @click="quick_edit(kind.kind)"
            >
              <AppIcon :icon="kind.icon" :size="14" />
              <span>{{ kind.label() }}</span>
            </button>
          </span>
        </span>
        <button
          type="button"
          :class="[styles.button, styles.icon_button, styles.button_danger]"
          :aria-label="t('chat.slot.delete')"
          :title="t('chat.slot.delete')"
          data-testid="slot-delete"
          @click="emit('delete')"
        >
          <AppIcon :icon="Trash2" :size="14" />
        </button>
      </span>
    </figcaption>
  </figure>
</template>
