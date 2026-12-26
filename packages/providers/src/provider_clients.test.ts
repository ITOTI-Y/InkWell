import { describe, expect, it } from "vitest";

import { fetch_google_image_models } from "./google_image/google_image_client.js";
import { fetch_openai_image_models } from "./openai_image/openai_image_client.js";
import { ProviderAdapterError } from "./provider_error.js";
import type {
  ProviderTransport,
  ProviderTransportOperation,
  ProviderTransportResponse,
} from "./provider_transport.js";
import { fetch_sd_webui_resources, test_sd_webui_connection } from "./sd_webui/sd_webui_client.js";

function json_response(body: unknown, status = 200): ProviderTransportResponse {
  return {
    status,
    headers: { "content-type": "application/json" },
    body: new TextEncoder().encode(JSON.stringify(body)),
  };
}

function route_transport(
  handlers: Readonly<Record<string, ProviderTransportResponse>>,
): ProviderTransport & { readonly routes: string[] } {
  const routes: string[] = [];
  return {
    routes,
    execute(operation: ProviderTransportOperation) {
      routes.push(operation.route);
      const response = handlers[operation.route];
      if (response === undefined) {
        return Promise.resolve(json_response({ error: "not found" }, 404));
      }
      return Promise.resolve(response);
    },
  };
}

describe("SD WebUI resource client", () => {
  it("tests connection and fetches models, samplers, schedulers, VAEs, and LoRAs", async () => {
    const transport = route_transport({
      "/sdapi/v1/sd-models": json_response([
        { title: "animagineXL.safetensors [abc]", model_name: "animagineXL" },
        { model_name: "ponyDiffusion" },
      ]),
      "/sdapi/v1/samplers": json_response([{ name: "Euler a" }, { name: "DPM++ 2M" }]),
      "/sdapi/v1/schedulers": json_response([{ name: "Automatic" }, { label: "Karras" }]),
      "/sdapi/v1/sd-vae": json_response([{ model_name: "sdxl_vae.safetensors" }]),
      "/sdapi/v1/loras": json_response([{ name: "detail_tweaker", alias: "detail" }]),
    });

    const signal = new AbortController().signal;
    await expect(test_sd_webui_connection(transport, signal)).resolves.toEqual([
      "animagineXL.safetensors [abc]",
      "ponyDiffusion",
    ]);

    const resources = await fetch_sd_webui_resources(transport, signal);
    expect(resources).toEqual({
      models: ["animagineXL.safetensors [abc]", "ponyDiffusion"],
      samplers: ["Euler a", "DPM++ 2M"],
      schedulers: ["Automatic", "Karras"],
      vaes: ["sdxl_vae.safetensors"],
      loras: ["detail_tweaker"],
    });
  });

  it("tolerates missing optional endpoints such as /sdapi/v1/schedulers", async () => {
    const transport = route_transport({
      "/sdapi/v1/sd-models": json_response([{ title: "model-a" }]),
      "/sdapi/v1/samplers": json_response([{ name: "Euler" }]),
    });

    const resources = await fetch_sd_webui_resources(transport, new AbortController().signal);
    expect(resources.models).toEqual(["model-a"]);
    expect(resources.samplers).toEqual(["Euler"]);
    expect(resources.schedulers).toEqual([]);
    expect(resources.vaes).toEqual([]);
    expect(resources.loras).toEqual([]);
  });

  it("throws ProviderAdapterError when SD WebUI returns an HTTP error", async () => {
    const transport = route_transport({
      "/sdapi/v1/sd-models": json_response({ detail: "unauthorized" }, 401),
    });

    await expect(
      test_sd_webui_connection(transport, new AbortController().signal),
    ).rejects.toBeInstanceOf(ProviderAdapterError);
  });
});

describe("OpenAI & Google dynamic model clients", () => {
  it("lists OpenAI image models from /v1/models and retains all_models", async () => {
    const transport = route_transport({
      "/v1/models": json_response({
        data: [
          { id: "gpt-4o" },
          { id: "gpt-image-1" },
          { id: "gpt-image-1.5" },
          { id: "chatgpt-image-latest" },
        ],
      }),
    });

    const list = await fetch_openai_image_models(transport, new AbortController().signal);
    expect(list.models).toEqual(["chatgpt-image-latest", "gpt-image-1", "gpt-image-1.5"]);
    expect(list.all_models).toContain("gpt-4o");
  });

  it("falls back to all OpenAI models when a compatible endpoint exposes custom IDs", async () => {
    const transport = route_transport({
      "/v1/models": json_response({
        data: [{ id: "flux-dev" }, { id: "my-custom-canvas" }],
      }),
    });

    const list = await fetch_openai_image_models(transport, new AbortController().signal);
    expect(list.models).toEqual(["flux-dev", "my-custom-canvas"]);
  });

  it("lists Google image models from /v1beta/models and strips models/ prefix", async () => {
    const transport = route_transport({
      "/v1beta/models": json_response({
        models: [
          { name: "models/gemini-2.5-pro" },
          { name: "models/gemini-2.5-flash-image" },
          { name: "models/imagen-4.0-generate-001" },
        ],
      }),
    });

    const list = await fetch_google_image_models(transport, new AbortController().signal);
    expect(list.models).toEqual(["gemini-2.5-flash-image", "imagen-4.0-generate-001"]);
    expect(list.all_models).toContain("gemini-2.5-pro");
  });
});
