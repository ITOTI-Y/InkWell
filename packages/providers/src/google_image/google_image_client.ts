import { z } from "zod";

import { malformed_response } from "../image_bytes.js";
import { ProviderAdapterError, provider_error_from_status } from "../provider_error.js";
import type { ProviderTransport } from "../provider_transport.js";

const MAX_GOOGLE_MODELS_BYTES = 4 * 1024 * 1024;

const GoogleModelsResponseSchema = z.object({
  models: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        supportedGenerationMethods: z.array(z.string()).optional(),
      }),
    )
    .default([]),
});

const GOOGLE_IMAGE_MODEL_PATTERN = /(?:image|imagen)/iu;

export interface GoogleModelList {
  /** Image-capable model IDs when the server lists any; otherwise all returned IDs. */
  readonly models: readonly string[];
  readonly all_models: readonly string[];
}

function strip_models_prefix(name: string): string {
  return name.startsWith("models/") ? name.slice("models/".length) : name;
}

export async function fetch_google_image_models(
  transport: ProviderTransport,
  signal: AbortSignal,
): Promise<GoogleModelList> {
  const response = await transport.execute({
    route: "/v1beta/models",
    method: "GET",
    accept: "application/json",
    max_response_bytes: MAX_GOOGLE_MODELS_BYTES,
    signal,
  });
  if (response.status < 200 || response.status >= 300) {
    throw new ProviderAdapterError(
      provider_error_from_status(response.status, { recoverable: false }),
    );
  }
  let parsed_json: unknown;
  try {
    parsed_json = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(response.body));
  } catch {
    throw malformed_response();
  }
  const result = GoogleModelsResponseSchema.safeParse(parsed_json);
  if (!result.success) {
    throw malformed_response();
  }
  const all_models = [
    ...new Set(result.data.models.map((item) => strip_models_prefix(item.name))),
  ].sort();
  const image_models = all_models.filter((id) => GOOGLE_IMAGE_MODEL_PATTERN.test(id));
  return {
    models: image_models.length > 0 ? image_models : all_models,
    all_models,
  };
}
