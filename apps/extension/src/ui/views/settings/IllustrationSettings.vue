<script setup lang="ts">
import {
  DEFAULT_CUSTOM_PROMPT_TEMPLATES,
  DEFAULT_STRIP_SETTINGS,
  type AnalysisConnection,
  type CustomPromptTemplates,
  type IllustrationSettings,
  type StripSettings,
  type TavernCanvasSettings,
  type WorldInfoOverrides,
} from "@tavern-canvas/contracts";
import { ArrowRight, Check, RotateCcw } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";
import { useI18n } from "vue-i18n";

import {
  DEFAULT_OUTFIT_PREVIEW_COMPOSITION_PROMPT,
  DEFAULT_PROMPT_TEMPLATES,
  DEFAULT_REFERENCE_COMPOSITION_PROMPT,
  type PromptTemplateKey,
} from "../../../modules/illustration/default_prompt_templates.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppCollapsible from "../../components/AppCollapsible.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import AppSlider from "../../components/AppSlider.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import AppTabs, { type AppTabItem } from "../../components/AppTabs.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { PromptPresetSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useSettingsStore, useToastStore } from "../../stores/index.js";
import SizeSetSettings from "./SizeSetSettings.vue";

const props = defineProps<{
  readonly settings: TavernCanvasSettings | null;
  readonly promptPresets: readonly PromptPresetSummary[];
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;
const settings_store = useSettingsStore();

const CURRENT_PRESET = "in_use";
const NO_PROMPT_PRESET = "none";

const illustration = computed(() => props.settings?.illustration ?? null);
const world_info_overrides = computed(() => props.settings?.world_info_overrides ?? null);

function update(partial: Partial<TavernCanvasSettings>): void {
  void settings_store.update(partial);
}

function update_illustration(partial: Partial<IllustrationSettings>): void {
  void settings_store.update_illustration(partial);
}

function update_world_info_overrides(partial: Partial<WorldInfoOverrides>): void {
  void settings_store.update_world_info_overrides(partial);
}

const strip = computed(() => illustration.value?.strip ?? DEFAULT_STRIP_SETTINGS);

function update_strip(partial: Partial<StripSettings>): void {
  void settings_store.update(({ illustration: current }) => ({
    illustration: { ...current, strip: { ...current.strip, ...partial } },
  }));
}

const strip_style_options = computed(() => [
  { value: "strip", label: t("create.style.strip") },
  { value: "default", label: t("create.style.default") },
]);

const preset_name_draft = ref("");
const proxy_preset_draft = ref("");
const proxy_model_draft = ref("");
const custom_url_draft = ref("");
const custom_model_draft = ref("");
const wardrobe_model_draft = ref("");
const analysis_guidance_draft = ref("");
const wardrobe_guidance_draft = ref("");
const ref_composition_draft = ref("");
const outfit_composition_draft = ref("");
const strip_style_draft = ref("");
const strip_no_text_draft = ref("");

/** Follows one stored value, so saving another setting leaves text that is still being typed alone. */
function follow_stored(draft: Ref<string>, stored: () => string | undefined): void {
  watch(
    stored,
    (value) => {
      if (value !== undefined) {
        draft.value = value;
      }
    },
    { immediate: true },
  );
}

const stored_proxy = computed(() => {
  const connection = illustration.value?.connection;
  return connection?.kind === "proxy_preset" ? connection : null;
});
const stored_custom = computed(() => {
  const connection = illustration.value?.connection;
  return connection?.kind === "custom" ? connection : null;
});

follow_stored(preset_name_draft, () => {
  const name = illustration.value?.preset_name;
  return name === CURRENT_PRESET ? "" : name;
});
follow_stored(wardrobe_model_draft, () =>
  illustration.value === null ? undefined : (illustration.value.wardrobe_model ?? ""),
);
follow_stored(analysis_guidance_draft, () => illustration.value?.analysis_guidance);
follow_stored(wardrobe_guidance_draft, () => illustration.value?.wardrobe_guidance);
follow_stored(ref_composition_draft, () => illustration.value?.reference_composition_prompt);
follow_stored(
  outfit_composition_draft,
  () => illustration.value?.outfit_preview_composition_prompt,
);
follow_stored(strip_style_draft, () => strip.value.style_tags);
follow_stored(strip_no_text_draft, () => strip.value.no_text_tags);
follow_stored(proxy_preset_draft, () => stored_proxy.value?.proxy_preset);
follow_stored(proxy_model_draft, () =>
  stored_proxy.value === null ? undefined : (stored_proxy.value.model ?? ""),
);
follow_stored(custom_url_draft, () => stored_custom.value?.api_url);
follow_stored(custom_model_draft, () => stored_custom.value?.model);

type TextField =
  | "preset_name"
  | "wardrobe_model"
  | "analysis_guidance"
  | "wardrobe_guidance"
  | "reference_composition_prompt"
  | "outfit_preview_composition_prompt";

function save_text(field: TextField, text: string): void {
  const trimmed = text.trim();
  const value =
    field === "wardrobe_model"
      ? trimmed || null
      : field === "preset_name"
        ? trimmed || CURRENT_PRESET
        : trimmed;
  if (value !== illustration.value?.[field]) {
    update_illustration({ [field]: value });
  }
}

function save_strip_text(field: "style_tags" | "no_text_tags", text: string): void {
  if (text !== strip.value[field]) {
    update_strip({ [field]: text });
  }
}

onBeforeUnmount(() => {
  save_strip_text("style_tags", strip_style_draft.value);
  save_strip_text("no_text_tags", strip_no_text_draft.value);
});

const connection_options = computed(() => [
  { value: "current", label: t("settings.illustration.connection_current") },
  { value: "proxy_preset", label: t("settings.illustration.connection_proxy_preset") },
  { value: "custom", label: t("settings.illustration.connection_custom") },
]);

function proxy_connection(): AnalysisConnection | null {
  const proxy_preset = proxy_preset_draft.value.trim();
  if (proxy_preset === "") {
    return null;
  }
  const model = proxy_model_draft.value.trim();
  return { kind: "proxy_preset", proxy_preset, model: model === "" ? null : model };
}

function custom_connection(): AnalysisConnection | null {
  const api_url = custom_url_draft.value.trim();
  const model = custom_model_draft.value.trim();
  if (model === "" || !URL.canParse(api_url) || !/^https?:$/u.test(new URL(api_url).protocol)) {
    return null;
  }
  return { kind: "custom", api_url, model };
}

const connection_kind = ref(illustration.value?.connection.kind ?? "current");
watch(
  () => illustration.value?.connection.kind,
  (kind) => {
    if (kind !== undefined) {
      connection_kind.value = kind;
    }
  },
);

const custom_invalid = computed(
  () => connection_kind.value === "custom" && custom_connection() === null,
);
const proxy_invalid = computed(
  () => connection_kind.value === "proxy_preset" && proxy_connection() === null,
);

function same_connection(left: AnalysisConnection, right: AnalysisConnection): boolean {
  switch (left.kind) {
    case "current":
      return right.kind === "current";
    case "proxy_preset":
      return (
        right.kind === "proxy_preset" &&
        left.proxy_preset === right.proxy_preset &&
        left.model === right.model
      );
    case "custom":
      return (
        right.kind === "custom" && left.api_url === right.api_url && left.model === right.model
      );
  }
}

function save_connection(connection: AnalysisConnection | null): void {
  const stored = illustration.value?.connection;
  if (connection !== null && stored !== undefined && !same_connection(connection, stored)) {
    update_illustration({ connection });
  }
}

function set_connection_kind(value: string): void {
  if (value === "current") {
    connection_kind.value = "current";
    save_connection({ kind: "current" });
  } else if (value === "proxy_preset") {
    connection_kind.value = "proxy_preset";
    save_connection(proxy_connection());
  } else if (value === "custom") {
    connection_kind.value = "custom";
    save_connection(custom_connection());
  }
}

const key_draft = ref("");
const key_pending = ref<"save" | "clear" | null>(null);
const key_error = ref<string | null>(null);

async function save_key(): Promise<void> {
  const value = key_draft.value.trim();
  if (value === "") {
    return;
  }
  key_pending.value = "save";
  key_error.value = null;
  try {
    await props.controller.set_analysis_key(value);
    key_draft.value = "";
    toast_store?.success(t("settings.illustration.custom_key_saved"));
  } catch (error) {
    key_error.value = t("settings.illustration.custom_key_failed", {
      reason: error_label(t, error),
    });
  } finally {
    key_pending.value = null;
  }
}

async function clear_key(): Promise<void> {
  key_pending.value = "clear";
  key_error.value = null;
  try {
    await props.controller.clear_analysis_key();
    toast_store?.success(t("settings.illustration.custom_key_cleared"));
  } catch (error) {
    key_error.value = t("settings.illustration.custom_key_failed", {
      reason: error_label(t, error),
    });
  } finally {
    key_pending.value = null;
  }
}

const prompt_preset_options = computed(() => [
  { value: NO_PROMPT_PRESET, label: t("settings.illustration.prompt_preset_none") },
  ...props.promptPresets.map((preset) => ({ value: preset.id, label: preset.display_name })),
]);

function set_prompt_preset(value: string): void {
  const preset = props.promptPresets.find((candidate) => candidate.id === value);
  update_illustration({ prompt_preset_id: preset?.id ?? null });
}

function open_prompt_presets_in_library(): void {
  props.controller.set_settings_section("prompts");
}

const preset_source_options = computed(() => [
  { value: "builtin", label: t("settings.illustration.preset_source_builtin") },
  { value: "sillytavern", label: t("settings.illustration.preset_source_sillytavern") },
]);

function set_preset_source(value: string | undefined): void {
  if (value === "builtin" || value === "sillytavern") {
    update_illustration({ preset_source: value });
  }
}

const structured_output_options = computed(() => [
  { value: "auto", label: t("settings.illustration.structured_output_auto") },
  { value: "tools", label: t("settings.illustration.structured_output_tools") },
]);

const reasoning_options = computed(() => [
  { value: "preset", label: t("settings.illustration.reasoning_preset") },
  { value: "min", label: t("settings.illustration.reasoning_min") },
]);

function set_reasoning(value: string | undefined): void {
  if (value === "preset" || value === "min") {
    update_illustration({ analysis_reasoning: value });
  }
}

function set_structured_output(value: string | undefined): void {
  if (value === "auto" || value === "tools") {
    update_illustration({ structured_output: value });
  }
}

const world_info_options = computed(() => [
  { value: "chat", label: t("settings.illustration.world_info_chat") },
  { value: "worldbook", label: t("settings.illustration.world_info_worldbook") },
  { value: "off", label: t("settings.illustration.world_info_off") },
]);

const world_info_mode = ref(illustration.value?.world_info.mode ?? "chat");
watch(
  () => illustration.value?.world_info.mode,
  (mode) => {
    if (mode !== undefined) {
      world_info_mode.value = mode;
    }
  },
);

const worldbooks = ref<readonly string[]>([]);
const worldbooks_failed = ref(false);

async function load_worldbooks(): Promise<void> {
  try {
    worldbooks.value = await props.controller.list_worldbooks();
    worldbooks_failed.value = false;
  } catch {
    worldbooks_failed.value = true;
  }
}

onMounted(() => {
  if (world_info_mode.value === "worldbook") {
    void load_worldbooks();
  }
});

const selected_worldbooks = computed<readonly string[]>(() =>
  illustration.value?.world_info.mode === "worldbook"
    ? illustration.value.world_info.worldbooks
    : [],
);

/** A book renamed or deleted in SillyTavern stays listed, so the setting is not lost silently. */
const worldbook_names = computed(() => [
  ...new Set([...worldbooks.value, ...selected_worldbooks.value]),
]);

function set_world_info_mode(value: string): void {
  if (value === "chat" || value === "off") {
    world_info_mode.value = value;
    update_illustration({ world_info: { mode: value } });
  } else if (value === "worldbook") {
    world_info_mode.value = value;
    void load_worldbooks();
  }
}

/** At least one book stays chosen; the mode switch is how world info is turned off. */
function set_worldbook(name: string, chosen: boolean): void {
  const next = chosen
    ? [...selected_worldbooks.value, name]
    : selected_worldbooks.value.filter((candidate) => candidate !== name);
  if (next.length > 0) {
    update_illustration({ world_info: { mode: "worldbook", worldbooks: next } });
  }
}

/* Editable CodeMirror 6 Built-in System Prompt Templates */
const TEMPLATE_KEYS: readonly PromptTemplateKey[] = ["analysis", "wardrobe", "storyboard", "slim"];
const active_template = ref<PromptTemplateKey>("analysis");

const template_tabs = computed<readonly AppTabItem[]>(() => [
  { value: "analysis", label: t("settings.illustration.template_tab_analysis") },
  { value: "wardrobe", label: t("settings.illustration.template_tab_wardrobe") },
  { value: "storyboard", label: t("settings.illustration.template_tab_storyboard") },
  { value: "slim", label: t("settings.illustration.template_tab_slim") },
]);

const stored_templates = computed<CustomPromptTemplates>(
  () => illustration.value?.custom_prompt_templates ?? DEFAULT_CUSTOM_PROMPT_TEMPLATES,
);

const modified_template_count = computed(
  () =>
    TEMPLATE_KEYS.filter((key) => {
      const custom = stored_templates.value[key].trim();
      return custom !== "" && custom !== DEFAULT_PROMPT_TEMPLATES[key].trim();
    }).length,
);

const templates_summary_badge = computed(() =>
  modified_template_count.value === 0
    ? t("settings.illustration.templates_badge_default")
    : t("settings.illustration.templates_badge_modified", { count: modified_template_count.value }),
);

const active_template_is_custom = computed(() => {
  const custom = stored_templates.value[active_template.value].trim();
  return custom !== "" && custom !== DEFAULT_PROMPT_TEMPLATES[active_template.value].trim();
});

/** Edits that are not stored yet, including any the settings refused. */
const template_edits = ref<Partial<Record<PromptTemplateKey, string>>>({});

const template_draft = computed<string>({
  get: () => {
    const key = active_template.value;
    const stored = stored_templates.value[key];
    return (
      template_edits.value[key] ?? (stored.trim() === "" ? DEFAULT_PROMPT_TEMPLATES[key] : stored)
    );
  },
  set: (text) => {
    template_edits.value = { ...template_edits.value, [active_template.value]: text };
  },
});

/** What is stored for a text: nothing while it is blank or the default. */
function stored_form(key: PromptTemplateKey, text: string): string {
  const trimmed = text.trim();
  return trimmed === "" || trimmed === DEFAULT_PROMPT_TEMPLATES[key].trim() ? "" : text;
}

function drop_stored_edits(): void {
  const remaining: Partial<Record<PromptTemplateKey, string>> = {};
  for (const key of TEMPLATE_KEYS) {
    const text = template_edits.value[key];
    if (text !== undefined && stored_form(key, text) !== stored_templates.value[key]) {
      remaining[key] = text;
    }
  }
  template_edits.value = remaining;
}
watch(stored_templates, drop_stored_edits);

function save_active_template(): void {
  drop_stored_edits();
  const key = active_template.value;
  const text = template_edits.value[key];
  if (text !== undefined) {
    update_illustration({
      custom_prompt_templates: { ...stored_templates.value, [key]: stored_form(key, text) },
    });
  }
}
onBeforeUnmount(save_active_template);

function set_active_template(value: string): void {
  if (value === "analysis" || value === "wardrobe" || value === "storyboard" || value === "slim") {
    save_active_template();
    active_template.value = value;
  }
}

function reset_active_template(): void {
  template_draft.value = "";
  save_active_template();
}

function reset_all_templates(): void {
  template_edits.value = {};
  update_illustration({
    custom_prompt_templates: { ...DEFAULT_CUSTOM_PROMPT_TEMPLATES },
  });
}

const timeout_seconds = computed(() =>
  Math.round((illustration.value?.analysis_timeout_ms ?? 180_000) / 1000),
);

function set_timeout_seconds(seconds: number): void {
  const clamped = Math.min(600, Math.max(10, Math.round(seconds)));
  update_illustration({ analysis_timeout_ms: clamped * 1000 });
}
</script>

<template>
  <div class="iw-stack" data-testid="illustration-settings">
    <!-- Row 1: Balanced 2-Column Core Cards -->
    <div class="iw-grid-2">
      <SectionCard :title="t('settings.groups.generation')">
        <AppSwitch
          :model-value="settings?.auto_generation_enabled ?? false"
          :label="t('settings.illustration.auto_generation_label')"
          :description="t('settings.illustration.auto_generation_hint')"
          :disabled="!settings"
          @update:model-value="(value) => update({ auto_generation_enabled: value })"
        />

        <AppSwitch
          :model-value="illustration?.inline_analysis ?? false"
          :label="t('settings.illustration.inline_analysis_label')"
          :description="t('settings.illustration.inline_analysis_hint')"
          :disabled="!settings"
          @update:model-value="(value) => update_illustration({ inline_analysis: value })"
        />

        <div
          v-if="illustration?.inline_analysis"
          class="flex items-start gap-2.5 rounded-lg bg-[var(--iw-success-soft)] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[var(--iw-text)]"
        >
          <AppIcon :icon="Check" :size="15" class="mt-0.5 shrink-0 text-[var(--iw-success)]" />
          <span>{{ t("settings.illustration.inline_active_note") }}</span>
        </div>

        <div class="iw-field-row">
          <div class="iw-field-meta">
            <span class="iw-label">{{ t("settings.illustration.max_images_label") }}</span>
          </div>
          <NumberStepper
            :model-value="illustration?.max_images_per_message"
            :label="t('settings.illustration.max_images_label')"
            :min="1"
            :max="8"
            :increment-label="t('common.actions.increase')"
            :decrement-label="t('common.actions.decrease')"
            :disabled="!settings"
            @update:model-value="(value) => update_illustration({ max_images_per_message: value })"
          />
        </div>

        <div class="iw-field-row">
          <div class="iw-field-meta">
            <span class="iw-label">{{ t("settings.illustration.concurrency_label") }}</span>
          </div>
          <NumberStepper
            :model-value="settings?.global_concurrency"
            :label="t('settings.illustration.concurrency_label')"
            :min="1"
            :max="4"
            :increment-label="t('common.actions.increase')"
            :decrement-label="t('common.actions.decrease')"
            :disabled="!settings"
            @update:model-value="(value) => update({ global_concurrency: value })"
          />
        </div>

        <div class="iw-field-row">
          <div class="iw-field-meta">
            <span class="iw-label">{{ t("settings.illustration.chat_history_label") }}</span>
          </div>
          <NumberStepper
            :model-value="illustration?.max_chat_history"
            :label="t('settings.illustration.chat_history_label')"
            :min="0"
            :max="20"
            :increment-label="t('common.actions.increase')"
            :decrement-label="t('common.actions.decrease')"
            :disabled="!settings"
            @update:model-value="(value) => update_illustration({ max_chat_history: value })"
          />
        </div>

        <div class="iw-field">
          <div class="iw-row iw-row--between">
            <span class="iw-label">{{ t("settings.illustration.prompt_preset_label") }}</span>
            <button
              type="button"
              class="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[12px] font-medium text-[var(--iw-accent-text)] hover:underline"
              data-testid="settings-open-prompt-library"
              @click="open_prompt_presets_in_library"
            >
              <span>{{ t("settings.illustration.manage_presets_link") }}</span>
              <AppIcon :icon="ArrowRight" :size="13" />
            </button>
          </div>
          <AppSelect
            :model-value="illustration?.prompt_preset_id ?? NO_PROMPT_PRESET"
            :options="prompt_preset_options"
            :placeholder="t('settings.illustration.prompt_preset_label')"
            :aria-label="t('settings.illustration.prompt_preset_label')"
            :disabled="!settings"
            @update:model-value="set_prompt_preset"
          />
        </div>
      </SectionCard>

      <SectionCard :title="t('settings.groups.analysis')">
        <div class="iw-field">
          <span class="iw-label">{{ t("settings.illustration.connection_label") }}</span>
          <div class="max-w-full overflow-x-auto">
            <SegmentedControl
              :model-value="connection_kind"
              :options="connection_options"
              :label="t('settings.illustration.connection_label')"
              :disabled="!settings"
              @update:model-value="set_connection_kind"
            />
          </div>
        </div>

        <div
          v-if="connection_kind === 'current'"
          class="rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-3 text-[13px] text-[var(--iw-text-secondary)]"
        >
          {{ t("settings.illustration.connection_current_note") }}
        </div>

        <div
          v-else-if="connection_kind === 'proxy_preset'"
          class="iw-stack iw-stack--sm rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5"
        >
          <FieldGroup
            :label="t('settings.illustration.proxy_preset_label')"
            :hint="t('settings.illustration.proxy_preset_hint')"
            :error="proxy_invalid ? t('errors.validation_required') : null"
          >
            <template #default="{ fieldId, describedBy }">
              <AppInput
                :id="fieldId"
                v-model="proxy_preset_draft"
                :described-by="describedBy"
                data-testid="analysis-proxy-preset-input"
                @blur="save_connection(proxy_connection())"
              />
            </template>
          </FieldGroup>
          <FieldGroup
            :label="t('settings.illustration.proxy_model_label')"
            :hint="t('settings.illustration.proxy_model_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <AppInput
                :id="fieldId"
                v-model="proxy_model_draft"
                :described-by="describedBy"
                @blur="save_connection(proxy_connection())"
              />
            </template>
          </FieldGroup>
        </div>

        <div
          v-else-if="connection_kind === 'custom'"
          class="iw-stack iw-stack--sm rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5"
        >
          <FieldGroup
            :label="t('settings.illustration.custom_url_label')"
            :hint="t('settings.illustration.custom_url_hint')"
            :error="custom_invalid ? t('settings.illustration.custom_invalid') : null"
          >
            <template #default="{ fieldId, describedBy }">
              <AppInput
                :id="fieldId"
                v-model="custom_url_draft"
                type="url"
                placeholder="https://"
                :described-by="describedBy"
                data-testid="analysis-custom-url-input"
                @blur="save_connection(custom_connection())"
              />
            </template>
          </FieldGroup>
          <FieldGroup :label="t('settings.illustration.custom_model_label')">
            <template #default="{ fieldId, describedBy }">
              <AppInput
                :id="fieldId"
                v-model="custom_model_draft"
                :described-by="describedBy"
                data-testid="analysis-custom-model-input"
                @blur="save_connection(custom_connection())"
              />
            </template>
          </FieldGroup>
          <FieldGroup
            :label="t('settings.illustration.custom_key_label')"
            :hint="t('settings.illustration.custom_key_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <div class="iw-row">
                <div class="min-w-[160px] flex-1">
                  <AppInput
                    :id="fieldId"
                    v-model="key_draft"
                    type="password"
                    autocomplete="off"
                    :described-by="describedBy"
                    data-testid="analysis-custom-key-input"
                  />
                </div>
                <AppButton
                  :label="t('settings.illustration.custom_key_save')"
                  variant="soft"
                  size="sm"
                  :pending="key_pending === 'save'"
                  :disabled="key_draft.trim() === '' || key_pending !== null"
                  @click="void save_key()"
                />
                <AppButton
                  :label="t('settings.illustration.custom_key_clear')"
                  variant="ghost"
                  size="sm"
                  :pending="key_pending === 'clear'"
                  :disabled="key_pending !== null"
                  @click="void clear_key()"
                />
              </div>
            </template>
          </FieldGroup>
          <p v-if="key_error" class="iw-field-error m-0" role="alert">{{ key_error }}</p>
        </div>

        <div class="iw-field">
          <span class="iw-label">{{ t("settings.illustration.world_info_label") }}</span>
          <div class="max-w-full overflow-x-auto">
            <SegmentedControl
              :model-value="world_info_mode"
              :options="world_info_options"
              :label="t('settings.illustration.world_info_label')"
              :disabled="!settings"
              @update:model-value="set_world_info_mode"
            />
          </div>
          <p class="iw-hint m-0">{{ t("settings.illustration.world_info_hint") }}</p>
        </div>

        <div
          v-if="world_info_mode === 'worldbook'"
          class="iw-stack iw-stack--xs rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5"
        >
          <fieldset class="iw-stack iw-stack--xs border-0 p-0" data-testid="worldbook-list">
            <legend class="iw-label text-[12.5px]">
              {{ t("settings.illustration.worldbook_label") }}
            </legend>
            <div class="flex flex-wrap gap-3 pt-1">
              <AppCheckbox
                v-for="name in worldbook_names"
                :key="name"
                :model-value="selected_worldbooks.includes(name)"
                :label="name"
                :disabled="selected_worldbooks.length === 1 && selected_worldbooks.includes(name)"
                @update:model-value="(chosen) => set_worldbook(name, chosen)"
              />
            </div>
            <p v-if="selected_worldbooks.length === 0" class="iw-hint m-0">
              {{ t("settings.illustration.worldbook_placeholder") }}
            </p>
          </fieldset>
          <p v-if="worldbooks_failed" class="iw-field-error m-0" role="alert">
            {{ t("settings.illustration.worldbook_unavailable") }}
          </p>
        </div>

        <FieldGroup
          :label="t('settings.illustration.wardrobe_model_label')"
          :hint="
            connection_kind === 'current'
              ? t('settings.illustration.wardrobe_model_current_hint')
              : t('settings.illustration.wardrobe_model_hint')
          "
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="wardrobe_model_draft"
              :described-by="describedBy"
              :disabled="!settings || connection_kind === 'current'"
              data-testid="wardrobe-model-input"
              @blur="save_text('wardrobe_model', wardrobe_model_draft)"
            />
          </template>
        </FieldGroup>

        <FieldGroup
          :label="t('settings.illustration.preset_source_label')"
          :hint="t('settings.illustration.preset_source_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <AppSelect
              :id="fieldId"
              :described-by="describedBy"
              :model-value="illustration?.preset_source ?? 'builtin'"
              :options="preset_source_options"
              :placeholder="t('settings.illustration.preset_source_label')"
              :disabled="!settings"
              @update:model-value="set_preset_source"
            />
          </template>
        </FieldGroup>

        <FieldGroup
          v-if="illustration?.preset_source === 'sillytavern'"
          :label="t('settings.illustration.preset_label')"
          :hint="t('settings.illustration.preset_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="preset_name_draft"
              :placeholder="t('settings.illustration.preset_placeholder')"
              :described-by="describedBy"
              :disabled="!settings"
              data-testid="analysis-preset-input"
              @blur="save_text('preset_name', preset_name_draft)"
            />
          </template>
        </FieldGroup>
      </SectionCard>
    </div>

    <!-- Row 2: Size Sets Full CRUD -->
    <SizeSetSettings
      v-if="illustration !== null"
      :illustration="illustration"
      @update="update_illustration"
    />

    <!-- Row 3: Guidance + Strip Defaults (Balanced 2-Column Aligned Cards) -->
    <div class="iw-grid-2">
      <SectionCard :title="t('settings.groups.guidance')">
        <FieldGroup
          :label="t('settings.illustration.analysis_guidance_label')"
          :hint="t('settings.illustration.analysis_guidance_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="analysis_guidance_draft"
              multiline
              :rows="3"
              :placeholder="t('settings.illustration.analysis_guidance_placeholder')"
              :described-by="describedBy"
              :disabled="!settings"
              data-testid="analysis-guidance-input"
              @blur="save_text('analysis_guidance', analysis_guidance_draft)"
            />
          </template>
        </FieldGroup>

        <FieldGroup
          :label="t('settings.illustration.wardrobe_guidance_label')"
          :hint="t('settings.illustration.wardrobe_guidance_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="wardrobe_guidance_draft"
              multiline
              :rows="3"
              :placeholder="t('settings.illustration.wardrobe_guidance_placeholder')"
              :described-by="describedBy"
              :disabled="!settings"
              data-testid="wardrobe-guidance-input"
              @blur="save_text('wardrobe_guidance', wardrobe_guidance_draft)"
            />
          </template>
        </FieldGroup>
      </SectionCard>

      <SectionCard :title="t('settings.groups.strip')">
        <div class="iw-field-row">
          <div class="iw-field-meta">
            <span class="iw-label">{{ t("settings.illustration.strip_style_label") }}</span>
            <span class="iw-hint">{{ t("settings.illustration.strip_style_hint") }}</span>
          </div>
          <SegmentedControl
            :model-value="strip.style"
            :options="strip_style_options"
            :label="t('settings.illustration.strip_style_label')"
            :disabled="!settings"
            @update:model-value="
              update_strip({ style: $event === 'default' ? 'default' : 'strip' })
            "
          />
        </div>

        <div class="iw-field-row">
          <span class="iw-label">{{ t("settings.illustration.strip_max_label") }}</span>
          <NumberStepper
            :model-value="strip.max_panels"
            :label="t('settings.illustration.strip_max_label')"
            :min="1"
            :max="12"
            :increment-label="t('common.actions.increase')"
            :decrement-label="t('common.actions.decrease')"
            :disabled="!settings"
            @update:model-value="update_strip({ max_panels: $event ?? strip.max_panels })"
          />
        </div>

        <AppSwitch
          :model-value="strip.symbol_bubbles"
          :label="t('settings.illustration.strip_bubbles_label')"
          :description="t('settings.illustration.strip_bubbles_hint')"
          :disabled="!settings"
          @update:model-value="update_strip({ symbol_bubbles: $event })"
        />

        <FieldGroup :label="t('settings.illustration.strip_style_tags_label')">
          <template #default="{ fieldId }">
            <PromptCodeEditor
              :id="fieldId"
              v-model="strip_style_draft"
              :aria-label="t('settings.illustration.strip_style_tags_label')"
              :source-label="t('settings.illustration.editor_source')"
              :chips-label="t('settings.illustration.editor_chips')"
              initial-view="chips"
              compact
              :show-translate="false"
              :show-reading="false"
              :disabled="!settings"
              @focusout="save_strip_text('style_tags', strip_style_draft)"
            />
          </template>
        </FieldGroup>

        <FieldGroup
          :label="t('settings.illustration.strip_no_text_label')"
          :hint="t('settings.illustration.strip_no_text_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <PromptCodeEditor
              :id="fieldId"
              v-model="strip_no_text_draft"
              :aria-label="t('settings.illustration.strip_no_text_label')"
              :source-label="t('settings.illustration.editor_source')"
              :chips-label="t('settings.illustration.editor_chips')"
              :described-by="describedBy"
              initial-view="chips"
              compact
              :show-translate="false"
              :show-reading="false"
              :disabled="!settings"
              @focusout="save_strip_text('no_text_tags', strip_no_text_draft)"
            />
          </template>
        </FieldGroup>
      </SectionCard>
    </div>

    <!-- Row 4: Collapsible Advanced Section & CodeMirror 6 Built-in System Prompt Templates -->
    <AppCollapsible
      :title="t('settings.illustration.advanced_title')"
      :subtitle="t('settings.illustration.advanced_subtitle')"
      :badge="templates_summary_badge"
      data-testid="illustration-advanced"
    >
      <div class="iw-grid-2">
        <div
          class="flex flex-col gap-3.5 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
        >
          <span class="iw-label font-semibold">{{
            t("settings.illustration.protocol_group")
          }}</span>

          <FieldGroup
            :label="t('settings.illustration.structured_output_label')"
            :hint="t('settings.illustration.structured_output_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <AppSelect
                :id="fieldId"
                :described-by="describedBy"
                :model-value="illustration?.structured_output ?? 'auto'"
                :options="structured_output_options"
                :placeholder="t('settings.illustration.structured_output_label')"
                :disabled="!settings"
                @update:model-value="set_structured_output"
              />
            </template>
          </FieldGroup>

          <FieldGroup
            :label="t('settings.illustration.reasoning_label')"
            :hint="t('settings.illustration.reasoning_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <AppSelect
                :id="fieldId"
                :described-by="describedBy"
                :model-value="illustration?.analysis_reasoning ?? 'preset'"
                :options="reasoning_options"
                :placeholder="t('settings.illustration.reasoning_label')"
                :disabled="!settings"
                @update:model-value="set_reasoning"
              />
            </template>
          </FieldGroup>

          <AppSwitch
            :model-value="illustration?.skip_thought ?? true"
            :label="t('settings.illustration.skip_thought_label')"
            :description="t('settings.illustration.skip_thought_hint')"
            :disabled="!settings"
            @update:model-value="(value) => update_illustration({ skip_thought: value })"
          />

          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.story_max_scenes_label") }}</span>
            <NumberStepper
              :model-value="illustration?.story_max_scenes ?? 6"
              :label="t('settings.illustration.story_max_scenes_label')"
              :min="1"
              :max="12"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="(value) => update_illustration({ story_max_scenes: value })"
            />
          </div>

          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.opening_depth_label") }}</span>
            <NumberStepper
              :model-value="illustration?.opening_default_depth ?? 4"
              :label="t('settings.illustration.opening_depth_label')"
              :min="0"
              :max="99"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="(value) => update_illustration({ opening_default_depth: value })"
            />
          </div>
        </div>

        <div
          class="flex flex-col gap-3.5 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
        >
          <span class="iw-label font-semibold">{{ t("settings.illustration.runtime_group") }}</span>

          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.timeout_seconds_label") }}</span>
            <NumberStepper
              :model-value="timeout_seconds"
              :label="t('settings.illustration.timeout_seconds_label')"
              :min="10"
              :max="600"
              :step="10"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="set_timeout_seconds"
            />
          </div>

          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.retry_attempts_label") }}</span>
            <NumberStepper
              :model-value="illustration?.analysis_retry_attempts ?? 3"
              :label="t('settings.illustration.retry_attempts_label')"
              :min="1"
              :max="5"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="
                (value) => update_illustration({ analysis_retry_attempts: value })
              "
            />
          </div>

          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.retry_delay_ms_label") }}</span>
            <NumberStepper
              :model-value="illustration?.analysis_retry_delay_ms ?? 2000"
              :label="t('settings.illustration.retry_delay_ms_label')"
              :min="500"
              :max="15000"
              :step="500"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="
                (value) => update_illustration({ analysis_retry_delay_ms: value })
              "
            />
          </div>

          <AppSlider
            :model-value="illustration?.reference_vibe_strength ?? 0.6"
            :label="t('settings.illustration.ref_vibe_strength_label')"
            :min="0"
            :max="1"
            :step="0.05"
            :decimals="2"
            :disabled="!settings"
            @update:model-value="(value) => update_illustration({ reference_vibe_strength: value })"
          />

          <AppSlider
            :model-value="illustration?.reference_img2img_strength ?? 0.7"
            :label="t('settings.illustration.ref_img2img_strength_label')"
            :min="0"
            :max="1"
            :step="0.05"
            :decimals="2"
            :disabled="!settings"
            @update:model-value="
              (value) => update_illustration({ reference_img2img_strength: value })
            "
          />
        </div>
      </div>

      <!-- Worldbook Condensing Thresholds & Reference Composition Prompts -->
      <div class="iw-grid-2">
        <div
          class="flex flex-col gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
        >
          <span class="iw-label font-semibold">{{ t("settings.illustration.slim_group") }}</span>
          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.slim_min_length_label") }}</span>
            <NumberStepper
              :model-value="world_info_overrides?.slim_min_length ?? 300"
              :label="t('settings.illustration.slim_min_length_label')"
              :min="50"
              :max="5000"
              :step="50"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="
                (value) => update_world_info_overrides({ slim_min_length: value })
              "
            />
          </div>
          <AppSlider
            :model-value="world_info_overrides?.slim_max_ratio ?? 0.75"
            :label="t('settings.illustration.slim_max_ratio_label')"
            :min="0.2"
            :max="0.95"
            :step="0.05"
            :decimals="2"
            :disabled="!settings"
            @update:model-value="(value) => update_world_info_overrides({ slim_max_ratio: value })"
          />
          <div class="iw-field-row">
            <span class="iw-hint">{{ t("settings.illustration.slim_concurrency_label") }}</span>
            <NumberStepper
              :model-value="world_info_overrides?.slim_concurrency ?? 4"
              :label="t('settings.illustration.slim_concurrency_label')"
              :min="1"
              :max="8"
              :increment-label="t('common.actions.increase')"
              :decrement-label="t('common.actions.decrease')"
              :disabled="!settings"
              @update:model-value="
                (value) => update_world_info_overrides({ slim_concurrency: value })
              "
            />
          </div>
        </div>

        <div
          class="flex flex-col gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
        >
          <FieldGroup :label="t('settings.illustration.ref_composition_label')">
            <template #default="{ fieldId }">
              <AppInput
                :id="fieldId"
                v-model="ref_composition_draft"
                :placeholder="DEFAULT_REFERENCE_COMPOSITION_PROMPT"
                :disabled="!settings"
                @blur="save_text('reference_composition_prompt', ref_composition_draft)"
              />
            </template>
          </FieldGroup>
          <FieldGroup :label="t('settings.illustration.outfit_composition_label')">
            <template #default="{ fieldId }">
              <AppInput
                :id="fieldId"
                v-model="outfit_composition_draft"
                :placeholder="DEFAULT_OUTFIT_PREVIEW_COMPOSITION_PROMPT"
                :disabled="!settings"
                @blur="save_text('outfit_preview_composition_prompt', outfit_composition_draft)"
              />
            </template>
          </FieldGroup>
        </div>
      </div>

      <!-- Editable CodeMirror 6 Built-in System Prompt Templates -->
      <div class="iw-stack iw-stack--sm pt-1" data-testid="system-prompt-templates">
        <div class="iw-row iw-row--between">
          <div class="iw-field-meta">
            <span class="iw-label font-semibold">{{
              t("settings.illustration.templates_title")
            }}</span>
            <span class="iw-hint">{{ t("settings.illustration.templates_hint") }}</span>
          </div>
          <div class="iw-row">
            <span
              class="iw-badge iw-badge--pill"
              :class="active_template_is_custom && 'iw-badge--accent'"
            >
              {{
                active_template_is_custom
                  ? t("settings.illustration.template_status_custom")
                  : t("settings.illustration.template_status_default")
              }}
            </span>
            <AppButton
              :label="t('settings.illustration.template_reset_one')"
              :icon="RotateCcw"
              variant="ghost"
              size="sm"
              :disabled="!active_template_is_custom || !settings"
              data-testid="reset-active-template"
              @click="reset_active_template"
            />
            <AppButton
              :label="t('settings.illustration.template_reset_all')"
              :icon="RotateCcw"
              variant="soft"
              size="sm"
              :disabled="modified_template_count === 0 || !settings"
              data-testid="reset-all-templates"
              @click="reset_all_templates"
            />
          </div>
        </div>

        <AppTabs
          :model-value="active_template"
          :items="template_tabs"
          :aria-label="t('settings.illustration.templates_title')"
          @update:model-value="set_active_template"
        />

        <PromptCodeEditor
          :key="active_template"
          v-model="template_draft"
          mode="template"
          :aria-label="t('settings.illustration.templates_title')"
          :default-value="DEFAULT_PROMPT_TEMPLATES[active_template]"
          :line-numbers="true"
          tall
          :allow-chips="false"
          :show-translate="false"
          :show-reading="false"
          :disabled="!settings"
          data-testid="system-template-editor"
          @blur="save_active_template"
        />
      </div>
    </AppCollapsible>
  </div>
</template>
