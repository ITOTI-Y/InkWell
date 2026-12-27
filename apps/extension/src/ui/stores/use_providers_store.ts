import type {
  NovelAiAccountStatus,
  NovelAiGenerationDefaults,
  PromptTagSelection,
  ResolvedNovelAiModel,
  Uuid,
} from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { computed, ref } from "vue";

import type { ComfyUiInspection } from "../../modules/comfyui/server_inspection.js";
import type { ServerWorkflow } from "../../modules/comfyui/server_workflows.js";
import type {
  ComfyUiInspectionInput,
  GoogleImageGenerationDefaults,
  OpenAiImageGenerationDefaults,
  ProfileConnectionTestResult,
  ProfilesDomainEvent,
  ProviderModelCatalog,
  ProviderProfileDraft,
  ProviderProfileSummary,
  SdWebUiGenerationDefaults,
} from "../contracts/ui_capabilities.js";
import { upsert_by_id } from "../controllers/studio_state.js";
import { useSettingsStore } from "./use_settings_store.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";

/**
 * Provider profiles CRUD, dynamic model listing, NovelAI account/models, and all five
 * providers' generation defaults. Uses `settings.active_provider_profile_id` as the single
 * source of truth for the active profile.
 */
export const useProvidersStore = defineStore("providers", () => {
  const profiles = ref<readonly ProviderProfileSummary[]>([]);
  const fallback_active_id = ref<Uuid | null>(null);
  const novelai_models = ref<readonly ResolvedNovelAiModel[]>([]);
  const provider_model_catalogs = ref<Readonly<Record<string, ProviderModelCatalog>>>({});
  const loading_models = ref<ReadonlySet<string>>(new Set());
  const pending_removal_ids = ref<ReadonlySet<Uuid>>(new Set());

  /** Leaves out the profiles whose deletion can still be undone. */
  const visible_profiles = computed(() =>
    profiles.value.filter((profile) => !pending_removal_ids.value.has(profile.id)),
  );

  /** Single source of truth: derived from persisted settings once loaded. */
  const active_profile_id = computed<Uuid | null>(() => {
    const settings = useSettingsStore().settings;
    if (settings !== null) {
      return settings.active_provider_profile_id;
    }
    return fallback_active_id.value ?? profiles.value[0]?.id ?? null;
  });

  const active_profile = computed<ProviderProfileSummary | null>(
    () => profiles.value.find((profile) => profile.id === active_profile_id.value) ?? null,
  );

  function set_profiles(next: readonly ProviderProfileSummary[]): void {
    profiles.value = next;
    if (fallback_active_id.value === null && next[0] !== undefined) {
      fallback_active_id.value = next[0].id;
    }
  }

  function upsert_profile(profile: ProviderProfileSummary): void {
    profiles.value = upsert_by_id(profiles.value, profile, (item) => item.id);
  }

  function apply_event(event: ProfilesDomainEvent): void {
    if (event.type === "profile_upserted") {
      upsert_profile(event.profile);
    } else {
      profiles.value = profiles.value.filter((item) => item.id !== event.profile_id);
    }
  }

  async function load(): Promise<readonly ProviderProfileSummary[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.profiles.load();
    if (!runtime.stopped) {
      set_profiles(list);
    }
    return list;
  }

  async function set_active(profile_id: Uuid | null): Promise<void> {
    fallback_active_id.value = profile_id;
    await useSettingsStore().update({ active_provider_profile_id: profile_id });
  }

  async function save(draft: ProviderProfileDraft): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.save(draft);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    if (active_profile.value === null) {
      await set_active(profile.id);
    }
    return profile;
  }

  async function duplicate(
    profile_id: Uuid,
    display_name: string,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const copy = await runtime.capabilities.profiles.duplicate(profile_id, display_name);
    if (!runtime.stopped) {
      upsert_profile(copy);
    }
    return copy;
  }

  function set_pending_removal(profile_id: Uuid, pending: boolean): void {
    const next = new Set(pending_removal_ids.value);
    if (pending) {
      next.add(profile_id);
    } else {
      next.delete(profile_id);
    }
    pending_removal_ids.value = next;
  }

  async function remove(profile_id: Uuid): Promise<void> {
    const runtime = useStudioRuntimeStore();
    await runtime.capabilities.profiles.remove(profile_id);
    if (!runtime.stopped) {
      profiles.value = profiles.value.filter((item) => item.id !== profile_id);
    }
    set_pending_removal(profile_id, false);
    if (active_profile_id.value === profile_id) {
      const next = visible_profiles.value.find((item) => item.id !== profile_id);
      await set_active(next?.id ?? null);
    }
  }

  function test_connection(profile_id: Uuid): Promise<ProfileConnectionTestResult> {
    return useStudioRuntimeStore().capabilities.profiles.test_connection(profile_id);
  }

  async function list_provider_models(profile_id: Uuid): Promise<ProviderModelCatalog> {
    const runtime = useStudioRuntimeStore();
    const next_loading = new Set(loading_models.value);
    next_loading.add(profile_id);
    loading_models.value = next_loading;
    try {
      const catalog = await runtime.capabilities.profiles.list_provider_models(profile_id);
      if (!runtime.stopped) {
        provider_model_catalogs.value = {
          ...provider_model_catalogs.value,
          [profile_id]: catalog,
        };
      }
      return catalog;
    } finally {
      const done_loading = new Set(loading_models.value);
      done_loading.delete(profile_id);
      loading_models.value = done_loading;
    }
  }

  function inspect_comfyui(input: ComfyUiInspectionInput): Promise<ComfyUiInspection> {
    return useStudioRuntimeStore().capabilities.profiles.inspect_comfyui(input);
  }

  function list_comfyui_workflows(base_url: string): Promise<readonly ServerWorkflow[]> {
    return useStudioRuntimeStore().capabilities.profiles.list_comfyui_workflows(base_url);
  }

  function read_comfyui_workflow(base_url: string, path: string): Promise<string> {
    return useStudioRuntimeStore().capabilities.profiles.read_comfyui_workflow(base_url, path);
  }

  async function set_credential(
    profile_id: Uuid,
    plaintext_value: string,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.set_credential(profile_id, plaintext_value);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  async function clear_credential(profile_id: Uuid): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.clear_credential(profile_id);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  async function save_novelai_defaults(
    profile_id: Uuid,
    defaults: NovelAiGenerationDefaults,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.save_novelai_defaults(profile_id, defaults);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  async function save_sd_webui_defaults(
    profile_id: Uuid,
    defaults: SdWebUiGenerationDefaults,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.save_sd_webui_defaults(
      profile_id,
      defaults,
    );
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  async function save_openai_defaults(
    profile_id: Uuid,
    defaults: OpenAiImageGenerationDefaults,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.save_openai_defaults(profile_id, defaults);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  async function save_google_defaults(
    profile_id: Uuid,
    defaults: GoogleImageGenerationDefaults,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.save_google_defaults(profile_id, defaults);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  async function save_prompt_tags(
    profile_id: Uuid,
    selection: PromptTagSelection,
  ): Promise<ProviderProfileSummary> {
    const runtime = useStudioRuntimeStore();
    const profile = await runtime.capabilities.profiles.save_prompt_tags(profile_id, selection);
    if (!runtime.stopped) {
      upsert_profile(profile);
    }
    return profile;
  }

  function load_novelai_account(profile_id: Uuid): Promise<NovelAiAccountStatus> {
    const { novelai, profiles: stored_profiles } = useStudioRuntimeStore().capabilities;
    // `get_account` also updates the balance that cost estimates use, so it is only for the active profile.
    return profile_id === active_profile_id.value
      ? novelai.get_account()
      : stored_profiles.load_novelai_account(profile_id);
  }

  async function load_novelai_models(): Promise<readonly ResolvedNovelAiModel[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.novelai.load();
    if (!runtime.stopped) {
      novelai_models.value = list;
    }
    return list;
  }

  async function refresh_novelai_models(): Promise<readonly ResolvedNovelAiModel[]> {
    const runtime = useStudioRuntimeStore();
    const list = await runtime.capabilities.novelai.refresh_models();
    if (!runtime.stopped) {
      novelai_models.value = list;
    }
    return list;
  }

  return {
    profiles,
    visible_profiles,
    active_profile_id,
    active_profile,
    novelai_models,
    provider_model_catalogs,
    loading_models,
    set_profiles,
    apply_event,
    load,
    set_active,
    save,
    duplicate,
    set_pending_removal,
    remove,
    test_connection,
    list_provider_models,
    inspect_comfyui,
    list_comfyui_workflows,
    read_comfyui_workflow,
    set_credential,
    clear_credential,
    save_novelai_defaults,
    save_sd_webui_defaults,
    save_openai_defaults,
    save_google_defaults,
    save_prompt_tags,
    load_novelai_account,
    load_novelai_models,
    refresh_novelai_models,
  };
});
