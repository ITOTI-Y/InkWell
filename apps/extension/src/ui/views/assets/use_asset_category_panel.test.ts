import type { Uuid } from "@tavern-canvas/contracts";
import { describe, expect, it, vi } from "vitest";
import { nextTick, reactive } from "vue";

import type { AssetCategory, AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { use_asset_category_panel } from "./use_asset_category_panel.js";

vi.mock("./reference_image.js", () => ({
  card_thumbnail: () => Promise.resolve("data:image/webp;base64,NEW"),
}));

const FIRST = "44444444-4444-4444-8444-444444444444" as Uuid;
const SECOND = "55555555-5555-4555-8555-555555555555" as Uuid;

function character(
  id: Uuid,
  display_name: string,
  payload: Record<string, unknown> = {},
): AssetRecordSummary {
  return {
    id,
    category: "character",
    record_key: id,
    display_name,
    updated_at: "2026-01-01T00:00:00.000Z",
    payload,
  };
}

/** A controller over a list that saving and removing change, as the store does. */
function live_controller(category: AssetCategory, initial: readonly AssetRecordSummary[] = []) {
  const state = reactive({ assets: { records: { [category]: [...initial] } } });
  const list = (): AssetRecordSummary[] => state.assets.records[category] ?? [];
  let clock = 0;
  const store = (asset: Omit<AssetRecordSummary, "updated_at">): void => {
    clock += 1;
    const saved = { ...asset, updated_at: `2026-02-01T00:00:0${String(clock)}.000Z` };
    state.assets.records[category] = list().some((item) => item.id === asset.id)
      ? list().map((item) => (item.id === asset.id ? saved : item))
      : [...list(), saved];
  };
  const save_asset = vi.fn(
    (_category: AssetCategory, asset: Omit<AssetRecordSummary, "updated_at">) => {
      store(asset);
      return Promise.resolve();
    },
  );
  const remove_asset = vi.fn((_category: AssetCategory, id: Uuid) => {
    state.assets.records[category] = list().filter((item) => item.id !== id);
    return Promise.resolve();
  });
  const controller = { state, save_asset, remove_asset } as unknown as StudioController;
  return { controller, list, store, save_asset };
}

function character_panel(controller: StudioController) {
  return use_asset_category_panel(
    "character",
    controller,
    () => [{ key: "hair", label: "Hair", kind: "tags" }],
    () => "required",
    ["reference_image", "reference_image_sha256", "chat_id"],
    { reference_image: "reference_thumbnail" },
  );
}

describe("use_asset_category_panel", () => {
  it("keeps the thumbnail of a stored image and the fields the form does not show", async () => {
    const payload = {
      hair: "black hair",
      reference_image_sha256: "a".repeat(64),
      reference_thumbnail: "data:image/webp;base64,OLD",
      created_from_message_id: 12,
    };
    const { controller, save_asset } = live_controller("character", [
      character(FIRST, "Kaede", payload),
    ]);
    const panel = character_panel(controller);
    panel.open_edit(character(FIRST, "Kaede", { ...payload, scope_label: "This chat" }));
    panel.name.value = "Kaede v2";
    await panel.save();
    expect(save_asset.mock.lastCall?.[1].payload).toEqual(payload);

    Reflect.deleteProperty(panel.values, "reference_image_sha256");
    await panel.save();
    expect(save_asset.mock.lastCall?.[1].payload).toEqual({
      hair: "black hair",
      created_from_message_id: 12,
    });
  });

  it("keeps what is typed while a save is running and leaves a newly opened item alone", async () => {
    const { controller, store, save_asset } = live_controller("character", [
      character(FIRST, "Kaede"),
      character(SECOND, "Ren"),
    ]);
    const releases: (() => void)[] = [];
    save_asset.mockImplementation(
      (_category, asset) =>
        new Promise<void>((resolve) => {
          releases.push(() => {
            store(asset);
            resolve();
          });
        }),
    );
    const release = async (): Promise<void> => {
      await vi.waitFor(() => {
        expect(releases).toHaveLength(1);
      });
      releases.pop()?.();
    };
    const panel = character_panel(controller);
    panel.open_edit(character(FIRST, "Kaede"));
    panel.values.hair = "red hair";
    let saving = panel.save();
    panel.values.hair = "red hair, bangs";
    await release();
    await saving;
    expect(panel.values.hair).toBe("red hair, bangs");
    expect(panel.save_state.value).toBe("dirty");

    saving = panel.save();
    panel.open_edit(character(SECOND, "Ren"));
    await release();
    await saving;
    expect(panel.record_id.value).toBe(SECOND);
    expect(panel.name.value).toBe("Ren");
    expect(panel.editing_record.value?.id).toBe(SECOND);
  });

  it("takes over a change stored elsewhere without losing the unsaved edits", async () => {
    const kaede = character(FIRST, "Kaede", { hair: "black hair", chat_id: "chat-1" });
    const { controller, store } = live_controller("character", [kaede]);
    const panel = character_panel(controller);
    panel.open_edit(kaede);
    panel.values.hair = "red hair";
    store({ ...kaede, payload: { ...kaede.payload, chat_id: "" } });
    await nextTick();
    expect(panel.values).toMatchObject({ hair: "red hair", chat_id: "" });

    panel.discard();
    expect(panel.values).toMatchObject({ hair: "black hair", chat_id: "" });
    expect(panel.is_dirty.value).toBe(false);
  });

  it("opens the next item after the open one is deleted or a new one is dropped", async () => {
    const third = "66666666-6666-4666-8666-666666666666" as Uuid;
    const { controller, list } = live_controller("character", [
      character(FIRST, "Kaede"),
      character(SECOND, "Ren"),
      character(third, "Aoi"),
    ]);
    const panel = character_panel(controller);
    panel.follow_list(list);
    expect(panel.record_id.value).toBe(FIRST);
    panel.select(character(SECOND, "Ren"));
    await nextTick();
    await panel.remove(SECOND);
    await nextTick();
    expect(panel.name.value).toBe("Aoi");

    panel.open_create();
    panel.discard();
    await nextTick();
    expect(panel.name.value).toBe("Aoi");
    await panel.remove(third);
    await panel.remove(FIRST);
    await nextTick();
    expect(panel.dialog_open.value).toBe(false);
  });

  it("tells a new, an opened, an edited and a saved item apart", async () => {
    const { controller } = live_controller("character");
    const panel = character_panel(controller);
    panel.open_create({ chat_id: "chat-1" });
    expect(panel.save_state.value).toBe("new");
    expect(panel.is_dirty.value).toBe(false);
    panel.name.value = " Kaede ";
    await panel.save();
    expect(panel.save_state.value).toBe("saved");
    expect(panel.name.value).toBe("Kaede");
    panel.values.hair = "black hair";
    expect(panel.save_state.value).toBe("dirty");
    panel.discard();
    expect(panel.save_state.value).toBe("unchanged");
  });

  it("keeps the form open and reports why a save failed", async () => {
    const controller = {
      state: { assets: { records: { outfit: [] } } },
      save_asset: vi.fn(() => Promise.reject(new Error("store unavailable"))),
    } as unknown as StudioController;
    const panel = use_asset_category_panel(
      "outfit",
      controller,
      () => [],
      () => "required",
    );

    panel.open_create();
    panel.name.value = "Forest cloak";
    const ok = await panel.save();

    expect(ok).toBe(false);
    expect(panel.dialog_open.value).toBe(true);
    expect(panel.save_error.value).toBe("store unavailable");
    expect(panel.saving.value).toBe(false);
  });

  it("tracks dirty state and discards unsaved edits back to the opened record", () => {
    const record: AssetRecordSummary = {
      id: "11111111-1111-4111-8111-111111111111" as Uuid,
      category: "outfit",
      record_key: "11111111-1111-4111-8111-111111111111",
      display_name: "Rain coat",
      updated_at: "2026-01-01T00:00:00.000Z",
      payload: { top: "white shirt" },
    };
    const { controller } = live_controller("outfit", [record]);
    const panel = use_asset_category_panel(
      "outfit",
      controller,
      () => [{ key: "top", label: "Top", kind: "tags" }],
      () => "required",
    );

    panel.open_edit(record, false);
    expect(panel.is_dirty.value).toBe(false);

    panel.name.value = "Trench coat";
    panel.values.top = "black turtleneck";
    expect(panel.is_dirty.value).toBe(true);

    panel.discard();
    expect(panel.is_dirty.value).toBe(false);
    expect(panel.name.value).toBe("Rain coat");
    expect(panel.values.top).toBe("white shirt");
  });

  it("uses bulk_remove_assets when deleting multiple entries and duplicate_asset when duplicating", async () => {
    const original: AssetRecordSummary = {
      id: "22222222-2222-4222-8222-222222222222" as Uuid,
      category: "lora",
      record_key: "22222222-2222-4222-8222-222222222222",
      display_name: "Style LoRA",
      updated_at: "2026-01-01T00:00:00.000Z",
      payload: { file_name: "style.safetensors" },
    };
    const duplicated: AssetRecordSummary = {
      ...original,
      id: "33333333-3333-4333-8333-333333333333" as Uuid,
      record_key: "33333333-3333-4333-8333-333333333333",
      display_name: "Style LoRA copy",
    };
    const controller = {
      state: { assets: { records: { lora: [] } } },
      duplicate_asset: vi.fn(() => Promise.resolve(duplicated)),
      bulk_remove_assets: vi.fn(() => Promise.resolve()),
    } as unknown as StudioController;

    const panel = use_asset_category_panel(
      "lora",
      controller,
      () => [],
      () => "required",
    );

    const copy = await panel.duplicate(original);
    expect(controller.duplicate_asset).toHaveBeenCalledWith("lora", original.id, undefined);
    expect(copy?.id).toBe(duplicated.id);
    expect(panel.record_id.value).toBe(duplicated.id);

    await panel.remove_many([original.id, duplicated.id]);
    expect(controller.bulk_remove_assets).toHaveBeenCalledWith("lora", [
      original.id,
      duplicated.id,
    ]);
    expect(panel.dialog_open.value).toBe(false);
  });
});
