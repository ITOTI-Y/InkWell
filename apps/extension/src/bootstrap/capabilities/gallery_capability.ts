import {
  ProviderIdSchema,
  Sha256Schema,
  type GalleryImageMetadata,
  type ProviderId,
  type Uuid,
} from "@tavern-canvas/contracts";
import {
  delete_image_record,
  detach_image_from_message,
  put_image,
  put_image_thumbnail,
  read_image_bytes,
  read_image_size,
  read_image_thumbnail,
  update_image_metadata,
  type GalleryImageRecord,
  type GalleryImageRecordRepository,
  type StorageDatabase,
} from "@tavern-canvas/storage";

import type {
  GalleryCapability,
  GalleryDomainEvent,
  GalleryImportInput,
  GalleryMediaType,
  GalleryMetadataPatch,
  GalleryRecordSummary,
  SourceRevealOutcome,
} from "../../ui/contracts/ui_capabilities.js";
import { CodedError } from "../../modules/failure.js";
import { capability_unavailable_error } from "../capability_resolution.js";
import { DomainEventEmitter } from "./_records.js";

/** Marks a record that was imported; generated images carry the hash of their request. */
const IMPORT_ANCHOR = Sha256Schema.parse("0".repeat(64));
/** Stored records need a description and a provider, so this text marks an import that has neither. */
const UNKNOWN_IMPORT = "imported image";

export interface GalleryCapabilityDeps {
  readonly database: StorageDatabase;
  readonly repository: GalleryImageRecordRepository;
  readonly namespace: () => string;
  readonly now: () => string;
  readonly new_id?: () => Uuid;
  /** Scrolls the chat to a message; `null` when no host chat is available. */
  readonly reveal_message: ((chat_id: string, message_id: number) => SourceRevealOutcome) | null;
  /** Scales image bytes down to a WebP preview. */
  readonly make_thumbnail: (bytes: Uint8Array, media_type: string) => Promise<Uint8Array>;
  /** Optional external subscription source (e.g. `create_image_store_port`) to emit live `record_upserted` events. */
  readonly external_upserts?: DomainEventEmitter<GalleryImageRecord>;
  readonly on_storage_mutated?: () => void;
}

/** Video records have no grid representation and are filtered out instead of coerced into an image type. */
function to_gallery_media_type(record: GalleryImageRecord): GalleryMediaType | null {
  switch (record.media_type) {
    case "image/png":
    case "image/jpeg":
    case "image/webp":
      return record.media_type;
    case "video/mp4":
      return null;
  }
}

export function gallery_record_to_summary(record: GalleryImageRecord): GalleryRecordSummary | null {
  const media_type = to_gallery_media_type(record);
  if (media_type === null) {
    return null;
  }
  const { generation_anchor, scene_description, negative_constraints } =
    record.generation_parameters;
  const imported = generation_anchor === IMPORT_ANCHOR;
  const provider_id: ProviderId | null =
    imported && scene_description === UNKNOWN_IMPORT
      ? null
      : ProviderIdSchema.parse(record.provider_id);
  const detached_from_message = record.detached_from_message;
  const corrupted = record.corrupted;
  const quarantined = detached_from_message || corrupted || record.quarantined;
  const meta = record.generation_metadata;
  return {
    id: record.id,
    provider_id,
    source_chat_id: record.source_message?.chat_id ?? null,
    source_message_id:
      record.source_message === null ? null : Number.parseInt(record.source_message.message_id, 10),
    media_type,
    width: record.width ?? null,
    height: record.height ?? null,
    pinned: record.pinned,
    quarantined,
    detached_from_message,
    corrupted,
    note: record.note ?? "",
    tags: record.tags ?? [],
    positive_prompt: meta?.positive_prompt ?? (imported ? null : scene_description),
    negative_prompt: meta?.negative_prompt ?? negative_constraints ?? null,
    model_id: meta?.model_id ?? null,
    seed: meta?.seed === undefined ? null : String(meta.seed),
    steps: meta?.steps ?? null,
    cfg_scale: meta?.cfg_scale ?? null,
    sampler: meta?.sampler ?? null,
    created_at: record.created_at,
  };
}

function parse_optional_seed(raw: string | null | undefined): number | undefined {
  if (raw === undefined || raw === null) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (!/^\d+$/u.test(trimmed)) {
    return undefined;
  }
  const value = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}

function to_storage_metadata_patch(patch: GalleryMetadataPatch): GalleryImageMetadata {
  const seed = parse_optional_seed(patch.seed);
  return {
    ...(patch.note === undefined ? {} : { note: patch.note }),
    ...(patch.tags === undefined ? {} : { tags: [...patch.tags] }),
    ...(typeof patch.positive_prompt === "string"
      ? { positive_prompt: patch.positive_prompt }
      : {}),
    ...(typeof patch.negative_prompt === "string"
      ? { negative_prompt: patch.negative_prompt }
      : {}),
    ...(typeof patch.model_id === "string" && patch.model_id.trim().length > 0
      ? { model_id: patch.model_id.trim() }
      : {}),
    ...(seed === undefined ? {} : { seed }),
    ...(typeof patch.steps === "number" ? { steps: patch.steps } : {}),
    ...(typeof patch.cfg_scale === "number" ? { cfg_scale: patch.cfg_scale } : {}),
    ...(typeof patch.sampler === "string" && patch.sampler.trim().length > 0
      ? { sampler: patch.sampler.trim() }
      : {}),
  };
}

export function create_gallery_capability(deps: GalleryCapabilityDeps): GalleryCapability {
  const events = new DomainEventEmitter<GalleryDomainEvent>();
  const new_id = deps.new_id ?? (() => crypto.randomUUID());

  deps.external_upserts?.subscribe((record) => {
    const summary = gallery_record_to_summary(record);
    if (summary !== null) {
      events.emit({ type: "record_upserted", record: summary });
    }
  });

  async function read(record_id: Uuid): Promise<GalleryImageRecord> {
    const record = await deps.repository.get(deps.namespace(), record_id);
    if (record === null) {
      throw new CodedError("image_missing", `Gallery record ${record_id} no longer exists`);
    }
    return record;
  }

  async function write(record: GalleryImageRecord): Promise<GalleryRecordSummary> {
    await deps.repository.put(deps.namespace(), record);
    const summary = gallery_record_to_summary(record);
    if (summary === null) {
      throw capability_unavailable_error(`Gallery record ${record.id} is not an image`);
    }
    events.emit({ type: "record_upserted", record: summary });
    return summary;
  }

  async function remove(record_id: Uuid): Promise<void> {
    await delete_image_record(deps.database, deps.namespace(), record_id);
    events.emit({ type: "record_removed", record_id });
    deps.on_storage_mutated?.();
  }

  return {
    async load() {
      const records = await deps.repository.list(deps.namespace());
      return records.flatMap((record) => {
        const summary = gallery_record_to_summary(record);
        return summary === null ? [] : [summary];
      });
    },
    subscribe: (handler) => events.subscribe(handler),
    async read_bytes(record_id) {
      const record = await read(record_id);
      const bytes = await read_image_bytes(deps.database, record.sha256);
      if (bytes === null) {
        throw new CodedError(
          "image_missing",
          `Gallery record ${record_id} has no stored bytes; the blob was evicted`,
        );
      }
      return bytes;
    },
    async read_thumbnail(record_id) {
      const record = await read(record_id);
      const stored = await read_image_thumbnail(deps.database, record.sha256);
      if (stored !== null && record.width !== undefined) {
        return stored.bytes;
      }
      const bytes = await read_image_bytes(deps.database, record.sha256);
      if (bytes === null) {
        throw new CodedError(
          "image_missing",
          `Gallery record ${record_id} has no stored bytes; the blob was evicted`,
        );
      }
      const size = record.width === undefined ? read_image_size(bytes) : null;
      if (size !== null) {
        await write({ ...record, ...size });
      }
      if (stored !== null) {
        return stored.bytes;
      }
      const thumbnail = await deps.make_thumbnail(bytes, record.media_type);
      await put_image_thumbnail(deps.database, record.sha256, thumbnail, "image/webp");
      return thumbnail;
    },
    async pin(record_id, pinned) {
      const record = await read(record_id);
      await write({ ...record, pinned, updated_at: deps.now() });
    },
    async detach_from_message(record_id) {
      const updated = await detach_image_from_message(
        deps.database,
        deps.namespace(),
        record_id,
        deps.now(),
      );
      const summary = gallery_record_to_summary(updated);
      if (summary !== null) {
        events.emit({ type: "record_upserted", record: summary });
      }
    },
    async reveal_source(record_id) {
      const source = (await read(record_id)).source_message;
      if (source === null || deps.reveal_message === null) {
        return "not_found";
      }
      return deps.reveal_message(source.chat_id, Number.parseInt(source.message_id, 10));
    },
    delete_record: remove,
    async bulk_delete(record_ids) {
      for (const record_id of record_ids) {
        await remove(record_id);
      }
    },
    async import_image(input: GalleryImportInput): Promise<GalleryRecordSummary> {
      const id = new_id();
      const created_at = deps.now();
      const seed = parse_optional_seed(input.seed);
      const generation_metadata = {
        ...(typeof input.positive_prompt === "string"
          ? { positive_prompt: input.positive_prompt }
          : {}),
        ...(typeof input.negative_prompt === "string"
          ? { negative_prompt: input.negative_prompt }
          : {}),
        ...(typeof input.model_id === "string" && input.model_id.trim().length > 0
          ? { model_id: input.model_id.trim() }
          : {}),
        ...(seed === undefined ? {} : { seed }),
        ...(typeof input.steps === "number" ? { steps: input.steps } : {}),
        ...(typeof input.cfg_scale === "number" ? { cfg_scale: input.cfg_scale } : {}),
        ...(typeof input.sampler === "string" && input.sampler.trim().length > 0
          ? { sampler: input.sampler.trim() }
          : {}),
      };
      const record = await put_image(deps.database, deps.namespace(), {
        id,
        bytes: input.bytes,
        claimed_media_type: input.media_type,
        created_at,
        metadata: {
          provider_id: input.provider_id ?? "novelai",
          source_message: null,
          generation_parameters: {
            generation_anchor: IMPORT_ANCHOR,
            scene_description:
              input.provider_id === undefined
                ? UNKNOWN_IMPORT
                : `image imported from ${input.provider_id}`,
          },
          ...(input.note === undefined ? {} : { note: input.note }),
          ...(input.tags === undefined ? {} : { tags: [...new Set(input.tags)] }),
          ...(Object.keys(generation_metadata).length > 0 ? { generation_metadata } : {}),
        },
      });
      const summary = gallery_record_to_summary(record);
      if (summary === null) {
        throw capability_unavailable_error(`Imported file ${id} is not a supported image`);
      }
      events.emit({ type: "record_upserted", record: summary });
      deps.on_storage_mutated?.();
      return summary;
    },
    async update_metadata(record_id, patch) {
      const updated = await update_image_metadata(
        deps.database,
        deps.namespace(),
        record_id,
        to_storage_metadata_patch(patch),
        deps.now(),
      );
      const summary = gallery_record_to_summary(updated);
      if (summary === null) {
        throw capability_unavailable_error(`Gallery record ${record_id} is not an image`);
      }
      events.emit({ type: "record_upserted", record: summary });
      return summary;
    },
  };
}
