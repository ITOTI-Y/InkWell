import {
  SettingsDocumentRepository,
  type JsonValue,
  type StorageDatabase,
} from "@tavern-canvas/storage";

/**
 * Condensed versions of world book entries, kept by book name and entry uid with a hash of the
 * original text. A stale hash means the entry changed since, and the original is sent instead.
 */
export interface SlimEntry {
  readonly hash: string;
  readonly slim: string;
}

export const WORLD_INFO_SLIMS_DOCUMENT_KEY = "world_info_slims" as const;
const LEGACY_STORAGE_KEY = "tavern_canvas.world_info_slims.v1";

/** Macros whose value changes per scan; such an entry is never condensed. */
const RANDOM_MACRO = /\{\{\s*(?:random|roll|pick)\b/iu;

export function is_slimmable(content: string): boolean {
  return !RANDOM_MACRO.test(content);
}

/** FNV-1a over the text with its length; enough to notice an edited entry. */
export function content_hash(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193) >>> 0;
  }
  return `${hash.toString(16)}-${String(text.length)}`;
}

export type SlimBooksMap = Record<string, Record<string, SlimEntry>>;

function parse_books_value(value: unknown): SlimBooksMap {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return {};
  }
  const books: SlimBooksMap = {};
  for (const [book_name, raw_entries] of Object.entries(value)) {
    if (typeof raw_entries !== "object" || raw_entries === null || Array.isArray(raw_entries)) {
      continue;
    }
    const entries: Record<string, SlimEntry> = {};
    for (const [uid_key, raw_entry] of Object.entries(raw_entries as Record<string, unknown>)) {
      if (
        typeof raw_entry === "object" &&
        raw_entry !== null &&
        typeof (raw_entry as { hash?: unknown }).hash === "string" &&
        typeof (raw_entry as { slim?: unknown }).slim === "string"
      ) {
        entries[uid_key] = {
          hash: (raw_entry as { hash: string }).hash,
          slim: (raw_entry as { slim: string }).slim,
        };
      }
    }
    if (Object.keys(entries).length > 0) {
      books[book_name] = entries;
    }
  }
  return books;
}

function parse_books(raw: string | null): SlimBooksMap {
  try {
    return parse_books_value(JSON.parse(raw ?? "{}"));
  } catch {
    return {};
  }
}

export interface StoredSlim {
  readonly uid: number;
  readonly hash: string;
  readonly slim: string;
}

export interface SlimStore {
  /** The condensed text when one is stored for this exact original. */
  lookup(book: string, uid: number, hash: string): string | null;
  /** The stored entry whatever original it was made from; `null` when there is none. */
  get(book: string, uid: number): SlimEntry | null;
  save(book: string, entries: readonly StoredSlim[]): void;
  /** Removes and returns the stored entry, so it can be saved back. */
  remove(book: string, uid: number): SlimEntry | null;
  /** Stored entries of a book that still match `current` original hashes, by uid. */
  matching(book: string, current: ReadonlyMap<number, string>): ReadonlyMap<number, string>;
  /** Snapshot of all cached slim entries grouped by book name. */
  snapshot?(): Readonly<Record<string, Readonly<Record<string, SlimEntry>>>>;
  /** Waits for any pending IndexedDB write to complete. */
  flush?(): Promise<void>;
  /** Hydrates from IndexedDB (and migrates any legacy localStorage entries). */
  hydrate?(): Promise<void>;
}

/**
 * Legacy `Storage`-backed slim store, kept for tests and environments without IndexedDB.
 */
export function create_slim_store(storage: Storage): SlimStore {
  let raw: string | null = null;
  let books: SlimBooksMap = {};
  const current = (): SlimBooksMap => {
    const next = storage.getItem(LEGACY_STORAGE_KEY);
    if (next !== raw) {
      raw = next;
      books = parse_books(next);
    }
    return books;
  };
  const write = (next: SlimBooksMap): void => {
    raw = JSON.stringify(next);
    books = next;
    storage.setItem(LEGACY_STORAGE_KEY, raw);
  };
  return {
    lookup(book, uid, hash) {
      const entry = current()[book]?.[String(uid)];
      return entry !== undefined && entry.hash === hash ? entry.slim : null;
    },
    get(book, uid) {
      return current()[book]?.[String(uid)] ?? null;
    },
    save(book, entries) {
      const all = current();
      const stored = { ...all[book] };
      for (const entry of entries) {
        stored[String(entry.uid)] = { hash: entry.hash, slim: entry.slim };
      }
      write({ ...all, [book]: stored });
    },
    remove(book, uid) {
      const all = current();
      const entry = all[book]?.[String(uid)];
      if (entry === undefined) {
        return null;
      }
      const { [String(uid)]: _removed, ...rest } = all[book] ?? {};
      write({ ...all, [book]: rest });
      return entry;
    },
    matching(book, hashes) {
      const stored = current()[book];
      const result = new Map<number, string>();
      for (const [uid, hash] of hashes) {
        const entry = stored?.[String(uid)];
        if (entry !== undefined && entry.hash === hash) {
          result.set(uid, entry.slim);
        }
      }
      return result;
    },
    snapshot() {
      return structuredClone(current());
    },
  };
}

/**
 * IndexedDB-backed worldbook slim cache persisted in `settings_documents` under `world_info_slims`,
 * with lossless one-time migration from legacy `localStorage` and a synchronous in-memory mirror
 * for zero-latency generation hooks.
 */
export function create_indexeddb_slim_store(
  database: StorageDatabase,
  namespace: () => string,
  legacy_storage?: Storage | null,
): SlimStore {
  const repository = new SettingsDocumentRepository(database);
  let books: SlimBooksMap = {};
  let pending_write: Promise<void> = Promise.resolve();

  function persist(snapshot: SlimBooksMap): void {
    const payload = structuredClone(snapshot) as unknown as JsonValue;
    const ns = namespace();
    pending_write = pending_write
      .catch(() => undefined)
      .then(async () => {
        await repository.upsert(ns, WORLD_INFO_SLIMS_DOCUMENT_KEY, payload);
      });
  }

  async function hydrate(): Promise<void> {
    const ns = namespace();
    const stored = await repository.get(ns, WORLD_INFO_SLIMS_DOCUMENT_KEY);
    if (stored !== null) {
      books = parse_books_value(stored.payload);
      return;
    }
    if (legacy_storage !== undefined && legacy_storage !== null) {
      const legacy_raw = legacy_storage.getItem(LEGACY_STORAGE_KEY);
      if (legacy_raw !== null) {
        const migrated = parse_books(legacy_raw);
        books = migrated;
        if (Object.keys(migrated).length > 0) {
          await repository.upsert(
            ns,
            WORLD_INFO_SLIMS_DOCUMENT_KEY,
            structuredClone(migrated) as unknown as JsonValue,
          );
        }
      }
    }
  }

  return {
    lookup(book, uid, hash) {
      const entry = books[book]?.[String(uid)];
      return entry !== undefined && entry.hash === hash ? entry.slim : null;
    },
    get(book, uid) {
      return books[book]?.[String(uid)] ?? null;
    },
    save(book, entries) {
      const stored = { ...books[book] };
      for (const entry of entries) {
        stored[String(entry.uid)] = { hash: entry.hash, slim: entry.slim };
      }
      books = { ...books, [book]: stored };
      persist(books);
    },
    remove(book, uid) {
      const entry = books[book]?.[String(uid)];
      if (entry === undefined) {
        return null;
      }
      const { [String(uid)]: _removed, ...rest } = books[book] ?? {};
      if (Object.keys(rest).length === 0) {
        const { [book]: _removed_book, ...remaining_books } = books;
        books = remaining_books;
      } else {
        books = { ...books, [book]: rest };
      }
      persist(books);
      return entry;
    },
    matching(book, hashes) {
      const stored = books[book];
      const result = new Map<number, string>();
      for (const [uid, hash] of hashes) {
        const entry = stored?.[String(uid)];
        if (entry !== undefined && entry.hash === hash) {
          result.set(uid, entry.slim);
        }
      }
      return result;
    },
    snapshot() {
      return structuredClone(books);
    },
    async flush() {
      await pending_write;
    },
    hydrate,
  };
}
