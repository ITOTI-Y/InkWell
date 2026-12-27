import { keep_keys_in_studio } from "./keyboard.js";
import { split_shadow_stylesheet } from "./styles/runtime_stylesheet.js";

export { PORTAL_TARGET_KEY } from "./contracts/portal_keys.js";

export const DOCUMENT_PROPERTIES_STYLE_ID = "tavern-canvas-tw-properties";
const FIRST_PARTY_STYLE_ATTR = "data-inkwell-stylesheet";

const active_shadow_roots_by_document = new WeakMap<Document, Set<ShadowRoot>>();

function sync_document_properties(document_: Document, properties_css: string): void {
  const existing = document_.getElementById(DOCUMENT_PROPERTIES_STYLE_ID);
  if (properties_css.trim() === "") {
    return;
  }
  if (existing) {
    if (existing.textContent !== properties_css) {
      existing.textContent = properties_css;
    }
    return;
  }
  const style_element = document_.createElement("style");
  style_element.id = DOCUMENT_PROPERTIES_STYLE_ID;
  style_element.textContent = properties_css;
  document_.head.append(style_element);
}

function register_shadow_host(document_: Document, shadow_root: ShadowRoot): void {
  let set = active_shadow_roots_by_document.get(document_);
  if (set === undefined) {
    set = new Set<ShadowRoot>();
    active_shadow_roots_by_document.set(document_, set);
  }
  set.add(shadow_root);
}

function unregister_shadow_host(document_: Document, shadow_root: ShadowRoot): void {
  const set = active_shadow_roots_by_document.get(document_);
  if (set === undefined) {
    return;
  }
  set.delete(shadow_root);
  if (set.size === 0) {
    document_.getElementById(DOCUMENT_PROPERTIES_STYLE_ID)?.remove();
    active_shadow_roots_by_document.delete(document_);
  }
}

export function update_shadow_root_stylesheet(shadow_root: ShadowRoot, stylesheet: string): void {
  const { shadow_css, document_properties_css } = split_shadow_stylesheet(stylesheet);
  const style_element =
    shadow_root.querySelector<HTMLStyleElement>(`style[${FIRST_PARTY_STYLE_ATTR}="first-party"]`) ??
    shadow_root.querySelector("style");
  if (style_element) {
    style_element.textContent = shadow_css;
  }
  sync_document_properties(shadow_root.ownerDocument, document_properties_css);
}

export interface ShadowRootSurface {
  readonly host_element: HTMLElement;
  readonly shadow_root: ShadowRoot;
  readonly app_element: HTMLElement;
  readonly portal_element: HTMLElement;
  remove(): void;
}

export function create_shadow_root(document_: Document, stylesheet: string): ShadowRootSurface {
  const previous_host = document_.getElementById("tavern-canvas-root");
  if (previous_host?.shadowRoot) {
    unregister_shadow_host(document_, previous_host.shadowRoot);
  }
  previous_host?.remove();

  const { shadow_css, document_properties_css } = split_shadow_stylesheet(stylesheet);

  const host_element = document_.createElement("div");
  host_element.id = "tavern-canvas-root";
  keep_keys_in_studio(host_element);
  const shadow_root = host_element.attachShadow({ mode: "open" });

  const style_element = document_.createElement("style");
  style_element.setAttribute(FIRST_PARTY_STYLE_ATTR, "first-party");
  style_element.textContent = shadow_css;
  shadow_root.append(style_element);

  const app_element = document_.createElement("div");
  app_element.dataset.shadowRole = "app";
  shadow_root.append(app_element);

  const portal_element = document_.createElement("div");
  portal_element.dataset.shadowRole = "portal";
  shadow_root.append(portal_element);

  document_.body.append(host_element);
  register_shadow_host(document_, shadow_root);
  sync_document_properties(document_, document_properties_css);

  return {
    host_element,
    shadow_root,
    app_element,
    portal_element,
    remove() {
      unregister_shadow_host(document_, shadow_root);
      host_element.remove();
    },
  };
}
