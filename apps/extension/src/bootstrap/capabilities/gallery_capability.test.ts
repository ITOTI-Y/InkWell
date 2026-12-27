// @vitest-environment node

import "fake-indexeddb/auto";

import {
  dispose_database,
  GalleryImageRecordRepository,
  open_database,
  put_image,
  type GalleryImageRecord,
} from "@tavern-canvas/storage";
import { deleteDB } from "idb";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DomainEventEmitter } from "./_records.js";
import { create_gallery_capability } from "./gallery_capability.js";

const NAMESPACE = "primary";
const IMAGE_ID = "11111111-1111-4111-8111-111111111111";
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
/** A PNG signature and IHDR for an 832 x 1216 image. */
const SIZED_PNG = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 3, 64,
  0, 0, 4, 192,
]);

afterEach(async () => {
  await dispose_database();
  await deleteDB("tavern_canvas_v3");
});

describe("gallery read_thumbnail", () => {
  it("makes a thumbnail once and serves the stored one afterwards", async () => {
    const database = await open_database();
    await put_image(database, NAMESPACE, {
      id: IMAGE_ID,
      bytes: PNG,
      claimed_media_type: "image/png",
      created_at: "2026-10-28T00:00:00.000Z",
      metadata: {
        provider_id: "novelai",
        source_message: null,
        generation_parameters: { generation_anchor: "a".repeat(64), scene_description: "x" },
      },
    });
    const make_thumbnail = vi.fn(() => Promise.resolve(Uint8Array.from([7, 7])));
    const gallery = create_gallery_capability({
      database,
      repository: new GalleryImageRecordRepository(database),
      namespace: () => NAMESPACE,
      now: () => "2026-10-28T00:00:00.000Z",
      reveal_message: null,
      make_thumbnail,
    });

    await expect(gallery.read_thumbnail(IMAGE_ID)).resolves.toEqual(Uint8Array.from([7, 7]));
    await expect(gallery.read_thumbnail(IMAGE_ID)).resolves.toEqual(Uint8Array.from([7, 7]));
    expect(make_thumbnail).toHaveBeenCalledOnce();
    expect(make_thumbnail).toHaveBeenCalledWith(PNG, "image/png");
  });

  it("records the size of an image stored without one, for the gallery layout", async () => {
    const database = await open_database();
    await put_image(database, NAMESPACE, {
      id: IMAGE_ID,
      bytes: SIZED_PNG,
      claimed_media_type: "image/png",
      created_at: "2026-10-28T00:00:00.000Z",
      metadata: {
        provider_id: "novelai",
        source_message: null,
        generation_parameters: { generation_anchor: "a".repeat(64), scene_description: "x" },
      },
    });
    const repository = new GalleryImageRecordRepository(database);
    const stored = await repository.get(NAMESPACE, IMAGE_ID);
    expect(stored).toMatchObject({ width: 832, height: 1216 });
    const { width: _width, height: _height, ...legacy } = stored ?? {};
    await repository.put(NAMESPACE, legacy as NonNullable<typeof stored>);
    const gallery = create_gallery_capability({
      database,
      repository,
      namespace: () => NAMESPACE,
      now: () => "2026-10-28T00:00:00.000Z",
      reveal_message: null,
      make_thumbnail: () => Promise.resolve(Uint8Array.from([7])),
    });

    await gallery.read_thumbnail(IMAGE_ID);

    expect((await gallery.load())[0]).toMatchObject({ width: 832, height: 1216 });
  });

  it("detaches from message without marking corrupted, imports images, updates metadata, and forwards external upserts", async () => {
    const database = await open_database();
    const repository = new GalleryImageRecordRepository(database);
    const external_upserts = new DomainEventEmitter<GalleryImageRecord>();
    const on_storage_mutated = vi.fn();
    const gallery = create_gallery_capability({
      database,
      repository,
      namespace: () => NAMESPACE,
      now: () => "2026-10-28T00:00:00.000Z",
      reveal_message: null,
      make_thumbnail: () => Promise.resolve(Uint8Array.from([5, 5])),
      external_upserts,
      on_storage_mutated,
    });

    const events: string[] = [];
    const unsubscribe = gallery.subscribe((event) => {
      events.push(event.type);
    });

    const imported = await gallery.import_image({
      bytes: SIZED_PNG,
      media_type: "image/png",
      note: "kept from disk",
      tags: ["scenery", "sunset"],
      positive_prompt: "sunset harbor",
    });
    expect(imported).toMatchObject({
      width: 832,
      height: 1216,
      note: "kept from disk",
      tags: ["scenery", "sunset"],
      positive_prompt: "sunset harbor",
      corrupted: false,
      detached_from_message: false,
    });
    expect(events).toContain("record_upserted");

    const updated = await gallery.update_metadata(imported.id, {
      note: "Edited note",
      tags: ["scenery"],
      model_id: "nai-diffusion-4-5-full",
    });
    expect(updated).toMatchObject({
      note: "Edited note",
      tags: ["scenery"],
      model_id: "nai-diffusion-4-5-full",
    });

    const stored_with_source = await put_image(database, NAMESPACE, {
      id: IMAGE_ID,
      bytes: SIZED_PNG,
      claimed_media_type: "image/png",
      created_at: "2026-10-28T00:00:00.000Z",
      metadata: {
        provider_id: "novelai",
        source_message: { chat_id: "c1", message_id: "12", swipe_id: 0 },
        generation_parameters: { generation_anchor: "a".repeat(64), scene_description: "harbor" },
      },
    });
    external_upserts.emit(stored_with_source);

    await gallery.detach_from_message(IMAGE_ID);
    const after_detach = (await gallery.load()).find((item) => item.id === IMAGE_ID);
    expect(after_detach).toMatchObject({
      source_message_id: null,
      detached_from_message: true,
      corrupted: false,
    });
    expect(on_storage_mutated).toHaveBeenCalled();
    unsubscribe();
  });

  it("names no provider or prompt for an import without them, and keeps an emptied prompt empty", async () => {
    const database = await open_database();
    const gallery = create_gallery_capability({
      database,
      repository: new GalleryImageRecordRepository(database),
      namespace: () => NAMESPACE,
      now: () => "2026-10-28T00:00:00.000Z",
      reveal_message: null,
      make_thumbnail: () => Promise.resolve(Uint8Array.from([5, 5])),
    });

    const unknown = await gallery.import_image({ bytes: SIZED_PNG, media_type: "image/png" });
    expect(unknown).toMatchObject({ provider_id: null, positive_prompt: null });

    await gallery.update_metadata(unknown.id, { positive_prompt: "harbor" });
    await gallery.update_metadata(unknown.id, { positive_prompt: "" });
    expect((await gallery.load())[0]).toMatchObject({ positive_prompt: "" });
  });
});
