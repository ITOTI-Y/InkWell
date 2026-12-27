<script setup lang="ts">
import {
  DialogBackdrop,
  DialogCloseTrigger,
  DialogContent,
  DialogPositioner,
  DialogRoot,
  DialogTitle,
} from "@ark-ui/vue/dialog";
import { X } from "lucide-vue-next";
import { inject, ref } from "vue";
import { useI18n } from "vue-i18n";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import AppIcon from "./AppIcon.vue";
import { keep_open_for_toasts } from "./keep_open_for_toasts.js";

defineProps<{
  readonly src: string;
  readonly alt: string;
  readonly imageClass?: string | undefined;
}>();

const { t } = useI18n();
const open = ref(false);
const portal_target = inject(PORTAL_TARGET_KEY, undefined);
</script>

<template>
  <button
    type="button"
    class="iw-zoom-trigger"
    :aria-label="`${t('common.actions.enlarge')}: ${alt}`"
    @click="open = true"
  >
    <img :src="src" :alt="alt" :class="imageClass" />
  </button>
  <DialogRoot
    v-model:open="open"
    lazy-mount
    unmount-on-exit
    @interact-outside="keep_open_for_toasts"
  >
    <Teleport v-if="open" :to="portal_target" :disabled="!portal_target">
      <DialogBackdrop class="iw-dialog-backdrop" @click="open = false" />
      <DialogPositioner class="iw-dialog-positioner">
        <DialogContent class="iw-zoom-content" @click="open = false">
          <DialogTitle class="iw-sr-only">{{ alt }}</DialogTitle>
          <img :src="src" :alt="alt" class="iw-zoom-image" />
          <DialogCloseTrigger class="iw-zoom-close" :aria-label="t('common.actions.close')">
            <AppIcon :icon="X" :size="18" />
          </DialogCloseTrigger>
        </DialogContent>
      </DialogPositioner>
    </Teleport>
  </DialogRoot>
</template>
