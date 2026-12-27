import "fake-indexeddb/auto";

import {
  DATABASE_NAME,
  SettingsDocumentRepository,
  dispose_database,
  open_database,
} from "@tavern-canvas/storage";
import { deleteDB } from "idb";
import { afterEach, describe, expect, it } from "vitest";

import type { TavernCanvasSettings } from "@tavern-canvas/contracts";

import {
  DEFAULT_TAVERN_CANVAS_SETTINGS,
  SETTINGS_DOCUMENT_KEY,
  MAX_HOST_BOOT_POINTER_BYTES,
  MAX_SETTINGS_SERIALIZED_BYTES,
  SettingsSizeLimitError,
  create_sillytavern_settings,
} from "./sillytavern_settings.js";
import type { ExtensionSettingsHost, SettingsScheduler } from "./settings_port.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB(DATABASE_NAME);
});

function settings(overrides: Partial<TavernCanvasSettings> = {}): TavernCanvasSettings {
  return {
    ...DEFAULT_TAVERN_CANVAS_SETTINGS,
    ...overrides,
    ui: {
      ...DEFAULT_TAVERN_CANVAS_SETTINGS.ui,
      ...(overrides.ui ?? {}),
    },
  };
}

function manual_scheduler(): SettingsScheduler & {
  pending_count(): number;
  run_pending(): Promise<void>;
} {
  const callbacks: Array<() => void | Promise<void>> = [];
  return {
    schedule(callback) {
      callbacks.push(callback);
    },
    pending_count() {
      return callbacks.length;
    },
    async run_pending() {
      while (callbacks.length > 0) {
        await callbacks.shift()?.();
      }
    },
  };
}

function create_host(value?: unknown): {
  extension_settings: ExtensionSettingsHost;
  scheduler: SettingsScheduler & { pending_count(): number; run_pending(): Promise<void> };
  save_settings: () => void;
  saves: { count: number };
} {
  const extension_settings: ExtensionSettingsHost = {};
  if (value !== undefined) {
    extension_settings.tavern_canvas = value;
  }
  const scheduler = manual_scheduler();
  const saves = { count: 0 };
  return {
    extension_settings,
    scheduler,
    save_settings() {
      saves.count += 1;
    },
    saves,
  };
}

describe("SillyTavern settings adapter", () => {
  it("initializes missing settings with the versioned primary defaults under the v3 host key", () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings()).toEqual(DEFAULT_TAVERN_CANVAS_SETTINGS);
    expect(adapter.get_settings().schema_version).toBe(1);
    expect(adapter.get_settings().active_namespace).toBe("primary");
    expect(host.extension_settings.tavern_canvas).toEqual(DEFAULT_TAVERN_CANVAS_SETTINGS);
    expect(host.extension_settings["st-chatu8"]).toBeUndefined();
  });

  it("accepts each supported locale and rejects unsupported locales before replacing settings", () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);

    for (const locale of ["auto", "zh-CN", "en"] as const) {
      expect(adapter.update_settings({ locale }).locale).toBe(locale);
    }

    const prior = adapter.get_settings();
    expect(() => adapter.update_settings({ locale: "fr" as never })).toThrow();
    expect(adapter.get_settings()).toBe(prior);
  });
  it("persists the selected credential storage backend and rejects unknown modes", () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings().credential_storage_mode).toBe("browser_device");
    expect(
      adapter.update_settings({ credential_storage_mode: "browser_encrypted" })
        .credential_storage_mode,
    ).toBe("browser_encrypted");
    expect(host.extension_settings.tavern_canvas).toMatchObject({
      credential_storage_mode: "browser_encrypted",
    });
    expect(() =>
      adapter.update_settings({ credential_storage_mode: "plaintext" as never }),
    ).toThrow();
  });

  it("keeps concurrency bounded from one through four", () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);

    for (const global_concurrency of [1, 2, 3, 4]) {
      expect(adapter.update_settings({ global_concurrency }).global_concurrency).toBe(
        global_concurrency,
      );
    }

    expect(() => adapter.update_settings({ global_concurrency: 0 })).toThrow();
    expect(() => adapter.update_settings({ global_concurrency: 5 })).toThrow();
  });

  it("recovers fields independently so valid siblings survive persisted corruption", () => {
    const host = create_host({
      ...settings({
        active_namespace: "workspace-a",
        locale: "zh-CN",
        global_concurrency: 3,
        auto_generation_enabled: false,
        ui: {
          ...DEFAULT_TAVERN_CANVAS_SETTINGS.ui,
          inspector_width: 420,
        },
      }),
      schema_version: 99,
      active_namespace: "   ",
      locale: "fr",
      global_concurrency: 9,
      auto_generation_enabled: "yes",
      ui: {
        color_mode: "neon",
        inspector_width: 420,
        inspector_collapsed: false,
        optional_entry_enabled: true,
      },
    });
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings()).toMatchObject({
      schema_version: 1,
      active_namespace: "primary",
      locale: "auto",
      global_concurrency: 4,
      auto_generation_enabled: true,
      ui: {
        inspector_width: 420,
      },
    });
    expect(adapter.diagnostics.map(({ path }) => path)).toEqual(
      expect.arrayContaining([
        "schema_version",
        "active_namespace",
        "locale",
        "global_concurrency",
        "auto_generation_enabled",
        "ui.color_mode",
      ]),
    );
  });

  it("removes unknown fields and exposes diagnostics without admitting them to runtime settings", () => {
    const host = create_host({
      ...settings(),
      unknown_option: true,
      ui: {
        ...DEFAULT_TAVERN_CANVAS_SETTINGS.ui,
        unknown_ui_option: "discard",
      },
    });
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings()).not.toHaveProperty("unknown_option");
    expect(adapter.get_settings().ui).not.toHaveProperty("unknown_ui_option");
    expect(adapter.diagnostics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: "unknown_option", code: "unknown_field" }),
        expect.objectContaining({ path: "ui.unknown_ui_option", code: "unknown_field" }),
      ]),
    );
  });

  it("keeps the valid fields of a nested block when one of its fields is invalid", () => {
    const host = create_host({
      ...settings(),
      illustration: {
        ...DEFAULT_TAVERN_CANVAS_SETTINGS.illustration,
        max_images_per_message: 3,
        max_chat_history: -1,
      },
    });
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings().illustration.max_images_per_message).toBe(3);
    expect(adapter.get_settings().illustration.max_chat_history).toBe(
      DEFAULT_TAVERN_CANVAS_SETTINGS.illustration.max_chat_history,
    );
    expect(adapter.diagnostics).toContainEqual({
      path: "illustration.max_chat_history",
      code: "invalid_value",
    });
  });

  it("drops the retired gateway field without a diagnostic", () => {
    const host = create_host({
      ...settings(),
      gateway: { endpoint: "https://example.com", token_secret_id: null, http_acknowledgments: {} },
    });
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings()).not.toHaveProperty("gateway");
    expect(adapter.diagnostics).toEqual([]);
  });

  it.each(["profiles", "workflows", "image_data", "vocabulary_data", "logs"])(
    "rejects the disallowed small-settings category %s",
    (category) => {
      const host = create_host({ ...settings(), [category]: { payload: "x" } });
      const adapter = create_sillytavern_settings(host);

      expect(adapter.get_settings()).not.toHaveProperty(category);
      expect(adapter.diagnostics).toContainEqual(
        expect.objectContaining({ path: category, code: "disallowed_category" }),
      );
    },
  );

  it("reports a serialized-size violation and keeps the recovered object small", () => {
    const host = create_host({
      ...settings(),
      unknown_payload: "x".repeat(MAX_SETTINGS_SERIALIZED_BYTES + 1),
    });
    const adapter = create_sillytavern_settings(host);

    expect(adapter.get_settings()).toEqual(DEFAULT_TAVERN_CANVAS_SETTINGS);
    expect(adapter.diagnostics).toContainEqual(
      expect.objectContaining({ code: "serialized_size_exceeded" }),
    );
  });

  it("validates before immutable whole-object replacement", () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);
    const prior = adapter.get_settings();
    const next = adapter.update_settings({ global_concurrency: 2 });

    expect(next).not.toBe(prior);
    expect(next.global_concurrency).toBe(2);
    expect(prior.global_concurrency).toBe(4);
    expect(host.extension_settings.tavern_canvas).toBe(next);
    expect(() => adapter.replace_settings({ ...next, global_concurrency: 8 })).toThrow();
    expect(adapter.get_settings()).toBe(next);
  });

  it("persists the remote vocabulary catalog through a fresh adapter", () => {
    const host = create_host();
    const first = create_sillytavern_settings(host);
    const vocabulary_remote = {
      catalog_url: "https://huggingface.co/datasets/owner/name/resolve/main/catalog.json",
      token_saved: true,
      sources: [],
    };
    first.update_settings({ vocabulary_remote });

    const second = create_sillytavern_settings(host);
    expect(second.get_settings().vocabulary_remote).toEqual(vocabulary_remote);
  });
  it("migrates only obsolete built-in addresses in stored settings and restored backups", async () => {
    const database = await open_database();
    const documents = new SettingsDocumentRepository(database);
    const retired = {
      id: "wangjue520-danbooru-zh-dict",
      kind: "wangjue520_danbooru_zh_dict" as const,
      enabled: true,
      name: "wangjue520",
      url: "https://github.com/wangjue520/danbooru-zh-dict/raw/main/danbooru.csv",
    };
    const custom = {
      ...retired,
      kind: "custom_csv" as const,
      id: "custom-1",
      url: "https://example.org/tags.csv",
    };
    const remote = {
      catalog_url: "",
      token_saved: true,
      sources: [
        retired,
        {
          id: "amenorira-danbooru-zh",
          kind: "amenorira_danbooru_zh" as const,
          enabled: true,
          name: "amenorira",
          url: "https://huggingface.co/datasets/amenorira/danbooru-tags-data-zh/resolve/main/danbooru_tags_zh.csv",
        },
        {
          id: "newtextdoc1111-danbooru-tag-csv",
          kind: "newtextdoc1111_danbooru_csv" as const,
          enabled: false,
          name: "newtextdoc1111",
          url: "https://huggingface.co/datasets/newtextdoc1111/danbooru-tag-csv/resolve/main/danbooru.csv",
        },
        custom,
      ],
    };
    await documents.upsert("primary", SETTINGS_DOCUMENT_KEY, {
      vocabulary_remote: remote,
      extra: "keep",
    });
    const adapter = create_sillytavern_settings(create_host(), { database });
    const { vocabulary_remote } = await adapter.hydrate();
    expect(vocabulary_remote.sources).toMatchObject([
      {
        url: expect.stringContaining("/ame-la/danbooru-tags-data-zh/resolve/main/tags/general.csv"),
        enabled: true,
      },
      { url: expect.stringContaining("/main/danbooru_tags.csv"), enabled: false },
      custom,
    ]);
    expect((await documents.get("primary", SETTINGS_DOCUMENT_KEY))?.payload).toEqual({
      vocabulary_remote,
      extra: "keep",
    });
    expect(
      adapter.replace_settings(settings({ vocabulary_remote: remote })).vocabulary_remote,
    ).toEqual(vocabulary_remote);
    await adapter.flush();
  });

  it("coalesces multiple same-task changes into one host save", async () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);

    adapter.update_settings({ locale: "en" });
    adapter.update_settings({ global_concurrency: 2 });

    expect(host.scheduler.pending_count()).toBe(1);
    await host.scheduler.run_pending();
    expect(host.saves.count).toBe(1);
  });

  it("flushes a pending save immediately when the module stops", async () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);
    adapter.update_settings({ locale: "en" });

    await adapter.stop();

    expect(host.saves.count).toBe(1);
    expect(host.scheduler.pending_count()).toBe(1);
    await host.scheduler.run_pending();
    expect(host.saves.count).toBe(1);
  });

  it("enforces the 64 KiB write-time guard when writing directly to host settings without IndexedDB", () => {
    const host = create_host();
    const adapter = create_sillytavern_settings(host);
    const prior = adapter.get_settings();
    const huge_glossary = Array.from({ length: 200 }, (_, index) => ({
      source: `T${String(index).padStart(4, "0")}_${"a".repeat(25)}`,
      target: `tag_${String(index).padStart(4, "0")}_${"b".repeat(115)}`,
    }));
    const large_sources = Array.from({ length: 20 }, (_, index) => ({
      id: `source_${String(index)}`,
      name: `Community Source ${String(index)}`,
      kind: "custom_csv" as const,
      url: `https://example.com/${"segment/".repeat(200)}tags_${String(index)}.csv`,
      enabled: true,
    }));

    expect(() =>
      adapter.update_settings({
        translation: {
          ...prior.translation,
          glossary: huge_glossary,
        },
        vocabulary_remote: {
          ...prior.vocabulary_remote,
          sources: large_sources,
        },
      }),
    ).toThrow(SettingsSizeLimitError);
    expect(adapter.get_settings()).toBe(prior);
  });

  it("writes a lightweight < 4 KiB boot pointer to host settings and persists full settings in IndexedDB", async () => {
    const database = await open_database();
    const host = create_host({
      ...settings({
        locale: "zh-CN",
        global_concurrency: 3,
      }),
      illustration: {
        ...DEFAULT_TAVERN_CANVAS_SETTINGS.illustration,
        analysis_guidance: "Preserve lighting details.".repeat(40),
        custom_prompt_templates: {
          analysis: "Custom analysis template",
          wardrobe: "Custom wardrobe template",
          storyboard: "",
          slim: "",
        },
      },
    });

    const first = create_sillytavern_settings(host, { database });
    await first.hydrate();
    await first.flush();

    const host_pointer_bytes = new TextEncoder().encode(
      JSON.stringify(host.extension_settings.tavern_canvas),
    ).byteLength;
    expect(host_pointer_bytes).toBeLessThan(MAX_HOST_BOOT_POINTER_BYTES);
    expect(host.extension_settings.tavern_canvas).toMatchObject({
      storage_backed: true,
      locale: "zh-CN",
      global_concurrency: 3,
    });
    expect(host.extension_settings.tavern_canvas).not.toHaveProperty("illustration");

    const second = create_sillytavern_settings(host, { database });
    await second.hydrate();
    expect(second.get_settings().locale).toBe("zh-CN");
    expect(second.get_settings().illustration.analysis_guidance).toBe(
      "Preserve lighting details.".repeat(40),
    );
    expect(second.get_settings().illustration.custom_prompt_templates.analysis).toBe(
      "Custom analysis template",
    );
  });
});
