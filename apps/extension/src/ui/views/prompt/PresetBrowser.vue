<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import { Plus, Search, Shuffle, Trash2 } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppInput from "../../components/AppInput.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import IconButton from "../../components/IconButton.vue";
import StateSurface from "../../components/StateSurface.vue";
import type { PromptPresetSummary } from "../../contracts/ui_capabilities.js";

const props = defineProps<{
  readonly presets: readonly PromptPresetSummary[];
  readonly selectedPresetId: Uuid | null;
  readonly loading: boolean;
  readonly hasError: boolean;
}>();

const emit = defineEmits<{
  select: [presetId: Uuid];
  "new-preset": [];
  "bulk-delete": [presetIds: Uuid[]];
}>();

const { t } = useI18n();
const query = ref("");
const bulk_selected = ref<Set<Uuid>>(new Set());
const bulk_delete_open = ref(false);

const surface_status = computed<"loading" | "empty" | "error" | "ready">(() => {
  if (props.loading) {
    return "loading";
  }
  if (props.hasError) {
    return "error";
  }
  return filtered.value.length === 0 ? "empty" : "ready";
});

const filtered = computed(() => {
  const needle = query.value.trim().toLowerCase();
  if (!needle) {
    return props.presets;
  }
  return props.presets.filter(
    (preset) =>
      preset.display_name.toLowerCase().includes(needle) ||
      (preset.group ?? "").toLowerCase().includes(needle),
  );
});

const groups = computed(() => {
  const map = new Map<string | null, PromptPresetSummary[]>();
  for (const preset of filtered.value) {
    const key = preset.group !== null && preset.group.trim() !== "" ? preset.group.trim() : null;
    const list = map.get(key) ?? [];
    list.push(preset);
    map.set(key, list);
  }
  return [...map.entries()].sort(([a], [b]) => {
    if (a === null) {
      return 1;
    }
    if (b === null) {
      return -1;
    }
    return a.localeCompare(b);
  });
});

/** Only ticked presets the list shows, so nothing hidden by the search is deleted. */
const checked_ids = computed(() =>
  filtered.value.filter((preset) => bulk_selected.value.has(preset.id)).map(({ id }) => id),
);

watch(
  () => props.presets,
  (presets) => {
    const present = new Set(presets.map(({ id }) => id));
    bulk_selected.value = new Set([...bulk_selected.value].filter((id) => present.has(id)));
  },
);

function toggle_bulk(preset_id: Uuid, checked: boolean): void {
  const next = new Set(bulk_selected.value);
  if (checked) {
    next.add(preset_id);
  } else {
    next.delete(preset_id);
  }
  bulk_selected.value = next;
}

function pick_random(group_presets: readonly PromptPresetSummary[]): void {
  if (group_presets.length === 0) {
    return;
  }
  const index = Math.floor(Math.random() * group_presets.length);
  const chosen = group_presets[index];
  if (chosen) {
    emit("select", chosen.id);
  }
}

function confirm_bulk_delete(): void {
  emit("bulk-delete", checked_ids.value);
  bulk_delete_open.value = false;
}
</script>

<template>
  <div class="flex flex-1 flex-col min-h-0 overflow-hidden" data-testid="preset-browser">
    <div class="iw-rail-head">
      <div class="iw-rail-title-row">
        <span class="iw-rail-label">{{ t("prompt.preset_browser.title") }}</span>
        <div class="iw-row gap-1.5">
          <span class="iw-badge iw-badge--pill iw-num">{{ filtered.length }}</span>
          <AppButton
            :label="t('prompt.preset_browser.new_preset_action')"
            :icon="Plus"
            variant="soft"
            size="xs"
            data-testid="new-preset"
            @click="emit('new-preset')"
          />
        </div>
      </div>

      <AppInput
        v-model="query"
        type="search"
        size="sm"
        :leading-icon="Search"
        :placeholder="t('prompt.preset_browser.search_placeholder')"
        :aria-label="t('prompt.preset_browser.search_placeholder')"
        data-testid="preset-search"
      />

      <div
        v-if="checked_ids.length > 0"
        class="iw-toolbar rounded-[10px] bg-[var(--iw-accent-soft)] px-2.5 py-2 justify-between"
      >
        <span class="iw-num text-[12px] font-semibold">
          {{ t("assets.selected_count", { n: checked_ids.length }) }}
        </span>
        <AppButton
          :label="t('prompt.preset_browser.bulk_delete_action')"
          :icon="Trash2"
          variant="destructive"
          size="xs"
          data-testid="bulk-delete-action"
          @click="bulk_delete_open = true"
        />
      </div>
    </div>

    <div class="iw-rail-body">
      <StateSurface
        :status="surface_status"
        :empty-title="
          props.presets.length === 0
            ? t('prompt.preset_browser.empty_title')
            : t('common.labels.no_match')
        "
        :empty-message="
          props.presets.length === 0 ? t('prompt.preset_browser.empty_description') : ''
        "
        :error-message="t('prompt.preset_browser.load_error')"
        min-height="140px"
      >
        <div v-for="[group_key, group_presets] in groups" :key="group_key ?? '__ungrouped__'">
          <div class="flex items-center justify-between gap-2 px-2 pt-2.5 pb-1">
            <span class="text-[11.5px] font-semibold text-[var(--iw-text-muted)]">
              {{ group_key ?? t("prompt.preset_browser.ungrouped_label") }} ({{
                group_presets.length
              }})
            </span>
            <span data-testid="random-group">
              <IconButton
                :icon="Shuffle"
                size="sm"
                :label="t('prompt.preset_browser.random_group_action')"
                @click="pick_random(group_presets)"
              />
            </span>
          </div>

          <ul class="list-none m-0 p-0 flex flex-col gap-0.5">
            <li
              v-for="preset in group_presets"
              :key="preset.id"
              class="iw-rail-item"
              :class="preset.id === props.selectedPresetId && 'is-active'"
              data-testid="preset-row"
            >
              <div class="shrink-0" @click.stop>
                <AppCheckbox
                  :model-value="bulk_selected.has(preset.id)"
                  :label="preset.display_name"
                  label-hidden
                  data-testid="preset-bulk-checkbox"
                  @update:model-value="(checked) => toggle_bulk(preset.id, checked)"
                />
              </div>
              <button
                type="button"
                class="flex-1 min-w-0 bg-transparent border-0 text-left p-0 text-inherit truncate cursor-pointer"
                data-testid="preset-select"
                @click="emit('select', preset.id)"
              >
                <span class="iw-rail-item-title block">{{ preset.display_name }}</span>
              </button>
            </li>
          </ul>
        </div>
      </StateSurface>
    </div>

    <ConfirmDialog
      :open="bulk_delete_open"
      :title="
        t(
          'prompt.preset_browser.bulk_delete_confirm_title',
          { n: checked_ids.length },
          checked_ids.length,
        )
      "
      :description="t('prompt.preset_browser.bulk_delete_confirm_description')"
      :confirm-label="t('confirmations.destructive.default_confirm_action')"
      :cancel-label="t('confirmations.destructive.default_cancel_action')"
      @update:open="(open) => (bulk_delete_open = open)"
      @confirm="confirm_bulk_delete"
    />
  </div>
</template>
