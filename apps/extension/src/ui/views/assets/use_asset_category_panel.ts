import type { Uuid } from "@tavern-canvas/contracts";
import {
  computed,
  hasInjectionContext,
  inject,
  onBeforeUnmount,
  reactive,
  ref,
  shallowRef,
  watch,
  type ComputedRef,
  type Ref,
} from "vue";

import { failure_code } from "../../../modules/failure.js";
import type { AssetCategory, AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import {
  empty_form_values,
  form_values_from_record,
  type AssetFieldSpec,
  type AssetFormValues,
} from "./asset_field_schema.js";
import { DISCARD_HOST_KEY, type PanelGuard } from "./discard_guard.js";
import { card_thumbnail } from "./reference_image.js";

/** `unchanged` is a stored item as it was opened; `saved` one that was saved since. */
export type SaveState = "new" | "dirty" | "saved" | "unchanged";

export interface AssetCategoryPanelController {
  readonly dialog_open: Ref<boolean>;
  readonly detail_open: Ref<boolean>;
  readonly editing_record: Ref<AssetRecordSummary | null>;
  /** The id the open record has or will be saved under, so other records can link to it first. */
  readonly record_id: Ref<Uuid>;
  readonly name: Ref<string>;
  readonly name_error: Ref<string | null>;
  /** The failure code of the last save, shown in the form through `error_label`. */
  readonly save_error: Ref<string | null>;
  readonly values: AssetFormValues;
  readonly saving: Ref<boolean>;
  readonly is_dirty: ComputedRef<boolean>;
  readonly save_state: ComputedRef<SaveState>;
  /** Wrap every action that replaces the form: it asks first when there are unsaved edits. */
  readonly guard: PanelGuard;
  /** Keeps an item of this list open: the first one, or the next one after the open one is gone. */
  follow_list(list: () => readonly AssetRecordSummary[]): void;
  /** Opens a new item. `defaults` do not count as unsaved edits. */
  open_create(defaults?: AssetFormValues): void;
  open_edit(record: AssetRecordSummary, open_mobile_drawer?: boolean): void;
  /** Opens an item the user chose from the list, asking about unsaved edits first. */
  select(record: AssetRecordSummary): void;
  close_dialog(): void;
  discard(): void;
  save(): Promise<boolean>;
  duplicate(record: AssetRecordSummary, display_name?: string): Promise<AssetRecordSummary | null>;
  remove(asset_id: Uuid): Promise<void>;
  remove_many(asset_ids: readonly Uuid[]): Promise<void>;
  reorder(ordered_ids: readonly Uuid[]): Promise<void>;
}

interface FormState {
  readonly name: string;
  readonly values: AssetFormValues;
}

/** Payload fields added for display, never stored. */
const DERIVED_KEYS: ReadonlySet<string> = new Set(["scope_label", "owner_label", "cached_models"]);

/** An absent field and an empty one mean the same. */
function same_form(left: FormState, right: FormState): boolean {
  const keys = new Set([...Object.keys(left.values), ...Object.keys(right.values)]);
  return (
    left.name === right.name &&
    [...keys].every((key) => (left.values[key] ?? "") === (right.values[key] ?? ""))
  );
}

export function use_asset_category_panel(
  category: AssetCategory,
  controller: StudioController,
  fields: () => readonly AssetFieldSpec[],
  validation_message: () => string,
  /** Payload keys edited outside the field form, such as an attached image, kept when a record is edited. */
  preserved_keys: readonly string[] = [],
  /** Image payload keys and the keys their card thumbnails are saved under. */
  thumbnail_keys: Readonly<Record<string, string>> = {},
): AssetCategoryPanelController {
  const dialog_open = ref(false);
  const detail_open = ref(false);
  const editing_record = ref<AssetRecordSummary | null>(null);
  const record_id = ref<Uuid>(crypto.randomUUID());
  const name = ref("");
  const name_error = ref<string | null>(null);
  const save_error = ref<string | null>(null);
  const values = reactive<AssetFormValues>({});
  const saving = ref(false);
  const saved = ref(false);
  const baseline = shallowRef<FormState>({ name: "", values: {} });
  let save_settled: Promise<unknown> = Promise.resolve();

  const is_dirty = computed(
    () => dialog_open.value && !same_form({ name: name.value, values }, baseline.value),
  );
  const save_state = computed<SaveState>(() => {
    if (editing_record.value === null) {
      return "new";
    }
    if (is_dirty.value) {
      return "dirty";
    }
    return saved.value ? "saved" : "unchanged";
  });

  const discard_host = hasInjectionContext() ? inject(DISCARD_HOST_KEY, null) : null;
  if (discard_host !== null) {
    onBeforeUnmount(discard_host.attach(guard));
  }

  function guard(action: () => void): void {
    if (saving.value) {
      void save_settled.then(() => {
        guard(action);
      });
    } else if (is_dirty.value && discard_host !== null) {
      discard_host.ask(action);
    } else {
      action();
    }
  }

  function form_of(record: AssetRecordSummary): FormState {
    const form = form_values_from_record(fields(), record);
    for (const key of [...preserved_keys, ...Object.values(thumbnail_keys)]) {
      const value = record.payload[key];
      if (typeof value === "string" || typeof value === "number") {
        form[key] = value;
      }
    }
    return { name: record.display_name, values: form };
  }

  function show_form(form: FormState): void {
    name.value = form.name;
    replace_values(values, form.values);
    baseline.value = form;
    name_error.value = null;
    save_error.value = null;
    saved.value = false;
  }

  function stored_record(id: Uuid): AssetRecordSummary | undefined {
    return controller.state.assets.records[category].find((record) => record.id === id);
  }

  /**
   * Takes over the stored version of the open record. A field that no longer holds what `shown`
   * held was edited since, and keeps its edit.
   */
  function adopt(record: AssetRecordSummary, shown: FormState): void {
    const next = form_of(record);
    if (name.value === shown.name) {
      name.value = next.name;
    }
    for (const key of new Set([...Object.keys(shown.values), ...Object.keys(next.values)])) {
      if (values[key] !== shown.values[key]) {
        continue;
      }
      const value = next.values[key];
      if (value === undefined) {
        Reflect.deleteProperty(values, key);
      } else {
        values[key] = value;
      }
    }
    editing_record.value = record;
    baseline.value = next;
  }

  watch(
    () => stored_record(record_id.value),
    (record) => {
      const open = editing_record.value;
      if (record !== undefined && open?.id === record.id && record.updated_at >= open.updated_at) {
        adopt(record, baseline.value);
      }
    },
  );

  function follow_list(list: () => readonly AssetRecordSummary[]): void {
    let position = 0;
    watch(
      [list, dialog_open, record_id] as const,
      ([records, open, id]) => {
        if (open) {
          const index = records.findIndex((record) => record.id === id);
          position = index === -1 ? position : index;
          return;
        }
        const next = records[Math.min(position, records.length - 1)];
        if (next !== undefined) {
          open_edit(next, false);
        }
      },
      { immediate: true },
    );
  }

  function open_create(defaults: AssetFormValues = {}): void {
    editing_record.value = null;
    record_id.value = crypto.randomUUID();
    show_form({ name: "", values: { ...empty_form_values(fields()), ...defaults } });
    dialog_open.value = true;
    detail_open.value = true;
  }

  function open_edit(record: AssetRecordSummary, open_mobile_drawer = true): void {
    editing_record.value = record;
    record_id.value = record.id;
    show_form(form_of(record));
    dialog_open.value = true;
    if (open_mobile_drawer) {
      detail_open.value = true;
    }
  }

  function select(record: AssetRecordSummary): void {
    if (dialog_open.value && record.id === record_id.value) {
      detail_open.value = true;
      return;
    }
    guard(() => {
      open_edit(record);
    });
  }

  /** A new image gets a fresh thumbnail; a record saved before thumbnails existed gets its first. */
  async function with_thumbnails(form: AssetFormValues): Promise<AssetFormValues> {
    const payload: AssetFormValues = { ...form };
    const opened = editing_record.value?.payload;
    for (const [source_key, thumbnail_key] of Object.entries(thumbnail_keys)) {
      const image = payload[source_key];
      if (typeof image === "string" && image !== "") {
        if (typeof payload[thumbnail_key] !== "string" || image !== opened?.[source_key]) {
          payload[thumbnail_key] = await card_thumbnail(image);
        }
      } else if ((payload[`${source_key}_sha256`] ?? "") === "") {
        Reflect.deleteProperty(payload, thumbnail_key);
      }
    }
    return payload;
  }

  /** Stored fields this form neither shows nor changes. */
  function fields_outside_form(id: Uuid): Record<string, unknown> {
    const managed = new Set([
      ...fields().map((field) => field.key),
      ...preserved_keys,
      ...Object.values(thumbnail_keys),
    ]);
    const payload = (stored_record(id) ?? editing_record.value)?.payload ?? {};
    return Object.fromEntries(
      Object.entries(payload).filter(([key]) => !managed.has(key) && !DERIVED_KEYS.has(key)),
    );
  }

  function close_dialog(): void {
    dialog_open.value = false;
    detail_open.value = false;
  }

  function discard(): void {
    if (editing_record.value !== null) {
      show_form(form_of(editing_record.value));
    } else {
      close_dialog();
    }
  }

  function save(): Promise<boolean> {
    if (saving.value) {
      return Promise.resolve(false);
    }
    const display_name = name.value.trim();
    if (display_name === "") {
      name_error.value = validation_message();
      return Promise.resolve(false);
    }
    name_error.value = null;
    save_error.value = null;
    saving.value = true;
    const written = write(display_name);
    save_settled = written;
    return written;
  }

  async function write(display_name: string): Promise<boolean> {
    const id = record_id.value;
    const submitted: FormState = { name: name.value, values: { ...values } };
    const replaced = stored_record(id);
    try {
      const payload = { ...fields_outside_form(id), ...(await with_thumbnails(submitted.values)) };
      const asset = { id, category, record_key: id, display_name, payload };
      await controller.save_asset(category, asset);
      if (record_id.value === id) {
        const stored = stored_record(id);
        adopt(
          stored === undefined || stored === replaced
            ? { ...asset, updated_at: new Date().toISOString() }
            : stored,
          submitted,
        );
        saved.value = true;
      }
      return true;
    } catch (error) {
      if (record_id.value === id) {
        save_error.value = failure_code(error);
      }
      return false;
    } finally {
      saving.value = false;
    }
  }

  async function duplicate(
    record: AssetRecordSummary,
    display_name?: string,
  ): Promise<AssetRecordSummary | null> {
    const opened = record_id.value;
    const copy = await controller.duplicate_asset(category, record.id, display_name);
    if (record_id.value === opened) {
      open_edit(copy);
    }
    return copy;
  }

  async function remove(asset_id: Uuid): Promise<void> {
    await controller.remove_asset(category, asset_id);
    if (record_id.value === asset_id) {
      close_dialog();
    }
  }

  async function remove_many(asset_ids: readonly Uuid[]): Promise<void> {
    if (asset_ids.length === 0) {
      return;
    }
    await controller.bulk_remove_assets(category, asset_ids);
    if (asset_ids.includes(record_id.value)) {
      close_dialog();
    }
  }

  return {
    dialog_open,
    detail_open,
    editing_record,
    record_id,
    name,
    name_error,
    save_error,
    values,
    saving,
    is_dirty,
    save_state,
    guard,
    follow_list,
    open_create,
    open_edit,
    select,
    close_dialog,
    discard,
    save,
    duplicate,
    remove,
    remove_many,
    reorder: (ordered_ids) => controller.reorder_assets(category, ordered_ids),
  };
}

export function replace_values(target: AssetFormValues, next: AssetFormValues): void {
  for (const key of Object.keys(target)) {
    Reflect.deleteProperty(target, key);
  }
  Object.assign(target, next);
}
