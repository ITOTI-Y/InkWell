import { afterEach, describe, expect, it, vi } from "vitest";

import { create_shadow_root } from "./create_shadow_root.js";
import { is_typing, on_page_keydown } from "./keyboard.js";

function press(target: EventTarget, key: string): void {
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true }));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("keys pressed in the studio", () => {
  it("do not reach SillyTavern's listeners but reach the studio's own exactly once", () => {
    const surface = create_shadow_root(document, "");
    const input = document.createElement("input");
    surface.app_element.append(input);
    const host_listener = vi.fn();
    document.addEventListener("keydown", host_listener);
    const typed: boolean[] = [];
    const stop = on_page_keydown((event) => typed.push(is_typing(event)));

    press(input, "ArrowRight");
    expect(host_listener).not.toHaveBeenCalled();
    expect(typed).toEqual([true]);

    press(document.body, "ArrowRight");
    expect(host_listener).toHaveBeenCalledOnce();
    expect(typed).toEqual([true, false]);

    stop();
    document.removeEventListener("keydown", host_listener);
    surface.remove();
  });
});
