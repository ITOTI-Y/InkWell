<script setup lang="ts">
import { BookOpen, LayoutTemplate, Sparkles } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import AppTabs, { type AppTabItem } from "../../components/AppTabs.vue";
import type { OpeningSection } from "./opening_section.js";

const props = withDefaults(
  defineProps<{
    readonly draftCount?: number | undefined;
    readonly bookCount?: number | undefined;
    readonly templateCount?: number | undefined;
  }>(),
  {
    draftCount: undefined,
    bookCount: undefined,
    templateCount: undefined,
  },
);

const section = defineModel<OpeningSection>({ required: true });

const { t } = useI18n();

const items = computed<readonly AppTabItem[]>(() => [
  {
    value: "build",
    label: t("opening.sections.build"),
    icon: Sparkles,
    count: props.draftCount,
  },
  {
    value: "books",
    label: t("opening.sections.books"),
    icon: BookOpen,
    count: props.bookCount,
  },
  {
    value: "templates",
    label: t("opening.sections.templates"),
    icon: LayoutTemplate,
    count: props.templateCount,
  },
]);

function choose(value: string): void {
  if (value === "build" || value === "books" || value === "templates") {
    section.value = value;
  }
}
</script>

<template>
  <AppTabs
    :model-value="section"
    :items="items"
    :aria-label="t('opening.sections.label')"
    bar
    @update:model-value="choose"
  />
</template>
