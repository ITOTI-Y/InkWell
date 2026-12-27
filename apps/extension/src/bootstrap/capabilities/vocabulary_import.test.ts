import "fake-indexeddb/auto";
import { DATABASE_NAME, dispose_database, open_database } from "@tavern-canvas/storage";
import { VocabularyPackageStore, decode_shard_bytes } from "@tavern-canvas/vocabulary";
import { deleteDB } from "idb";
import { afterEach, expect, it, vi } from "vitest";
import { start_community_source_sync, start_vocabulary_import } from "./vocabulary_import.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB(DATABASE_NAME);
});

const a = { id: "alpha", format: "csv", url: "https://example.org/a.csv" } as const;
const b = { id: "beta", format: "csv", url: "https://example.org/b.csv" } as const;

it("merges complete CSV records across stream and source boundaries before activation", async () => {
  const database = await open_database();
  const encoder = new TextEncoder();
  const text =
    "tag,count,notes\r\n" +
    "cat,10,\r\n".repeat(29120) +
    'cat,10,"' +
    "x".repeat(200) +
    '\n""end"""\r\ndog,9,last';
  const data = encoder.encode(text);
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(data.slice(0, -20));
      controller.enqueue(data.slice(-20));
      controller.close();
    },
  });
  const fetch_impl = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response(stream))
    .mockResolvedValueOnce(new Response("name,zh\ncat,猫\nfox,狐狸"));
  await start_community_source_sync({ database, fetch_impl }, [{ ...a, minimum_posts: 10 }, b])
    .completed;
  const store = new VocabularyPackageStore(database, "vocabulary");
  const active = await store.find_active_or_confirmed();
  expect(active?.manifest.record_count).toBe(2);
  const { payload } = await decode_shard_bytes(await store.shard_bytes("detail/0.msgpack.gz"));
  if (payload.kind !== "detail") throw new Error("Missing detail shard");
  expect(payload.records[0]).toMatchObject({
    tag: "cat",
    translation: "猫",
    description: "x".repeat(200) + '\n"end"',
  });
  expect(payload.records[1]?.tag).toBe("fox");
});

it("preserves the current vocabulary on an empty source or a later failed download", async () => {
  const database = await open_database();
  const store = new VocabularyPackageStore(database, "vocabulary");
  await start_vocabulary_import(database, new File(["cat,0,10"], "tags.csv"), undefined, {
    column_mapping: { has_header: false, tag_col: 0 },
  }).completed;
  const prior = await store.find_active_or_confirmed();
  expect(prior?.manifest.record_count).toBe(1);
  await expect(
    start_vocabulary_import(database, new File(['tag,count\n"cat,1\nfox,2'], "bad.csv")).completed,
  ).rejects.toMatchObject({ code: "vocabulary_import_invalid_format" });
  expect((await store.find_active_or_confirmed())?.record_id).toBe(prior?.record_id);
  for (const response of [
    new Response("tag,count\n"),
    new Response(null, { status: 404 }),
    new Response('tag\n"unfinished'),
    new Response("x", { headers: { "content-length": "268435457" } }),
  ]) {
    const fetch_impl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("tag\nfox"))
      .mockResolvedValueOnce(response);
    await expect(
      start_community_source_sync({ database, fetch_impl }, [a, b]).completed,
    ).rejects.toThrow("beta:");
    expect((await store.find_active_or_confirmed())?.record_id).toBe(prior?.record_id);
  }
});

it("cancels a pending read and never starts the next source", async () => {
  const database = await open_database();
  const cancelled = vi.fn();
  const response = new Response(new ReadableStream<Uint8Array>({ cancel: cancelled }));
  const fetch_impl = vi.fn<typeof fetch>().mockResolvedValue(response);
  const job = start_community_source_sync({ database, fetch_impl }, [a, b]);
  await Promise.resolve();
  job.cancel();
  await expect(job.completed).rejects.toMatchObject({ code: "vocabulary_import_cancelled" });
  expect(cancelled).toHaveBeenCalledOnce();
  expect(fetch_impl).toHaveBeenCalledOnce();
  expect(
    await new VocabularyPackageStore(database, "vocabulary").find_active_or_confirmed(),
  ).toBeNull();
});
