import { CodedError } from "../modules/failure.js";

function focused_element(): HTMLElement | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active instanceof HTMLElement ? active : null;
}

/** `navigator.clipboard` is missing on plain-HTTP pages and can be refused elsewhere; a selected text field is copied then. */
export async function copy_text(text: string): Promise<void> {
  const clipboard = navigator.clipboard as Clipboard | undefined;
  if (clipboard !== undefined) {
    try {
      await clipboard.writeText(text);
      return;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "NotAllowedError")) {
        throw error;
      }
    }
  }
  const focused = focused_element();
  const area = document.createElement("textarea");
  area.value = text;
  area.readOnly = true;
  area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  // An open dialog takes focus back from anything outside it.
  (focused?.parentElement ?? document.body).append(area);
  area.select();
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- the only way to copy without `navigator.clipboard`
  const copied = document.execCommand("copy");
  area.remove();
  focused?.focus();
  if (!copied) {
    throw new CodedError("copy_blocked", "The browser refused to copy the text");
  }
}
