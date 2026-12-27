import type { Uuid } from "@tavern-canvas/contracts";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type {
  AssetRecordSummary,
  CustomVocabularyTagDraft,
  GalleryMetadataPatch,
  GalleryRecordSummary,
  ProviderProfileSummary,
} from "../contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../controllers/unavailable_capabilities.js";
import {
  DELETION_UNDO_MS,
  MAX_VISIBLE_TOASTS,
  merge_scoped_order,
  useAssetsStore,
  useCreationStore,
  useDiagnosticsStore,
  useGalleryStore,
  useOpeningStore,
  useProvidersStore,
  useSettingsStore,
  useShellStore,
  useStudioRuntimeStore,
  useToastStore,
  useVocabularyStore,
} from "./index.js";

const ID_A = "11111111-1111-4111-8111-111111111111" as Uuid;
const ID_B = "22222222-2222-4222-8222-222222222222" as Uuid;
const ID_C = "33333333-3333-4333-8333-333333333333" as Uuid;
const ID_D = "44444444-4444-4444-8444-444444444444" as Uuid;

function make_gallery_record(
  id: Uuid,
  overrides: Partial<GalleryRecordSummary> = {},
): GalleryRecordSummary {
  return {
    id,
    provider_id: "novelai",
    source_chat_id: "chat-1",
    source_message_id: 1,
    media_type: "image/png",
    width: 832,
    height: 1216,
    pinned: false,
    quarantined: false,
    detached_from_message: false,
    corrupted: false,
    note: "",
    tags: [],
    positive_prompt: null,
    negative_prompt: null,
    model_id: "nai-diffusion-4-5-full",
    seed: "42",
    steps: 28,
    cfg_scale: 5,
    sampler: "k_euler_ancestral",
    created_at: new Date().toISOString(),
    ...overrides,
  };
}

function make_asset(id: Uuid, display_name: string): AssetRecordSummary {
  return {
    id,
    category: "character",
    record_key: `default:${id}`,
    display_name,
    updated_at: "2026-01-01T00:00:00Z",
    payload: {},
  };
}

beforeEach(() => {
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useToastStore", () => {
  it("caps visible toasts to 3 and supports undo callbacks on consolidated batch deletion", async () => {
    vi.useFakeTimers();
    const toast = useToastStore();

    toast.info("One");
    toast.info("Two");
    toast.info("Three");
    toast.success("Four");

    expect(toast.visible_toasts).toHaveLength(MAX_VISIBLE_TOASTS);
    expect(toast.visible_toasts.map((item) => item.title)).toEqual(["Two", "Three", "Four"]);

    const commit = vi.fn(() => Promise.resolve());
    const restore = vi.fn();
    const id = toast.defer_deletion({
      subject: { label: null, count: 3 },
      commit,
      restore,
    });

    const latest = toast.visible_toasts.at(-1);
    expect(latest?.id).toBe(id);
    expect(latest?.action?.label).toBe("Undo");

    await latest?.action?.on_click();
    await vi.advanceTimersByTimeAsync(DELETION_UNDO_MS);

    expect(restore).toHaveBeenCalledOnce();
    expect(commit).not.toHaveBeenCalled();
  });
});

describe("useToastStore messages", () => {
  it("shows a repeated message once", () => {
    const toast = useToastStore();
    toast.success("Backup exported");
    toast.success("Backup exported");
    toast.success("Backup exported", "2 files");

    expect(toast.toasts.map((item) => item.description)).toEqual([undefined, "2 files"]);
  });

  it("keeps every Undo reachable while other messages come and go", () => {
    vi.useFakeTimers();
    const toast = useToastStore();
    const deletion = {
      subject: { label: "A", count: 1 },
      commit: () => Promise.resolve(),
      restore: () => undefined,
    };
    const ids = [1, 2, 3, 4].map(() => toast.defer_deletion(deletion));
    toast.info("One");

    expect(toast.visible_toasts.map((item) => item.id)).toEqual(ids);
  });
});

describe("useShellStore", () => {
  it("maps legacy prompts and diagnostics sections cleanly and cycles mood", () => {
    const shell = useShellStore();
    const assets = useAssetsStore();

    expect(shell.inspector_open).toBe(false);
    expect(shell.mood).toBe("atelier");

    shell.cycle_mood();
    expect(shell.mood).toBe("mist");
    shell.cycle_mood();
    expect(shell.mood).toBe("sage");
    shell.cycle_mood();
    expect(shell.mood).toBe("atelier");

    shell.set_settings_section("prompts");
    expect(shell.route).toBe("library");
    expect(assets.active_tab).toBe("prompt_preset");

    shell.set_settings_section("diagnostics");
    expect(shell.route).toBe("settings");
    expect(shell.settings_section).toBe("general");
    expect(shell.settings_anchor).toBe("diagnostics");
  });

  it("opens contextual inspector on selection and clamps window bounds", () => {
    const shell = useShellStore();

    shell.select_inspector_record({ kind: "gallery_record", record_id: ID_A });
    expect(shell.inspector_open).toBe(true);
    expect(shell.inspector_selection?.record_id).toBe(ID_A);

    shell.select_inspector_record(null);
    expect(shell.inspector_open).toBe(false);

    shell.set_window_bounds({ width: 100, height: 9999, maximized: true }, false);
    expect(shell.window_bounds).toEqual({ width: 640, height: 1600, maximized: true });
  });
});

describe("useProvidersStore", () => {
  it("keeps settings.active_provider_profile_id as single source of truth", async () => {
    const base = create_unavailable_capabilities();
    let stored = (await base.settings.load()).settings;
    const profile: ProviderProfileSummary = {
      id: ID_A,
      provider_id: "sd_webui",
      display_name: "Local SD",
      model_id: "pony-v6",
      base_url: "http://127.0.0.1:7860",
      credential_reference: null,
      updated_at: "2026-01-01T00:00:00Z",
      novelai_defaults: null,
      prompt_tags: null,
    };

    const caps = {
      ...base,
      settings: {
        ...base.settings,
        load: () =>
          Promise.resolve({
            settings: stored,
            browser_secret_vault: { state: "unavailable" as const, secret_count: 0 as const },
          }),
        update: vi.fn((partial) => {
          stored = { ...stored, ...partial };
          return Promise.resolve(stored);
        }),
      },
      profiles: {
        ...base.profiles,
        load: () => Promise.resolve([profile]),
        list_provider_models: vi.fn(() =>
          Promise.resolve({
            models: [{ id: "pony-v6", label: "Pony V6" }],
            samplers: ["Euler a"],
            loras: ["detail_slider"],
          }),
        ),
      },
    };

    const runtime = useStudioRuntimeStore();
    await runtime.start(caps);

    const providers = useProvidersStore();
    const settings = useSettingsStore();

    expect(providers.active_profile_id).toBeNull();
    await providers.set_active(ID_A);
    expect(settings.settings?.active_provider_profile_id).toBe(ID_A);
    expect(providers.active_profile_id).toBe(ID_A);
    expect(providers.active_profile?.display_name).toBe("Local SD");

    const catalog = await providers.list_provider_models(ID_A);
    expect(catalog.loras).toEqual(["detail_slider"]);
    expect(providers.provider_model_catalogs[ID_A]?.samplers).toEqual(["Euler a"]);
  });
});

describe("useSettingsStore", () => {
  it("keeps both changes when two are made before the first is saved", async () => {
    const base = create_unavailable_capabilities();
    let stored = (await base.settings.load()).settings;
    const runtime = useStudioRuntimeStore();
    await runtime.start({
      ...base,
      settings: {
        ...base.settings,
        update: async (partial) => {
          await Promise.resolve();
          stored = { ...stored, ...partial };
          return stored;
        },
      },
    });

    const settings = useSettingsStore();
    await Promise.all([
      settings.update_ui({ density: "compact" }),
      settings.update_ui({ rail: "flush" }),
    ]);
    expect(settings.settings?.ui).toMatchObject({ density: "compact", rail: "flush" });
  });
});

describe("useAssetsStore", () => {
  it("preserves hidden records during scope-safe reorder and consolidates bulk delete undo", async () => {
    vi.useFakeTimers();
    const full = [
      make_asset(ID_A, "Global 1"),
      make_asset(ID_B, "Chat 1"),
      make_asset(ID_C, "Global 2"),
      make_asset(ID_D, "Chat 2"),
    ];
    expect(merge_scoped_order(full, [ID_D, ID_B]).map((item) => item.id)).toEqual([
      ID_A,
      ID_D,
      ID_C,
      ID_B,
    ]);

    const base = create_unavailable_capabilities();
    const bulk_remove = vi.fn(() => Promise.resolve());
    const reorder = vi.fn(() => Promise.resolve());
    useStudioRuntimeStore().bind({
      ...base,
      assets: { ...base.assets, bulk_remove, reorder },
    });

    const assets = useAssetsStore();
    const toast = useToastStore();
    assets.set_category_records("character", full);

    await assets.reorder("character", [ID_D, ID_B]);
    expect(reorder).toHaveBeenCalledWith("character", [ID_A, ID_D, ID_C, ID_B]);

    await assets.bulk_remove("character", [ID_B, ID_D]);
    expect(assets.records.character.map((item) => item.id)).toEqual([ID_A, ID_C]);
    expect(toast.visible_toasts).toHaveLength(1);

    const undo_toast = toast.visible_toasts[0];
    if (undo_toast === undefined) {
      throw new Error("Expected one consolidated undo toast");
    }
    toast.undo_deletion(undo_toast.id);
    expect(assets.records.character.map((item) => item.id)).toEqual([ID_A, ID_D, ID_C, ID_B]);
    await vi.advanceTimersByTimeAsync(DELETION_UNDO_MS);
    expect(bulk_remove).not.toHaveBeenCalled();
  });
});

describe("useAssetsStore reorder", () => {
  it("moves items at once and shows the stored order again when writing fails", async () => {
    const list = [make_asset(ID_A, "A"), make_asset(ID_B, "B"), make_asset(ID_C, "C")];
    const base = create_unavailable_capabilities();
    const reorder = vi
      .fn<(category: string, ids: readonly Uuid[]) => Promise<void>>()
      .mockResolvedValueOnce()
      .mockRejectedValueOnce(new Error("disk full"));
    const load_category = vi.fn(() => Promise.resolve(list));
    useStudioRuntimeStore().bind({ ...base, assets: { ...base.assets, reorder, load_category } });
    const assets = useAssetsStore();
    const shown = () => assets.records.character.map((item) => item.id);
    assets.set_category_records("character", list);

    const first = assets.reorder("character", [ID_B, ID_A, ID_C]);
    expect(shown()).toEqual([ID_B, ID_A, ID_C]);
    const second = assets.reorder("character", [ID_B, ID_C, ID_A]);
    expect(shown()).toEqual([ID_B, ID_C, ID_A]);
    await first;
    await expect(second).rejects.toThrow("disk full");
    expect(shown()).toEqual([ID_A, ID_B, ID_C]);
  });
});

describe("useGalleryStore", () => {
  it("splits detached vs corrupted filters and syncs contextual inspector selection", async () => {
    const gallery = useGalleryStore();
    const shell = useShellStore();
    const base = create_unavailable_capabilities();
    const update_metadata = vi.fn((id: Uuid, patch: GalleryMetadataPatch) => {
      const existing = gallery.records.find((item) => item.id === id);
      if (existing === undefined) {
        return Promise.reject(new Error("record not found"));
      }
      return Promise.resolve({ ...existing, ...patch });
    });
    useStudioRuntimeStore().bind({
      ...base,
      gallery: { ...base.gallery, update_metadata },
    });

    gallery.set_records([
      make_gallery_record(ID_A, { pinned: true, positive_prompt: "starry lantern" }),
      make_gallery_record(ID_B, { detached_from_message: true, quarantined: true }),
      make_gallery_record(ID_C, { corrupted: true, quarantined: true }),
    ]);

    gallery.status_filter = "detached";
    expect(gallery.filtered_records.map((item) => item.id)).toEqual([ID_B]);

    gallery.status_filter = "corrupted";
    expect(gallery.filtered_records.map((item) => item.id)).toEqual([ID_C]);

    gallery.reset_filters();
    gallery.search_query = "lantern";
    expect(gallery.filtered_records.map((item) => item.id)).toEqual([ID_A]);

    gallery.select_record(ID_A);
    expect(shell.inspector_open).toBe(true);
    expect(shell.inspector_selection?.record_id).toBe(ID_A);

    await gallery.add_tag(ID_A, "favorite");
    expect(gallery.selected_record?.tags).toEqual(["favorite"]);
  });

  it("keeps the newest picture first after loading, adding, and undoing a deletion", async () => {
    const gallery = useGalleryStore();
    const old = make_gallery_record(ID_A, { created_at: "2026-10-01T00:00:00.000Z" });
    const middle = make_gallery_record(ID_B, { created_at: "2026-10-02T00:00:00.000Z" });
    const recent = make_gallery_record(ID_C, { created_at: "2026-10-03T00:00:00.000Z" });
    const ids = () => gallery.records.map((record) => record.id);

    gallery.set_records([old, middle]);
    gallery.apply_event({ type: "record_upserted", record: recent });
    expect(ids()).toEqual([ID_C, ID_B, ID_A]);

    await gallery.bulk_delete([ID_B]);
    expect(ids()).toEqual([ID_C, ID_A]);
    await useToastStore().toasts[0]?.action?.on_click();
    expect(ids()).toEqual([ID_C, ID_B, ID_A]);
  });

  it("lists what is really left when a bulk deletion fails halfway", async () => {
    const gallery = useGalleryStore();
    const left = make_gallery_record(ID_B);
    const base = create_unavailable_capabilities();
    useStudioRuntimeStore().bind({
      ...base,
      gallery: {
        ...base.gallery,
        load: () => Promise.resolve([left]),
        bulk_delete: () => Promise.reject(new Error("disk")),
      },
    });
    gallery.set_records([make_gallery_record(ID_A), left]);

    await gallery.bulk_delete([ID_A, ID_B]);
    await useToastStore().flush_pending_deletions();

    expect(gallery.records.map((record) => record.id)).toEqual([ID_B]);
  });
});

describe("useVocabularyStore & useDiagnosticsStore & persistent Creation/Opening stores", () => {
  it("persists opening slims reactively and tracks creation queue without localStorage", async () => {
    const opening = useOpeningStore();
    await opening.save_slims("MainBook", [{ uid: 1, hash: "h1", slim: "condensed" }]);
    expect(opening.lookup_slim("MainBook", 1, "h1")).toBe("condensed");
    expect(opening.matching_slims("MainBook", new Map([[1, "h1"]])).size).toBe(1);
    await opening.remove_slim("MainBook", 1);
    expect(opening.get_slim("MainBook", 1)).toBeNull();

    const base = create_unavailable_capabilities();
    const upsert_custom_tag = vi.fn((draft: CustomVocabularyTagDraft) =>
      Promise.resolve({
        tag: draft.tag,
        category: draft.category,
        zh: draft.zh,
        aliases: draft.aliases ?? [],
        notes: draft.notes ?? "",
        updated_at: "2026-01-01T00:00:00Z",
      }),
    );
    const refresh = vi.fn(() =>
      Promise.resolve({
        capability_matrix: {},
        helper_version: "4.11.1",
        storage_usage_bytes: 1024,
        storage_quota_bytes: 10_240,
      }),
    );
    useStudioRuntimeStore().bind({
      ...base,
      vocabulary: { ...base.vocabulary, upsert_custom_tag },
      diagnostics: { ...base.diagnostics, refresh },
    });

    const vocab = useVocabularyStore();
    await vocab.upsert_custom_tag({ tag: "ink_wash", category: "general", zh: "水墨" });
    expect(vocab.custom_tags).toHaveLength(1);

    const diagnostics = useDiagnosticsStore();
    await diagnostics.refresh();
    expect(diagnostics.snapshot?.storage_usage_bytes).toBe(1024);

    const creation = useCreationStore();
    expect(creation.active_queue_count).toBe(0);
  });
});
