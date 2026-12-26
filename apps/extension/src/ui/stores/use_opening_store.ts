import { defineStore } from "pinia";
import { computed, reactive, ref, shallowRef } from "vue";

import { AnalysisStoppedError } from "../../modules/illustration/analysis_error.js";
import {
  mark_later_stale,
  OpeningDraftPayloadSchema,
  OpeningTemplatePayloadSchema,
  plain,
  read_draft,
  read_template,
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
import type { SlimEntry, SlimStore, StoredSlim } from "../../modules/world_info/slim_store.js";
import type { OpeningPort, OpeningRequestOptions } from "../contracts/opening_port.js";
import type { AssetRecordSummary } from "../contracts/ui_capabilities.js";
import { useAssetsStore } from "./use_assets_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";

const EDIT_SAVE_DELAY_MS = 600;

type Item = OpeningDraft | OpeningTemplate;

export type OpeningSectionTab = "build" | "books" | "templates";

export type OpeningBusy =
  | { readonly kind: "question" | "generate"; readonly step: number }
  | { readonly kind: "rewrite"; readonly step: number; readonly entry_id: string };

type Outcome = "done" | "failed" | "cancelled";

function payload_of(item: Item): Readonly<Record<string, unknown>> {
  if (item.kind === "draft") {
    const { id: _id, ...payload } = item;
    return OpeningDraftPayloadSchema.parse(plain(payload));
  }
  const { id: _id, builtin: _builtin, ...payload } = item;
  return OpeningTemplatePayloadSchema.parse(plain(payload));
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
  const save_error = ref<string | null>(null);

  const working = reactive(new Map<string, Item>());
  const chains = new Map<string, Promise<void>>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const removed = new Set<string>();

  const busy_map = reactive(new Map<string, OpeningBusy>());
  const error_map = reactive(new Map<string, unknown>());
  const dropped_map = reactive(new Map<string, number>());
  const aborts = new Map<string, AbortController>();
  const resume = new Map<string, StepStatus>();
  const rejected = new Map<string, RejectedQuestion[]>();

  const slim_store_ref = shallowRef<SlimStore>(create_memory_slim_store());
  const slim_version = ref(0);
  const slim_loaded = ref(false);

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
    const settled = next.catch((error: unknown) => {
      save_error.value = error instanceof Error ? error.message : String(error);
    });
    chains.set(id, settled);
    return settled;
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
    if (timers.has(id)) {
      await persist(id);
    }
    removed.add(id);
    await chains.get(id);
    working.delete(id);
    chains.delete(id);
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

  function set_status(target_draft: OpeningDraft, index: number, status: StepStatus): void {
    edit(target_draft, (current) => {
      const target = current.states[index];
      if (target !== undefined) {
        target.status = status;
      }
    });
  }

  function remember_status(target_draft: OpeningDraft, index: number): void {
    const status = target_draft.states[index]?.status;
    if (status !== undefined && status !== "asking") {
      resume.set(step_key(target_draft, index), status);
    }
  }

  function restore_status(target_draft: OpeningDraft, index: number): void {
    const state = target_draft.states[index];
    const has_result = (state?.entries.length ?? 0) > 0 || state?.message != null;
    set_status(
      target_draft,
      index,
      resume.get(step_key(target_draft, index)) ?? (has_result ? "done" : "pending"),
    );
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
    if (step === undefined) {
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
    return outcome;
  }

  async function run_step(
    port: OpeningPort,
    target_draft: OpeningDraft,
    index: number,
  ): Promise<void> {
    const step = target_draft.steps[index];
    const state = target_draft.states[index];
    if (step === undefined || state === undefined) {
      return;
    }
    remember_status(target_draft, index);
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
      if (outcome === "cancelled") {
        restore_status(target_draft, index);
        return;
      }
      if (outcome === "failed" || asked.value) {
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
    const outcome = await guarded(
      target_draft,
      { kind: "question", step: index },
      async (signal) => {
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
      },
    );
    if (outcome === "cancelled" && target_draft.states[index]?.question == null) {
      restore_status(target_draft, index);
    }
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
    remember_status(target_draft, index);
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
    if (question == null) {
      return;
    }
    const list = rejected.get(step_key(target_draft, index)) ?? [];
    rejected.set(step_key(target_draft, index), [...list, { question, feedback: feedback.trim() }]);
    await ask(port, target_draft, index, "");
  }

  function cancel_question(target_draft: OpeningDraft): void {
    const index = target_draft.current;
    edit(target_draft, (current) => {
      const target = current.states[index];
      if (target !== undefined) {
        target.question = null;
      }
    });
    rejected.delete(step_key(target_draft, index));
    restore_status(target_draft, index);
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
    if (question === null || question === undefined) {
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
      mark_later_stale(current, index);
    });
  }

  async function next(port: OpeningPort, target_draft: OpeningDraft): Promise<void> {
    const index = target_draft.current + 1;
    const state = target_draft.states[index];
    if (state === undefined) {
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
