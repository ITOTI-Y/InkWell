<script setup lang="ts">
import {
  MAX_CHAT_SIZE_SETS,
  type IllustrationSettings,
  type ImageSize,
  type SizeSet,
} from "@tavern-canvas/contracts";
import { Copy, Plus, Trash2, X } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import { useToastStore } from "../../stores/index.js";
import ImageSizeField from "./ImageSizeField.vue";
import { FREE_PIXELS, ratio_label, SIZE_SET_CATALOG } from "./image_size.js";

const props = defineProps<{
  readonly illustration: IllustrationSettings;
}>();

const emit = defineEmits<{
  update: [partial: Partial<IllustrationSettings>];
}>();

const { t } = useI18n();
const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

const NONE = "none";
const FOLLOW_DEFAULT = "default";
const NEW_SET_SIZES: readonly ImageSize[] = [
  { width: 832, height: 1216 },
  { width: 1216, height: 832 },
  { width: 1024, height: 1024 },
  { width: 1344, height: 768 },
];

const sets = computed(() => props.illustration.size_sets);
const set_options = computed(() =>
  sets.value.map((set) => ({
    value: set.id,
    label: `${set.name} (${String(set.sizes.length)})`,
  })),
);

const default_options = computed(() => [
  { value: NONE, label: t("settings.size_sets.none") },
  ...set_options.value,
]);

const chat_options = computed(() => [
  { value: FOLLOW_DEFAULT, label: t("settings.size_sets.follow_default") },
  ...default_options.value,
]);

const chat_choice = computed(() => {
  const chat_id = active_chat_id.value;
  if (chat_id === null || !(chat_id in props.illustration.size_set_by_chat)) {
    return FOLLOW_DEFAULT;
  }
  return props.illustration.size_set_by_chat[chat_id] ?? NONE;
});

function set_default(value: string): void {
  emit("update", { size_set_id: value === NONE ? null : value });
}

/** The newest choices are kept when the map is full, so it never grows past the settings limit. */
function set_chat(value: string): void {
  const chat_id = active_chat_id.value;
  if (chat_id === null) {
    return;
  }
  const others = Object.entries(props.illustration.size_set_by_chat).filter(
    ([id]) => id !== chat_id,
  );
  const next: [string, string | null][] =
    value === FOLLOW_DEFAULT ? others : [...others, [chat_id, value === NONE ? null : value]];
  emit("update", {
    size_set_by_chat: Object.fromEntries(next.slice(-MAX_CHAT_SIZE_SETS)),
  });
}

const editing_id = ref<string | null>(sets.value[0]?.id ?? null);
watch(sets, (current) => {
  if (!current.some((set) => set.id === editing_id.value)) {
    editing_id.value = current[0]?.id ?? null;
  }
});
const editing = computed(() => sets.value.find((set) => set.id === editing_id.value) ?? null);

const name_draft = ref("");
watch(
  editing,
  (set) => {
    name_draft.value = set?.name ?? "";
  },
  { immediate: true },
);

function save_sets(next: readonly SizeSet[], extra: Partial<IllustrationSettings> = {}): void {
  emit("update", { size_sets: [...next], ...extra });
}

function replace_editing(patch: Partial<SizeSet>): void {
  const current = editing.value;
  if (current !== null) {
    save_sets(sets.value.map((set) => (set.id === current.id ? { ...set, ...patch } : set)));
  }
}

function add_set(source: SizeSet | null): void {
  const set: SizeSet = {
    id: crypto.randomUUID(),
    name:
      source === null
        ? t("settings.size_sets.new_name", { n: sets.value.length + 1 })
        : t("settings.size_sets.copy_name", { name: source.name }),
    sizes: (source?.sizes ?? NEW_SET_SIZES).map((size) => ({ ...size })),
  };
  editing_id.value = set.id;
  save_sets([...sets.value, set]);
}

/** Chats and the default that used the removed set fall back to the profile's canvas, with Undo. */
function remove_set(): void {
  const current = editing.value;
  if (current === null) {
    return;
  }
  const prev_sets = sets.value.map((set) => ({
    ...set,
    sizes: set.sizes.map((size) => ({ ...size })),
  }));
  const prev_default = props.illustration.size_set_id;
  const prev_by_chat = { ...props.illustration.size_set_by_chat };

  save_sets(
    sets.value.filter((set) => set.id !== current.id),
    {
      size_set_id:
        props.illustration.size_set_id === current.id ? null : props.illustration.size_set_id,
      size_set_by_chat: Object.fromEntries(
        Object.entries(props.illustration.size_set_by_chat).filter(([, id]) => id !== current.id),
      ),
    },
  );

  toast_store?.push({
    title: t("settings.size_sets.deleted_toast", { name: current.name }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: () => {
        editing_id.value = current.id;
        save_sets(prev_sets, {
          size_set_id: prev_default,
          size_set_by_chat: prev_by_chat,
        });
      },
    },
  });
}

function save_name(): void {
  const name = name_draft.value.trim();
  if (name !== "" && name !== editing.value?.name) {
    replace_editing({ name });
  }
}

const same = (left: ImageSize, right: ImageSize): boolean =>
  left.width === right.width && left.height === right.height;

/** The catalog plus any custom canvas the set holds, wide ones first. */
const listed_sizes = computed(() => {
  const custom = (editing.value?.sizes ?? []).filter(
    (size) => !SIZE_SET_CATALOG.some((entry) => same(entry, size)),
  );
  return [...SIZE_SET_CATALOG, ...custom];
});

function is_chosen(size: ImageSize): boolean {
  return editing.value?.sizes.some((entry) => same(entry, size)) ?? false;
}

function glyph_style(size: ImageSize): { readonly width: string; readonly height: string } {
  const ratio = size.width / size.height;
  const w = ratio >= 1 ? 22 : Math.max(10, Math.round(22 * ratio));
  const h = ratio <= 1 ? 22 : Math.max(10, Math.round(22 / ratio));
  return { width: `${String(w)}px`, height: `${String(h)}px` };
}

/** A set keeps at least one size; removing the last one is how a set is deleted. */
function toggle_size(size: ImageSize, chosen: boolean): void {
  const current = editing.value;
  if (current === null) {
    return;
  }
  const sizes = chosen
    ? [...current.sizes, { ...size }]
    : current.sizes.filter((entry) => !same(entry, size));
  if (sizes.length > 0 && sizes.length <= 16) {
    replace_editing({ sizes });
  }
}

const custom_size = ref<ImageSize>({ width: 1344, height: 768 });
const custom_is_free = computed(
  () => custom_size.value.width * custom_size.value.height <= FREE_PIXELS,
);

function add_custom(): void {
  if (!is_chosen(custom_size.value)) {
    toggle_size(custom_size.value, true);
  }
}
</script>

<template>
  <SectionCard
    :title="t('settings.groups.sizes')"
    :subtitle="t('settings.size_sets.hint')"
    data-testid="size-set-settings"
  >
    <template #header-action>
      <AppButton
        :label="t('settings.size_sets.add')"
        :icon="Plus"
        variant="primary"
        size="sm"
        @click="add_set(null)"
      />
    </template>

    <div class="rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4">
      <div class="iw-grid-2">
        <FieldGroup :label="t('settings.size_sets.default_label')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              :model-value="illustration.size_set_id ?? NONE"
              :options="default_options"
              :placeholder="t('settings.size_sets.default_label')"
              :aria-label="t('settings.size_sets.default_label')"
              @update:model-value="set_default"
            />
          </template>
        </FieldGroup>

        <FieldGroup v-if="active_chat_id !== null" :label="t('settings.size_sets.chat_label')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              :model-value="chat_choice"
              :options="chat_options"
              :placeholder="t('settings.size_sets.chat_label')"
              :aria-label="t('settings.size_sets.chat_label')"
              data-testid="size-set-chat-select"
              @update:model-value="set_chat"
            />
          </template>
        </FieldGroup>
      </div>
    </div>

    <div v-if="sets.length > 0" class="iw-toolbar">
      <div class="iw-row" role="tablist" :aria-label="t('settings.size_sets.edit_label')">
        <button
          v-for="set in sets"
          :key="set.id"
          type="button"
          class="iw-chip min-h-[36px]"
          :class="editing_id === set.id && 'is-active'"
          :aria-pressed="editing_id === set.id"
          @click="editing_id = set.id"
        >
          <span>{{ set.name }}</span>
          <span class="iw-tab-count">{{ set.sizes.length }}</span>
        </button>
      </div>
      <span class="iw-toolbar-spacer" />
      <div v-if="editing !== null" class="iw-row">
        <AppButton
          :label="t('settings.size_sets.duplicate')"
          :icon="Copy"
          variant="soft"
          size="sm"
          @click="add_set(editing)"
        />
        <AppButton
          :label="t('settings.size_sets.remove')"
          :icon="Trash2"
          variant="destructive"
          size="sm"
          @click="remove_set"
        />
      </div>
    </div>

    <div v-if="editing !== null" class="iw-grid-asymmetric">
      <div class="iw-stack iw-stack--sm">
        <div class="iw-field">
          <div class="iw-row iw-row--between">
            <label class="iw-label" for="iw-size-set-name-input">{{
              t("settings.size_sets.name_label")
            }}</label>
            <span class="iw-hint iw-num">
              {{ t("settings.size_sets.count_label", { count: editing.sizes.length }) }}
            </span>
          </div>
          <AppInput
            id="iw-size-set-name-input"
            v-model="name_draft"
            data-testid="size-set-name-input"
            @blur="save_name"
          />
        </div>

        <fieldset
          class="grid grid-cols-[repeat(auto-fill,minmax(144px,1fr))] gap-2.5 border-0 p-0"
          data-testid="size-set-sizes"
        >
          <legend class="iw-sr-only">{{ t("settings.size_sets.sizes_label") }}</legend>
          <button
            v-for="size in listed_sizes"
            :key="`${size.width}x${size.height}`"
            type="button"
            role="checkbox"
            :aria-checked="is_chosen(size)"
            :disabled="is_chosen(size) && editing.sizes.length === 1"
            class="flex min-h-[48px] items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors"
            :class="
              is_chosen(size)
                ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
                : 'border-[var(--iw-hairline)] bg-[var(--iw-sunken)] hover:border-[var(--iw-border-hover)] hover:bg-[var(--iw-raised)]'
            "
            @click="toggle_size(size, !is_chosen(size))"
          >
            <span class="grid h-[26px] w-[26px] shrink-0 place-items-center" aria-hidden="true">
              <span
                class="rounded-[4px] border-[1.5px]"
                :class="
                  is_chosen(size)
                    ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
                    : 'border-[var(--iw-text-muted)] bg-[var(--iw-hover)]'
                "
                :style="glyph_style(size)"
              />
            </span>
            <span class="flex min-w-0 flex-col gap-0.5">
              <span
                class="iw-mono whitespace-nowrap text-[12px] font-semibold text-[var(--iw-text)]"
              >
                {{ size.width }}×{{ size.height }}
              </span>
              <span
                class="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--iw-text-muted)]"
              >
                <span>{{ ratio_label(size) }}</span>
                <span
                  v-if="size.width * size.height > FREE_PIXELS"
                  class="font-semibold text-[var(--iw-warning)]"
                >
                  {{ t("settings.size_sets.costs_anlas") }}
                </span>
              </span>
            </span>
          </button>
        </fieldset>
      </div>

      <div
        class="flex flex-col gap-3.5 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
      >
        <div class="iw-row iw-row--between">
          <span class="iw-label">{{ t("settings.size_sets.add_custom") }}</span>
          <span
            class="iw-badge iw-badge--pill iw-mono"
            :class="custom_is_free ? 'iw-badge--success' : 'iw-badge--warning'"
          >
            {{ ratio_label(custom_size) }} ·
            {{
              custom_is_free
                ? t("settings.size_sets.free_badge")
                : t("settings.size_sets.costs_anlas")
            }}
          </span>
        </div>

        <ImageSizeField v-model="custom_size" />

        <div class="flex justify-end">
          <AppButton
            :label="t('settings.size_sets.add_custom')"
            :icon="Plus"
            variant="soft"
            size="sm"
            :disabled="is_chosen(custom_size) || editing.sizes.length >= 16"
            @click="add_custom"
          />
        </div>

        <hr class="iw-divider" />

        <div class="iw-stack iw-stack--xs">
          <span class="iw-hint">{{ t("settings.size_sets.active_chips_hint") }}</span>
          <div class="iw-row">
            <button
              v-for="size in editing.sizes"
              :key="`chip-${size.width}x${size.height}`"
              type="button"
              class="iw-chip iw-chip--tag is-active"
              :disabled="editing.sizes.length === 1"
              :aria-label="`${size.width}×${size.height}`"
              @click="toggle_size(size, false)"
            >
              <span class="iw-mono text-[12px]">{{ size.width }}×{{ size.height }}</span>
              <AppIcon :icon="X" :size="12" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </SectionCard>
</template>
