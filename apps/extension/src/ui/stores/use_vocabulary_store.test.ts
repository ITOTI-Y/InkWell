import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CustomVocabularyTag, VocabularyCapability } from "../contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../controllers/unavailable_capabilities.js";
import {
  DELETION_UNDO_MS,
  useStudioRuntimeStore,
  useToastStore,
  useVocabularyStore,
} from "./index.js";

function tag(name: string): CustomVocabularyTag {
  return {
    tag: name,
    category: "general",
    zh: name,
    aliases: [],
    notes: "",
    updated_at: "2026-01-01T00:00:00Z",
  };
}

function setup(overrides: Partial<VocabularyCapability> = {}) {
  const base = create_unavailable_capabilities();
  const delete_custom_tag = vi.fn(() => Promise.resolve());
  useStudioRuntimeStore().bind({
    ...base,
    vocabulary: {
      ...base.vocabulary,
      installed: () => Promise.resolve(null),
      list_custom_tags: () => Promise.resolve([tag("a"), tag("b")]),
      upsert_custom_tag: (draft) => Promise.resolve({ ...tag(draft.tag), zh: draft.zh }),
      delete_custom_tag,
      ...overrides,
    },
  });
  return { vocabulary: useVocabularyStore(), delete_custom_tag };
}

beforeEach(() => {
  vi.useFakeTimers();
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useVocabularyStore", () => {
  it("deletes tags only after the undo time, and Undo brings them back", async () => {
    const { vocabulary, delete_custom_tag } = setup();
    const toast = useToastStore();
    await vocabulary.load_custom_tags();
    vocabulary.remove_custom_tags(["a"]);
    await vocabulary.load_custom_tags();
    expect(vocabulary.custom_tags.map((item) => item.tag)).toEqual(["b"]);

    toast.undo_deletion(toast.toasts[0]?.id ?? "");
    expect(vocabulary.custom_tags.map((item) => item.tag)).toEqual(["a", "b"]);
    await vi.advanceTimersByTimeAsync(DELETION_UNDO_MS);
    expect(delete_custom_tag).not.toHaveBeenCalled();
  });

  it("does not delete a tag that was saved again before its deletion was due", async () => {
    const { vocabulary, delete_custom_tag } = setup();
    await vocabulary.load_custom_tags();
    vocabulary.remove_custom_tags(["a", "b"]);
    await vocabulary.upsert_custom_tag({ tag: "a", category: "general", zh: "new" });
    await vi.advanceTimersByTimeAsync(DELETION_UNDO_MS);
    expect(delete_custom_tag.mock.calls).toEqual([["b"]]);
    expect(vocabulary.custom_tags.map((item) => item.zh)).toEqual(["new"]);
  });

  it("refuses a second import and keeps the state of the first", async () => {
    let finish: () => void = () => {};
    const { vocabulary } = setup({
      sync_community_source: (_sources, on_progress) => {
        on_progress?.({ phase: "indexing" });
        return new Promise((resolve) => {
          finish = () => {
            resolve({ status: "updated", downloaded: 1, unchanged: 0 });
          };
        });
      },
    });
    const first = vocabulary.sync_community_source([
      { id: "s1", url: "https://example.com/a.csv", format: "csv" },
    ]);
    await expect(vocabulary.import_csv_or_jsonl(new Blob())).rejects.toMatchObject({
      code: "vocabulary_import_busy",
    });
    expect(vocabulary.importing).toBe(true);
    expect(vocabulary.syncing_source_id).toBe("s1");
    expect(vocabulary.import_progress).toEqual({ phase: "indexing" });
    finish();
    await first;
    expect(vocabulary.importing).toBe(false);
  });
});
