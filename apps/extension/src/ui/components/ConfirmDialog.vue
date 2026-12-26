<script setup lang="ts">
import {
  DialogBackdrop,
  DialogCloseTrigger,
  DialogContent,
  DialogDescription,
  DialogPositioner,
  DialogRoot,
  DialogTitle,
} from "@ark-ui/vue/dialog";
import { LoaderCircle } from "lucide-vue-next";
import { inject, ref } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import AppIcon from "./AppIcon.vue";

/** The confirm button is a plain button so callers close via `update:open` only after async work settles. */
withDefaults(
  defineProps<{
    readonly open: boolean;
    readonly title: string;
    readonly description: string;
    readonly confirmLabel: string;
    readonly cancelLabel: string;
    readonly pending?: boolean;
    readonly destructive?: boolean;
  }>(),
  {
    pending: false,
    destructive: true,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
  confirm: [];
}>();

const portal_target = inject(PORTAL_TARGET_KEY, undefined);
const cancel_button = ref<HTMLButtonElement | null>(null);

function handle_open_change(value: boolean): void {
  emit("update:open", value);
}

function handle_confirm(): void {
  emit("confirm");
}
</script>

<template>
  <DialogRoot
    :open="open"
    role="alertdialog"
    :close-on-interact-outside="false"
    :close-on-escape="true"
    :initial-focus-el="() => cancel_button"
    lazy-mount
    unmount-on-exit
    @update:open="handle_open_change"
  >
    <Teleport :to="portal_target" :disabled="!portal_target">
      <DialogBackdrop class="iw-dialog-backdrop" />
      <DialogPositioner class="iw-dialog-positioner">
        <DialogContent class="iw-dialog iw-dialog--sm">
          <span class="iw-sheet-handle" aria-hidden="true" />
          <header class="iw-dialog-head">
            <DialogTitle class="iw-dialog-title">{{ title }}</DialogTitle>
          </header>
          <DialogDescription class="iw-dialog-desc">
            {{ description }}
          </DialogDescription>
          <footer class="iw-dialog-foot">
            <DialogCloseTrigger as-child>
              <button ref="cancel_button" type="button" class="iw-btn" :disabled="pending">
                {{ cancelLabel }}
              </button>
            </DialogCloseTrigger>
            <button
              type="button"
              class="iw-btn"
              :class="destructive ? 'iw-btn--danger' : 'iw-btn--primary'"
              :disabled="pending"
              :aria-busy="pending"
              :aria-label="confirmLabel"
              @click="handle_confirm"
            >
              <span
                class="iw-btn-content"
                :class="{ 'iw-btn-content--pending': pending }"
                aria-hidden="true"
              >
                <span class="iw-btn-label">{{ confirmLabel }}</span>
              </span>
              <span v-if="pending" class="iw-btn-spinner" aria-hidden="true">
                <AppIcon :icon="LoaderCircle" :size="16" />
              </span>
            </button>
          </footer>
        </DialogContent>
      </DialogPositioner>
    </Teleport>
  </DialogRoot>
</template>
