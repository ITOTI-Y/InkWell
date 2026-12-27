import type {
  OpeningBookEntry,
  OpeningHost,
} from "../../../apps/extension/src/modules/opening/opening_host.js";
import type {
  OpeningPort,
  OpeningStructuredRequest,
} from "../../../apps/extension/src/ui/contracts/opening_port.js";

const REPLY_DELAY_MS = 300;

function entry(uid: number, name: string, constant: boolean): OpeningBookEntry {
  return {
    uid,
    name,
    enabled: uid !== 3,
    constant,
    keys: constant ? [] : [name],
    content: `${name}. ${"The harbour lamps burn low while the fog rolls in. ".repeat(12)}`,
    order: uid * 10,
  };
}

function question(index: number) {
  return {
    text: `Harness question ${String(index)}`,
    why: "Decides how the story starts.",
    multiple: index % 2 === 0,
    options: [
      { label: "Rainy harbour", detail: "Quiet and slow" },
      { label: "Night market", detail: "Crowded and loud" },
    ],
  };
}

const WRITTEN_ENTRY = {
  title: "Mist Harbor",
  constant: true,
  keys: ["harbor"],
  content: "A port town that wakes at dusk.",
};

/** Answers opening requests and keeps world books in memory, without a chat host or a model. */
export function create_mock_opening_port(): OpeningPort {
  const books = new Map<string, OpeningBookEntry[]>([
    [
      "Mock world",
      [
        entry(1, "Harbor geography", true),
        entry(2, "Lin Qingshu", false),
        entry(3, "Old lighthouse", false),
      ],
    ],
    ["Mock city", [entry(1, "Night market", false)]],
  ]);
  let bound: string | null = "Mock world";
  let asked = 0;

  function book(name: string): OpeningBookEntry[] {
    const entries = books.get(name);
    if (entries === undefined) {
      throw new Error(`Harness has no world book named ${name}`);
    }
    return entries;
  }

  const host: OpeningHost = {
    list_worldbooks: () => [...books.keys()],
    read_entries: (name) => Promise.resolve([...book(name)]),
    create_worldbook: (name) => {
      books.set(name, []);
      return Promise.resolve();
    },
    save_entries: (name, changes) => {
      const removed = new Set(changes.remove);
      const next = book(name).filter((item) => !removed.has(item.uid));
      for (const { uid, name: title, enabled, constant, keys, content, order } of changes.upsert) {
        const id = uid ?? Math.max(0, ...next.map((item) => item.uid)) + 1;
        const saved = { uid: id, name: title, enabled, constant, keys, content, order };
        const index = next.findIndex((item) => item.uid === id);
        next.splice(index === -1 ? next.length : index, index === -1 ? 0 : 1, saved);
      }
      books.set(name, next);
      return Promise.resolve();
    },
    delete_worldbook: (name) => {
      books.delete(name);
      bound = bound === name ? null : bound;
      return Promise.resolve();
    },
    rename_worldbook: (from, to) => {
      books.set(to, book(from));
      books.delete(from);
      bound = bound === from ? to : bound;
      return Promise.resolve();
    },
    chat_name: () => "Mock chat",
    character: () => ({
      name: "Lin",
      description: "A bookshop owner.",
      personality: "Calm",
      scenario: "A harbour town",
      first_message: "The bell rings.",
      worldbooks: ["Mock world"],
    }),
    chat_worldbook: () => bound,
    bind_chat_worldbook: (name) => {
      bound = name;
      return Promise.resolve();
    },
    preset_names: () => ["in_use", "Mock preset"],
    proxy_preset_names: () => ["Mock proxy"],
    append_character_message: () => Promise.resolve(),
  };

  function reply(schema_name: string): unknown {
    switch (schema_name) {
      case "tavern_canvas_opening_entries":
        return { entries: [WRITTEN_ENTRY, { ...WRITTEN_ENTRY, title: "Lin", constant: false }] };
      case "tavern_canvas_opening_entry":
        return { entry: WRITTEN_ENTRY };
      case "tavern_canvas_opening_message":
        return { speaker: "Lin", text: "The bell over the door rings as you step in." };
      case "tavern_canvas_opening_question":
        return { question: question(9) };
      case "tavern_canvas_opening_next": {
        asked += 1;
        const settled = asked % 3 === 0;
        return {
          aspects: [{ aspect: "Setting", settled }],
          question: settled ? null : question(asked),
        };
      }
      default:
        throw new Error(`Harness has no reply for ${schema_name}`);
    }
  }

  async function answer<T>(request: OpeningStructuredRequest<T>, signal: AbortSignal): Promise<T> {
    await new Promise((resolve) => {
      setTimeout(resolve, REPLY_DELAY_MS);
    });
    signal.throwIfAborted();
    return request.parse(JSON.stringify(reply(request.json_schema.name)));
  }

  return {
    request: (request, _options, signal) => answer(request, signal),
    request_lean: (request, _preamble, signal) => answer(request, signal),
    host: () => Promise.resolve(host),
  };
}
