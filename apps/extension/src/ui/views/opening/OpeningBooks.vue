<script setup lang="ts">
import {
  Copy,
  Link,
  Pencil,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import { CodedError } from "../../../modules/failure.js";
import { join_keys, split_keys } from "../../../modules/opening/entry_keys.js";
import type { OpeningBookEntry, OpeningHost } from "../../../modules/opening/opening_host.js";
import {
  is_slim_candidate,
  MAX_SLIM_RATIO,
  MIN_SLIM_LENGTH,
  SLIM_CONCURRENCY,
  type SlimSource,
} from "../../../modules/world_info/slim_requests.js";
import { content_hash } from "../../../modules/world_info/slim_store.js";
import AppButton from "../../components/AppButton.vue";
import AppCollapsible from "../../components/AppCollapsible.vue";
import AppDialog from "../../components/AppDialog.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import AppSlider from "../../components/AppSlider.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import StateSurface from "../../components/StateSurface.vue";
import {
  CrudRail,
  PageHeader,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import type { OpeningLists, OpeningPort } from "../../contracts/opening_port.js";
import { error_label } from "../../error_label.js";
import { is_composing } from "../../keyboard.js";
import { useOpeningStore, useSettingsStore, useToastStore } from "../../stores/index.js";
import SlimCompareDialog from "./SlimCompareDialog.vue";
import { ignore_double_click } from "./ignore_double_click.js";

const props = defineProps<{
  readonly host: OpeningHost | null;
  readonly hostError: string | null;
  readonly lists: OpeningLists;
  readonly noRecursionBooks: readonly string[];
  readonly slimBooks: readonly string[];
  readonly slimGuidance: string;
  readonly slimMinLength?: number;
  readonly slimMaxRatio?: number;
  readonly slimConcurrency?: number;
  readonly port: OpeningPort | null;
}>();

const emit = defineEmits<{
  "refresh-lists": [];
  "set-no-recursion": [book: string, value: boolean];
  "set-slim": [book: string, value: boolean];
  "set-slim-guidance": [text: string];
  "set-slim-config": [
    patch: {
      readonly slim_min_length?: number;
      readonly slim_max_ratio?: number;
      readonly slim_concurrency?: number;
    },
  ];
}>();

const { t } = useI18n();
const opening_store = useOpeningStore();
const settings_store = useSettingsStore();
const toast = useToastStore();

const min_length = computed(() => props.slimMinLength ?? MIN_SLIM_LENGTH);
const max_ratio = computed(() => props.slimMaxRatio ?? MAX_SLIM_RATIO);
const max_ratio_percent = computed(() => Math.round(max_ratio.value * 100));
const concurrency = computed(() => props.slimConcurrency ?? SLIM_CONCURRENCY);
const custom_slim_template = computed(
  () => settings_store.settings?.illustration.custom_prompt_templates.slim ?? "",
);

const book_search = ref("");
const detail_open = ref(true);

const filtered_books = computed(() => {
  const needle = book_search.value.trim().toLowerCase();
  if (needle === "") {
    return props.lists.books;
  }
  return props.lists.books.filter((name) => name.toLowerCase().includes(needle));
});

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_books.value.map((name) => ({
    id: name,
    title: name,
    subtitle: name === props.lists.chat_book ? t("opening.books.bound") : undefined,
    badge: props.slimBooks.includes(name) ? t("opening.books.slim_badge") : undefined,
  })),
);

const book = ref<string | null>(props.lists.chat_book ?? props.lists.books[0] ?? null);
const loaded_entries = computed(() =>
  book.value === null ? null : opening_store.book_entries(book.value),
);
const entries = computed(() => loaded_entries.value ?? []);
const working = ref(false);
/** Why the last change failed, shown in the open dialog or above the entries. */
const error = ref<string | null>(null);
const read_error = computed(() =>
  opening_store.book_error === null ? null : error_label(t, opening_store.book_error),
);

async function load(): Promise<void> {
  if (props.host !== null && book.value !== null) {
    await opening_store.load_book(props.host, book.value);
  }
}

watch([book, () => props.host], () => void load(), { immediate: true });
watch(
  () => props.lists.books,
  (books) => {
    if (book.value === null || !books.includes(book.value)) {
      book.value = props.lists.chat_book ?? books[0] ?? null;
    }
  },
);

function select_book(name: string): void {
  book.value = name;
  error.value = null;
  detail_open.value = true;
}

/** Runs one host write, then reads the lists and the open book again. */
async function act(work: (host: OpeningHost) => Promise<void>): Promise<boolean> {
  if (props.host === null || working.value) {
    return false;
  }
  working.value = true;
  error.value = null;
  try {
    await work(props.host);
    return true;
  } catch (caught) {
    error.value = error_label(t, caught);
    return false;
  } finally {
    emit("refresh-lists");
    await load();
    working.value = false;
  }
}

/* ---------- Books CRUD ---------- */

const name_dialog = ref<{ readonly kind: "create" } | { kind: "rename"; from: string } | null>(
  null,
);
const name_draft = ref("");
const name_taken = computed(() => {
  const name = name_draft.value.trim();
  const dialog = name_dialog.value;
  return props.lists.books.includes(name) && !(dialog?.kind === "rename" && dialog.from === name);
});

function open_create_dialog(): void {
  error.value = null;
  name_draft.value = "";
  name_dialog.value = { kind: "create" };
}

function open_rename_dialog(from: string): void {
  error.value = null;
  name_draft.value = from;
  name_dialog.value = { kind: "rename", from };
}

function close_name_dialog(): void {
  name_dialog.value = null;
  error.value = null;
}

async function save_name(): Promise<void> {
  const name = name_draft.value.trim();
  const dialog = name_dialog.value;
  if (name === "" || name_taken.value || dialog === null) {
    return;
  }
  if (dialog.kind === "rename" && dialog.from === name) {
    close_name_dialog();
    return;
  }
  await act(async (host) => {
    if (dialog.kind === "create") {
      await host.create_worldbook(name);
    } else {
      const failure = await opening_store.rename_book(host, dialog.from, name);
      if (failure !== null) {
        toast.error(t("opening.books.rename_incomplete"), error_label(t, failure));
      }
    }
    name_dialog.value = null;
    book.value = name;
    detail_open.value = true;
  });
}

function submit_name(event: KeyboardEvent): void {
  if (!is_composing(event)) {
    event.preventDefault();
    void save_name();
  }
}

const confirm_delete_book = ref(false);

function delete_book(): void {
  confirm_delete_book.value = false;
  if (book.value !== null && props.host !== null) {
    opening_store.delete_book(props.host, book.value);
  }
}

async function bind(): Promise<void> {
  const current = book.value;
  if (current !== null) {
    await act((host) => host.bind_chat_worldbook(current));
  }
}

/* ---------- Entries CRUD ---------- */

const query = ref("");
const filter = ref<string>("all");
const filter_options = computed(() => [
  { value: "all", label: t("opening.books.filter_all") },
  { value: "constant", label: t("opening.books.filter_constant") },
  { value: "keyword", label: t("opening.books.filter_keyword") },
]);

const shown = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return entries.value.filter((entry) => {
    if (filter.value === "constant" && !entry.constant) {
      return false;
    }
    if (filter.value === "keyword" && entry.constant) {
      return false;
    }
    return (
      needle === "" ||
      [entry.name, entry.content, ...entry.keys].some((text) => text.toLowerCase().includes(needle))
    );
  });
});

const enabled_count = computed(() => entries.value.filter((entry) => entry.enabled).length);

interface EntryForm {
  readonly book: string;
  /** The entry as the form was opened; `null` for a new one. */
  readonly original: OpeningBookEntry | null;
  name: string;
  constant: boolean;
  keys: string;
  content: string;
  order: number;
}

const form = ref<EntryForm | null>(null);

function open_form(entry: OpeningBookEntry | null): void {
  if (book.value === null) {
    return;
  }
  error.value = null;
  const highest = entries.value.reduce((max, item) => Math.max(max, item.order), 0);
  form.value = {
    book: book.value,
    original: entry,
    name: entry?.name ?? "",
    constant: entry?.constant ?? false,
    keys: join_keys(entry?.keys ?? []),
    content: entry?.content ?? "",
    order: entry?.order ?? highest + 10,
  };
}

function close_form(): void {
  form.value = null;
  error.value = null;
}

/** Only what the user changed, so a value the form shows differently is never written back. */
function changed_fields(
  current: EntryForm,
  original: OpeningBookEntry,
): Partial<Omit<OpeningBookEntry, "uid">> {
  return {
    ...(current.name === original.name ? {} : { name: current.name.trim() }),
    ...(current.constant === original.constant ? {} : { constant: current.constant }),
    ...(current.keys === join_keys(original.keys)
      ? {}
      : { keys: split_keys(current.keys, original.keys) }),
    ...(current.content === original.content ? {} : { content: current.content }),
    ...(current.order === original.order ? {} : { order: current.order }),
  };
}

async function save_form(): Promise<void> {
  const current = form.value;
  if (current === null) {
    return;
  }
  const { original } = current;
  await act(async (host) => {
    if (original === null) {
      const added = {
        name: current.name.trim(),
        enabled: true,
        constant: current.constant,
        keys: current.constant ? [] : split_keys(current.keys, []),
        content: current.content,
        order: current.order,
      };
      await host.save_entries(current.book, { upsert: [added], remove: [] });
    } else {
      await opening_store.change_entry(
        host,
        current.book,
        original.uid,
        changed_fields(current, original),
      );
    }
    form.value = null;
  });
}

const duplicate_entry = ignore_double_click(async (entry: OpeningBookEntry) => {
  const target = book.value;
  if (target === null) {
    return;
  }
  await act(async (host) => {
    const source = (await host.read_entries(target)).find((item) => item.uid === entry.uid);
    if (source === undefined) {
      throw new CodedError("entry_missing", `World book ${target} has no such entry`);
    }
    const { uid, ...fields } = source;
    const copy = {
      ...fields,
      copy_of: uid,
      name: t("opening.draft.copy_name", { name: source.name }),
      order: source.order + 5,
    };
    await host.save_entries(target, { upsert: [copy], remove: [] });
  });
});

async function toggle(entry: OpeningBookEntry, enabled: boolean): Promise<void> {
  const target = book.value;
  const { host } = props;
  if (target === null || host === null) {
    return;
  }
  error.value = null;
  try {
    await opening_store.change_entry(host, target, entry.uid, { enabled });
  } catch (caught) {
    error.value = error_label(t, caught);
  } finally {
    await load();
  }
}

const deleting_entry = ref<{ readonly book: string; readonly entry: OpeningBookEntry } | null>(
  null,
);

function ask_delete_entry(entry: OpeningBookEntry): void {
  if (book.value !== null) {
    deleting_entry.value = { book: book.value, entry };
  }
}

function delete_entry(): void {
  const target = deleting_entry.value;
  deleting_entry.value = null;
  if (target !== null && props.host !== null) {
    opening_store.delete_entry(props.host, target.book, target.entry);
  }
}

/* ---------- IndexedDB-Backed Condensed Entries ---------- */

const slim_running = computed(() => opening_store.condensing !== null);
const slim_note = computed(() => {
  const result = opening_store.condense_result;
  if (result === null || result.book !== book.value) {
    return null;
  }
  const { rejected, failed, failure } = result;
  return failure === null
    ? t("opening.books.slim_finished", { rejected })
    : t("opening.books.slim_failed", { rejected, failed, reason: error_label(t, failure) });
});

/** Whether each listed entry has a condensed text for its current original, or an outdated one. */
const slim_states = computed(() => {
  void opening_store.slim_version;
  const name = book.value;
  const states = new Map<number, "fresh" | "stale">();
  if (name === null) {
    return states;
  }
  for (const entry of entries.value) {
    const stored = opening_store.get_slim(name, entry.uid);
    if (stored !== null) {
      states.set(entry.uid, stored.hash === content_hash(entry.content) ? "fresh" : "stale");
    }
  }
  return states;
});

const slim_sources = computed<SlimSource[]>(() =>
  entries.value
    .filter((entry) => entry.enabled)
    .map((entry) => ({
      uid: entry.uid,
      name: entry.name,
      keys: entry.keys,
      content: entry.content,
    }))
    .filter(
      (source) => is_slim_candidate(source, min_length.value) || slim_states.value.has(source.uid),
    ),
);

const slim_stats = computed(() => {
  void opening_store.slim_version;
  const name = book.value;
  const hashes = new Map(
    slim_sources.value.map((source) => [source.uid, content_hash(source.content)]),
  );
  const stored =
    name === null ? new Map<number, string>() : opening_store.matching_slims(name, hashes);
  const done = slim_sources.value.filter((source) => stored.has(source.uid));
  const stale = slim_sources.value.filter(
    (source) => slim_states.value.get(source.uid) === "stale",
  );
  const before = done.reduce((sum, source) => sum + source.content.length, 0);
  const after = [...stored.values()].reduce((sum, slim) => sum + slim.length, 0);
  const saved_pct = before > 0 ? Math.max(0, Math.round((1 - after / before) * 100)) : 0;
  return {
    total: slim_sources.value.length,
    done: done.length,
    stale: stale.length,
    before,
    after,
    saved_pct,
    pending: slim_sources.value.filter((source) => !stored.has(source.uid)),
  };
});

async function generate_slims(): Promise<void> {
  if (book.value !== null && props.port !== null) {
    await opening_store.condense(
      props.port,
      book.value,
      slim_stats.value.pending,
      props.slimGuidance,
      {
        slim_max_ratio: max_ratio.value,
        slim_concurrency: concurrency.value,
        ...(custom_slim_template.value ? { custom_slim_template: custom_slim_template.value } : {}),
      },
    );
  }
}

const comparing = ref<{ readonly book: string; readonly entry: OpeningBookEntry } | null>(null);
const compare_error = ref<string | null>(null);
const comparing_stored = computed(() =>
  comparing.value === null
    ? null
    : opening_store.get_slim(comparing.value.book, comparing.value.entry.uid),
);

function compare(entry: OpeningBookEntry): void {
  if (book.value !== null) {
    compare_error.value = null;
    comparing.value = { book: book.value, entry };
  }
}

async function save_compared(slim: string): Promise<void> {
  const target = comparing.value;
  if (target === null) {
    return;
  }
  compare_error.value = null;
  try {
    await opening_store.save_slims(target.book, [
      { uid: target.entry.uid, hash: content_hash(target.entry.content), slim },
    ]);
    comparing.value = null;
  } catch (caught) {
    compare_error.value = t("opening.books.slim_save_failed", { reason: error_label(t, caught) });
  }
}

function report_slim_failure(caught: unknown): void {
  toast.error(t("opening.books.slim_change_failed"), error_label(t, caught));
}

async function revert_slims(
  name: string,
  uids: readonly number[],
  label: string | null,
): Promise<void> {
  const removed: { uid: number; hash: string; slim: string }[] = [];
  try {
    for (const uid of uids) {
      const entry = await opening_store.remove_slim(name, uid);
      if (entry !== null) {
        removed.push({ uid, ...entry });
      }
    }
  } catch (caught) {
    report_slim_failure(caught);
  }
  if (removed.length === 0) {
    return;
  }
  toast.defer_deletion({
    subject: { label, count: removed.length },
    commit: () => Promise.resolve(),
    restore: () => {
      opening_store.save_slims(name, removed).catch(report_slim_failure);
    },
  });
}

function revert_compared(): void {
  const target = comparing.value;
  if (target !== null) {
    comparing.value = null;
    void revert_slims(
      target.book,
      [target.entry.uid],
      t("opening.books.slim_label", { name: target.entry.name }),
    );
  }
}

function revert_entry(entry: OpeningBookEntry): void {
  if (book.value !== null) {
    void revert_slims(book.value, [entry.uid], t("opening.books.slim_label", { name: entry.name }));
  }
}

function clear_book_slims(): void {
  if (book.value !== null) {
    void revert_slims(book.value, [...slim_states.value.keys()], null);
  }
}
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="detail_open"
    mode="drawer"
    :rail-aria-label="t('opening.books.list_label')"
    :back-label="t('opening.books.list_title')"
    :detail-title="book ?? t('opening.books.title')"
  >
    <template #rail>
      <CrudRail
        :title="t('opening.books.list_title')"
        :items="rail_items"
        :selected-id="book"
        :search-query="book_search"
        :search-placeholder="t('opening.books.search_books')"
        :new-label="host !== null ? t('opening.books.new') : undefined"
        :empty-text="t('opening.books.empty')"
        @update:search-query="book_search = $event"
        @select="select_book"
        @create="open_create_dialog"
      />
    </template>

    <template #drawer-actions>
      <AppButton
        v-if="host !== null"
        :icon="Plus"
        :label="t('opening.books.new')"
        variant="soft"
        size="xs"
        @click="open_create_dialog"
      />
    </template>

    <div class="iw-main-inner">
      <StateSurface
        v-if="host === null"
        status="empty"
        :empty-title="t('opening.books.unavailable_title')"
        :empty-message="hostError ?? t('opening.books.unavailable_message')"
      />

      <StateSurface
        v-else-if="book === null"
        status="empty"
        :empty-title="t('opening.books.title')"
        :empty-message="t('opening.books.empty')"
      />

      <template v-else>
        <!-- 1. WORLDBOOK HEADER FIRST -->
        <PageHeader
          :title="book"
          :subtitle="t('opening.books.summary', { n: entries.length, enabled: enabled_count })"
        >
          <template #badges>
            <span v-if="book === lists.chat_book" class="iw-badge iw-badge--success">
              {{ t("opening.books.bound") }}
            </span>
            <span v-if="slimBooks.includes(book)" class="iw-badge iw-badge--accent">
              {{ t("opening.books.slim") }}
            </span>
          </template>
          <template #actions>
            <AppButton
              v-if="book !== lists.chat_book && host.chat_name() !== null"
              :icon="Link"
              :label="t('opening.books.bind')"
              variant="soft"
              size="sm"
              :disabled="working"
              @click="() => void bind()"
            />
            <AppButton
              :icon="Pencil"
              :label="t('opening.books.rename')"
              variant="ghost"
              size="sm"
              :disabled="working"
              @click="open_rename_dialog(book)"
            />
            <AppButton
              :icon="Trash2"
              :label="t('opening.books.delete')"
              variant="destructive"
              size="sm"
              :disabled="working"
              @click="confirm_delete_book = true"
            />
          </template>
        </PageHeader>

        <p
          v-if="error !== null && name_dialog === null && form === null"
          class="iw-field-error m-0"
          role="alert"
        >
          {{ error }}
        </p>
        <p
          v-if="read_error !== null && loaded_entries !== null"
          class="iw-field-error m-0"
          role="alert"
        >
          {{ t("opening.write.read_failed", { reason: read_error }) }}
        </p>

        <!-- 2. SEARCH, FILTER & ADD ENTRY TOOLBAR -->
        <div class="iw-toolbar iw-toolbar--card">
          <div class="flex-1 basis-[200px] min-w-[160px]">
            <AppInput
              v-model="query"
              type="search"
              :leading-icon="Search"
              :placeholder="t('opening.books.search')"
              :aria-label="t('opening.books.search')"
            />
          </div>
          <div class="w-[144px] min-w-[120px]">
            <AppSelect
              v-model="filter"
              :options="filter_options"
              :placeholder="t('opening.books.filter_all')"
              :aria-label="t('opening.books.filter_label')"
            />
          </div>
          <AppButton
            :icon="Plus"
            :label="t('opening.books.add_entry')"
            variant="primary"
            :disabled="working || loaded_entries === null"
            @click="open_form(null)"
          />
        </div>

        <!-- 3. ENTRY CRUD TABLE IMMEDIATELY VISIBLE -->
        <StateSurface
          :status="
            loaded_entries === null
              ? read_error === null
                ? 'loading'
                : 'error'
              : shown.length === 0
                ? 'empty'
                : 'ready'
          "
          :empty-title="
            entries.length === 0 ? t('opening.books.no_entries') : t('common.labels.no_match')
          "
          :error-message="t('opening.write.read_failed', { reason: read_error ?? '' })"
          min-height="120px"
        >
          <template v-if="read_error !== null" #action>
            <AppButton
              :icon="RefreshCw"
              :label="t('opening.write.read_again')"
              variant="soft"
              size="sm"
              @click="() => void load()"
            />
          </template>
          <div class="iw-card iw-card--flush" data-testid="worldbook-entries-card">
            <div class="iw-table-wrap">
              <table class="iw-table max-sm:block">
                <thead class="max-sm:hidden">
                  <tr>
                    <th class="w-[64px]">{{ t("opening.books.entry_table_enabled") }}</th>
                    <th>{{ t("opening.books.entry_table_name") }}</th>
                    <th class="hidden md:table-cell">
                      {{ t("opening.books.entry_table_preview") }}
                    </th>
                    <th class="hidden sm:table-cell w-[68px]">
                      {{ t("opening.books.entry_table_order") }}
                    </th>
                    <th class="w-[164px] text-right">
                      {{ t("opening.books.entry_table_actions") }}
                    </th>
                  </tr>
                </thead>
                <tbody class="max-sm:block">
                  <tr
                    v-for="entry in shown"
                    :key="entry.uid"
                    class="max-sm:grid max-sm:grid-cols-[auto_minmax(0,1fr)] max-sm:items-start"
                    :class="!entry.enabled && 'opacity-55'"
                  >
                    <td class="max-sm:border-b-0">
                      <AppSwitch
                        :model-value="entry.enabled"
                        :label="t('opening.books.enabled', { name: entry.name })"
                        label-hidden
                        @update:model-value="(value) => void toggle(entry, value)"
                      />
                    </td>
                    <td class="max-sm:border-b-0 max-sm:pl-0">
                      <div class="font-medium text-[var(--iw-text)] [overflow-wrap:anywhere]">
                        {{ entry.name }}
                      </div>
                      <div class="iw-row flex-wrap gap-1 mt-1">
                        <span
                          v-if="slim_states.get(entry.uid) === 'fresh'"
                          class="iw-badge iw-badge--success"
                        >
                          {{ t("opening.books.slim_badge") }}
                        </span>
                        <span
                          v-else-if="slim_states.get(entry.uid) === 'stale'"
                          class="iw-badge iw-badge--warning"
                        >
                          {{ t("opening.books.slim_stale_badge") }}
                        </span>
                        <span v-if="entry.constant" class="iw-badge iw-badge--accent">
                          {{ t("opening.entry.constant") }}
                        </span>
                        <span
                          v-for="key in entry.keys.slice(0, 3)"
                          v-else
                          :key="key"
                          class="iw-badge max-w-full"
                        >
                          <span class="truncate">{{ key }}</span>
                        </span>
                      </div>
                    </td>
                    <td class="hidden md:table-cell">
                      <div
                        class="max-w-[260px] truncate text-xs text-[var(--iw-text-muted)]"
                        :title="entry.content"
                      >
                        {{ entry.content }}
                      </div>
                    </td>
                    <td class="hidden sm:table-cell iw-mono tc-tabular-nums">
                      {{ entry.order }}
                    </td>
                    <td class="text-right whitespace-nowrap max-sm:col-span-2 max-sm:pt-0">
                      <div class="inline-flex items-center justify-end gap-1">
                        <IconButton
                          v-if="slim_states.has(entry.uid)"
                          :icon="Undo2"
                          :label="t('opening.books.slim_revert_entry', { name: entry.name })"
                          size="sm"
                          :disabled="working || slim_running"
                          @click="revert_entry(entry)"
                        />
                        <IconButton
                          :icon="Scissors"
                          :label="t('opening.books.slim_compare')"
                          size="sm"
                          :disabled="working"
                          @click="compare(entry)"
                        />
                        <IconButton
                          :icon="Pencil"
                          :label="t('opening.entry.edit')"
                          size="sm"
                          :disabled="working"
                          @click="open_form(entry)"
                        />
                        <IconButton
                          :icon="Copy"
                          :label="t('opening.books.duplicate_entry')"
                          size="sm"
                          :disabled="working"
                          @click="() => void duplicate_entry(entry)"
                        />
                        <IconButton
                          :icon="Trash2"
                          :label="t('opening.entry.remove')"
                          size="sm"
                          destructive
                          :disabled="working"
                          @click="ask_delete_entry(entry)"
                        />
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </StateSurface>

        <!-- 4. WORLDBOOK SLIM & NO-RECURSION CONFIG IN COLLAPSIBLE CARD (COLLAPSED BY DEFAULT!) -->
        <AppCollapsible
          :default-open="false"
          :title="t('opening.books.slim_section_title')"
          :subtitle="t('opening.books.slim_section_subtitle')"
          :badge="
            t('opening.books.slim_summary_badge', {
              done: slim_stats.done,
              total: slim_stats.total,
            })
          "
          data-testid="worldbook-slim-collapsible"
        >
          <template #header-extra>
            <span v-if="slim_stats.stale > 0" class="iw-badge iw-badge--warning">
              {{ t("opening.books.slim_summary_stale", { n: slim_stats.stale }) }}
            </span>
            <span v-if="slim_stats.saved_pct > 0" class="iw-badge iw-badge--success">
              {{ t("opening.books.slim_summary_saved", { pct: slim_stats.saved_pct }) }}
            </span>
          </template>

          <div class="iw-grid-2">
            <AppSwitch
              :model-value="noRecursionBooks.includes(book)"
              :label="t('opening.books.no_recursion')"
              :description="t('opening.books.no_recursion_hint')"
              @update:model-value="
                (value: boolean) => book !== null && emit('set-no-recursion', book, value)
              "
            />
            <AppSwitch
              :model-value="slimBooks.includes(book)"
              :label="t('opening.books.slim')"
              :description="t('opening.books.slim_hint')"
              @update:model-value="
                (value: boolean) => book !== null && emit('set-slim', book, value)
              "
            />
          </div>

          <div class="iw-grid-3">
            <FieldGroup :label="t('opening.books.slim_min_length_label')">
              <template #default="{ fieldId }">
                <NumberStepper
                  :id="fieldId"
                  :model-value="min_length"
                  :label="t('opening.books.slim_min_length_label')"
                  :increment-label="t('common.actions.increase')"
                  :decrement-label="t('common.actions.decrease')"
                  :min="50"
                  :max="5000"
                  :step="50"
                  data-testid="worldbook-slim-min-length"
                  @update:model-value="(val) => emit('set-slim-config', { slim_min_length: val })"
                />
              </template>
            </FieldGroup>

            <AppSlider
              :model-value="max_ratio_percent"
              :min="20"
              :max="95"
              :step="5"
              unit="%"
              :label="t('opening.books.slim_max_ratio_label')"
              @update:model-value="
                (val) => emit('set-slim-config', { slim_max_ratio: Math.round(val) / 100 })
              "
            />

            <FieldGroup :label="t('opening.books.slim_concurrency_label')">
              <template #default="{ fieldId }">
                <NumberStepper
                  :id="fieldId"
                  :model-value="concurrency"
                  :label="t('opening.books.slim_concurrency_label')"
                  :increment-label="t('common.actions.increase')"
                  :decrement-label="t('common.actions.decrease')"
                  :min="1"
                  :max="8"
                  :step="1"
                  @update:model-value="(val) => emit('set-slim-config', { slim_concurrency: val })"
                />
              </template>
            </FieldGroup>
          </div>

          <FieldGroup
            :label="t('opening.books.slim_guidance')"
            :hint="t('opening.books.slim_guidance_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <textarea
                :id="fieldId"
                :aria-describedby="describedBy"
                class="iw-textarea !min-h-[68px]"
                :value="slimGuidance"
                maxlength="2000"
                :placeholder="t('opening.books.slim_guidance_placeholder')"
                @change="
                  (event) => emit('set-slim-guidance', (event.target as HTMLTextAreaElement).value)
                "
              />
            </template>
          </FieldGroup>

          <div class="iw-row iw-row--between">
            <span class="iw-hint">
              {{
                t("opening.books.slim_stats", {
                  done: slim_stats.done,
                  total: slim_stats.total,
                  before: slim_stats.before,
                  after: slim_stats.after,
                })
              }}
            </span>
            <div class="iw-row gap-2">
              <AppButton
                v-if="slim_running"
                :label="t('opening.status.stop')"
                variant="ghost"
                size="sm"
                @click="opening_store.stop_condensing()"
              />
              <AppButton
                v-if="slim_states.size > 0"
                :label="t('opening.books.slim_clear')"
                variant="ghost"
                size="sm"
                :disabled="slim_running"
                @click="clear_book_slims"
              />
              <AppButton
                :icon="Sparkles"
                :label="t('opening.books.slim_generate', { n: slim_stats.pending.length })"
                variant="primary"
                size="sm"
                :pending="slim_running"
                :disabled="port === null || slim_stats.pending.length === 0"
                @click="() => void generate_slims()"
              />
            </div>
          </div>

          <p v-if="slim_note !== null" class="iw-hint m-0" role="status">{{ slim_note }}</p>
        </AppCollapsible>
      </template>
    </div>

    <!-- Entry Add/Edit Dialog -->
    <AppDialog
      :open="form !== null"
      :title="form?.original == null ? t('opening.books.add_entry') : t('opening.entry.edit')"
      :close-label="t('common.actions.close')"
      @update:open="(value) => !value && close_form()"
    >
      <div v-if="form !== null" class="iw-stack iw-stack--sm">
        <div class="iw-grid-2">
          <FieldGroup :label="t('opening.entry.title_label')">
            <template #default="{ fieldId }">
              <input :id="fieldId" v-model="form.name" class="iw-input" maxlength="120" />
            </template>
          </FieldGroup>
          <FieldGroup :label="t('opening.books.order_label')">
            <template #default="{ fieldId }">
              <NumberStepper
                :id="fieldId"
                v-model="form.order"
                :label="t('opening.books.order_label')"
                :increment-label="t('opening.books.order_up')"
                :decrement-label="t('opening.books.order_down')"
                :min="0"
                :max="10000"
              />
            </template>
          </FieldGroup>
        </div>

        <AppSwitch
          v-model="form.constant"
          :label="t('opening.entry.constant_label')"
          :description="t('opening.entry.constant_hint')"
        />

        <FieldGroup
          v-if="!form.constant"
          :label="t('opening.entry.keys_label')"
          :hint="t('opening.entry.keys_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <input
              :id="fieldId"
              v-model="form.keys"
              class="iw-input"
              :aria-describedby="describedBy"
            />
          </template>
        </FieldGroup>

        <FieldGroup :label="t('opening.entry.content_label')">
          <template #default="{ fieldId }">
            <textarea :id="fieldId" v-model="form.content" class="iw-textarea !min-h-[140px]" />
          </template>
        </FieldGroup>

        <p v-if="error !== null" class="iw-field-error m-0" role="alert">{{ error }}</p>
      </div>

      <template #footer>
        <AppButton :label="t('common.actions.cancel')" variant="ghost" @click="close_form" />
        <AppButton
          :label="t('common.actions.save')"
          variant="primary"
          :pending="working"
          :disabled="
            form === null || (form.name.trim() === '' && form.original?.name !== form.name)
          "
          @click="() => void save_form()"
        />
      </template>
    </AppDialog>

    <!-- Create / Rename Worldbook Dialog -->
    <AppDialog
      :open="name_dialog !== null"
      :title="name_dialog?.kind === 'rename' ? t('opening.books.rename') : t('opening.books.new')"
      :description="name_dialog?.kind === 'rename' ? t('opening.books.rename_hint') : undefined"
      :close-label="t('common.actions.close')"
      size="sm"
      @update:open="(value) => !value && close_name_dialog()"
    >
      <FieldGroup
        :label="t('opening.books.name_label')"
        :error="name_taken && !working ? t('opening.write.name_taken') : error"
      >
        <template #default="{ fieldId }">
          <input
            :id="fieldId"
            v-model="name_draft"
            class="iw-input"
            maxlength="120"
            @keydown.enter="submit_name"
          />
        </template>
      </FieldGroup>
      <template #footer>
        <AppButton :label="t('common.actions.cancel')" variant="ghost" @click="close_name_dialog" />
        <AppButton
          :label="t('common.actions.save')"
          variant="primary"
          :pending="working"
          :disabled="name_draft.trim() === '' || name_taken"
          @click="() => void save_name()"
        />
      </template>
    </AppDialog>

    <SlimCompareDialog
      :entry="comparing?.entry ?? null"
      :save-error="compare_error"
      :stored="comparing_stored"
      :guidance="slimGuidance"
      :max-ratio="max_ratio"
      :custom-slim-template="custom_slim_template"
      :port="port"
      @close="comparing = null"
      @save="(slim) => void save_compared(slim)"
      @remove="revert_compared"
      @set-guidance="(text: string) => emit('set-slim-guidance', text)"
    />

    <ConfirmDialog
      v-model:open="confirm_delete_book"
      :title="t('opening.books.delete_title', { name: book ?? '' })"
      :description="t('opening.books.delete_description')"
      :confirm-label="t('common.actions.delete')"
      :cancel-label="t('common.actions.cancel')"
      :pending="working"
      @confirm="delete_book"
    />

    <ConfirmDialog
      :open="deleting_entry !== null"
      :title="t('opening.books.delete_entry_title', { name: deleting_entry?.entry.name ?? '' })"
      :description="t('opening.books.delete_entry_description')"
      :confirm-label="t('common.actions.delete')"
      :cancel-label="t('common.actions.cancel')"
      :pending="working"
      @update:open="(value) => (deleting_entry = value ? deleting_entry : null)"
      @confirm="delete_entry"
    />
  </SplitWorkspace>
</template>
