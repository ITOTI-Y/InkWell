<script setup lang="ts">
import {
  GOOGLE_IMAGE_KNOWN_MODEL_IDS,
  NOVELAI_MODEL_PROFILES,
  OPENAI_IMAGE_KNOWN_MODEL_IDS,
  UuidSchema,
  type ProviderId,
  type Uuid,
} from "@tavern-canvas/contracts";
import { Cable, Check, Copy, KeyRound, Plug, Plus, RefreshCw, Trash2 } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, inject, onBeforeUnmount, ref, shallowRef, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";

import { DEFAULT_NOVELAI_MODEL_ID } from "../../../modules/novelai/novelai_request_defaults.js";
import { normalize_http_origin } from "../../../transport/http_origin.js";
import PromptTagChips from "../../chat/PromptTagChips.vue";
import AppButton from "../../components/AppButton.vue";
import AppDialog from "../../components/AppDialog.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import StateSurface from "../../components/StateSurface.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { PromptTagsPort } from "../../contracts/prompt_tags_port.js";
import type {
  AssetRecordSummary,
  ProviderModelCatalog,
  ProviderProfileSummary,
} from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useProvidersStore, useToastStore } from "../../stores/index.js";
import { PAGE_GUARD_KEY } from "../assets/discard_guard.js";
import ComfyUiSettings from "./ComfyUiSettings.vue";
import GoogleImageSettings from "./GoogleImageSettings.vue";
import NovelAiSettings from "./NovelAiSettings.vue";
import OpenAiImageSettings from "./OpenAiImageSettings.vue";
import SdWebUiSettings from "./SdWebUiSettings.vue";
import { PROVIDER_IDS, provider_type_label } from "./provider_labels.js";

const props = withDefaults(
  defineProps<{
    readonly profiles: readonly ProviderProfileSummary[];
    readonly promptTagPresets: readonly AssetRecordSummary[];
    readonly workflows: readonly AssetRecordSummary[];
    readonly vibes?: readonly AssetRecordSummary[];
    /** The profile generation uses; `null` while none is chosen. */
    readonly activeProfileId: Uuid | null;
    readonly controller: StudioController;
  }>(),
  {
    vibes: () => [],
  },
);

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;
const providers_store = active_pinia !== undefined ? useProvidersStore(active_pinia) : null;

const DEFAULT_SD_WEBUI_URL = "http://127.0.0.1:7860";
const DEFAULT_COMFYUI_URL = "http://127.0.0.1:8188";
const COMFYUI_MODEL_ID = "workflow";

const selected_id = ref<Uuid | null>(props.activeProfileId ?? props.profiles[0]?.id ?? null);

watch(
  () => props.profiles,
  (list) => {
    if (!list.some((profile) => profile.id === selected_id.value)) {
      selected_id.value =
        (props.activeProfileId !== null && list.some((p) => p.id === props.activeProfileId)
          ? props.activeProfileId
          : list[0]?.id) ?? null;
    }
  },
  { immediate: true },
);

const selected_profile = computed<ProviderProfileSummary | null>(
  () => props.profiles.find((profile) => profile.id === selected_id.value) ?? null,
);

function provider_requires_credential(provider_id: ProviderId): boolean {
  return (
    provider_id === "novelai" || provider_id === "openai_image" || provider_id === "google_image"
  );
}

function default_model_for(provider_id: ProviderId): string {
  switch (provider_id) {
    case "novelai":
      return DEFAULT_NOVELAI_MODEL_ID;
    case "openai_image":
      return "gpt-image-1.5";
    case "google_image":
      return "gemini-3.1-flash-image";
    case "sd_webui":
      return "illustriousXL_v20.safetensors";
    case "comfyui":
      return COMFYUI_MODEL_ID;
  }
}

function default_base_url(provider_id: ProviderId): string | null {
  switch (provider_id) {
    case "sd_webui":
      return DEFAULT_SD_WEBUI_URL;
    case "comfyui":
      return DEFAULT_COMFYUI_URL;
    case "novelai":
    case "openai_image":
    case "google_image":
      return null;
  }
}

function known_models_for(provider_id: ProviderId): readonly string[] {
  switch (provider_id) {
    case "novelai":
      return NOVELAI_MODEL_PROFILES.filter((item) => item.selectable).map((item) => item.model_id);
    case "openai_image":
      return OPENAI_IMAGE_KNOWN_MODEL_IDS;
    case "google_image":
      return GOOGLE_IMAGE_KNOWN_MODEL_IDS;
    case "sd_webui":
    case "comfyui":
      return [];
  }
}

const provider_options = computed(() =>
  PROVIDER_IDS.map((id) => ({
    value: id,
    label: provider_type_label(t, id),
  })),
);

const workflow_options = computed(() =>
  props.workflows.map((workflow) => ({ value: workflow.id, label: workflow.display_name })),
);

function prompt_tags_port(profile: ProviderProfileSummary): PromptTagsPort {
  return {
    profile,
    custom_presets: props.promptTagPresets,
    save: (profile_id, selection) =>
      props.controller.save_prompt_tags(profile_id, selection).catch((error: unknown) => {
        toast_store?.error(t("settings.save_failed", { reason: error_label(t, error) }));
      }),
  };
}

/* Inline header drafts for the selected profile */
const edit_name = ref("");
const edit_provider_id = ref<ProviderId>("novelai");
const edit_model_id = ref("");
const edit_save_pending = ref(false);
const edit_save_error = ref<string | null>(null);
const refresh_error = ref<string | null>(null);
const clear_credential_error = ref<string | null>(null);

watch(
  () => selected_profile.value?.id,
  () => {
    const profile = selected_profile.value;
    if (profile === null) {
      return;
    }
    edit_name.value = profile.display_name;
    edit_provider_id.value = profile.provider_id;
    edit_model_id.value = profile.model_id ?? "";
    edit_save_error.value = null;
    refresh_error.value = null;
    clear_credential_error.value = null;
  },
  { immediate: true },
);

const address_changed = ref(false);
watch([() => selected_profile.value?.id, () => selected_profile.value?.provider_id], () => {
  address_changed.value = false;
});

/** Testing and refreshing use the stored profile, so they wait until the edits on screen are saved. */
const has_unsaved_changes = computed(() => {
  const profile = selected_profile.value;
  return (
    profile !== null &&
    (address_changed.value ||
      edit_name.value.trim() !== profile.display_name ||
      edit_provider_id.value !== profile.provider_id ||
      (edit_provider_id.value !== "comfyui" &&
        edit_model_id.value.trim() !== (profile.model_id ?? "")))
  );
});

const provider_form = useTemplateRef<{ readonly is_dirty: boolean }>("provider_form");
const discard_action = shallowRef<(() => void) | null>(null);

function leave_profile(action: () => void): void {
  if (has_unsaved_changes.value || provider_form.value?.is_dirty === true) {
    discard_action.value = action;
  } else {
    action();
  }
}

const attach_to_window = inject(PAGE_GUARD_KEY, null);
if (attach_to_window !== null) {
  onBeforeUnmount(attach_to_window(leave_profile));
}

function select_profile(profile_id: Uuid): void {
  if (profile_id !== selected_id.value) {
    leave_profile(() => {
      selected_id.value = profile_id;
    });
  }
}

function confirm_discard(): void {
  const action = discard_action.value;
  discard_action.value = null;
  action?.();
}

const edit_workflow_id = computed(
  () => selected_profile.value?.workflow_id ?? props.workflows[0]?.id ?? null,
);
const workflow_missing = computed(
  () => edit_provider_id.value === "comfyui" && edit_workflow_id.value === null,
);

/* Dynamic model catalog per profile */
const local_catalogs = ref<Readonly<Record<string, ProviderModelCatalog>>>({});
const refreshing_models = ref<ReadonlySet<Uuid>>(new Set());

function catalog_for(profile_id: Uuid): ProviderModelCatalog | null {
  return (
    providers_store?.provider_model_catalogs[profile_id] ?? local_catalogs.value[profile_id] ?? null
  );
}

const selected_catalog = computed<ProviderModelCatalog | null>(() =>
  selected_profile.value === null ? null : catalog_for(selected_profile.value.id),
);

const selected_model_suggestions = computed<readonly string[]>(() => {
  const profile = selected_profile.value;
  if (profile === null) {
    return [];
  }
  const server_models = selected_catalog.value?.models.map((item) => item.id) ?? [];
  return [...new Set([...server_models, ...known_models_for(edit_provider_id.value)])];
});

async function refresh_server_models(profile: ProviderProfileSummary): Promise<void> {
  if (refreshing_models.value.has(profile.id)) {
    return;
  }
  const next = new Set(refreshing_models.value);
  next.add(profile.id);
  refreshing_models.value = next;
  refresh_error.value = null;
  try {
    const catalog = await props.controller.list_provider_models(profile.id);
    local_catalogs.value = { ...local_catalogs.value, [profile.id]: catalog };
    toast_store?.success(
      t("settings.provider_profiles.models_refreshed_toast", { count: catalog.models.length }),
    );
  } catch (error) {
    if (selected_id.value === profile.id) {
      refresh_error.value = t("settings.provider_profiles.models_refresh_failed", {
        reason: error_label(t, error),
      });
    }
  } finally {
    const done = new Set(refreshing_models.value);
    done.delete(profile.id);
    refreshing_models.value = done;
  }
}

async function save_selected_header(): Promise<void> {
  const profile = selected_profile.value;
  if (profile === null || edit_save_pending.value || workflow_missing.value) {
    return;
  }
  const display_name = edit_name.value.trim();
  const next_provider = edit_provider_id.value;
  const model_id = next_provider === "comfyui" ? COMFYUI_MODEL_ID : edit_model_id.value.trim();
  if (display_name === "" || model_id === "") {
    edit_save_error.value = t("errors.validation_required");
    return;
  }
  const next_default_url = default_base_url(next_provider);
  const base_url =
    next_default_url === null || profile.base_url === default_base_url(profile.provider_id)
      ? next_default_url
      : (profile.base_url ?? next_default_url);
  edit_save_pending.value = true;
  edit_save_error.value = null;
  try {
    await props.controller.save_provider_profile({
      id: profile.id,
      provider_id: next_provider,
      display_name,
      model_id,
      workflow_id: next_provider === "comfyui" ? edit_workflow_id.value : null,
      base_url,
      updated_at: new Date().toISOString(),
      ...(next_provider === "comfyui" && profile.comfyui_defaults
        ? { comfyui_defaults: profile.comfyui_defaults }
        : {}),
    });
    toast_store?.success(t("settings.saved"));
  } catch (error) {
    if (selected_id.value === profile.id) {
      edit_save_error.value = t("settings.save_failed", { reason: error_label(t, error) });
    }
  } finally {
    edit_save_pending.value = false;
  }
}

function handle_provider_type_change(value: string): void {
  const next = value as ProviderId;
  const saved = selected_profile.value;
  edit_provider_id.value = next;
  edit_model_id.value =
    saved?.provider_id === next ? (saved.model_id ?? "") : default_model_for(next);
}

/* Connection test results, shown beside the button that started the test */
type TestPlace = "list" | "editor";
interface TestResult {
  readonly place: TestPlace;
  readonly ok: boolean;
  readonly label: string;
  /** A saved change to the profile makes the result out of date. */
  readonly profile_updated_at: string;
}
const testing_ids = ref<ReadonlySet<Uuid>>(new Set());
const test_results = ref<ReadonlyMap<Uuid, TestResult>>(new Map());

function test_result(profile: ProviderProfileSummary, place: TestPlace): TestResult | null {
  const result = test_results.value.get(profile.id);
  return result?.place === place && result.profile_updated_at === profile.updated_at
    ? result
    : null;
}

async function connection_test_outcome(
  profile_id: Uuid,
): Promise<Pick<TestResult, "ok" | "label">> {
  const failed = (reason: string) => ({
    ok: false,
    label: t("settings.provider_profiles.connection_test_failed", { reason }),
  });
  try {
    const result = await props.controller.test_provider_profile_connection(profile_id);
    return result.status === "success"
      ? {
          ok: true,
          label: `${t("status.success")} · ${t("settings.provider_profiles.connection_test_latency", { ms: result.latency_ms })}`,
        }
      : failed(error_label(t, result.error.code));
  } catch (error) {
    return failed(error_label(t, error));
  }
}

async function run_connection_test(
  profile: ProviderProfileSummary,
  place: TestPlace,
): Promise<void> {
  testing_ids.value = new Set([...testing_ids.value, profile.id]);
  const cleared = new Map(test_results.value);
  cleared.delete(profile.id);
  test_results.value = cleared;
  const outcome = await connection_test_outcome(profile.id);
  test_results.value = new Map([
    ...test_results.value,
    [profile.id, { ...outcome, place, profile_updated_at: profile.updated_at }],
  ]);
  testing_ids.value = new Set([...testing_ids.value].filter((id) => id !== profile.id));
}

/* Duplicate profile */
const duplicate_pending = ref(false);

async function duplicate_profile(profile: ProviderProfileSummary): Promise<void> {
  if (duplicate_pending.value) {
    return;
  }
  duplicate_pending.value = true;
  try {
    const copy = await props.controller.duplicate_provider_profile(
      profile.id,
      t("common.labels.copy_name", { name: profile.display_name }),
    );
    selected_id.value = copy.id;
    toast_store?.success(t("assets.duplicated_toast", { name: profile.display_name }));
  } catch (error) {
    toast_store?.error(error_label(t, error));
  } finally {
    duplicate_pending.value = false;
  }
}

/* Delete with Undo toast (or ConfirmDialog fallback when Pinia is absent) */
const remove_target = ref<ProviderProfileSummary | null>(null);
const remove_pending = ref(false);

function request_remove(profile: ProviderProfileSummary): void {
  if (toast_store !== null && providers_store !== null) {
    providers_store.set_pending_removal(profile.id, true);
    toast_store.defer_deletion({
      subject: { label: profile.display_name, count: 1 },
      commit: () => providers_store.remove(profile.id),
      restore: () => {
        providers_store.set_pending_removal(profile.id, false);
        selected_id.value = profile.id;
      },
    });
    return;
  }
  remove_target.value = profile;
}

async function confirm_remove(): Promise<void> {
  const target = remove_target.value;
  if (!target || remove_pending.value) {
    return;
  }
  remove_pending.value = true;
  try {
    await props.controller.remove_provider_profile(target.id);
    remove_target.value = null;
  } finally {
    remove_pending.value = false;
  }
}

/* Add New Provider Dialog */
interface AddDraft {
  readonly id: Uuid;
  provider_id: ProviderId;
  display_name: string;
  model_id: string;
  workflow_id: string;
  base_url: string;
}

const add_dialog_open = ref(false);
const add_draft = ref<AddDraft | null>(null);
const add_pending = ref(false);
const add_error = ref<string | null>(null);

const add_is_local = computed(
  () => add_draft.value?.provider_id === "sd_webui" || add_draft.value?.provider_id === "comfyui",
);

const add_model_suggestions = computed(() =>
  add_draft.value === null ? [] : known_models_for(add_draft.value.provider_id),
);

function open_add_dialog(): void {
  add_draft.value = {
    id: crypto.randomUUID(),
    provider_id: "novelai",
    display_name: "",
    model_id: DEFAULT_NOVELAI_MODEL_ID,
    workflow_id: props.workflows[0]?.id ?? "",
    base_url: DEFAULT_SD_WEBUI_URL,
  };
  add_error.value = null;
  add_dialog_open.value = true;
}

function close_add_dialog(): void {
  add_dialog_open.value = false;
  add_draft.value = null;
  add_error.value = null;
}

function set_add_provider(value: string): void {
  if (!add_draft.value) {
    return;
  }
  const provider_id = value as ProviderId;
  add_draft.value.provider_id = provider_id;
  add_draft.value.model_id = default_model_for(provider_id);
  add_draft.value.base_url = provider_id === "comfyui" ? DEFAULT_COMFYUI_URL : DEFAULT_SD_WEBUI_URL;
  if (provider_id === "comfyui" && add_draft.value.workflow_id === "") {
    add_draft.value.workflow_id = props.workflows[0]?.id ?? "";
  }
}

function http_origin(value: string): string | null {
  try {
    return normalize_http_origin(value.trim());
  } catch {
    return null;
  }
}

async function submit_add_draft(): Promise<void> {
  const current = add_draft.value;
  if (!current || add_pending.value) {
    return;
  }
  const display_name = current.display_name.trim();
  const model_id = current.provider_id === "comfyui" ? COMFYUI_MODEL_ID : current.model_id.trim();
  const workflow_id =
    current.provider_id === "comfyui" ? UuidSchema.safeParse(current.workflow_id.trim()) : null;
  if (
    display_name.length === 0 ||
    model_id.length === 0 ||
    (current.provider_id === "comfyui" && workflow_id?.success !== true)
  ) {
    add_error.value = t("errors.validation_required");
    return;
  }
  const base_url = add_is_local.value ? http_origin(current.base_url) : null;
  if (add_is_local.value && base_url === null) {
    add_error.value = t("settings.provider_profiles.base_url_invalid");
    return;
  }
  add_pending.value = true;
  add_error.value = null;
  try {
    const created = await props.controller.save_provider_profile({
      id: current.id,
      provider_id: current.provider_id,
      display_name,
      model_id,
      workflow_id:
        current.provider_id === "comfyui" && workflow_id?.success === true
          ? workflow_id.data
          : null,
      base_url,
      updated_at: new Date().toISOString(),
    });
    selected_id.value = created.id;
    close_add_dialog();
  } catch (error) {
    add_error.value = t("settings.save_failed", { reason: error_label(t, error) });
  } finally {
    add_pending.value = false;
  }
}

/* Credential Dialog */
const credential_target = ref<ProviderProfileSummary | null>(null);
const credential_value = ref("");
const credential_pending = ref(false);
const credential_error = ref<string | null>(null);

function open_credential_dialog(profile: ProviderProfileSummary): void {
  credential_target.value = profile;
  credential_value.value = "";
  credential_error.value = null;
}

function close_credential_dialog(): void {
  credential_target.value = null;
  credential_value.value = "";
  credential_error.value = null;
}

async function submit_credential(): Promise<void> {
  const target = credential_target.value;
  if (!target || credential_pending.value) {
    return;
  }
  if (credential_value.value.trim().length === 0) {
    credential_error.value = t("errors.validation_required");
    return;
  }
  credential_pending.value = true;
  credential_error.value = null;
  try {
    await props.controller.set_provider_profile_credential(target.id, credential_value.value);
    close_credential_dialog();
    toast_store?.success(t("settings.provider_profiles.credential_set"));
  } catch (error) {
    credential_error.value = error_label(t, error);
  } finally {
    credential_pending.value = false;
  }
}

const clear_credential_pending = ref(false);

async function clear_credential(profile: ProviderProfileSummary): Promise<void> {
  clear_credential_pending.value = true;
  clear_credential_error.value = null;
  try {
    await props.controller.clear_provider_profile_credential(profile.id);
    toast_store?.success(t("settings.provider_profiles.credential_cleared"));
  } catch (error) {
    if (selected_id.value === profile.id) {
      clear_credential_error.value = t("settings.provider_profiles.credential_clear_failed", {
        reason: error_label(t, error),
      });
    }
  } finally {
    clear_credential_pending.value = false;
  }
}

function activate_profile(profile: ProviderProfileSummary): void {
  select_profile(profile.id);
  void props.controller.set_active_provider_profile(profile.id);
}
</script>

<template>
  <div
    class="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[312px_minmax(0,1fr)]"
    data-testid="provider-profiles"
  >
    <!-- Left Card: Provider Profiles List -->
    <SectionCard
      :title="t('settings.provider_profiles.list_title')"
      :subtitle="t('settings.provider_profiles.list_meta', { count: profiles.length })"
    >
      <template #header-action>
        <AppButton
          :label="t('settings.provider_profiles.add_action')"
          :icon="Plus"
          variant="primary"
          size="xs"
          data-testid="add-provider-button"
          @click="leave_profile(open_add_dialog)"
        />
      </template>

      <div
        v-if="profiles.length === 0"
        class="iw-stack iw-stack--sm items-center rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-5 text-center"
        data-testid="settings-onboarding"
      >
        <div
          class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--iw-accent-soft)] text-[var(--iw-accent-text)]"
          aria-hidden="true"
        >
          <AppIcon :icon="Cable" :size="20" />
        </div>
        <p class="iw-badge iw-badge--accent iw-badge--pill m-0">
          {{ t("settings.onboarding.label") }}
        </p>
        <h3 class="iw-card-title m-0">{{ t("settings.onboarding.title") }}</h3>
        <p class="iw-hint m-0">{{ t("settings.onboarding.description") }}</p>
        <p class="iw-hint m-0">{{ t("settings.provider_profiles.empty_description") }}</p>
      </div>

      <div v-else class="flex flex-col gap-2.5">
        <div
          v-for="profile in profiles"
          :key="profile.id"
          role="button"
          tabindex="0"
          class="flex cursor-pointer flex-col gap-2.5 rounded-xl border p-3.5 transition-colors"
          :class="
            selected_id === profile.id
              ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
              : 'border-[var(--iw-border-soft)] bg-[var(--iw-sunken)] hover:border-[var(--iw-border-hover)] hover:bg-[var(--iw-raised)]'
          "
          data-testid="provider-profile-row"
          @click="select_profile(profile.id)"
          @keydown.enter.prevent="select_profile(profile.id)"
          @keydown.space.prevent="select_profile(profile.id)"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="truncate text-[14px] font-semibold text-[var(--iw-text)]">
              {{ profile.display_name }}
            </span>
            <span
              v-if="profile.id === activeProfileId"
              class="iw-badge iw-badge--accent iw-badge--pill shrink-0"
            >
              {{ t("settings.provider_profiles.active_badge") }}
            </span>
          </div>

          <div class="iw-row">
            <span class="iw-badge">{{ provider_type_label(t, profile.provider_id) }}</span>
            <span
              v-if="provider_requires_credential(profile.provider_id)"
              class="iw-badge"
              :class="profile.credential_reference ? 'iw-badge--success' : 'iw-badge--warning'"
            >
              {{
                profile.credential_reference
                  ? t("settings.provider_profiles.credential_set")
                  : t("settings.provider_profiles.credential_unset")
              }}
            </span>
            <span v-else class="iw-badge">{{ t("settings.provider_profiles.local_badge") }}</span>
          </div>

          <p
            v-if="test_result(profile, 'list')"
            class="m-0"
            :class="test_result(profile, 'list')?.ok ? 'iw-hint' : 'iw-field-error'"
            role="status"
            data-testid="profile-test-result"
          >
            {{ test_result(profile, "list")?.label }}
          </p>

          <div class="iw-mono truncate text-[12px] text-[var(--iw-text-muted)]">
            {{
              profile.provider_id === "comfyui"
                ? (profile.base_url ?? DEFAULT_COMFYUI_URL)
                : (profile.model_id ?? "")
            }}
          </div>

          <div class="iw-row pt-0.5" @click.stop>
            <AppButton
              v-if="profile.id !== activeProfileId"
              :label="t('settings.provider_profiles.set_active_action')"
              variant="soft"
              size="xs"
              @click="activate_profile(profile)"
            />
            <AppButton
              :label="t('settings.provider_profiles.connection_test_action')"
              variant="ghost"
              size="xs"
              :pending="testing_ids.has(profile.id)"
              :disabled="profile.id === selected_id && has_unsaved_changes"
              @click="void run_connection_test(profile, 'list')"
            />
            <AppButton
              :label="t('settings.provider_profiles.duplicate_action')"
              :icon="Copy"
              variant="ghost"
              size="xs"
              :disabled="duplicate_pending"
              @click="leave_profile(() => void duplicate_profile(profile))"
            />
            <AppButton
              :label="t('common.actions.delete')"
              :icon="Trash2"
              variant="destructive"
              size="xs"
              @click="request_remove(profile)"
            />
          </div>
        </div>
      </div>
    </SectionCard>

    <!-- Right Card: Active / Selected Provider Editor -->
    <SectionCard
      :title="selected_profile?.display_name ?? t('settings.sections.provider_profiles')"
      :subtitle="
        selected_profile
          ? provider_type_label(t, selected_profile.provider_id)
          : t('settings.provider_profiles.select_empty')
      "
      data-testid="provider-editor-card"
    >
      <template v-if="selected_profile" #header-action>
        <div class="iw-row">
          <AppButton
            v-if="selected_profile.id !== activeProfileId"
            :label="t('settings.provider_profiles.set_active_action')"
            variant="soft"
            size="sm"
            @click="activate_profile(selected_profile)"
          />
          <AppButton
            :label="t('settings.provider_profiles.connection_test_action')"
            :icon="Plug"
            variant="secondary"
            size="sm"
            :pending="testing_ids.has(selected_profile.id)"
            :disabled="has_unsaved_changes"
            data-testid="test-connection"
            @click="void run_connection_test(selected_profile, 'editor')"
          />
        </div>
      </template>

      <StateSurface
        v-if="selected_profile === null"
        status="empty"
        :empty-message="t('settings.provider_profiles.select_empty')"
        min-height="220px"
      />

      <template v-else>
        <p v-if="has_unsaved_changes" class="iw-hint m-0" data-testid="provider-unsaved-hint">
          {{ t("settings.provider_profiles.save_first_hint") }}
        </p>
        <p
          v-else-if="test_result(selected_profile, 'editor')"
          class="m-0"
          :class="test_result(selected_profile, 'editor')?.ok ? 'iw-hint' : 'iw-field-error'"
          role="status"
          data-testid="profile-test-result"
        >
          {{ test_result(selected_profile, "editor")?.label }}
        </p>

        <div class="iw-grid-2">
          <FieldGroup :label="t('common.labels.name')" required>
            <template #default="{ fieldId, describedBy }">
              <AppInput
                :id="fieldId"
                v-model="edit_name"
                :described-by="describedBy"
                data-testid="provider-edit-name-input"
              />
            </template>
          </FieldGroup>

          <FieldGroup :label="t('settings.provider_profiles.provider_label')" required>
            <template #default="{ fieldId }">
              <AppSelect
                :id="fieldId"
                :model-value="edit_provider_id"
                :options="provider_options"
                :placeholder="t('settings.provider_profiles.provider_label')"
                @update:model-value="handle_provider_type_change"
              />
            </template>
          </FieldGroup>
        </div>

        <FieldGroup
          v-if="edit_provider_id !== 'comfyui'"
          :label="t('settings.provider_profiles.model_label')"
          :hint="
            selected_catalog
              ? `${t('settings.provider_profiles.model_combobox_hint')} (${t('settings.provider_profiles.models_synced_hint', { count: selected_catalog.models.length })})`
              : t('settings.provider_profiles.model_combobox_hint')
          "
          :error="refresh_error"
          required
        >
          <template #default="{ fieldId, describedBy }">
            <div class="iw-row">
              <input
                :id="fieldId"
                v-model="edit_model_id"
                :list="`iw-models-${selected_profile.id}`"
                type="text"
                :aria-describedby="describedBy"
                class="iw-input iw-mono min-w-[180px] flex-1"
                data-testid="provider-model-input"
              />
              <datalist :id="`iw-models-${selected_profile.id}`">
                <option
                  v-for="model_option in selected_model_suggestions"
                  :key="model_option"
                  :value="model_option"
                />
              </datalist>
              <AppButton
                :label="t('settings.provider_profiles.refresh_models_action')"
                :icon="RefreshCw"
                variant="soft"
                size="sm"
                :pending="refreshing_models.has(selected_profile.id)"
                :disabled="has_unsaved_changes"
                data-testid="refresh-server-models"
                @click="void refresh_server_models(selected_profile)"
              />
            </div>
          </template>
        </FieldGroup>

        <div class="iw-row iw-row--between">
          <p v-if="workflow_missing" class="iw-field-error m-0" role="alert">
            {{ t("settings.provider_profiles.comfyui.no_workflows") }}
          </p>
          <p v-else-if="edit_save_error" class="iw-field-error m-0" role="alert">
            {{ edit_save_error }}
          </p>
          <span v-else />
          <AppButton
            :label="t('settings.provider_profiles.save_profile_action')"
            :icon="Check"
            variant="soft"
            size="xs"
            :pending="edit_save_pending"
            :disabled="workflow_missing"
            data-testid="save-provider-header"
            @click="void save_selected_header()"
          />
        </div>

        <!-- Credential bar for cloud providers -->
        <div
          v-if="provider_requires_credential(selected_profile.provider_id)"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-4 py-3"
        >
          <div class="iw-row">
            <AppIcon :icon="KeyRound" :size="15" class="text-[var(--iw-accent-text)]" />
            <span class="text-[13px] font-medium text-[var(--iw-text)]">
              {{ t("settings.provider_profiles.credential_label") }}
            </span>
            <span
              class="iw-badge"
              :class="
                selected_profile.credential_reference ? 'iw-badge--success' : 'iw-badge--warning'
              "
            >
              {{
                selected_profile.credential_reference
                  ? t("settings.provider_profiles.credential_set")
                  : t("settings.provider_profiles.credential_unset")
              }}
            </span>
          </div>
          <div class="iw-row">
            <AppButton
              :label="
                selected_profile.credential_reference
                  ? t('settings.provider_profiles.update_credential_action')
                  : t('settings.provider_profiles.set_credential_action')
              "
              variant="soft"
              size="xs"
              data-testid="set-credential-button"
              @click="open_credential_dialog(selected_profile)"
            />
            <AppButton
              v-if="selected_profile.credential_reference !== null"
              :label="t('settings.provider_profiles.clear_credential_action')"
              variant="ghost"
              size="xs"
              :pending="clear_credential_pending"
              data-testid="clear-credential-button"
              @click="void clear_credential(selected_profile)"
            />
          </div>
          <p v-if="clear_credential_error" class="iw-field-error m-0 basis-full" role="alert">
            {{ clear_credential_error }}
          </p>
        </div>

        <!-- Quality & Undesired Content Prompt Tag Chips -->
        <div class="iw-field">
          <span class="iw-label">{{ t("settings.provider_profiles.prompt_tags_label") }}</span>
          <div class="iw-row">
            <PromptTagChips :port="prompt_tags_port(selected_profile)" kind="quality" />
            <PromptTagChips :port="prompt_tags_port(selected_profile)" kind="undesired_content" />
          </div>
        </div>

        <hr class="iw-divider" />

        <!-- Dedicated Provider-Specific Parameter Panels (ALL 5 Providers) -->
        <NovelAiSettings
          v-if="selected_profile.provider_id === 'novelai'"
          ref="provider_form"
          :key="selected_profile.id"
          :profile="selected_profile"
          :vibes="vibes"
          :controller="controller"
          embedded
        />
        <SdWebUiSettings
          v-else-if="selected_profile.provider_id === 'sd_webui'"
          ref="provider_form"
          :key="selected_profile.id"
          :profile="selected_profile"
          :catalog="selected_catalog"
          :controller="controller"
          @update:address-changed="address_changed = $event"
        />
        <ComfyUiSettings
          v-else-if="selected_profile.provider_id === 'comfyui'"
          ref="provider_form"
          :key="selected_profile.id"
          :profile="selected_profile"
          :workflows="workflows"
          :controller="controller"
          @update:address-changed="address_changed = $event"
        />
        <OpenAiImageSettings
          v-else-if="selected_profile.provider_id === 'openai_image'"
          ref="provider_form"
          :key="selected_profile.id"
          :profile="selected_profile"
          :controller="controller"
        />
        <GoogleImageSettings
          v-else-if="selected_profile.provider_id === 'google_image'"
          ref="provider_form"
          :key="selected_profile.id"
          :profile="selected_profile"
          :controller="controller"
        />
      </template>
    </SectionCard>

    <!-- Dialog 1: Add New Provider Profile -->
    <AppDialog
      :open="add_dialog_open"
      :title="t('settings.provider_profiles.dialog_add_title')"
      :close-label="t('common.actions.close')"
      @update:open="(open) => !open && close_add_dialog()"
    >
      <div v-if="add_draft" class="iw-stack iw-stack--sm">
        <div class="iw-grid-2">
          <FieldGroup :label="t('common.labels.name')" required>
            <template #default="{ fieldId, describedBy }">
              <AppInput
                :id="fieldId"
                v-model="add_draft.display_name"
                :described-by="describedBy"
                data-testid="new-provider-name-input"
              />
            </template>
          </FieldGroup>
          <FieldGroup :label="t('settings.provider_profiles.provider_label')" required>
            <template #default="{ fieldId }">
              <AppSelect
                :id="fieldId"
                :model-value="add_draft.provider_id"
                :options="provider_options"
                :placeholder="t('settings.provider_profiles.provider_label')"
                @update:model-value="set_add_provider"
              />
            </template>
          </FieldGroup>
        </div>

        <FieldGroup
          v-if="add_draft.provider_id !== 'comfyui'"
          :label="t('settings.provider_profiles.model_label')"
          :hint="t('settings.provider_profiles.model_combobox_hint')"
          required
        >
          <template #default="{ fieldId, describedBy }">
            <input
              :id="fieldId"
              v-model="add_draft.model_id"
              list="iw-new-provider-models"
              type="text"
              :aria-describedby="describedBy"
              class="iw-input iw-mono"
              data-testid="new-provider-model-input"
            />
            <datalist id="iw-new-provider-models">
              <option v-for="item in add_model_suggestions" :key="item" :value="item" />
            </datalist>
          </template>
        </FieldGroup>

        <FieldGroup
          v-if="add_is_local"
          :label="t('settings.provider_profiles.base_url_label')"
          :hint="
            add_draft.provider_id === 'comfyui'
              ? t('settings.provider_profiles.base_url_hint_comfyui')
              : t('settings.provider_profiles.base_url_hint_sd_webui')
          "
          required
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="add_draft.base_url"
              type="url"
              :described-by="describedBy"
              data-testid="new-provider-base-url-input"
            />
          </template>
        </FieldGroup>

        <FieldGroup
          v-if="add_draft.provider_id === 'comfyui'"
          :label="t('settings.provider_profiles.workflow_label')"
          :hint="
            workflow_options.length === 0
              ? t('settings.provider_profiles.comfyui.no_workflows')
              : undefined
          "
          required
        >
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              v-model="add_draft.workflow_id"
              :options="workflow_options"
              :placeholder="t('settings.provider_profiles.workflow_label')"
            />
          </template>
        </FieldGroup>

        <p v-if="add_error" class="iw-field-error m-0" role="alert">{{ add_error }}</p>
      </div>

      <template #footer>
        <AppButton
          :label="t('common.actions.cancel')"
          variant="ghost"
          size="sm"
          @click="close_add_dialog"
        />
        <AppButton
          :label="t('common.actions.save')"
          variant="primary"
          size="sm"
          :pending="add_pending"
          @click="void submit_add_draft()"
        />
      </template>
    </AppDialog>

    <!-- Dialog 2: Set Provider API Key -->
    <AppDialog
      :open="credential_target !== null"
      :title="
        t('settings.provider_profiles.credential_dialog_title', {
          name: credential_target?.display_name ?? '',
        })
      "
      :description="t('settings.provider_profiles.credential_dialog_description')"
      :close-label="t('common.actions.close')"
      size="sm"
      @update:open="(open) => !open && close_credential_dialog()"
    >
      <FieldGroup
        :label="t('settings.provider_profiles.credential_label')"
        :error="credential_error"
        required
      >
        <template #default="{ fieldId, describedBy }">
          <AppInput
            :id="fieldId"
            v-model="credential_value"
            type="password"
            autocomplete="new-password"
            :described-by="describedBy"
            data-testid="provider-credential-input"
          />
        </template>
      </FieldGroup>

      <template #footer>
        <AppButton
          :label="t('common.actions.cancel')"
          variant="ghost"
          size="sm"
          @click="close_credential_dialog"
        />
        <AppButton
          :label="t('common.actions.save')"
          variant="primary"
          size="sm"
          :pending="credential_pending"
          @click="void submit_credential()"
        />
      </template>
    </AppDialog>

    <ConfirmDialog
      :open="discard_action !== null"
      :title="t('confirmations.discard_unsaved.title')"
      :description="t('confirmations.discard_unsaved.description')"
      :confirm-label="t('confirmations.discard_unsaved.discard_action')"
      :cancel-label="t('confirmations.discard_unsaved.stay_action')"
      @update:open="(open) => !open && (discard_action = null)"
      @confirm="confirm_discard"
    />

    <!-- Fallback ConfirmDialog when Pinia ToastStore is unavailable -->
    <ConfirmDialog
      :open="remove_target !== null"
      :title="
        t('settings.provider_profiles.remove_confirm_title', {
          name: remove_target?.display_name ?? '',
        })
      "
      :description="t('settings.provider_profiles.remove_confirm_description')"
      :confirm-label="t('confirmations.destructive.default_confirm_action')"
      :cancel-label="t('confirmations.destructive.default_cancel_action')"
      :pending="remove_pending"
      @update:open="(open) => !open && (remove_target = null)"
      @confirm="void confirm_remove()"
    />
  </div>
</template>
