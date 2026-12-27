<script setup lang="ts">
import type { IllustrationSlot, Uuid } from "@tavern-canvas/contracts";
import { X } from "lucide-vue-next";
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { useI18n } from "vue-i18n";

import type { HostAdapter, HostSwipeLocation } from "../../host/index.js";
import type { IllustrationService } from "../../modules/illustration/illustration_service.js";
import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import AppIcon from "../components/AppIcon.vue";
import type { PromptTagsPort } from "../contracts/prompt_tags_port.js";
import type { GalleryCapability, NovelAiCapability } from "../contracts/ui_capabilities.js";
import InpaintDialog from "../dialogs/InpaintDialog.vue";
import { useProvidersStore, useToastStore } from "../stores/index.js";
import styles from "./chat.module.css";
import IllustrateDialog from "./IllustrateDialog.vue";
import type { IllustrateRequest } from "./illustrate_request.js";
import { encode_mask_png } from "./mask_png.js";
import ParagraphActions from "./ParagraphActions.vue";
import QuickEditDialog from "./QuickEditDialog.vue";
import type { QuickEditKind, QuickEditRequest } from "./quick_edit_request.js";
import SlotCard from "./SlotCard.vue";
import { error_label } from "../error_label.js";
import { on_page_keydown } from "../keyboard.js";
import { use_chat_slots, type SlotTarget } from "./use_chat_slots.js";
import { use_image_urls } from "./use_image_urls.js";

const props = defineProps<{
  readonly host: HostAdapter;
  readonly service: IllustrationService;
  readonly gallery: GalleryCapability;
  readonly novelai: NovelAiCapability;
  readonly translator: PromptTranslator | null;
  readonly promptTags: PromptTagsPort;
}>();

const { t } = useI18n();
const has_pinia = getCurrentInstance()?.appContext.config.globalProperties.$pinia !== undefined;
const providers_store = has_pinia ? useProvidersStore() : null;
const toast_store = has_pinia ? useToastStore() : null;

const dialog_request = ref<IllustrateRequest | null>(null);
const preview_state = ref<{ readonly url: string; readonly title: string } | null>(null);
const load_image = use_image_urls(props.gallery);
const quick_edit = ref<QuickEditRequest | null>(null);
const inpaint = shallowRef<{
  readonly request: QuickEditRequest;
  readonly bitmap: ImageBitmap;
} | null>(null);
const inpaint_pending = ref(false);
const inpaint_error = ref<string | null>(null);
/** Slots whose request is still being prepared; the service lists a request only once it is queued. */
const submitting_slots = ref<ReadonlySet<string>>(new Set());

function show_error(error: unknown): void {
  toast_store?.error(error_label(t, error));
}

/** Re-evaluates reactively whenever the active provider profile changes in `useProvidersStore`. */
const can_edit = computed(() => {
  void providers_store?.active_profile_id;
  void providers_store?.active_profile?.provider_id;
  void providers_store?.active_profile?.updated_at;
  return props.service.can_edit();
});

async function load_bitmap(image_id: string): Promise<ImageBitmap> {
  const bytes = await props.gallery.read_bytes(image_id);
  return createImageBitmap(new Blob([new Uint8Array(bytes)]));
}

async function open_quick_edit(
  location: HostSwipeLocation,
  slot: IllustrationSlot,
  kind: QuickEditKind,
  image_id: Uuid,
): Promise<void> {
  const request: QuickEditRequest = {
    kind,
    location,
    slot_id: slot.slot_id,
    image_id,
    positive_prompt: slot.positive_prompt,
    negative_prompt: slot.negative_prompt,
  };
  if (kind === "inpaint") {
    try {
      const bitmap = await load_bitmap(image_id);
      close_inpaint();
      inpaint.value = { request, bitmap };
    } catch (error) {
      show_error(error);
    }
  } else {
    quick_edit.value = request;
  }
}

function close_inpaint(): void {
  inpaint.value?.bitmap.close();
  inpaint.value = null;
  inpaint_error.value = null;
}

async function submit_inpaint(payload: {
  readonly mask: Uint8ClampedArray;
  readonly positivePrompt: string;
  readonly negativePrompt: string;
  readonly denoiseStrength: number;
}): Promise<void> {
  const current = inpaint.value;
  if (current === null) {
    return;
  }
  const source = { width: current.bitmap.width, height: current.bitmap.height };
  inpaint_pending.value = true;
  inpaint_error.value = null;
  try {
    await props.service.edit(current.request.location, current.request.slot_id, {
      kind: "inpaint",
      image_id: current.request.image_id,
      source,
      mask_png: await encode_mask_png(payload.mask, source.width, source.height),
      positive_prompt: payload.positivePrompt,
      negative_prompt: payload.negativePrompt,
      strength: payload.denoiseStrength,
    });
    if (inpaint.value === current) {
      close_inpaint();
    }
  } catch (error) {
    if (inpaint.value === current) {
      inpaint_error.value = error_label(t, error);
    }
  } finally {
    inpaint_pending.value = false;
  }
}

const { targets, notices } = use_chat_slots({
  host: props.host,
  service: props.service,
  button_label: () => t("chat.message_button"),
  on_illustrate: (message_id) => {
    dialog_request.value = { message_id, slot_id: null };
  },
});

/** The dialog of a paragraph analysed in the background never replaces one the user is working in. */
function open_after_paragraph(request: IllustrateRequest, busy_text: string): void {
  if (dialog_request.value === null && quick_edit.value === null && inpaint.value === null) {
    dialog_request.value = request;
  } else {
    toast_store?.info(busy_text);
  }
}

async function restore_slot(location: HostSwipeLocation, slot: IllustrationSlot): Promise<void> {
  try {
    await props.service.restore_slot(location, slot);
  } catch {
    toast_store?.error(t("chat.slot.restore_failed"));
  }
}

/** Removed from the chat at once, because the slot is out of reach after a switch to another chat. */
async function delete_slot(target: SlotTarget): Promise<void> {
  let removed: IllustrationSlot | null;
  try {
    removed = await props.service.remove_slot(target.location, target.slot.slot_id);
  } catch (error) {
    toast_store?.error(t("app.deletion.failed"), error_label(t, error));
    return;
  }
  if (removed === null) {
    return;
  }
  const slot = removed;
  toast_store?.defer_deletion({
    subject: { count: 1, label: slot.scene },
    title: t("app.deletion.deleted_named", { name: slot.scene }),
    undo_label: t("app.deletion.undo"),
    commit: () => Promise.resolve(),
    restore: () => {
      void restore_slot(target.location, slot);
    },
  });
}

function is_pending(target: SlotTarget): boolean {
  return (
    submitting_slots.value.has(target.key) ||
    target.slot.pending_request_ids.some((request_id) => props.service.is_pending(request_id))
  );
}

async function generate(target: SlotTarget): Promise<void> {
  if (is_pending(target)) {
    return;
  }
  submitting_slots.value = new Set([...submitting_slots.value, target.key]);
  try {
    await props.service.generate(target.location, target.slot.slot_id);
  } catch {
    // The slot records the submission error and re-renders with it.
  } finally {
    submitting_slots.value = new Set(
      [...submitting_slots.value].filter((key) => key !== target.key),
    );
  }
}

/** Automatic illustration runs again on its own; otherwise the dialog reopens for the user to confirm. */
function retry_analysis(message_id: number): void {
  if (props.service.auto_generation_enabled()) {
    void props.service.illustrate(message_id).catch(() => {
      // A second failure shows in the same notice.
    });
  } else {
    dialog_request.value = { message_id, slot_id: null };
  }
}

function select(location: HostSwipeLocation, slot_id: string, image_id: Uuid): void {
  void props.service.select_image(location, slot_id, image_id).catch(show_error);
}

async function preview(image_id: Uuid, title: string): Promise<void> {
  try {
    preview_state.value = { url: await load_image(image_id), title };
  } catch (error) {
    show_error(error);
  }
}

function close_preview_on_escape(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    preview_state.value = null;
  }
}

onBeforeUnmount(on_page_keydown(close_preview_on_escape));
onMounted(() => {
  props.translator?.prepare().catch(() => undefined);
});
</script>

<template>
  <Teleport v-for="target in targets" :key="target.key" :to="target.element">
    <SlotCard
      :entry="target.slot"
      :pending="is_pending(target)"
      :load-image="load_image"
      :can-edit="can_edit"
      @generate="generate(target)"
      @edit="
        dialog_request = { message_id: target.location.message_id, slot_id: target.slot.slot_id }
      "
      @delete="delete_slot(target)"
      @select="(image_id) => select(target.location, target.slot.slot_id, image_id)"
      @preview="(image_id) => preview(image_id, target.slot.scene)"
      @quick-edit="
        (kind, image_id) => open_quick_edit(target.location, target.slot, kind, image_id)
      "
    />
  </Teleport>
  <Teleport v-for="target in notices" :key="target.key" :to="target.element">
    <div :class="styles.notice">
      <template v-if="target.notice.status === 'running'">
        <div>{{ t("chat.analysis_running") }}</div>
        <div :class="styles.notice_actions">
          <button
            type="button"
            :class="[styles.button, styles.button_subtle]"
            data-testid="analysis-cancel"
            @click="service.cancel_analysis(target.message_id)"
          >
            {{ t("common.actions.cancel") }}
          </button>
        </div>
      </template>
      <template v-else-if="target.notice.status === 'wardrobe_failed'">{{
        t("chat.wardrobe_failed", { reason: error_label(t, target.notice.message) })
      }}</template>
      <template v-else>
        <div>
          {{ t("chat.analysis_failed", { reason: error_label(t, target.notice.message) }) }}
        </div>
        <pre v-if="target.notice.excerpt !== null" :class="styles.excerpt">{{
          target.notice.excerpt
        }}</pre>
        <div v-if="target.notice.excerpt !== null">{{ t("chat.dialog.parse_failed_hint") }}</div>
        <div :class="styles.notice_actions">
          <button
            type="button"
            :class="[styles.button, styles.button_primary]"
            data-testid="analysis-retry"
            @click="retry_analysis(target.message_id)"
          >
            {{ t("chat.dialog.retry") }}
          </button>
        </div>
      </template>
    </div>
  </Teleport>
  <Teleport v-if="preview_state !== null" to="body">
    <div
      :class="styles.lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="preview_state.title"
      @click.self="preview_state = null"
    >
      <div :class="styles.lightbox_bar">
        <span :class="styles.lightbox_title">{{ preview_state.title }}</span>
        <button
          type="button"
          :class="[styles.button, styles.button_subtle]"
          :aria-label="t('common.actions.close')"
          @click="preview_state = null"
        >
          <AppIcon :icon="X" :size="15" />
          <span>{{ t("common.actions.close") }}</span>
        </button>
      </div>
      <div :class="styles.lightbox_stage" @click="preview_state = null">
        <img :src="preview_state.url" :alt="preview_state.title" :class="styles.lightbox_image" />
      </div>
    </div>
  </Teleport>
  <ParagraphActions
    :host="host"
    :service="service"
    @fallback="
      (message_id) =>
        open_after_paragraph({ message_id, slot_id: null }, t('chat.paragraph.failed_later'))
    "
    @edit-prompt="
      (message_id, slot_id) =>
        open_after_paragraph({ message_id, slot_id }, t('chat.paragraph.ready_later'))
    "
    @refused="show_error"
  />
  <IllustrateDialog
    :request="dialog_request"
    :service="service"
    :novelai="novelai"
    :translator="translator"
    :prompt-tags="promptTags"
    @close="dialog_request = null"
  />
  <QuickEditDialog
    :request="quick_edit"
    :service="service"
    :novelai="novelai"
    :translator="translator"
    :load-bitmap="load_bitmap"
    @close="quick_edit = null"
  />
  <InpaintDialog
    v-if="inpaint !== null"
    :open="true"
    :bitmap="inpaint.bitmap"
    :title="t('chat.quick_edit.inpaint')"
    :close-label="t('chat.dialog.close')"
    :cancel-label="t('chat.dialog.cancel')"
    :undo-label="t('chat.inpaint.undo')"
    :redo-label="t('chat.inpaint.redo')"
    :brush-label="t('chat.inpaint.brush')"
    :erase-label="t('chat.inpaint.erase')"
    :clear-label="t('chat.inpaint.clear')"
    :zoom-in-label="t('chat.inpaint.zoom_in')"
    :zoom-out-label="t('chat.inpaint.zoom_out')"
    upload-label=""
    :show-upload="false"
    :generate-label="t('chat.quick_edit.submit')"
    :brush-size-label="t('chat.inpaint.brush_size')"
    :positive-prompt-label="t('chat.dialog.positive_prompt')"
    :negative-prompt-label="t('chat.dialog.negative_prompt')"
    :denoise-label="t('chat.inpaint.strength')"
    :dimension-error-label="t('chat.inpaint.dimension_error')"
    :feather-label="t('chat.inpaint.feather_label')"
    :feather-hint="t('chat.inpaint.feather_hint')"
    :canvas-title="t('chat.inpaint.canvas_title')"
    :params-title="t('chat.inpaint.params_title')"
    :source-label="t('chat.dialog.editor_source')"
    :chips-label="t('chat.dialog.editor_chips')"
    :translator="translator"
    :pending="inpaint_pending"
    :error="inpaint_error"
    :initial-positive-prompt="inpaint.request.positive_prompt"
    :initial-negative-prompt="inpaint.request.negative_prompt"
    @update:open="(open) => !open && close_inpaint()"
    @submit="submit_inpaint"
  />
</template>
