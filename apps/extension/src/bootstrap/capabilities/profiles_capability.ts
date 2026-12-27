import {
  derive_provider_credential_reference,
  direct_image_catalog_entry,
  GOOGLE_IMAGE_KNOWN_MODEL_IDS,
  GoogleImageDefaultsSchema,
  list_novelai_models,
  NovelAiGenerationDefaultsSchema,
  OPENAI_IMAGE_KNOWN_MODEL_IDS,
  OpenAiImageDefaultsSchema,
  PromptTagSelectionSchema,
  ProviderIdSchema,
  SdWebUiDefaultsSchema,
  type GoogleImageDefaults,
  type ImageGenerationRequest,
  type NovelAiGenerationDefaults,
  type OpenAiImageDefaults,
  type PromptTagSelection,
  type ProviderId,
  type ResolvedNovelAiModel,
  type SdWebUiDefaults,
  type Uuid,
} from "@tavern-canvas/contracts";
import { ProviderAdapterError, type ProviderAdapter } from "@tavern-canvas/providers";
import type { ProviderProfile, ProviderProfileRepository } from "@tavern-canvas/storage";

import type { SecretDestinationPort } from "../../host/secret_destination.js";
import type { SecretResolverPort } from "../../host/sillytavern_secret_resolver.js";
import {
  inspect_comfyui_server,
  type ComfyUiGet,
} from "../../modules/comfyui/server_inspection.js";
import {
  list_server_workflows,
  read_server_workflow,
} from "../../modules/comfyui/server_workflows.js";
import {
  ComfyUiDefaultsSchema,
  read_mapped_workflow,
  type ComfyUiDefaults,
} from "../../modules/comfyui/workflow_mapping.js";
import type { ProviderFetch } from "../../transport/browser_fetch.js";
import { DirectCloudTransport } from "../../transport/direct_cloud_transport.js";
import { normalize_http_origin } from "../../transport/http_origin.js";
import { LocalDirectTransport } from "../../transport/local_direct_transport.js";
import type {
  GoogleImageGenerationDefaults,
  OpenAiImageGenerationDefaults,
  ProfileConnectionTestResult,
  ProfilesCapability,
  ProfilesDomainEvent,
  ProviderModelCatalog,
  ProviderModelOption,
  ProviderProfileDraft,
  ProviderProfileSummary,
  SdWebUiGenerationDefaults,
} from "../../ui/contracts/ui_capabilities.js";
import { capability_unavailable_error } from "../capability_resolution.js";
import {
  as_record,
  DomainEventEmitter,
  read_array,
  read_optional_string,
  read_payload,
  read_string,
  to_json_value,
} from "./_records.js";
import { CodedError } from "../../modules/failure.js";

/** A key name only, never credential material: plaintext never reaches IndexedDB (`assert_safe_provider_payload`). */
export const VAULT_KEY_FIELD = "vault_key";

/** Generation defaults a NovelAI profile starts every request from; see `NovelAiGenerationDefaultsSchema`. */
export const NOVELAI_DEFAULTS_FIELD = "novelai_defaults";
const PROMPT_TAGS_FIELD = "prompt_tags";
const COMFYUI_DEFAULTS_FIELD = "comfyui_defaults";
const SD_WEBUI_DEFAULTS_FIELD = "sd_webui_defaults";
const OPENAI_DEFAULTS_FIELD = "openai_defaults";
const GOOGLE_DEFAULTS_FIELD = "google_defaults";

/** Adapter-owned fields live in their own sub-object because adapter schemas are strict and would reject presentation fields. */
const ADAPTER_PROFILE_FIELD = "provider_profile";

export interface ProfilesCapabilityDeps {
  readonly repository: ProviderProfileRepository;
  readonly namespace: () => string;
  readonly load_adapters: () => Promise<
    Partial<Record<ProviderId, ProviderAdapter<ImageGenerationRequest>>>
  >;
  readonly secrets: SecretDestinationPort | null;
  /** Optional secret resolver for real cloud connection checks & dynamic model listing. */
  readonly secret_resolver?: SecretResolverPort | null;
  /**
   * Whether the selected backend still holds a reference; `null` when it cannot tell without
   * revealing secrets (SillyTavern's vault), so the stored reference is trusted.
   */
  readonly credential_present: (reference: string) => Promise<boolean | null>;
  /** The payload of a stored ComfyUI workflow asset; `null` when it does not exist. */
  readonly load_workflow: (workflow_id: Uuid) => Promise<Readonly<Record<string, unknown>> | null>;
  /** Optional NovelAI model refresh hook backed by `NovelAiCapability.refresh_models`. */
  readonly refresh_novelai_models?: () => Promise<readonly ResolvedNovelAiModel[]>;
  readonly list_novelai_models?: () => Promise<readonly ResolvedNovelAiModel[]>;
  readonly fetch?: ProviderFetch;
  readonly now: () => string;
  readonly new_id?: () => Uuid;
}

const INSPECTION_TIMEOUT_MS = 15_000;
const MAX_INSPECTION_RESPONSE_BYTES = 5_000_000;

function comfyui_get(base_url: string, fetch_: ProviderFetch | undefined): ComfyUiGet {
  const transport = new LocalDirectTransport({
    base_url,
    ...(fetch_ === undefined ? {} : { fetch: fetch_ }),
  });
  return async (route) => {
    const response = await transport.execute({
      route,
      method: "GET",
      accept: "application/json",
      max_response_bytes: MAX_INSPECTION_RESPONSE_BYTES,
      signal: AbortSignal.timeout(INSPECTION_TIMEOUT_MS),
    });
    if (response.status !== 200) {
      throw new CodedError(
        "provider_unavailable",
        `ComfyUI answered ${route} with status ${response.status.toString()}`,
      );
    }
    return JSON.parse(new TextDecoder().decode(response.body)) as unknown;
  };
}

const DEFAULT_MAX_BYTES = 20_000_000;

/** Read by the transport selector, which sends these profiles over `LocalDirectTransport`. */
const BASE_URL_FIELD = "base_url";

function is_local_provider(provider_id: ProviderId): boolean {
  return provider_id === "sd_webui" || provider_id === "comfyui";
}

function first_string(values: readonly unknown[]): string | null {
  const value = values[0];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function normalize_sd_webui_defaults(defaults: SdWebUiGenerationDefaults): SdWebUiDefaults {
  const cleaned = {
    width: defaults.width,
    height: defaults.height,
    steps: defaults.steps,
    cfg_scale: defaults.cfg_scale,
    sampler: defaults.sampler,
    scheduler: defaults.scheduler,
    denoise_strength: defaults.denoise_strength,
    ...(typeof defaults.vae_id === "string" && defaults.vae_id.trim().length > 0
      ? { vae_id: defaults.vae_id.trim() }
      : {}),
    ...(defaults.hires_fix !== undefined ? { hires_fix: defaults.hires_fix } : {}),
    ...(defaults.adetailer !== undefined ? { adetailer: defaults.adetailer } : {}),
    ...(defaults.lora_tokens !== undefined ? { lora_tokens: defaults.lora_tokens } : {}),
  };
  return SdWebUiDefaultsSchema.parse(cleaned);
}

function normalize_openai_defaults(defaults: OpenAiImageGenerationDefaults): OpenAiImageDefaults {
  const cleaned = {
    size: defaults.size,
    quality: defaults.quality,
    background: defaults.background,
    output_format: defaults.output_format,
    ...(defaults.output_format !== "png" && defaults.compression !== undefined
      ? { compression: defaults.compression }
      : {}),
  };
  return OpenAiImageDefaultsSchema.parse(cleaned);
}

function normalize_google_defaults(defaults: GoogleImageGenerationDefaults): GoogleImageDefaults {
  return GoogleImageDefaultsSchema.parse({
    aspect_ratio: defaults.aspect_ratio,
    image_size: defaults.image_size,
    output_mime_type: defaults.output_mime_type,
  });
}

function with_sd_vae_allowlist(
  adapter_profile: Readonly<Record<string, unknown>>,
  vae_id: string | undefined,
): Readonly<Record<string, unknown>> {
  const existing = read_array(adapter_profile, "vae_allowlist").filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );
  if (vae_id === undefined || existing.includes(vae_id)) {
    return adapter_profile;
  }
  return {
    ...adapter_profile,
    vae_allowlist: [...existing, vae_id],
  };
}

function build_adapter_profile(
  draft: ProviderProfileDraft,
  existing: ProviderProfile | null,
): Readonly<Record<string, unknown>> {
  const inherited =
    existing?.provider_id === draft.provider_id
      ? as_record(read_payload(existing)[ADAPTER_PROFILE_FIELD])
      : {};
  const common = {
    output_mime_type_allowlist: ["image/png"],
    max_response_bytes: DEFAULT_MAX_BYTES,
    max_input_asset_bytes: DEFAULT_MAX_BYTES,
    ...inherited,
    model_allowlist: [draft.model_id.trim()],
  };
  switch (draft.provider_id) {
    case "sd_webui": {
      const base = {
        vae_allowlist: [],
        adetailer_model_allowlist: [],
        controlnet_model_allowlist: [],
        ...common,
      };
      const vae_id =
        typeof draft.sd_webui_defaults?.vae_id === "string" &&
        draft.sd_webui_defaults.vae_id.trim().length > 0
          ? draft.sd_webui_defaults.vae_id.trim()
          : undefined;
      return with_sd_vae_allowlist(base, vae_id);
    }
    case "novelai":
      return { max_archive_entries: 8, ...common };
    case "comfyui":
      return {
        ...common,
        workflow_allowlist: draft.workflow_id === null ? [] : [draft.workflow_id],
      };
    case "openai_image":
      return { remote_asset_origin_allowlist: [], ...common };
    case "google_image":
      return common;
  }
}

export function adapter_profile_of(record: ProviderProfile): Readonly<Record<string, unknown>> {
  return {
    ...as_record(read_payload(record)[ADAPTER_PROFILE_FIELD]),
    profile_id: record.id,
    provider_id: record.provider_id,
  };
}

function to_summary(record: ProviderProfile): ProviderProfileSummary {
  const payload = read_payload(record);
  const adapter_profile = as_record(payload[ADAPTER_PROFILE_FIELD]);
  return {
    id: record.id,
    provider_id: ProviderIdSchema.parse(record.provider_id),
    display_name: read_string(payload, "display_name", record.id),
    model_id: first_string(read_array(adapter_profile, "model_allowlist")),
    workflow_id: first_string(read_array(adapter_profile, "workflow_allowlist")),
    base_url: typeof payload[BASE_URL_FIELD] === "string" ? payload[BASE_URL_FIELD] : null,
    credential_reference:
      typeof payload[VAULT_KEY_FIELD] === "string" ? payload[VAULT_KEY_FIELD] : null,
    updated_at: record.updated_at,
    novelai_defaults: read_novelai_defaults(record),
    prompt_tags: read_prompt_tags(record),
    comfyui_defaults: record.provider_id === "comfyui" ? read_comfyui_defaults(record) : null,
    sd_webui_defaults: record.provider_id === "sd_webui" ? read_sd_webui_defaults(record) : null,
    openai_defaults: record.provider_id === "openai_image" ? read_openai_defaults(record) : null,
    google_defaults: record.provider_id === "google_image" ? read_google_defaults(record) : null,
  };
}

export function read_comfyui_defaults(record: ProviderProfile): ComfyUiDefaults {
  const parsed = ComfyUiDefaultsSchema.safeParse(read_payload(record)[COMFYUI_DEFAULTS_FIELD]);
  return parsed.success ? parsed.data : {};
}

export function read_sd_webui_defaults(record: ProviderProfile): SdWebUiDefaults | null {
  const raw = read_payload(record)[SD_WEBUI_DEFAULTS_FIELD];
  if (raw === undefined || raw === null) {
    return null;
  }
  const parsed = SdWebUiDefaultsSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function read_openai_defaults(record: ProviderProfile): OpenAiImageDefaults | null {
  const raw = read_payload(record)[OPENAI_DEFAULTS_FIELD];
  if (raw === undefined || raw === null) {
    return null;
  }
  const parsed = OpenAiImageDefaultsSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

export function read_google_defaults(record: ProviderProfile): GoogleImageDefaults | null {
  const raw = read_payload(record)[GOOGLE_DEFAULTS_FIELD];
  if (raw === undefined || raw === null) {
    return null;
  }
  const parsed = GoogleImageDefaultsSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

/** The workflow a ComfyUI profile renders. */
export function read_workflow_id(record: ProviderProfile): string | null {
  return first_string(
    read_array(as_record(read_payload(record)[ADAPTER_PROFILE_FIELD]), "workflow_allowlist"),
  );
}

export function read_prompt_tags(record: ProviderProfile): PromptTagSelection | null {
  const parsed = PromptTagSelectionSchema.safeParse(read_payload(record)[PROMPT_TAGS_FIELD]);
  return parsed.success ? parsed.data : null;
}

export function read_novelai_defaults(record: ProviderProfile): NovelAiGenerationDefaults | null {
  const parsed = NovelAiGenerationDefaultsSchema.safeParse(
    read_payload(record)[NOVELAI_DEFAULTS_FIELD],
  );
  return parsed.success ? parsed.data : null;
}

function options_from_ids(ids: readonly string[]): readonly ProviderModelOption[] {
  return ids.map((id) => ({ id, label: id }));
}

function merge_unique_ids(
  primary: readonly string[],
  secondary: readonly string[],
): readonly string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of [...primary, ...secondary]) {
    if (id.trim().length > 0 && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return out;
}

export function create_profiles_capability(deps: ProfilesCapabilityDeps): ProfilesCapability {
  const events = new DomainEventEmitter<ProfilesDomainEvent>();
  const new_id = deps.new_id ?? (() => crypto.randomUUID());

  async function read(profile_id: Uuid): Promise<ProviderProfile> {
    const record = await deps.repository.get(deps.namespace(), profile_id);
    if (record === null) {
      throw capability_unavailable_error(`Provider profile ${profile_id} no longer exists`);
    }
    return record;
  }

  function direct_cloud_transport(
    provider_id: ProviderId,
    vault_key: string | null,
  ): DirectCloudTransport | null {
    const catalog_entry = direct_image_catalog_entry(provider_id);
    if (
      catalog_entry === null ||
      vault_key === null ||
      deps.secret_resolver === undefined ||
      deps.secret_resolver === null
    ) {
      return null;
    }
    return new DirectCloudTransport({
      catalog_entry,
      credential_reference: vault_key,
      secrets: deps.secret_resolver,
      ...(deps.fetch === undefined ? {} : { fetch: deps.fetch }),
    });
  }

  return {
    async load() {
      const records = await deps.repository.list(deps.namespace());
      return Promise.all(
        records.map(async (record) => {
          const summary = to_summary(record);
          if (summary.credential_reference === null) {
            return summary;
          }
          // Switching credential storage leaves references whose keys live in the old backend.
          const present = await deps
            .credential_present(summary.credential_reference)
            .catch(() => false);
          return present === false ? { ...summary, credential_reference: null } : summary;
        }),
      );
    },
    subscribe: (handler) => events.subscribe(handler),
    async save(draft) {
      const namespace = deps.namespace();
      const existing = await deps.repository.get(namespace, draft.id);
      const now = deps.now();
      const payload: Record<string, unknown> = {
        ...read_payload(existing ?? ({ payload: {} } as ProviderProfile)),
        display_name: draft.display_name,
        [ADAPTER_PROFILE_FIELD]: to_json_value(build_adapter_profile(draft, existing)),
      };
      if (existing !== null && existing.provider_id !== draft.provider_id) {
        Reflect.deleteProperty(payload, VAULT_KEY_FIELD);
        Reflect.deleteProperty(payload, NOVELAI_DEFAULTS_FIELD);
        Reflect.deleteProperty(payload, COMFYUI_DEFAULTS_FIELD);
        Reflect.deleteProperty(payload, SD_WEBUI_DEFAULTS_FIELD);
        Reflect.deleteProperty(payload, OPENAI_DEFAULTS_FIELD);
        Reflect.deleteProperty(payload, GOOGLE_DEFAULTS_FIELD);
      }
      if (draft.provider_id === "comfyui") {
        payload[COMFYUI_DEFAULTS_FIELD] = ComfyUiDefaultsSchema.parse(draft.comfyui_defaults ?? {});
      } else {
        Reflect.deleteProperty(payload, COMFYUI_DEFAULTS_FIELD);
      }
      if (draft.provider_id === "sd_webui" && draft.sd_webui_defaults !== undefined) {
        payload[SD_WEBUI_DEFAULTS_FIELD] = normalize_sd_webui_defaults(draft.sd_webui_defaults);
      } else if (draft.provider_id !== "sd_webui") {
        Reflect.deleteProperty(payload, SD_WEBUI_DEFAULTS_FIELD);
      }
      if (draft.provider_id === "openai_image" && draft.openai_defaults !== undefined) {
        payload[OPENAI_DEFAULTS_FIELD] = normalize_openai_defaults(draft.openai_defaults);
      } else if (draft.provider_id !== "openai_image") {
        Reflect.deleteProperty(payload, OPENAI_DEFAULTS_FIELD);
      }
      if (draft.provider_id === "google_image" && draft.google_defaults !== undefined) {
        payload[GOOGLE_DEFAULTS_FIELD] = normalize_google_defaults(draft.google_defaults);
      } else if (draft.provider_id !== "google_image") {
        Reflect.deleteProperty(payload, GOOGLE_DEFAULTS_FIELD);
      }
      if (is_local_provider(draft.provider_id) && draft.base_url !== null) {
        payload[BASE_URL_FIELD] = normalize_http_origin(draft.base_url);
      } else {
        Reflect.deleteProperty(payload, BASE_URL_FIELD);
      }
      const record: ProviderProfile = {
        schema_version: 1,
        id: draft.id,
        namespace,
        record_key: `${namespace}:${draft.id}`,
        created_at: existing?.created_at ?? now,
        updated_at: now,
        provider_id: draft.provider_id,
        payload: to_json_value(payload),
      };
      const adapter = (await deps.load_adapters())[draft.provider_id];
      if (adapter === undefined) {
        throw capability_unavailable_error(`Provider ${draft.provider_id} is unavailable`);
      }
      adapter.validate_profile(adapter_profile_of(record));
      await deps.repository.put(namespace, record);
      const summary = to_summary(record);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async duplicate(profile_id, display_name) {
      const source = await read(profile_id);
      const namespace = deps.namespace();
      const id = new_id();
      const now = deps.now();
      const source_payload = { ...read_payload(source) };
      // Credentials are bound per profile id; the clone starts without referencing the source's secret.
      Reflect.deleteProperty(source_payload, VAULT_KEY_FIELD);
      const record: ProviderProfile = {
        schema_version: 1,
        id,
        namespace,
        record_key: `${namespace}:${id}`,
        created_at: now,
        updated_at: now,
        provider_id: source.provider_id,
        payload: to_json_value({
          ...source_payload,
          display_name: display_name.trim(),
        }),
      };
      await deps.repository.put(namespace, record);
      const summary = to_summary(record);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async remove(profile_id) {
      await deps.repository.delete(deps.namespace(), profile_id);
      events.emit({ type: "profile_removed", profile_id });
    },
    async set_credential(profile_id, plaintext_value) {
      if (plaintext_value.trim().length === 0) {
        throw new TypeError("A provider credential must not be blank");
      }
      if (deps.secrets === null) {
        throw capability_unavailable_error(
          "The selected credential storage backend is unavailable",
        );
      }
      const record = await read(profile_id);
      const reference = derive_provider_credential_reference(record.namespace, profile_id);
      await deps.secrets.write_secret(reference, plaintext_value);
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value({ ...read_payload(record), [VAULT_KEY_FIELD]: reference }),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async save_novelai_defaults(profile_id, defaults) {
      const record = await read(profile_id);
      if (record.provider_id !== "novelai") {
        throw new TypeError(`Provider profile ${profile_id} is not a NovelAI profile`);
      }
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value({
          ...read_payload(record),
          [NOVELAI_DEFAULTS_FIELD]: NovelAiGenerationDefaultsSchema.parse(defaults),
        }),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async save_sd_webui_defaults(profile_id, defaults) {
      const record = await read(profile_id);
      if (record.provider_id !== "sd_webui") {
        throw new TypeError(`Provider profile ${profile_id} is not an SD WebUI profile`);
      }
      const parsed = normalize_sd_webui_defaults(defaults);
      const payload = read_payload(record);
      const updated_adapter_profile = with_sd_vae_allowlist(
        as_record(payload[ADAPTER_PROFILE_FIELD]),
        parsed.vae_id,
      );
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value({
          ...payload,
          [ADAPTER_PROFILE_FIELD]: updated_adapter_profile,
          [SD_WEBUI_DEFAULTS_FIELD]: parsed,
        }),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async save_openai_defaults(profile_id, defaults) {
      const record = await read(profile_id);
      if (record.provider_id !== "openai_image") {
        throw new TypeError(`Provider profile ${profile_id} is not an OpenAI Image profile`);
      }
      const parsed = normalize_openai_defaults(defaults);
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value({
          ...read_payload(record),
          [OPENAI_DEFAULTS_FIELD]: parsed,
        }),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async save_google_defaults(profile_id, defaults) {
      const record = await read(profile_id);
      if (record.provider_id !== "google_image") {
        throw new TypeError(`Provider profile ${profile_id} is not a Google Image profile`);
      }
      const parsed = normalize_google_defaults(defaults);
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value({
          ...read_payload(record),
          [GOOGLE_DEFAULTS_FIELD]: parsed,
        }),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async save_prompt_tags(profile_id, selection) {
      const record = await read(profile_id);
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value({
          ...read_payload(record),
          [PROMPT_TAGS_FIELD]: PromptTagSelectionSchema.parse(selection),
        }),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async clear_credential(profile_id) {
      const record = await read(profile_id);
      const payload = { ...read_payload(record) };
      const reference = payload[VAULT_KEY_FIELD];
      Reflect.deleteProperty(payload, VAULT_KEY_FIELD);
      if (typeof reference === "string") {
        await deps.secrets?.delete_secret?.(reference);
      }
      const updated: ProviderProfile = {
        ...record,
        updated_at: deps.now(),
        payload: to_json_value(payload),
      };
      await deps.repository.put(record.namespace, updated);
      const summary = to_summary(updated);
      events.emit({ type: "profile_upserted", profile: summary });
      return summary;
    },
    async test_connection(profile_id): Promise<ProfileConnectionTestResult> {
      const started_at = Date.now();
      const record = await read(profile_id);
      const provider_id = ProviderIdSchema.parse(record.provider_id);
      const adapter = (await deps.load_adapters())[provider_id];
      if (adapter === undefined) {
        return {
          status: "failed",
          error: { code: "provider_unavailable", retryable: false },
        };
      }
      try {
        adapter.validate_profile(adapter_profile_of(record));
      } catch (error) {
        return {
          status: "failed",
          error:
            error instanceof ProviderAdapterError
              ? error.provider_error
              : { code: "invalid_request", retryable: false },
        };
      }

      const payload = read_payload(record);
      const vault_key =
        typeof payload[VAULT_KEY_FIELD] === "string" ? payload[VAULT_KEY_FIELD] : null;
      if (vault_key !== null && deps.secrets !== null) {
        const present = await deps.secrets.probe_secret(vault_key);
        if (!present) {
          return { status: "failed", error: { code: "auth_failed", retryable: false } };
        }
      }
      const base_url = typeof payload[BASE_URL_FIELD] === "string" ? payload[BASE_URL_FIELD] : null;
      const signal = AbortSignal.timeout(INSPECTION_TIMEOUT_MS);
      if (provider_id === "comfyui" && base_url !== null) {
        try {
          await comfyui_get(base_url, deps.fetch)("/system_stats");
        } catch {
          return { status: "failed", error: { code: "provider_unavailable", retryable: true } };
        }
      } else if (provider_id === "sd_webui" && base_url !== null) {
        try {
          const { test_sd_webui_connection } = await import("@tavern-canvas/providers/adapters");
          const transport = new LocalDirectTransport({
            base_url,
            ...(deps.fetch === undefined ? {} : { fetch: deps.fetch }),
          });
          await test_sd_webui_connection(transport, signal);
        } catch (error) {
          return {
            status: "failed",
            error:
              error instanceof ProviderAdapterError
                ? error.provider_error
                : { code: "provider_unavailable", retryable: true },
          };
        }
      } else if (
        (provider_id === "openai_image" ||
          provider_id === "google_image" ||
          provider_id === "novelai") &&
        vault_key !== null
      ) {
        const transport = direct_cloud_transport(provider_id, vault_key);
        if (transport !== null) {
          try {
            const clients = await import("@tavern-canvas/providers/adapters");
            if (provider_id === "novelai") {
              await clients.fetch_novelai_account(transport, signal);
            } else if (provider_id === "openai_image") {
              await clients.fetch_openai_image_models(transport, signal);
            } else {
              await clients.fetch_google_image_models(transport, signal);
            }
          } catch (error) {
            return {
              status: "failed",
              error:
                error instanceof ProviderAdapterError
                  ? error.provider_error
                  : { code: "provider_unavailable", retryable: true },
            };
          }
        }
      }
      return { status: "success", latency_ms: Date.now() - started_at };
    },
    async load_novelai_account(profile_id) {
      const vault_key = read_optional_string(read_payload(await read(profile_id)), VAULT_KEY_FIELD);
      if (vault_key === null) {
        throw new CodedError("novelai_token_missing", "The NovelAI profile has no stored token");
      }
      const transport = direct_cloud_transport("novelai", vault_key);
      if (transport === null) {
        throw new CodedError("keys_unreadable", "This host cannot reveal stored credentials");
      }
      const { fetch_novelai_account } = await import("@tavern-canvas/providers/adapters");
      return fetch_novelai_account(transport, AbortSignal.timeout(INSPECTION_TIMEOUT_MS));
    },
    async list_provider_models(profile_id): Promise<ProviderModelCatalog> {
      const record = await read(profile_id);
      const provider_id = ProviderIdSchema.parse(record.provider_id);
      const payload = read_payload(record);
      const base_url = typeof payload[BASE_URL_FIELD] === "string" ? payload[BASE_URL_FIELD] : null;
      const vault_key =
        typeof payload[VAULT_KEY_FIELD] === "string" ? payload[VAULT_KEY_FIELD] : null;
      const signal = AbortSignal.timeout(INSPECTION_TIMEOUT_MS);

      switch (provider_id) {
        case "sd_webui": {
          if (base_url === null) {
            throw capability_unavailable_error(
              "Set the SD WebUI server URL before refreshing server models",
            );
          }
          const { fetch_sd_webui_resources } = await import("@tavern-canvas/providers/adapters");
          const transport = new LocalDirectTransport({
            base_url,
            ...(deps.fetch === undefined ? {} : { fetch: deps.fetch }),
          });
          const resources = await fetch_sd_webui_resources(transport, signal);
          return {
            models: options_from_ids(resources.models),
            samplers: resources.samplers,
            schedulers: resources.schedulers,
            vaes: resources.vaes,
            loras: resources.loras,
          };
        }
        case "comfyui": {
          if (base_url === null) {
            throw capability_unavailable_error(
              "Set the ComfyUI server URL before refreshing server models",
            );
          }
          const workflow_id = read_workflow_id(record);
          const workflow_payload =
            workflow_id === null ? null : await deps.load_workflow(workflow_id);
          const inspection = await inspect_comfyui_server(
            comfyui_get(base_url, deps.fetch),
            workflow_payload === null ? null : read_mapped_workflow(workflow_payload),
          );
          return {
            models: options_from_ids(inspection.options.model),
            samplers: inspection.options.sampler_name,
            schedulers: inspection.options.scheduler,
            vaes: inspection.options.vae,
            loras: inspection.lora_names,
          };
        }
        case "novelai": {
          let resolved: readonly ResolvedNovelAiModel[];
          if (deps.refresh_novelai_models !== undefined) {
            try {
              resolved = await deps.refresh_novelai_models();
            } catch {
              resolved =
                deps.list_novelai_models !== undefined
                  ? await deps.list_novelai_models()
                  : list_novelai_models();
            }
          } else {
            resolved =
              deps.list_novelai_models !== undefined
                ? await deps.list_novelai_models()
                : list_novelai_models();
          }
          return {
            models: resolved.map((model) => ({
              id: model.profile.model_id,
              label: model.profile.display_name,
              description: model.profile.family,
            })),
          };
        }
        case "openai_image": {
          const transport = direct_cloud_transport("openai_image", vault_key);
          if (transport === null) {
            return { models: options_from_ids(OPENAI_IMAGE_KNOWN_MODEL_IDS) };
          }
          const { fetch_openai_image_models } = await import("@tavern-canvas/providers/adapters");
          const fetched = await fetch_openai_image_models(transport, signal);
          return {
            models: options_from_ids(
              merge_unique_ids(fetched.models, OPENAI_IMAGE_KNOWN_MODEL_IDS),
            ),
          };
        }
        case "google_image": {
          const transport = direct_cloud_transport("google_image", vault_key);
          if (transport === null) {
            return { models: options_from_ids(GOOGLE_IMAGE_KNOWN_MODEL_IDS) };
          }
          const { fetch_google_image_models } = await import("@tavern-canvas/providers/adapters");
          const fetched = await fetch_google_image_models(transport, signal);
          return {
            models: options_from_ids(
              merge_unique_ids(fetched.models, GOOGLE_IMAGE_KNOWN_MODEL_IDS),
            ),
          };
        }
      }
    },
    list_comfyui_workflows(base_url) {
      return list_server_workflows(comfyui_get(base_url, deps.fetch));
    },
    read_comfyui_workflow(base_url, path) {
      return read_server_workflow(comfyui_get(base_url, deps.fetch), path);
    },
    async inspect_comfyui({ base_url, workflow_id }) {
      const payload = workflow_id === null ? null : await deps.load_workflow(workflow_id);
      return inspect_comfyui_server(
        comfyui_get(base_url, deps.fetch),
        payload === null ? null : read_mapped_workflow(payload),
      );
    },
  };
}
