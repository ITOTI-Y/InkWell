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
import { computed, ref, watch } from "vue";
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
import { useProvidersStore, useToastStore } from "../../stores/index.js";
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

const hidden_ids = ref<ReadonlySet<Uuid>>(new Set());

const visible_profiles = computed(() =>
  props.profiles.filter((profile) => !hidden_ids.value.has(profile.id)),
);

const selected_id = ref<Uuid | null>(props.activeProfileId ?? props.profiles[0]?.id ?? null);

watch(
  visible_profiles,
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
  () => visible_profiles.value.find((profile) => profile.id === selected_id.value) ?? null,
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
    save: (profile_id, selection) => props.controller.save_prompt_tags(profile_id, selection),
  };
}

/* Inline header drafts for the selected profile */
const edit_name = ref("");
const edit_provider_id = ref<ProviderId>("novelai");
const edit_model_id = ref("");
const edit_save_pending = ref(false);
const edit_save_error = ref<string | null>(null);

watch(
  selected_profile,
  (profile) => {
    if (profile === null) {
      return;
    }
    edit_name.value = profile.display_name;
    edit_provider_id.value = profile.provider_id;
    edit_model_id.value = profile.model_id ?? "";
    edit_save_error.value = null;
  },
  { immediate: true },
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
  try {
    const catalog = await props.controller.list_provider_models(profile.id);
    local_catalogs.value = { ...local_catalogs.value, [profile.id]: catalog };
    toast_store?.success(
      t("settings.provider_profiles.models_refreshed_toast", { count: catalog.models.length }),
    );
  } catch {
    toast_store?.error(t("settings.provider_profiles.models_refresh_failed"));
  } finally {
    const done = new Set(refreshing_models.value);
    done.delete(profile.id);
    refreshing_models.value = done;
  }
}

async function save_selected_header(): Promise<void> {
  const profile = selected_profile.value;
  if (profile === null || edit_save_pending.value) {
    return;
  }
  const display_name = edit_name.value.trim();
  const next_provider = edit_provider_id.value;
  const model_id = next_provider === "comfyui" ? COMFYUI_MODEL_ID : edit_model_id.value.trim();
  if (display_name === "" || model_id === "") {
    edit_save_error.value = t("errors.validation_required");
    return;
  }
  const needs_url = next_provider === "sd_webui" || next_provider === "comfyui";
  const base_url = needs_url
    ? (profile.base_url ??
      (next_provider === "comfyui" ? DEFAULT_COMFYUI_URL : DEFAULT_SD_WEBUI_URL))
    : null;
  edit_save_pending.value = true;
  edit_save_error.value = null;
  try {
    await props.controller.save_provider_profile({
      id: profile.id,
      provider_id: next_provider,
      display_name,
      model_id,
      workflow_id: next_provider === "comfyui" ? (profile.workflow_id ?? null) : null,
      base_url,
      updated_at: new Date().toISOString(),
      ...(next_provider === "comfyui" && profile.comfyui_defaults
        ? { comfyui_defaults: profile.comfyui_defaults }
        : {}),
    });
    toast_store?.success(t("settings.saved"));
  } catch {
    edit_save_error.value = t("errors.unexpected");
    toast_store?.error(t("errors.unexpected"));
  } finally {
    edit_save_pending.value = false;
  }
}

function handle_provider_type_change(value: string): void {
  const next = value as ProviderId;
  edit_provider_id.value = next;
  edit_model_id.value = default_model_for(next);
}

/* Connection test state per profile */
const test_state = ref<
  Map<
    Uuid,
    { readonly pending: boolean; readonly ok: boolean | null; readonly label: string | null }
  >
>(new Map());

async function run_connection_test(profile: ProviderProfileSummary): Promise<void> {
  test_state.value.set(profile.id, { pending: true, ok: null, label: null });
  test_state.value = new Map(test_state.value);
  try {
    const result = await props.controller.test_provider_profile_connection(profile.id);
    if (result.status === "success") {
      const label = `${t("status.success")} · ${t("settings.provider_profiles.connection_test_latency", { ms: result.latency_ms })}`;
      test_state.value.set(profile.id, { pending: false, ok: true, label });
      toast_store?.success(`${profile.display_name}: ${label}`);
    } else {
      const label = t("settings.provider_profiles.connection_test_failed", {
        code: result.error.code,
      });
      test_state.value.set(profile.id, { pending: false, ok: false, label });
      toast_store?.error(`${profile.display_name}: ${label}`);
    }
  } catch {
    test_state.value.set(profile.id, { pending: false, ok: false, label: t("errors.unexpected") });
    toast_store?.error(t("errors.unexpected"));
  }
  test_state.value = new Map(test_state.value);
}

/* Duplicate profile */
async function duplicate_profile(profile: ProviderProfileSummary): Promise<void> {
  try {
    const copy = await props.controller.duplicate_provider_profile(profile.id);
    selected_id.value = copy.id;
    toast_store?.success(copy.display_name);
  } catch {
    toast_store?.error(t("errors.unexpected"));
  }
}

/* Delete with Undo toast (or ConfirmDialog fallback when Pinia is absent) */
const remove_target = ref<ProviderProfileSummary | null>(null);
const remove_pending = ref(false);

function request_remove(profile: ProviderProfileSummary): void {
  if (toast_store !== null) {
    const next_hidden = new Set(hidden_ids.value);
    next_hidden.add(profile.id);
    hidden_ids.value = next_hidden;
    toast_store.defer_deletion({
      subject: { label: profile.display_name, count: 1 },
      commit: async () => {
        await props.controller.remove_provider_profile(profile.id);
        const cleanup = new Set(hidden_ids.value);
        cleanup.delete(profile.id);
        hidden_ids.value = cleanup;
      },
      restore: () => {
        const restored = new Set(hidden_ids.value);
        restored.delete(profile.id);
        hidden_ids.value = restored;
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
  } catch {
    add_error.value = t("errors.unexpected");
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
  } catch {
    credential_error.value = t("settings.credential_storage.unlock_required");
  } finally {
    credential_pending.value = false;
    credential_value.value = "";
  }
}

async function clear_credential(profile: ProviderProfileSummary): Promise<void> {
  try {
    await props.controller.clear_provider_profile_credential(profile.id);
    toast_store?.info(t("settings.provider_profiles.credential_unset"));
  } catch {
    credential_target.value = profile;
    credential_value.value = "";
    credential_error.value = t("settings.credential_storage.unlock_required");
  }
}

function activate_profile(profile: ProviderProfileSummary): void {
  selected_id.value = profile.id;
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
      :subtitle="t('settings.provider_profiles.list_meta', { count: visible_profiles.length })"
    >
      <template #header-action>
        <AppButton
          :label="t('settings.provider_profiles.add_action')"
          :icon="Plus"
          variant="primary"
          size="xs"
          data-testid="add-provider-button"
          @click="open_add_dialog"
        />
      </template>

      <div
        v-if="visible_profiles.length === 0"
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
          v-for="profile in visible_profiles"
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
          @click="selected_id = profile.id"
          @keydown.enter.prevent="selected_id = profile.id"
          @keydown.space.prevent="selected_id = profile.id"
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
            <span
              v-if="test_state.get(profile.id)?.label"
              class="iw-badge iw-mono"
              :class="
                test_state.get(profile.id)?.ok === true
                  ? 'iw-badge--success'
                  : test_state.get(profile.id)?.ok === false
                    ? 'iw-badge--error'
                    : ''
              "
              data-testid="profile-test-result"
            >
              {{ test_state.get(profile.id)?.label }}
            </span>
          </div>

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
              :pending="test_state.get(profile.id)?.pending === true"
              @click="void run_connection_test(profile)"
            />
            <AppButton
              :label="t('settings.provider_profiles.duplicate_action')"
              :icon="Copy"
              variant="ghost"
              size="xs"
              @click="void duplicate_profile(profile)"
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
            :pending="test_state.get(selected_profile.id)?.pending === true"
            @click="void run_connection_test(selected_profile)"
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
                data-testid="refresh-server-models"
                @click="void refresh_server_models(selected_profile)"
              />
            </div>
          </template>
        </FieldGroup>

        <div class="iw-row iw-row--between">
          <p v-if="edit_save_error" class="iw-field-error m-0" role="alert">
            {{ edit_save_error }}
          </p>
          <span v-else />
          <AppButton
            :label="t('settings.provider_profiles.save_profile_action')"
            :icon="Check"
            variant="soft"
            size="xs"
            :pending="edit_save_pending"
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
              @click="void clear_credential(selected_profile)"
            />
          </div>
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
          :profile="selected_profile"
          :vibes="vibes"
          :controller="controller"
          embedded
        />
        <SdWebUiSettings
          v-else-if="selected_profile.provider_id === 'sd_webui'"
          :profile="selected_profile"
          :catalog="selected_catalog"
          :controller="controller"
        />
        <ComfyUiSettings
          v-else-if="selected_profile.provider_id === 'comfyui'"
          :profile="selected_profile"
          :workflows="workflows"
          :controller="controller"
        />
        <OpenAiImageSettings
          v-else-if="selected_profile.provider_id === 'openai_image'"
          :profile="selected_profile"
          :controller="controller"
        />
        <GoogleImageSettings
          v-else-if="selected_profile.provider_id === 'google_image'"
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
