import "fake-indexeddb/auto";

import {
  create_business_repositories,
  DATABASE_NAME,
  dispose_database,
  open_database,
} from "@tavern-canvas/storage";
import { deleteDB } from "idb";
import { afterEach, describe, expect, it, vi } from "vitest";

import { build_provider_adapters } from "../image_store_ports.js";
import { create_profiles_capability } from "./profiles_capability.js";

afterEach(async () => {
  await dispose_database();
  await deleteDB(DATABASE_NAME);
  vi.restoreAllMocks();
});

const NOW = "2026-10-28T00:00:00.000Z";
const PROFILE_ID = "11111111-1111-4111-8111-111111111111";

describe("create_profiles_capability", () => {
  it("duplicates a profile without sharing its vault_key and persists SD WebUI / OpenAI / Google defaults", async () => {
    const database = await open_database();
    const repositories = create_business_repositories(database);
    const profiles = create_profiles_capability({
      repository: repositories.provider_profiles,
      namespace: () => "primary",
      load_adapters: () => build_provider_adapters(database, () => "primary"),
      secrets: {
        supports: () => true,
        write_secret: vi.fn(() => Promise.resolve()),
        delete_secret: vi.fn(() => Promise.resolve()),
        probe_secret: vi.fn(() => Promise.resolve(true)),
      },
      credential_present: () => Promise.resolve(true),
      load_workflow: () => Promise.resolve(null),
      now: () => NOW,
    });

    await profiles.save({
      id: PROFILE_ID,
      provider_id: "sd_webui",
      display_name: "Local SD",
      base_url: "http://127.0.0.1:7860",
      model_id: "modelA.safetensors",
      workflow_id: null,
      updated_at: NOW,
    });
    const with_cred = await profiles.set_credential(PROFILE_ID, "secret-should-not-copy");
    expect(with_cred.credential_reference).toBeTruthy();

    const with_sd_defaults = await profiles.save_sd_webui_defaults(PROFILE_ID, {
      vae_id: "custom_vae.safetensors",
      sampler: "DPM++ 2M",
      scheduler: "Karras",
      steps: 26,
      cfg_scale: 6,
      width: 832,
      height: 1216,
      denoise_strength: 0.7,
      hires_fix: {
        upscaler_id: "Latent",
        scale: 1.5,
        denoise_strength: 0.45,
        steps: 12,
      },
      lora_tokens: [{ lora_id: "style_v1", weight: 0.8 }],
    });
    expect(with_sd_defaults.sd_webui_defaults).toMatchObject({
      sampler: "DPM++ 2M",
      scheduler: "Karras",
      vae_id: "custom_vae.safetensors",
      steps: 26,
    });

    const cloned = await profiles.duplicate(PROFILE_ID, " 本地 SD 副本 ");
    expect(cloned.id).not.toBe(PROFILE_ID);
    expect(cloned.display_name).toBe("本地 SD 副本");
    expect(cloned.sd_webui_defaults).toEqual(with_sd_defaults.sd_webui_defaults);
    expect(cloned.credential_reference).toBeNull();

    const openai_id = "22222222-2222-4222-8222-222222222222";
    await profiles.save({
      id: openai_id,
      provider_id: "openai_image",
      display_name: "OpenAI",
      model_id: "gpt-image-1.5",
      workflow_id: null,
      base_url: null,
      updated_at: NOW,
    });
    const with_openai = await profiles.save_openai_defaults(openai_id, {
      size: "1536x1024",
      quality: "high",
      background: "transparent",
      output_format: "webp",
      compression: 85,
    });
    expect(with_openai.openai_defaults).toEqual({
      size: "1536x1024",
      quality: "high",
      background: "transparent",
      output_format: "webp",
      compression: 85,
    });

    const google_id = "33333333-3333-4333-8333-333333333333";
    await profiles.save({
      id: google_id,
      provider_id: "google_image",
      display_name: "Google",
      model_id: "imagen-4.0-custom",
      workflow_id: null,
      base_url: null,
      updated_at: NOW,
    });
    const with_google = await profiles.save_google_defaults(google_id, {
      aspect_ratio: "2:3",
      image_size: "2K",
      output_mime_type: "image/webp",
    });
    expect(with_google.google_defaults).toEqual({
      aspect_ratio: "2:3",
      image_size: "2K",
      output_mime_type: "image/webp",
    });
  });

  it("tests SD WebUI over HTTP and dynamically lists SD WebUI, OpenAI, Google, and NovelAI models", async () => {
    const database = await open_database();
    const repositories = create_business_repositories(database);
    const fetch_mock = vi.fn((input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith("/sdapi/v1/sd-models")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ title: "checkpoint_a.safetensors", model_name: "a" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url.endsWith("/sdapi/v1/samplers")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ name: "Euler a" }, { name: "DPM++ 2M" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url.endsWith("/sdapi/v1/schedulers")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ name: "karras", label: "Karras" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url.endsWith("/sdapi/v1/sd-vae")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ model_name: "vae_xl.safetensors" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url.endsWith("/sdapi/v1/loras")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ name: "anime_lineart" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url === "https://api.openai.com/v1/models") {
        return Promise.resolve(
          new Response(JSON.stringify({ data: [{ id: "gpt-image-2" }, { id: "gpt-4o-mini" }] }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }),
        );
      }
      if (url === "https://generativelanguage.googleapis.com/v1beta/models") {
        return Promise.resolve(
          new Response(
            JSON.stringify({
              models: [{ name: "models/imagen-4.0-ultra-generate-001" }],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          ),
        );
      }
      return Promise.resolve(new Response("not found", { status: 404 }));
    });

    const profiles = create_profiles_capability({
      repository: repositories.provider_profiles,
      namespace: () => "primary",
      load_adapters: () => build_provider_adapters(database, () => "primary"),
      secrets: {
        supports: () => true,
        write_secret: vi.fn(() => Promise.resolve()),
        delete_secret: vi.fn(() => Promise.resolve()),
        probe_secret: vi.fn(() => Promise.resolve(true)),
      },
      credential_present: () => Promise.resolve(true),
      load_workflow: () => Promise.resolve(null),
      secret_resolver: {
        resolve_secret: () => Promise.resolve("test-cloud-token"),
      },
      fetch: fetch_mock as unknown as typeof fetch,
      now: () => NOW,
    });

    await profiles.save({
      id: PROFILE_ID,
      provider_id: "sd_webui",
      display_name: "Local SD",
      base_url: "http://127.0.0.1:7860",
      model_id: "checkpoint_a.safetensors",
      workflow_id: null,
      updated_at: NOW,
    });

    const connection = await profiles.test_connection(PROFILE_ID);
    expect(connection.status).toBe("success");

    const sd_models = await profiles.list_provider_models(PROFILE_ID);
    expect(sd_models.models.map((item) => item.id)).toEqual(["checkpoint_a.safetensors"]);
    expect(sd_models.samplers).toEqual(["Euler a", "DPM++ 2M"]);
    expect(sd_models.schedulers).toEqual(["karras"]);
    expect(sd_models.vaes).toEqual(["vae_xl.safetensors"]);
    expect(sd_models.loras).toEqual(["anime_lineart"]);

    const openai_id = "22222222-2222-4222-8222-222222222222";
    await profiles.save({
      id: openai_id,
      provider_id: "openai_image",
      display_name: "OpenAI",
      model_id: "gpt-image-1",
      workflow_id: null,
      base_url: null,
      updated_at: NOW,
    });
    await profiles.set_credential(openai_id, "sk-test");
    const openai_models = await profiles.list_provider_models(openai_id);
    expect(openai_models.models.map((item) => item.id)).toContain("gpt-image-2");
    expect(openai_models.models.map((item) => item.id)).not.toContain("gpt-4o-mini");

    const google_id = "33333333-3333-4333-8333-333333333333";
    await profiles.save({
      id: google_id,
      provider_id: "google_image",
      display_name: "Google",
      model_id: "gemini-2.5-flash-image",
      workflow_id: null,
      base_url: null,
      updated_at: NOW,
    });
    await profiles.set_credential(google_id, "AIza-test");
    const google_models = await profiles.list_provider_models(google_id);
    expect(google_models.models.map((item) => item.id)).toContain("imagen-4.0-ultra-generate-001");

    const novelai_id = "44444444-4444-4444-8444-444444444444";
    await profiles.save({
      id: novelai_id,
      provider_id: "novelai",
      display_name: "NovelAI",
      model_id: "nai-diffusion-4-5-full",
      workflow_id: null,
      base_url: null,
      updated_at: NOW,
    });
    await expect(profiles.load_novelai_account(novelai_id)).rejects.toMatchObject({
      code: "novelai_token_missing",
    });
    await profiles.set_credential(novelai_id, "pst-test");
    fetch_mock.mockClear();
    await expect(profiles.load_novelai_account(novelai_id)).rejects.toBeInstanceOf(Error);
    expect(fetch_mock).toHaveBeenCalled();
    const novelai_models = await profiles.list_provider_models(novelai_id);
    expect(novelai_models.models.length).toBeGreaterThan(0);
    expect(novelai_models.models[0]?.id).toBeTruthy();
    expect(novelai_models.models[0]?.label).toBeTruthy();
  });
});
