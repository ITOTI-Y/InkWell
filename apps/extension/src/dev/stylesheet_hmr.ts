import { update_shadow_root_stylesheet } from "../ui/create_shadow_root.js";
import { FIRST_PARTY_STYLESHEET } from "../ui/styles/runtime_stylesheet.js";

/**
 * Accepts `runtime_stylesheet.ts` updates so a CSS edit reaches the Shadow Root's `<style>` and
 * the document `@property` bridge instead of triggering a full reload.
 */

type StylesheetListener = (stylesheet: string) => void;

const listeners = new Set<StylesheetListener>();

export const INITIAL_STYLESHEET = FIRST_PARTY_STYLESHEET;

export function subscribe_stylesheet(listener: StylesheetListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

if (import.meta.hot) {
  import.meta.hot.accept("../ui/styles/runtime_stylesheet.js", (updated) => {
    const next = (updated as { FIRST_PARTY_STYLESHEET?: string } | undefined)
      ?.FIRST_PARTY_STYLESHEET;
    if (next === undefined) {
      return;
    }
    for (const listener of listeners) {
      listener(next);
    }
  });
}

export function bind_shadow_root_stylesheet(shadow_root: ShadowRoot): () => void {
  return subscribe_stylesheet((stylesheet) => {
    update_shadow_root_stylesheet(shadow_root, stylesheet);
  });
}
