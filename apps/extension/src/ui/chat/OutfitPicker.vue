<script setup lang="ts">
import type { Wearing } from "@tavern-canvas/contracts";
import { Shirt } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import {
  join_tags,
  split_tags,
  type WardrobeCharacter,
  type WardrobeOutfit,
} from "../../modules/wardrobe/wardrobe_library.js";
import AppIcon from "../components/AppIcon.vue";
import AppInput from "../components/AppInput.vue";
import AppSelect from "../components/AppSelect.vue";

const props = defineProps<{
  readonly character: WardrobeCharacter;
  readonly wearing: Wearing;
  readonly outfits: readonly WardrobeOutfit[];
}>();

const emit = defineEmits<{
  change: [wearing: Wearing];
}>();

const { t } = useI18n();
const NO_OUTFIT = "none";

const options = computed(() => [
  { value: NO_OUTFIT, label: t("chat.dialog.outfit_none") },
  ...props.outfits
    .filter((outfit) => outfit.character_id === null || outfit.character_id === props.character.id)
    .map((outfit) => ({ value: outfit.id, label: outfit.name })),
]);

const active_outfit_label = computed(() => {
  const active_id = props.wearing.outfit_id ?? NO_OUTFIT;
  return (
    options.value.find((option) => option.value === active_id)?.label ??
    t("chat.dialog.outfit_none")
  );
});

const conditions_draft = ref("");
watch(
  () => join_tags(props.wearing.conditions),
  (conditions) => {
    conditions_draft.value = conditions;
  },
  { immediate: true },
);

function choose(value: string): void {
  emit("change", {
    character_id: props.character.id,
    outfit_id: value === NO_OUTFIT ? null : value,
    overrides: {},
    conditions: props.wearing.conditions,
  });
}

function save_conditions(): void {
  const conditions = split_tags(conditions_draft.value);
  if (join_tags(conditions) !== join_tags(props.wearing.conditions)) {
    emit("change", { ...props.wearing, conditions: [...conditions] });
  }
}

function on_conditions_keydown(event: KeyboardEvent): void {
  if (event.key === "Enter") {
    event.preventDefault();
    save_conditions();
  }
}
</script>

<template>
  <div
    class="rounded-[12px] border border-[var(--iw-border-soft)] bg-[var(--iw-surface)] p-3 flex flex-col gap-2.5"
    data-testid="outfit-picker"
  >
    <div class="iw-row iw-row--between">
      <span class="iw-label text-[12.5px]">{{
        t("chat.dialog.outfit_label", { name: character.name })
      }}</span>
      <span class="iw-badge iw-badge--pill">
        <AppIcon :icon="Shirt" :size="13" />
        <span>{{ active_outfit_label }}</span>
      </span>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
      <AppSelect
        size="sm"
        :model-value="wearing.outfit_id ?? NO_OUTFIT"
        :options="options"
        :placeholder="t('chat.dialog.outfit_label', { name: character.name })"
        :aria-label="t('chat.dialog.outfit_label', { name: character.name })"
        @update:model-value="choose"
      />
      <AppInput
        v-model="conditions_draft"
        size="sm"
        :placeholder="t('chat.dialog.outfit_conditions')"
        :aria-label="t('chat.dialog.outfit_conditions')"
        @blur="save_conditions"
        @keydown="on_conditions_keydown"
      />
    </div>
  </div>
</template>
