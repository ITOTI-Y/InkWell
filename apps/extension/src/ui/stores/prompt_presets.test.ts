import type { Uuid } from "@tavern-canvas/contracts";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  PromptPresetDraft,
  PromptPresetsCapability,
  PromptPresetSummary,
} from "../contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../controllers/unavailable_capabilities.js";
import { DELETION_UNDO_MS, useAssetsStore, useStudioRuntimeStore, useToastStore } from "./index.js";

const ID_A = "11111111-1111-4111-8111-111111111111" as Uuid;
const ID_B = "22222222-2222-4222-8222-222222222222" as Uuid;

function summary(id: Uuid, display_name: string): PromptPresetSummary {
  return { id, display_name, group: null, updated_at: "2026-01-01T00:00:00Z" };
}

function draft(id: Uuid | null, display_name: string): PromptPresetDraft {
  return {
    id,
    display_name,
    group: null,
    fixed_positive_prompt: "",
    fixed_negative_prompt: "",
    replacement_rules: [],
    regex_rules: [],
  };
}

function setup(overrides: Partial<PromptPresetsCapability> = {}) {
  const base = create_unavailable_capabilities();
  const remove = vi.fn(() => Promise.resolve());
  useStudioRuntimeStore().bind({
    ...base,
    prompt_presets: {
      ...base.prompt_presets,
      load_draft: (id) => Promise.resolve(draft(id, id === ID_A ? "A" : "B")),
      save_draft: (saved) => Promise.resolve(summary(saved.id ?? ID_B, saved.display_name)),
      remove,
      ...overrides,
    },
  });
  const assets = useAssetsStore();
  assets.set_prompt_presets([summary(ID_A, "A"), summary(ID_B, "B")]);
  return { assets, toast: useToastStore(), remove };
}

beforeEach(() => {
  vi.useFakeTimers();
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.useRealTimers();
});

describe("prompt presets in useAssetsStore", () => {
  it("undoes a deletion without touching the preset being edited", async () => {
    const { assets, toast } = setup();
    await assets.select_prompt_preset(ID_A);
    await assets.bulk_remove_prompt_presets([ID_A]);
    await assets.select_prompt_preset(ID_B);
    assets.update_prompt_draft({ fixed_positive_prompt: "edited" });

    toast.undo_deletion(toast.toasts[0]?.id ?? "");
    expect(assets.prompt_presets.map((preset) => preset.id)).toEqual([ID_A, ID_B]);
    expect(assets.selected_preset_id).toBe(ID_B);
    expect(assets.preset_draft?.fixed_positive_prompt).toBe("edited");
    expect(assets.preset_baseline?.id).toBe(ID_B);
  });

  it("reopens the deleted preset with its unsaved edits when nothing else is open", async () => {
    const { assets, toast } = setup();
    await assets.select_prompt_preset(ID_A);
    assets.update_prompt_draft({ fixed_positive_prompt: "edited" });
    await assets.bulk_remove_prompt_presets([ID_A]);
    expect(assets.preset_draft).toBeNull();

    toast.undo_deletion(toast.toasts[0]?.id ?? "");
    expect(assets.preset_draft?.fixed_positive_prompt).toBe("edited");
    expect(assets.preset_baseline?.fixed_positive_prompt).toBe("");
  });

  it("deletes a preset once, however often it is asked to", async () => {
    const { assets, toast, remove } = setup();
    await assets.bulk_remove_prompt_presets([ID_A]);
    await assets.bulk_remove_prompt_presets([ID_A]);
    expect(toast.toasts).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(DELETION_UNDO_MS);
    expect(remove).toHaveBeenCalledOnce();
  });

  it("keeps a saved preset open under its new id, with what was typed during the save", async () => {
    let finish: () => void = () => {};
    const { assets } = setup({
      save_draft: (saved) =>
        new Promise((resolve) => {
          finish = () => {
            resolve(summary(ID_B, saved.display_name));
          };
        }),
    });
    assets.start_new_prompt_preset();
    assets.update_prompt_draft({ display_name: " New " });
    if (assets.preset_draft === null) {
      throw new Error("Expected an open draft");
    }
    const saving = assets.save_prompt_preset(assets.preset_draft);
    assets.update_prompt_draft({ fixed_positive_prompt: "typed" });
    finish();
    await saving;

    expect(assets.selected_preset_id).toBe(ID_B);
    expect(assets.preset_draft).toMatchObject({ id: ID_B, fixed_positive_prompt: "typed" });
    expect(assets.preset_baseline).toMatchObject({
      id: ID_B,
      display_name: "New",
      fixed_positive_prompt: "",
    });
  });

  it("keeps the edits when saving fails", async () => {
    const { assets } = setup({ save_draft: () => Promise.reject(new Error("disk full")) });
    await assets.select_prompt_preset(ID_A);
    assets.update_prompt_draft({ fixed_positive_prompt: "edited" });
    if (assets.preset_draft !== null) {
      await assets.save_prompt_preset(assets.preset_draft);
    }
    expect(assets.preset_save_command.status).toBe("error");
    expect(assets.preset_draft?.fixed_positive_prompt).toBe("edited");
    expect(assets.preset_baseline?.fixed_positive_prompt).toBe("");
  });

  it("opens the preset chosen last, and reports one that cannot be read", async () => {
    let finish_a: () => void = () => {};
    const { assets } = setup({
      load_draft: (id) =>
        id === ID_A
          ? new Promise((resolve) => {
              finish_a = () => {
                resolve(draft(ID_A, "A"));
              };
            })
          : Promise.resolve(draft(id, "B")),
    });
    const loading_a = assets.select_prompt_preset(ID_A);
    await assets.select_prompt_preset(ID_B);
    finish_a();
    await loading_a;
    expect(assets.preset_draft?.id).toBe(ID_B);

    setup({ load_draft: () => Promise.reject(new Error("gone")) });
    await assets.select_prompt_preset(ID_A);
    expect(assets.preset_draft).toBeNull();
    expect(assets.preset_load_error).toBe("gone");
  });
});
