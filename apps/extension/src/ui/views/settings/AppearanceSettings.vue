<script setup lang="ts">
import type {
  TavernCanvasSettings,
  TavernCanvasUiSettings,
  UiMood,
} from "@tavern-canvas/contracts";
import { RotateCcw } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { StudioController } from "../../controllers/studio_controller.js";
import { DEFAULT_WINDOW_BOUNDS, useShellStore } from "../../stores/index.js";

const props = defineProps<{
  readonly settings: TavernCanvasSettings | null;
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const shell_store = active_pinia !== undefined ? useShellStore(active_pinia) : null;

const EMPTY_UI: TavernCanvasUiSettings = {
  color_mode: "system",
  mood: "atelier",
  radius: "soft",
  density: "comfortable",
  rail: "floating",
  inspector_width: 364,
  inspector_collapsed: false,
  optional_entry_enabled: false,
  window_bounds: null,
};

const current_ui = computed<TavernCanvasUiSettings>(() => ({
  ...EMPTY_UI,
  ...(props.settings?.ui ?? {}),
}));

function update_ui(partial: Partial<TavernCanvasUiSettings>): void {
  void props.controller.update_settings({
    ui: { ...current_ui.value, ...partial },
  });
}

const theme_options = computed(() => [
  { value: "system", label: t("settings.appearance.theme_system") },
  { value: "light", label: t("settings.appearance.theme_light") },
  { value: "dark", label: t("settings.appearance.theme_dark") },
]);

const mood_options = computed<
  readonly {
    readonly value: UiMood;
    readonly label: string;
    readonly code: string;
    readonly swatch: string;
  }[]
>(() => [
  {
    value: "atelier",
    label: t("settings.appearance.mood_atelier"),
    code: "Atelier",
    swatch: "linear-gradient(135deg, #e2a94b, #9c5612)",
  },
  {
    value: "mist",
    label: t("settings.appearance.mood_mist"),
    code: "Mist",
    swatch: "linear-gradient(135deg, #6e8efb, #3656d6)",
  },
  {
    value: "sage",
    label: t("settings.appearance.mood_sage"),
    code: "Sage",
    swatch: "linear-gradient(135deg, #58b895, #1c7356)",
  },
]);

const density_options = computed(() => [
  { value: "compact", label: t("settings.appearance.density_compact") },
  { value: "comfortable", label: t("settings.appearance.density_comfortable") },
  { value: "spacious", label: t("settings.appearance.density_spacious") },
]);

const radius_options = computed(() => [
  { value: "crisp", label: t("settings.appearance.radius_crisp") },
  { value: "soft", label: t("settings.appearance.radius_soft") },
  { value: "plush", label: t("settings.appearance.radius_plush") },
]);

const rail_options = computed(() => [
  { value: "floating", label: t("settings.appearance.rail_floating") },
  { value: "flush", label: t("settings.appearance.rail_flush") },
]);

const language_options = computed(() => [
  { value: "auto", label: t("settings.appearance.language_auto") },
  { value: "zh-CN", label: t("settings.appearance.language_zh_cn") },
  { value: "en", label: t("settings.appearance.language_en") },
]);

function set_theme(value: string): void {
  if (value === "system" || value === "light" || value === "dark") {
    update_ui({ color_mode: value });
  }
}

function set_mood(value: UiMood): void {
  update_ui({ mood: value });
}

function set_density(value: string): void {
  if (value === "compact" || value === "comfortable" || value === "spacious") {
    update_ui({ density: value });
  }
}

function set_radius(value: string): void {
  if (value === "crisp" || value === "soft" || value === "plush") {
    update_ui({ radius: value });
  }
}

function set_rail(value: string): void {
  if (value === "floating" || value === "flush") {
    update_ui({ rail: value });
  }
}

function set_language(value: string): void {
  if (value === "auto" || value === "zh-CN" || value === "en") {
    void props.controller.update_settings({ locale: value });
  }
}

function set_inspector_width(value: number): void {
  props.controller.set_inspector_width(value);
  update_ui({ inspector_width: value });
}

const window_bounds_label = computed(() => {
  const bounds = current_ui.value.window_bounds;
  if (bounds === null) {
    return t("settings.appearance.window_bounds_default");
  }
  const size_text = t("settings.appearance.window_bounds_saved", {
    width: bounds.width,
    height: bounds.height,
  });
  return bounds.maximized
    ? `${size_text} · ${t("settings.appearance.window_bounds_maximized")}`
    : size_text;
});

function reset_window_bounds(): void {
  shell_store?.set_window_bounds({ ...DEFAULT_WINDOW_BOUNDS }, false);
  update_ui({ window_bounds: null });
}
</script>

<template>
  <SectionCard :title="t('settings.sections.appearance')" data-testid="appearance-settings">
    <div class="iw-field-row">
      <span class="iw-label">{{ t("settings.appearance.theme_label") }}</span>
      <SegmentedControl
        :model-value="current_ui.color_mode"
        :options="theme_options"
        :label="t('settings.appearance.theme_label')"
        @update:model-value="set_theme"
      />
    </div>

    <div class="iw-field">
      <span class="iw-label">{{ t("settings.appearance.mood_label") }}</span>
      <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3" data-testid="appearance-mood-grid">
        <button
          v-for="item in mood_options"
          :key="item.value"
          type="button"
          class="flex min-h-[48px] items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors"
          :class="
            current_ui.mood === item.value
              ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
              : 'border-[var(--iw-hairline)] bg-[var(--iw-sunken)] hover:border-[var(--iw-border-hover)]'
          "
          :aria-pressed="current_ui.mood === item.value"
          :data-mood-option="item.value"
          @click="set_mood(item.value)"
        >
          <span
            class="h-6 w-6 shrink-0 rounded-full shadow-inner"
            :style="{ background: item.swatch }"
            aria-hidden="true"
          />
          <span class="flex min-w-0 flex-col">
            <span class="truncate text-[13px] font-semibold text-[var(--iw-text)]">{{
              item.label
            }}</span>
            <span class="iw-hint text-[11px]">{{ item.code }}</span>
          </span>
        </button>
      </div>
    </div>

    <div class="iw-field-row">
      <span class="iw-label">{{ t("settings.appearance.density_label") }}</span>
      <SegmentedControl
        :model-value="current_ui.density"
        :options="density_options"
        :label="t('settings.appearance.density_label')"
        @update:model-value="set_density"
      />
    </div>

    <div class="iw-field-row">
      <span class="iw-label">{{ t("settings.appearance.radius_label") }}</span>
      <SegmentedControl
        :model-value="current_ui.radius"
        :options="radius_options"
        :label="t('settings.appearance.radius_label')"
        @update:model-value="set_radius"
      />
    </div>

    <div class="iw-field-row">
      <span class="iw-label">{{ t("settings.appearance.rail_label") }}</span>
      <SegmentedControl
        :model-value="current_ui.rail"
        :options="rail_options"
        :label="t('settings.appearance.rail_label')"
        @update:model-value="set_rail"
      />
    </div>

    <div class="iw-field-row">
      <span class="iw-label">{{ t("settings.appearance.language_label") }}</span>
      <SegmentedControl
        :model-value="settings?.locale ?? 'auto'"
        :options="language_options"
        :label="t('settings.appearance.language_label')"
        @update:model-value="set_language"
      />
    </div>

    <div class="iw-field-row">
      <span class="iw-label">{{ t("settings.appearance.inspector_width_label") }}</span>
      <NumberStepper
        :model-value="current_ui.inspector_width"
        :label="t('settings.appearance.inspector_width_label')"
        :min="240"
        :max="720"
        :step="8"
        :increment-label="t('common.actions.increase')"
        :decrement-label="t('common.actions.decrease')"
        @update:model-value="set_inspector_width"
      />
    </div>

    <AppSwitch
      :model-value="current_ui.optional_entry_enabled"
      :label="t('settings.appearance.optional_entry_label')"
      :disabled="!settings"
      @update:model-value="(value) => update_ui({ optional_entry_enabled: value })"
    />

    <div class="iw-field-row">
      <div class="iw-field-meta">
        <span class="iw-label">{{ t("settings.appearance.window_bounds_label") }}</span>
        <span class="iw-hint iw-mono">{{ window_bounds_label }}</span>
      </div>
      <AppButton
        :label="t('settings.appearance.window_bounds_reset')"
        :icon="RotateCcw"
        variant="ghost"
        size="xs"
        :disabled="!settings || current_ui.window_bounds === null"
        data-testid="reset-window-bounds"
        @click="reset_window_bounds"
      />
    </div>
  </SectionCard>
</template>
