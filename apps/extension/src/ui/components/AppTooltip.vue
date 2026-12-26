<script setup lang="ts">
import {
  TooltipContent,
  TooltipPositioner,
  TooltipRoot,
  TooltipTrigger,
} from "@ark-ui/vue/tooltip";
import { inject } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";

withDefaults(
  defineProps<{
    readonly content: string;
    readonly disabled?: boolean;
    readonly side?: "top" | "right" | "bottom" | "left";
    readonly delayDuration?: number;
  }>(),
  {
    disabled: false,
    side: "top",
    delayDuration: 300,
  },
);

const portal_target = inject(PORTAL_TARGET_KEY, undefined);
</script>

<template>
  <TooltipRoot
    :open-delay="delayDuration"
    :close-delay="100"
    :disabled="disabled"
    :positioning="{ placement: side, gutter: 6 }"
    lazy-mount
    unmount-on-exit
  >
    <TooltipTrigger as-child>
      <slot />
    </TooltipTrigger>
    <Teleport :to="portal_target" :disabled="!portal_target">
      <TooltipPositioner class="iw-tooltip-positioner">
        <TooltipContent class="iw-tooltip-content">
          {{ content }}
        </TooltipContent>
      </TooltipPositioner>
    </Teleport>
  </TooltipRoot>
</template>
