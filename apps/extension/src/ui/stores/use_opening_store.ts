import { defineStore } from "pinia";
import { computed, reactive, ref, shallowRef, watch } from "vue";

import { CodedError, failure_code } from "../../modules/failure.js";
import { AnalysisStoppedError } from "../../modules/illustration/analysis_error.js";
import type { OpeningBookEntry, OpeningHost } from "../../modules/opening/opening_host.js";
import {
  has_output,
  mark_later_stale,
  OpeningDraftPayloadSchema,
  OpeningTemplatePayloadSchema,
  plain,
  read_draft,
  read_template,
  type OpeningAnswer,
  type OpeningDraft,
  type OpeningEntry,
  type OpeningTemplate,
  type StepStatus,
} from "../../modules/opening/opening_model.js";
import {
  activation_text,
  entries_request,
  follow_up_request,
  message_request,
  question_request,
  rewrite_request,
  type OpeningResult,
  type RejectedQuestion,
} from "../../modules/opening/opening_requests.js";
import {
  accept_slim,
  MAX_SLIM_RATIO,
  resolve_slim_concurrency,
  slim_request,
  type SlimSource,
  type SlimTuningOptions,
} from "../../modules/world_info/slim_requests.js";
import {
  content_hash,
  type SlimEntry,
  type SlimStore,
  type StoredSlim,
} from "../../modules/world_info/slim_store.js";
import type {
  OpeningLists,
  OpeningPort,
  OpeningRequestOptions,
} from "../contracts/opening_port.js";
import type { AssetRecordSummary } from "../contracts/ui_capabilities.js";
import { useAssetsStore } from "./use_assets_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";
import { useSettingsStore } from "./use_settings_store.js";
import { useToastStore } from "./use_toast_store.js";

const EDIT_SAVE_DELAY_MS = 600;

type Item = OpeningDraft | OpeningTemplate;

export type OpeningSectionTab = "build" | "books" | "templates";

export type OpeningBusy =
  | { readonly kind: "question" | "generate"; readonly step: number }
  | { readonly kind: "rewrite"; readonly step: number; readonly entry_id: string };

type Outcome = "done" | "failed" | "cancelled";

/** A step as it was before a question was opened on it. */
interface StepBefore {
  readonly status: StepStatus;
  readonly answers: readonly OpeningAnswer[];
}

interface OpenBook {
  readonly name: string;
  readonly entries: readonly OpeningBookEntry[];
}

/** An entry hidden until its deletion is carried out; `book` follows a rename. */
interface DeletedEntry {
  book: string;
  readonly uid: number;
}

interface CondenseRun {
  book: string;
  readonly controller: AbortController;
}

export interface CondenseResult {
  readonly book: string;
  readonly rejected: number;
  readonly failed: number;
  /** The last failure's code; `null` when every request succeeded. */
  readonly failure: string | null;
}

function payload_of(item: Item): Readonly<Record<string, unknown>> {
  if (item.kind === "draft") {
    const { id: _id, ...payload } = item;
    return OpeningDraftPayloadSchema.parse(plain(payload));
  }
  const { id: _id, builtin: _builtin, ...payload } = item;
  return OpeningTemplatePayloadSchema.parse(plain(payload));
}

function renamed_in(names: readonly string[], from: string, to: string): string[] {
  return names.map((name) => (name === from ? to : name));
}

function create_memory_slim_store(): SlimStore {
  const books = new Map<string, Map<number, SlimEntry>>();
  return {
    lookup(book, uid, hash) {
      const entry = books.get(book)?.get(uid);
      return entry !== undefined && entry.hash === hash ? entry.slim : null;
    },
    get(book, uid) {
      return books.get(book)?.get(uid) ?? null;
    },
    save(book, entries) {
      const stored = books.get(book) ?? new Map<number, SlimEntry>();
      for (const entry of entries) {
        stored.set(entry.uid, { hash: entry.hash, slim: entry.slim });
      }
      books.set(book, stored);
    },
    remove(book, uid) {
      const stored = books.get(book);
      const existing = stored?.get(uid) ?? null;
      stored?.delete(uid);
      return existing;
    },
    matching(book, current) {
      const stored = books.get(book);
      const result = new Map<number, string>();
      for (const [uid, hash] of current) {
        const entry = stored?.get(uid);
        if (entry !== undefined && entry.hash === hash) {
          result.set(uid, entry.slim);
        }
      }
      return result;
    },
  };
}

/**
 * Persistent Opening Studio store. Keeps 180s LLM opening requests, AbortControllers,
 * debounced draft/template saves, and IndexedDB-backed worldbook slim cache alive across
 * route switches and Studio window closes, with zero direct `localStorage` access.
 */
export const useOpeningStore = defineStore("opening", () => {
  const active_section = ref<OpeningSectionTab>("build");
  const selected_draft_id = ref<string | null>(null);
  const save_errors = reactive(new Map<string, string>());

  const working = reactive(new Map<string, Item>());
  const chains = new Map<string, Promise<void>>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const removed = new Set<string>();

  const busy_map = reactive(new Map<string, OpeningBusy>());
  const error_map = reactive(new Map<string, unknown>());
  const dropped_map = reactive(new Map<string, number>());
  const aborts = new Map<string, AbortController>();
  const resume = new Map<string, StepBefore>();
  const rejected = new Map<string, RejectedQuestion[]>();

  const slim_store_ref = shallowRef<SlimStore>(create_memory_slim_store());
  const slim_version = ref(0);
  const slim_loaded = ref(false);

  const host_lists = shallowRef<OpeningLists>({
    books: [],
    presets: ["in_use"],
    proxies: [],
    chat_book: null,
  });
  const lists_error = ref<string | null>(null);
  const open_book = shallowRef<OpenBook | null>(null);
  const book_error = ref<string | null>(null);
  let book_request: { readonly name: string } | null = null;
  const deleted_books = shallowRef<ReadonlySet<string>>(new Set());
  const deleted_entries = shallowRef<readonly DeletedEntry[]>([]);
  const condensing = shallowRef<CondenseRun | null>(null);
  const condense_result = shallowRef<CondenseResult | null>(null);

  const step_key = (draft: OpeningDraft, index: number): string => `${draft.id}:${String(index)}`;

  function loaded(record: AssetRecordSummary): Item | null {
    if (removed.has(record.id)) {
      return null;
    }
    return (
      working.get(record.id) ??
      (record.payload.kind === "template" ? read_template(record) : read_draft(record))
    );
  }

  const items = computed<readonly Item[]>(() => {
    const assets = useAssetsStore();
    const list = assets.records.opening.map(loaded).filter((item): item is Item => item !== null);
    for (const item of working.values()) {
      if (!list.some((candidate) => candidate.id === item.id)) {
        list.push(item);
      }
    }
    return list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  });

  const drafts = computed<readonly OpeningDraft[]>(() =>
    items.value.filter((item): item is OpeningDraft => item.kind === "draft"),
  );

  const templates = computed<readonly OpeningTemplate[]>(() =>
    items.value.filter((item): item is OpeningTemplate => item.kind === "template"),
  );

  const has_active_request = computed<boolean>(() => busy_map.size > 0);

  function get(id: string): Item | null {
    if (removed.has(id)) {
      return null;
    }
    const current = working.get(id);
    if (current !== undefined) {
      return current;
    }
    const assets = useAssetsStore();
    const record = assets.records.opening.find((candidate) => candidate.id === id);
    const item = record === undefined ? null : loaded(record);
    if (item === null) {
      return null;
    }
    working.set(id, item);
    return working.get(id) ?? null;
  }

  function draft(id: string): OpeningDraft | null {
    const item = get(id);
    return item?.kind === "draft" ? item : null;
  }

  function template(id: string): OpeningTemplate | null {
    const item = get(id);
    return item?.kind === "template" ? item : null;
  }

  function persist(id: string): Promise<void> {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
    const assets = useAssetsStore();
    const next = (chains.get(id) ?? Promise.resolve()).then(async () => {
      const item = working.get(id);
      if (item === undefined || removed.has(id)) {
        return;
      }
      await assets.save("opening", {
        id,
        category: "opening",
        record_key: id,
        display_name: item.display_name,
        payload: payload_of(item),
      });
    });
    const settled: Promise<void> = next
      .then(
        () => {
          save_errors.delete(id);
        },
        (error: unknown) => {
          save_errors.set(id, failure_code(error));
        },
      )
      .then(() => {
        if (chains.get(id) === settled) {
          chains.delete(id);
        }
      });
    chains.set(id, settled);
    return settled;
  }

  /** An imported backup replaces records under the same ids; a copy without unsaved work gives way. */
  watch(
    () => useAssetsStore().records.opening,
    (records) => {
      for (const record of records) {
        const item = working.get(record.id);
        if (
          item === undefined ||
          timers.has(record.id) ||
          chains.has(record.id) ||
          busy_map.has(record.id) ||
          save_errors.has(record.id)
        ) {
          continue;
        }
        const schema =
          item.kind === "draft" ? OpeningDraftPayloadSchema : OpeningTemplatePayloadSchema;
        const stored = schema.safeParse(record.payload);
        if (stored.success && JSON.stringify(stored.data) !== JSON.stringify(payload_of(item))) {
          working.delete(record.id);
        }
      }
    },
  );

  function save_error(id: string): string | null {
    return save_errors.get(id) ?? null;
  }

  async function add(item: Item): Promise<void> {
    working.set(item.id, item);
    await persist(item.id);
  }

  function edit<T extends Item>(
    item: T,
    change: (current: T) => void,
    options: { readonly debounce?: boolean } = { debounce: false },
  ): void {
    const current = get(item.id);
    if (current === null) {
      return;
    }
    change(current as T);
    if (!options.debounce) {
      void persist(item.id);
      return;
    }
    const timer = timers.get(item.id);
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timers.set(
      item.id,
      setTimeout(() => {
        void persist(item.id);
      }, EDIT_SAVE_DELAY_MS),
    );
  }

  async function remove(id: string): Promise<void> {
    aborts.get(id)?.abort();
    if (timers.has(id)) {
      await persist(id);
    }
    removed.add(id);
    await chains.get(id);
    working.delete(id);
    chains.delete(id);
    save_errors.delete(id);
    if (selected_draft_id.value === id) {
      selected_draft_id.value = null;
    }
    try {
      await useAssetsStore().remove("opening", id);
    } finally {
      removed.delete(id);
    }
  }

  /* ---------- IndexedDB-backed Worldbook Slim Cache ---------- */

  function bind_slim_store(store: SlimStore | null | undefined): void {
    if (store !== null && store !== undefined) {
      slim_store_ref.value = store;
      slim_version.value += 1;
      slim_loaded.value = true;
    }
  }

  async function hydrate_slims(port?: OpeningPort | null): Promise<void> {
    if (port?.slims !== undefined && port.slims !== null) {
      bind_slim_store(port.slims);
      return;
    }
    const settings_cap = useStudioRuntimeStore().capabilities.settings;
    if (settings_cap.load_world_info_slims === undefined) {
      slim_loaded.value = true;
      return;
    }
    const map = await settings_cap.load_world_info_slims();
    for (const [book, entries] of Object.entries(map)) {
      const list: StoredSlim[] = Object.entries(entries).map(([uid, entry]) => ({
        uid: Number.parseInt(uid, 10),
        hash: entry.hash,
        slim: entry.slim,
      }));
      if (list.length > 0) {
        slim_store_ref.value.save(book, list);
      }
    }
    slim_version.value += 1;
    slim_loaded.value = true;
  }

  function get_slim(book: string, uid: number): SlimEntry | null {
    void slim_version.value;
    return slim_store_ref.value.get(book, uid);
  }

  function lookup_slim(book: string, uid: number, hash: string): string | null {
    void slim_version.value;
    return slim_store_ref.value.lookup(book, uid, hash);
  }

  function matching_slims(
    book: string,
    current: ReadonlyMap<number, string>,
  ): ReadonlyMap<number, string> {
    void slim_version.value;
    return slim_store_ref.value.matching(book, current);
  }

  async function save_slims(book: string, entries: readonly StoredSlim[]): Promise<void> {
    slim_store_ref.value.save(book, entries);
    slim_version.value += 1;
    const settings_cap = useStudioRuntimeStore().capabilities.settings;
    if (settings_cap.save_world_info_slims !== undefined) {
      await settings_cap.save_world_info_slims(book, entries);
    }
  }

  async function remove_slim(book: string, uid: number): Promise<SlimEntry | null> {
    const removed_entry = slim_store_ref.value.remove(book, uid);
    slim_version.value += 1;
    const settings_cap = useStudioRuntimeStore().capabilities.settings;
    if (settings_cap.remove_world_info_slim !== undefined) {
      await settings_cap.remove_world_info_slim(book, uid);
    }
    return removed_entry;
  }

  /** Outlives the page: a run goes on, and can be stopped, after the user leaves the world books. */
  async function condense(
    port: OpeningPort,
    book: string,
    sources: readonly SlimSource[],
    guidance: string,
    options: SlimTuningOptions,
  ): Promise<void> {
    if (condensing.value !== null) {
      return;
    }
    const run: CondenseRun = { book, controller: new AbortController() };
    const { signal } = run.controller;
    const stopped = (): boolean => signal.aborted;
    condensing.value = run;
    condense_result.value = null;
    const queue = [...sources];
    let turned_down = 0;
    let failed = 0;
    let failure: string | null = null;

    const work = async (): Promise<void> => {
      for (let source = queue.shift(); source !== undefined; source = queue.shift()) {
        if (stopped()) {
          return;
        }
        try {
          const { preamble, request } = slim_request(source, guidance, options);
          const slim = await port.request_lean(request, preamble, signal);
          if (accept_slim(source, slim, options.slim_max_ratio ?? MAX_SLIM_RATIO)) {
            await save_slims(run.book, [
              { uid: source.uid, hash: content_hash(source.content), slim: slim.trim() },
            ]);
          } else {
            turned_down += 1;
          }
        } catch (caught) {
          if (stopped()) {
            return;
          }
          failed += 1;
          failure = failure_code(caught);
        }
      }
    };

    try {
      await Promise.all(Array.from({ length: resolve_slim_concurrency(options) }, work));
    } finally {
      condensing.value = null;
    }
    if (!stopped()) {
      condense_result.value = { book: run.book, rejected: turned_down, failed, failure };
    }
  }

  function stop_condensing(): void {
    condensing.value?.controller.abort();
  }

  /* ---------- World Books ---------- */

  /** What the host lists, without the books that are about to be deleted. */
  const lists = computed<OpeningLists>(() => {
    const { books, chat_book, ...rest } = host_lists.value;
    return {
      ...rest,
      books: books.filter((name) => !deleted_books.value.has(name)),
      chat_book: chat_book !== null && deleted_books.value.has(chat_book) ? null : chat_book,
    };
  });

  function refresh_lists(host: OpeningHost): void {
    try {
      host_lists.value = {
        books: host.list_worldbooks(),
        presets: host.preset_names(),
        proxies: host.proxy_preset_names(),
        chat_book: host.chat_worldbook(),
      };
      lists_error.value = null;
    } catch (caught) {
      lists_error.value = failure_code(caught);
    }
  }

  function without_deleted(
    book: string,
    entries: readonly OpeningBookEntry[],
  ): readonly OpeningBookEntry[] {
    const uids = new Set(
      deleted_entries.value.filter((item) => item.book === book).map((item) => item.uid),
    );
    return entries.filter((entry) => !uids.has(entry.uid));
  }

  /** The entries read for `book`; `null` while they are not loaded. */
  function book_entries(book: string): readonly OpeningBookEntry[] | null {
    return open_book.value?.name === book ? without_deleted(book, open_book.value.entries) : null;
  }

  async function load_book(host: OpeningHost, name: string): Promise<void> {
    const request = { name };
    book_request = request;
    book_error.value = null;
    try {
      const entries = await host.read_entries(name);
      if (book_request === request) {
        open_book.value = { name, entries };
      }
    } catch (caught) {
      if (book_request === request) {
        book_error.value = failure_code(caught);
      }
    }
  }

  /** Changes only the given fields: the rest is read again, since the host may have changed it. */
  async function change_entry(
    host: OpeningHost,
    book: string,
    uid: number,
    change: Partial<Omit<OpeningBookEntry, "uid">>,
  ): Promise<void> {
    const current = (await host.read_entries(book)).find((entry) => entry.uid === uid);
    if (current === undefined) {
      throw new CodedError("entry_missing", `World book ${book} has no entry ${String(uid)}`);
    }
    await host.save_entries(book, { upsert: [{ ...current, ...change }], remove: [] });
  }

  function delete_book(host: OpeningHost, name: string): void {
    if (deleted_books.value.has(name)) {
      return;
    }
    const show = (): void => {
      deleted_books.value = new Set([...deleted_books.value].filter((book) => book !== name));
    };
    deleted_books.value = new Set([...deleted_books.value, name]);
    useToastStore().defer_deletion({
      subject: { label: name, count: 1 },
      commit: async () => {
        try {
          await host.delete_worldbook(name);
        } finally {
          refresh_lists(host);
        }
        show();
      },
      restore: show,
    });
  }

  function delete_entry(host: OpeningHost, book: string, entry: OpeningBookEntry): void {
    if (deleted_entries.value.some((item) => item.book === book && item.uid === entry.uid)) {
      return;
    }
    const deleted: DeletedEntry = { book, uid: entry.uid };
    const show = (): void => {
      deleted_entries.value = deleted_entries.value.filter((item) => item !== deleted);
    };
    deleted_entries.value = [...deleted_entries.value, deleted];
    useToastStore().defer_deletion({
      subject: { label: entry.name, count: 1 },
      commit: async () => {
        await host.save_entries(deleted.book, { upsert: [], remove: [entry.uid] });
        const shown = open_book.value;
        if (shown?.name === deleted.book) {
          open_book.value = {
            name: shown.name,
            entries: shown.entries.filter((item) => item.uid !== entry.uid),
          };
        }
        if (book_request?.name === deleted.book) {
          await load_book(host, deleted.book);
        }
        show();
      },
      restore: show,
    });
  }

  /**
   * Renames a book together with everything kept under its name. Returns the failure code when the
   * book was renamed but its condensed versions or switches could not be saved under the new name.
   */
  async function rename_book(host: OpeningHost, from: string, to: string): Promise<string | null> {
    const entries = await host.read_entries(from);
    await host.rename_worldbook(from, to);

    for (const deleted of deleted_entries.value) {
      if (deleted.book === from) {
        deleted.book = to;
      }
    }
    deleted_entries.value = [...deleted_entries.value];
    if (condensing.value?.book === from) {
      condensing.value.book = to;
    }
    for (const item of drafts.value) {
      if (item.worldbooks.includes(from) || item.written[from] !== undefined) {
        edit(item, (current) => {
          current.worldbooks = renamed_in(current.worldbooks, from, to);
          const { [from]: written, ...others } = current.written;
          current.written = written === undefined ? others : { ...others, [to]: written };
        });
      }
    }

    try {
      await move_book_settings(from, to, entries);
      return null;
    } catch (caught) {
      return failure_code(caught);
    }
  }

  async function move_book_settings(
    from: string,
    to: string,
    entries: readonly OpeningBookEntry[],
  ): Promise<void> {
    const slims = entries.flatMap(({ uid }): StoredSlim[] => {
      const stored = get_slim(from, uid);
      return stored === null ? [] : [{ uid, ...stored }];
    });
    if (slims.length > 0) {
      await save_slims(to, slims);
    }
    const settings_store = useSettingsStore();
    const overrides = settings_store.settings?.world_info_overrides;
    if (
      overrides !== undefined &&
      (overrides.slim_books.includes(from) || overrides.no_recursion_books.includes(from))
    ) {
      const saved = await settings_store.update_world_info_overrides({
        slim_books: renamed_in(overrides.slim_books, from, to),
        no_recursion_books: renamed_in(overrides.no_recursion_books, from, to),
      });
      if (saved === null) {
        throw new CodedError("command_failed", "The world book's switches were not saved");
      }
    }
  }

  /* ---------- Persistent Opening Wizard Flow ---------- */

  function store_result(target_draft: OpeningDraft, index: number, turn: OpeningResult): void {
    dropped_map.set(target_draft.id, turn.kind === "entries" ? turn.dropped : 0);
    edit(target_draft, (current) => {
      const state = current.states[index];
      if (state !== undefined) {
        state.question = null;
        state.status = "done";
        if (turn.kind === "entries") {
          state.entries = turn.entries;
        } else {
          state.message = turn.message;
        }
      }
      mark_later_stale(current, index);
    });
  }

  function request_options(target_draft: OpeningDraft): OpeningRequestOptions {
    return {
      connection: target_draft.connection,
      preset_name: target_draft.preset_name,
      worldbooks: target_draft.worldbooks,
      text: activation_text(target_draft),
    };
  }

  async function guarded(
    target_draft: OpeningDraft,
    state: OpeningBusy,
    work: (signal: AbortSignal) => Promise<void>,
  ): Promise<Outcome> {
    if (busy_map.has(target_draft.id)) {
      return "failed";
    }
    const controller = new AbortController();
    aborts.set(target_draft.id, controller);
    busy_map.set(target_draft.id, state);
    error_map.delete(target_draft.id);
    try {
      await work(controller.signal);
      return "done";
    } catch (caught) {
      if (caught instanceof AnalysisStoppedError && caught.reason === "cancelled") {
        return "cancelled";
      }
      error_map.set(target_draft.id, caught);
      return "failed";
    } finally {
      busy_map.delete(target_draft.id);
      aborts.delete(target_draft.id);
    }
  }

  function remember_step(target_draft: OpeningDraft, index: number): void {
    const state = target_draft.states[index];
    if (state !== undefined && state.status !== "asking") {
      resume.set(step_key(target_draft, index), {
        status: state.status,
        answers: plain(state.answers),
      });
    }
  }

  /**
   * Ends the wait of a step whose request stopped or failed. A result written before stays, marked
   * stale when the answers changed since; without one the step can be started again.
   */
  function settle_step(target_draft: OpeningDraft, index: number): void {
    const before = resume.get(step_key(target_draft, index));
    edit(target_draft, (current) => {
      const state = current.states[index];
      if (state?.status !== "asking" || state.question !== null) {
        return;
      }
      if (!has_output(state)) {
        state.status = "pending";
        return;
      }
      const unchanged =
        before !== undefined && JSON.stringify(before.answers) === JSON.stringify(state.answers);
      state.status = unchanged ? before.status : "stale";
    });
  }

  function show_question(
    target_draft: OpeningDraft,
    index: number,
    question: OpeningDraft["states"][number]["question"],
  ): void {
    edit(target_draft, (current) => {
      current.current = index;
      const target = current.states[index];
      if (target !== undefined) {
        target.question = question;
        target.status = "asking";
      }
    });
  }

  async function write_step(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
  ): Promise<Outcome> {
    const step = target_draft.steps[index];
    if (step === undefined || busy_map.has(target_draft.id)) {
      return "failed";
    }
    const outcome = await guarded(
      target_draft,
      { kind: "generate", step: index },
      async (signal) => {
        if (step.output === "message") {
          const message = await port.request(
            message_request(target_draft, index),
            request_options(target_draft),
            signal,
          );
          store_result(target_draft, index, { kind: "message", message });
        } else {
          const written = await port.request(
            entries_request(target_draft, index),
            request_options(target_draft),
            signal,
          );
          store_result(target_draft, index, { kind: "entries", ...written });
        }
      },
    );
    rejected.delete(step_key(target_draft, index));
    if (outcome !== "done") {
      settle_step(target_draft, index);
    }
    return outcome;
  }

  async function run_step(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
  ): Promise<void> {
    const step = target_draft.steps[index];
    const state = target_draft.states[index];
    if (step === undefined || state === undefined || busy_map.has(target_draft.id)) {
      return;
    }
    remember_step(target_draft, index);
    edit(target_draft, (current) => {
      current.current = index;
      const target = current.states[index];
      if (target !== undefined) {
        target.status = "asking";
      }
    });
    const rounds_left = step.max_rounds - state.answers.length;
    if (rounds_left > 0) {
      const asked = { value: false };
      const outcome = await guarded(
        target_draft,
        { kind: "question", step: index },
        async (signal) => {
          const question = await port.request(
            question_request(target_draft, index, rounds_left),
            request_options(target_draft),
            signal,
          );
          if (question !== null) {
            asked.value = true;
            show_question(target_draft, index, question);
          }
        },
      );
      if (outcome !== "done") {
        settle_step(target_draft, index);
        return;
      }
      if (asked.value) {
        return;
      }
    }
    await write_step(port, target_draft, index);
  }

  async function ask(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
    focus: string,
  ): Promise<void> {
    await guarded(target_draft, { kind: "question", step: index }, async (signal) => {
      const question = await port.request(
        follow_up_request(
          target_draft,
          index,
          focus,
          rejected.get(step_key(target_draft, index)) ?? [],
        ),
        request_options(target_draft),
        signal,
      );
      show_question(target_draft, index, question);
    });
  }

  function busy(draft_id: string): OpeningBusy | null {
    return busy_map.get(draft_id) ?? null;
  }

  function error(draft_id: string): unknown {
    return error_map.get(draft_id) ?? null;
  }

  function dropped(draft_id: string): number {
    return dropped_map.get(draft_id) ?? 0;
  }

  async function ask_more(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
    focus: string,
  ): Promise<void> {
    if (busy_map.has(target_draft.id)) {
      return;
    }
    remember_step(target_draft, index);
    rejected.delete(step_key(target_draft, index));
    await ask(port, target_draft, index, focus);
  }

  async function refine_question(
    port: OpeningPort,
    target_draft: OpeningDraft,
    feedback: string,
  ): Promise<void> {
    const index = target_draft.current;
    const question = target_draft.states[index]?.question;
    if (question == null || busy_map.has(target_draft.id)) {
      return;
    }
    const list = rejected.get(step_key(target_draft, index)) ?? [];
    rejected.set(step_key(target_draft, index), [...list, { question, feedback: feedback.trim() }]);
    await ask(port, target_draft, index, "");
  }

  function cancel_question(target_draft: OpeningDraft): void {
    const index = target_draft.current;
    const before = resume.get(step_key(target_draft, index));
    edit(target_draft, (current) => {
      const target = current.states[index];
      if (target === undefined) {
        return;
      }
      target.question = null;
      if (!has_output(target)) {
        target.status = "pending";
        return;
      }
      target.status = before?.status ?? "done";
      if (before !== undefined) {
        target.answers = plain([...before.answers]);
      }
    });
    rejected.delete(step_key(target_draft, index));
  }

  function cancel(target_draft: OpeningDraft): void {
    aborts.get(target_draft.id)?.abort();
  }

  async function generate(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
  ): Promise<void> {
    await write_step(port, target_draft, index);
  }

  async function answer(
    port: OpeningPort,
    target_draft: OpeningDraft,
    selected: readonly string[],
    other: string,
  ): Promise<void> {
    const index = target_draft.current;
    const question = target_draft.states[index]?.question;
    if (question === null || question === undefined || busy_map.has(target_draft.id)) {
      return;
    }
    rejected.delete(step_key(target_draft, index));
    edit(target_draft, (current) => {
      const target = current.states[index];
      if (target !== undefined) {
        target.answers.push({ question, selected: [...selected], other: other.trim() });
        target.question = null;
      }
    });
    await run_step(port, target_draft, index);
  }

  async function skip(port: OpeningPort, target_draft: OpeningDraft): Promise<void> {
    if (busy_map.has(target_draft.id)) {
      return;
    }
    rejected.delete(step_key(target_draft, target_draft.current));
    edit(target_draft, (current) => {
      const target = current.states[current.current];
      if (target !== undefined) {
        target.question = null;
      }
    });
    await write_step(port, target_draft, target_draft.current);
  }

  function reask(target_draft: OpeningDraft, index: number, answer_index: number): void {
    if (busy_map.has(target_draft.id)) {
      return;
    }
    remember_step(target_draft, index);
    edit(target_draft, (current) => {
      const target = current.states[index];
      const existing = target?.answers[answer_index];
      if (target === undefined || existing === undefined) {
        return;
      }
      target.answers = target.answers.slice(0, answer_index);
      target.question = existing.question;
      target.status = "asking";
      current.current = index;
    });
  }

  async function next(port: OpeningPort, target_draft: OpeningDraft): Promise<void> {
    const index = target_draft.current + 1;
    const state = target_draft.states[index];
    if (state === undefined || busy_map.has(target_draft.id)) {
      return;
    }
    edit(target_draft, (current) => {
      current.current = index;
    });
    if (state.status === "pending") {
      await run_step(port, target_draft, index);
    }
  }

  async function regenerate_stale(port: OpeningPort, target_draft: OpeningDraft): Promise<void> {
    for (let index = 0; index < target_draft.steps.length; index += 1) {
      if (target_draft.states[index]?.status !== "stale") {
        continue;
      }
      if ((await write_step(port, target_draft, index)) !== "done") {
        return;
      }
    }
  }

  async function rewrite_entry(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
    entry: OpeningEntry,
  ): Promise<void> {
    await guarded(
      target_draft,
      { kind: "rewrite", step: index, entry_id: entry.id },
      async (signal) => {
        const updated = await port.request(
          rewrite_request(target_draft, index, entry),
          request_options(target_draft),
          signal,
        );
        edit(target_draft, (current) => {
          const entries = current.states[index]?.entries;
          const position = entries?.findIndex((candidate) => candidate.id === entry.id) ?? -1;
          if (entries !== undefined && position >= 0) {
            entries[position] = updated;
          }
        });
      },
    );
  }

  async function flush_all(): Promise<void> {
    const pending_ids = [...timers.keys()];
    await Promise.all(pending_ids.map((id) => persist(id)));
    await Promise.all(chains.values());
  }

  return {
    active_section,
    selected_draft_id,
    save_error,
    drafts,
    templates,
    has_active_request,
    slim_version,
    slim_loaded,
    draft,
    template,
    add,
    edit,
    remove,
    bind_slim_store,
    hydrate_slims,
    get_slim,
    lookup_slim,
    matching_slims,
    save_slims,
    remove_slim,
    condensing,
    condense_result,
    condense,
    stop_condensing,
    lists,
    lists_error,
    refresh_lists,
    without_deleted,
    book_entries,
    book_error,
    load_book,
    change_entry,
    delete_book,
    delete_entry,
    rename_book,
    busy,
    error,
    dropped,
    run_step,
    ask_more,
    refine_question,
    cancel_question,
    cancel,
    generate,
    answer,
    skip,
    reask,
    next,
    regenerate_stale,
    rewrite_entry,
    flush_all,
  };
});
