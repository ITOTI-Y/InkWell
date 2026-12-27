import { describe, expect, it } from "vitest";

import type { AssetRecordView } from "../assets/asset_types.js";
import { library_in_chat, read_character } from "./wardrobe_library.js";

function record(
  category: "character" | "outfit",
  id: string,
  payload: Record<string, unknown>,
): AssetRecordView {
  return {
    id,
    category,
    record_key: id,
    display_name: id,
    updated_at: "2026-10-28T00:00:00.000Z",
    payload,
  } as AssetRecordView;
}

describe("library_in_chat", () => {
  it("shows a global character's default outfit even when it was created in another chat", () => {
    const library = library_in_chat(
      {
        character: [
          record("character", "global-char", { chat_id: "", default_outfit_id: "first-outfit" }),
          record("character", "other-char", { chat_id: "chat-a", default_outfit_id: "a-outfit" }),
        ],
        outfit: [
          record("outfit", "first-outfit", { character_id: "global-char", chat_id: "chat-a" }),
          record("outfit", "variant", { character_id: "global-char", chat_id: "chat-a" }),
          record("outfit", "a-outfit", { character_id: "other-char", chat_id: "chat-a" }),
          record("outfit", "own", { character_id: "global-char", chat_id: "chat-b" }),
        ],
      },
      "chat-b",
    );

    expect(library.characters.map((character) => character.id)).toEqual(["global-char"]);
    expect(library.outfits.map((outfit) => outfit.id)).toEqual(["first-outfit", "own"]);
  });
});

describe("read_character", () => {
  it("splits aliases and tags at full-width commas too", () => {
    const character = read_character(
      record("character", "bai", { aliases: "小白，白露", hair: "long hair，white hair, bangs" }),
    );
    expect(character.aliases).toEqual(["小白", "白露"]);
    expect(character.appearance.hair).toEqual(["long hair", "white hair", "bangs"]);
  });

  it("reads the reference settings a character was saved with", () => {
    const character = read_character(
      record("character", "bai", {
        reference_image_sha256: "a",
        reference_send: 1,
        reference_mode: "precise",
        reference_precise_fidelity: 0.4,
        reference_precise_strength: 0.7,
        reference_img2img_noise: 3,
      }),
    );
    expect(character.reference).toEqual({
      image: "",
      image_sha256: "a",
      mode: "precise",
      precise_fidelity: 0.4,
      precise_strength: 0.7,
    });
  });
});
