import type {
  OpeningBookEntry,
  OpeningCharacter,
  OpeningEntryChanges,
  OpeningEntryInput,
  OpeningHost,
} from "../modules/opening/opening_host.js";
import { CodedError } from "../modules/failure.js";

type RawEntry = Record<string, unknown>;

/** The JS-Slash-Runner methods the opening page needs, checked one by one before use. */
interface OpeningHelperSurface {
  getWorldbookNames(): unknown;
  getWorldbook(name: string): Promise<unknown>;
  createWorldbook(name: string, entries?: readonly RawEntry[]): Promise<boolean>;
  replaceWorldbook(name: string, entries: readonly RawEntry[]): Promise<void>;
  deleteWorldbook(name: string): Promise<boolean>;
  getChatWorldbookName(chat: "current"): unknown;
  rebindChatWorldbook(chat: "current", name: string): Promise<void>;
  getPresetNames(): unknown;
  getProxyPresetNames(): unknown;
  createChatMessages(
    messages: readonly { role: "assistant"; name: string; message: string }[],
    options: { refresh: "affected" },
  ): Promise<void>;
}

const REQUIRED_METHODS = [
  "getWorldbookNames",
  "getWorldbook",
  "createWorldbook",
  "replaceWorldbook",
  "deleteWorldbook",
  "getChatWorldbookName",
  "rebindChatWorldbook",
  "getPresetNames",
  "getProxyPresetNames",
  "createChatMessages",
] as const;

export class OpeningHostUnavailableError extends Error {
  readonly code = "opening_host_unavailable";

  constructor(missing: readonly string[]) {
    super(`JS-Slash-Runner lacks ${missing.join(", ")}`);
    this.name = "OpeningHostUnavailableError";
  }
}

function is_record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function string_list(value: unknown, what: string): string[] {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new CodedError("host_data_invalid", `TavernHelper returned invalid ${what}`);
  }
  return value;
}

function key_text(key: unknown): string {
  if (typeof key === "string") {
    return key;
  }
  if (key instanceof RegExp) {
    return `/${key.source}/${key.flags}`;
  }
  throw new CodedError("host_data_invalid", "TavernHelper returned an invalid world info key");
}

const REGEX_KEY = /^\/(.+)\/([dgimsuvy]*)$/u;

/** A key typed as `/source/flags` becomes a regex again, so editing keeps regex keys working. */
function key_value(text: string): string | RegExp {
  const match = REGEX_KEY.exec(text);
  if (match?.[1] === undefined) {
    return text;
  }
  try {
    return new RegExp(match[1], match[2]);
  } catch {
    return text;
  }
}

function to_entry(raw: unknown): OpeningBookEntry {
  if (!is_record(raw) || !is_record(raw.strategy) || !is_record(raw.position)) {
    throw new CodedError("host_data_invalid", "TavernHelper returned an invalid world info entry");
  }
  const { uid, name, enabled, content } = raw;
  const { type, keys } = raw.strategy;
  const { order } = raw.position;
  if (
    typeof uid !== "number" ||
    typeof name !== "string" ||
    typeof enabled !== "boolean" ||
    typeof content !== "string" ||
    typeof type !== "string" ||
    !Array.isArray(keys) ||
    typeof order !== "number"
  ) {
    throw new CodedError("host_data_invalid", "TavernHelper returned an invalid world info entry");
  }
  return {
    uid,
    name,
    enabled,
    constant: type === "constant",
    keys: keys.map(key_text),
    content,
    order,
  };
}

function apply_input(raw: RawEntry, input: OpeningEntryInput): RawEntry {
  const strategy = is_record(raw.strategy) ? raw.strategy : {};
  const current_keys = new Map(
    (Array.isArray(strategy.keys) ? strategy.keys : []).map((key: unknown) => [key_text(key), key]),
  );
  // "vectorized" also reads as not constant, so the type only changes with the switch.
  const keeps_type =
    strategy.type !== undefined && (strategy.type === "constant") === input.constant;
  const position = is_record(raw.position) ? raw.position : {};
  const recursion = is_record(raw.recursion) ? raw.recursion : {};
  const { placement } = input;
  return {
    ...raw,
    name: input.name,
    enabled: input.enabled,
    content: input.content,
    strategy: {
      ...strategy,
      type: keeps_type ? strategy.type : input.constant ? "constant" : "selective",
      keys: input.keys.map((key) => current_keys.get(key) ?? key_value(key)),
    },
    position:
      placement === undefined
        ? { ...position, order: input.order }
        : {
            ...position,
            type: placement.position,
            role: "system",
            depth: placement.depth,
            order: input.order,
          },
    ...(placement === undefined
      ? {}
      : { recursion: { ...recursion, prevent_outgoing: placement.prevent_outgoing } }),
  };
}

function helper_surface(globals: unknown): OpeningHelperSurface {
  const helper = is_record(globals) ? globals.TavernHelper : undefined;
  const missing = REQUIRED_METHODS.filter(
    (method) => !is_record(helper) || typeof helper[method] !== "function",
  );
  if (missing.length > 0) {
    throw new OpeningHostUnavailableError(missing);
  }
  return helper as OpeningHelperSurface;
}

function text_of(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function sillytavern_context(globals: unknown): Record<string, unknown> | null {
  const context = is_record(globals) ? globals.SillyTavern : undefined;
  const get_context = is_record(context) ? context.getContext : undefined;
  if (typeof get_context !== "function") {
    return null;
  }
  const value = (get_context as () => unknown)();
  return is_record(value) ? value : null;
}

function character_worldbooks(helper: unknown): string[] {
  const read = is_record(helper) ? helper.getCharWorldbookNames : undefined;
  if (typeof read !== "function") {
    return [];
  }
  try {
    const books = (read as (character: "current") => unknown)("current");
    if (!is_record(books)) {
      return [];
    }
    const additional: unknown[] = Array.isArray(books.additional) ? books.additional : [];
    return [books.primary, ...additional].filter(
      (name): name is string => typeof name === "string" && name !== "",
    );
  } catch {
    return [];
  }
}

let last_write: Promise<unknown> = Promise.resolve();

/** A save replaces the whole book, so two that overlap would drop one of the changes. */
function in_turn<T>(write: () => Promise<T>): Promise<T> {
  const run = last_write.then(write, write);
  last_write = run;
  return run;
}

export function create_opening_host(globals: unknown): OpeningHost {
  const helper = helper_surface(globals);

  async function raw_entries(book: string): Promise<RawEntry[]> {
    const entries = await helper.getWorldbook(book);
    if (!Array.isArray(entries) || !entries.every(is_record)) {
      throw new CodedError(
        "host_data_invalid",
        `TavernHelper returned invalid entries for world book ${book}`,
      );
    }
    return entries;
  }

  async function delete_book(name: string): Promise<void> {
    if (!(await helper.deleteWorldbook(name))) {
      throw new CodedError("host_write_failed", `World book ${name} was not deleted`);
    }
  }

  async function write_entries(book: string, changes: OpeningEntryChanges): Promise<void> {
    const current = await raw_entries(book);
    const by_uid = new Map(current.map((raw) => [raw.uid, raw]));
    const removed = new Set<unknown>(changes.remove);
    const updates = new Map<unknown, OpeningEntryInput>();
    const added: RawEntry[] = [];
    for (const input of changes.upsert) {
      const source_uid = input.uid ?? input.copy_of;
      const source = source_uid === undefined ? {} : by_uid.get(source_uid);
      if (source === undefined) {
        throw new CodedError("entry_missing", `World book ${book} has no such entry`);
      }
      if (input.uid === undefined) {
        const { uid: _uid, ...rest } = source;
        added.push(apply_input(rest, input));
      } else {
        updates.set(input.uid, input);
      }
    }
    const kept = current
      .filter((raw) => !removed.has(raw.uid))
      .map((raw) => {
        const input = updates.get(raw.uid);
        return input === undefined ? raw : apply_input(raw, input);
      });
    await helper.replaceWorldbook(book, [...kept, ...added]);
  }

  async function rename_book(from: string, to: string): Promise<void> {
    const entries = await raw_entries(from);
    if (!(await helper.createWorldbook(to, entries))) {
      throw new CodedError("book_exists", `A world book named ${to} already exists`, to);
    }
    if (chat_worldbook() === from) {
      await helper.rebindChatWorldbook("current", to);
    }
    await delete_book(from);
  }

  /** JS-Slash-Runner throws when no chat is open. */
  function chat_worldbook(): string | null {
    try {
      const name = helper.getChatWorldbookName("current");
      return typeof name === "string" && name !== "" ? name : null;
    } catch {
      return null;
    }
  }

  return {
    list_worldbooks: () => string_list(helper.getWorldbookNames(), "world book names"),
    async read_entries(book) {
      return (await raw_entries(book)).map(to_entry);
    },
    async create_worldbook(name) {
      if (!(await helper.createWorldbook(name, []))) {
        throw new CodedError("book_exists", `A world book named ${name} already exists`, name);
      }
    },
    save_entries: (book, changes) => in_turn(() => write_entries(book, changes)),
    delete_worldbook: (name) => in_turn(() => delete_book(name)),
    rename_worldbook: (from, to) => in_turn(() => rename_book(from, to)),
    chat_name() {
      const chat_id = sillytavern_context(globals)?.chatId;
      return typeof chat_id === "string" && chat_id !== "" ? chat_id : null;
    },
    character(): OpeningCharacter | null {
      const context = sillytavern_context(globals);
      const characters = context?.characters;
      const id = context?.characterId;
      const card: unknown =
        Array.isArray(characters) && (typeof id === "number" || typeof id === "string")
          ? characters[Number(id)]
          : undefined;
      const data = is_record(card) && is_record(card.data) ? card.data : null;
      const name = is_record(card) ? text_of(card.name) : "";
      if (data === null || name === "") {
        return null;
      }
      return {
        name,
        description: text_of(data.description),
        personality: text_of(data.personality),
        scenario: text_of(data.scenario),
        first_message: text_of(data.first_mes),
        worldbooks: character_worldbooks(is_record(globals) ? globals.TavernHelper : undefined),
      };
    },
    chat_worldbook,
    async bind_chat_worldbook(name) {
      await helper.rebindChatWorldbook("current", name);
    },
    preset_names: () => string_list(helper.getPresetNames(), "preset names"),
    proxy_preset_names: () => string_list(helper.getProxyPresetNames(), "proxy preset names"),
    async append_character_message(speaker, text) {
      await helper.createChatMessages([{ role: "assistant", name: speaker, message: text }], {
        refresh: "affected",
      });
    },
  };
}
