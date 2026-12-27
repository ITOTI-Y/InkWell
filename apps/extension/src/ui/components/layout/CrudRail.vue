<script setup lang="ts">
import { ArrowDown, ArrowUp, Plus, Search } from "lucide-vue-next";
import { computed, useSlots } from "vue";
import { useI18n } from "vue-i18n";

import AppCheckbox from "../AppCheckbox.vue";
import AppIcon from "../AppIcon.vue";
import AppInput from "../AppInput.vue";

export interface CrudRailItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly badge?: string | undefined;
  readonly thumbnail?: string | undefined;
  readonly group?: string | undefined;
  readonly canMoveUp?: boolean;
  readonly canMoveDown?: boolean;
}

const props = withDefaults(
  defineProps<{
    readonly title: string;
    readonly items: readonly CrudRailItem[];
    readonly selectedId?: string | null;
    readonly checkedIds?: readonly string[];
    readonly selectable?: boolean;
    readonly searchable?: boolean;
    readonly searchQuery?: string;
    readonly searchPlaceholder?: string | undefined;
    readonly newLabel?: string | undefined;
    readonly reorderable?: boolean;
    readonly emptyText?: string | undefined;
    readonly moveUpLabel?: string;
    readonly moveDownLabel?: string;
  }>(),
  {
    selectedId: null,
    checkedIds: () => [],
    selectable: false,
    searchable: true,
    searchQuery: "",
    searchPlaceholder: undefined,
    newLabel: undefined,
    reorderable: false,
    emptyText: undefined,
    moveUpLabel: "Move up",
    moveDownLabel: "Move down",
  },
);

const emit = defineEmits<{
  "update:searchQuery": [value: string];
  select: [id: string];
  create: [];
  "toggle-check": [id: string, checked: boolean];
  move: [id: string, direction: "up" | "down"];
}>();

const slots = useSlots();
const { t } = useI18n();

const checked_set = computed(() => new Set(props.checkedIds));
const has_checked = computed(() => props.checkedIds.length > 0);

interface GroupedItems {
  readonly group: string | null;
  readonly items: readonly CrudRailItem[];
}

const grouped_items = computed<readonly GroupedItems[]>(() => {
  const has_groups = props.items.some((item) => item.group !== undefined && item.group !== "");
  if (!has_groups) {
    return [{ group: null, items: props.items }];
  }
  const map = new Map<string, CrudRailItem[]>();
  for (const item of props.items) {
    const key = item.group ?? "";
    map.set(key, [...(map.get(key) ?? []), item]);
  }
  return [...map.entries()].map(([group, items]) => ({
    group: group === "" ? null : group,
    items,
  }));
});

function handle_keydown(event: KeyboardEvent, item: CrudRailItem): void {
  if (!props.reorderable || !event.altKey) {
    return;
  }
  if (event.key === "ArrowUp" && item.canMoveUp !== false) {
    event.preventDefault();
    emit("move", item.id, "up");
  } else if (event.key === "ArrowDown" && item.canMoveDown !== false) {
    event.preventDefault();
    emit("move", item.id, "down");
  }
}
</script>

<template>
  <div class="iw-rail-head">
    <div class="iw-rail-title-row">
      <span class="iw-rail-label">{{ title }}</span>
      <div class="iw-row">
        <span class="iw-badge iw-badge--pill iw-num">{{ items.length }}</span>
        <button
          v-if="newLabel"
          type="button"
          class="iw-btn iw-btn--soft iw-btn--xs"
          @click="emit('create')"
        >
          <AppIcon :icon="Plus" :size="14" />
          <span>{{ newLabel }}</span>
        </button>
      </div>
    </div>

    <AppInput
      v-if="searchable"
      :model-value="searchQuery"
      type="search"
      size="sm"
      :leading-icon="Search"
      :placeholder="searchPlaceholder ?? t('common.actions.search')"
      :aria-label="searchPlaceholder ?? t('common.actions.search')"
      @update:model-value="(val) => emit('update:searchQuery', val)"
    />

    <div v-if="slots.filters" class="flex flex-col gap-2">
      <slot name="filters" />
    </div>

    <div
      v-if="has_checked && slots['batch-actions']"
      class="iw-toolbar rounded-[10px] bg-[var(--iw-accent-soft)] px-2.5 py-2"
    >
      <slot name="batch-actions" :count="checkedIds.length" />
    </div>
  </div>

  <div class="iw-rail-body" role="listbox" :aria-label="title">
    <div v-if="items.length === 0" class="iw-empty py-6 px-3 text-[12.5px]">
      <span>{{ emptyText ?? t("status.empty") }}</span>
    </div>

    <template v-for="bucket in grouped_items" :key="bucket.group ?? '__ungrouped__'">
      <div v-if="bucket.group" class="iw-rail-group-title">{{ bucket.group }}</div>

      <div
        v-for="(item, index) in bucket.items"
        :key="item.id"
        class="iw-rail-item"
        :class="selectedId === item.id && 'is-active'"
        role="option"
        :aria-selected="selectedId === item.id"
        tabindex="0"
        @click="emit('select', item.id)"
        @keydown.enter.self="emit('select', item.id)"
        @keydown="handle_keydown($event, item)"
      >
        <div v-if="selectable" class="shrink-0" @click.stop>
          <AppCheckbox
            :model-value="checked_set.has(item.id)"
            :label="item.title"
            label-hidden
            @update:model-value="(checked) => emit('toggle-check', item.id, checked)"
          />
        </div>

        <slot name="item-leading" :item="item">
          <div v-if="item.thumbnail" class="iw-rail-thumb">
            <img :src="item.thumbnail" :alt="item.title" />
          </div>
        </slot>

        <div class="iw-rail-item-main">
          <span class="iw-rail-item-title">{{ item.title }}</span>
          <span v-if="item.subtitle" class="iw-rail-item-sub">{{ item.subtitle }}</span>
        </div>

        <slot name="item-trailing" :item="item">
          <span v-if="item.badge" class="iw-badge iw-badge--pill max-w-[30%]" :title="item.badge">
            <span class="truncate">{{ item.badge }}</span>
          </span>
        </slot>

        <div v-if="reorderable" class="flex items-center gap-0.5 shrink-0" @click.stop>
          <button
            type="button"
            class="iw-icon-btn iw-icon-btn--sm"
            :aria-label="moveUpLabel"
            :disabled="item.canMoveUp === false || index === 0"
            @click="emit('move', item.id, 'up')"
          >
            <AppIcon :icon="ArrowUp" :size="13" />
          </button>
          <button
            type="button"
            class="iw-icon-btn iw-icon-btn--sm"
            :aria-label="moveDownLabel"
            :disabled="item.canMoveDown === false || index === bucket.items.length - 1"
            @click="emit('move', item.id, 'down')"
          >
            <AppIcon :icon="ArrowDown" :size="13" />
          </button>
        </div>
      </div>
    </template>
  </div>

  <div v-if="slots.footer" class="iw-rail-foot">
    <slot name="footer" />
  </div>
</template>
