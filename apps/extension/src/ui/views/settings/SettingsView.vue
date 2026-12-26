<script setup lang="ts">
import { ArrowRight, Image, Languages, Shield, Sparkles } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { type Component, computed, defineAsyncComponent, nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../../components/AppIcon.vue";
import AppTabs, { type AppTabItem } from "../../components/AppTabs.vue";
import PageHeader from "../../components/layout/PageHeader.vue";
import SplitWorkspace from "../../components/layout/SplitWorkspace.vue";
import type { SettingsSection, StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { useShellStore, useToastStore } from "../../stores/index.js";
import AppearanceSettings from "./AppearanceSettings.vue";
import CredentialStorageSettings from "./CredentialStorageSettings.vue";
import DataSettings from "./DataSettings.vue";
import IllustrationSettings from "./IllustrationSettings.vue";
import ProviderProfiles from "./ProviderProfiles.vue";
import TranslationSettings from "./TranslationSettings.vue";
import VocabularySourceSettings from "./VocabularySourceSettings.vue";

const DiagnosticsView = defineAsyncComponent(() => import("../diagnostics/DiagnosticsView.vue"));

const props = defineProps<{
  readonly state: StudioState;
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;
const shell_store = active_pinia !== undefined ? useShellStore(active_pinia) : null;

const SECTIONS: readonly SettingsSection[] = [
  "illustration",
  "providers",
  "translation",
  "general",
];

const SECTION_ICONS: Readonly<Record<SettingsSection, Component>> = {
  illustration: Sparkles,
  providers: Image,
  translation: Languages,
  general: Shield,
};

/** One literal translate call per section; tools/locale_check forbids dynamic keys. */
function section_label(item: SettingsSection): string {
  switch (item) {
    case "illustration":
      return t("settings.nav.illustration");
    case "providers":
      return t("settings.nav.providers");
    case "translation":
      return t("settings.nav.translation");
    case "general":
      return t("settings.nav.general");
  }
}

function section_subtitle(item: SettingsSection): string {
  switch (item) {
    case "illustration":
      return t("settings.rail.illustration_sub");
    case "providers":
      return t("settings.rail.providers_sub");
    case "translation":
      return t("settings.rail.translation_sub");
    case "general":
      return t("settings.rail.general_sub");
  }
}

function section_description(item: SettingsSection): string {
  switch (item) {
    case "illustration":
      return t("settings.pane.illustration");
    case "providers":
      return t("settings.pane.providers");
    case "translation":
      return t("settings.pane.translation");
    case "general":
      return t("settings.pane.general");
  }
}

const section = computed<SettingsSection>(() => props.state.settings_section);

const mobile_tabs = computed<readonly AppTabItem[]>(() =>
  SECTIONS.map((item) => ({
    value: item,
    label: section_label(item),
    icon: SECTION_ICONS[item],
    ...(item === "providers" ? { count: props.state.generation.profiles.length } : {}),
  })),
);

function select_section(value: string): void {
  if (
    value === "illustration" ||
    value === "providers" ||
    value === "translation" ||
    value === "general"
  ) {
    props.controller.set_settings_section(value);
  }
}

function open_library(): void {
  props.controller.set_settings_section("prompts");
}

watch(
  () => props.state.settings.update_command.status,
  (status, previous) => {
    if (status === "success" && previous === "pending") {
      toast_store?.push({
        id: "settings-autosaved",
        title: t("settings.saved"),
        tone: "success",
        duration_ms: 1800,
      });
    } else if (status === "error" && props.state.settings.update_command.status === "error") {
      toast_store?.error(
        t("settings.save_failed", { code: props.state.settings.update_command.failure.code }),
      );
    }
  },
);

const autosave_badge = computed<{ readonly label: string; readonly tone: string }>(() => {
  const status = props.state.settings.update_command.status;
  if (status === "pending") {
    return { label: t("settings.rail.saving"), tone: "iw-badge--accent" };
  }
  if (status === "error") {
    return { label: t("settings.rail.save_error"), tone: "iw-badge--error" };
  }
  return { label: t("settings.saved"), tone: "iw-badge--success" };
});

const illustration_summary_badge = computed(() => {
  const s = props.state.settings.settings;
  if (s === null) {
    return undefined;
  }
  return t("settings.illustration.summary_badge", {
    concurrency: s.global_concurrency,
    max: s.illustration.max_images_per_message,
  });
});

const total_asset_count = computed(() => {
  const records = props.state.assets.records;
  const asset_sum = Object.values(records).reduce((sum, list) => sum + list.length, 0);
  return asset_sum + props.state.prompt.presets.length;
});

const host_pointer_kib = computed(() => {
  const s = props.state.settings.settings;
  if (s === null) {
    return "0.40 KiB";
  }
  const pointer = {
    schema_version: s.schema_version,
    active_namespace: s.active_namespace,
    locale: s.locale,
    credential_storage_mode: s.credential_storage_mode,
    active_provider_profile_id: s.active_provider_profile_id,
    global_concurrency: s.global_concurrency,
    auto_generation_enabled: s.auto_generation_enabled,
    ui: s.ui,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(pointer)).byteLength;
  return `${(bytes / 1024).toFixed(2)} / 4 KiB`;
});

/* Scroll smoothly to Diagnostics when routed via legacy "diagnostics" anchor */
const diagnostics_anchor = ref<HTMLElement | null>(null);
watch(
  () => [section.value, shell_store?.settings_anchor] as const,
  async ([current_section, anchor]) => {
    if (current_section === "general" && anchor === "diagnostics") {
      await nextTick();
      const target = diagnostics_anchor.value;
      if (target !== null && typeof target.scrollIntoView === "function") {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      shell_store?.clear_settings_anchor();
    }
  },
  { immediate: true },
);
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col overflow-hidden" data-testid="settings-view">
    <!-- Mobile Horizontal Scrollable Section Tabs with Right-Edge Fade (<= 820px) -->
    <div class="w-full shrink-0 min-[821px]:hidden">
      <AppTabs
        :model-value="section"
        :items="mobile_tabs"
        :aria-label="t('nav.settings')"
        bar
        @update:model-value="select_section"
      />
    </div>

    <SplitWorkspace mode="nav-tabs" rail-width="compact" :rail-aria-label="t('nav.settings')">
      <template #rail>
        <div class="iw-rail-head">
          <div class="iw-rail-title-row">
            <span class="iw-rail-label">{{ t("settings.rail.label") }}</span>
            <span class="iw-badge iw-badge--pill" :class="autosave_badge.tone">
              <span class="iw-dot" />
              <span>{{ autosave_badge.label }}</span>
            </span>
          </div>
        </div>

        <nav class="iw-rail-body" :aria-label="t('nav.settings')">
          <button
            v-for="item in SECTIONS"
            :key="item"
            type="button"
            class="iw-rail-item"
            :class="item === section && 'is-active'"
            :aria-current="item === section ? 'page' : undefined"
            @click="select_section(item)"
          >
            <AppIcon :icon="SECTION_ICONS[item]" :size="16" />
            <span class="iw-rail-item-main">
              <span class="iw-rail-item-title">{{ section_label(item) }}</span>
              <span class="iw-rail-item-sub">{{ section_subtitle(item) }}</span>
            </span>
            <span v-if="item === 'providers'" class="iw-badge iw-badge--pill iw-num shrink-0">
              {{ state.generation.profiles.length }}
            </span>
          </button>
        </nav>

        <div class="iw-rail-foot">
          <div
            class="flex flex-col gap-1.5 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3 py-2.5 text-[12px] leading-snug text-[var(--iw-text-muted)]"
          >
            <span>{{ t("settings.rail.library_crosslink") }}</span>
            <button
              type="button"
              class="inline-flex items-center gap-1 self-start border-0 bg-transparent p-0 font-medium text-[var(--iw-accent-text)] hover:underline"
              @click="open_library"
            >
              <span>{{ t("settings.rail.open_library") }}</span>
              <AppIcon :icon="ArrowRight" :size="13" />
            </button>
          </div>
          <div class="flex items-center justify-between px-1 pt-0.5 text-[11.5px]">
            <span>{{ t("settings.rail.host_pointer_label") }}</span>
            <span class="iw-mono text-[var(--iw-accent-text)]">{{ host_pointer_kib }}</span>
          </div>
        </div>
      </template>

      <div class="iw-main-inner">
        <PageHeader
          :title="section_label(section)"
          :subtitle="section_description(section)"
          :badge="section === 'illustration' ? illustration_summary_badge : undefined"
          badge-variant="accent"
        />

        <p
          v-if="state.settings.update_command.status === 'error'"
          class="rounded-lg bg-[var(--iw-error-soft)] px-3.5 py-2.5 text-[13px] text-[var(--iw-error)]"
          role="alert"
          data-testid="settings-save-failed"
        >
          {{ t("settings.save_failed", { code: state.settings.update_command.failure.code }) }}
        </p>

        <!-- Section 1: Illustration & Analysis -->
        <IllustrationSettings
          v-if="section === 'illustration'"
          :settings="state.settings.settings"
          :prompt-presets="state.prompt.presets"
          :controller="controller"
        />

        <!-- Section 2: Providers (Aligned Twin Cards + All 5 Provider Parameter Panels) -->
        <ProviderProfiles
          v-else-if="section === 'providers'"
          :profiles="state.generation.profiles"
          :prompt-tag-presets="state.assets.records.prompt_tag"
          :workflows="state.assets.records.workflow"
          :vibes="state.assets.records.vibe"
          :active-profile-id="state.settings.settings?.active_provider_profile_id ?? null"
          :controller="controller"
        />

        <!-- Section 3: Translation, Glossary & Community Danbooru Vocabulary Sources -->
        <template v-else-if="section === 'translation'">
          <TranslationSettings :settings="state.settings.settings" :controller="controller" />
          <VocabularySourceSettings :settings="state.settings.settings" :controller="controller" />
        </template>

        <!-- Section 4: General, Credential Vault, Archive Backup & Diagnostics -->
        <template v-else>
          <div class="iw-grid-2">
            <AppearanceSettings :settings="state.settings.settings" :controller="controller" />
            <CredentialStorageSettings
              :settings="state.settings.settings"
              :vault-status="state.settings.browser_secret_vault"
              :profiles="state.generation.profiles"
              :controller="controller"
            />
          </div>

          <DataSettings
            :settings="state.settings.settings"
            :asset-count="total_asset_count"
            :gallery-count="state.gallery.records.length"
            :controller="controller"
          />

          <div id="settings-diagnostics-anchor" ref="diagnostics_anchor" class="iw-stack">
            <DiagnosticsView :state="state" :controller="controller" embedded />
          </div>
        </template>
      </div>
    </SplitWorkspace>
  </div>
</template>
