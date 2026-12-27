const studio_handlers = new Set<(event: KeyboardEvent) => void>();

/** True while an input method is choosing characters; Enter and Escape then belong to it. */
export function is_composing(event: KeyboardEvent): boolean {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- Safari ends the composition before this keydown
  return event.isComposing || event.keyCode === 229;
}

/** The element the key was typed into. Outside the shadow root `event.target` is only its host. */
export function key_target(event: KeyboardEvent): HTMLElement | null {
  const target = event.composedPath()[0];
  return target instanceof HTMLElement ? target : null;
}

export function is_typing(event: KeyboardEvent): boolean {
  const target = key_target(event);
  return (
    target !== null &&
    (target.matches("input, textarea, select") || target.closest("[contenteditable=true]") !== null)
  );
}

/**
 * SillyTavern listens on `document` and cannot see that a field inside the shadow root has focus,
 * so an arrow key typed there would switch the last reply. Keys pressed in the studio stop here.
 */
export function keep_keys_in_studio(host_element: HTMLElement): void {
  for (const type of ["keydown", "keypress", "keyup"] as const) {
    host_element.addEventListener(type, (event) => {
      event.stopPropagation();
      if (type === "keydown") {
        for (const handler of [...studio_handlers]) {
          handler(event);
        }
      }
    });
  }
}

/** Page-wide keys, whether the focus is inside the studio or on the page. Returns the unsubscribe. */
export function on_page_keydown(handler: (event: KeyboardEvent) => void): () => void {
  studio_handlers.add(handler);
  window.addEventListener("keydown", handler);
  return () => {
    studio_handlers.delete(handler);
    window.removeEventListener("keydown", handler);
  };
}
