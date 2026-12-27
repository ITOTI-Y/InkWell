import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import { AnalysisStoppedError } from "../../modules/illustration/analysis_error.js";
import type {
  OpeningBookEntry,
  OpeningEntryChanges,
  OpeningHost,
} from "../../modules/opening/opening_host.js";
import {
  empty_state,
  type OpeningDraft,
  type OpeningQuestion,
} from "../../modules/opening/opening_model.js";
import type { OpeningPort } from "../contracts/opening_port.js";
import type { AssetRecordSummary, StudioCapabilities } from "../contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../controllers/unavailable_capabilities.js";
import {
  useAssetsStore,
  useOpeningStore,
  useSettingsStore,
  useStudioRuntimeStore,
  useToastStore,
} from "./index.js";

const QUESTION: OpeningQuestion = {
  text: "Which factions?",
  why: "",
  multiple: false,
  options: [
    { label: "Guild", detail: "" },
    { label: "Church", detail: "" },
  ],
};

function new_draft(): OpeningDraft {
  return {
    id: "d1",
    kind: "draft",
    display_name: "Draft",
    created_at: "2026-11-17T00:00:00.000Z",
    description: "A city in the clouds",
    template_name: "Default",
    steps: [
      { id: "world", name: "World", instruction: "", max_rounds: 1, output: "entries" },
      { id: "cast", name: "Cast", instruction: "", max_rounds: 0, output: "entries" },
    ],
    states: [empty_state(), empty_state()],
    current: 0,
    started: true,
    connection: { kind: "analysis" },
    preset_name: "in_use",
    worldbooks: [],
    card: null,
    use_greeting: false,
    written: {},
  };
}

/** A draft whose first step was answered and written, and whose second step is written too. */
function finished_draft(): OpeningDraft {
  const entry = { id: "e1", title: "World", constant: true, keys: [], content: "Clouds." };
  return {
    ...new_draft(),
    states: [
      {
        ...empty_state(),
        status: "done",
        answers: [{ question: QUESTION, selected: ["Guild"], other: "" }],
        entries: [entry],
      },
      { ...empty_state(), status: "done", entries: [{ ...entry, id: "e2" }] },
    ],
  };
}

/** Requests stay open until they are stopped, as with a slow model. */
function slow_port(): OpeningPort {
  return {
    request: vi.fn(
      (_request: unknown, _options: unknown, signal: AbortSignal) =>
        new Promise<never>((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            reject(new AnalysisStoppedError("cancelled"));
          });
        }),
    ),
    request_lean: vi.fn(),
    host: vi.fn(),
  };
}

function entry(uid: number): OpeningBookEntry {
  return {
    uid,
    name: `Entry ${String(uid)}`,
    enabled: true,
    constant: false,
    keys: ["fog"],
    content: "text",
    order: uid * 10,
  };
}

function fake_host(books: Map<string, OpeningBookEntry[]>): OpeningHost {
  return {
    list_worldbooks: () => [...books.keys()],
    read_entries: vi.fn((name: string) => Promise.resolve(books.get(name) ?? [])),
    create_worldbook: vi.fn(() => Promise.resolve()),
    save_entries: vi.fn((name: string, changes: OpeningEntryChanges) => {
      const kept = (books.get(name) ?? []).filter((item) => !changes.remove.includes(item.uid));
      books.set(name, kept);
      return Promise.resolve();
    }),
    delete_worldbook: vi.fn((name: string) => {
      books.delete(name);
      return Promise.resolve();
    }),
    rename_worldbook: vi.fn((from: string, to: string) => {
      books.set(to, books.get(from) ?? []);
      books.delete(from);
      return Promise.resolve();
    }),
    chat_name: () => null,
    character: () => null,
    chat_worldbook: () => null,
    bind_chat_worldbook: vi.fn(() => Promise.resolve()),
    preset_names: () => ["in_use"],
    proxy_preset_names: () => [],
    append_character_message: vi.fn(() => Promise.resolve()),
  };
}

const save_asset = vi.fn();
const update_settings = vi.fn();

beforeEach(async () => {
  setActivePinia(createPinia());
  save_asset.mockImplementation((_category: string, asset: AssetRecordSummary) =>
    Promise.resolve({ ...asset, updated_at: "2026-11-17T00:00:00.000Z" }),
  );
  const base = create_unavailable_capabilities();
  const { settings } = await base.settings.load();
  update_settings.mockImplementation((partial: object) =>
    Promise.resolve({ ...settings, ...partial }),
  );
  const capabilities: StudioCapabilities = {
    ...base,
    assets: { ...base.assets, save: save_asset },
    settings: { ...base.settings, update: update_settings },
  };
  useStudioRuntimeStore().bind(capabilities);
  useSettingsStore().settings = settings;
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

async function with_draft(item: OpeningDraft) {
  const store = useOpeningStore();
  await store.add(item);
  return { store, draft: () => store.draft(item.id) as OpeningDraft };
}

describe("stopping a step", () => {
  it("lets a first step that was stopped while it was written start again with its answers", async () => {
    const item = new_draft();
    item.states[0] = { ...empty_state(), status: "asking", question: QUESTION };
    const { store, draft } = await with_draft(item);

    const running = store.answer(slow_port(), draft(), ["Guild"], "");
    store.cancel(draft());
    await running;

    expect(draft().states[0]).toMatchObject({ status: "pending", question: null });
    expect(draft().states[0]?.answers).toHaveLength(1);
    expect(store.busy("d1")).toBeNull();
  });

  it("shows the earlier result as outdated when its answers changed before the stop", async () => {
    const { store, draft } = await with_draft(finished_draft());

    store.reask(draft(), 0, 0);
    const running = store.answer(slow_port(), draft(), ["Church"], "");
    store.cancel(draft());
    await running;

    expect(draft().states[0]).toMatchObject({ status: "stale", question: null });
    expect(draft().states[0]?.entries).toHaveLength(1);
    expect(draft().states[0]?.answers[0]?.selected).toEqual(["Church"]);
  });

  it("does not send a second request while one is running", async () => {
    const { store, draft } = await with_draft(new_draft());
    const port = slow_port();

    const first = store.run_step(port, draft(), 0);
    const second = store.run_step(port, draft(), 0);
    await second;
    expect(draft().states[0]?.status).toBe("asking");
    store.cancel(draft());
    await first;

    expect(port.request).toHaveBeenCalledTimes(1);
  });

  it("stops the request of a deleted draft", async () => {
    const { store, draft } = await with_draft(new_draft());
    const running = store.run_step(slow_port(), draft(), 0);

    await store.remove("d1");
    await running;

    expect(store.has_active_request).toBe(false);
  });
});

describe("cancelling a changed answer", () => {
  it("brings back the result, every answer and the later steps", async () => {
    const { store, draft } = await with_draft(finished_draft());

    store.reask(draft(), 0, 0);
    expect(draft().states[0]?.answers).toEqual([]);
    store.cancel_question(draft());

    expect(draft().states).toEqual(finished_draft().states);
  });
});

describe("saving drafts", () => {
  it("clears a draft's save failure once it is saved", async () => {
    save_asset.mockRejectedValueOnce(new DOMException("full", "QuotaExceededError"));
    const { store, draft } = await with_draft(new_draft());
    expect(store.save_error("d1")).toBe("storage_failed");

    store.edit(draft(), (item) => {
      item.display_name = "Again";
    });
    await store.flush_all();

    expect(store.save_error("d1")).toBeNull();
  });

  it("shows an imported draft instead of the copy opened before the import", async () => {
    const { store, draft } = await with_draft(new_draft());
    const assets = useAssetsStore();
    const [record] = assets.records.opening;
    if (record === undefined) {
      throw new Error("not saved");
    }

    assets.set_category_records("opening", [
      { ...record, payload: { ...record.payload, description: "Imported" } },
    ]);
    await nextTick();

    expect(draft().description).toBe("Imported");
    expect(store.drafts).toHaveLength(1);
  });
});

describe("world books", () => {
  it("hides a deleted book until the deletion is done and deletes it only once", async () => {
    vi.useFakeTimers();
    const host = fake_host(
      new Map([
        ["A", [entry(1)]],
        ["B", []],
      ]),
    );
    const store = useOpeningStore();
    store.refresh_lists(host);

    store.delete_book(host, "A");
    store.delete_book(host, "A");
    store.refresh_lists(host);
    expect(store.lists.books).toEqual(["B"]);

    await vi.runAllTimersAsync();
    expect(host.delete_worldbook).toHaveBeenCalledTimes(1);
    expect(store.lists.books).toEqual(["B"]);
  });

  it("lists a book again when the host refuses to delete it", async () => {
    const host = fake_host(new Map([["A", []]]));
    vi.mocked(host.delete_worldbook).mockRejectedValue(new Error("refused"));
    const store = useOpeningStore();
    store.refresh_lists(host);

    store.delete_book(host, "A");
    await useToastStore().flush_pending_deletions();

    expect(store.lists.books).toEqual(["A"]);
  });

  it("moves condensed versions, switches, drafts and a pending deletion to the new name", async () => {
    const books = new Map([["A", [entry(1), entry(2)]]]);
    const host = fake_host(books);
    const item = new_draft();
    const base = { entry_id: "e1", uid: 1, name: "x", constant: false, keys: [], content: "" };
    item.worldbooks = ["A"];
    item.written = { A: [base] };
    const { store, draft } = await with_draft(item);
    const settings_store = useSettingsStore();
    await settings_store.update_world_info_overrides({
      slim_books: ["A"],
      no_recursion_books: ["A", "C"],
    });
    await store.save_slims("A", [{ uid: 1, hash: "h", slim: "short" }]);
    store.delete_entry(host, "A", entry(2));

    expect(await store.rename_book(host, "A", "B")).toBeNull();

    expect(store.lookup_slim("B", 1, "h")).toBe("short");
    expect(settings_store.settings?.world_info_overrides).toMatchObject({
      slim_books: ["B"],
      no_recursion_books: ["B", "C"],
    });
    expect(draft()).toMatchObject({ worldbooks: ["B"], written: { B: [base] } });
    await useToastStore().flush_pending_deletions();
    expect(books.get("B")?.map((left) => left.uid)).toEqual([1]);
  });

  it("changes only the given field of the entry as the host has it now", async () => {
    const host = fake_host(new Map([["A", [{ ...entry(1), content: "edited elsewhere" }]]]));

    await useOpeningStore().change_entry(host, "A", 1, { enabled: false });

    expect(host.save_entries).toHaveBeenCalledWith("A", {
      upsert: [{ ...entry(1), content: "edited elsewhere", enabled: false }],
      remove: [],
    });
  });
});
