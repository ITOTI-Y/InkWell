import "fake-indexeddb/auto";

import { DATABASE_NAME, dispose_database, open_database } from "@tavern-canvas/storage";
import { deleteDB } from "idb";
import { afterEach, describe, expect, it } from "vitest";

import { accept_slim, is_slim_candidate, slim_request, type SlimSource } from "./slim_requests.js";
import { content_hash, create_indexeddb_slim_store, create_slim_store } from "./slim_store.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB(DATABASE_NAME);
});

const LONG = "迷雾港是一座建在悬崖上的港口城市。".repeat(30);

function source(uid: number, content: string, keys: string[] = ["迷雾港"]): SlimSource {
  return { uid, name: `entry ${String(uid)}`, keys, content };
}

describe("world info condensing", () => {
  it("condenses only long entries without per-scan random macros", () => {
    expect(is_slim_candidate(source(1, LONG))).toBe(true);
    expect(is_slim_candidate(source(2, "短"))).toBe(false);
    expect(is_slim_candidate(source(3, `${LONG}{{random:a,b}}`))).toBe(false);
  });

  it("accepts a condensed text only when it is shorter and keeps the keys the original names", () => {
    const original = source(1, LONG, ["迷雾港", "不在原文中"]);

    expect(accept_slim(original, "迷雾港：悬崖港口城市。")).toBe(true);
    expect(accept_slim(original, "悬崖港口城市。")).toBe(false);
    expect(accept_slim(original, LONG)).toBe(false);
  });

  it("condenses one entry per request through a forced tool call", () => {
    const { preamble, request } = slim_request(source(7, LONG), "");
    const calls = [{ name: "submit_slim", arguments: JSON.stringify({ slim: "s" }) }];

    expect(preamble.map((message) => message.role)).toEqual(["system"]);
    expect(request.tools?.user_input).toContain(LONG.trim());
    expect(request.tools?.choice).toEqual({ name: "submit_slim" });
    expect(request.tools?.parse(calls, "")).toBe("s");
  });

  it("adds the user's requirements only when there are some", () => {
    const guided = slim_request(source(7, LONG), "  保留全部对白  ").request.tools?.user_input;

    expect(guided).toContain("The user's requirements");
    expect(guided).toContain("保留全部对白");
    expect(slim_request(source(7, LONG), " ").request.tools?.user_input).not.toContain(
      "The user's requirements",
    );
  });

  it("returns a stored condensed text only for the exact original it was made from", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    } as unknown as Storage;
    const store = create_slim_store(storage);
    const hash = content_hash(LONG);

    store.save("book", [{ uid: 7, hash, slim: "s" }]);

    expect(store.lookup("book", 7, hash)).toBe("s");
    expect(store.lookup("book", 7, content_hash(`${LONG}改`))).toBeNull();
    expect(
      create_slim_store(storage)
        .matching("book", new Map([[7, hash]]))
        .get(7),
    ).toBe("s");
  });

  it("removes a stored text and shows other instances the change at once", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    } as unknown as Storage;
    const studio = create_slim_store(storage);
    const generation = create_slim_store(storage);
    const hash = content_hash(LONG);
    expect(generation.lookup("book", 7, hash)).toBeNull();

    studio.save("book", [{ uid: 7, hash, slim: "s" }]);
    expect(generation.lookup("book", 7, hash)).toBe("s");

    expect(studio.remove("book", 7)).toEqual({ hash, slim: "s" });
    expect(generation.lookup("book", 7, hash)).toBeNull();
    expect(studio.get("book", 7)).toBeNull();
  });

  it("honors configurable slim_min_length, slim_max_ratio, and custom slim template", () => {
    const medium = source(1, "迷雾港是一座港口城市。".repeat(8));
    expect(is_slim_candidate(medium, 50)).toBe(true);
    expect(is_slim_candidate(medium, 500)).toBe(false);

    const half_length = "迷雾港：" + "城".repeat(Math.floor(medium.content.length * 0.6));
    expect(accept_slim(medium, half_length, 0.5)).toBe(false);
    expect(accept_slim(medium, half_length, 0.8)).toBe(true);

    const { preamble } = slim_request(medium, "", {
      custom_slim_template: "Custom slim system prompt",
    });
    expect(preamble).toEqual([{ role: "system", content: "Custom slim system prompt" }]);
  });

  it("persists slims in IndexedDB and migrates legacy localStorage entries losslessly", async () => {
    const database = await open_database();
    const values = new Map<string, string>();
    const legacy_storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    } as unknown as Storage;
    const hash = content_hash(LONG);
    create_slim_store(legacy_storage).save("book-a", [{ uid: 7, hash, slim: "migrated-slim" }]);

    const store = create_indexeddb_slim_store(database, () => "primary", legacy_storage);
    await store.hydrate?.();
    expect(store.lookup("book-a", 7, hash)).toBe("migrated-slim");

    store.save("book-b", [{ uid: 9, hash, slim: "fresh-slim" }]);
    await store.flush?.();

    const reloaded = create_indexeddb_slim_store(database, () => "primary", null);
    await reloaded.hydrate?.();
    expect(reloaded.lookup("book-a", 7, hash)).toBe("migrated-slim");
    expect(reloaded.lookup("book-b", 9, hash)).toBe("fresh-slim");
    expect(reloaded.snapshot?.()).toEqual({
      "book-a": { "7": { hash, slim: "migrated-slim" } },
      "book-b": { "9": { hash, slim: "fresh-slim" } },
    });
  });
});
