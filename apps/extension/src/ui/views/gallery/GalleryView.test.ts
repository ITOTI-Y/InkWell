import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { DOMWrapper, flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import type { Uuid } from "@tavern-canvas/contracts";
import { en_messages } from "../../../i18n/locales/en.js";
import { zh_cn_messages } from "../../../i18n/locales/zh_cn.js";
import AppSelect from "../../components/AppSelect.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import { CREATION_KEY, type CreationPort } from "../../contracts/creation_port.js";
import type {
  GalleryCapability,
  GalleryImportInput,
  GalleryMetadataPatch,
  GalleryRecordSummary,
  StudioCapabilities,
} from "../../contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../../controllers/unavailable_capabilities.js";
import {
  useDiagnosticsStore,
  useGalleryStore,
  useShellStore,
  useStudioRuntimeStore,
  useToastStore,
} from "../../stores/index.js";
import GalleryTile from "./GalleryTile.vue";
import GalleryView from "./GalleryView.vue";
import ImageGrid from "./ImageGrid.vue";

const FIXTURES_DIR = resolve(import.meta.dirname, "../../../../../../tests/fixtures/ui");
const DETAILED_PNG = new Uint8Array(readFileSync(resolve(FIXTURES_DIR, "detailed.png")));
const PORTRAIT_PNG = new Uint8Array(readFileSync(resolve(FIXTURES_DIR, "portrait.png")));

function make_record(overrides: Partial<GalleryRecordSummary> = {}): GalleryRecordSummary {
  return {
    id: "11111111-1111-4111-8111-111111111111" as Uuid,
    provider_id: "sd_webui",
    source_chat_id: "chat-1",
    source_message_id: 1,
    media_type: "image/png",
    width: 640,
    height: 480,
    pinned: false,
    quarantined: false,
    detached_from_message: false,
    corrupted: false,
    note: "",
    tags: [],
    positive_prompt: null,
    negative_prompt: null,
    model_id: null,
    seed: null,
    steps: null,
    cfg_scale: null,
    sampler: null,
    created_at: "2026-12-26T00:00:00.000Z",
    ...overrides,
  };
}

function make_gallery_capability(overrides: Partial<GalleryCapability> = {}): GalleryCapability {
  const base = create_unavailable_capabilities().gallery;
  return {
    ...base,
    load: vi.fn(() => Promise.resolve([])),
    subscribe: vi.fn(() => () => {}),
    read_bytes: vi.fn(() => Promise.resolve(DETAILED_PNG)),
    read_thumbnail: vi.fn(() => Promise.resolve(DETAILED_PNG)),
    pin: vi.fn(() => Promise.resolve()),
    detach_from_message: vi.fn(() => Promise.resolve()),
    delete_record: vi.fn(() => Promise.resolve()),
    bulk_delete: vi.fn(() => Promise.resolve()),
    reveal_source: vi.fn(() => Promise.resolve("revealed" as const)),
    import_image: vi.fn((input: GalleryImportInput) =>
      Promise.resolve(
        make_record({
          id: "99999999-9999-4999-8999-999999999991" as Uuid,
          media_type: input.media_type,
          note: input.note ?? "",
          tags: input.tags ?? [],
          positive_prompt: input.positive_prompt ?? null,
          negative_prompt: input.negative_prompt ?? null,
          model_id: input.model_id ?? null,
          seed: input.seed ?? null,
        }),
      ),
    ),
    update_metadata: vi.fn((id: Uuid, patch: GalleryMetadataPatch) =>
      Promise.resolve(
        make_record({
          id,
          ...(patch.note !== undefined ? { note: patch.note } : {}),
          ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
          ...(patch.positive_prompt !== undefined
            ? { positive_prompt: patch.positive_prompt }
            : {}),
          ...(patch.negative_prompt !== undefined
            ? { negative_prompt: patch.negative_prompt }
            : {}),
        }),
      ),
    ),
    ...overrides,
  };
}

function make_i18n() {
  return createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    messages: { en: en_messages, "zh-CN": zh_cn_messages },
  });
}

interface MountOptions {
  readonly records?: readonly GalleryRecordSummary[];
  readonly galleryCap?: Partial<GalleryCapability>;
  readonly loading?: boolean;
  readonly storageUsage?: { readonly used: number; readonly quota: number } | null;
  readonly creationPort?: CreationPort | null;
}

function mount_gallery_view(options: MountOptions = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);

  const gallery_cap = make_gallery_capability(options.galleryCap);
  const base_caps = create_unavailable_capabilities();
  const capabilities: StudioCapabilities = {
    ...base_caps,
    gallery: gallery_cap,
    diagnostics: {
      ...base_caps.diagnostics,
      refresh: vi.fn(() =>
        Promise.resolve({
          capability_matrix: {},
          helper_version: null,
          storage_usage_bytes: options.storageUsage?.used ?? null,
          storage_quota_bytes: options.storageUsage?.quota ?? null,
        }),
      ),
    },
  };

  useStudioRuntimeStore().bind(capabilities);

  const gallery_store = useGalleryStore();
  gallery_store.set_records(options.records ?? []);

  const shell_store = useShellStore();
  if (options.loading) {
    shell_store.set_loading("gallery", true);
  }

  const diagnostics_store = useDiagnosticsStore();
  if (options.storageUsage) {
    diagnostics_store.snapshot = {
      capability_matrix: {},
      helper_version: null,
      storage_usage_bytes: options.storageUsage.used,
      storage_quota_bytes: options.storageUsage.quota,
    };
  }

  const toast_store = useToastStore();

  const i18n = make_i18n();

  const wrapper = mount(GalleryView, {
    props: { gridWidthOverride: 900 },
    global: {
      plugins: [pinia, i18n],
      provide: {
        ...(options.creationPort !== undefined
          ? { [CREATION_KEY as symbol]: options.creationPort }
          : {}),
      },
    },
    attachTo: document.body,
  });

  return {
    wrapper,
    gallery_cap,
    gallery_store,
    shell_store,
    toast_store,
    diagnostics_store,
  };
}

function dom(): DOMWrapper<HTMLElement> {
  return new DOMWrapper(document.body);
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

const TILE_LABELS = {
  thumbnailFailedLabel: "Thumbnail unavailable",
  pinnedLabel: "Pinned",
  detachedLabel: "No message",
  corruptedLabel: "Damaged",
  corruptedTitle: "Image damaged",
  selectLabel: "Select",
  openLabel: "Open",
  previewLabel: "Preview",
} as const;

describe("GalleryTile: stable dimensions, object URL lifecycle, status badges", () => {
  it("reserves the image's aspect ratio immediately, before the image resolves", () => {
    let resolve_image!: (image: Blob) => void;
    const pending = new Promise<Blob>((res) => {
      resolve_image = res;
    });
    const wrapper = mount(GalleryTile, {
      global: { plugins: [make_i18n()] },
      props: {
        record: make_record(),
        selected: false,
        readImage: () => pending,
        ...TILE_LABELS,
      },
    });
    const style = wrapper.attributes("style") ?? "";
    expect(style).toContain("aspect-ratio: 640 / 480");
    resolve_image(new Blob([DETAILED_PNG]));
  });

  it("creates an object URL once bytes resolve and revokes it on unmount", async () => {
    const create_spy = vi.spyOn(URL, "createObjectURL");
    const revoke_spy = vi.spyOn(URL, "revokeObjectURL");
    const wrapper = mount(GalleryTile, {
      global: { plugins: [make_i18n()] },
      props: {
        record: make_record(),
        selected: false,
        readImage: () => Promise.resolve(new Blob([DETAILED_PNG])),
        ...TILE_LABELS,
      },
    });
    await flushPromises();
    expect(create_spy).toHaveBeenCalledTimes(1);
    expect(wrapper.find("img").exists()).toBe(true);

    wrapper.unmount();
    expect(revoke_spy).toHaveBeenCalledTimes(1);
  });

  it("shows a composed fallback (icon + message) when the byte fetch rejects", async () => {
    const wrapper = mount(GalleryTile, {
      global: { plugins: [make_i18n()] },
      props: {
        record: make_record(),
        selected: false,
        readImage: () => Promise.reject(new Error("missing blob")),
        ...TILE_LABELS,
      },
    });
    await flushPromises();
    expect(wrapper.find("img").exists()).toBe(false);
    expect(wrapper.text()).toContain("Thumbnail unavailable");
  });

  it("separates detached_from_message and corrupted badges cleanly", () => {
    const detached = mount(GalleryTile, {
      global: { plugins: [make_i18n()] },
      props: {
        record: make_record({ detached_from_message: true, corrupted: false }),
        selected: false,
        readImage: () => new Promise<Blob>(() => {}),
        ...TILE_LABELS,
      },
    });
    expect(detached.text()).toContain("No message");
    expect(detached.text()).not.toContain("Damaged");
    detached.unmount();

    const corrupted = mount(GalleryTile, {
      global: { plugins: [make_i18n()] },
      props: {
        record: make_record({ detached_from_message: false, corrupted: true }),
        selected: false,
        readImage: () => new Promise<Blob>(() => {}),
        ...TILE_LABELS,
      },
    });
    expect(corrupted.text()).toContain("Damaged");
    expect(corrupted.text()).not.toContain("No message");
    corrupted.unmount();
  });

  it("emits open on main click, preview on zoom click, and toggle-select on checkbox click", async () => {
    const wrapper = mount(GalleryTile, {
      global: { plugins: [make_i18n()] },
      props: {
        record: make_record(),
        selected: false,
        readImage: () => Promise.resolve(new Blob([DETAILED_PNG])),
        ...TILE_LABELS,
      },
    });
    await wrapper.find("[aria-pressed]").trigger("click");
    expect(wrapper.emitted("toggle-select")).toHaveLength(1);
    expect(wrapper.emitted("open")).toBeUndefined();

    await wrapper.find('[data-action="zoom"]').trigger("click");
    expect(wrapper.emitted("preview")).toHaveLength(1);

    await wrapper.find("button:not([aria-pressed]):not([data-action])").trigger("click");
    expect(wrapper.emitted("open")).toHaveLength(1);
  });
});

describe("GalleryView: state surface, deduplicated empty text, and virtualized grid", () => {
  it("shows a skeleton grid while gallery is loading", () => {
    mount_gallery_view({ loading: true });
    expect(dom().findAll('[data-testid="gallery-skeleton-tile"]').length).toBeGreaterThan(0);
  });

  it("renders empty_description exactly once when gallery is empty (no legacy duplicate)", () => {
    mount_gallery_view();
    const text = dom().text();
    const desc = "Images appear here once a chat reply has been illustrated.";
    expect(text).toContain("No generated images yet");
    expect(text.split(desc).length - 1).toBe(1);
  });

  it("mounts only tiles near the viewport for 300 records", async () => {
    const records = Array.from({ length: 300 }, (_, index) =>
      make_record({
        id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}` as Uuid,
        width: 512,
        height: 512,
      }),
    );
    const { gallery_cap } = mount_gallery_view({ records });
    await flushPromises();

    const mounted = dom().findAll('[role="listitem"]').length;
    expect(mounted).toBeGreaterThan(0);
    expect(mounted).toBeLessThan(100);
    expect(vi.mocked(gallery_cap.read_thumbnail).mock.calls).toHaveLength(mounted);
  });

  it("falls back to full image bytes when thumbnail read rejects", async () => {
    const record = make_record();
    const { gallery_cap } = mount_gallery_view({
      records: [record],
      galleryCap: {
        read_thumbnail: vi.fn(() => Promise.reject(new Error("no canvas"))),
      },
    });
    await flushPromises();
    expect(gallery_cap.read_thumbnail).toHaveBeenCalledWith(record.id);
    expect(gallery_cap.read_bytes).toHaveBeenCalledWith(record.id);
    expect(dom().find("img").exists()).toBe(true);
  });
});

describe("GalleryView: search, provider, status (detached vs corrupted), and quota meter", () => {
  it("filters separately by pinned, detached, corrupted, provider, and search query", async () => {
    const pinned = make_record({
      id: "33333333-3333-4333-8333-333333333333" as Uuid,
      provider_id: "novelai",
      pinned: true,
      note: "Rainy lantern street",
      tags: ["rain"],
    });
    const detached = make_record({
      id: "44444444-4444-4444-8444-444444444444" as Uuid,
      provider_id: "sd_webui",
      detached_from_message: true,
      corrupted: false,
      note: "Detached scene",
    });
    const corrupted = make_record({
      id: "55555555-5555-4555-8555-555555555555" as Uuid,
      provider_id: "comfyui",
      detached_from_message: false,
      corrupted: true,
      quarantined: true,
      note: "Corrupted shard",
    });

    const { wrapper, gallery_store } = mount_gallery_view({
      records: [pinned, detached, corrupted],
    });
    expect(wrapper.findComponent(ImageGrid).props("records")).toHaveLength(3);

    await dom().find('[data-testid="gallery-pinned-only"]').trigger("click");
    await flushPromises();
    expect(
      (wrapper.findComponent(ImageGrid).props("records") as GalleryRecordSummary[]).map(
        (r) => r.id,
      ),
    ).toEqual([pinned.id]);

    gallery_store.status_filter = "detached";
    await flushPromises();
    expect(
      (wrapper.findComponent(ImageGrid).props("records") as GalleryRecordSummary[]).map(
        (r) => r.id,
      ),
    ).toEqual([detached.id]);

    gallery_store.status_filter = "corrupted";
    await flushPromises();
    expect(
      (wrapper.findComponent(ImageGrid).props("records") as GalleryRecordSummary[]).map(
        (r) => r.id,
      ),
    ).toEqual([corrupted.id]);

    gallery_store.reset_filters();
    gallery_store.search_query = "lantern";
    await flushPromises();
    expect(
      (wrapper.findComponent(ImageGrid).props("records") as GalleryRecordSummary[]).map(
        (r) => r.id,
      ),
    ).toEqual([pinned.id]);

    gallery_store.reset_filters();
    wrapper.findAllComponents(AppSelect)[0]?.vm.$emit("update:modelValue", "comfyui");
    await flushPromises();
    expect(
      (wrapper.findComponent(ImageGrid).props("records") as GalleryRecordSummary[]).map(
        (r) => r.id,
      ),
    ).toEqual([corrupted.id]);
  });

  it("renders storage usage meter when diagnostics snapshot has storage bytes", () => {
    mount_gallery_view({ storageUsage: { used: 52_428_800, quota: 1_073_741_824 } });
    expect(dom().find('[data-testid="gallery-cache-meter"]').exists()).toBe(true);
    expect(dom().text()).toContain("Space used by images");
  });
});

describe("GalleryView: contextual EntityInspector, Note/Tags/Prompt CRUD, Redraw, and Lightbox", () => {
  it("opens EntityInspector on tile click, extracts embedded parameters, edits note/tags, and redraws", async () => {
    const record = make_record({
      note: "Initial note",
      tags: ["night"],
    });
    const generate = vi.fn(() => Promise.resolve("new-image-id"));
    const creation_port: CreationPort = {
      plan_story: vi.fn(),
      strip_messages: vi.fn(),
      plan_strip: vi.fn(),
      generate,
    };

    const { wrapper, gallery_cap, toast_store } = mount_gallery_view({
      records: [record],
      creationPort: creation_port,
    });

    wrapper.findComponent(ImageGrid).vm.$emit("open", record.id);
    await flushPromises();
    await flushPromises();

    expect(dom().find('[data-testid="gallery-inspector"]').exists()).toBe(true);
    expect(dom().text()).toContain("123456789");
    expect(dom().text()).toContain("tavern-canvas-fixture-v1");

    const note_area = dom().find("#iw-gallery-insp-note");
    await note_area.setValue("Updated lighting note");
    await dom().find('[data-testid="gallery-save-note"]').trigger("click");
    await flushPromises();
    expect(gallery_cap.update_metadata).toHaveBeenCalledWith(record.id, {
      note: "Updated lighting note",
    });

    await dom().find('[data-testid="gallery-redraw-btn"]').trigger("click");
    await flushPromises();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(toast_store.toasts.some((entry) => entry.tone === "success")).toBe(true);
  });

  it("shows missing-parameters message when PNG has no embedded metadata and uses global toast for source reveal", async () => {
    const record = make_record();
    const { wrapper, toast_store } = mount_gallery_view({
      records: [record],
      galleryCap: {
        read_bytes: vi.fn(() => Promise.resolve(PORTRAIT_PNG)),
        reveal_source: vi.fn(() => Promise.resolve("other_chat" as const)),
      },
    });
    wrapper.findComponent(ImageGrid).vm.$emit("open", record.id);
    await flushPromises();
    await flushPromises();
    expect(dom().text()).toContain("This image contains no generation settings");

    await dom().find('button[aria-label="Go to source message"]').trigger("click");
    await flushPromises();
    expect(toast_store.toasts.some((item) => item.title.includes("another chat"))).toBe(true);
  });

  it("opens full-screen zoomable ImagePreviewDialog with fixed skeleton while loading", async () => {
    let resolve_bytes!: (value: Uint8Array) => void;
    const pending = new Promise<Uint8Array>((resolve_fn) => {
      resolve_bytes = resolve_fn;
    });
    const record = make_record();
    const { wrapper } = mount_gallery_view({
      records: [record],
      galleryCap: {
        read_bytes: vi.fn(() => pending),
      },
    });

    wrapper.findComponent(ImageGrid).vm.$emit("preview", record.id);
    await flushPromises();

    expect(dom().find('[data-testid="gallery-preview-dialog"]').exists()).toBe(true);
    expect(dom().find('[data-testid="preview-skeleton"]').exists()).toBe(true);
    expect(dom().find('[data-testid="preview-skeleton"]').classes()).toContain("iw-skeleton-block");

    resolve_bytes(DETAILED_PNG);
    await flushPromises();
  });

  it("sends an emptied negative prompt as empty and drops it when another image opens", async () => {
    const first = make_record({ positive_prompt: "harbor", negative_prompt: "lowres" });
    const second = make_record({
      id: "22222222-2222-4222-8222-222222222222" as Uuid,
      positive_prompt: "forest",
      negative_prompt: null,
    });
    const generate = vi.fn(() => Promise.resolve("new-image-id"));
    const { wrapper, gallery_cap } = mount_gallery_view({
      records: [first, second],
      creationPort: { plan_story: vi.fn(), strip_messages: vi.fn(), plan_strip: vi.fn(), generate },
      galleryCap: { read_bytes: vi.fn(() => Promise.resolve(PORTRAIT_PNG)) },
    });
    const negative = () =>
      wrapper
        .findAllComponents(PromptCodeEditor)
        .find((editor) => editor.props("modelValue") === "lowres");
    wrapper.findComponent(ImageGrid).vm.$emit("open", first.id);
    await flushPromises();

    negative()?.vm.$emit("update:modelValue", "");
    await flushPromises();
    await dom().find('[data-testid="gallery-redraw-btn"]').trigger("click");
    await flushPromises();
    expect(gallery_cap.update_metadata).toHaveBeenCalledWith(first.id, { negative_prompt: "" });
    expect(generate).toHaveBeenLastCalledWith({
      positive_prompt: "harbor",
      negative_prompt: "",
      character_prompts: [],
    });

    wrapper.findComponent(ImageGrid).vm.$emit("open", second.id);
    await flushPromises();
    await dom().find('[data-testid="gallery-redraw-btn"]').trigger("click");
    await flushPromises();
    expect(generate).toHaveBeenLastCalledWith({
      positive_prompt: "forest",
      negative_prompt: "",
      character_prompts: [],
    });
  });

  it("still refuses a second redraw after the inspector was closed and opened again", async () => {
    const record = make_record({ positive_prompt: "harbor" });
    const generate = vi.fn(() => new Promise<never>(() => undefined));
    const { wrapper } = mount_gallery_view({
      records: [record],
      creationPort: { plan_story: vi.fn(), strip_messages: vi.fn(), plan_strip: vi.fn(), generate },
    });
    wrapper.findComponent(ImageGrid).vm.$emit("open", record.id);
    await flushPromises();
    await dom().find('[data-testid="gallery-redraw-btn"]').trigger("click");
    await flushPromises();

    useGalleryStore().select_record(null);
    await flushPromises();
    expect(dom().find('[data-testid="gallery-redraw-btn"]').exists()).toBe(false);
    wrapper.findComponent(ImageGrid).vm.$emit("open", record.id);
    await flushPromises();
    await dom().find('[data-testid="gallery-redraw-btn"]').trigger("click");
    await flushPromises();

    expect(generate).toHaveBeenCalledTimes(1);
  });

  it("closes the studio after jumping to the source message", async () => {
    const record = make_record();
    const { wrapper, shell_store } = mount_gallery_view({ records: [record] });
    shell_store.open_studio();
    wrapper.findComponent(ImageGrid).vm.$emit("open", record.id);
    await flushPromises();

    await dom().find('button[aria-label="Go to source message"]').trigger("click");
    await flushPromises();

    expect(shell_store.studio_open).toBe(false);
  });

  it("changes image with the arrow keys, but not while the user is typing", async () => {
    const first = make_record({ created_at: "2026-12-26T00:00:00.000Z" });
    const second = make_record({
      id: "22222222-2222-4222-8222-222222222222" as Uuid,
      created_at: "2026-12-25T00:00:00.000Z",
    });
    const { wrapper, gallery_store } = mount_gallery_view({ records: [first, second] });
    wrapper.findComponent(ImageGrid).vm.$emit("preview", first.id);
    await flushPromises();
    await flushPromises();
    const arrow = () => new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true });

    dom().find("textarea, input").element.dispatchEvent(arrow());
    expect(gallery_store.preview_record_id).toBe(first.id);
    document.body.dispatchEvent(arrow());
    expect(gallery_store.preview_record_id).toBe(second.id);
  });
});

describe("GalleryView: multi-select bulk actions with ONE consolidated Undo toast", () => {
  it("batch delete hides selected items and creates ONE consolidated Undo toast without ConfirmDialog", async () => {
    vi.useFakeTimers();
    const a = make_record({ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" as Uuid });
    const b = make_record({ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" as Uuid });
    const { wrapper, gallery_cap, gallery_store, toast_store } = mount_gallery_view({
      records: [a, b],
    });

    wrapper.findComponent(ImageGrid).vm.$emit("toggle-select", a.id);
    wrapper.findComponent(ImageGrid).vm.$emit("toggle-select", b.id);
    await flushPromises();

    expect(dom().find('[data-testid="gallery-bulk-bar"]').exists()).toBe(true);
    expect(dom().text()).toContain("2 images selected");

    await dom().find('button[aria-label="Delete selected"]').trigger("click");
    await flushPromises();

    // No redundant ConfirmDialog; single consolidated Undo toast in global toast store
    expect(dom().find('[role="alertdialog"]').exists()).toBe(false);
    expect(gallery_store.records).toHaveLength(0);
    expect(toast_store.toasts).toHaveLength(1);
    expect(gallery_cap.bulk_delete).not.toHaveBeenCalled();

    // Undo restores both records immediately
    const undo_action = toast_store.toasts[0]?.action;
    expect(undo_action).toBeDefined();
    await undo_action?.on_click();
    await flushPromises();
    expect(gallery_store.records).toHaveLength(2);
    expect(gallery_cap.bulk_delete).not.toHaveBeenCalled();

    // Re-delete and let undo window expire -> commits single bulk_delete call
    wrapper.findComponent(ImageGrid).vm.$emit("toggle-select", a.id);
    wrapper.findComponent(ImageGrid).vm.$emit("toggle-select", b.id);
    await flushPromises();
    await dom().find('button[aria-label="Delete selected"]').trigger("click");
    await vi.runAllTimersAsync();
    expect(gallery_cap.bulk_delete).toHaveBeenCalledTimes(1);
    expect(gallery_cap.bulk_delete).toHaveBeenCalledWith([a.id, b.id]);
  });
});
