<script setup lang="ts">
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronsRight,
  Copy,
  Download,
  FileText,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-vue-next";
import { computed, inject, nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import { AnalysisParseError } from "../../../modules/illustration/analysis_error.js";
import type { OpeningCharacter, OpeningHost } from "../../../modules/opening/opening_host.js";
import {
  BUILTIN_TEMPLATE_ID,
  change_description,
  empty_state,
  plain,
  settle_interrupted,
  type OpeningDraft,
  type OpeningEntry,
  type OpeningStepState,
  type OpeningTemplate,
  type WrittenEntry,
} from "../../../modules/opening/opening_model.js";
import { draft_entries, draft_markdown } from "../../../modules/opening/opening_output.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppSelect from "../../components/AppSelect.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import {
  CrudRail,
  PageHeader,
  SectionCard,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import { copy_text } from "../../clipboard.js";
import type { OpeningLists, OpeningPort } from "../../contracts/opening_port.js";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import { error_label } from "../../error_label.js";
import { is_composing } from "../../keyboard.js";
import { useOpeningStore, useSettingsStore, useToastStore } from "../../stores/index.js";
import OpeningEntryCard from "./OpeningEntryCard.vue";
import OpeningWriteDialog from "./OpeningWriteDialog.vue";
import { ignore_double_click } from "./ignore_double_click.js";

const props = defineProps<{
  readonly port: OpeningPort;
  readonly host: OpeningHost | null;
  readonly hostError: string | null;
  readonly lists: OpeningLists;
  readonly templates: readonly OpeningTemplate[];
}>();

const emit = defineEmits<{
  "refresh-lists": [];
}>();

const { t } = useI18n();
const opening_store = useOpeningStore();
const settings_store = useSettingsStore();
const toast = useToastStore();
const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));

const DESCRIPTION_MAX_LENGTH = 4000;

/* ---------- Drafts ---------- */

const draft_search = ref("");
const detail_open = ref(true);
const action_error = ref<string | null>(null);
const save_error = computed(() =>
  draft.value === null ? null : opening_store.save_error(draft.value.id),
);

if (opening_store.selected_draft_id === null && opening_store.drafts[0] !== undefined) {
  opening_store.selected_draft_id = opening_store.drafts[0].id;
}

const draft = computed<OpeningDraft | null>(() =>
  opening_store.selected_draft_id === null
    ? null
    : opening_store.draft(opening_store.selected_draft_id),
);

function step_states(item: OpeningDraft): readonly string[] {
  return item.states.map((state, index) =>
    state.status === "pending" && item.started && index === item.current ? "asking" : state.status,
  );
}

function draft_meta(item: OpeningDraft): string {
  if (!item.started) {
    return t("opening.draft.not_started");
  }
  if (item.states.every((state) => state.status === "done")) {
    return t("opening.draft.finished");
  }
  return t("opening.draft.at_step", { n: item.current + 1, total: item.steps.length });
}

const filtered_drafts = computed(() => {
  const needle = draft_search.value.trim().toLowerCase();
  if (needle === "") {
    return opening_store.drafts;
  }
  return opening_store.drafts.filter(
    (item) =>
      item.display_name.toLowerCase().includes(needle) ||
      item.description.toLowerCase().includes(needle),
  );
});

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_drafts.value.map((item) => ({
    id: item.id,
    title: item.display_name,
    subtitle: draft_meta(item),
  })),
);

function draft_by_id(id: string): OpeningDraft | undefined {
  return opening_store.drafts.find((item) => item.id === id);
}

function select_draft(id: string): void {
  opening_store.selected_draft_id = id;
  detail_open.value = true;
}

function template_by_id(id: string): OpeningTemplate | undefined {
  return props.templates.find((template) => template.id === id);
}

/** Selected before it is saved, so the page shows it at once. */
const add_draft = ignore_double_click(async (item: OpeningDraft) => {
  opening_store.selected_draft_id = item.id;
  detail_open.value = true;
  await opening_store.add(item);
});

async function new_draft(): Promise<void> {
  const template = template_by_id(BUILTIN_TEMPLATE_ID) ?? props.templates[0];
  if (template === undefined) {
    return;
  }
  const item: OpeningDraft = {
    id: crypto.randomUUID(),
    kind: "draft",
    display_name: t("opening.draft.new_name", { n: opening_store.drafts.length + 1 }),
    created_at: new Date().toISOString(),
    description: "",
    template_name: template.display_name,
    steps: template.steps.map((step) => ({ ...step })),
    states: template.steps.map(empty_state),
    current: 0,
    started: false,
    connection: { kind: "analysis" },
    preset_name: "in_use",
    worldbooks: [],
    card: null,
    use_greeting: false,
    written: {},
  };
  await add_draft(item);
}

async function duplicate_draft(): Promise<void> {
  const current = draft.value;
  if (current === null) {
    return;
  }
  const copy: OpeningDraft = {
    ...plain(current),
    id: crypto.randomUUID(),
    display_name: t("opening.draft.copy_name", { name: current.display_name }),
    created_at: new Date().toISOString(),
  };
  settle_interrupted(copy);
  await add_draft(copy);
}

const confirm_delete = ref(false);
const deleting = ref(false);

async function delete_draft(): Promise<void> {
  const current = draft.value;
  if (current === null) {
    return;
  }
  deleting.value = true;
  try {
    await opening_store.remove(current.id);
    confirm_delete.value = false;
    opening_store.selected_draft_id = opening_store.drafts[0]?.id ?? null;
  } finally {
    deleting.value = false;
  }
}

function edit(change: (item: OpeningDraft) => void, debounce = false): void {
  if (draft.value !== null) {
    opening_store.edit(draft.value, change, { debounce });
  }
}

/* ---------- Draft Settings ---------- */

const template_options = computed(() =>
  props.templates.map((template) => ({ value: template.id, label: template.display_name })),
);
const chosen_template = ref<string>(BUILTIN_TEMPLATE_ID);

watch(
  () => draft.value?.template_name,
  (name) => {
    chosen_template.value =
      props.templates.find((template) => template.display_name === name)?.id ?? BUILTIN_TEMPLATE_ID;
  },
  { immediate: true },
);

function choose_template(id: string | undefined): void {
  const template = id === undefined ? undefined : template_by_id(id);
  if (template === undefined) {
    return;
  }
  chosen_template.value = template.id;
  edit((item) => {
    item.template_name = template.display_name;
    item.steps = template.steps.map((step) => ({ ...step }));
    item.states = template.steps.map(empty_state);
    item.current = 0;
  });
}

const connection_options = computed(() => [
  { value: "analysis", label: t("opening.settings.connection_analysis") },
  { value: "current", label: t("opening.settings.connection_current") },
  ...props.lists.proxies.map((name) => ({
    value: `proxy:${name}`,
    label: t("opening.settings.connection_proxy", { name }),
  })),
]);

const connection_value = computed(() => {
  const connection = draft.value?.connection;
  return connection?.kind === "proxy_preset"
    ? `proxy:${connection.proxy_preset}`
    : connection?.kind;
});

function choose_connection(value: string | undefined): void {
  if (value === undefined) {
    return;
  }
  edit((item) => {
    item.connection = value.startsWith("proxy:")
      ? { kind: "proxy_preset", proxy_preset: value.slice("proxy:".length) }
      : value === "current"
        ? { kind: "current" }
        : { kind: "analysis" };
  });
}

const preset_options = computed(() =>
  props.lists.presets.map((name) => ({
    value: name,
    label: name === "in_use" ? t("opening.settings.preset_in_use") : name,
  })),
);

function choose_preset(value: string | undefined): void {
  if (value !== undefined) {
    edit((item) => {
      item.preset_name = value;
    });
  }
}

function toggle_worldbook(name: string): void {
  edit((item) => {
    item.worldbooks = item.worldbooks.includes(name)
      ? item.worldbooks.filter((book) => book !== name)
      : [...item.worldbooks, name].slice(0, 20);
  });
}

const character = ref<OpeningCharacter | null>(null);

watch(
  [() => opening_store.selected_draft_id, () => props.host, active_chat_id],
  () => {
    character.value = props.host?.character() ?? null;
  },
  { immediate: true },
);

function toggle_card(value: boolean | "indeterminate"): void {
  const source = character.value;
  edit((item) => {
    if (value === true && source !== null) {
      item.card = {
        name: source.name,
        description: source.description,
        personality: source.personality,
        scenario: source.scenario,
        first_message: source.first_message,
      };
      item.worldbooks = [...new Set([...item.worldbooks, ...source.worldbooks])].slice(0, 20);
      return;
    }
    item.card = null;
    item.use_greeting = false;
  });
}

function toggle_greeting(value: boolean | "indeterminate"): void {
  edit((item) => {
    item.use_greeting = value === true && item.card !== null;
  });
}

function connection_label(item: OpeningDraft): string {
  return (
    connection_options.value.find((option) => option.value === connection_value.value)?.label ??
    item.connection.kind
  );
}

/* ---------- Steps ---------- */

const busy = computed(() => (draft.value === null ? null : opening_store.busy(draft.value.id)));
const flow_error = computed(() =>
  draft.value === null ? null : opening_store.error(draft.value.id),
);
const step = computed(() => draft.value?.steps[draft.value.current] ?? null);
const state = computed<OpeningStepState | null>(
  () => draft.value?.states[draft.value.current] ?? null,
);
const is_last = computed(
  () => draft.value !== null && draft.value.current === draft.value.steps.length - 1,
);
const has_result = computed(
  () => state.value?.status === "done" || state.value?.status === "stale",
);
const has_stale = computed(
  () => draft.value?.states.some((item) => item.status === "stale") ?? false,
);

function error_text(error: unknown): string {
  if (error instanceof AnalysisParseError) {
    return t("opening.errors.unparsable", { excerpt: error.excerpt });
  }
  return t("opening.errors.failed", { reason: error_label(t, error) });
}

function step_tag(status: string): string {
  return status === "stale" ? t("opening.steps.stale") : "";
}

function can_open(index: number): boolean {
  const item = draft.value;
  return item !== null && (item.states[index]?.status !== "pending" || index === item.current);
}

function open_step(index: number): void {
  edit((item) => {
    item.current = index;
  });
}

async function start(): Promise<void> {
  const item = draft.value;
  if (item === null || item.description.trim() === "") {
    return;
  }
  edit((current) => {
    current.started = true;
  });
  await opening_store.run_step(props.port, item, 0);
}

/* ---------- Description Editing ---------- */

const editing_description = ref(false);
const description_text = ref("");

function edit_description(): void {
  description_text.value = draft.value?.description ?? "";
  editing_description.value = true;
}

function save_description(): void {
  const text = description_text.value;
  edit((item) => {
    change_description(item, text);
  });
  editing_description.value = false;
}

/* ---------- Interactive Q&A ---------- */

const picked = ref<readonly string[]>([]);
const other = ref("");
const refine_open = ref(false);
const refine_feedback = ref("");
const more_open = ref(false);
const more_focus = ref("");
const more_input = ref<HTMLInputElement | null>(null);

function submit_refine(event: KeyboardEvent): void {
  if (!is_composing(event)) {
    void refine();
  }
}

async function refine(): Promise<void> {
  const item = draft.value;
  if (item === null || busy.value !== null) {
    return;
  }
  const feedback = refine_feedback.value;
  refine_open.value = false;
  refine_feedback.value = "";
  await opening_store.refine_question(props.port, item, feedback);
}

async function open_more(): Promise<void> {
  more_open.value = true;
  await nextTick();
  more_input.value?.focus();
}

watch(
  () => [draft.value?.id, draft.value?.current],
  () => {
    more_open.value = false;
    more_focus.value = "";
    refine_open.value = false;
    refine_feedback.value = "";
    editing_message.value = false;
    added_entry.value = null;
  },
);

function submit_more(event: KeyboardEvent): void {
  if (!is_composing(event)) {
    void ask_more();
  }
}

const next_step = ignore_double_click(async () => {
  if (draft.value !== null) {
    await opening_store.next(props.port, draft.value);
  }
});

async function ask_more(): Promise<void> {
  const item = draft.value;
  if (item === null || busy.value !== null) {
    return;
  }
  const focus = more_focus.value;
  more_open.value = false;
  more_focus.value = "";
  await opening_store.ask_more(props.port, item, item.current, focus);
}

watch(
  () => state.value?.question,
  () => {
    picked.value = [];
    other.value = "";
  },
);

function pick(label: string): void {
  const question = state.value?.question;
  if (question === null || question === undefined) {
    return;
  }
  if (!question.multiple) {
    picked.value = picked.value.includes(label) ? [] : [label];
    return;
  }
  picked.value = picked.value.includes(label)
    ? picked.value.filter((item) => item !== label)
    : [...picked.value, label];
}

async function answer(): Promise<void> {
  if (draft.value !== null) {
    await opening_store.answer(props.port, draft.value, picked.value, other.value);
  }
}

function answer_text(selected: readonly string[], typed: string): string {
  const parts = [...selected, ...(typed === "" ? [] : [typed])];
  return parts.length === 0 ? t("opening.ask.left_to_model") : parts.join(t("opening.ask.joiner"));
}

/* ---------- Results & Entries ---------- */

/** Joins the draft only when it is saved. */
const added_entry = ref<OpeningEntry | null>(null);

function save_entry(index: number, entry: OpeningEntry): void {
  edit((item) => {
    const entries = item.states[index]?.entries;
    const position = entries?.findIndex((candidate) => candidate.id === entry.id) ?? -1;
    if (entries !== undefined && position >= 0) {
      entries[position] = entry;
    }
  });
}

function remove_entry(index: number, id: string): void {
  const item_id = draft.value?.id;
  const entries = draft.value?.states[index]?.entries ?? [];
  const position = entries.findIndex((entry) => entry.id === id);
  const removed = entries[position];
  if (item_id !== undefined && removed !== undefined) {
    const snapshot = plain(removed);
    toast.defer_deletion({
      subject: { label: removed.title, count: 1 },
      commit: () => Promise.resolve(),
      restore: () => {
        const owner = opening_store.draft(item_id);
        if (owner !== null) {
          opening_store.edit(owner, (current) => {
            const target = current.states[index];
            if (target !== undefined && !target.entries.some((entry) => entry.id === id)) {
              target.entries.splice(Math.min(position, target.entries.length), 0, snapshot);
            }
          });
        }
      },
    });
  }
  edit((item) => {
    const target = item.states[index];
    if (target !== undefined) {
      target.entries = target.entries.filter((entry) => entry.id !== id);
    }
  });
}

function add_entry(): void {
  added_entry.value = {
    id: crypto.randomUUID(),
    title: t("opening.entry.new_title"),
    constant: false,
    keys: [],
    content: "",
  };
}

function save_added(index: number, entry: OpeningEntry): void {
  edit((item) => {
    item.states[index]?.entries.push(entry);
  });
  added_entry.value = null;
}

const editing_message = ref(false);
const message_speaker = ref("");
const message_text = ref("");

function edit_message(): void {
  message_speaker.value = state.value?.message?.speaker ?? "";
  message_text.value = state.value?.message?.text ?? "";
  editing_message.value = true;
}

function save_message(): void {
  const index = draft.value?.current ?? 0;
  edit((item) => {
    const target = item.states[index];
    if (target !== undefined) {
      target.message = { speaker: message_speaker.value.trim(), text: message_text.value };
    }
  });
  editing_message.value = false;
}

/* ---------- Outputs ---------- */

const all_entries = computed(() => (draft.value === null ? [] : draft_entries(draft.value)));
const message = computed(() => {
  const states = draft.value?.states ?? [];
  return [...states].reverse().find((item) => item.message !== null)?.message ?? null;
});

const default_depth = computed(
  () => settings_store.settings?.illustration.opening_default_depth ?? 4,
);

const write_open = ref(false);

function written(book: string, snapshot: WrittenEntry[]): void {
  edit((item) => {
    item.written = { ...item.written, [book]: snapshot };
  });
}

function write_finished(book: string): void {
  toast.success(t("opening.output.book_written", { book }));
  emit("refresh-lists");
}

function open_write(): void {
  action_error.value = null;
  write_open.value = true;
}

const append_open = ref(false);
const appending = ref(false);
const chat_name = computed(() => (append_open.value ? (props.host?.chat_name() ?? null) : null));

async function append(): Promise<void> {
  const text = message.value;
  if (props.host === null || text === null || appending.value) {
    return;
  }
  action_error.value = null;
  appending.value = true;
  try {
    await props.host.append_character_message(text.speaker, text.text);
    append_open.value = false;
    toast.success(t("opening.output.message_added"));
  } catch (error) {
    action_error.value = t("opening.output.append_failed", { reason: error_label(t, error) });
    append_open.value = false;
  } finally {
    appending.value = false;
  }
}

function markdown(): string {
  const item = draft.value;
  return item === null
    ? ""
    : draft_markdown(item, {
        description: t("opening.markdown.description"),
        constant: t("opening.entry.constant"),
        keys: t("opening.entry.keys_label"),
      });
}

async function copy_markdown(): Promise<void> {
  action_error.value = null;
  try {
    await copy_text(markdown());
    toast.success(t("opening.output.copied"));
  } catch (error) {
    action_error.value = error_label(t, error);
  }
}

function download_markdown(): void {
  const url = URL.createObjectURL(new Blob([markdown()], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${draft.value?.display_name ?? "opening"}.md`;
  link.click();
  URL.revokeObjectURL(url);
}

const show_known = ref(false);

watch(
  () => opening_store.selected_draft_id,
  () => {
    action_error.value = null;
    editing_description.value = false;
  },
);

function dot_color_class(status: string): string {
  if (status === "done") return "bg-[var(--iw-success)]";
  if (status === "asking") return "bg-[var(--iw-accent)]";
  if (status === "stale") return "bg-[var(--iw-warning)]";
  return "bg-[var(--iw-border-hover)]";
}
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="detail_open"
    mode="drawer"
    :rail-aria-label="t('opening.draft.list_label')"
    :back-label="t('opening.draft.list_title')"
    :detail-title="draft?.display_name ?? t('opening.title')"
  >
    <template #rail>
      <CrudRail
        :title="t('opening.draft.list_title')"
        :items="rail_items"
        :selected-id="opening_store.selected_draft_id"
        :search-query="draft_search"
        :search-placeholder="t('opening.draft.search_placeholder')"
        :new-label="t('opening.draft.new')"
        :empty-text="t('opening.draft.list_empty')"
        @update:search-query="draft_search = $event"
        @select="select_draft"
        @create="() => void new_draft()"
      >
        <template #item-trailing="{ item }">
          <span
            v-if="draft_by_id(item.id)"
            class="inline-flex items-center gap-1 shrink-0"
            aria-hidden="true"
          >
            <i
              v-for="(st, idx) in step_states(draft_by_id(item.id)!)"
              :key="idx"
              class="block w-2.5 h-1 rounded-full"
              :class="dot_color_class(st)"
            />
          </span>
        </template>
      </CrudRail>
    </template>

    <template #drawer-actions>
      <AppButton
        :icon="Plus"
        :label="t('opening.draft.new')"
        variant="soft"
        size="xs"
        @click="() => void new_draft()"
      />
    </template>

    <div class="iw-main-inner">
      <p v-if="hostError !== null" class="iw-field-error m-0">
        {{ t("opening.errors.host", { reason: hostError }) }}
      </p>
      <p v-if="save_error !== null" class="iw-field-error m-0" role="alert">
        {{ t("opening.errors.save", { reason: error_label(t, save_error) }) }}
      </p>
      <p v-if="action_error !== null" class="iw-field-error m-0" role="alert">
        {{ action_error }}
      </p>

      <!-- No draft yet -->
      <SectionCard
        v-if="draft === null"
        :title="t('opening.title')"
        :subtitle="t('opening.empty_hint')"
      >
        <div class="iw-row">
          <AppButton
            :icon="Plus"
            :label="t('opening.draft.new')"
            variant="primary"
            @click="() => void new_draft()"
          />
        </div>
      </SectionCard>

      <!-- Draft setup (not started yet) -->
      <template v-else-if="!draft.started">
        <PageHeader
          :title="draft.display_name || t('opening.title')"
          :subtitle="t('opening.draft.step_count', { n: draft.steps.length })"
          :badge="draft.template_name"
          badge-variant="accent"
        >
          <template #actions>
            <AppButton
              :icon="Copy"
              :label="t('opening.draft.duplicate')"
              variant="ghost"
              size="sm"
              @click="() => void duplicate_draft()"
            />
            <AppButton
              :icon="Trash2"
              :label="t('opening.draft.delete')"
              variant="destructive"
              size="sm"
              @click="confirm_delete = true"
            />
          </template>
        </PageHeader>

        <SectionCard>
          <FieldGroup :label="t('opening.draft.name_label')">
            <template #default="{ fieldId }">
              <input
                :id="fieldId"
                :value="draft.display_name"
                class="iw-input"
                maxlength="60"
                @input="
                  edit((item) => {
                    item.display_name = ($event.target as HTMLInputElement).value;
                  }, true)
                "
              />
            </template>
          </FieldGroup>

          <FieldGroup
            :label="t('opening.draft.description_label')"
            :hint="t('opening.draft.description_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <textarea
                :id="fieldId"
                :value="draft.description"
                class="iw-textarea !min-h-[120px]"
                :maxlength="DESCRIPTION_MAX_LENGTH"
                :aria-describedby="describedBy"
                :placeholder="t('opening.draft.description_placeholder')"
                @input="
                  edit((item) => {
                    item.description = ($event.target as HTMLTextAreaElement).value;
                  }, true)
                "
              />
              <div class="text-right text-xs text-[var(--iw-text-muted)] iw-mono tc-tabular-nums">
                {{ draft.description.length }} / {{ DESCRIPTION_MAX_LENGTH }}
              </div>
            </template>
          </FieldGroup>

          <div class="iw-grid-3">
            <FieldGroup :label="t('opening.settings.template_label')">
              <template #default="{ fieldId }">
                <AppSelect
                  :id="fieldId"
                  :model-value="chosen_template"
                  :options="template_options"
                  :placeholder="t('opening.settings.template_label')"
                  @update:model-value="choose_template"
                />
              </template>
            </FieldGroup>

            <FieldGroup :label="t('opening.settings.connection_label')">
              <template #default="{ fieldId }">
                <AppSelect
                  :id="fieldId"
                  :model-value="connection_value"
                  :options="connection_options"
                  :placeholder="t('opening.settings.connection_label')"
                  @update:model-value="choose_connection"
                />
              </template>
            </FieldGroup>

            <FieldGroup :label="t('opening.settings.preset_label')">
              <template #default="{ fieldId }">
                <AppSelect
                  :id="fieldId"
                  :model-value="draft.preset_name"
                  :options="preset_options"
                  :placeholder="t('opening.settings.preset_label')"
                  @update:model-value="choose_preset"
                />
              </template>
            </FieldGroup>
          </div>

          <FieldGroup
            :label="t('opening.settings.worldbooks_label')"
            :hint="t('opening.settings.worldbooks_hint')"
          >
            <div v-if="lists.books.length > 0" class="iw-row flex-wrap gap-2">
              <button
                v-for="name in lists.books"
                :key="name"
                type="button"
                class="iw-chip"
                :class="draft.worldbooks.includes(name) && 'is-active'"
                :aria-pressed="draft.worldbooks.includes(name)"
                @click="toggle_worldbook(name)"
              >
                <AppIcon :icon="BookOpen" :size="14" />
                {{ name }}
              </button>
            </div>
            <p v-else class="iw-hint m-0">{{ t("opening.settings.no_worldbooks") }}</p>
          </FieldGroup>

          <FieldGroup
            :label="t('opening.settings.card_label')"
            :hint="t('opening.settings.card_hint')"
          >
            <div class="iw-row flex-wrap gap-4">
              <AppCheckbox
                :model-value="draft.card !== null"
                :label="
                  draft.card !== null
                    ? t('opening.settings.card_use', { name: draft.card.name })
                    : character !== null
                      ? t('opening.settings.card_use', { name: character.name })
                      : t('opening.settings.card_none')
                "
                :disabled="draft.card === null && character === null"
                @update:model-value="toggle_card"
              />
              <AppCheckbox
                :model-value="draft.use_greeting"
                :label="t('opening.settings.greeting_use')"
                :disabled="draft.card === null || draft.card.first_message.trim() === ''"
                @update:model-value="toggle_greeting"
              />
            </div>
          </FieldGroup>

          <template #footer>
            <span class="iw-hint">{{
              t("opening.draft.step_count", { n: draft.steps.length })
            }}</span>
            <AppButton
              :icon="Sparkles"
              :label="t('opening.draft.start')"
              variant="primary"
              :pending="busy !== null"
              :disabled="draft.description.trim() === ''"
              @click="() => void start()"
            />
          </template>
        </SectionCard>
      </template>

      <!-- Active draft wizard -->
      <template v-else-if="step !== null && state !== null">
        <PageHeader
          :title="draft.display_name"
          :subtitle="draft.description"
          :badge="draft.template_name"
          badge-variant="accent"
        >
          <template #actions>
            <AppButton
              :icon="Pencil"
              :label="t('opening.draft.description_label')"
              variant="ghost"
              size="sm"
              :disabled="busy !== null || editing_description"
              @click="edit_description"
            />
            <AppButton
              class="lg:hidden"
              :icon="BookOpen"
              :label="t('opening.known.toggle')"
              variant="soft"
              size="sm"
              @click="show_known = !show_known"
            />
            <AppButton
              v-if="host !== null && all_entries.length > 0"
              :label="t('opening.output.book_action')"
              variant="primary"
              size="sm"
              :disabled="busy !== null"
              @click="open_write"
            />
            <AppButton
              :icon="Copy"
              :label="t('opening.draft.duplicate')"
              variant="ghost"
              size="sm"
              @click="() => void duplicate_draft()"
            />
            <AppButton
              :icon="Trash2"
              :label="t('opening.draft.delete')"
              variant="destructive"
              size="sm"
              @click="confirm_delete = true"
            />
          </template>
        </PageHeader>

        <!-- 5-Step Progress Indicator -->
        <nav
          class="flex items-center gap-1.5 overflow-x-auto pb-1"
          :aria-label="t('opening.steps.label')"
        >
          <button
            v-for="(item, index) in draft.steps"
            :key="item.id"
            type="button"
            class="inline-flex items-center gap-2 h-9 px-3 rounded-[var(--iw-r-control)] border text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors"
            :class="[
              index === draft.current
                ? 'bg-[var(--iw-nav-active-bg)] text-[var(--iw-accent-text)] border-[var(--iw-accent)]/35 shadow-[var(--iw-shadow-control)]'
                : 'bg-[var(--iw-surface)] text-[var(--iw-text-muted)] border-[var(--iw-hairline)] hover:text-[var(--iw-text)] hover:border-[var(--iw-border-hover)]',
            ]"
            :data-state="draft.states[index]?.status"
            :aria-current="index === draft.current ? 'step' : undefined"
            :disabled="!can_open(index) || busy !== null"
            @click="open_step(index)"
          >
            <span
              class="inline-grid place-items-center w-5 h-5 rounded-full text-[11.5px] font-semibold"
              :class="[
                index === draft.current
                  ? 'bg-[var(--iw-accent)] text-[var(--iw-on-accent)]'
                  : draft.states[index]?.status === 'done'
                    ? 'bg-[var(--iw-success-soft)] text-[var(--iw-success)]'
                    : 'bg-[var(--iw-raised)] text-[var(--iw-text-secondary)]',
              ]"
            >
              <AppIcon v-if="draft.states[index]?.status === 'done'" :icon="Check" :size="12" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span>{{ item.name }}</span>
            <span
              v-if="step_tag(draft.states[index]?.status ?? '') !== ''"
              class="iw-badge iw-badge--warning"
            >
              {{ step_tag(draft.states[index]?.status ?? "") }}
            </span>
          </button>
        </nav>

        <!-- NON-NEGOTIABLE: Aligned 2-column Build + Settled Facts layout (items-stretch!) -->
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_276px] gap-5 items-stretch">
          <div class="iw-stack min-w-0">
            <SectionCard v-if="editing_description" variant="tinted">
              <FieldGroup
                :label="t('opening.draft.description_label')"
                :hint="t('opening.draft.description_change_hint')"
              >
                <template #default="{ fieldId, describedBy }">
                  <textarea
                    :id="fieldId"
                    v-model="description_text"
                    class="iw-textarea"
                    :maxlength="DESCRIPTION_MAX_LENGTH"
                    :aria-describedby="describedBy"
                  />
                  <div class="text-right text-xs text-[var(--iw-text-muted)] iw-mono">
                    {{ description_text.length }} / {{ DESCRIPTION_MAX_LENGTH }}
                  </div>
                </template>
              </FieldGroup>
              <div class="iw-row justify-end gap-2">
                <AppButton
                  :label="t('common.actions.cancel')"
                  variant="ghost"
                  size="sm"
                  @click="editing_description = false"
                />
                <AppButton
                  :label="t('common.actions.save')"
                  variant="primary"
                  size="sm"
                  :disabled="
                    busy !== null ||
                    description_text.trim() === '' ||
                    description_text === draft.description
                  "
                  @click="save_description"
                />
              </div>
            </SectionCard>

            <div
              v-if="has_stale"
              class="iw-card iw-card--tinted !p-3.5 !flex-row items-center justify-between flex-wrap gap-3 border-[var(--iw-warning)]/35"
            >
              <span class="text-[13px] text-[var(--iw-text-secondary)]">
                {{ t("opening.steps.stale_banner") }}
              </span>
              <AppButton
                :icon="RefreshCw"
                :label="t('opening.steps.regenerate_stale')"
                variant="soft"
                size="sm"
                :pending="busy !== null"
                @click="() => void opening_store.regenerate_stale(port, draft!)"
              />
            </div>

            <!-- Answered Q&A History -->
            <SectionCard v-if="state.answers.length > 0" variant="tinted">
              <div
                v-for="(item, index) in state.answers"
                :key="index"
                class="iw-row iw-row--between gap-3 py-1"
              >
                <div class="min-w-0 flex-1 text-[13px]">
                  <div class="text-xs text-[var(--iw-text-muted)]">
                    {{ t("opening.ask.answered", { n: index + 1, question: item.question.text }) }}
                  </div>
                  <div class="font-medium text-[var(--iw-text)] mt-0.5">
                    {{ answer_text(item.selected, item.other) }}
                  </div>
                </div>
                <AppButton
                  :icon="Pencil"
                  :label="t('opening.ask.change')"
                  variant="ghost"
                  size="xs"
                  :disabled="busy !== null"
                  @click="opening_store.reask(draft!, draft!.current, index)"
                />
              </div>
            </SectionCard>

            <div
              v-if="busy !== null"
              class="iw-card iw-card--tinted !p-3.5 !flex-row items-center justify-between gap-3"
            >
              <div class="iw-row gap-2">
                <span class="iw-dot iw-dot--pulse text-[var(--iw-accent)]" />
                <span class="text-[13px] text-[var(--iw-text)]" role="status">
                  {{
                    busy.kind === "question"
                      ? t("opening.status.asking")
                      : busy.kind === "generate"
                        ? t("opening.status.generating", {
                            step: draft.steps[busy.step]?.name ?? "",
                          })
                        : t("opening.status.rewriting")
                  }}
                </span>
              </div>
              <AppButton
                :icon="Square"
                :label="t('opening.status.stop')"
                variant="ghost"
                size="xs"
                @click="opening_store.cancel(draft!)"
              />
            </div>

            <p
              v-if="busy === null && opening_store.dropped(draft.id) > 0 && has_result"
              class="iw-hint m-0"
              role="status"
            >
              {{ t("opening.status.dropped", { n: opening_store.dropped(draft.id) }) }}
            </p>

            <div
              v-if="flow_error !== null"
              class="iw-card iw-card--tinted !p-3.5 !flex-row items-center justify-between gap-3 border-[var(--iw-error)]/35"
              role="alert"
            >
              <span class="iw-field-error">{{ error_text(flow_error) }}</span>
            </div>

            <!-- Interactive Q&A Choice Cards -->
            <SectionCard
              v-if="state.question !== null"
              :title="state.question.text"
              :subtitle="state.question.why || undefined"
            >
              <template #header-action>
                <div class="iw-row gap-1.5">
                  <span class="iw-badge iw-badge--accent">
                    {{
                      state.question.multiple ? t("opening.ask.multiple") : t("opening.ask.single")
                    }}
                  </span>
                  <span class="iw-hint">
                    {{
                      state.answers.length < step.max_rounds
                        ? t("opening.ask.round", {
                            n: state.answers.length + 1,
                            max: step.max_rounds,
                          })
                        : t("opening.ask.round_more", { n: state.answers.length + 1 })
                    }}
                  </span>
                </div>
              </template>

              <div
                class="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch"
                :role="state.question.multiple ? 'group' : 'radiogroup'"
                :aria-label="state.question.text"
              >
                <button
                  v-for="option in state.question.options"
                  :key="option.label"
                  type="button"
                  class="flex items-start gap-2.5 p-3.5 rounded-[14px] border text-left transition-all"
                  :class="[
                    picked.includes(option.label)
                      ? 'bg-[var(--iw-accent-soft)] border-[var(--iw-accent)]/50 shadow-[var(--iw-shadow-control)]'
                      : 'bg-[var(--iw-sunken)] border-[var(--iw-border-soft)] hover:bg-[var(--iw-raised)] hover:border-[var(--iw-border-hover)]',
                  ]"
                  :role="state.question.multiple ? 'checkbox' : 'radio'"
                  :aria-checked="picked.includes(option.label)"
                  :disabled="busy !== null"
                  @click="pick(option.label)"
                >
                  <span
                    class="inline-grid place-items-center w-5 h-5 mt-0.5 shrink-0 border transition-colors"
                    :class="[
                      state.question.multiple ? 'rounded-[6px]' : 'rounded-full',
                      picked.includes(option.label)
                        ? 'bg-[var(--iw-accent)] border-[var(--iw-accent)] text-[var(--iw-on-accent)]'
                        : 'bg-[var(--iw-surface)] border-[var(--iw-border-hover)] text-transparent',
                    ]"
                  >
                    <AppIcon :icon="Check" :size="12" />
                  </span>
                  <span class="min-w-0 flex-1">
                    <strong class="block text-[13.5px] font-semibold text-[var(--iw-text)]">
                      {{ option.label }}
                    </strong>
                    <span
                      v-if="option.detail !== ''"
                      class="block mt-0.5 text-[12.5px] text-[var(--iw-text-muted)] leading-snug"
                    >
                      {{ option.detail }}
                    </span>
                  </span>
                </button>
              </div>

              <FieldGroup :label="t('opening.ask.other_label')">
                <template #default="{ fieldId }">
                  <input
                    :id="fieldId"
                    v-model="other"
                    class="iw-input"
                    maxlength="500"
                    :placeholder="t('opening.ask.other_placeholder')"
                  />
                </template>
              </FieldGroup>

              <div v-if="refine_open" class="iw-card iw-card--sunken !p-3.5 iw-stack iw-stack--sm">
                <FieldGroup
                  :label="t('opening.ask.refine_label')"
                  :hint="t('opening.ask.refine_hint')"
                >
                  <template #default="{ fieldId, describedBy }">
                    <input
                      :id="fieldId"
                      v-model="refine_feedback"
                      class="iw-input"
                      maxlength="500"
                      :aria-describedby="describedBy"
                      :placeholder="t('opening.ask.refine_placeholder')"
                      @keydown.enter="submit_refine"
                    />
                  </template>
                </FieldGroup>
                <div class="iw-row justify-end gap-2">
                  <AppButton
                    :label="t('common.actions.cancel')"
                    variant="ghost"
                    size="sm"
                    @click="refine_open = false"
                  />
                  <AppButton
                    :icon="RefreshCw"
                    :label="t('opening.ask.refine_start')"
                    variant="primary"
                    size="sm"
                    :disabled="busy !== null"
                    @click="() => void refine()"
                  />
                </div>
              </div>

              <template #footer>
                <div class="iw-row flex-wrap gap-1.5">
                  <AppButton
                    :icon="X"
                    :label="t('opening.ask.cancel')"
                    variant="ghost"
                    size="sm"
                    :disabled="busy !== null"
                    @click="opening_store.cancel_question(draft!)"
                  />
                  <AppButton
                    :icon="RefreshCw"
                    :label="t('opening.ask.refine')"
                    variant="ghost"
                    size="sm"
                    :disabled="busy !== null || refine_open"
                    @click="refine_open = true"
                  />
                  <AppButton
                    :icon="ChevronsRight"
                    :label="t('opening.ask.skip')"
                    variant="ghost"
                    size="sm"
                    :disabled="busy !== null"
                    @click="() => void opening_store.skip(port, draft!)"
                  />
                </div>
                <AppButton
                  :icon="ArrowRight"
                  :label="t('opening.ask.confirm')"
                  variant="primary"
                  :pending="busy !== null"
                  :disabled="picked.length === 0 && other.trim() === ''"
                  @click="() => void answer()"
                />
              </template>
            </SectionCard>

            <!-- Pending step manual trigger -->
            <SectionCard
              v-else-if="state.status === 'pending' && busy === null"
              :title="step.name"
              :subtitle="step.instruction"
            >
              <div class="iw-row">
                <AppButton
                  :icon="Sparkles"
                  :label="t('opening.steps.run')"
                  variant="primary"
                  @click="() => void opening_store.run_step(port, draft!, draft!.current)"
                />
              </div>
            </SectionCard>

            <!-- Step output: entries or opening message -->
            <SectionCard v-if="has_result" :title="step.name" :subtitle="step.instruction">
              <template v-if="step.output === 'entries'" #header-action>
                <AppButton
                  :icon="Plus"
                  :label="t('opening.entry.add')"
                  variant="soft"
                  size="sm"
                  :disabled="busy !== null || added_entry !== null"
                  @click="add_entry"
                />
              </template>

              <template v-if="step.output === 'entries'">
                <div class="iw-stack iw-stack--sm">
                  <OpeningEntryCard
                    v-for="entry in state.entries"
                    :key="entry.id"
                    :entry="entry"
                    :rewriting="busy?.kind === 'rewrite' && busy.entry_id === entry.id"
                    :disabled="busy !== null"
                    @save="(next) => save_entry(draft!.current, next)"
                    @remove="remove_entry(draft.current, entry.id)"
                    @rewrite="
                      () => void opening_store.rewrite_entry(port, draft!, draft!.current, entry)
                    "
                  />
                  <OpeningEntryCard
                    v-if="added_entry !== null"
                    :key="added_entry.id"
                    :entry="added_entry"
                    editing
                    :rewriting="false"
                    :disabled="busy !== null"
                    @save="(entry) => save_added(draft!.current, entry)"
                    @cancel="added_entry = null"
                  />
                </div>
              </template>

              <template v-else-if="step.output === 'message' && state.message !== null">
                <div v-if="editing_message" class="iw-stack iw-stack--sm">
                  <FieldGroup :label="t('opening.message.speaker_label')">
                    <template #default="{ fieldId }">
                      <input
                        :id="fieldId"
                        v-model="message_speaker"
                        class="iw-input"
                        maxlength="80"
                      />
                    </template>
                  </FieldGroup>
                  <FieldGroup :label="t('opening.message.text_label')">
                    <template #default="{ fieldId }">
                      <textarea
                        :id="fieldId"
                        v-model="message_text"
                        class="iw-textarea !min-h-[140px]"
                        maxlength="20000"
                      />
                    </template>
                  </FieldGroup>
                  <div class="iw-row justify-end gap-2">
                    <AppButton
                      :label="t('common.actions.cancel')"
                      variant="ghost"
                      size="sm"
                      @click="editing_message = false"
                    />
                    <AppButton
                      :label="t('common.actions.save')"
                      variant="primary"
                      size="sm"
                      :disabled="message_speaker.trim() === '' || message_text.trim() === ''"
                      @click="save_message"
                    />
                  </div>
                </div>

                <div v-else class="iw-card iw-card--sunken !p-4 iw-stack iw-stack--xs">
                  <div class="iw-row iw-row--between">
                    <span class="iw-badge iw-badge--accent">{{ state.message.speaker }}</span>
                    <AppButton
                      :icon="Pencil"
                      :label="t('opening.message.edit')"
                      variant="ghost"
                      size="xs"
                      :disabled="busy !== null"
                      @click="edit_message"
                    />
                  </div>
                  <p
                    class="m-0 text-[13.5px] leading-relaxed whitespace-pre-wrap text-[var(--iw-text)]"
                  >
                    {{ state.message.text }}
                  </p>
                </div>
              </template>

              <div v-if="more_open" class="iw-card iw-card--sunken !p-3.5 iw-stack iw-stack--sm">
                <FieldGroup
                  :label="t('opening.steps.ask_more_label')"
                  :hint="t('opening.steps.ask_more_hint')"
                >
                  <template #default="{ fieldId, describedBy }">
                    <input
                      :id="fieldId"
                      ref="more_input"
                      v-model="more_focus"
                      class="iw-input"
                      maxlength="500"
                      :aria-describedby="describedBy"
                      :placeholder="t('opening.steps.ask_more_placeholder')"
                      @keydown.enter="submit_more"
                    />
                  </template>
                </FieldGroup>
                <div class="iw-row justify-end gap-2">
                  <AppButton
                    :label="t('common.actions.cancel')"
                    variant="ghost"
                    size="sm"
                    @click="more_open = false"
                  />
                  <AppButton
                    :icon="ArrowRight"
                    :label="t('opening.steps.ask_more_start')"
                    variant="primary"
                    size="sm"
                    :disabled="busy !== null"
                    @click="() => void ask_more()"
                  />
                </div>
              </div>

              <template #footer>
                <AppButton
                  :icon="ArrowLeft"
                  :label="t('opening.steps.ask_more')"
                  variant="ghost"
                  size="sm"
                  :pending="busy?.kind === 'question'"
                  :disabled="busy !== null || more_open"
                  @click="() => void open_more()"
                />
                <div class="iw-row gap-2">
                  <AppButton
                    :icon="RefreshCw"
                    :label="t('opening.steps.regenerate')"
                    variant="secondary"
                    size="sm"
                    :pending="busy?.kind === 'generate'"
                    :disabled="busy !== null"
                    @click="() => void opening_store.generate(port, draft!, draft!.current)"
                  />
                  <AppButton
                    v-if="!is_last"
                    :icon="ArrowRight"
                    :label="t('opening.steps.next')"
                    variant="primary"
                    size="sm"
                    :disabled="busy !== null"
                    @click="() => void next_step()"
                  />
                </div>
              </template>
            </SectionCard>

            <!-- Final 3-column Outputs Grid (equal-height stretched cards!) -->
            <template v-if="is_last && has_result">
              <div class="iw-grid-3">
                <SectionCard variant="tinted" :title="t('opening.output.book_title')">
                  <template #header-action>
                    <AppIcon :icon="BookOpen" :size="16" class="text-[var(--iw-accent)]" />
                  </template>
                  <p class="iw-hint m-0 flex-1">
                    {{ t("opening.output.book_hint", { n: all_entries.length }) }}
                  </p>
                  <AppButton
                    class="w-full"
                    :label="t('opening.output.book_action')"
                    variant="primary"
                    size="sm"
                    :disabled="host === null || all_entries.length === 0 || busy !== null"
                    @click="open_write"
                  />
                </SectionCard>

                <SectionCard variant="tinted" :title="t('opening.output.message_title')">
                  <template #header-action>
                    <AppIcon :icon="MessageSquare" :size="16" class="text-[var(--iw-accent)]" />
                  </template>
                  <p class="iw-hint m-0 flex-1">{{ t("opening.output.message_hint") }}</p>
                  <AppButton
                    class="w-full"
                    :label="t('opening.output.message_action')"
                    variant="soft"
                    size="sm"
                    :disabled="host === null || message === null || busy !== null"
                    @click="append_open = true"
                  />
                </SectionCard>

                <SectionCard variant="tinted" :title="t('opening.output.markdown_title')">
                  <template #header-action>
                    <AppIcon :icon="FileText" :size="16" class="text-[var(--iw-accent)]" />
                  </template>
                  <p class="iw-hint m-0 flex-1">{{ t("opening.output.markdown_hint") }}</p>
                  <div class="iw-row gap-2">
                    <AppButton
                      :icon="Copy"
                      :label="t('opening.output.copy')"
                      variant="secondary"
                      size="sm"
                      @click="() => void copy_markdown()"
                    />
                    <AppButton
                      :icon="Download"
                      :label="t('opening.output.download')"
                      variant="ghost"
                      size="sm"
                      @click="download_markdown"
                    />
                  </div>
                </SectionCard>
              </div>
            </template>
          </div>

          <!-- Settled Facts Right Column (aligned top & bottom on desktop, collapsible on mobile) -->
          <aside
            class="iw-card h-full gap-4"
            :class="show_known ? 'flex' : 'hidden lg:flex'"
            :aria-label="t('opening.known.label')"
            data-testid="opening-settled-facts"
          >
            <div class="iw-row iw-row--between">
              <h2 class="iw-card-title">{{ t("opening.known.label") }}</h2>
              <span class="iw-badge iw-badge--pill iw-num">{{ all_entries.length }}</span>
            </div>

            <div class="flex flex-col gap-1.5">
              <h3 class="m-0 text-xs font-semibold text-[var(--iw-text-muted)]">
                {{ t("opening.known.settled") }}
              </h3>
              <template v-for="(item, index) in draft.steps" :key="item.id">
                <div
                  v-if="index !== draft.current && (draft.states[index]?.entries.length ?? 0) > 0"
                  class="p-2.5 rounded-[10px] bg-[var(--iw-sunken)] text-xs text-[var(--iw-text-secondary)] leading-relaxed"
                >
                  <strong class="block text-[var(--iw-text)]">{{ item.name }}</strong>
                  <span>
                    {{
                      (draft.states[index]?.entries ?? [])
                        .map((entry) => entry.title)
                        .join(t("opening.ask.joiner"))
                    }}
                  </span>
                </div>
              </template>
            </div>

            <div v-if="state.answers.length > 0" class="flex flex-col gap-1.5">
              <h3 class="m-0 text-xs font-semibold text-[var(--iw-text-muted)]">
                {{ t("opening.known.answered") }}
              </h3>
              <div
                v-for="(item, index) in state.answers"
                :key="index"
                class="p-2.5 rounded-[10px] bg-[var(--iw-sunken)] text-xs text-[var(--iw-text-secondary)] leading-relaxed"
              >
                {{ answer_text(item.selected, item.other) }}
              </div>
            </div>

            <div class="flex flex-col gap-1.5 mt-auto">
              <h3 class="m-0 text-xs font-semibold text-[var(--iw-text-muted)]">
                {{ t("opening.known.draft") }}
              </h3>
              <div
                class="p-2.5 rounded-[10px] bg-[var(--iw-sunken)] text-xs text-[var(--iw-text-secondary)] leading-relaxed"
              >
                {{ t("opening.known.connection", { name: connection_label(draft) }) }}<br />
                {{
                  t("opening.known.preset", {
                    name:
                      draft.preset_name === "in_use"
                        ? t("opening.settings.preset_in_use")
                        : draft.preset_name,
                  })
                }}<br />
                <template v-if="draft.card !== null">
                  {{
                    draft.use_greeting
                      ? t("opening.known.card_greeting", { name: draft.card.name })
                      : t("opening.known.card", { name: draft.card.name })
                  }}<br />
                </template>
                {{
                  draft.worldbooks.length === 0
                    ? t("opening.known.no_books")
                    : t("opening.known.books", {
                        names: draft.worldbooks.join(t("opening.ask.joiner")),
                      })
                }}
              </div>
            </div>
          </aside>
        </div>
      </template>
    </div>

    <OpeningWriteDialog
      v-if="host !== null && draft !== null"
      v-model:open="write_open"
      :host="host"
      :entries="all_entries"
      :default-name="draft.display_name"
      :default-depth="default_depth"
      :lists="lists"
      :written="draft.written"
      @written="written"
      @finished="write_finished"
      @refresh-lists="emit('refresh-lists')"
    />

    <ConfirmDialog
      v-model:open="append_open"
      :title="t('opening.output.append_title')"
      :description="
        chat_name === null
          ? t('opening.output.append_no_chat')
          : t('opening.output.append_description', {
              chat: chat_name,
              speaker: message?.speaker ?? '',
            })
      "
      :confirm-label="t('opening.output.append_confirm')"
      :cancel-label="t('common.actions.cancel')"
      :pending="appending"
      :destructive="false"
      @confirm="chat_name === null ? (append_open = false) : void append()"
    />

    <ConfirmDialog
      v-model:open="confirm_delete"
      :title="t('opening.draft.delete_title', { name: draft?.display_name ?? '' })"
      :description="t('opening.draft.delete_description')"
      :confirm-label="t('common.actions.delete')"
      :cancel-label="t('common.actions.cancel')"
      :pending="deleting"
      @confirm="() => void delete_draft()"
    />
  </SplitWorkspace>
</template>
