<script setup lang="ts">
import { getActivePinia } from "pinia";
import { computed, defineAsyncComponent, inject, provide, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import ToastHost from "../components/ToastHost.vue";
import {
  DEFER_DELETION_KEY,
  SHELL_INSPECTOR_HOST_KEY,
  TOAST_HOST_MOUNTED_KEY,
} from "../contracts/portal_keys.js";
import type { DeletionSubject, StudioRoute, StudioState } from "../contracts/view_models.js";
import type { StudioController } from "../controllers/studio_controller.js";
import { useShellStore, useToastStore } from "../stores/index.js";
import { PAGE_GUARD_KEY, type PanelGuard } from "../views/assets/discard_guard.js";
import StudioWorkspace from "./StudioWorkspace.vue";
import TopCommandBar from "./TopCommandBar.vue";
import { use_shell_viewport, type ShellViewport } from "./use_shell_viewport.js";

const ContextInspector = defineAsyncComponent(() => import("./ContextInspector.vue"));
const InspectorSheet = defineAsyncComponent(() => import("./InspectorSheet.vue"));
const MobileBottomNav = defineAsyncComponent(() => import("./MobileBottomNav.vue"));

const props = defineProps<{
  state: StudioState;
  controller: StudioController;
  viewport?: ShellViewport;
}>();

const emit = defineEmits<{
  "select-route": [route: StudioRoute];
  "set-inspector-collapsed": [collapsed: boolean];
  "resize-inspector": [width: number];
  close: [];
}>();

const { t } = useI18n();
const viewport = use_shell_viewport(props.viewport);
const active_pinia = getActivePinia();
const shell_store = active_pinia !== undefined ? useShellStore(active_pinia) : null;
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;
const app_root_hosts_toasts = inject(TOAST_HOST_MOUNTED_KEY, false);

provide(SHELL_INSPECTOR_HOST_KEY, true);

let page_guard: PanelGuard | null = null;
provide(PAGE_GUARD_KEY, (guard) => {
  page_guard = guard;
  return () => {
    if (page_guard === guard) {
      page_guard = null;
    }
  };
});

/** Runs an action that takes the page off the screen; the page asks first about unsaved edits. */
function leave_page(action: () => void): void {
  if (page_guard === null) {
    action();
  } else {
    page_guard(action);
  }
}

/** The startup skeleton must not be raised by on-demand loads such as the vocabulary catalog. */
const ON_DEMAND_SLICES: ReadonlySet<string> = new Set(["vocabulary"]);
const is_loading = computed(() =>
  [...props.state.loading].some((capability_id) => !ON_DEMAND_SLICES.has(capability_id)),
);
const has_failures = computed(() => props.state.failures.size > 0);

const mobile_inspector_open = ref(!props.state.inspector.collapsed);

watch(
  () => props.state.inspector.collapsed,
  (collapsed) => {
    mobile_inspector_open.value = !collapsed;
  },
);

const context_inspector_available = computed(() => props.state.route === "gallery");
const desktop_inspector_collapsed = computed(
  () => !context_inspector_available.value || props.state.inspector.collapsed,
);

const top_bar_inspector_collapsed = computed(() =>
  viewport.value === "mobile" ? !mobile_inspector_open.value : desktop_inspector_collapsed.value,
);

function handle_set_inspector_collapsed(collapsed: boolean): void {
  if (viewport.value === "mobile") {
    mobile_inspector_open.value = !collapsed;
  }
  emit("set-inspector-collapsed", collapsed);
}

function select_route(route: StudioRoute): void {
  if (route !== props.state.route) {
    leave_page(() => {
      emit("select-route", route);
    });
  }
}

provide(DEFER_DELETION_KEY, (subject, actions) => {
  props.controller.defer_deletion(subject, actions);
});

function deleted_text(subject: DeletionSubject): string {
  return subject.label === null
    ? t("app.deletion.deleted_count", { n: subject.count })
    : t("app.deletion.deleted_named", { name: subject.label });
}

interface ShellToastItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string | undefined;
  readonly variant?: "info" | "success" | "warning" | "error";
  readonly duration?: number;
  readonly action?: { readonly label: string; readonly run: () => void };
}

/** Fallback toasts when StudioShell is mounted standalone without AppRoot (e.g. unit tests). */
const closed_toasts = ref<ReadonlySet<string>>(new Set());

const fallback_toasts = computed<readonly ShellToastItem[]>(() => {
  const from_store: ShellToastItem[] = (toast_store?.visible_toasts ?? []).map((entry) => ({
    id: entry.id,
    title: entry.title,
    description: entry.description,
    variant: entry.tone,
    duration: 0,
    ...(entry.action === undefined
      ? {}
      : {
          action: {
            label: entry.action.label,
            run: () => {
              void entry.action?.on_click();
            },
          },
        }),
  }));
  const seen = new Set(from_store.map((item) => item.id));
  const from_state: ShellToastItem[] = [
    ...props.state.pending_deletions
      .filter((item) => !closed_toasts.value.has(item.id) && !seen.has(item.id))
      .map((item) => ({
        id: item.id,
        title: deleted_text(item),
        duration: 0,
        action: {
          label: t("app.deletion.undo"),
          run: () => {
            props.controller.undo_deletion(item.id);
          },
        },
      })),
    ...(props.state.deletion_failure === null || seen.has("deletion-failure")
      ? []
      : [
          {
            id: "deletion-failure",
            title: t("app.deletion.failed"),
            description: props.state.deletion_failure.message,
            variant: "error" as const,
            duration: 0,
          },
        ]),
  ];
  return [...from_store, ...from_state];
});

function close_fallback_toast(id: string): void {
  toast_store?.dismiss(id);
  if (id === "deletion-failure") {
    props.controller.dismiss_deletion_failure();
    return;
  }
  closed_toasts.value = new Set([...closed_toasts.value, id]);
}

const active_mood = computed(() => shell_store?.mood ?? "atelier");
const active_color_mode = computed(() => shell_store?.color_mode ?? props.state.color_mode);
const is_maximized = computed(() => shell_store?.window_bounds.maximized ?? false);
</script>

<template>
  <div
    class="iw-window"
    :data-viewport="viewport"
    :data-inspector-collapsed="viewport === 'desktop' ? desktop_inspector_collapsed : null"
  >
    <TopCommandBar
      :route="props.state.route"
      :tasks="props.state.tasks"
      :show-tabs="viewport === 'desktop'"
      :inspector-collapsed="top_bar_inspector_collapsed"
      :inspector-available="context_inspector_available"
      :mood="active_mood"
      :color-mode="active_color_mode"
      :maximized="is_maximized"
      @select-route="select_route"
      @set-inspector-collapsed="handle_set_inspector_collapsed"
      @clear-failed-tasks="() => void props.controller.dismiss_failed_tasks()"
      @cycle-mood="() => shell_store?.cycle_mood()"
      @toggle-theme="() => shell_store?.toggle_color_mode()"
      @toggle-maximize="() => shell_store?.toggle_maximized()"
      @close="leave_page(() => emit('close'))"
    />

    <div class="flex min-h-0 flex-1 overflow-hidden">
      <main class="iw-workspace" data-testid="workspace">
        <div
          v-if="has_failures"
          class="iw-card iw-card--tinted mx-4 mt-3 flex-row items-center justify-between gap-3 py-3"
          data-testid="partial-banner"
        >
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-iw-text">
              {{ t("app.partial_init.banner_title") }}
            </p>
            <p class="iw-hint">{{ t("app.partial_init.banner_description") }}</p>
          </div>
          <button
            type="button"
            class="iw-btn iw-btn--soft iw-btn--sm shrink-0"
            data-testid="partial-banner-diagnostics"
            @click="leave_page(() => props.controller.set_settings_section('diagnostics'))"
          >
            {{ t("settings.nav.diagnostics") }}
          </button>
        </div>

        <div
          v-if="is_loading"
          class="iw-stack p-6"
          data-testid="workspace-skeleton"
          role="status"
          :aria-label="t('status.loading')"
        >
          <div class="iw-skeleton-block h-7 w-1/3" />
          <div class="iw-skeleton-block h-4 w-4/5" />
          <div class="iw-skeleton-block h-4 w-3/5" />
        </div>
        <StudioWorkspace v-else :state="props.state" :controller="props.controller" />
      </main>

      <ContextInspector
        v-if="
          viewport === 'desktop' && context_inspector_available && !props.state.inspector.collapsed
        "
        :width="props.state.inspector.width"
        :selection="props.state.inspector.selected_record"
        @resize="(width) => emit('resize-inspector', width)"
        @close="handle_set_inspector_collapsed(true)"
      />
    </div>

    <MobileBottomNav
      v-if="viewport === 'mobile'"
      :route="props.state.route"
      @select="select_route"
    />

    <InspectorSheet
      v-if="viewport === 'mobile' && context_inspector_available"
      :open="mobile_inspector_open"
      :selection="props.state.inspector.selected_record"
      @update:open="(open) => handle_set_inspector_collapsed(!open)"
    />

    <ToastHost
      v-if="!app_root_hosts_toasts"
      :toasts="fallback_toasts"
      :viewport-label="t('common.notifications.viewport_label')"
      :announce-label="t('common.notifications.announce_label')"
      :close-label="t('common.actions.close')"
      @dismiss="close_fallback_toast"
    />
  </div>
</template>
