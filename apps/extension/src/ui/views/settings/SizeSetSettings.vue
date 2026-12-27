<script setup lang="ts">
import {
  MAX_CHAT_SIZE_SETS,
  type IllustrationSettings,
  type ImageSize,
  type SizeSet,
} from "@tavern-canvas/contracts";
import { Copy, Plus, Trash2, X } from "lucide-vue-next";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import { useSettingsStore, useToastStore } from "../../stores/index.js";
import ImageSizeField from "./ImageSizeField.vue";
import { FREE_PIXELS, ratio_label, SIZE_SET_CATALOG, snap_size } from "./image_size.js";

const props = defineProps<{
  readonly illustration: IllustrationSettings;
}>();

const emit = defineEmits<{
  update: [partial: Partial<IllustrationSettings>];
}>();

const { t } = useI18n();
const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));
const toast_store = useToastStore();
const settings_store = useSettingsStore();

const MAX_SETS = 20;
const MAX_NAME_LENGTH = 60;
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
  [() => editing.value?.id, () => editing.value?.name],
  ([, name]) => {
    name_draft.value = name ?? "";
  },
  { immediate: true },
);
const name_error = computed(() => {
  const name = name_draft.value.trim();
  if (name === "") {
    return t("errors.validation_required");
  }
  return name.length > MAX_NAME_LENGTH
    ? t("settings.size_sets.name_too_long", { max: MAX_NAME_LENGTH })
    : null;
});

const sets_full = computed(() => sets.value.length >= MAX_SETS);

function save_sets(next: readonly SizeSet[], extra: Partial<IllustrationSettings> = {}): void {
  emit("update", { size_sets: [...next], ...extra });
}

function replace_editing(patch: Partial<SizeSet>): void {
  const current = editing.value;
  if (current !== null) {
    save_sets(sets.value.map((set) => (set.id === current.id ? { ...set, ...patch } : set)));
  }
}

function copy_name(name: string): string {
  const added_length = t("settings.size_sets.copy_name", { name: "" }).length;
  return t("settings.size_sets.copy_name", {
    name: name.slice(0, MAX_NAME_LENGTH - added_length),
  });
}

function add_set(source: SizeSet | null): void {
  const set: SizeSet = {
    id: crypto.randomUUID(),
    name:
      source === null
        ? t("settings.size_sets.new_name", { n: sets.value.length + 1 })
        : copy_name(source.name),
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
  const index = sets.value.indexOf(current);
  const was_default = props.illustration.size_set_id === current.id;
  const chat_ids = Object.entries(props.illustration.size_set_by_chat)
    .filter(([, id]) => id === current.id)
    .map(([chat_id]) => chat_id);

  save_sets(
    sets.value.filter((set) => set.id !== current.id),
    {
      size_set_id: was_default ? null : props.illustration.size_set_id,
      size_set_by_chat: Object.fromEntries(
        Object.entries(props.illustration.size_set_by_chat).filter(([, id]) => id !== current.id),
      ),
    },
  );

  toast_store.push({
    title: t("settings.size_sets.deleted_toast", { name: current.name }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: () => {
        restore_set(current, index, was_default, chat_ids);
      },
    },
  });
}

/** Puts the set back into the stored settings, which may have changed since, even after this view closed. */
function restore_set(
  set: SizeSet,
  index: number,
  was_default: boolean,
  chat_ids: readonly string[],
): void {
  const stored = settings_store.settings?.illustration;
  if (stored === undefined) {
    return;
  }
  if (stored.size_sets.length >= MAX_SETS) {
    toast_store.error(t("settings.size_sets.limit_reached", { max: MAX_SETS }));
    return;
  }
  const by_chat = {
    ...Object.fromEntries(chat_ids.map((chat_id) => [chat_id, set.id])),
    ...stored.size_set_by_chat,
  };
  editing_id.value = set.id;
  void settings_store.update_illustration({
    size_sets: stored.size_sets.toSpliced(index, 0, set),
    size_set_id: stored.size_set_id ?? (was_default ? set.id : null),
    size_set_by_chat: Object.fromEntries(Object.entries(by_chat).slice(-MAX_CHAT_SIZE_SETS)),
  });
}

function save_name(): void {
  const name = name_draft.value.trim();
  if (name_error.value === null && name !== editing.value?.name) {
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
const snapped_custom = computed(() => snap_size(custom_size.value));
const custom_is_free = computed(
  () => snapped_custom.value.width * snapped_custom.value.height <= FREE_PIXELS,
);

function add_custom(): void {
  custom_size.value = snapped_custom.value;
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
        :disabled="sets_full"
        @click="add_set(null)"
      />
    </template>

    <p v-if="sets_full" class="iw-hint m-0">
      {{ t("settings.size_sets.limit_reached", { max: MAX_SETS }) }}
    </p>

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
          :disabled="sets_full"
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
            :invalid="name_error !== null"
            data-testid="size-set-name-input"
            @blur="save_name"
          />
          <p v-if="name_error" class="iw-field-error m-0" role="alert">{{ name_error }}</p>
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
            {{ ratio_label(snapped_custom) }} ·
            {{
              custom_is_free
                ? t("settings.size_sets.free_badge")
                : t("settings.size_sets.costs_anlas")
            }}
          </span>
        </div>

        <ImageSizeField v-model="custom_size" />
        <p
          v-if="
            snapped_custom.width !== custom_size.width ||
            snapped_custom.height !== custom_size.height
          "
          class="iw-hint m-0"
        >
          {{
            t("settings.size_sets.custom_snapped", {
              width: snapped_custom.width,
              height: snapped_custom.height,
            })
          }}
        </p>

        <div class="flex justify-end">
          <AppButton
            :label="t('settings.size_sets.add_custom')"
            :icon="Plus"
            variant="soft"
            size="sm"
            data-testid="size-set-add-custom"
            :disabled="is_chosen(snapped_custom) || editing.sizes.length >= 16"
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
