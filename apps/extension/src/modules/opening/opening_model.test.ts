import { describe, expect, it } from "vitest";

import {
  change_description,
  empty_state,
  settle_interrupted,
  type OpeningDraftPayload,
} from "./opening_model.js";

describe("change_description", () => {
  it("replaces the description and marks every step that has a result as stale", () => {
    const draft = {
      description: "old",
      states: [
        { ...empty_state(), status: "done" },
        { ...empty_state(), status: "asking" },
        empty_state(),
      ],
    } as unknown as OpeningDraftPayload;

    change_description(draft, "new");

    expect(draft.description).toBe("new");
    expect(draft.states.map((state) => state.status)).toEqual(["stale", "asking", "pending"]);
  });
});

describe("settle_interrupted", () => {
  it("lets a step whose request never finished be continued, and keeps an open question", () => {
    const question = { text: "q", why: "", multiple: false, options: [] };
    const entry = { id: "e", title: "t", constant: true, keys: [], content: "c" };
    const draft = {
      states: [
        { ...empty_state(), status: "asking" },
        { ...empty_state(), status: "asking", entries: [entry] },
        { ...empty_state(), status: "asking", question },
        { ...empty_state(), status: "done", entries: [entry] },
      ],
    } as unknown as OpeningDraftPayload;

    settle_interrupted(draft);

    expect(draft.states.map((state) => state.status)).toEqual([
      "pending",
      "stale",
      "asking",
      "done",
    ]);
  });
});
