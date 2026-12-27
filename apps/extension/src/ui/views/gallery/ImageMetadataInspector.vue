<script setup lang="ts">
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Paintbrush,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Trash2,
  Unlink,
  X,
  ZoomIn,
} from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import IconButton from "../../components/IconButton.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import { CREATION_KEY } from "../../contracts/creation_port.js";
import type { GalleryRecordSummary } from "../../contracts/ui_capabilities.js";
import { useGalleryStore, useToastStore } from "../../stores/index.js";
import { provider_type_label } from "../settings/provider_labels.js";
import {
  extract_generation_parameters,
  type ExtractedGenerationParameters,
} from "./image_metadata.js";
import { use_gallery_object_url } from "./use_gallery_object_url.js";

const props = withDefaults(
  defineProps<{
    /** Optional record directly passed by host; falls back to `useGalleryStore().selected_record`. */
    readonly record?: GalleryRecordSummary | null;
    /** Optional record ID; resolves from `useGalleryStore().records` if `record` is omitted. */
    readonly recordId?: string | null;
    /** Optional custom byte reader; falls back to `useGalleryStore().read_bytes`. */
    readonly readBytes?: ((id: string) => Promise<Uint8Array>) | null;
    /** Whether to show the clickable preview plate at the top. */
    readonly showPreview?: boolean;
  }>(),
  {
    record: null,
    recordId: null,
    readBytes: null,
    showPreview: true,
  },
);

const emit = defineEmits<{
  close: [];
  "open-preview": [record_id: string];
  redraw: [
    payload: {
      readonly record_id: string;
      readonly positive_prompt: string;
      readonly negative_prompt: string;
    },
  ];
  "quick-edit": [record_id: string];
}>();

const { t } = useI18n();
const creation_port = inject(CREATION_KEY, null);
const has_pinia = getActivePinia() !== undefined;
const gallery_store = has_pinia ? useGalleryStore() : null;
const toast_store = has_pinia ? useToastStore() : null;

const resolved_record = computed<GalleryRecordSummary | null>(() => {
  if (props.record !== null) {
    return props.record;
  }
  if (props.recordId !== null && gallery_store !== null) {
    return gallery_store.records.find((item) => item.id === props.recordId) ?? null;
  }
  return gallery_store?.selected_record ?? null;
});

const read_bytes_fn = (id: string): Promise<Uint8Array> => {
  if (props.readBytes !== null) {
    return props.readBytes(id);
  }
  if (gallery_store !== null) {
    return gallery_store.read_bytes(id);
  }
  return Promise.reject(new Error("Gallery store unavailable"));
};

const record_id = computed(() => resolved_record.value?.id ?? "");
const media_type = computed(() => resolved_record.value?.media_type ?? "image/png");
const active = computed(() => resolved_record.value !== null);

const { url, status, bytes } = use_gallery_object_url(record_id, media_type, active, read_bytes_fn);

const extracted = ref<ExtractedGenerationParameters | null>(null);
watch(bytes, (next_bytes) => {
  extracted.value = next_bytes ? extract_generation_parameters(next_bytes) : null;
});

const note_draft = ref("");
const tag_draft = ref("");
const positive_draft = ref("");
const negative_draft = ref("");
const saving_note = ref(false);
const redrawing = ref(false);
const copied = ref(false);

watch(
  [resolved_record, extracted],
  ([rec, params], [prev_rec]) => {
    if (rec === null) {
      note_draft.value = "";
      positive_draft.value = "";
      negative_draft.value = "";
      return;
    }
    if (rec.id !== prev_rec?.id) {
      note_draft.value = rec.note;
      tag_draft.value = "";
      positive_draft.value = rec.positive_prompt ?? params?.positive_prompt ?? "";
      negative_draft.value = rec.negative_prompt ?? params?.negative_prompt ?? "";
    } else if (params !== null) {
      if (positive_draft.value === "" && params.positive_prompt) {
        positive_draft.value = params.positive_prompt;
      }
      if (negative_draft.value === "" && params.negative_prompt) {
        negative_draft.value = params.negative_prompt;
      }
    }
  },
  { immediate: true },
);

const is_corrupted = computed(() => resolved_record.value?.corrupted === true);
const is_detached = computed(
  () =>
    !is_corrupted.value &&
    (resolved_record.value?.detached_from_message === true ||
      resolved_record.value?.quarantined === true),
);

const display_model = computed(
  () => resolved_record.value?.model_id ?? extracted.value?.model ?? null,
);
const display_seed = computed(() => resolved_record.value?.seed ?? extracted.value?.seed ?? null);
const display_steps = computed(() => {
  const rec_steps = resolved_record.value?.steps;
  if (rec_steps !== null && rec_steps !== undefined) {
    return String(rec_steps);
  }
  return extracted.value?.steps ?? null;
});
const display_cfg = computed(() => {
  const cfg = resolved_record.value?.cfg_scale;
  return cfg !== null && cfg !== undefined ? String(cfg) : null;
});
const display_sampler = computed(
  () => resolved_record.value?.sampler ?? extracted.value?.sampler ?? null,
);
const display_size = computed(() => {
  const rec = resolved_record.value;
  if (!rec || rec.width === null || rec.height === null) {
    return null;
  }
  return `${String(rec.width)} × ${String(rec.height)}`;
});
const display_source = computed(() => {
  const rec = resolved_record.value;
  if (!rec || rec.source_message_id === null) {
    return t("gallery.metadata_inspector.source_unlinked");
  }
  const chat = rec.source_chat_id ? `${rec.source_chat_id} ` : "";
  return `${chat}#${String(rec.source_message_id)}`;
});

const has_any_parameters = computed(
  () =>
    extracted.value !== null ||
    display_model.value !== null ||
    display_seed.value !== null ||
    positive_draft.value.trim() !== "",
);

const raw_copy_text = computed(() => {
  if (extracted.value?.raw_text) {
    return extracted.value.raw_text;
  }
  const lines: string[] = [];
  if (positive_draft.value.trim()) {
    lines.push(positive_draft.value.trim());
  }
  if (negative_draft.value.trim()) {
    lines.push(`Negative prompt: ${negative_draft.value.trim()}`);
  }
  const meta: string[] = [];
  if (display_steps.value) meta.push(`Steps: ${display_steps.value}`);
  if (display_sampler.value) meta.push(`Sampler: ${display_sampler.value}`);
  if (display_cfg.value) meta.push(`CFG scale: ${display_cfg.value}`);
  if (display_seed.value) meta.push(`Seed: ${display_seed.value}`);
  if (display_model.value) meta.push(`Model: ${display_model.value}`);
  if (meta.length > 0) {
    lines.push(meta.join(", "));
  }
  return lines.join("\n");
});

const EXTENSION_BY_MEDIA_TYPE: Readonly<Record<string, string>> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

async function copy_parameters(): Promise<void> {
  const text = raw_copy_text.value;
  if (text === "") {
    return;
  }
  await navigator.clipboard.writeText(text);
  copied.value = true;
  toast_store?.success(t("gallery.metadata_inspector.copied_toast"));
  setTimeout(() => {
    copied.value = false;
  }, 2000);
}

async function save_note(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  saving_note.value = true;
  try {
    await gallery_store.update_metadata(rec.id, { note: note_draft.value.trim() });
    toast_store?.success(t("gallery.metadata_inspector.note_saved"));
  } finally {
    saving_note.value = false;
  }
}

async function add_tag(): Promise<void> {
  const rec = resolved_record.value;
  const raw = tag_draft.value.trim();
  if (!rec || !gallery_store || raw === "") {
    return;
  }
  const parts = raw
    .split(/[,，、]/u)
    .map((part) => part.trim())
    .filter((part) => part !== "");
  tag_draft.value = "";
  for (const tag of parts) {
    await gallery_store.add_tag(rec.id, tag);
  }
}

async function remove_tag(tag: string): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  await gallery_store.remove_tag(rec.id, tag);
}

async function save_prompts_if_changed(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  const pos = positive_draft.value.trim() || null;
  const neg = negative_draft.value.trim() || null;
  if (pos !== rec.positive_prompt || neg !== rec.negative_prompt) {
    await gallery_store.update_metadata(rec.id, {
      positive_prompt: pos,
      negative_prompt: neg,
    });
  }
}

async function redraw_with_prompt(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || redrawing.value) {
    return;
  }
  const positive_prompt = positive_draft.value.trim();
  const negative_prompt = negative_draft.value.trim();
  if (positive_prompt === "") {
    return;
  }
  redrawing.value = true;
  try {
    await save_prompts_if_changed();
    emit("redraw", {
      record_id: rec.id,
      positive_prompt,
      negative_prompt,
    });
    if (creation_port !== null) {
      await creation_port.generate({
        positive_prompt,
        negative_prompt,
        character_prompts: [],
        ...(rec.width !== null && rec.height !== null && rec.width > 0 && rec.height > 0
          ? { width: rec.width, height: rec.height }
          : {}),
      });
      toast_store?.success(t("gallery.metadata_inspector.redraw_started"));
    }
  } catch (caught) {
    const reason_text = caught instanceof Error ? caught.message : String(caught);
    toast_store?.error(t("gallery.metadata_inspector.redraw_failed", { reason: reason_text }));
  } finally {
    redrawing.value = false;
  }
}

async function toggle_pin(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  await gallery_store.pin(rec.id, !rec.pinned);
}

function open_preview(): void {
  const rec = resolved_record.value;
  if (!rec) {
    return;
  }
  gallery_store?.open_preview(rec.id);
  emit("open-preview", rec.id);
}

async function open_source(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  const outcome = await gallery_store.reveal_source(rec.id);
  if (outcome === "other_chat") {
    toast_store?.info(t("gallery.metadata_inspector.source_other_chat"));
  } else if (outcome === "not_found") {
    toast_store?.info(t("gallery.metadata_inspector.source_not_found"));
  }
}

function trigger_inpaint(): void {
  const rec = resolved_record.value;
  if (!rec) {
    return;
  }
  gallery_store?.open_quick_edit(rec.id);
  emit("quick-edit", rec.id);
}

async function download_original(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec) {
    return;
  }
  const raw_bytes = bytes.value ?? (await read_bytes_fn(rec.id));
  const extension = EXTENSION_BY_MEDIA_TYPE[rec.media_type] ?? "png";
  const blob_url = URL.createObjectURL(
    new Blob([new Uint8Array(raw_bytes)], { type: rec.media_type }),
  );
  const anchor = document.createElement("a");
  anchor.href = blob_url;
  anchor.download = `${rec.id}.${extension}`;
  anchor.click();
  URL.revokeObjectURL(blob_url);
}

async function detach_record(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  await gallery_store.detach_from_message(rec.id);
  toast_store?.info(t("gallery.metadata_inspector.detached_toast"));
}

async function delete_record(): Promise<void> {
  const rec = resolved_record.value;
  if (!rec || !gallery_store) {
    return;
  }
  await gallery_store.delete_record(rec.id, {
    undo_label: t("app.deletion.undo"),
    failure_title: t("app.deletion.failed"),
  });
  emit("close");
}
</script>

<template>
  <div v-if="resolved_record" class="flex flex-col gap-4 min-w-0" data-testid="gallery-inspector">
    <div class="flex items-center justify-between gap-2 shrink-0">
      <div class="flex items-center flex-wrap gap-1.5 min-w-0">
        <span class="iw-badge">{{ provider_type_label(t, resolved_record.provider_id) }}</span>
        <span v-if="resolved_record.pinned" class="iw-badge iw-badge--accent">
          {{ t("gallery.filters.status_pinned") }}
        </span>
        <span v-if="is_corrupted" class="iw-badge iw-badge--error">
          {{ t("gallery.status.corrupted") }}
        </span>
        <span v-else-if="is_detached" class="iw-badge iw-badge--warning">
          {{ t("gallery.status.detached") }}
        </span>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <IconButton
          :icon="resolved_record.pinned ? PinOff : Pin"
          size="sm"
          :pressed="resolved_record.pinned"
          :label="resolved_record.pinned ? t('gallery.unpin_action') : t('gallery.pin_action')"
          @click="() => void toggle_pin()"
        />
        <IconButton
          v-if="showPreview"
          :icon="ZoomIn"
          size="sm"
          :label="t('gallery.open_preview_action')"
          @click="open_preview"
        />
      </div>
    </div>

    <button
      v-if="showPreview"
      type="button"
      class="relative w-full max-h-[240px] rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] p-0 cursor-zoom-in shrink-0"
      :aria-label="t('gallery.open_preview_action')"
      @click="open_preview"
    >
      <img
        v-if="status === 'ready' && url"
        :src="url"
        alt=""
        class="block w-full max-h-[240px] object-contain"
        decoding="async"
      />
      <div
        v-else-if="status === 'error'"
        class="flex items-center justify-center h-36 text-xs text-[var(--iw-text-muted)]"
      >
        {{ t("gallery.thumbnail_failed") }}
      </div>
      <div v-else class="iw-skeleton-block w-full h-40 animate-pulse" aria-hidden="true" />

      <span v-if="display_size" class="iw-art-pill absolute right-2.5 bottom-2.5 iw-mono">
        <AppIcon :icon="ZoomIn" :size="12" />
        {{ display_size }}
      </span>
    </button>

    <div
      v-if="is_corrupted"
      class="iw-card iw-card--tinted !p-3 shrink-0 border-[var(--iw-error)]/30"
      role="status"
    >
      <div class="flex items-start gap-2.5">
        <AppIcon :icon="AlertTriangle" :size="16" class="text-[var(--iw-error)] mt-0.5 shrink-0" />
        <div class="min-w-0 text-xs leading-relaxed">
          <strong class="block text-[var(--iw-error)] font-semibold">
            {{ t("gallery.status.corrupted_title") }}
          </strong>
          <p class="mt-0.5 text-[var(--iw-text-muted)]">
            {{ t("gallery.status.corrupted_description") }}
          </p>
        </div>
      </div>
    </div>

    <p v-else-if="is_detached" class="iw-hint shrink-0">
      {{ t("gallery.orphan_label") }}
    </p>

    <dl
      class="grid grid-cols-2 gap-2.5 p-3.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] shrink-0 m-0"
    >
      <div v-if="display_model" class="col-span-2 flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.model_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium iw-mono truncate" :title="display_model">
          {{ display_model }}
        </dd>
      </div>

      <div class="flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.provider_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium truncate">
          {{ provider_type_label(t, resolved_record.provider_id) }}
        </dd>
      </div>

      <div v-if="display_size" class="flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.size_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate">
          {{ display_size }}
        </dd>
      </div>

      <div v-if="display_steps" class="flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.steps_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium iw-mono tc-tabular-nums">{{ display_steps }}</dd>
      </div>

      <div v-if="display_cfg" class="flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.cfg_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium iw-mono tc-tabular-nums">{{ display_cfg }}</dd>
      </div>

      <div v-if="display_seed" class="flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.seed_label") }}
        </dt>
        <dd
          class="m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate"
          :title="display_seed"
        >
          {{ display_seed }}
        </dd>
      </div>

      <div v-if="display_sampler" class="flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.sampler_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium truncate" :title="display_sampler">
          {{ display_sampler }}
        </dd>
      </div>

      <div class="col-span-2 flex flex-col gap-0.5 min-w-0">
        <dt class="text-[11.5px] text-[var(--iw-text-muted)]">
          {{ t("gallery.metadata_inspector.source_label") }}
        </dt>
        <dd class="m-0 text-[13px] font-medium truncate">{{ display_source }}</dd>
      </div>
    </dl>

    <p v-if="status !== 'loading' && !has_any_parameters" class="iw-hint shrink-0">
      {{ t("gallery.metadata_inspector.parameters_unavailable") }}
    </p>

    <AppButton
      v-if="raw_copy_text !== ''"
      class="w-full shrink-0 min-h-[var(--iw-ctrl-h)]"
      :label="
        copied
          ? t('gallery.metadata_inspector.copied_toast')
          : t('gallery.metadata_inspector.copy_action')
      "
      :icon="copied ? Check : Copy"
      variant="secondary"
      @click="() => void copy_parameters()"
    />

    <div class="iw-field shrink-0">
      <div class="iw-row iw-row--between">
        <label class="iw-label" for="iw-gallery-insp-note">
          {{ t("gallery.metadata_inspector.note_label") }}
        </label>
        <AppButton
          :label="t('gallery.metadata_inspector.save_note')"
          variant="soft"
          size="xs"
          :pending="saving_note"
          data-testid="gallery-save-note"
          @click="() => void save_note()"
        />
      </div>
      <textarea
        id="iw-gallery-insp-note"
        v-model="note_draft"
        rows="2"
        class="iw-textarea !min-h-[68px]"
        :placeholder="t('gallery.metadata_inspector.note_placeholder')"
      />
    </div>

    <div class="iw-field shrink-0">
      <span class="iw-label">{{ t("gallery.metadata_inspector.tags_label") }}</span>
      <div v-if="resolved_record.tags.length > 0" class="flex flex-wrap gap-1.5">
        <span v-for="tag in resolved_record.tags" :key="tag" class="iw-chip iw-chip--tag !pr-1.5">
          <span>{{ tag }}</span>
          <button
            type="button"
            class="inline-grid place-items-center w-4 h-4 rounded-full hover:bg-[var(--iw-hover)]"
            :aria-label="t('common.tag_input.remove', { tag })"
            @click="() => void remove_tag(tag)"
          >
            <AppIcon :icon="X" :size="11" />
          </button>
        </span>
      </div>
      <div class="flex items-center gap-2 min-w-0">
        <AppInput
          v-model="tag_draft"
          size="sm"
          :placeholder="t('gallery.metadata_inspector.tag_placeholder')"
          :aria-label="t('gallery.metadata_inspector.tags_label')"
          data-testid="gallery-tag-input"
          @keydown.enter.prevent="() => void add_tag()"
        />
        <AppButton
          :icon="Plus"
          :label="t('gallery.metadata_inspector.add_tag')"
          variant="secondary"
          size="sm"
          :disabled="tag_draft.trim() === ''"
          data-testid="gallery-tag-add"
          @click="() => void add_tag()"
        />
      </div>
    </div>

    <div class="iw-field shrink-0">
      <PromptCodeEditor
        v-model="positive_draft"
        mode="danbooru"
        compact
        :label="t('gallery.metadata_inspector.positive_prompt_label')"
        @blur="() => void save_prompts_if_changed()"
      />
    </div>

    <div class="iw-field shrink-0">
      <PromptCodeEditor
        v-model="negative_draft"
        mode="danbooru"
        compact
        :label="t('gallery.metadata_inspector.negative_prompt_label')"
        @blur="() => void save_prompts_if_changed()"
      />
    </div>

    <AppButton
      class="w-full shrink-0 min-h-[var(--iw-ctrl-h)]"
      :icon="RefreshCw"
      :label="t('gallery.metadata_inspector.redraw_action')"
      variant="primary"
      :pending="redrawing"
      :disabled="positive_draft.trim() === ''"
      data-testid="gallery-redraw-btn"
      @click="() => void redraw_with_prompt()"
    />

    <div class="grid grid-cols-2 gap-2 shrink-0">
      <AppButton
        class="shrink-0 min-h-[var(--iw-ctrl-h-sm)]"
        :icon="ExternalLink"
        :label="t('gallery.metadata_inspector.source_message_action')"
        variant="secondary"
        size="sm"
        :disabled="resolved_record.source_message_id === null"
        @click="() => void open_source()"
      />
      <AppButton
        class="shrink-0 min-h-[var(--iw-ctrl-h-sm)]"
        :icon="Paintbrush"
        :label="t('gallery.metadata_inspector.inpaint_action')"
        variant="secondary"
        size="sm"
        @click="trigger_inpaint"
      />
      <AppButton
        class="shrink-0 min-h-[var(--iw-ctrl-h-sm)]"
        :icon="Download"
        :label="t('gallery.download_action')"
        variant="secondary"
        size="sm"
        @click="() => void download_original()"
      />
      <AppButton
        class="shrink-0 min-h-[var(--iw-ctrl-h-sm)]"
        :icon="Unlink"
        :label="t('gallery.selection.detach_action')"
        variant="secondary"
        size="sm"
        :disabled="resolved_record.source_message_id === null && is_detached"
        @click="() => void detach_record()"
      />
    </div>

    <div class="pt-2 border-t border-[var(--iw-hairline)] shrink-0">
      <AppButton
        class="w-full shrink-0 min-h-[var(--iw-ctrl-h)]"
        :icon="Trash2"
        :label="t('common.actions.delete')"
        variant="destructive"
        data-testid="gallery-inspector-delete"
        @click="() => void delete_record()"
      />
    </div>
  </div>
</template>
