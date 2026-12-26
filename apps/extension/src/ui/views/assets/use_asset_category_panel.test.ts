import type { Uuid } from "@tavern-canvas/contracts";
import { describe, expect, it, vi } from "vitest";

import type { AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { use_asset_category_panel } from "./use_asset_category_panel.js";

describe("use_asset_category_panel", () => {
  it("keeps the form open and reports why a save failed", async () => {
    const controller = {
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
    const controller = {} as unknown as StudioController;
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
