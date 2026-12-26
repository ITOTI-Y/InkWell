import "fake-indexeddb/auto";

import { DATABASE_NAME, dispose_database, open_database } from "@tavern-canvas/storage";
import { VocabularyPackageStore } from "@tavern-canvas/vocabulary";
import { deleteDB } from "idb";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { VocabularyClient } from "../../modules/vocabulary/vocabulary_client.js";
import { create_vocabulary_capability } from "./vocabulary_capability.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB(DATABASE_NAME);
  vi.restoreAllMocks();
});

function create_fake_client(): {
  client: VocabularyClient;
  disposed: { count: number };
} {
  const disposed = { count: 0 };
  const worker_results = [
    {
      record_id: 1,
      display_text: "1girl",
      translation: "一个女孩",
      category: "general" as const,
      popularity: 1000,
      match_kind: "exact" as const,
      score: 100,
    },
  ];
  const client = {
    is_ready: true,
    has_failed: false,
    ready: () => Promise.resolve(),
    search: (query: string) =>
      Promise.resolve({
        results: query === "1girl" || query === "" ? worker_results : [],
        next_cursor: null,
      }),
    lookup: (query: string) =>
      Promise.resolve({
        results: query === "1girl" ? worker_results : [],
        next_cursor: null,
      }),
    next_page: () => Promise.resolve({ results: [], next_cursor: null }),
    dispose: () => {
      disposed.count += 1;
    },
  } as unknown as VocabularyClient;
  return { client, disposed };
}

describe("create_vocabulary_capability", () => {
  it("supports Custom Tag CRUD with live search/lookup merge and Chinese translation overrides", async () => {
    const database = await open_database();
    const { client } = create_fake_client();
    let create_client_calls = 0;
    const mutated = vi.fn();
    const capability = create_vocabulary_capability({
      database,
      namespace: () => "primary",
      now: () => "2026-10-28T00:00:00.000Z",
      load_catalog: () => Promise.reject(new Error("unused")),
      create_client: () => {
        create_client_calls += 1;
        return Promise.resolve(client);
      },
      read_active_package: () => Promise.resolve(null),
      on_vocabulary_mutated: mutated,
    });

    await capability.upsert_custom_tag({
      tag: "1girl",
      category: "general",
      zh: "单人少女",
      aliases: ["solo girl"],
      notes: "preferred translation",
    });
    await capability.upsert_custom_tag({
      tag: "inkwell_signature_aura",
      category: "meta",
      zh: "墨韵光环",
      aliases: ["ink aura"],
    });

    expect(await capability.list_custom_tags()).toHaveLength(2);
    expect(mutated).toHaveBeenCalledTimes(2);

    const exact_override = await capability.lookup("1girl");
    expect(exact_override?.results[0]).toMatchObject({
      display_text: "1girl",
      translation: "单人少女",
    });

    const zh_search = await capability.search("单人少女");
    expect(zh_search.results[0]).toMatchObject({
      display_text: "1girl",
      translation: "单人少女",
    });

    const custom_search = await capability.search("ink aura");
    expect(custom_search.results[0]).toMatchObject({
      display_text: "inkwell_signature_aura",
      translation: "墨韵光环",
      category: "meta",
    });

    // Live overlay keeps the already-ready Worker alive instead of forcing a restart.
    expect(create_client_calls).toBe(1);

    await capability.delete_custom_tag("1girl");
    const after_delete = await capability.lookup("1girl");
    expect(after_delete?.results[0]?.translation).toBe("一个女孩");
  });

  it("imports community CSV files and HTTPS community sources and recreates the Worker client", async () => {
    const database = await open_database();
    const created: { disposed: { count: number } }[] = [];
    const mutated = vi.fn();
    let recreate_hook: (() => void) | undefined;

    const csv = [
      "tag,category,aliases,zh,count,notes",
      'blue_sky,0,"sky,azure_sky",蓝天,52000,scenery',
      "white_dress,0,,白色连衣裙,31000,outfit",
    ].join("\n");

    const capability = create_vocabulary_capability({
      database,
      namespace: () => "primary",
      load_catalog: () => Promise.reject(new Error("unused")),
      create_client: () => {
        const fake = create_fake_client();
        created.push({ disposed: fake.disposed });
        return Promise.resolve(fake.client);
      },
      read_active_package: () => Promise.resolve(null),
      fetch_impl: vi.fn(() =>
        Promise.resolve(
          new Response(csv, {
            status: 200,
            headers: { "Content-Type": "text/csv" },
          }),
        ),
      ) as unknown as typeof fetch,
      on_vocabulary_mutated: mutated,
      register_recreate: (recreate) => {
        recreate_hook = recreate;
      },
    });

    await capability.prepare();
    expect(created).toHaveLength(1);

    const local_file = Object.assign(new Blob([csv], { type: "text/csv" }), {
      name: "danbooru_zh.csv",
    });
    await capability.import_csv_or_jsonl(local_file);
    expect(created[0]?.disposed.count).toBe(1);

    const store = new VocabularyPackageStore(database, "vocabulary");
    const active_after_local = await store.find_active_or_confirmed();
    expect(active_after_local?.manifest.record_count).toBe(2);

    await capability.prepare();
    expect(created).toHaveLength(2);

    await capability.sync_community_source({
      id: "amenorira_danbooru_zh",
      url: "https://huggingface.co/datasets/amenorira/danbooru-tags-data-zh/resolve/main/danbooru_tags_zh.csv",
      format: "csv",
    });
    expect(created[1]?.disposed.count).toBe(1);
    expect(mutated).toHaveBeenCalledTimes(2);

    // Calling the registered recreate hook (used by settings.import_vocabulary_package) also disposes the live client.
    await capability.prepare();
    expect(recreate_hook).toBeDefined();
    recreate_hook?.();
    await Promise.resolve();
    expect(created[2]?.disposed.count).toBe(1);
  });
});
