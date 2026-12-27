import type { ProviderId, Uuid } from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

import type {
  GalleryDomainEvent,
  GalleryImportInput,
  GalleryMetadataPatch,
  GalleryRecordSummary,
  SourceRevealOutcome,
} from "../contracts/ui_capabilities.js";
import { upsert_by_id } from "../controllers/studio_state.js";
import { useDiagnosticsStore } from "./use_diagnostics_store.js";
import { useShellStore } from "./use_shell_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";
import { useToastStore } from "./use_toast_store.js";
import type { DeferredRemoveLabels } from "./use_assets_store.js";

export type GalleryTimeFilter = "all" | "today" | "week" | "month";
export type GalleryStatusFilter = "all" | "pinned" | "detached" | "corrupted";

/** Provider filter value for imported pictures whose origin is unknown. */
export const IMPORTED_PROVIDER = "imported";

const DAY_MS = 24 * 60 * 60 * 1000;

function newest_first(records: readonly GalleryRecordSummary[]): readonly GalleryRecordSummary[] {
  return [...records].sort((left, right) =>
    left.created_at === right.created_at ? 0 : left.created_at < right.created_at ? 1 : -1,
  );
}

function range_cutoff_iso(range: GalleryTimeFilter): string | null {
  switch (range) {
    case "all":
      return null;
    case "today":
      return new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
    case "week":
      return new Date(Date.now() - 7 * DAY_MS).toISOString();
    case "month":
      return new Date(Date.now() - 30 * DAY_MS).toISOString();
  }
}

function is_detached(record: GalleryRecordSummary): boolean {
  return record.detached_from_message || (record.quarantined && !record.corrupted);
}

function matches_search(record: GalleryRecordSummary, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === "") {
    return true;
  }
  const fields: (string | null | undefined)[] = [
    record.id,
    record.provider_id,
    record.note,
    record.positive_prompt,
    record.negative_prompt,
    record.model_id,
    record.seed,
    record.sampler,
    ...record.tags,
  ];
  return fields.some((field) => typeof field === "string" && field.toLowerCase().includes(needle));
}

/**
 * Reactive gallery records (auto-updated when new images are generated), multi-dimensional
 * filtering (splitting pinned, detached_from_message, and corrupted), multi-select, contextual
 * inspector synchronization, metadata/note/tag CRUD, and consolidated undo deletion.
 */
export const useGalleryStore = defineStore("gallery", () => {
  const records = ref<readonly GalleryRecordSummary[]>([]);
  const selected_record_id = ref<Uuid | null>(null);
  const preview_record_id = ref<Uuid | null>(null);
  /** Records whose prompt is being drawn again; the drawing outlives the inspector that started it. */
  const redrawing_ids = ref<ReadonlySet<Uuid>>(new Set());
  const checked_ids = ref<ReadonlySet<Uuid>>(new Set());

  const search_query = ref("");
  const provider_filter = ref<string>("all");
  const time_filter = ref<GalleryTimeFilter>("all");
  const status_filter = ref<GalleryStatusFilter>("all");

  const hidden_ids = new Set<Uuid>();

  const selected_record = computed<GalleryRecordSummary | null>(
    () => records.value.find((record) => record.id === selected_record_id.value) ?? null,
  );

  const preview_record = computed<GalleryRecordSummary | null>(
    () => records.value.find((record) => record.id === preview_record_id.value) ?? null,
  );

  const available_providers = computed<readonly (ProviderId | typeof IMPORTED_PROVIDER)[]>(() => [
    ...new Set(records.value.map((record) => record.provider_id ?? IMPORTED_PROVIDER)),
  ]);

  const filtered_records = computed<readonly GalleryRecordSummary[]>(() => {
    const cutoff = range_cutoff_iso(time_filter.value);
    return records.value.filter((record) => {
      if (
        provider_filter.value !== "all" &&
        (record.provider_id ?? IMPORTED_PROVIDER) !== provider_filter.value
      ) {
        return false;
      }
      if (status_filter.value === "pinned" && !record.pinned) {
        return false;
      }
      if (status_filter.value === "detached" && !is_detached(record)) {
        return false;
      }
      if (status_filter.value === "corrupted" && !record.corrupted) {
        return false;
      }
      if (cutoff !== null && record.created_at < cutoff) {
        return false;
      }
      return matches_search(record, search_query.value);
    });
  });

  function set_records(next: readonly GalleryRecordSummary[]): void {
    records.value = newest_first(next.filter((record) => !hidden_ids.has(record.id)));
  }

  function upsert(record: GalleryRecordSummary): void {
    if (!hidden_ids.has(record.id)) {
      records.value = newest_first(upsert_by_id(records.value, record, (item) => item.id));
    }
  }

  function apply_event(event: GalleryDomainEvent): void {
    if (event.type === "record_upserted") {
      upsert(event.record);
    } else {
      records.value = records.value.filter((item) => item.id !== event.record_id);
      if (selected_record_id.value === event.record_id) {
        selected_record_id.value = null;
      }
      if (preview_record_id.value === event.record_id) {
        preview_record_id.value = null;
      }
      if (checked_ids.value.has(event.record_id)) {
        const next = new Set(checked_ids.value);
        next.delete(event.record_id);
        checked_ids.value = next;
      }
    }
  }

  async function load(): Promise<readonly GalleryRecordSummary[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.gallery.load();
    if (!runtime.stopped) {
      set_records(list);
    }
    return list;
  }

  function select_record(record_id: Uuid | null, sync_inspector = true): void {
    selected_record_id.value = record_id;
    if (sync_inspector) {
      useShellStore().select_inspector_record(
        record_id === null ? null : { kind: "gallery_record", record_id },
      );
    }
  }

  function open_preview(record_id: Uuid): void {
    preview_record_id.value = record_id;
  }

  function close_preview(): void {
    preview_record_id.value = null;
  }

  /** Runs `redraw` unless this record is already being drawn again. */
  async function while_redrawing(record_id: Uuid, redraw: () => Promise<void>): Promise<void> {
    if (redrawing_ids.value.has(record_id)) {
      return;
    }
    redrawing_ids.value = new Set([...redrawing_ids.value, record_id]);
    try {
      await redraw();
    } finally {
      redrawing_ids.value = new Set([...redrawing_ids.value].filter((id) => id !== record_id));
    }
  }

  function toggle_checked(record_id: Uuid): void {
    const next = new Set(checked_ids.value);
    if (next.has(record_id)) {
      next.delete(record_id);
    } else {
      next.add(record_id);
    }
    checked_ids.value = next;
  }

  function set_checked(ids: readonly Uuid[], mode: "add" | "replace"): void {
    const next = mode === "replace" ? new Set<Uuid>() : new Set(checked_ids.value);
    for (const id of ids) {
      next.add(id);
    }
    checked_ids.value = next;
  }

  function toggle_select_all_visible(): void {
    const visible = filtered_records.value;
    const all_selected =
      visible.length > 0 && visible.every((record) => checked_ids.value.has(record.id));
    const next = new Set(checked_ids.value);
    for (const record of visible) {
      if (all_selected) {
        next.delete(record.id);
      } else {
        next.add(record.id);
      }
    }
    checked_ids.value = next;
  }

  function clear_checked(): void {
    checked_ids.value = new Set();
  }

  function reset_filters(): void {
    search_query.value = "";
    provider_filter.value = "all";
    time_filter.value = "all";
    status_filter.value = "all";
  }

  function read_bytes(record_id: Uuid): Promise<Uint8Array> {
    return useStudioRuntimeStore().capabilities.gallery.read_bytes(record_id);
  }

  function read_thumbnail(record_id: Uuid): Promise<Uint8Array> {
    return useStudioRuntimeStore().capabilities.gallery.read_thumbnail(record_id);
  }

  function reveal_source(record_id: Uuid): Promise<SourceRevealOutcome> {
    return useStudioRuntimeStore().capabilities.gallery.reveal_source(record_id);
  }

  async function pin(record_id: Uuid, pinned: boolean): Promise<void> {
    const runtime = useStudioRuntimeStore();
    await runtime.capabilities.gallery.pin(record_id, pinned);
    if (!runtime.stopped) {
      records.value = records.value.map((record) =>
        record.id === record_id ? { ...record, pinned } : record,
      );
    }
  }

  async function detach_from_message(record_id: Uuid): Promise<void> {
    const runtime = useStudioRuntimeStore();
    await runtime.capabilities.gallery.detach_from_message(record_id);
    if (!runtime.stopped) {
      records.value = records.value.map((record) =>
        record.id === record_id
          ? { ...record, detached_from_message: true, quarantined: true }
          : record,
      );
    }
  }

  async function bulk_detach(record_ids: readonly Uuid[]): Promise<void> {
    for (const id of record_ids) {
      await detach_from_message(id);
    }
  }

  async function import_image(input: GalleryImportInput): Promise<GalleryRecordSummary> {
    const runtime = useStudioRuntimeStore();
    const record = await runtime.capabilities.gallery.import_image(input);
    if (!runtime.stopped) {
      upsert(record);
      void useDiagnosticsStore().refresh();
    }
    return record;
  }

  async function update_metadata(
    record_id: Uuid,
    patch: GalleryMetadataPatch,
  ): Promise<GalleryRecordSummary> {
    const runtime = useStudioRuntimeStore();
    const updated = await runtime.capabilities.gallery.update_metadata(record_id, patch);
    if (!runtime.stopped) {
      upsert(updated);
    }
    return updated;
  }

  async function add_tag(record_id: Uuid, raw_tag: string): Promise<GalleryRecordSummary | null> {
    const tag = raw_tag.trim();
    if (tag === "") {
      return null;
    }
    const existing = records.value.find((record) => record.id === record_id);
    if (existing === undefined) {
      return null;
    }
    if (existing.tags.includes(tag)) {
      return existing;
    }
    return update_metadata(record_id, { tags: [...existing.tags, tag] });
  }

  async function remove_tag(record_id: Uuid, tag: string): Promise<GalleryRecordSummary | null> {
    const existing = records.value.find((record) => record.id === record_id);
    if (existing === undefined) {
      return null;
    }
    return update_metadata(record_id, {
      tags: existing.tags.filter((candidate) => candidate !== tag),
    });
  }

  async function bulk_add_tag(record_ids: readonly Uuid[], raw_tag: string): Promise<void> {
    const tag = raw_tag.trim();
    if (tag === "") {
      return;
    }
    for (const record_id of record_ids) {
      await add_tag(record_id, tag);
    }
  }

  function defer_remove_records(
    record_ids: readonly Uuid[],
    remove_fn: () => Promise<void>,
    labels?: DeferredRemoveLabels,
  ): Promise<void> {
    if (record_ids.length === 0) {
      return Promise.resolve();
    }
    const toast = useToastStore();
    const shell = useShellStore();
    const id_set = new Set(record_ids);
    const before = records.value;

    for (const id of id_set) {
      hidden_ids.add(id);
    }
    records.value = before.filter((record) => !id_set.has(record.id));

    if (selected_record_id.value !== null && id_set.has(selected_record_id.value)) {
      selected_record_id.value = null;
      shell.select_inspector_record(null);
    }
    if (preview_record_id.value !== null && id_set.has(preview_record_id.value)) {
      preview_record_id.value = null;
    }
    if (checked_ids.value.size > 0) {
      const next_checked = new Set(checked_ids.value);
      for (const id of id_set) {
        next_checked.delete(id);
      }
      checked_ids.value = next_checked;
    }

    const unhide = (): void => {
      for (const id of id_set) {
        hidden_ids.delete(id);
      }
    };
    let reloaded = false;

    toast.defer_deletion({
      subject: { label: null, count: id_set.size },
      ...labels,
      commit: async () => {
        try {
          await remove_fn();
        } catch (error) {
          // Some of the records may already be gone, so the list is read again.
          unhide();
          await load();
          reloaded = true;
          throw error;
        }
        unhide();
        void useDiagnosticsStore().refresh();
      },
      restore: () => {
        if (reloaded) {
          return;
        }
        unhide();
        const present = new Set(records.value.map((record) => record.id));
        const missing = before.filter((record) => id_set.has(record.id) && !present.has(record.id));
        records.value = newest_first([...records.value, ...missing]);
      },
    });
    return Promise.resolve();
  }

  function delete_record(record_id: Uuid, labels?: DeferredRemoveLabels): Promise<void> {
    const runtime = useStudioRuntimeStore();
    return defer_remove_records(
      [record_id],
      () => runtime.capabilities.gallery.delete_record(record_id),
      labels,
    );
  }

  function bulk_delete(record_ids: readonly Uuid[], labels?: DeferredRemoveLabels): Promise<void> {
    const runtime = useStudioRuntimeStore();
    return defer_remove_records(
      record_ids,
      () => runtime.capabilities.gallery.bulk_delete(record_ids),
      labels,
    );
  }

  return {
    records,
    selected_record_id,
    selected_record,
    preview_record_id,
    preview_record,
    redrawing_ids,
    checked_ids,
    search_query,
    provider_filter,
    time_filter,
    status_filter,
    available_providers,
    filtered_records,
    set_records,
    apply_event,
    load,
    select_record,
    open_preview,
    close_preview,
    while_redrawing,
    toggle_checked,
    set_checked,
    toggle_select_all_visible,
    clear_checked,
    reset_filters,
    read_bytes,
    read_thumbnail,
    reveal_source,
    pin,
    detach_from_message,
    bulk_detach,
    import_image,
    update_metadata,
    add_tag,
    remove_tag,
    bulk_add_tag,
    delete_record,
    bulk_delete,
  };
});
