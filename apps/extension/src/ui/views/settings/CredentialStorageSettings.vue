<script setup lang="ts">
import type { CredentialStorageMode, TavernCanvasSettings } from "@tavern-canvas/contracts";
import { KeyRound, Lock, ShieldCheck, Unlock } from "lucide-vue-next";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import {
  BROWSER_SECRET_MINIMUM_PASSPHRASE_LENGTH,
  type BrowserSecretVaultStatus,
} from "../../../storage/browser_secret_vault.js";
import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { ProviderProfileSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";

const props = withDefaults(
  defineProps<{
    readonly settings: TavernCanvasSettings | null;
    readonly vaultStatus: BrowserSecretVaultStatus;
    readonly profiles?: readonly ProviderProfileSummary[];
    readonly controller: StudioController;
  }>(),
  {
    profiles: () => [],
  },
);

const { t } = useI18n();
const passphrase = ref("");
const confirmation = ref("");
const pending = ref(false);
const error = ref<string | null>(null);
const reset_open = ref(false);

const mode_options = computed(() => [
  { value: "browser_device", label: t("settings.credential_storage.modes.browser_device") },
  {
    value: "browser_encrypted",
    label: t("settings.credential_storage.modes.browser_encrypted"),
  },
  { value: "host", label: t("settings.credential_storage.modes.host") },
]);

const mode = computed<string>({
  get: () => props.settings?.credential_storage_mode ?? "browser_device",
  set: (value) => {
    error.value = null;
    void props.controller
      .update_settings({ credential_storage_mode: value as CredentialStorageMode })
      .catch(() => {
        error.value = t("errors.unexpected");
      });
  },
});

const status_label = computed(() => {
  const count = { count: props.vaultStatus.secret_count };
  switch (props.vaultStatus.state) {
    case "unavailable":
      return t("settings.credential_storage.states.unavailable", count);
    case "error":
      return t("settings.credential_storage.states.error", count);
    case "uninitialized":
      return t("settings.credential_storage.states.uninitialized", count);
    case "locked":
      return t("settings.credential_storage.states.locked", count);
    case "unlocked":
      return t("settings.credential_storage.states.unlocked", count);
  }
});

const header_badge = computed<{ readonly label: string; readonly tone: string }>(() => {
  if (mode.value === "browser_device") {
    return {
      label: t("settings.credential_storage.device_ready_badge"),
      tone: "iw-badge--success",
    };
  }
  if (mode.value === "host") {
    return {
      label: t("settings.credential_storage.host_managed_badge"),
      tone: "iw-badge--accent",
    };
  }
  const tone =
    props.vaultStatus.state === "unlocked"
      ? "iw-badge--success"
      : props.vaultStatus.state === "locked"
        ? "iw-badge--warning"
        : props.vaultStatus.state === "error" || props.vaultStatus.state === "unavailable"
          ? "iw-badge--error"
          : "";
  return { label: status_label.value, tone };
});

const vault_failure_message = computed(() =>
  props.vaultStatus.state === "error"
    ? t("settings.credential_storage.error")
    : t("settings.credential_storage.unavailable"),
);

const cloud_inventory = computed(() =>
  props.profiles
    .filter(
      (profile) =>
        profile.provider_id === "novelai" ||
        profile.provider_id === "openai_image" ||
        profile.provider_id === "google_image",
    )
    .map((profile) => ({
      id: profile.id,
      name: profile.display_name,
      configured: profile.credential_reference !== null,
    })),
);

function clear_inputs(): void {
  passphrase.value = "";
  confirmation.value = "";
}

function validate_passphrase(require_confirmation: boolean): boolean {
  if (passphrase.value.length < BROWSER_SECRET_MINIMUM_PASSPHRASE_LENGTH) {
    error.value = t("settings.credential_storage.passphrase_too_short", {
      count: BROWSER_SECRET_MINIMUM_PASSPHRASE_LENGTH,
    });
    return false;
  }
  if (require_confirmation && passphrase.value !== confirmation.value) {
    error.value = t("settings.credential_storage.passphrase_mismatch");
    return false;
  }
  return true;
}

function vault_error_message(reason: unknown): string {
  if (
    typeof reason === "object" &&
    reason !== null &&
    "code" in reason &&
    Reflect.get(reason, "code") === "invalid_passphrase"
  ) {
    return t("settings.credential_storage.invalid_passphrase");
  }
  return t("errors.unexpected");
}

async function initialize_vault(): Promise<void> {
  if (pending.value || !validate_passphrase(true)) {
    return;
  }
  pending.value = true;
  error.value = null;
  try {
    await props.controller.initialize_browser_secret_vault(passphrase.value);
    await props.controller.update_settings({ credential_storage_mode: "browser_encrypted" });
    clear_inputs();
  } catch (reason) {
    error.value = vault_error_message(reason);
  } finally {
    pending.value = false;
  }
}

async function unlock_vault(): Promise<void> {
  if (pending.value || !validate_passphrase(false)) {
    return;
  }
  pending.value = true;
  error.value = null;
  try {
    await props.controller.unlock_browser_secret_vault(passphrase.value);
    clear_inputs();
  } catch (reason) {
    error.value = vault_error_message(reason);
  } finally {
    pending.value = false;
  }
}

async function lock_vault(): Promise<void> {
  if (pending.value) {
    return;
  }
  pending.value = true;
  error.value = null;
  try {
    await props.controller.lock_browser_secret_vault();
    clear_inputs();
  } catch {
    error.value = t("errors.unexpected");
  } finally {
    pending.value = false;
  }
}

async function reset_vault(): Promise<void> {
  if (pending.value) {
    return;
  }
  pending.value = true;
  error.value = null;
  try {
    await props.controller.reset_browser_secret_vault();
    reset_open.value = false;
    clear_inputs();
  } catch {
    error.value = t("errors.unexpected");
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <SectionCard
    :title="t('settings.sections.credential_storage')"
    :subtitle="t('settings.credential_storage.mode_hint')"
    data-testid="credential-storage-settings"
  >
    <template #header-action>
      <span class="iw-badge iw-badge--pill" :class="header_badge.tone">
        {{ header_badge.label }}
      </span>
    </template>

    <div class="iw-field">
      <span class="iw-label">{{ t("settings.credential_storage.mode_label") }}</span>
      <div class="max-w-full overflow-x-auto">
        <SegmentedControl
          v-model="mode"
          :options="mode_options"
          :label="t('settings.credential_storage.mode_label')"
          :disabled="settings === null"
        />
      </div>
    </div>

    <div
      v-if="mode === 'browser_device'"
      class="flex items-start gap-2.5 rounded-lg bg-[var(--iw-success-soft)] px-3.5 py-3 text-[13px] leading-relaxed text-[var(--iw-text)]"
    >
      <AppIcon :icon="ShieldCheck" :size="16" class="mt-0.5 shrink-0 text-[var(--iw-success)]" />
      <span>{{ t("settings.credential_storage.device_callout") }}</span>
    </div>

    <div
      v-else-if="mode === 'host'"
      class="flex items-start gap-2.5 rounded-lg bg-[var(--iw-accent-soft)] px-3.5 py-3 text-[13px] leading-relaxed text-[var(--iw-text-secondary)]"
    >
      <AppIcon :icon="KeyRound" :size="16" class="mt-0.5 shrink-0 text-[var(--iw-accent-text)]" />
      <span>{{ t("settings.credential_storage.host_callout") }}</span>
    </div>

    <div
      v-else
      class="iw-stack iw-stack--sm rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
    >
      <p
        v-if="vaultStatus.state === 'unavailable' || vaultStatus.state === 'error'"
        class="iw-field-error m-0"
        role="alert"
      >
        {{ vault_failure_message }}
      </p>

      <template v-else-if="vaultStatus.state === 'uninitialized'">
        <FieldGroup
          :label="t('settings.credential_storage.passphrase_label')"
          :hint="
            t('settings.credential_storage.passphrase_hint', {
              count: BROWSER_SECRET_MINIMUM_PASSPHRASE_LENGTH,
            })
          "
          required
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="passphrase"
              type="password"
              autocomplete="new-password"
              :described-by="describedBy"
              data-testid="browser-vault-passphrase"
            />
          </template>
        </FieldGroup>
        <FieldGroup :label="t('settings.credential_storage.confirm_passphrase_label')" required>
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="confirmation"
              type="password"
              autocomplete="new-password"
              :described-by="describedBy"
              data-testid="browser-vault-passphrase-confirmation"
            />
          </template>
        </FieldGroup>
        <div class="flex justify-end">
          <AppButton
            :label="t('settings.credential_storage.initialize_action')"
            variant="primary"
            size="sm"
            :pending="pending"
            @click="void initialize_vault()"
          />
        </div>
      </template>

      <template v-else-if="vaultStatus.state === 'locked'">
        <FieldGroup
          :label="t('settings.credential_storage.passphrase_label')"
          :hint="t('settings.credential_storage.unlock_hint')"
          required
        >
          <template #default="{ fieldId, describedBy }">
            <div class="iw-row">
              <div class="min-w-[160px] flex-1">
                <AppInput
                  :id="fieldId"
                  v-model="passphrase"
                  type="password"
                  autocomplete="current-password"
                  :described-by="describedBy"
                  data-testid="browser-vault-passphrase"
                  @keydown.enter="void unlock_vault()"
                />
              </div>
              <AppButton
                :label="t('settings.credential_storage.unlock_action')"
                :icon="Unlock"
                variant="primary"
                size="sm"
                :pending="pending"
                @click="void unlock_vault()"
              />
              <AppButton
                :label="t('settings.credential_storage.reset_action')"
                variant="destructive"
                size="sm"
                @click="reset_open = true"
              />
            </div>
          </template>
        </FieldGroup>
      </template>

      <div v-else class="iw-row iw-row--between">
        <div class="iw-row">
          <AppIcon :icon="Unlock" :size="15" class="text-[var(--iw-success)]" />
          <span class="text-[13px] font-medium text-[var(--iw-text)]">{{ status_label }}</span>
        </div>
        <div class="iw-row">
          <AppButton
            :label="t('settings.credential_storage.lock_action')"
            :icon="Lock"
            variant="soft"
            size="xs"
            :pending="pending"
            @click="void lock_vault()"
          />
          <AppButton
            :label="t('settings.credential_storage.reset_action')"
            variant="destructive"
            size="xs"
            @click="reset_open = true"
          />
        </div>
      </div>

      <p v-if="error" class="iw-field-error m-0" role="alert">{{ error }}</p>
    </div>

    <!-- Protected Credential Inventory (status only, zero plaintext or secret_reference strings) -->
    <div
      class="flex flex-col gap-2 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-4 py-3"
    >
      <span class="iw-label text-[12.5px]">{{
        t("settings.credential_storage.inventory_title")
      }}</span>
      <div class="flex flex-col divide-y divide-[var(--iw-hairline)]">
        <div
          v-for="item in cloud_inventory"
          :key="item.id"
          class="flex items-center justify-between gap-2 py-1.5 text-[12.5px]"
        >
          <span class="truncate text-[var(--iw-text-secondary)]">{{ item.name }}</span>
          <span class="iw-badge" :class="item.configured && 'iw-badge--success'">
            {{
              item.configured
                ? t("settings.credential_storage.inventory_protected")
                : t("settings.credential_storage.inventory_unset")
            }}
          </span>
        </div>
        <div class="flex items-center justify-between gap-2 py-1.5 text-[12.5px]">
          <span class="text-[var(--iw-text-secondary)]">
            {{ t("settings.credential_storage.inventory_deepl") }}
          </span>
          <span class="iw-badge iw-badge--accent">
            {{ t("settings.credential_storage.modes.host") }}
          </span>
        </div>
        <div class="flex items-center justify-between gap-2 py-1.5 text-[12.5px]">
          <span class="text-[var(--iw-text-secondary)]">
            {{ t("settings.credential_storage.inventory_hf") }}
          </span>
          <span
            class="iw-badge"
            :class="settings?.vocabulary_remote.token_saved && 'iw-badge--success'"
          >
            {{
              settings?.vocabulary_remote.token_saved
                ? t("settings.credential_storage.inventory_protected")
                : t("settings.credential_storage.inventory_unset")
            }}
          </span>
        </div>
      </div>
    </div>

    <ConfirmDialog
      :open="reset_open"
      :title="t('settings.credential_storage.reset_confirm_title')"
      :description="t('settings.credential_storage.reset_confirm_description')"
      :confirm-label="t('settings.credential_storage.reset_action')"
      :cancel-label="t('common.actions.cancel')"
      :pending="pending"
      @update:open="reset_open = $event"
      @confirm="void reset_vault()"
    />
  </SectionCard>
</template>
