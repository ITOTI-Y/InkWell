<script setup lang="ts">
import { EnvironmentProvider } from "@ark-ui/vue/environment";
import { createPinia, getActivePinia, setActivePinia } from "pinia";
import { computed, defineAsyncComponent, onBeforeUnmount, provide, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { StartupStatus } from "../bootstrap/startup_error.js";
import {
  MINIMUM_TAVERN_HELPER_VERSION,
  type BootstrapProbeResult,
  type HostAdapter,
} from "../host/index.js";
import type { IllustrationService } from "../modules/illustration/illustration_service.js";
import type { PromptTranslator } from "../modules/translation/prompt_translator.js";
import type { SlimStore } from "../modules/world_info/slim_store.js";
import ToastHost from "./components/ToastHost.vue";
import { CREATION_KEY, type CreationPort } from "./contracts/creation_port.js";
import { OPENING_KEY, type OpeningPort } from "./contracts/opening_port.js";
import {
  ACTIVE_CHAT_ID_KEY,
  REFERENCE_IMAGE_KEY,
  SHADOW_ROOT_KEY,
  TAG_SUGGESTIONS_KEY,
  TOAST_HOST_MOUNTED_KEY,
} from "./contracts/portal_keys.js";
import type { PromptTagsPort } from "./contracts/prompt_tags_port.js";
import type { StudioCapabilities } from "./contracts/ui_capabilities.js";
import type { DeletionSubject, StudioRoute } from "./contracts/view_models.js";
import { create_unavailable_capabilities } from "./controllers/unavailable_capabilities.js";
import { use_studio_controller } from "./controllers/use_studio_controller.js";
import FloatingEntry from "./experience/FloatingEntry.vue";
import FloatingStudioWindow from "./experience/FloatingStudioWindow.vue";
import { use_extensions_menu_entry } from "./experience/use_extensions_menu_entry.js";
import { use_host_entry_points } from "./experience/use_host_entry_points.js";
import { create_entry_position_store } from "./experience/entry_position_store.js";
import { error_label } from "./error_label.js";
import PortalProvider from "./shell/PortalProvider.vue";
import {
  useAssetsStore,
  useCreationStore,
  useOpeningStore,
  useProvidersStore,
  useSettingsStore,
  useShellStore,
  useToastStore,
} from "./stores/index.js";

const props = defineProps<{
  status: StartupStatus;
  probe: BootstrapProbeResult;
  version: string;
  portalTarget: HTMLElement;
  hostElement: HTMLElement;
  shadowRoot?: ShadowRoot | null;
  capabilities?: StudioCapabilities;
  host?: HostAdapter | null;
  illustrations?: IllustrationService | null;
  translator?: PromptTranslator | null;
  slims?: SlimStore | null;
  /** Replaces the port built from `illustrations`, for the Studio harness. */
  creation?: CreationPort | null;
  /** Replaces the port built from `illustrations`, for the Studio harness. */
  opening?: OpeningPort | null;
}>();

const ChatLayer = defineAsyncComponent(() => import("./chat/ChatLayer.vue"));
const StudioShell = defineAsyncComponent(() => import("./shell/StudioShell.vue"));

const { t } = useI18n();

// Supports mounting AppRoot directly in isolated unit tests that did not install a Pinia plugin.
const active_pinia = getActivePinia() ?? createPinia();
setActivePinia(active_pinia);

const shell_store = useShellStore(active_pinia);
const settings_store = useSettingsStore(active_pinia);
const providers_store = useProvidersStore(active_pinia);
const assets_store = useAssetsStore(active_pinia);
const toast_store = useToastStore(active_pinia);
const opening_store = useOpeningStore(active_pinia);
const creation_store = useCreationStore(active_pinia);
const entry_position_store = create_entry_position_store();

function detect_system_color_mode(): "light" | "dark" {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

const host_element = props.hostElement;
const initial_color_mode = detect_system_color_mode();
shell_store.set_system_color_mode(initial_color_mode);

const resolved_root = computed<ShadowRoot | Document>(() => {
  if (props.shadowRoot !== undefined && props.shadowRoot !== null) {
    return props.shadowRoot;
  }
  const root = props.portalTarget.getRootNode();
  return root.nodeType === 11 || root.nodeType === 9 ? (root as ShadowRoot | Document) : document;
});

function get_root_node(): ShadowRoot | Document {
  return resolved_root.value;
}

provide(SHADOW_ROOT_KEY, resolved_root.value);
provide(TOAST_HOST_MOUNTED_KEY, true);

function deleted_text(subject: DeletionSubject): string {
  return subject.label === null
    ? t("app.deletion.deleted_count", { n: subject.count })
    : t("app.deletion.deleted_named", { name: subject.label });
}

toast_store.set_deletion_formatter({
  deleted_title: deleted_text,
  undo_label: () => t("app.deletion.undo"),
  failed_title: () => t("app.deletion.failed"),
  failure_reason: (error) => error_label(t, error),
});

const current_version = computed(() =>
  !props.probe.ready ? props.probe.current_version : undefined,
);
const eyebrow = computed(
  () => `${t("app.name")} ${t("app.version_label", { version: props.version })}`,
);

const studio =
  props.status.state === "ready"
    ? use_studio_controller({
        capabilities: props.capabilities ?? create_unavailable_capabilities(),
        initial_color_mode,
        pinia: active_pinia,
      })
    : null;

const chat_host = studio === null ? null : (props.host ?? null);
const active_chat_id = ref<string | null>(chat_host?.get_active_chat_id() ?? null);
const stop_chat_watch = chat_host?.subscribe_chat_change((event) => {
  active_chat_id.value = event.chat_id;
});
onBeforeUnmount(() => stop_chat_watch?.());
provide(ACTIVE_CHAT_ID_KEY, active_chat_id);
provide(TAG_SUGGESTIONS_KEY, props.translator ?? null);

const illustrations = studio === null ? null : (props.illustrations ?? null);
const gallery = props.capabilities?.gallery;
provide(
  REFERENCE_IMAGE_KEY,
  illustrations === null || gallery === undefined
    ? null
    : {
        async generate(prompt) {
          const image_id = await illustrations.generate_image({ ...prompt, character_prompts: [] });
          return new Blob([new Uint8Array(await gallery.read_bytes(image_id))]);
        },
        read_outfit: (image) => illustrations.read_outfit(image),
        read_character: (image) => illustrations.read_character(image),
      },
);

provide(
  CREATION_KEY,
  props.creation ??
    (illustrations === null
      ? null
      : {
          plan_story: (story, worldbooks, max_scenes) =>
            illustrations.plan_story(story, worldbooks, max_scenes),
          strip_messages: () => illustrations.strip_messages(),
          plan_strip: (from, to, max_panels) => illustrations.plan_strip(from, to, max_panels),
          generate: (input) => illustrations.generate_image(input),
        }),
);

const opening_port: OpeningPort | null =
  props.opening ??
  (illustrations === null
    ? null
    : {
        request: (request, options, signal) =>
          illustrations.request_opening(request, options, signal),
        request_lean: (request, preamble, signal) =>
          illustrations.request_lean(request, preamble, signal),
        host: async () =>
          (await import("../host/tavern_helper_opening.js")).create_opening_host(globalThis),
        slims: props.slims ?? null,
      });

if (opening_port?.slims !== undefined && opening_port.slims !== null) {
  opening_store.bind_slim_store(opening_port.slims);
}
provide(OPENING_KEY, opening_port);

const prompt_tags = computed<PromptTagsPort>(() => ({
  profile: providers_store.active_profile,
  custom_presets: assets_store.records.prompt_tag,
  save: (id, selection) =>
    studio === null ? Promise.resolve() : providers_store.save_prompt_tags(id, selection),
}));

const color_scheme_query =
  typeof window === "undefined" || typeof window.matchMedia !== "function"
    ? null
    : window.matchMedia("(prefers-color-scheme: dark)");
function on_color_scheme_change(event: MediaQueryListEvent): void {
  shell_store.set_system_color_mode(event.matches ? "dark" : "light");
}
color_scheme_query?.addEventListener("change", on_color_scheme_change);
onBeforeUnmount(() => color_scheme_query?.removeEventListener("change", on_color_scheme_change));

watch(
  () => shell_store.color_mode,
  (mode) => {
    host_element.dataset.colorMode = mode;
  },
  { immediate: true },
);

watch(
  () => shell_store.mood,
  (mood) => {
    host_element.dataset.mood = mood;
  },
  { immediate: true },
);

watch(
  () => shell_store.radius,
  (radius) => {
    host_element.dataset.radius = radius;
  },
  { immediate: true },
);

watch(
  () => shell_store.density,
  (density) => {
    host_element.dataset.density = density;
  },
  { immediate: true },
);

watch(
  () => shell_store.rail,
  (rail) => {
    host_element.dataset.rail = rail;
  },
  { immediate: true },
);

function save_edits(): void {
  void creation_store.flush_all();
  void opening_store.flush_all();
}

function finish_before_unload(): void {
  save_edits();
  void toast_store.flush_pending_deletions();
}

/** Phones discard hidden pages without another event, so edits are saved as soon as the page is hidden. */
function save_when_hidden(): void {
  if (document.visibilityState === "hidden") {
    save_edits();
  }
}

window.addEventListener("pagehide", finish_before_unload);
document.addEventListener("visibilitychange", save_when_hidden);
onBeforeUnmount(() => {
  window.removeEventListener("pagehide", finish_before_unload);
  document.removeEventListener("visibilitychange", save_when_hidden);
});

function select_route(route: StudioRoute): void {
  shell_store.set_route(route);
}

function set_inspector_collapsed(collapsed: boolean): void {
  shell_store.set_inspector_collapsed(collapsed, true);
}

function resize_inspector(width: number): void {
  shell_store.set_inspector_width(width, true);
}

function reload(): void {
  window.location.reload();
}

const shell_visible = computed(() => shell_store.studio_open);
const menu_entry_available = use_extensions_menu_entry(() => t("app.name"), open_studio);
use_host_entry_points(
  {
    name: () => t("app.name"),
    description: () => t("app.entry_description"),
    open: () => t("app.open_action"),
  },
  open_studio,
);
/** Without SillyTavern's extensions menu the floating entry is the only way to open the studio. */
const floating_entry_enabled = computed(
  () => !menu_entry_available.value || settings_store.settings?.ui.optional_entry_enabled === true,
);

watch(
  shell_visible,
  (visible) => {
    host_element.dataset.surfaceMode = visible ? "studio" : "entry";
  },
  { immediate: true },
);

function open_studio(): void {
  shell_store.open_studio();
}

function close_studio(): void {
  shell_store.close_studio();
}

interface RootToastItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string | undefined;
  readonly variant?: "info" | "success" | "warning" | "error";
  readonly duration?: number;
  readonly action?: { readonly label: string; readonly run: () => void };
}

const global_toasts = computed<readonly RootToastItem[]>(() =>
  toast_store.visible_toasts.map((entry) => ({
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
  })),
);
</script>

<template>
  <EnvironmentProvider :value="get_root_node">
    <PortalProvider :portal-target="portalTarget" :shadow-root="resolved_root">
      <div v-if="status.state === 'blocked'" class="iw-state-screen" data-startup-state="blocked">
        <p class="iw-hint">{{ eyebrow }}</p>
        <h1 class="iw-page-title">{{ t("app.unsupported_host.title") }}</h1>
        <p class="iw-page-desc">
          {{
            t("app.unsupported_host.description", {
              required_version: MINIMUM_TAVERN_HELPER_VERSION,
              current_version: current_version ?? t("status.unknown"),
            })
          }}
        </p>
        <a
          class="iw-btn iw-btn--primary"
          :href="status.update_url"
          target="_blank"
          rel="noreferrer"
        >
          {{ t("app.unsupported_host.update_action") }}
        </a>
      </div>

      <div
        v-else-if="status.state === 'failed'"
        class="iw-state-screen"
        data-startup-state="failed"
      >
        <p class="iw-hint">{{ eyebrow }}</p>
        <h1 class="iw-page-title">{{ t("app.fatal_error.title") }}</h1>
        <p class="iw-page-desc">{{ t("app.fatal_error.description") }}</p>
        <pre
          class="iw-mono iw-card iw-card--sunken w-full overflow-x-auto text-xs whitespace-pre-wrap break-words"
          data-testid="startup-error-detail"
          >{{ status.detail }}</pre>
        <button type="button" class="iw-btn iw-btn--primary" @click="reload">
          {{ t("app.fatal_error.reload_action") }}
        </button>
      </div>

      <template v-else-if="studio">
        <FloatingStudioWindow v-if="shell_visible" :label="t('app.name')">
          <StudioShell
            :state="studio.state.value"
            :controller="studio.controller"
            @select-route="select_route"
            @set-inspector-collapsed="set_inspector_collapsed"
            @resize-inspector="resize_inspector"
            @close="close_studio"
          />
        </FloatingStudioWindow>
        <FloatingEntry
          :enabled="floating_entry_enabled && !shell_visible"
          :open-label="t('app.name')"
          :position-store="entry_position_store"
          @open="open_studio"
        />
        <ChatLayer
          v-if="host && illustrations && capabilities"
          :host="host"
          :service="illustrations"
          :gallery="capabilities.gallery"
          :novelai="capabilities.novelai"
          :translator="translator ?? null"
          :prompt-tags="prompt_tags"
        />
        <ToastHost
          :toasts="global_toasts"
          :viewport-label="t('common.notifications.viewport_label')"
          :announce-label="t('common.notifications.announce_label')"
          :close-label="t('common.actions.close')"
          @dismiss="(id) => toast_store.dismiss(id)"
        />
      </template>
    </PortalProvider>
  </EnvironmentProvider>
</template>
