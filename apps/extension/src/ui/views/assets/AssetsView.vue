<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import {
  BookOpen,
  Layers,
  Palette,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  Users,
  Workflow,
} from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppTabs, { type AppTabItem } from "../../components/AppTabs.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import type { AssetCategory } from "../../contracts/ui_capabilities.js";
import type { LibraryCategory, StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import PromptTagPresetPanel from "../prompt/PromptTagPresetPanel.vue";
import PromptView from "../prompt/PromptView.vue";
import CharacterPanel from "./CharacterPanel.vue";
import { DISCARD_HOST_KEY, PAGE_GUARD_KEY, type PanelGuard } from "./discard_guard.js";
import LoraPanel from "./LoraPanel.vue";
import OutfitPanel from "./OutfitPanel.vue";
import {
  report_failure,
  try_assets_store,
  try_toast_store,
  try_vocabulary_store,
} from "./store_helpers.js";
import VibePanel from "./VibePanel.vue";
import VocabularyPanel from "./VocabularyPanel.vue";
import WorkflowPanel from "./WorkflowPanel.vue";

const props = defineProps<{
  readonly state: StudioState;
  readonly controller: StudioController;
}>();

const { t, locale } = useI18n();

type AssetBackedTab = Exclude<LibraryCategory, "prompt_preset" | "vocabulary">;

const ASSET_BACKED_TABS: readonly AssetBackedTab[] = [
  "character",
  "outfit",
  "lora",
  "vibe",
  "workflow",
  "prompt_tag",
];

function resolve_initial_tab(): LibraryCategory {
  const store = try_assets_store();
  if (
    store !== null &&
    (store.active_tab === "prompt_preset" || store.active_tab === "vocabulary")
  ) {
    return store.active_tab;
  }
  const cat = props.state.assets.active_category;
  if ((ASSET_BACKED_TABS as readonly string[]).includes(cat)) {
    return cat as AssetBackedTab;
  }
  return "character";
}

const active_tab = ref<LibraryCategory>(resolve_initial_tab());
const show_all_chats = ref(false);
const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));

const discard_action = shallowRef<(() => void) | null>(null);
let panel_guard: PanelGuard | null = null;

provide(DISCARD_HOST_KEY, {
  ask(action) {
    discard_action.value = action;
  },
  attach(guard) {
    panel_guard = guard;
    return () => {
      if (panel_guard === guard) {
        panel_guard = null;
      }
    };
  },
});

function leave_panel(action: () => void): void {
  if (panel_guard === null) {
    action();
  } else {
    panel_guard(action);
  }
}

const attach_to_window = inject(PAGE_GUARD_KEY, null);
if (attach_to_window !== null) {
  onBeforeUnmount(attach_to_window(leave_panel));
}

function confirm_discard(): void {
  const action = discard_action.value;
  discard_action.value = null;
  action?.();
}

function keep_editing(): void {
  discard_action.value = null;
  try_assets_store()?.set_active_tab(active_tab.value);
}

watch(
  () => try_assets_store()?.active_tab,
  (next) => {
    if (next !== undefined && next !== active_tab.value) {
      leave_panel(() => {
        active_tab.value = next;
      });
    }
  },
);

onMounted(() => {
  void try_vocabulary_store()
    ?.load_custom_tags()
    .catch(() => undefined);
});

function select_tab(value: string): void {
  const next = value as LibraryCategory;
  leave_panel(() => {
    active_tab.value = next;
    try_assets_store()?.set_active_tab(next);
    if ((ASSET_BACKED_TABS as readonly string[]).includes(next)) {
      props.controller.set_active_asset_category(next as AssetCategory);
    }
  });
}

function bound_elsewhere(payload: Readonly<Record<string, unknown>>): boolean {
  const chat_id = payload.chat_id;
  return typeof chat_id === "string" && chat_id !== "" && chat_id !== active_chat_id.value;
}

/** Entries the list shows: global ones and the active chat's, or every chat's when asked. */
function listed_count(category: AssetBackedTab): number {
  const records = props.state.assets.records[category];
  return show_all_chats.value
    ? records.length
    : records.filter((record) => !bound_elsewhere(record.payload)).length;
}

/** The switch only matters once some character or outfit belongs to another chat. */
const has_other_chat_entries = computed(() =>
  [...props.state.assets.records.character, ...props.state.assets.records.outfit].some((record) =>
    bound_elsewhere(record.payload),
  ),
);

const assets_loading = computed(() => props.state.loading.has("assets"));
const vocabulary_loading = computed(() => props.state.loading.has("vocabulary"));
const resolved_locale = computed<"en" | "zh-CN">(() => (locale.value === "zh-CN" ? "zh-CN" : "en"));

const tab_items = computed<readonly AppTabItem[]>(() => {
  const vocab_store = try_vocabulary_store();
  return [
    {
      value: "character",
      label: t("assets.tabs.characters"),
      icon: Users,
      count: assets_loading.value ? undefined : listed_count("character"),
    },
    {
      value: "outfit",
      label: t("assets.tabs.outfits"),
      icon: Shirt,
      count: assets_loading.value ? undefined : listed_count("outfit"),
    },
    {
      value: "lora",
      label: t("assets.tabs.lora"),
      icon: Layers,
      count: assets_loading.value ? undefined : listed_count("lora"),
    },
    {
      value: "vibe",
      label: t("assets.tabs.vibe"),
      icon: Palette,
      count: assets_loading.value ? undefined : listed_count("vibe"),
    },
    {
      value: "workflow",
      label: t("assets.tabs.workflow"),
      icon: Workflow,
      count: assets_loading.value ? undefined : listed_count("workflow"),
    },
    {
      value: "prompt_preset",
      label: t("assets.tabs.prompt_presets"),
      icon: SlidersHorizontal,
      count: props.state.prompt.presets.length,
    },
    {
      value: "prompt_tag",
      label: t("assets.tabs.prompt_tags"),
      icon: ShieldCheck,
    },
    {
      value: "vocabulary",
      label: t("assets.tabs.vocabulary"),
      icon: BookOpen,
      count: vocab_store !== null ? vocab_store.custom_tags.length : undefined,
    },
  ];
});

async function duplicate_preset(preset_id: Uuid, display_name: string): Promise<void> {
  const copy = await props.controller.duplicate_prompt_preset(preset_id, display_name);
  await props.controller.select_prompt_preset(copy.id);
  try_toast_store()?.success(t("assets.duplicated_toast", { name: copy.display_name }));
}
</script>

<template>
  <div class="flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden">
    <AppTabs
      :model-value="active_tab"
      :items="tab_items"
      :aria-label="t('nav.assets')"
      bar
      class="flex-1 min-h-0 overflow-hidden"
      @update:model-value="select_tab"
    >
      <CharacterPanel
        v-if="active_tab === 'character'"
        :records="state.assets.records.character"
        :outfit-records="state.assets.records.outfit"
        :loading="assets_loading"
        :controller="controller"
        :show-all-chats="show_all_chats"
        :has-other-chat-entries="has_other_chat_entries"
        @update:show-all-chats="(val) => (show_all_chats = val)"
      />
      <OutfitPanel
        v-else-if="active_tab === 'outfit'"
        :records="state.assets.records.outfit"
        :character-records="state.assets.records.character"
        :loading="assets_loading"
        :controller="controller"
        :show-all-chats="show_all_chats"
        :has-other-chat-entries="has_other_chat_entries"
        @update:show-all-chats="(val) => (show_all_chats = val)"
      />
      <LoraPanel
        v-else-if="active_tab === 'lora'"
        :records="state.assets.records.lora"
        :character-records="state.assets.records.character"
        :loading="assets_loading"
        :controller="controller"
      />
      <VibePanel
        v-else-if="active_tab === 'vibe'"
        :records="state.assets.records.vibe"
        :loading="assets_loading"
        :controller="controller"
      />
      <WorkflowPanel
        v-else-if="active_tab === 'workflow'"
        :records="state.assets.records.workflow"
        :loading="assets_loading"
        :controller="controller"
      />
      <PromptView
        v-else-if="active_tab === 'prompt_preset'"
        :state="state"
        :test-regex="(rule, sample) => controller.test_prompt_regex(rule, sample)"
        @select-preset="(id) => void report_failure(t, () => controller.select_prompt_preset(id))"
        @new-preset="() => controller.start_new_prompt_preset()"
        @duplicate-preset="(id, name) => void report_failure(t, () => duplicate_preset(id, name))"
        @bulk-delete-presets="(ids) => void controller.bulk_remove_prompt_presets(ids)"
        @update-draft="(patch) => controller.update_prompt_draft(patch)"
        @save="(draft) => void controller.save_prompt_preset(draft)"
      />
      <PromptTagPresetPanel
        v-else-if="active_tab === 'prompt_tag'"
        :records="state.assets.records.prompt_tag"
        :loading="assets_loading"
        :controller="controller"
      />
      <VocabularyPanel
        v-else
        :catalog="state.assets.vocabulary_catalog"
        :install-command="state.assets.vocabulary_install_command"
        :catalog-failure="state.failures.get('vocabulary') ?? null"
        :loading="vocabulary_loading"
        :controller="controller"
        :locale="resolved_locale"
      />
    </AppTabs>

    <ConfirmDialog
      :open="discard_action !== null"
      :title="t('confirmations.discard_unsaved.title')"
      :description="t('confirmations.discard_unsaved.description')"
      :confirm-label="t('confirmations.discard_unsaved.discard_action')"
      :cancel-label="t('confirmations.discard_unsaved.stay_action')"
      @update:open="
        (open) => {
          if (!open) keep_editing();
        }
      "
      @confirm="confirm_discard"
    />
  </div>
</template>
