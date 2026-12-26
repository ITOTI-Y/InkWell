<script setup lang="ts">
import { computed, useSlots } from "vue";

type BadgeVariant = "default" | "accent" | "success" | "warning" | "error";

const props = withDefaults(
  defineProps<{
    readonly title: string;
    readonly subtitle?: string | undefined;
    readonly badge?: string | undefined;
    readonly badgeVariant?: BadgeVariant;
  }>(),
  {
    subtitle: undefined,
    badge: undefined,
    badgeVariant: "default",
  },
);

const slots = useSlots();

const badge_class = computed(() => {
  if (props.badgeVariant === "accent") return "iw-badge--accent";
  if (props.badgeVariant === "success") return "iw-badge--success";
  if (props.badgeVariant === "warning") return "iw-badge--warning";
  if (props.badgeVariant === "error") return "iw-badge--error";
  return undefined;
});
</script>

<template>
  <header class="iw-page-head">
    <div class="iw-page-head-main">
      <div class="iw-page-title-row">
        <h1 class="iw-page-title">{{ title }}</h1>
        <span v-if="badge" class="iw-badge iw-badge--pill" :class="badge_class">{{ badge }}</span>
        <slot name="badges" />
      </div>
      <p v-if="subtitle" class="iw-page-desc">{{ subtitle }}</p>
    </div>
    <div v-if="slots.actions" class="iw-page-actions">
      <slot name="actions" />
    </div>
  </header>
</template>
