<script setup lang="ts">
import { computed, useSlots } from "vue";

const props = withDefaults(
  defineProps<{
    readonly title?: string | undefined;
    readonly subtitle?: string | undefined;
    readonly variant?: "default" | "tinted" | "sunken" | "glass";
    readonly flush?: boolean;
    readonly interactive?: boolean;
    readonly selected?: boolean;
  }>(),
  {
    title: undefined,
    subtitle: undefined,
    variant: "default",
    flush: false,
    interactive: false,
    selected: false,
  },
);

const slots = useSlots();

const has_header = computed(() => Boolean(props.title || props.subtitle || slots["header-action"]));

const card_classes = computed(() => [
  "iw-card",
  props.variant === "tinted" && "iw-card--tinted",
  props.variant === "sunken" && "iw-card--sunken",
  props.variant === "glass" && "iw-card--glass",
  props.flush && "iw-card--flush",
  props.interactive && "iw-card--interactive",
  props.selected && "iw-card--selected",
]);
</script>

<template>
  <section :class="card_classes">
    <header v-if="has_header" class="iw-card-head">
      <div class="iw-card-heading">
        <h2 v-if="title" class="iw-card-title">{{ title }}</h2>
        <p v-if="subtitle" class="iw-card-sub">{{ subtitle }}</p>
      </div>
      <div v-if="slots['header-action']" class="iw-card-actions">
        <slot name="header-action" />
      </div>
    </header>
    <div class="iw-card-body">
      <slot />
    </div>
    <footer v-if="slots.footer" class="iw-card-foot">
      <slot name="footer" />
    </footer>
  </section>
</template>
