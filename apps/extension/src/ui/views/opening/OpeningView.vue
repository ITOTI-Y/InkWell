<script setup lang="ts">
import type { WorldInfoOverrides } from "@tavern-canvas/contracts";
import { computed, inject, onMounted, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";

import { failure_code } from "../../../modules/failure.js";
import type { OpeningHost } from "../../../modules/opening/opening_host.js";
import {
  builtin_template,
  type BuiltinStepId,
  type OpeningTemplate,
} from "../../../modules/opening/opening_model.js";
import StateSurface from "../../components/StateSurface.vue";
import { OPENING_KEY } from "../../contracts/opening_port.js";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import type { StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useOpeningStore, useSettingsStore, useToastStore } from "../../stores/index.js";
import OpeningBooks from "./OpeningBooks.vue";
import OpeningBuild from "./OpeningBuild.vue";
import OpeningSectionSwitch from "./OpeningSectionSwitch.vue";
import OpeningTemplates from "./OpeningTemplates.vue";
import { use_opening_messages } from "./use_opening_messages.js";

defineProps<{
  readonly state?: StudioState;
  readonly controller?: StudioController;
}>();

const { t } = useI18n();
const port = inject(OPENING_KEY, null);
const ready = use_opening_messages();

const opening_store = useOpeningStore();
const settings_store = useSettingsStore();
const toast = useToastStore();
const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));

const host = shallowRef<OpeningHost | null>(null);
const host_failure = ref<string | null>(null);
const host_error = computed(() => {
  const failure = host_failure.value ?? opening_store.lists_error;
  return failure === null ? null : error_label(t, failure);
});

/** Reads the world book, preset and chat binding lists again, after a write or a chat switch. */
function refresh_lists(): void {
  if (host.value !== null) {
    opening_store.refresh_lists(host.value);
  }
}

onMounted(async () => {
  if (port === null) {
    return;
  }
  void opening_store.hydrate_slims(port);
  try {
    host.value = await port.host();
    refresh_lists();
  } catch (error) {
    host_failure.value = failure_code(error);
  }
});

watch(active_chat_id, refresh_lists);

function step_text(id: BuiltinStepId): { readonly name: string; readonly instruction: string } {
  switch (id) {
    case "genre":
      return {
        name: t("opening.builtin.genre_name"),
        instruction: t("opening.builtin.genre_text"),
      };
    case "world":
      return {
        name: t("opening.builtin.world_name"),
        instruction: t("opening.builtin.world_text"),
      };
    case "cast":
      return { name: t("opening.builtin.cast_name"), instruction: t("opening.builtin.cast_text") };
    case "rules":
      return {
        name: t("opening.builtin.rules_name"),
        instruction: t("opening.builtin.rules_text"),
      };
    case "opening":
      return {
        name: t("opening.builtin.opening_name"),
        instruction: t("opening.builtin.opening_text"),
      };
  }
}

/** The built-in template follows the page's locale; saved templates keep the text they were saved with. */
const templates = computed<readonly OpeningTemplate[]>(() =>
  ready.value
    ? [builtin_template(step_text, t("opening.builtin.name")), ...opening_store.templates]
    : [],
);

function current_overrides(): WorldInfoOverrides {
  return (
    settings_store.settings?.world_info_overrides ?? {
      no_recursion_books: [],
      slim_books: [],
      slim_guidance: "",
      slim_min_length: 300,
      slim_max_ratio: 0.75,
      slim_concurrency: 4,
    }
  );
}

const no_recursion_books = computed(() => current_overrides().no_recursion_books);
const slim_books = computed(() => current_overrides().slim_books);
const slim_guidance = computed(() => current_overrides().slim_guidance);
const slim_min_length = computed(() => current_overrides().slim_min_length);
const slim_max_ratio = computed(() => current_overrides().slim_max_ratio);
const slim_concurrency = computed(() => current_overrides().slim_concurrency);

async function update_overrides(patch: Partial<WorldInfoOverrides>): Promise<void> {
  if ((await settings_store.update_world_info_overrides(patch)) === null) {
    toast.error(
      t("opening.errors.settings"),
      error_label(t, settings_store.save_error?.code ?? "command_failed"),
    );
  }
}

function set_slim_guidance(text: string): void {
  if (text === slim_guidance.value) {
    return;
  }
  void update_overrides({ slim_guidance: text });
}

function set_slim_config(patch: {
  readonly slim_min_length?: number;
  readonly slim_max_ratio?: number;
  readonly slim_concurrency?: number;
}): void {
  void update_overrides(patch);
}

function set_slim(book: string, value: boolean): void {
  const others = slim_books.value.filter((name) => name !== book);
  void update_overrides({
    slim_books: value ? [...others, book] : others,
  });
}

function set_no_recursion(book: string, value: boolean): void {
  const others = no_recursion_books.value.filter((name) => name !== book);
  void update_overrides({
    no_recursion_books: value ? [...others, book] : others,
  });
}
</script>

<template>
  <StateSurface v-if="!ready" status="loading" />
  <StateSurface
    v-else-if="port === null"
    status="empty"
    :empty-title="t('opening.unavailable_title')"
    :empty-message="t('opening.unavailable_message')"
  />
  <div v-else class="flex flex-1 flex-col min-h-0 overflow-hidden">
    <div class="flex items-center justify-between gap-3 shrink-0 pr-4">
      <div class="min-w-0 flex-1">
        <OpeningSectionSwitch
          v-model="opening_store.active_section"
          :draft-count="opening_store.drafts.length"
          :book-count="opening_store.lists.books.length"
          :template-count="templates.length"
        />
      </div>
      <span
        v-if="opening_store.has_active_request"
        class="iw-badge iw-badge--accent iw-badge--pill shrink-0"
        data-testid="opening-background-indicator"
      >
        <span class="iw-dot iw-dot--pulse" />
        {{ t("opening.status.background_running") }}
      </span>
    </div>

    <OpeningBuild
      v-if="opening_store.active_section === 'build'"
      :port="port"
      :host="host"
      :host-error="host_error"
      :lists="opening_store.lists"
      :templates="templates"
      @refresh-lists="refresh_lists"
    />
    <OpeningBooks
      v-else-if="opening_store.active_section === 'books'"
      :host="host"
      :host-error="host_error"
      :lists="opening_store.lists"
      :no-recursion-books="no_recursion_books"
      :slim-books="slim_books"
      :slim-guidance="slim_guidance"
      :slim-min-length="slim_min_length"
      :slim-max-ratio="slim_max_ratio"
      :slim-concurrency="slim_concurrency"
      :port="port"
      @refresh-lists="refresh_lists"
      @set-no-recursion="set_no_recursion"
      @set-slim="set_slim"
      @set-slim-guidance="set_slim_guidance"
      @set-slim-config="set_slim_config"
    />
    <OpeningTemplates v-else :templates="templates" />
  </div>
</template>
