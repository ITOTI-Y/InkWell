import type { Uuid } from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

import { failure_code } from "../../modules/failure.js";
import type {
  AssetCategory,
  AssetRecordSummary,
  AssetsDomainEvent,
  GalleryMediaType,
  PromptPresetDraft,
  PromptPresetsDomainEvent,
  PromptPresetSummary,
  PromptRegexRule,
} from "../contracts/ui_capabilities.js";
import {
  IDLE_COMMAND_STATE,
  type CommandState,
  type LibraryCategory,
} from "../contracts/view_models.js";
import { run_command, upsert_by_id } from "../controllers/studio_state.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";
import { useToastStore } from "./use_toast_store.js";
import { useVocabularyStore } from "./use_vocabulary_store.js";

export interface DeferredRemoveLabels {
  readonly title?: string;
  readonly undo_label?: string;
  readonly failure_title?: string;
}

function empty_records(): Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>> {
  return {
    character: [],
    outfit: [],
    lora: [],
    vibe: [],
    workflow: [],
    prompt_tag: [],
    creation: [],
    opening: [],
  };
}

/**
 * Merges a partial reordered subset (e.g. only chat-scoped records visible in the current filter)
 * back into the full category list without dropping or scrambling hidden records.
 */
export function merge_scoped_order(
  full_list: readonly AssetRecordSummary[],
  ordered_subset_ids: readonly Uuid[],
): readonly AssetRecordSummary[] {
  const subset_set = new Set(ordered_subset_ids);
  const by_id = new Map(full_list.map((item) => [item.id, item] as const));
  const ordered_subset = ordered_subset_ids
    .map((id) => by_id.get(id))
    .filter((item): item is AssetRecordSummary => item !== undefined);

  let subset_cursor = 0;
  const merged: AssetRecordSummary[] = [];
  for (const item of full_list) {
    if (subset_set.has(item.id)) {
      const replacement = ordered_subset[subset_cursor];
      if (replacement !== undefined) {
        merged.push(replacement);
        subset_cursor += 1;
      }
    } else {
      merged.push(item);
    }
  }
  while (subset_cursor < ordered_subset.length) {
    const trailing = ordered_subset[subset_cursor];
    if (trailing !== undefined) {
      merged.push(trailing);
    }
    subset_cursor += 1;
  }
  return merged;
}

/**
 * Unified 8-category Library store (`character`, `outfit`, `lora`, `vibe`, `workflow`,
 * `prompt_preset`, `prompt_tag`, `vocabulary`) plus internal `creation` and `opening` slices.
 */
export const useAssetsStore = defineStore("assets", () => {
  const active_tab = ref<LibraryCategory>("character");
  const active_category = ref<AssetCategory>("character");
  const records =
    ref<Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>>>(empty_records());

  const prompt_presets = ref<readonly PromptPresetSummary[]>([]);
  const selected_preset_id = ref<Uuid | null>(null);
  const preset_draft = ref<PromptPresetDraft | null>(null);
  /** The stored version of the open draft, which decides whether the draft has unsaved edits. */
  const preset_baseline = ref<PromptPresetDraft | null>(null);
  /** Counts how often another preset was put into the editor. */
  const preset_session = ref(0);
  const preset_load_error = ref<string | null>(null);
  const preset_save_command = ref<CommandState<PromptPresetSummary>>(IDLE_COMMAND_STATE);
  const duplicating_preset = ref(false);

  const hidden_asset_ids = new Set<Uuid>();
  let order_written: Promise<void> = Promise.resolve();
  const hidden_preset_ids = new Set<Uuid>();

  const category_counts = computed<Readonly<Record<LibraryCategory, number>>>(() => {
    const vocab = useVocabularyStore();
    return {
      character: records.value.character.length,
      outfit: records.value.outfit.length,
      lora: records.value.lora.length,
      vibe: records.value.vibe.length,
      workflow: records.value.workflow.length,
      prompt_preset: prompt_presets.value.length,
      prompt_tag: records.value.prompt_tag.length,
      vocabulary: vocab.custom_tags.length,
    };
  });

  function filter_visible_assets(
    list: readonly AssetRecordSummary[],
  ): readonly AssetRecordSummary[] {
    if (hidden_asset_ids.size === 0) {
      return list;
    }
    return list.filter((item) => !hidden_asset_ids.has(item.id));
  }

  function filter_visible_presets(
    list: readonly PromptPresetSummary[],
  ): readonly PromptPresetSummary[] {
    if (hidden_preset_ids.size === 0) {
      return list;
    }
    return list.filter((item) => !hidden_preset_ids.has(item.id));
  }

  function set_active_tab(tab: LibraryCategory): void {
    active_tab.value = tab;
    if (tab !== "prompt_preset" && tab !== "vocabulary") {
      active_category.value = tab;
    }
  }

  function set_active_category(category: AssetCategory): void {
    active_category.value = category;
    if (category !== "creation" && category !== "opening") {
      active_tab.value = category;
    }
  }

  function set_records(next: Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>>): void {
    const filtered = {} as Record<AssetCategory, readonly AssetRecordSummary[]>;
    for (const category of Object.keys(next) as AssetCategory[]) {
      filtered[category] = filter_visible_assets(next[category]);
    }
    records.value = filtered;
  }

  function set_category_records(
    category: AssetCategory,
    list: readonly AssetRecordSummary[],
  ): void {
    records.value = {
      ...records.value,
      [category]: filter_visible_assets(list),
    };
  }

  function apply_asset_event(event: AssetsDomainEvent): void {
    if (event.type === "asset_upserted") {
      if (hidden_asset_ids.has(event.asset.id)) {
        return;
      }
      const category = event.asset.category;
      records.value = {
        ...records.value,
        [category]: upsert_by_id(records.value[category], event.asset, (item) => item.id),
      };
    } else {
      const category = event.category;
      records.value = {
        ...records.value,
        [category]: records.value[category].filter((item) => item.id !== event.asset_id),
      };
    }
  }

  function set_prompt_presets(next: readonly PromptPresetSummary[]): void {
    prompt_presets.value = filter_visible_presets(next);
  }

  function apply_preset_event(event: PromptPresetsDomainEvent): void {
    if (event.type === "preset_upserted") {
      if (hidden_preset_ids.has(event.preset.id)) {
        return;
      }
      prompt_presets.value = upsert_by_id(prompt_presets.value, event.preset, (item) => item.id);
    } else {
      prompt_presets.value = prompt_presets.value.filter((item) => item.id !== event.preset_id);
    }
  }

  async function load(): Promise<Readonly<Record<AssetCategory, readonly AssetRecordSummary[]>>> {
    const runtime = useStudioRuntimeStore();
    const next = await runtime.capabilities.assets.load();
    if (!runtime.stopped) {
      set_records(next);
    }
    return next;
  }

  async function load_category(category: AssetCategory): Promise<readonly AssetRecordSummary[]> {
    const runtime = useStudioRuntimeStore();
    const caps = runtime.capabilities.assets;
    const list =
      caps.load_category !== undefined
        ? await caps.load_category(category)
        : (await caps.load())[category];
    if (!runtime.stopped) {
      set_category_records(category, list);
    }
    return list;
  }

  async function save(
    category: AssetCategory,
    asset: Omit<AssetRecordSummary, "updated_at">,
  ): Promise<AssetRecordSummary> {
    const runtime = useStudioRuntimeStore();
    const saved = await runtime.capabilities.assets.save(category, asset);
    if (!runtime.stopped) {
      records.value = {
        ...records.value,
        [category]: upsert_by_id(records.value[category], saved, (item) => item.id),
      };
    }
    return saved;
  }

  async function duplicate(
    category: AssetCategory,
    asset_id: Uuid,
    display_name?: string,
  ): Promise<AssetRecordSummary> {
    const runtime = useStudioRuntimeStore();
    const copy = await runtime.capabilities.assets.duplicate(category, asset_id, display_name);
    if (!runtime.stopped) {
      records.value = {
        ...records.value,
        [category]: upsert_by_id(records.value[category], copy, (item) => item.id),
      };
    }
    return copy;
  }

  function remove(
    category: AssetCategory,
    asset_id: Uuid,
    labels?: DeferredRemoveLabels,
    on_restored?: () => void,
  ): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const toast = useToastStore();
    const list = records.value[category];
    const index = list.findIndex((item) => item.id === asset_id);
    const record = list[index];

    hidden_asset_ids.add(asset_id);
    records.value = {
      ...records.value,
      [category]: list.filter((item) => item.id !== asset_id),
    };

    toast.defer_deletion({
      subject: { label: record?.display_name ?? null, count: 1 },
      ...labels,
      commit: async () => {
        await runtime.capabilities.assets.remove(category, asset_id);
        hidden_asset_ids.delete(asset_id);
      },
      restore: () => {
        hidden_asset_ids.delete(asset_id);
        const current = records.value[category];
        if (record === undefined || current.some((candidate) => candidate.id === asset_id)) {
          return;
        }
        const restored = [...current];
        restored.splice(Math.min(index, restored.length), 0, record);
        records.value = { ...records.value, [category]: restored };
        on_restored?.();
      },
    });
    return Promise.resolve();
  }

  function bulk_remove(
    category: AssetCategory,
    asset_ids: readonly Uuid[],
    labels?: DeferredRemoveLabels,
  ): Promise<void> {
    if (asset_ids.length === 0) {
      return Promise.resolve();
    }
    if (asset_ids.length === 1 && asset_ids[0] !== undefined) {
      return remove(category, asset_ids[0], labels);
    }
    const runtime = useStudioRuntimeStore();
    const toast = useToastStore();
    const id_set = new Set(asset_ids);
    const before = records.value[category];

    for (const id of id_set) {
      hidden_asset_ids.add(id);
    }
    records.value = {
      ...records.value,
      [category]: before.filter((item) => !id_set.has(item.id)),
    };

    toast.defer_deletion({
      subject: { label: null, count: id_set.size },
      ...labels,
      commit: async () => {
        await runtime.capabilities.assets.bulk_remove(category, [...id_set]);
        for (const id of id_set) {
          hidden_asset_ids.delete(id);
        }
      },
      restore: () => {
        for (const id of id_set) {
          hidden_asset_ids.delete(id);
        }
        const present = new Set(records.value[category].map((item) => item.id));
        const missing = before.filter((item) => id_set.has(item.id) && !present.has(item.id));
        if (missing.length === 0) {
          return;
        }
        const order = new Map(before.map((item, idx) => [item.id, idx] as const));
        const restored = [...records.value[category], ...missing].sort(
          (a, b) =>
            (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
            (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
        );
        records.value = { ...records.value, [category]: restored };
      },
    });
    return Promise.resolve();
  }

  /** The list changes at once; one order is written after another, and a failed one is reloaded. */
  async function reorder(category: AssetCategory, ordered_ids: readonly Uuid[]): Promise<void> {
    const runtime = useStudioRuntimeStore();
    const merged = merge_scoped_order(records.value[category], ordered_ids);
    records.value = { ...records.value, [category]: merged };
    const written = order_written.then(() =>
      runtime.capabilities.assets.reorder(
        category,
        merged.map((item) => item.id),
      ),
    );
    order_written = written.catch(() => undefined);
    try {
      await written;
    } catch (error) {
      await load_category(category).catch(() => undefined);
      throw error;
    }
  }

  async function store_blob(
    bytes: Uint8Array,
    media_type: GalleryMediaType,
  ): Promise<string | null> {
    const assets_cap = useStudioRuntimeStore().capabilities.assets;
    if (assets_cap.store_blob === undefined) {
      return null;
    }
    return assets_cap.store_blob(bytes, media_type);
  }

  async function read_blob(sha256: string): Promise<Uint8Array | null> {
    const assets_cap = useStudioRuntimeStore().capabilities.assets;
    if (assets_cap.read_blob === undefined) {
      return null;
    }
    return assets_cap.read_blob(sha256);
  }

  /* ---------- Prompt Presets ---------- */

  async function load_prompt_presets(): Promise<readonly PromptPresetSummary[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.prompt_presets.load();
    if (!runtime.stopped) {
      set_prompt_presets(list);
    }
    return list;
  }

  function open_preset(draft: PromptPresetDraft | null, baseline = draft): void {
    preset_draft.value = draft;
    preset_baseline.value = baseline;
    preset_session.value += 1;
    preset_load_error.value = null;
    if (preset_save_command.value.status !== "pending") {
      preset_save_command.value = IDLE_COMMAND_STATE;
    }
  }

  async function select_prompt_preset(preset_id: Uuid): Promise<PromptPresetDraft | null> {
    const runtime = useStudioRuntimeStore();
    selected_preset_id.value = preset_id;
    try {
      const loaded = await runtime.capabilities.prompt_presets.load_draft(preset_id);
      if (runtime.stopped || selected_preset_id.value !== preset_id) {
        return null;
      }
      open_preset(loaded);
      return loaded;
    } catch (error) {
      if (selected_preset_id.value === preset_id) {
        open_preset(null);
        preset_load_error.value = failure_code(error);
      }
      return null;
    }
  }

  function start_new_prompt_preset(): void {
    selected_preset_id.value = null;
    open_preset({
      id: null,
      display_name: "",
      group: null,
      fixed_positive_prompt: "",
      fixed_negative_prompt: "",
      replacement_rules: [],
      regex_rules: [],
    });
  }

  function update_prompt_draft(patch: Partial<PromptPresetDraft>): void {
    if (preset_draft.value === null) {
      return;
    }
    preset_draft.value = { ...preset_draft.value, ...patch };
  }

  function save_prompt_preset(draft: PromptPresetDraft): Promise<void> {
    const runtime = useStudioRuntimeStore();
    return run_command(
      () => preset_save_command.value,
      (next) => {
        preset_save_command.value = next;
      },
      async () => {
        const session = preset_session.value;
        const submitted = JSON.stringify(draft);
        const trimmed = { ...draft, display_name: draft.display_name.trim() };
        const preset = await runtime.capabilities.prompt_presets.save_draft(trimmed);
        if (!hidden_preset_ids.has(preset.id)) {
          prompt_presets.value = upsert_by_id(prompt_presets.value, preset, (item) => item.id);
        }
        const open = preset_draft.value;
        if (open !== null && preset_session.value === session) {
          const stored = { ...trimmed, id: preset.id };
          preset_baseline.value = stored;
          preset_draft.value =
            JSON.stringify(open) === submitted ? stored : { ...open, id: preset.id };
          if (selected_preset_id.value === draft.id) {
            selected_preset_id.value = preset.id;
          }
        }
        return preset;
      },
    );
  }

  async function duplicate_prompt_preset(
    preset_id: Uuid,
    display_name?: string,
  ): Promise<PromptPresetSummary> {
    const runtime = useStudioRuntimeStore();
    duplicating_preset.value = true;
    try {
      const copy = await runtime.capabilities.prompt_presets.duplicate(preset_id, display_name);
      if (!runtime.stopped) {
        prompt_presets.value = upsert_by_id(prompt_presets.value, copy, (item) => item.id);
      }
      return copy;
    } finally {
      duplicating_preset.value = false;
    }
  }

  function remove_prompt_preset(preset_id: Uuid, labels?: DeferredRemoveLabels): Promise<void> {
    return bulk_remove_prompt_presets([preset_id], labels);
  }

  function bulk_remove_prompt_presets(
    preset_ids: readonly Uuid[],
    labels?: DeferredRemoveLabels,
  ): Promise<void> {
    const id_set = new Set(preset_ids.filter((id) => !hidden_preset_ids.has(id)));
    if (id_set.size === 0) {
      return Promise.resolve();
    }
    const runtime = useStudioRuntimeStore();
    const toast = useToastStore();
    const before = prompt_presets.value;
    const single_name =
      id_set.size === 1 ? (before.find((item) => id_set.has(item.id))?.display_name ?? null) : null;

    for (const id of id_set) {
      hidden_preset_ids.add(id);
    }
    prompt_presets.value = before.filter((item) => !id_set.has(item.id));

    if (selected_preset_id.value !== null && id_set.has(selected_preset_id.value)) {
      selected_preset_id.value = null;
    }
    const open_id = preset_draft.value?.id ?? null;
    const removed_draft =
      preset_draft.value !== null && open_id !== null && id_set.has(open_id)
        ? { draft: preset_draft.value, baseline: preset_baseline.value }
        : null;
    if (removed_draft !== null) {
      open_preset(null);
    }

    toast.defer_deletion({
      subject: { label: single_name, count: id_set.size },
      ...labels,
      commit: async () => {
        const [first, ...others] = id_set;
        if (first !== undefined && others.length === 0) {
          await runtime.capabilities.prompt_presets.remove(first);
        } else {
          await runtime.capabilities.prompt_presets.bulk_remove([...id_set]);
        }
        for (const id of id_set) {
          hidden_preset_ids.delete(id);
        }
      },
      restore: () => {
        for (const id of id_set) {
          hidden_preset_ids.delete(id);
        }
        const present = new Set(prompt_presets.value.map((item) => item.id));
        const missing = before.filter((item) => id_set.has(item.id) && !present.has(item.id));
        if (missing.length > 0) {
          const order = new Map(before.map((item, idx) => [item.id, idx] as const));
          prompt_presets.value = [...prompt_presets.value, ...missing].sort(
            (a, b) =>
              (order.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
              (order.get(b.id) ?? Number.MAX_SAFE_INTEGER),
          );
        }
        if (
          removed_draft !== null &&
          preset_draft.value === null &&
          selected_preset_id.value === null
        ) {
          selected_preset_id.value = open_id;
          open_preset(removed_draft.draft, removed_draft.baseline);
        }
      },
    });
    return Promise.resolve();
  }

  function test_prompt_regex(rule: PromptRegexRule, sample_text: string): Promise<string> {
    return useStudioRuntimeStore().capabilities.prompt_presets.test_regex(rule, sample_text);
  }

  return {
    active_tab,
    active_category,
    records,
    prompt_presets,
    selected_preset_id,
    preset_draft,
    preset_baseline,
    preset_session,
    preset_load_error,
    preset_save_command,
    duplicating_preset,
    category_counts,
    set_active_tab,
    set_active_category,
    set_records,
    set_category_records,
    apply_asset_event,
    set_prompt_presets,
    apply_preset_event,
    load,
    load_category,
    save,
    duplicate,
    remove,
    bulk_remove,
    reorder,
    store_blob,
    read_blob,
    load_prompt_presets,
    select_prompt_preset,
    start_new_prompt_preset,
    update_prompt_draft,
    save_prompt_preset,
    duplicate_prompt_preset,
    remove_prompt_preset,
    bulk_remove_prompt_presets,
    test_prompt_regex,
  };
});
