<script setup lang="ts">
import {
  Feather,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  Sun,
  X,
} from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "../components/AppIcon.vue";
import AppPopover from "../components/AppPopover.vue";
import AppTooltip from "../components/AppTooltip.vue";
import type {
  ColorMode,
  StudioMood,
  StudioRoute,
  TaskStripItemViewModel,
} from "../contracts/view_models.js";
import { route_label, STUDIO_ROUTES } from "./route_nav.js";
import TaskStrip from "./TaskStrip.vue";

const props = withDefaults(
  defineProps<{
    route: StudioRoute;
    tasks: readonly TaskStripItemViewModel[];
    showTabs: boolean;
    inspectorCollapsed: boolean;
    inspectorAvailable: boolean;
    mood?: StudioMood;
    colorMode?: ColorMode;
    maximized?: boolean;
  }>(),
  {
    mood: "atelier",
    colorMode: "dark",
    maximized: false,
  },
);

const emit = defineEmits<{
  "select-route": [route: StudioRoute];
  "set-inspector-collapsed": [collapsed: boolean];
  "clear-failed-tasks": [];
  "cycle-mood": [];
  "toggle-theme": [];
  "toggle-maximize": [];
  close: [];
}>();

const { t } = useI18n();

const tabs = computed(() =>
  STUDIO_ROUTES.map((item) => ({ ...item, label: route_label(t, item.route) })),
);
const running = computed(() => props.tasks.some((task) => task.status === "pending"));
const toggle_icon = computed(() => (props.inspectorCollapsed ? PanelRightOpen : PanelRightClose));
const toggle_label = computed(() =>
  props.inspectorCollapsed ? t("nav.inspector_expand") : t("nav.inspector_collapse"),
);
const mood_label = computed(() => {
  switch (props.mood) {
    case "atelier":
      return t("nav.mood_atelier");
    case "mist":
      return t("nav.mood_mist");
    case "sage":
      return t("nav.mood_sage");
  }
});
const theme_icon = computed(() => (props.colorMode === "dark" ? Sun : Moon));
const maximize_icon = computed(() => (props.maximized ? Minimize2 : Maximize2));
const maximize_label = computed(() =>
  props.maximized ? t("nav.window_restore") : t("nav.window_maximize"),
);

function toggle_inspector(): void {
  emit("set-inspector-collapsed", !props.inspectorCollapsed);
}
</script>

<template>
  <header class="iw-topbar" data-window-drag-handle>
    <span class="iw-brand">
      <span class="iw-brand-mark" aria-hidden="true">
        <AppIcon :icon="Feather" :size="15" />
      </span>
      <span class="truncate">{{ t("app.name") }}</span>
    </span>

    <nav v-if="showTabs" class="iw-nav" :aria-label="t('app.name')" data-testid="studio-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.route"
        type="button"
        class="iw-nav-tab"
        :class="tab.route === props.route && 'is-active'"
        :aria-current="tab.route === props.route ? 'page' : undefined"
        @click="emit('select-route', tab.route)"
      >
        <AppIcon :icon="tab.icon" :size="16" />
        <span>{{ tab.label }}</span>
      </button>
    </nav>

    <div class="iw-topbar-actions">
      <AppPopover v-if="props.tasks.length > 0" side="bottom" align="end" :offset="8">
        <template #trigger>
          <button
            type="button"
            class="iw-btn iw-btn--soft iw-btn--sm"
            data-testid="task-pill"
            :aria-label="t('nav.task_strip_count', props.tasks.length)"
          >
            <AppIcon
              :icon="LoaderCircle"
              :size="15"
              :class="running ? 'animate-spin' : undefined"
            />
            <span class="iw-num truncate max-w-[120px]">
              {{ t("nav.task_strip_count", props.tasks.length) }}
            </span>
          </button>
        </template>
        <TaskStrip :tasks="props.tasks" @clear-failed="emit('clear-failed-tasks')" />
      </AppPopover>

      <AppTooltip :content="t('nav.cycle_mood')" side="bottom">
        <button
          type="button"
          class="iw-mood-btn"
          data-testid="mood-cycle"
          :aria-label="t('nav.cycle_mood')"
          @click="emit('cycle-mood')"
        >
          <span class="iw-mood-dot" aria-hidden="true" />
          <span v-if="showTabs">{{ mood_label }}</span>
        </button>
      </AppTooltip>

      <AppTooltip :content="t('nav.toggle_theme')" side="bottom">
        <button
          type="button"
          class="iw-icon-btn"
          data-testid="theme-toggle"
          :aria-label="t('nav.toggle_theme')"
          @click="emit('toggle-theme')"
        >
          <AppIcon :icon="theme_icon" :size="16" />
        </button>
      </AppTooltip>

      <AppTooltip v-if="inspectorAvailable" :content="toggle_label" side="bottom">
        <button
          type="button"
          class="iw-icon-btn"
          data-testid="inspector-toggle"
          :aria-label="toggle_label"
          :aria-pressed="!inspectorCollapsed"
          @click="toggle_inspector"
        >
          <AppIcon :icon="toggle_icon" :size="16" />
        </button>
      </AppTooltip>

      <AppTooltip v-if="showTabs" :content="maximize_label" side="bottom">
        <button
          type="button"
          class="iw-icon-btn"
          data-testid="window-maximize"
          :aria-label="maximize_label"
          :aria-pressed="props.maximized"
          @click="emit('toggle-maximize')"
        >
          <AppIcon :icon="maximize_icon" :size="15" />
        </button>
      </AppTooltip>

      <AppTooltip :content="t('common.actions.close')" side="bottom">
        <button
          type="button"
          class="iw-icon-btn iw-icon-btn--danger"
          data-testid="studio-close"
          :aria-label="t('common.actions.close')"
          @click="emit('close')"
        >
          <AppIcon :icon="X" :size="16" />
        </button>
      </AppTooltip>
    </div>
  </header>
</template>
