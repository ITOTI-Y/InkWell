import { z } from "zod";

import { malformed_response } from "../image_bytes.js";
import { ProviderAdapterError, provider_error_from_status } from "../provider_error.js";
import type { ProviderTransport } from "../provider_transport.js";

const MAX_OPENAI_MODELS_BYTES = 4 * 1024 * 1024;

const OpenAiModelsResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().trim().min(1),
    }),
  ),
});

const IMAGE_MODEL_PATTERN = /(?:gpt-image|chatgpt-image|dall-e|image)/iu;

export interface OpenAiModelList {
  /** Image-focused model IDs when the server lists any; otherwise all returned IDs. */
  readonly models: readonly string[];
  readonly all_models: readonly string[];
}

export async function fetch_openai_image_models(
  transport: ProviderTransport,
  signal: AbortSignal,
): Promise<OpenAiModelList> {
  const response = await transport.execute({
    route: "/v1/models",
    method: "GET",
    accept: "application/json",
    max_response_bytes: MAX_OPENAI_MODELS_BYTES,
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
  const result = OpenAiModelsResponseSchema.safeParse(parsed_json);
  if (!result.success) {
    throw malformed_response();
  }
  const all_models = [...new Set(result.data.data.map((item) => item.id))].sort();
  const image_models = all_models.filter((id) => IMAGE_MODEL_PATTERN.test(id));
  return {
    models: image_models.length > 0 ? image_models : all_models,
    all_models,
  };
}
