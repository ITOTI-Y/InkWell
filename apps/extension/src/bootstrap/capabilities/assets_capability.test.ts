// @vitest-environment node

import "fake-indexeddb/auto";

import {
  create_business_repositories,
  dispose_database,
  open_database,
  read_image_bytes,
} from "@tavern-canvas/storage";
import { deleteDB } from "idb";
import { afterEach, describe, expect, it, vi } from "vitest";

import { create_assets_capability, merge_scope_safe_order } from "./assets_capability.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB("tavern_canvas_v3");
});

// The second id sorts before the first, so id order would put "Forest cloak" first.
const LACE = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const CLOAK = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("create_assets_capability", () => {
  it("lists new entries in creation order and keeps that order when one is edited", async () => {
    const assets = create_assets_capability({
      repositories: create_business_repositories(await open_database()),
      namespace: () => "primary",
      now: () => "2026-10-27T00:00:00.000Z",
    });
    const outfit = (id: string, name: string) => ({
      id,
      category: "outfit" as const,
      record_key: id,
      display_name: name,
      payload: { description: name },
    });

    await assets.save("outfit", outfit(LACE, "Lace dress"));
    await assets.save("outfit", outfit(CLOAK, "Forest cloak"));
    await assets.save("outfit", outfit(LACE, "Lace dress v2"));

    const names = (await assets.load()).outfit.map((record) => record.display_name);
    expect(names).toEqual(["Lace dress v2", "Forest cloak"]);
  });

  it("supports load_category, duplicate, and bulk_remove", async () => {
    const database = await open_database();
    const assets = create_assets_capability({
      repositories: create_business_repositories(database),
      database,
      namespace: () => "primary",
      now: () => "2026-10-27T00:00:00.000Z",
    });

    await assets.save("character", {
      id: LACE,
      category: "character",
      record_key: LACE,
      display_name: "Alice",
      payload: { tags: "blonde hair", reference_vibe_strength: 0.72 },
    });
    const copy = await assets.duplicate("character", LACE);
    expect(copy.id).not.toBe(LACE);
    expect(copy.display_name).toBe("Alice (Copy)");
    expect(copy.payload).toMatchObject({ tags: "blonde hair", reference_vibe_strength: 0.72 });

    const only_characters = await assets.load_category?.("character");
    expect(only_characters).toHaveLength(2);

    await assets.bulk_remove("character", [LACE, copy.id]);
    expect(await assets.load_category?.("character")).toEqual([]);
  });

  it("preserves hidden chats' order during scope-safe reorder", async () => {
    expect(merge_scope_safe_order(["c1", "other1", "c2", "other2"], ["c2", "c1"])).toEqual([
      "c2",
      "other1",
      "c1",
      "other2",
    ]);

    const database = await open_database();
    const assets = create_assets_capability({
      repositories: create_business_repositories(database),
      database,
      namespace: () => "primary",
      now: () => "2026-10-27T00:00:00.000Z",
    });
    const id3 = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
    await assets.save("outfit", {
      id: LACE,
      category: "outfit",
      record_key: LACE,
      display_name: "Chat A 1",
      payload: { scope: "chat", chat_id: "chat-a" },
    });
    await assets.save("outfit", {
      id: CLOAK,
      category: "outfit",
      record_key: CLOAK,
      display_name: "Chat B Hidden",
      payload: { scope: "chat", chat_id: "chat-b" },
    });
    await assets.save("outfit", {
      id: id3,
      category: "outfit",
      record_key: id3,
      display_name: "Chat A 2",
      payload: { scope: "chat", chat_id: "chat-a" },
    });

    await assets.reorder("outfit", [id3, LACE]);
    const ordered = ((await assets.load_category?.("outfit")) ?? []).map((entry) => entry.id);
    expect(ordered).toEqual([id3, CLOAK, LACE]);
  });

  it("offloads Base64 reference images into content-addressed image_blobs and releases refs on delete", async () => {
    const database = await open_database();
    const mutated = vi.fn();
    const assets = create_assets_capability({
      repositories: create_business_repositories(database),
      database,
      namespace: () => "primary",
      now: () => "2026-10-27T00:00:00.000Z",
      on_storage_mutated: mutated,
    });
    const png_bytes = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 9, 8, 7]);
    const data_url = `data:image/png;base64,${Buffer.from(png_bytes).toString("base64")}`;

    const saved = await assets.save("character", {
      id: LACE,
      category: "character",
      record_key: LACE,
      display_name: "Ref Character",
      payload: { reference_image: data_url },
    });

    const payload = saved.payload as Record<string, unknown>;
    expect(payload.reference_image).toBeUndefined();
    expect(typeof payload.reference_image_sha256).toBe("string");
    const sha256 = payload.reference_image_sha256 as string;
    const blob = await assets.read_blob?.(sha256);
    expect(blob).toEqual(png_bytes);
    expect(mutated).toHaveBeenCalled();

    await assets.remove("character", LACE);
    await expect(read_image_bytes(database, sha256)).resolves.toBeNull();
  });

  it("reports the models that already processed a vibe's image when the vibe is saved", async () => {
    const database = await open_database();
    const repositories = create_business_repositories(database);
    const now = "2026-10-27T00:00:00.000Z";
    const assets = create_assets_capability({
      repositories,
      database,
      namespace: () => "primary",
      now: () => now,
    });
    const image_sha256 = "a".repeat(64);
    await repositories.novelai_vibe_encodings.put("primary", {
      schema_version: 1,
      id: CLOAK,
      namespace: "primary",
      record_key: `primary:${CLOAK}`,
      created_at: now,
      updated_at: now,
      image_sha256,
      model_id: "nai-diffusion-4-5-full",
      information_extracted: 1,
      encoding: "AAAA",
    });
    const vibe = (sha256: string) => ({
      id: LACE,
      category: "vibe" as const,
      record_key: LACE,
      display_name: "Lantern",
      payload: { image_sha256: sha256 },
    });

    const saved = await assets.save("vibe", vibe(image_sha256));
    expect(saved.payload.cached_models).toEqual(["nai-diffusion-4-5-full"]);
    const replaced = await assets.save("vibe", vibe("b".repeat(64)));
    expect(replaced.payload.cached_models).toEqual([]);
  });
});
