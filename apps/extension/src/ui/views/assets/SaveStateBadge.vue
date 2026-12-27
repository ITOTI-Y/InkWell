<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import type { SaveState } from "./use_asset_category_panel.js";

const props = defineProps<{ readonly state: SaveState }>();

const { t } = useI18n();

const label = computed(() => {
  switch (props.state) {
    case "new":
      return t("assets.new_badge");
    case "dirty":
      return t("assets.unsaved_badge");
    case "saved":
      return t("assets.saved_badge");
    case "unchanged":
      return null;
  }
});
</script>

<template>
  <span
    v-if="label !== null"
    class="iw-badge iw-badge--pill"
    :class="state === 'saved' ? 'iw-badge--success' : 'iw-badge--warning'"
    data-testid="asset-save-state"
  >
    {{ label }}
  </span>
</template>
