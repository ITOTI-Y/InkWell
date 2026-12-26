<script setup lang="ts">
import { onBeforeUnmount, provide } from "vue";

import { PORTAL_TARGET_KEY, SHADOW_ROOT_KEY } from "../contracts/portal_keys.js";
import { install_popup_scroll_lock } from "./popup_scroll_lock.js";

const props = defineProps<{
  /** Portals under this subtree render into the Shadow Root's portal element, never `document.body`. */
  portalTarget: HTMLElement;
  /** Optional ShadowRoot (or Document fallback) provided to CodeMirror 6 and Ark UI descendants. */
  shadowRoot?: ShadowRoot | Document;
}>();

if (props.portalTarget === document.body) {
  throw new Error(
    "PortalProvider must never receive document.body as the portal target -- pass the Shadow " +
      'Root\'s dedicated [data-shadow-role="portal"] element instead.',
  );
}

provide(PORTAL_TARGET_KEY, props.portalTarget);
if (props.shadowRoot !== undefined) {
  provide(SHADOW_ROOT_KEY, props.shadowRoot);
} else {
  const root = props.portalTarget.getRootNode();
  provide(
    SHADOW_ROOT_KEY,
    root.nodeType === 11 || root.nodeType === 9 ? (root as ShadowRoot | Document) : document,
  );
}
onBeforeUnmount(install_popup_scroll_lock(props.portalTarget));
</script>

<template>
  <slot />
</template>
