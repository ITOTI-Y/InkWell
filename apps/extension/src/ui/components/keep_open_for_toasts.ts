/** For a dialog's `interact-outside`: clicking a notification such as Undo leaves the dialog open. */
export function keep_open_for_toasts(event: Event): void {
  const { originalEvent } = (event as CustomEvent<{ readonly originalEvent: Event }>).detail;
  const on_toast = originalEvent
    .composedPath()
    .some((node) => node instanceof Element && node.classList.contains("iw-toast-stack"));
  if (on_toast) {
    event.preventDefault();
  }
}
