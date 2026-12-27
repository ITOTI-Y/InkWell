import {
  derive_analysis_credential_reference,
  RequestIdSchema,
  type ImageGenerationRequest,
  type ProviderId,
} from "@tavern-canvas/contracts";
import {
  BrowserRandomSource,
  ImageJobQueue,
  SystemJobTimeSource,
  type RuntimeModule,
} from "@tavern-canvas/core";
import type { ProviderAdapter, ProviderAssetReader } from "@tavern-canvas/providers";
import {
  create_business_repositories,
  GalleryImageRecordRepository,
  open_database,
  type GalleryImageRecord,
  type StorageDatabase,
} from "@tavern-canvas/storage";

import type { CompositeHostAdapter } from "../host/composite_host.js";
import type { BootstrapProbeResult } from "../host/index.js";
import { SecretBackendRouter } from "../host/secret_backend_router.js";
import { AnalysisRunner } from "../modules/illustration/analysis_runner.js";
import {
  IllustrationModule,
  load_slot_prompt_context,
  new_slot_id,
} from "../modules/illustration/illustration_module.js";
import { IllustrationService } from "../modules/illustration/illustration_service.js";
import { SingleImageRunner } from "../modules/illustration/single_image_runner.js";
import type { StructuredAttemptLog } from "../modules/illustration/structured_output.js";
import {
  IndexedDbJobPersistence,
  MediaExecutionPlanRegistry,
  MediaJobExecutor,
  type GeneratedImageStoreDeps,
} from "../modules/media/media_command_service.js";
import type { NovelAiRuntime } from "../modules/novelai/novelai_runtime.js";
import {
  create_prompt_translator,
  type PromptTranslator,
} from "../modules/translation/prompt_translator.js";
import { create_wardrobe_library_port } from "../modules/wardrobe/wardrobe_library_port.js";
import { WardrobeService } from "../modules/wardrobe/wardrobe_service.js";
import {
  create_indexeddb_slim_store,
  create_slim_store,
  type SlimStore,
} from "../modules/world_info/slim_store.js";
import { WorldInfoOverridesModule } from "../modules/world_info/world_info_overrides_module.js";
import {
  create_browser_secret_vault,
  create_device_secret_vault,
  type BrowserSecretVaultPort,
} from "../storage/browser_secret_vault.js";
import { create_sillytavern_settings } from "../storage/sillytavern_settings.js";
import type { ProviderFetch } from "../transport/browser_fetch.js";
import { select_transport, type TransportSelection } from "../transport/transport_selector.js";
import type { CapabilityId, StudioCapabilities } from "../ui/contracts/ui_capabilities.js";
import { create_unavailable_capabilities } from "../ui/controllers/unavailable_capabilities.js";
import { DomainEventEmitter, read_payload } from "./capabilities/_records.js";
import { create_assets_capability } from "./capabilities/assets_capability.js";
import {
  create_diagnostics_capability,
  TaskTimeline,
} from "./capabilities/diagnostics_capability.js";
import { create_gallery_capability } from "./capabilities/gallery_capability.js";
import {
  create_generation_capability,
  settle_interrupted_jobs,
} from "./capabilities/generation_capability.js";
import { HostGenerationOriginSource } from "./capabilities/generation_context.js";
import { create_novelai_capability } from "./capabilities/novelai_capability.js";
import {
  adapter_profile_of,
  create_profiles_capability,
  read_comfyui_defaults,
} from "./capabilities/profiles_capability.js";
import { create_prompt_presets_capability } from "./capabilities/prompt_presets_capability.js";
import { create_settings_capability } from "./capabilities/settings_capability.js";
import { create_vocabulary_capability } from "./capabilities/vocabulary_capability.js";
import {
  capability_unavailable_error,
  resolve_capability,
  to_resolution_record,
  unavailable,
  type CapabilityResolution,
  type CapabilityResolutionRecord,
} from "./capability_resolution.js";
import {
  create_host_adapter,
  read_secret_destination,
  read_secret_resolver,
  read_settings_host,
} from "./host_environment.js";
import { create_illustration_request_builders } from "./illustration_requests.js";
import {
  build_provider_adapters,
  create_asset_reader,
  create_image_store_port,
  make_webp_thumbnail,
} from "./image_store_ports.js";
import { hold_page_lock } from "./page_lock.js";
import {
  create_novelai_transport,
  create_provider_transport,
  describe_active_profile,
  live_transport,
  type ActiveProfile,
} from "./provider_transports.js";
import { CodedError } from "../modules/failure.js";

export interface ComposeCapabilitiesOptions {
  readonly probe: BootstrapProbeResult;
  readonly globals?: unknown;
  readonly extension_version?: string;
  readonly open_storage?: () => Promise<StorageDatabase>;
  readonly create_vocabulary_worker?: (() => VocabularyWorkerLike) | null;
  readonly estimate_storage?: () => Promise<{ usage?: number; quota?: number } | undefined>;
  readonly provider_fetch?: ProviderFetch;
  readonly create_browser_secret_vault?: (globals: unknown) => BrowserSecretVaultPort | null;
}

export interface VocabularyWorkerLike {
  postMessage(message: unknown): void;
  terminate(): void;
  addEventListener(type: "message", handler: (event: { data: unknown }) => void): void;
  addEventListener(type: "error", handler: (event: { readonly message: string }) => void): void;
}

export interface StudioComposition {
  readonly capabilities: StudioCapabilities;
  readonly resolutions: readonly CapabilityResolutionRecord[];
  readonly host: CompositeHostAdapter | null;
  /** `null` when the host, storage or settings needed to illustrate replies are missing. */
  readonly illustrations: IllustrationService | null;
  /** Standalone structured LLM runner for Creation, Opening, and Reference Image inspection. */
  readonly analysis_runner: AnalysisRunner | null;
  /** Standalone single-image generator for Creation scenes and reference/preview sheets. */
  readonly single_image_runner: SingleImageRunner | null;
  /** IndexedDB-backed worldbook slim cache shared between Studio and generation hooks. */
  readonly slims: SlimStore | null;
  /** `null` when the host or settings needed to translate are missing. */
  readonly translator: PromptTranslator | null;
  readonly modules: readonly RuntimeModule[];
  dispose(): Promise<void>;
}

const STORAGE_UNAVAILABLE =
  "IndexedDB could not be opened, so nothing that persists records can be composed";
const HOST_UNAVAILABLE = "No usable SillyTavern + TavernHelper host pair was detected";
const SETTINGS_HOST_UNAVAILABLE =
  "SillyTavern's context exposes no extensionSettings/saveSettingsDebounced pair";

const NOVELAI_PREPARATION_TIMEOUT_MS = 120_000;
// NovelAI answers 429 to image requests that arrive together on one account; spacing them avoids it.
const PROVIDER_START_INTERVAL_MS = { novelai: 1_500 } as const;

function default_estimate_storage(): Promise<{ usage?: number; quota?: number } | undefined> {
  return navigator.storage.estimate();
}

function default_vocabulary_worker_factory(): (() => VocabularyWorkerLike) | null {
  if (typeof Worker === "undefined") {
    return null;
  }
  return () =>
    new Worker(new URL("../workers/vocabulary_worker.js", import.meta.url), { type: "module" });
}

function safe_local_storage(globals: unknown): Storage | null {
  try {
    const candidate = (globals as { localStorage?: Storage }).localStorage;
    return candidate !== undefined ? candidate : null;
  } catch {
    return null;
  }
}

export async function compose_studio_capabilities(
  options: ComposeCapabilitiesOptions,
): Promise<StudioComposition> {
  const globals = options.globals ?? globalThis;
  const extension_version = options.extension_version ?? "development";
  const fallback = create_unavailable_capabilities();
  const resolutions: CapabilityResolutionRecord[] = [];
  const teardown: (() => void | Promise<void>)[] = [];

  function record<TValue extends { load: (...args: never[]) => Promise<unknown> }>(
    capability_id: CapabilityId,
    resolution: CapabilityResolution<TValue>,
    fallback_value: TValue,
  ): TValue {
    resolutions.push(to_resolution_record(capability_id, resolution));
    if (resolution.status === "available") {
      return resolution.value;
    }
    const reason = resolution.reason;
    return {
      ...fallback_value,
      load: () => Promise.reject(capability_unavailable_error(reason)),
    };
  }

  const capability_matrix = options.probe.ready ? options.probe.matrix : {};
  const host = create_host_adapter(globals, capability_matrix);

  const modules: RuntimeModule[] = [];
  let database: StorageDatabase | null = null;
  try {
    database = await (options.open_storage ?? open_database)();
  } catch {
    database = null;
  }

  const settings_host = read_settings_host(globals);
  const settings_adapter =
    settings_host === null ? null : create_sillytavern_settings(settings_host, { database });
  if (settings_adapter !== null && database !== null) {
    await settings_adapter.hydrate().catch(() => undefined);
  }
  const namespace = (): string => settings_adapter?.get_settings().active_namespace ?? "primary";
  const now = (): string => new Date().toISOString();

  const legacy_storage = safe_local_storage(globals);
  const slims: SlimStore | null =
    database !== null
      ? create_indexeddb_slim_store(database, namespace, legacy_storage)
      : legacy_storage !== null
        ? create_slim_store(legacy_storage)
        : null;
  if (slims?.hydrate !== undefined) {
    await slims.hydrate().catch(() => undefined);
  }

  const host_secret_destination = read_secret_destination(globals);
  const host_secret_resolver = read_secret_resolver(globals);
  let browser_secret_vault: BrowserSecretVaultPort | null;
  try {
    browser_secret_vault = (options.create_browser_secret_vault ?? create_browser_secret_vault)(
      globals,
    );
  } catch {
    browser_secret_vault = null;
  }
  if (browser_secret_vault !== null) {
    teardown.push(() => browser_secret_vault.close());
  }
  const device_vault = create_device_secret_vault(globals);
  if (device_vault !== null) {
    teardown.push(() => device_vault.close());
  }
  const secret_router = new SecretBackendRouter({
    mode: () => settings_adapter?.get_settings().credential_storage_mode ?? "host",
    host_destination: host_secret_destination,
    host_resolver: host_secret_resolver,
    browser_vault: browser_secret_vault,
    device_vault,
  });
  const secrets = secret_router.has_destination ? secret_router : null;
  const secret_resolver = secret_router.has_resolver ? secret_router : null;
  const repositories = database === null ? null : create_business_repositories(database);
  const page_lock = await hold_page_lock(
    (globals as { navigator?: { locks?: LockManager } }).navigator?.locks,
    crypto.randomUUID(),
  );
  teardown.push(() => {
    page_lock.release();
  });
  if (repositories !== null && page_lock.sole_page) {
    await settle_interrupted_jobs(repositories.generation_jobs, namespace(), now());
  }
  const timeline = new TaskTimeline();
  let trigger_diagnostics_refresh: () => void = () => {};
  let recreate_vocabulary_client: () => void = () => {};
  let clear_translator_cache: () => void = () => {};

  let provider_adapters: Promise<
    Partial<Record<ProviderId, ProviderAdapter<ImageGenerationRequest>>>
  > | null = null;
  const load_provider_adapters = (): Promise<
    Partial<Record<ProviderId, ProviderAdapter<ImageGenerationRequest>>>
  > => (provider_adapters ??= build_provider_adapters(database, namespace));

  // Synchronous profile->provider map keeps `can_edit()` reactive immediately on profile switch.
  const provider_by_profile_id = new Map<string, ProviderId>();
  let last_provider_id: ProviderId | null = null;
  const sync_active_provider_cache = (): void => {
    const profile_id = settings_adapter?.get_settings().active_provider_profile_id ?? null;
    if (profile_id === null) {
      last_provider_id = null;
      return;
    }
    const cached = provider_by_profile_id.get(profile_id);
    if (cached !== undefined) {
      last_provider_id = cached;
    }
  };
  const read_active_profile = async (): Promise<ActiveProfile | null> => {
    if (repositories === null || settings_adapter === null) {
      return null;
    }
    const profile_id = settings_adapter.get_settings().active_provider_profile_id;
    const record =
      profile_id === null
        ? null
        : await repositories.provider_profiles.get(namespace(), profile_id).catch(() => null);
    const profile =
      record === null ? null : describe_active_profile(record, secret_resolver !== null);
    if (profile !== null) {
      provider_by_profile_id.set(profile.record.id, profile.provider_id);
    }
    last_provider_id = profile?.provider_id ?? null;
    return profile;
  };
  if (repositories !== null) {
    const initial_profiles = await repositories.provider_profiles.list(namespace()).catch(() => []);
    for (const profile_record of initial_profiles) {
      const described = describe_active_profile(profile_record, secret_resolver !== null);
      if (described !== null) {
        provider_by_profile_id.set(described.record.id, described.provider_id);
      }
    }
  }
  await read_active_profile();
  const require_active_profile = async (): Promise<ActiveProfile> => {
    const profile = await read_active_profile();
    if (profile === null) {
      throw new CodedError("no_active_profile", "No provider profile is active");
    }
    return profile;
  };

  let novelai_runtime: Promise<NovelAiRuntime> | null = null;
  const load_novelai_runtime =
    repositories === null || database === null
      ? null
      : (): Promise<NovelAiRuntime> =>
          (novelai_runtime ??= import("../modules/novelai/novelai_runtime.js").then((runtime) =>
            runtime.create_novelai_runtime({
              vibe_encodings: repositories.novelai_vibe_encodings,
              provider_inputs: repositories.provider_input_assets,
              namespace,
              gallery_assets: create_asset_reader(database, namespace),
              transport: () =>
                live_transport(async () =>
                  create_novelai_transport(
                    (await read_active_profile())?.direct_cloud ?? null,
                    secret_resolver,
                    options.provider_fetch,
                  ),
                ),
              account_reference: async () =>
                (await read_active_profile())?.direct_cloud.credential_reference ?? null,
              fetch: options.provider_fetch ?? globalThis.fetch.bind(globalThis),
            }),
          ));
  const provider_asset_reader: ProviderAssetReader | null =
    load_novelai_runtime === null || database === null
      ? null
      : {
          async read(asset_id, signal) {
            try {
              return await create_asset_reader(database, namespace).read(asset_id, signal);
            } catch {
              return (await load_novelai_runtime()).assets.read(asset_id, signal);
            }
          },
        };
  const prepare_request =
    load_novelai_runtime === null
      ? null
      : async (request: ImageGenerationRequest): Promise<ImageGenerationRequest> =>
          request.provider_id !== "novelai"
            ? request
            : (await load_novelai_runtime()).prepare(
                request,
                AbortSignal.timeout(NOVELAI_PREPARATION_TIMEOUT_MS),
              );

  const novelai = record(
    "novelai",
    load_novelai_runtime === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : resolve_capability(() =>
          create_novelai_capability(async () => (await load_novelai_runtime()).service),
        ),
    fallback.novelai,
  );

  const settings = record(
    "settings",
    settings_adapter === null
      ? unavailable(SETTINGS_HOST_UNAVAILABLE)
      : resolve_capability(() =>
          create_settings_capability({
            settings: settings_adapter,
            database,
            extension_version,
            secrets,
            browser_secret_vault,
            host_secrets: host_secret_destination,
            list_worldbooks: host === null ? null : () => host.list_worldbooks(),
            slims,
            on_vocabulary_imported() {
              recreate_vocabulary_client();
              clear_translator_cache();
              trigger_diagnostics_refresh();
            },
            on_archive_imported() {
              recreate_vocabulary_client();
              clear_translator_cache();
              trigger_diagnostics_refresh();
            },
          }),
        ),
    fallback.settings,
  );

  const profiles = record(
    "profiles",
    repositories === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : resolve_capability(() =>
          create_profiles_capability({
            repository: repositories.provider_profiles,
            namespace,
            load_adapters: load_provider_adapters,
            secrets,
            secret_resolver,
            credential_present: async (reference) =>
              secrets === null ||
              (settings_adapter?.get_settings().credential_storage_mode ?? "host") === "host"
                ? null
                : secrets.probe_secret(reference),
            async load_workflow(workflow_id) {
              const record = await repositories.comfy_workflows.get(namespace(), workflow_id);
              return record === null ? null : read_payload(record);
            },
            ...(load_novelai_runtime === null
              ? {}
              : {
                  refresh_novelai_models: () => novelai.refresh_models(),
                  list_novelai_models: () => novelai.load(),
                }),
            ...(options.provider_fetch === undefined ? {} : { fetch: options.provider_fetch }),
            now,
          }),
        ),
    fallback.profiles,
  );

  teardown.push(
    profiles.subscribe((event) => {
      if (event.type === "profile_upserted") {
        provider_by_profile_id.set(event.profile.id, event.profile.provider_id);
      } else {
        provider_by_profile_id.delete(event.profile_id);
      }
      sync_active_provider_cache();
    }),
  );
  teardown.push(
    settings.subscribe((event) => {
      const next_profile_id = event.settings.active_provider_profile_id;
      if (next_profile_id === null) {
        last_provider_id = null;
      } else {
        const known = provider_by_profile_id.get(next_profile_id);
        if (known !== undefined) {
          last_provider_id = known;
        } else {
          void read_active_profile().catch(() => undefined);
        }
      }
    }),
  );

  const prompt_presets = record(
    "prompt_presets",
    repositories === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : resolve_capability(() =>
          create_prompt_presets_capability({
            repository: repositories.prompt_presets,
            namespace,
            now,
            new_id: () => crypto.randomUUID(),
          }),
        ),
    fallback.prompt_presets,
  );

  const assets = record(
    "assets",
    repositories === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : resolve_capability(() =>
          create_assets_capability({
            repositories,
            database,
            namespace,
            now,
            on_storage_mutated: () => {
              trigger_diagnostics_refresh();
            },
          }),
        ),
    fallback.assets,
  );

  const external_gallery_upserts = new DomainEventEmitter<GalleryImageRecord>();
  const gallery = record(
    "gallery",
    database === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : resolve_capability(() =>
          create_gallery_capability({
            database,
            repository: new GalleryImageRecordRepository(database),
            namespace,
            now,
            external_upserts: external_gallery_upserts,
            on_storage_mutated: () => {
              trigger_diagnostics_refresh();
            },
            make_thumbnail: make_webp_thumbnail,
            reveal_message:
              host === null
                ? null
                : (chat_id, message_id) => {
                    if (host.get_active_chat_id() !== chat_id) {
                      return "other_chat";
                    }
                    const message = host.find_message_element(message_id)?.closest(".mes");
                    if (message === null || message === undefined) {
                      return "not_found";
                    }
                    message.scrollIntoView({ behavior: "smooth", block: "center" });
                    return "revealed";
                  },
          }),
        ),
    fallback.gallery,
  );

  let illustrations: IllustrationService | null = null;
  let analysis_runner: AnalysisRunner | null = null;
  let single_image_runner: SingleImageRunner | null = null;
  const generation = record(
    "generation",
    database === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : host === null
        ? unavailable(HOST_UNAVAILABLE)
        : resolve_capability(() => {
            const select = (profile: ActiveProfile | null): TransportSelection =>
              select_transport({
                direct_provider_base_url: profile?.base_url ?? null,
                direct_cloud: profile?.direct_cloud ?? null,
              });
            const plans = new MediaExecutionPlanRegistry();
            const image_store: GeneratedImageStoreDeps = {
              store: create_image_store_port(database, namespace, {
                on_image_stored(stored_record) {
                  external_gallery_upserts.emit(stored_record);
                  trigger_diagnostics_refresh();
                },
              }),
              ids: { next: () => crypto.randomUUID() },
              clock: { now },
              resolve_source_message: (job) => {
                const location = illustrations?.source_of(job.request_id) ?? null;
                return location === null
                  ? null
                  : {
                      chat_id: location.chat_id,
                      message_id: String(location.message_id),
                      swipe_id: location.swipe_id,
                    };
              },
            };
            const queue = new ImageJobQueue({
              executor: new MediaJobExecutor({
                ...image_store,
                load_adapters: load_provider_adapters,
                profiles: {
                  resolve: async (provider_id) => {
                    const adapter = (await load_provider_adapters())[provider_id];
                    const profile = await read_active_profile();
                    if (adapter === undefined || profile?.provider_id !== provider_id) {
                      throw new CodedError(
                        "no_active_profile",
                        `No stored provider profile is active for ${provider_id}`,
                      );
                    }
                    return adapter.validate_profile(adapter_profile_of(profile.record));
                  },
                },
                transport: live_transport(async () =>
                  create_provider_transport(select(await read_active_profile()), {
                    secrets: secret_resolver,
                    ...(options.provider_fetch === undefined
                      ? {}
                      : { fetch: options.provider_fetch }),
                  }),
                ),
                assets: provider_asset_reader ?? create_asset_reader(database, namespace),
                ...(load_novelai_runtime === null
                  ? {}
                  : {
                      postprocess: async (request, outputs) =>
                        request.provider_id === "novelai" && request.action === "infill"
                          ? (await load_novelai_runtime()).finish(
                              request,
                              outputs,
                              AbortSignal.timeout(NOVELAI_PREPARATION_TIMEOUT_MS),
                            )
                          : outputs,
                    }),
                log: { write: () => {} },
                plans,
              }),
              persistence: new IndexedDbJobPersistence(database, namespace),
              job_id_source: { next: () => crypto.randomUUID() },
              time_source: new SystemJobTimeSource(),
              global_concurrency: settings_adapter?.get_settings().global_concurrency ?? 1,
              provider_start_interval_ms: PROVIDER_START_INTERVAL_MS,
            });
            teardown.push(timeline.observe_jobs(queue));
            teardown.push(
              settings.subscribe((event) => {
                queue.set_global_concurrency(event.settings.global_concurrency);
              }),
            );
            const generation_capability = create_generation_capability({
              queue,
              plans,
              jobs: create_business_repositories(database).generation_jobs,
              namespace,
              origin: new HostGenerationOriginSource(
                host,
                new BrowserRandomSource(globalThis.crypto),
              ),
              new_request_id: () => RequestIdSchema.parse(crypto.randomUUID()),
              ...(prepare_request === null ? {} : { prepare_request }),
            });
            if (settings_adapter !== null) {
              const resolve_analysis_key = (): Promise<string> => {
                if (secret_resolver === null) {
                  return Promise.reject(
                    new CodedError("keys_unreadable", "The analysis API key cannot be read back"),
                  );
                }
                return secret_resolver.resolve_secret(
                  derive_analysis_credential_reference(
                    settings_adapter.get_settings().active_namespace,
                  ),
                );
              };
              const on_attempt: StructuredAttemptLog = (mode, outcome, generation_id) => {
                timeline.append({
                  event_code: `analysis.${mode}.${outcome}`,
                  module_id: "analysis",
                  generation_anchor: null,
                  request_id: generation_id,
                  job_id: null,
                  provider_id: null,
                  error_code: null,
                });
              };
              const prompt_context = (chat_id: string | null) =>
                load_slot_prompt_context(
                  prompt_presets,
                  assets,
                  settings_adapter.get_settings().illustration.prompt_preset_id,
                  chat_id,
                );
              const request_builders = create_illustration_request_builders({
                assets,
                active_chat_id: () => host.get_active_chat_id(),
                read_active_profile,
                require_active_profile,
                reference_strengths: () => {
                  const ill = settings_adapter.get_settings().illustration;
                  return {
                    vibe_strength: ill.reference_vibe_strength,
                    img2img_strength: ill.reference_img2img_strength,
                  };
                },
                novelai:
                  load_novelai_runtime === null || repositories === null
                    ? null
                    : { load_runtime: load_novelai_runtime, repositories },
                namespace,
              });
              const submit_request = async (request: ImageGenerationRequest) => {
                const profile = await require_active_profile();
                select(profile);
                const job = await generation_capability.submit({
                  profile_id: profile.record.id,
                  request,
                });
                return job.request_id;
              };
              const comfyui_character_prompt_mode = async (): Promise<"sentence" | "tags"> => {
                const profile = await read_active_profile();
                if (profile?.provider_id !== "comfyui") {
                  return "sentence";
                }
                const mode = read_comfyui_defaults(profile.record).character_prompt_mode;
                return mode === "tags" ? "tags" : "sentence";
              };
              const wait = (milliseconds: number) =>
                new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

              analysis_runner = new AnalysisRunner({
                host,
                settings: () => settings_adapter.get_settings().illustration,
                prompt_context,
                resolve_analysis_key,
                new_slot_id,
                new_generation_id: () => crypto.randomUUID(),
                wait,
                on_attempt,
              });
              single_image_runner = new SingleImageRunner({
                build_request: request_builders.build_request,
                submit: submit_request,
                jobs: queue,
                comfyui_character_prompt_mode,
              });
              illustrations = new IllustrationService({
                host,
                on_attempt,
                settings: () => settings_adapter.get_settings().illustration,
                auto_generation_enabled: () =>
                  settings_adapter.get_settings().auto_generation_enabled,
                prompt_context,
                wardrobe: new WardrobeService({
                  host,
                  library: create_wardrobe_library_port(assets),
                  run: analysis_runner.create_wardrobe_executor(),
                  new_id: () => crypto.randomUUID(),
                  async character_tags(proposed, name) {
                    const { resolve_character_tags } =
                      await import("../modules/wardrobe/character_tags.js");
                    return resolve_character_tags(proposed, name, async (query) => {
                      try {
                        return (await vocabulary.lookup(query))?.results ?? null;
                      } catch {
                        return null;
                      }
                    });
                  },
                }),
                ...request_builders,
                edits_available: () => last_provider_id === "novelai",
                comfyui_character_prompt_mode,
                resolve_analysis_key,
                submit: submit_request,
                jobs: queue,
                new_slot_id,
                new_generation_id: () => crypto.randomUUID(),
                wait,
                analysis_runner,
                single_image_runner,
              });
              modules.push(new IllustrationModule(illustrations, host));
              // Turning inline analysis off takes Inkwell's structure out of Advanced Preset at once.
              const inline_service = illustrations;
              let inline_on = settings_adapter.get_settings().illustration.inline_analysis;
              teardown.push(
                settings.subscribe((event) => {
                  if (event.settings.illustration.inline_analysis !== inline_on) {
                    inline_on = event.settings.illustration.inline_analysis;
                    void inline_service.sync_inline_structure().catch(() => {});
                  }
                }),
              );
              if (slims !== null) {
                modules.push(
                  new WorldInfoOverridesModule(
                    host,
                    () => settings_adapter.get_settings().world_info_overrides,
                    slims,
                  ),
                );
              }
            }
            return generation_capability;
          }),
    fallback.generation,
  );

  const create_worker =
    options.create_vocabulary_worker === undefined
      ? default_vocabulary_worker_factory()
      : options.create_vocabulary_worker;
  const vocabulary = record(
    "vocabulary",
    database === null
      ? unavailable(STORAGE_UNAVAILABLE)
      : create_worker === null
        ? unavailable("This host has no Worker constructor, so vocabulary search cannot run")
        : resolve_capability(() =>
            create_vocabulary_capability({
              database,
              namespace,
              now,
              remote_settings: () => settings_adapter?.get_settings().vocabulary_remote,
              secrets: secret_resolver,
              ...(options.provider_fetch === undefined
                ? {}
                : { fetch_impl: options.provider_fetch }),
              register_recreate(recreate) {
                recreate_vocabulary_client = recreate;
              },
              on_vocabulary_mutated() {
                clear_translator_cache();
                trigger_diagnostics_refresh();
              },
              async load_catalog() {
                const { open_vocabulary_catalog } =
                  await import("../modules/vocabulary/vocabulary_catalog_client.js");
                return open_vocabulary_catalog({
                  current_extension_version: extension_version,
                  remote: settings_adapter?.get_settings().vocabulary_remote ?? {
                    catalog_url: "",
                    token_saved: false,
                    sources: [],
                  },
                  secrets: secret_resolver,
                  open_database_impl: () => Promise.resolve(database),
                });
              },
              async create_client() {
                const { VocabularyClient } =
                  await import("../modules/vocabulary/vocabulary_client.js");
                return new VocabularyClient({ create_worker });
              },
              async read_active_package() {
                const { VocabularyPackageStore } = await import("@tavern-canvas/vocabulary");
                const active = await new VocabularyPackageStore(
                  database,
                  "vocabulary",
                ).find_active_or_confirmed();
                return active === null
                  ? null
                  : {
                      package_id: active.manifest.package_id,
                      data_version: active.manifest.data_version,
                      record_count: active.manifest.record_count,
                    };
              },
            }),
          ),
    fallback.vocabulary,
  );

  const diagnostics = record(
    "diagnostics",
    resolve_capability(() =>
      create_diagnostics_capability({
        capability_matrix,
        helper_version: options.probe.ready ? options.probe.helper_version : null,
        timeline,
        resolutions: () => resolutions,
        settings: () => settings_adapter?.get_settings() ?? null,
        estimate_storage: options.estimate_storage ?? default_estimate_storage,
        extension_version,
      }),
    ),
    fallback.diagnostics,
  );
  trigger_diagnostics_refresh = () => {
    void diagnostics.refresh().catch(() => undefined);
  };

  const translator =
    host === null || settings_adapter === null
      ? null
      : create_prompt_translator({
          host,
          settings: () => settings_adapter.get_settings().translation,
          vocabulary,
        });
  if (translator?.clear_cache !== undefined) {
    clear_translator_cache = () => {
      translator.clear_cache?.();
    };
  }

  return {
    capabilities: {
      generation,
      profiles,
      prompt_presets,
      assets,
      gallery,
      vocabulary,
      diagnostics,
      settings,
      novelai,
    },
    resolutions,
    host,
    illustrations,
    analysis_runner,
    single_image_runner,
    slims,
    translator,
    modules,
    async dispose() {
      for (const stop of [...teardown].reverse()) {
        try {
          await stop();
        } catch {
          /* A failed teardown step must not prevent the remaining ones from running. */
        }
      }
      await slims?.flush?.();
      await settings_adapter?.stop();
    },
  };
}
