import { describe, expect, it } from "vitest";

import { join_keys, split_keys } from "./entry_keys.js";

describe("split_keys", () => {
  it("separates keywords at half-width, full-width and enumeration commas", () => {
    expect(split_keys(" fog, 雾，港口、fog,, ", [])).toEqual(["fog", "雾", "港口"]);
  });

  it("keeps a regular expression whole", () => {
    expect(split_keys("/a{1,2}/i, b, /[/,]x\\/y/", [])).toEqual(["/a{1,2}/i", "b", "/[/,]x\\/y/"]);
  });

  it("keeps the entry's own keys whole when another one is added", () => {
    const keys = ["Mist, the port", "/bad(,/", "lamp"];
    expect(split_keys(`${join_keys(keys)}, dusk`, keys)).toEqual([...keys, "dusk"]);
  });
});
