import { z } from "zod";

import { malformed_response } from "../image_bytes.js";
import { ProviderAdapterError, provider_error_from_status } from "../provider_error.js";
import type { ProviderTransport, ProviderTransportResponse } from "../provider_transport.js";

const MAX_SD_WEBUI_LIST_BYTES = 16 * 1024 * 1024;

export interface SdWebuiServerResources {
  readonly models: readonly string[];
  readonly samplers: readonly string[];
  readonly schedulers: readonly string[];
  readonly vaes: readonly string[];
  readonly loras: readonly string[];
}

const SdModelEntrySchema = z.object({
  title: z.string().trim().min(1).optional(),
  model_name: z.string().trim().min(1).optional(),
});

const NamedEntrySchema = z.object({
  name: z.string().trim().min(1).optional(),
  label: z.string().trim().min(1).optional(),
  alias: z.string().trim().min(1).optional(),
  model_name: z.string().trim().min(1).optional(),
});

function require_ok(response: ProviderTransportResponse): void {
  if (response.status < 200 || response.status >= 300) {
    throw new ProviderAdapterError(
      provider_error_from_status(response.status, { recoverable: false }),
    );
  }
}

function parse_json_body(response: ProviderTransportResponse): unknown {
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(response.body)) as unknown;
  } catch {
    throw malformed_response();
  }
}

async function fetch_sd_json(
  transport: ProviderTransport,
  route: `/${string}`,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await transport.execute({
    route,
    method: "GET",
    accept: "application/json",
    max_response_bytes: MAX_SD_WEBUI_LIST_BYTES,
    signal,
  });
  require_ok(response);
  return parse_json_body(response);
}

async function fetch_optional_sd_json(
  transport: ProviderTransport,
  route: `/${string}`,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await transport.execute({
    route,
    method: "GET",
    accept: "application/json",
    max_response_bytes: MAX_SD_WEBUI_LIST_BYTES,
    signal,
  });
  if (response.status === 404 || response.status === 405 || response.status === 501) {
    return null;
  }
  require_ok(response);
  return parse_json_body(response);
}

function unique_strings(values: readonly (string | undefined)[]): readonly string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    if (value !== undefined && value.length > 0 && !seen.has(value)) {
      seen.add(value);
      out.push(value);
    }
  }
  return out;
}

function extract_sd_models(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) {
    throw malformed_response();
  }
  const names: (string | undefined)[] = [];
  for (const item of raw) {
    const parsed = SdModelEntrySchema.safeParse(item);
    if (parsed.success) {
      names.push(parsed.data.title ?? parsed.data.model_name);
    }
  }
  return unique_strings(names);
}

function extract_named_list(
  raw: unknown,
  pick: (entry: z.infer<typeof NamedEntrySchema>) => string | undefined,
): readonly string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const names: (string | undefined)[] = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim().length > 0) {
      names.push(item.trim());
      continue;
    }
    const parsed = NamedEntrySchema.safeParse(item);
    if (parsed.success) {
      names.push(pick(parsed.data));
    }
  }
  return unique_strings(names);
}

/** Verifies an SD WebUI server is reachable and responds with a valid model list. */
export async function test_sd_webui_connection(
  transport: ProviderTransport,
  signal: AbortSignal,
): Promise<readonly string[]> {
  const raw = await fetch_sd_json(transport, "/sdapi/v1/sd-models", signal);
  return extract_sd_models(raw);
}

/** Fetches models, samplers, schedulers, VAEs, and LoRAs from a running SD WebUI server. */
export async function fetch_sd_webui_resources(
  transport: ProviderTransport,
  signal: AbortSignal,
): Promise<SdWebuiServerResources> {
  const [models_raw, samplers_raw, schedulers_raw, vaes_raw, loras_raw] = await Promise.all([
    fetch_sd_json(transport, "/sdapi/v1/sd-models", signal),
    fetch_optional_sd_json(transport, "/sdapi/v1/samplers", signal),
    fetch_optional_sd_json(transport, "/sdapi/v1/schedulers", signal),
    fetch_optional_sd_json(transport, "/sdapi/v1/sd-vae", signal),
    fetch_optional_sd_json(transport, "/sdapi/v1/loras", signal),
  ]);

  return {
    models: extract_sd_models(models_raw),
    samplers: extract_named_list(samplers_raw, (entry) => entry.name),
    schedulers: extract_named_list(schedulers_raw, (entry) => entry.name ?? entry.label),
    vaes: extract_named_list(vaes_raw, (entry) => entry.model_name ?? entry.name),
    loras: extract_named_list(loras_raw, (entry) => entry.name ?? entry.alias),
  };
}
