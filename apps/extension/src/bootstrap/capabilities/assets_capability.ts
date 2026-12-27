import type { Uuid } from "@tavern-canvas/contracts";
import {
  ImageBlobRepository,
  put_image_blob,
  read_image_bytes,
  release_image_blob,
  with_transaction,
  type BusinessRepositories,
  type NamespacedRecord,
  type StorageDatabase,
} from "@tavern-canvas/storage";

import { parse_data_url_image } from "../../modules/assets/reference_image_bytes.js";
import type {
  AssetCategory,
  AssetRecordSummary,
  AssetsCapability,
  AssetsDomainEvent,
  GalleryMediaType,
} from "../../ui/contracts/ui_capabilities.js";
import { capability_unavailable_error } from "../capability_resolution.js";
import {
  DomainEventEmitter,
  read_number,
  read_payload,
  read_string,
  to_json_value,
} from "./_records.js";

type CategoryRepository = Pick<
  BusinessRepositories["character_profiles"],
  "get" | "list" | "put" | "delete"
>;

export interface AssetsCapabilityDeps {
  readonly repositories: BusinessRepositories;
  /** Optional database for content-addressed `image_blobs` reference-image storage. */
  readonly database?: StorageDatabase | null;
  readonly namespace: () => string;
  readonly now: () => string;
  readonly new_id?: () => Uuid;
  readonly on_storage_mutated?: () => void;
}

const ALL_CATEGORIES: readonly AssetCategory[] = [
  "character",
  "outfit",
  "lora",
  "vibe",
  "workflow",
  "prompt_tag",
  "creation",
  "opening",
];

const BLOB_IMAGE_FIELDS: readonly {
  readonly data_url_key: string;
  readonly sha256_key: string;
}[] = [
  { data_url_key: "reference_image", sha256_key: "reference_image_sha256" },
  { data_url_key: "preview_image", sha256_key: "preview_image_sha256" },
  { data_url_key: "image", sha256_key: "image_sha256" },
];

const IMAGE_BLOB_STORES = ["image_records", "image_blobs", "image_thumbnails"] as const;

function repository_for(
  repositories: BusinessRepositories,
  category: AssetCategory,
): CategoryRepository {
  switch (category) {
    case "character":
      return repositories.character_profiles;
    case "vibe":
      return repositories.novelai_vibes;
    case "workflow":
      return repositories.comfy_workflows;
    case "outfit":
      return repositories.outfit_profiles;
    case "lora":
      return repositories.lora_profiles;
    case "prompt_tag":
      return repositories.prompt_tag_presets;
    case "creation":
      return repositories.creation_records;
    case "opening":
      return repositories.opening_records;
  }
}

function to_summary(
  record: NamespacedRecord,
  category: AssetCategory,
  extra_payload?: Readonly<Record<string, unknown>>,
): AssetRecordSummary {
  const payload = read_payload(record);
  return {
    id: record.id,
    category,
    record_key: record.record_key,
    display_name: read_string(payload, "display_name", record.id),
    updated_at: record.updated_at,
    payload: extra_payload === undefined ? payload : { ...payload, ...extra_payload },
  };
}

function by_order(left: NamespacedRecord, right: NamespacedRecord): number {
  const left_order = read_number(read_payload(left), "order", Number.MAX_SAFE_INTEGER);
  const right_order = read_number(read_payload(right), "order", Number.MAX_SAFE_INTEGER);
  if (left_order !== right_order) {
    return left_order - right_order;
  }
  return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
}

/**
 * Merges a subset reorder (e.g. visible records under chat-scope filter) into the full category
 * list without colliding with or displacing hidden chats' records.
 */
export function merge_scope_safe_order(
  all_ordered_ids: readonly Uuid[],
  reordered_subset: readonly Uuid[],
): readonly Uuid[] {
  const subset_set = new Set(reordered_subset);
  const present_subset = reordered_subset.filter((id) => all_ordered_ids.includes(id));
  if (present_subset.length === 0) {
    return all_ordered_ids;
  }
  let cursor = 0;
  return all_ordered_ids.map((id) => {
    if (!subset_set.has(id)) {
      return id;
    }
    const replacement = present_subset[cursor];
    cursor += 1;
    return replacement ?? id;
  });
}

function extract_blob_hashes(payload: Readonly<Record<string, unknown>>): readonly string[] {
  const hashes: string[] = [];
  for (const { sha256_key } of BLOB_IMAGE_FIELDS) {
    const value = payload[sha256_key];
    if (typeof value === "string" && value.length === 64) {
      hashes.push(value);
    }
  }
  return hashes;
}

export function create_assets_capability(deps: AssetsCapabilityDeps): AssetsCapability {
  const events = new DomainEventEmitter<AssetsDomainEvent>();
  const new_id = deps.new_id ?? (() => crypto.randomUUID());
  const database = deps.database ?? null;

  async function store_blob_bytes(
    bytes: Uint8Array,
    media_type: GalleryMediaType,
  ): Promise<string> {
    if (database === null) {
      throw capability_unavailable_error("IndexedDB is required to store reference image blobs");
    }
    const blobs = new ImageBlobRepository(database);
    const stored = await with_transaction(database, IMAGE_BLOB_STORES, (transaction) =>
      put_image_blob(transaction, blobs, bytes, media_type),
    );
    deps.on_storage_mutated?.();
    return stored.sha256;
  }

  async function increment_blob_ref(sha256: string): Promise<void> {
    if (database === null) {
      return;
    }
    const blobs = new ImageBlobRepository(database);
    await with_transaction(database, ["image_blobs"], async (transaction) => {
      const existing = await blobs.get(sha256, transaction);
      if (existing !== null) {
        await blobs.put({ ...existing, ref_count: existing.ref_count + 1 }, transaction);
      }
    });
  }

  async function release_blob_refs(hashes: readonly string[]): Promise<void> {
    if (database === null || hashes.length === 0) {
      return;
    }
    const blobs = new ImageBlobRepository(database);
    await with_transaction(database, IMAGE_BLOB_STORES, async (transaction) => {
      for (const sha256 of hashes) {
        await release_image_blob(transaction, blobs, sha256).catch(() => false);
      }
    });
    deps.on_storage_mutated?.();
  }

  async function offload_payload_images(
    incoming: Readonly<Record<string, unknown>>,
    previous: Readonly<Record<string, unknown>> | null,
  ): Promise<Record<string, unknown>> {
    const next: Record<string, unknown> = { ...incoming };
    if (database === null) {
      return next;
    }
    const hashes_to_release: string[] = [];
    for (const { data_url_key, sha256_key } of BLOB_IMAGE_FIELDS) {
      const prev_sha =
        previous !== null && typeof previous[sha256_key] === "string" ? previous[sha256_key] : null;
      const raw_data_url = next[data_url_key];
      const decoded = typeof raw_data_url === "string" ? parse_data_url_image(raw_data_url) : null;
      if (decoded !== null) {
        try {
          const sha256 = await store_blob_bytes(decoded.bytes, decoded.media_type);
          next[sha256_key] = sha256;
          Reflect.deleteProperty(next, data_url_key);
          if (prev_sha !== null && prev_sha !== sha256) {
            hashes_to_release.push(prev_sha);
          }
        } catch {
          // If bytes fail magic-byte validation, keep the incoming value intact instead of dropping user data.
        }
      } else {
        const next_sha = typeof next[sha256_key] === "string" ? next[sha256_key] : null;
        if (prev_sha !== null && next_sha !== prev_sha) {
          hashes_to_release.push(prev_sha);
        }
      }
    }
    if (hashes_to_release.length > 0) {
      await release_blob_refs(hashes_to_release);
    }
    return next;
  }

  async function load_vibe_cached_models(
    namespace: string,
  ): Promise<ReadonlyMap<string, readonly string[]>> {
    const encodings = await deps.repositories.novelai_vibe_encodings
      .list(namespace)
      .catch(() => []);
    const by_sha = new Map<string, Set<string>>();
    for (const encoding of encodings) {
      const set = by_sha.get(encoding.image_sha256) ?? new Set<string>();
      set.add(encoding.model_id);
      by_sha.set(encoding.image_sha256, set);
    }
    const result = new Map<string, readonly string[]>();
    for (const [sha, models] of by_sha) {
      result.set(sha, [...models].sort());
    }
    return result;
  }

  async function list(category: AssetCategory): Promise<readonly AssetRecordSummary[]> {
    const namespace = deps.namespace();
    const records = await repository_for(deps.repositories, category).list(namespace);
    const sorted = [...records].sort(by_order);
    if (category !== "vibe") {
      return sorted.map((record) => to_summary(record, category));
    }
    const cached_models_by_sha = await load_vibe_cached_models(namespace);
    return sorted.map((record) => vibe_summary(record, cached_models_by_sha));
  }

  function vibe_summary(
    record: NamespacedRecord,
    cached_models_by_sha: ReadonlyMap<string, readonly string[]>,
  ): AssetRecordSummary {
    const sha = read_payload(record).image_sha256;
    const cached_models = typeof sha === "string" ? (cached_models_by_sha.get(sha) ?? []) : [];
    return to_summary(record, "vibe", { cached_models });
  }

  async function announce(
    record: NamespacedRecord,
    category: AssetCategory,
  ): Promise<AssetRecordSummary> {
    const summary =
      category === "vibe"
        ? vibe_summary(record, await load_vibe_cached_models(record.namespace))
        : to_summary(record, category);
    events.emit({ type: "asset_upserted", asset: summary });
    return summary;
  }

  async function remove_one(category: AssetCategory, asset_id: Uuid): Promise<void> {
    const repository = repository_for(deps.repositories, category);
    const namespace = deps.namespace();
    const existing = await repository.get(namespace, asset_id);
    await repository.delete(namespace, asset_id);
    if (existing !== null) {
      await release_blob_refs(extract_blob_hashes(read_payload(existing)));
    }
    events.emit({ type: "asset_removed", category, asset_id });
  }

  return {
    async load() {
      const entries = await Promise.all(
        ALL_CATEGORIES.map(async (category) => [category, await list(category)] as const),
      );
      return Object.fromEntries(entries) as Readonly<
        Record<AssetCategory, readonly AssetRecordSummary[]>
      >;
    },
    load_category: list,
    subscribe: (handler) => events.subscribe(handler),
    async save(category, asset) {
      const repository = repository_for(deps.repositories, category);
      const namespace = deps.namespace();
      const existing = await repository.get(namespace, asset.id);
      const now = deps.now();
      const order =
        existing === null
          ? Math.max(
              -1,
              ...(await repository.list(namespace)).map((record) =>
                read_number(read_payload(record), "order", -1),
              ),
            ) + 1
          : read_number(read_payload(existing), "order", Number.MAX_SAFE_INTEGER);
      const normalized_payload = await offload_payload_images(
        asset.payload,
        existing === null ? null : read_payload(existing),
      );
      const record: NamespacedRecord = {
        schema_version: 1,
        id: asset.id,
        namespace,
        record_key: `${namespace}:${asset.id}`,
        created_at: existing?.created_at ?? now,
        updated_at: now,
        payload: to_json_value({
          ...normalized_payload,
          display_name: asset.display_name,
          ...(order === Number.MAX_SAFE_INTEGER ? {} : { order }),
        }),
      };
      await repository.put(namespace, record);
      return announce(record, category);
    },
    async duplicate(category, asset_id, display_name) {
      const repository = repository_for(deps.repositories, category);
      const namespace = deps.namespace();
      const existing = await repository.get(namespace, asset_id);
      if (existing === null) {
        throw capability_unavailable_error(`Asset ${category}/${asset_id} no longer exists`);
      }
      const source_payload = read_payload(existing);
      const source_name = read_string(source_payload, "display_name", existing.id);
      const next_name =
        display_name !== undefined && display_name.trim().length > 0
          ? display_name.trim()
          : `${source_name} (Copy)`;
      const all = await repository.list(namespace);
      const next_order =
        Math.max(-1, ...all.map((record) => read_number(read_payload(record), "order", -1))) + 1;
      for (const sha of extract_blob_hashes(source_payload)) {
        await increment_blob_ref(sha);
      }
      const id = new_id();
      const now = deps.now();
      const record: NamespacedRecord = {
        schema_version: 1,
        id,
        namespace,
        record_key: `${namespace}:${id}`,
        created_at: now,
        updated_at: now,
        payload: to_json_value({
          ...source_payload,
          display_name: next_name,
          order: next_order,
        }),
      };
      await repository.put(namespace, record);
      return announce(record, category);
    },
    remove: remove_one,
    async bulk_remove(category, asset_ids) {
      for (const asset_id of asset_ids) {
        await remove_one(category, asset_id);
      }
    },
    async reorder(category, ordered_ids) {
      const repository = repository_for(deps.repositories, category);
      const namespace = deps.namespace();
      const all = [...(await repository.list(namespace))].sort(by_order);
      const merged_ids = merge_scope_safe_order(
        all.map((record) => record.id),
        ordered_ids,
      );
      const now = deps.now();
      for (const [index, asset_id] of merged_ids.entries()) {
        // Read just before writing, so an edit saved while the others were written is not undone.
        const existing = await repository.get(namespace, asset_id);
        if (existing === null) {
          continue;
        }
        const current_order = read_number(read_payload(existing), "order", -1);
        if (current_order === index) {
          continue;
        }
        const updated: NamespacedRecord = {
          ...existing,
          updated_at: now,
          payload: to_json_value({ ...read_payload(existing), order: index }),
        };
        await repository.put(namespace, updated);
      }
    },
    store_blob: store_blob_bytes,
    async read_blob(sha256) {
      if (database === null) {
        return null;
      }
      return read_image_bytes(database, sha256);
    },
  };
}
