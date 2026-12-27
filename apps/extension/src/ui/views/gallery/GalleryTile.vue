<script setup lang="ts">
import { AlertTriangle, Check, ImageOff, Pin, Unlink, ZoomIn } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../../components/AppIcon.vue";
import type { GalleryRecordSummary } from "../../contracts/ui_capabilities.js";
import { gallery_provider_label } from "./gallery_provider_label.js";

const props = withDefaults(
  defineProps<{
    readonly record: GalleryRecordSummary;
    readonly selected: boolean;
    readonly active?: boolean;
    readonly hasSelection?: boolean;
    /** The tile's picture, read when the tile mounts; the grid mounts only tiles near the viewport. */
    readonly readImage: (record: GalleryRecordSummary) => Promise<Blob>;
    readonly thumbnailFailedLabel: string;
    readonly pinnedLabel: string;
    readonly detachedLabel: string;
    readonly corruptedLabel: string;
    readonly corruptedTitle: string;
    readonly selectLabel: string;
    readonly openLabel: string;
    readonly previewLabel: string;
  }>(),
  {
    active: false,
    hasSelection: false,
  },
);

const emit = defineEmits<{
  open: [];
  preview: [];
  "toggle-select": [];
}>();

const url = ref<string | null>(null);
const failed = ref(false);
const decoded = ref(false);
let disposed = false;

/** Reserves the image's box before it loads, so the columns never reflow. */
const aspect_ratio = computed(() => {
  const { width, height } = props.record;
  return width !== null && height !== null && width > 0 && height > 0
    ? `${String(width)} / ${String(height)}`
    : "1 / 1";
});

const is_corrupted = computed(() => props.record.corrupted);
const is_detached = computed(
  () => !is_corrupted.value && (props.record.detached_from_message || props.record.quarantined),
);

const caption_title = computed(() => {
  const note = props.record.note.trim();
  if (note) {
    return note.split(/\r?\n/u)[0] ?? note;
  }
  const prompt = props.record.positive_prompt?.trim();
  if (prompt) {
    return prompt.slice(0, 48);
  }
  return props.record.id.slice(0, 8);
});

const { t } = useI18n();

const dimensions_label = computed(() => {
  const { width, height } = props.record;
  const dims =
    width !== null && height !== null && width > 0 && height > 0
      ? `${String(width)}×${String(height)} · `
      : "";
  return `${dims}${gallery_provider_label(t, props.record.provider_id)}`;
});

const first_tag = computed(() => props.record.tags[0] ?? null);

async function load(): Promise<void> {
  try {
    const blob = await props.readImage(props.record);
    if (!disposed) {
      url.value = URL.createObjectURL(blob);
    }
  } catch {
    failed.value = true;
  }
}

onMounted(() => {
  void load();
});

onBeforeUnmount(() => {
  disposed = true;
  if (url.value !== null) {
    URL.revokeObjectURL(url.value);
  }
});
</script>

<template>
  <li
    class="iw-art-tile group list-none absolute inset-x-0"
    :class="[active && 'is-selected', selected && 'ring-2 ring-[var(--iw-accent)]']"
    :style="{ aspectRatio: aspect_ratio }"
    :data-select-id="record.id"
    :data-selected="selected ? '' : null"
    :data-failed="failed ? '' : null"
    :data-corrupted="is_corrupted ? '' : null"
  >
    <button
      type="button"
      class="block w-full h-full p-0 border-0 bg-transparent text-left cursor-pointer"
      :aria-label="`${openLabel}: ${record.id}`"
      @click="emit('open')"
      @dblclick.stop="emit('preview')"
    >
      <img
        v-if="url !== null"
        :src="url"
        decoding="async"
        alt=""
        draggable="false"
        class="block w-full h-full object-cover transition-opacity duration-200"
        :class="decoded ? 'opacity-100' : 'opacity-90'"
        :data-decoded="decoded ? '' : null"
        @load="decoded = true"
      />
      <span
        v-else-if="failed"
        class="flex flex-col items-center justify-center gap-2 w-full h-full p-4 text-center text-xs text-[var(--iw-text-muted)]"
      >
        <AppIcon :icon="ImageOff" :size="20" />
        <span>{{ thumbnailFailedLabel }}</span>
      </span>
      <span
        v-else
        class="block w-full h-full bg-[var(--iw-raised)] animate-pulse"
        aria-hidden="true"
      />
    </button>

    <div
      v-if="is_corrupted"
      class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-4 text-center bg-[rgba(18,12,14,0.68)] backdrop-blur-xs text-[#f7ecea]"
    >
      <AppIcon :icon="AlertTriangle" :size="20" class="text-[#ff9b92]" />
      <strong class="text-xs font-semibold">{{ corruptedTitle }}</strong>
    </div>

    <div class="iw-art-overlay-top flex-wrap pointer-events-none">
      <div class="flex items-center gap-1.5 pointer-events-auto">
        <button
          type="button"
          class="inline-grid place-items-center w-7 h-7 max-md:w-9 max-md:h-9 rounded-[9px] border backdrop-blur-md transition-opacity"
          :class="[
            selected
              ? 'opacity-100 bg-[var(--iw-accent)] border-[var(--iw-accent)] text-[var(--iw-on-accent)]'
              : hasSelection
                ? 'opacity-100 bg-[rgba(14,14,20,0.56)] border-white/25 text-white'
                : 'opacity-0 max-md:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 bg-[rgba(14,14,20,0.56)] border-white/25 text-white',
          ]"
          :aria-pressed="selected"
          :aria-label="`${selectLabel}: ${record.id}`"
          @click.stop="emit('toggle-select')"
        >
          <AppIcon v-if="selected" :icon="Check" :size="14" />
        </button>

        <button
          type="button"
          class="inline-grid place-items-center w-7 h-7 max-md:w-9 max-md:h-9 rounded-[9px] border border-white/20 bg-[rgba(14,14,20,0.56)] text-[#f5f3ee] backdrop-blur-md opacity-0 max-md:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[rgba(14,14,20,0.82)] transition-opacity"
          :aria-label="`${previewLabel}: ${record.id}`"
          data-action="zoom"
          @click.stop="emit('preview')"
        >
          <AppIcon :icon="ZoomIn" :size="14" />
        </button>
      </div>

      <div class="ml-auto flex items-center justify-end gap-1 flex-wrap pointer-events-none">
        <span
          v-if="record.pinned"
          role="img"
          class="iw-art-pill shrink-0 whitespace-nowrap !bg-[var(--iw-accent)] !text-[var(--iw-on-accent)] !border-transparent"
          :aria-label="pinnedLabel"
        >
          <AppIcon :icon="Pin" :size="12" />
        </span>
        <span
          v-if="is_corrupted"
          role="img"
          class="iw-art-pill shrink-0 whitespace-nowrap !bg-[rgba(182,46,42,0.86)] !text-[#fff6f5]"
          :aria-label="corruptedLabel"
        >
          <AppIcon :icon="AlertTriangle" :size="12" class="md:hidden" />
          <span class="max-md:hidden">{{ corruptedLabel }}</span>
        </span>
        <span
          v-else-if="is_detached"
          role="img"
          class="iw-art-pill shrink-0 whitespace-nowrap"
          :aria-label="detachedLabel"
        >
          <AppIcon :icon="Unlink" :size="12" class="md:hidden" />
          <span class="max-md:hidden">{{ detachedLabel }}</span>
        </span>
      </div>
    </div>

    <div class="iw-art-scrim pointer-events-none">
      <div class="min-w-0 flex flex-col gap-0.5">
        <span class="text-[13px] font-medium leading-tight truncate">{{ caption_title }}</span>
        <span class="iw-mono text-[11px] text-white/75 truncate">{{ dimensions_label }}</span>
      </div>
      <span v-if="first_tag !== null" class="iw-art-pill shrink-0 whitespace-nowrap max-md:hidden">
        {{ first_tag }}
      </span>
    </div>
  </li>
</template>
