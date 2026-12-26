<script setup lang="ts">
import { X } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../components/AppIcon.vue";
import type { GalleryRecordSummary } from "../contracts/ui_capabilities.js";
import type { InspectorSelection } from "../contracts/view_models.js";
import { useGalleryStore } from "../stores/index.js";
import { use_portal_target } from "./use_portal_target.js";

const ImageMetadataInspector = defineAsyncComponent(
  () => import("../views/gallery/ImageMetadataInspector.vue"),
);

const props = defineProps<{
  open: boolean;
  selection?: InspectorSelection | null;
}>();

const emit = defineEmits<{
  "update:open": [open: boolean];
}>();

const { t } = useI18n();
const portal_target = use_portal_target();
const active_pinia = getActivePinia();
const gallery_store = active_pinia !== undefined ? useGalleryStore(active_pinia) : null;

const matched_record = computed<GalleryRecordSummary | null>(() => {
  const id = props.selection?.record_id;
  if (id === undefined || gallery_store === null) {
    return null;
  }
  return gallery_store.records.find((record) => record.id === id) ?? null;
});

function close(): void {
  emit("update:open", false);
}

// `document.activeElement` is retargeted to the shadow host; walk shadowRoot.activeElement to find the trigger.
function deep_active_element(root: Document | ShadowRoot): Element | null {
  const active = root.activeElement;
  return active?.shadowRoot ? deep_active_element(active.shadowRoot) : active;
}

let element_to_restore_focus_to: HTMLElement | null = null;

watch(
  () => props.open,
  (open, was_open) => {
    if (open) {
      const active = deep_active_element(document);
      element_to_restore_focus_to = active instanceof HTMLElement ? active : null;
    } else if (was_open) {
      const target = element_to_restore_focus_to;
      element_to_restore_focus_to = null;
      void nextTick(() => {
        target?.focus();
      });
    }
  },
);

function on_keydown(event: KeyboardEvent): void {
  if (props.open && event.key === "Escape") {
    event.preventDefault();
    close();
  }
}

onMounted(() => {
  window.addEventListener("keydown", on_keydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", on_keydown);
});

const selection_kind_label = computed(() =>
  props.selection ? t("common.inspector.selection.kind_gallery_record") : null,
);

const selection_id = computed(() => props.selection?.record_id ?? null);

function handle_open_preview(record_id: string): void {
  gallery_store?.open_preview(record_id);
}

function handle_quick_edit(record_id: string): void {
  gallery_store?.open_quick_edit(record_id);
}
</script>

<template>
  <Teleport :to="portal_target">
    <template v-if="open">
      <div class="iw-sheet-backdrop is-open" aria-hidden="true" @click="close" />
      <aside
        class="iw-inspector is-open"
        role="dialog"
        aria-modal="true"
        :aria-label="t('common.inspector.title')"
        data-testid="inspector-sheet"
      >
        <span class="iw-sheet-handle" aria-hidden="true" />
        <header class="iw-inspector-head">
          <h2 class="iw-card-title truncate">{{ t("common.inspector.title") }}</h2>
          <button
            type="button"
            class="iw-icon-btn iw-icon-btn--sm"
            :aria-label="t('common.actions.close')"
            @click="close"
          >
            <AppIcon :icon="X" :size="18" />
          </button>
        </header>
        <div class="iw-inspector-body">
          <ImageMetadataInspector
            v-if="matched_record"
            :record="matched_record"
            :record-id="matched_record.id"
            :show-preview="true"
            @close="close"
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
  </Teleport>
</template>
