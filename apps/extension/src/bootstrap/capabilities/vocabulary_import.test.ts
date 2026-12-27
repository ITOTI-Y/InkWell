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
  await vi.waitFor(() => {
    expect(fetch_impl).toHaveBeenCalledOnce();
  });
  job.cancel();
  await expect(job.completed).rejects.toMatchObject({ code: "vocabulary_import_cancelled" });
  expect(cancelled).toHaveBeenCalledOnce();
  expect(fetch_impl).toHaveBeenCalledOnce();
  expect(
    await new VocabularyPackageStore(database, "vocabulary").find_active_or_confirmed(),
  ).toBeNull();
});

function file_server(files: Record<string, { version?: string; body: string }>) {
  const requests: string[] = [];
  const fetch_impl: typeof fetch = (input, init) => {
    const url = input instanceof Request ? input.url : input.toString();
    const method = init?.method ?? "GET";
    requests.push(`${method} ${url.slice(url.lastIndexOf("/") + 1)}`);
    const file = files[url];
    if (file === undefined) return Promise.resolve(new Response(null, { status: 404 }));
    return Promise.resolve(
      new Response(method === "HEAD" ? null : file.body, {
        headers: file.version === undefined ? {} : { etag: file.version },
      }),
    );
  };
  return {
    files,
    fetch_impl,
    take_requests: () => requests.splice(0).sort(),
  };
}

async function installed_tags(): Promise<readonly unknown[]> {
  const store = new VocabularyPackageStore(await open_database(), "vocabulary");
  const { payload } = await decode_shard_bytes(await store.shard_bytes("detail/0.msgpack.gz"));
  if (payload.kind !== "detail") throw new Error("Missing detail shard");
  return payload.records;
}

it("downloads only the files that changed since the last sync", async () => {
  const database = await open_database();
  const server = file_server({
    [a.url]: { version: '"a1"', body: 'tag,count,notes\ncat,20,"two\nlines"\nrare,1,' },
    [b.url]: { version: '"b1"', body: "name,zh\ncat,猫" },
  });
  const sources = [{ ...a, minimum_posts: 10 }, b];
  const sync = (list: Parameters<typeof start_community_source_sync>[1]) =>
    start_community_source_sync({ database, fetch_impl: server.fetch_impl }, list).completed;

  expect(await sync(sources)).toEqual({ status: "updated", downloaded: 2, unchanged: 0 });
  expect(server.take_requests()).toEqual(["GET a.csv", "GET b.csv"]);
  const first = await new VocabularyPackageStore(database, "vocabulary").find_active_or_confirmed();

  server.files[a.url] = { version: 'W/"a1"', body: "unused" };
  expect(await sync(sources)).toEqual({ status: "up_to_date" });
  expect(server.take_requests()).toEqual(["HEAD a.csv", "HEAD b.csv"]);
  expect(
    (await new VocabularyPackageStore(database, "vocabulary").find_active_or_confirmed())
      ?.record_id,
  ).toBe(first?.record_id);

  server.files[b.url] = { version: '"b2"', body: "name,zh\ncat,猫咪\nfox,狐狸" };
  expect(await sync(sources)).toEqual({ status: "updated", downloaded: 1, unchanged: 1 });
  expect(server.take_requests()).toEqual(["GET b.csv", "HEAD a.csv", "HEAD b.csv"]);
  expect(await installed_tags()).toMatchObject([
    { tag: "cat", popularity: 20, translation: "猫咪", description: "two\nlines" },
    { tag: "fox", translation: "狐狸" },
  ]);

  expect(await sync(b)).toEqual({ status: "updated", downloaded: 0, unchanged: 1 });
  expect(server.take_requests()).toEqual(["HEAD b.csv"]);
});

it("downloads a file again when its version is unknown or it is read differently", async () => {
  const database = await open_database();
  const server = file_server({ [a.url]: { body: "tag,count\ncat,20\nrare,1" } });
  const sync = (minimum_posts?: number) =>
    start_community_source_sync(
      { database, fetch_impl: server.fetch_impl },
      minimum_posts === undefined ? a : { ...a, minimum_posts },
    ).completed;
  const updated = { status: "updated", downloaded: 1, unchanged: 0 };

  expect(await sync()).toEqual(updated);
  server.files[a.url] = { version: '"a1"', body: "tag,count\ncat,20\nrare,1" };
  expect(await sync()).toEqual(updated);
  expect(await sync(10)).toEqual(updated);
  expect(await installed_tags()).toMatchObject([{ tag: "cat" }]);
  expect(server.take_requests()).toEqual(["GET a.csv", "GET a.csv", "GET a.csv"]);
});

it("installs the downloaded copy again after a local file replaced the vocabulary", async () => {
  const database = await open_database();
  const server = file_server({ [a.url]: { version: '"a1"', body: "tag\ncat" } });
  const sync = () =>
    start_community_source_sync({ database, fetch_impl: server.fetch_impl }, a).completed;
  await sync();
  await start_vocabulary_import(database, new File(["tag\nfox"], "tags.csv")).completed;
  expect(await sync()).toEqual({ status: "updated", downloaded: 0, unchanged: 1 });
  expect(await installed_tags()).toMatchObject([{ tag: "cat" }]);
});

it("keeps finished downloads when a later file fails, and drops copies of removed sources", async () => {
  const database = await open_database();
  const server = file_server({ [a.url]: { version: '"a1"', body: "tag\ncat" } });
  const sync = (list: Parameters<typeof start_community_source_sync>[1]) =>
    start_community_source_sync({ database, fetch_impl: server.fetch_impl }, list).completed;
  await expect(sync([a, b])).rejects.toThrow("beta: HTTP 404");
  server.take_requests();

  server.files[b.url] = { version: '"b1"', body: "tag\nfox" };
  expect(await sync([a, b])).toEqual({ status: "updated", downloaded: 1, unchanged: 1 });
  expect(server.take_requests()).toEqual(["GET b.csv", "HEAD a.csv"]);

  await sync(b);
  expect(await database.getAllKeys("vocabulary_source_files")).toEqual([b.url]);
});
