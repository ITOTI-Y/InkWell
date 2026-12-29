import { afterEach, describe, expect, it, vi } from "vitest";

import { copy_text } from "./clipboard.js";

function refuse_clipboard(): void {
  vi.stubGlobal("navigator", {
    clipboard: {
      writeText: () =>
        Promise.reject(new DOMException("Write permission denied.", "NotAllowedError")),
    },
  });
}

function answer_copy_command(copied: boolean): string[] {
  const selected: string[] = [];
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: () => {
      selected.push(document.querySelector("textarea")?.value ?? "");
      return copied;
    },
  });
  return selected;
}

describe("copy_text", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, "execCommand");
  });

  it("copies a selected text field when the browser refuses the clipboard", async () => {
    refuse_clipboard();
    const selected = answer_copy_command(true);

    await copy_text("masterpiece");

    expect(selected).toEqual(["masterpiece"]);
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("reports copy_blocked when the text field cannot be copied either", async () => {
    refuse_clipboard();
    answer_copy_command(false);

    await expect(copy_text("masterpiece")).rejects.toMatchObject({ code: "copy_blocked" });
  });
});
