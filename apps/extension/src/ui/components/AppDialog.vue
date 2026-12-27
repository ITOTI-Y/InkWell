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
import { X } from "lucide-vue-next";
import { computed, inject, useSlots } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import AppIcon from "./AppIcon.vue";

const props = withDefaults(
  defineProps<{
    readonly open: boolean;
    readonly title: string;
    readonly description?: string | undefined;
    readonly closeLabel: string;
    /** Room for side-by-side layouts on desktop screens. */
    readonly wide?: boolean;
    readonly size?: "sm" | "md" | "lg";
    readonly closeOnInteractOutside?: boolean;
    readonly closeOnEscape?: boolean;
  }>(),
  {
    description: undefined,
    wide: false,
    size: "md",
    closeOnInteractOutside: true,
    closeOnEscape: true,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const slots = useSlots();
const portal_target = inject(PORTAL_TARGET_KEY, undefined);

const dialog_size_class = computed(() => {
  if (props.wide || props.size === "lg") {
    return "iw-dialog--lg";
  }
  if (props.size === "sm") {
    return "iw-dialog--sm";
  }
  return undefined;
});

function is_in_child_overlay(event: Event): boolean {
  const detail = (event as CustomEvent<{ originalEvent?: Event } | null>).detail;
  const original = detail?.originalEvent ?? event;
  const path = typeof original.composedPath === "function" ? original.composedPath() : [];
  return path.some((node) => {
    if (!(node instanceof HTMLElement)) {
      return false;
    }
    const scope = node.dataset.scope;
    return (
      scope === "popover" ||
      scope === "select" ||
      scope === "combobox" ||
      scope === "menu" ||
      node.classList.contains("iw-toast-stack") ||
      node.dataset.testid === "prompt-tag-list"
    );
  });
}

function handle_interact_outside(event: Event): void {
  if (is_in_child_overlay(event)) {
    event.preventDefault();
  }
}

function handle_open_change(value: boolean): void {
  emit("update:open", value);
}
</script>

<template>
  <DialogRoot
    :open="open"
    :close-on-interact-outside="closeOnInteractOutside"
    :close-on-escape="closeOnEscape"
    lazy-mount
    unmount-on-exit
    @update:open="handle_open_change"
    @pointer-down-outside="handle_interact_outside"
    @interact-outside="handle_interact_outside"
  >
    <Teleport :to="portal_target" :disabled="!portal_target">
      <DialogBackdrop class="iw-dialog-backdrop" />
      <DialogPositioner class="iw-dialog-positioner">
        <DialogContent
          class="iw-dialog"
          :class="dialog_size_class"
          :data-wide="wide || size === 'lg' ? '' : undefined"
        >
          <span class="iw-sheet-handle" aria-hidden="true" />
          <header class="iw-dialog-head">
            <DialogTitle class="iw-dialog-title">{{ title }}</DialogTitle>
            <DialogCloseTrigger class="iw-icon-btn iw-icon-btn--sm" :aria-label="closeLabel">
              <AppIcon :icon="X" :size="18" />
            </DialogCloseTrigger>
          </header>
          <DialogDescription v-if="description" class="iw-dialog-desc">
            {{ description }}
          </DialogDescription>
          <div class="iw-dialog-body">
            <slot />
          </div>
          <footer v-if="slots.footer" class="iw-dialog-foot">
            <slot name="footer" />
          </footer>
        </DialogContent>
      </DialogPositioner>
    </Teleport>
  </DialogRoot>
</template>
