<script setup lang="ts">
import {
  PopoverContent,
  PopoverPositioner,
  PopoverRoot,
  PopoverTrigger,
} from "@ark-ui/vue/popover";
import { computed, inject } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import { drop_undefined } from "./_prop_utils.js";

type Side = "top" | "right" | "bottom" | "left";
type Align = "start" | "center" | "end";

const props = withDefaults(
  defineProps<{
    readonly open?: boolean | undefined;
    readonly side?: Side;
    readonly align?: Align;
    readonly offset?: number;
    readonly modal?: boolean;
    readonly autoFocus?: boolean;
    readonly closeOnInteractOutside?: boolean;
    readonly contentClass?: string | undefined;
    readonly contentTestId?: string | undefined;
  }>(),
  {
    open: undefined,
    side: "bottom",
    align: "end",
    offset: 6,
    modal: false,
    autoFocus: true,
    closeOnInteractOutside: true,
    contentClass: undefined,
    contentTestId: undefined,
  },
);

const emit = defineEmits<{
  "update:open": [value: boolean];
}>();

const portal_target = inject(PORTAL_TARGET_KEY, undefined);

const placement = computed(() =>
  props.align === "center" ? props.side : (`${props.side}-${props.align}` as const),
);

const root_props = computed(() => drop_undefined({ open: props.open }));

function handle_open_change(value: boolean): void {
  emit("update:open", value);
}
</script>

<template>
  <PopoverRoot
    v-bind="root_props"
    :modal="modal"
    :auto-focus="autoFocus"
    :close-on-interact-outside="closeOnInteractOutside"
    :positioning="{ placement, gutter: offset }"
    lazy-mount
    unmount-on-exit
    @update:open="handle_open_change"
  >
    <PopoverTrigger as-child>
      <slot name="trigger" />
    </PopoverTrigger>
    <Teleport :to="portal_target" :disabled="!portal_target">
      <PopoverPositioner class="iw-popover-positioner">
        <PopoverContent
          class="iw-popover-content"
          :class="contentClass"
          :data-testid="contentTestId"
        >
          <slot />
        </PopoverContent>
      </PopoverPositioner>
    </Teleport>
  </PopoverRoot>
</template>
