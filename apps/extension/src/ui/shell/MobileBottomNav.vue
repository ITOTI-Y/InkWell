<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../components/AppIcon.vue";
import type { StudioRoute } from "../contracts/view_models.js";
import { route_label, STUDIO_ROUTES } from "./route_nav.js";

const props = defineProps<{
  route: StudioRoute;
}>();

const emit = defineEmits<{
  select: [route: StudioRoute];
}>();

const { t } = useI18n();

const items = computed(() =>
  STUDIO_ROUTES.map((item) => ({ ...item, label: route_label(t, item.route) })),
);
</script>

<template>
  <nav class="iw-mobile-nav" data-testid="studio-bottom-nav" :aria-label="t('app.name')">
    <button
      v-for="item in items"
      :key="item.route"
      type="button"
      class="iw-mobile-nav-item"
      :class="item.route === props.route && 'is-active'"
      :data-selected="item.route === props.route"
      :aria-current="item.route === props.route ? 'page' : undefined"
      @click="emit('select', item.route)"
    >
      <span class="iw-mobile-nav-pill" aria-hidden="true">
        <AppIcon :icon="item.icon" :size="19" />
      </span>
      <span class="max-w-full truncate">{{ item.label }}</span>
    </button>
  </nav>
</template>
