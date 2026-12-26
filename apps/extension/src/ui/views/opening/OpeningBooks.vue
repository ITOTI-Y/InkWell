<script setup lang="ts">
import {
  Copy,
  Link,
  Pencil,
  Plus,
  Scissors,
  Search,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { OpeningBookEntry, OpeningHost } from "../../../modules/opening/opening_host.js";
import {
  accept_slim,
  is_slim_candidate,
  MAX_SLIM_RATIO,
  MIN_SLIM_LENGTH,
  resolve_slim_concurrency,
  SLIM_CONCURRENCY,
  slim_request,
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
import type { OpeningPort } from "../../contracts/opening_port.js";
import { useOpeningStore, useSettingsStore, useToastStore } from "../../stores/index.js";
import SlimCompareDialog from "./SlimCompareDialog.vue";
import { reason, type OpeningLists } from "./opening_section.js";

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

/** Books and entries waiting for a deferred deletion, left out of the lists until then. */
const hidden_books = ref<ReadonlySet<string>>(new Set());
const hidden_entries = ref<ReadonlySet<string>>(new Set());
const entry_key = (name: string, uid: number): string => `${name}\u0000${String(uid)}`;

const book_search = ref("");
const detail_open = ref(true);

const visible_books = computed(() =>
  props.lists.books.filter((name) => !hidden_books.value.has(name)),
);

const filtered_books = computed(() => {
  const needle = book_search.value.trim().toLowerCase();
  if (needle === "") {
    return visible_books.value;
  }
  return visible_books.value.filter((name) => name.toLowerCase().includes(needle));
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
const entries = ref<readonly OpeningBookEntry[]>([]);
const loading = ref(false);
const working = ref(false);
const error = ref<string | null>(null);

async function load(): Promise<void> {
  entries.value = [];
  if (props.host === null || book.value === null) {
    return;
  }
  loading.value = true;
  error.value = null;
  try {
    const name = book.value;
    entries.value = (await props.host.read_entries(name)).filter(
      (entry) => !hidden_entries.value.has(entry_key(name, entry.uid)),
    );
  } catch (caught) {
    error.value = t("opening.errors.failed", { reason: reason(caught) });
  } finally {
    loading.value = false;
  }
}

watch(book, () => void load(), { immediate: true });
watch(visible_books, (books) => {
  if (book.value === null || !books.includes(book.value)) {
    book.value = props.lists.chat_book ?? books[0] ?? null;
  }
});

function select_book(name: string): void {
  book.value = name;
  detail_open.value = true;
}

/** Runs one host write, then reads the lists and the open book again. */
async function act(work: (host: OpeningHost) => Promise<void>): Promise<boolean> {
  if (props.host === null) {
    return false;
  }
  working.value = true;
  error.value = null;
  try {
    await work(props.host);
    emit("refresh-lists");
    await load();
    return true;
  } catch (caught) {
    error.value = t("opening.errors.failed", { reason: reason(caught) });
    return false;
  } finally {
    working.value = false;
  }
}

/* ---------- Books CRUD ---------- */

const name_dialog = ref<"create" | "rename" | null>(null);
const name_draft = ref("");
const name_taken = computed(
  () =>
    name_draft.value.trim() !== book.value && props.lists.books.includes(name_draft.value.trim()),
);

function open_name_dialog(kind: "create" | "rename"): void {
  name_draft.value = kind === "rename" ? (book.value ?? "") : "";
  name_dialog.value = kind;
}

async function save_name(): Promise<void> {
  const name = name_draft.value.trim();
  const kind = name_dialog.value;
  const current = book.value;
  if (name === "" || name_taken.value || kind === null) {
    return;
  }
  const done = await act((host) =>
    kind === "create" || current === null
      ? host.create_worldbook(name)
      : host.rename_worldbook(current, name),
  );
  if (done) {
    name_dialog.value = null;
    book.value = name;
    detail_open.value = true;
  }
}

const confirm_delete_book = ref(false);

function delete_book(): void {
  const current = book.value;
  const host = props.host;
  if (current === null || host === null) {
    return;
  }
  hidden_books.value = new Set([...hidden_books.value, current]);
  confirm_delete_book.value = false;
  book.value = props.lists.chat_book !== current ? props.lists.chat_book : null;
  book.value ??= visible_books.value[0] ?? null;
  toast.defer_deletion({
    subject: { label: current, count: 1 },
    undo_label: t("app.deletion.undo"),
    failure_title: t("app.deletion.failed"),
    commit: async () => {
      await host.delete_worldbook(current);
      emit("refresh-lists");
    },
    restore: () => {
      hidden_books.value = new Set([...hidden_books.value].filter((name) => name !== current));
    },
  });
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
  uid: number | undefined;
  name: string;
  constant: boolean;
  keys: string;
  content: string;
  order: number;
  enabled: boolean;
}

const form = ref<EntryForm | null>(null);

function open_form(entry: OpeningBookEntry | null): void {
  const highest = entries.value.reduce((max, item) => Math.max(max, item.order), 0);
  form.value =
    entry === null
      ? {
          uid: undefined,
          name: "",
          constant: false,
          keys: "",
          content: "",
          order: highest + 10,
          enabled: true,
        }
      : {
          uid: entry.uid,
          name: entry.name,
          constant: entry.constant,
          keys: entry.keys.join(", "),
          content: entry.content,
          order: entry.order,
          enabled: entry.enabled,
        };
}

async function save_form(): Promise<void> {
  const current = form.value;
  const target = book.value;
  if (current === null || target === null) {
    return;
  }
  const keys = [
    ...new Set(
      current.keys
        .split(/[,，、]/u)
        .map((key) => key.trim())
        .filter((key) => key !== ""),
    ),
  ];
  const done = await act((host) =>
    host.save_entries(target, {
      upsert: [
        {
          ...(current.uid === undefined ? {} : { uid: current.uid }),
          name: current.name.trim(),
          enabled: current.enabled,
          constant: current.constant,
          keys: current.constant ? [] : keys,
          content: current.content,
          order: current.order,
        },
      ],
      remove: [],
    }),
  );
  if (done) {
    form.value = null;
  }
}

async function duplicate_entry(entry: OpeningBookEntry): Promise<void> {
  const target = book.value;
  if (target === null) {
    return;
  }
  await act((host) =>
    host.save_entries(target, {
      upsert: [
        {
          name: t("opening.draft.copy_name", { name: entry.name }),
          enabled: entry.enabled,
          constant: entry.constant,
          keys: [...entry.keys],
          content: entry.content,
          order: entry.order + 5,
        },
      ],
      remove: [],
    }),
  );
}

async function toggle(entry: OpeningBookEntry, enabled: boolean): Promise<void> {
  const target = book.value;
  if (target !== null) {
    await act((host) => host.save_entries(target, { upsert: [{ ...entry, enabled }], remove: [] }));
  }
}

const deleting_entry = ref<OpeningBookEntry | null>(null);

function delete_entry(): void {
  const entry = deleting_entry.value;
  const target = book.value;
  const host = props.host;
  if (entry === null || target === null || host === null) {
    return;
  }
  const key = entry_key(target, entry.uid);
  hidden_entries.value = new Set([...hidden_entries.value, key]);
  entries.value = entries.value.filter((candidate) => candidate.uid !== entry.uid);
  deleting_entry.value = null;
  toast.defer_deletion({
    subject: { label: entry.name, count: 1 },
    undo_label: t("app.deletion.undo"),
    failure_title: t("app.deletion.failed"),
    commit: async () => {
      await host.save_entries(target, { upsert: [], remove: [entry.uid] });
      hidden_entries.value = new Set([...hidden_entries.value].filter((item) => item !== key));
      emit("refresh-lists");
    },
    restore: () => {
      hidden_entries.value = new Set([...hidden_entries.value].filter((item) => item !== key));
      if (book.value === target) {
        void load();
      }
    },
  });
}

/* ---------- IndexedDB-Backed Condensed Entries ---------- */

const slim_running = ref<AbortController | null>(null);
const slim_note = ref<string | null>(null);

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
  const name = book.value;
  const port = props.port;
  if (name === null || port === null || slim_running.value !== null) {
    return;
  }
  const controller = new AbortController();
  slim_running.value = controller;
  slim_note.value = null;
  const stopped = (): boolean => controller.signal.aborted;
  const queue = [...slim_stats.value.pending];
  const worker_count = resolve_slim_concurrency({ slim_concurrency: concurrency.value });
  let rejected = 0;
  let failed = 0;
  let last_failure = "";

  const work = async (): Promise<void> => {
    for (let source = queue.shift(); source !== undefined; source = queue.shift()) {
      if (stopped()) {
        return;
      }
      try {
        const { preamble, request } = slim_request(source, props.slimGuidance, {
          slim_max_ratio: max_ratio.value,
          ...(custom_slim_template.value
            ? { custom_slim_template: custom_slim_template.value }
            : {}),
        });
        const slim = await port.request_lean(request, preamble, controller.signal);
        if (accept_slim(source, slim, max_ratio.value)) {
          await opening_store.save_slims(name, [
            { uid: source.uid, hash: content_hash(source.content), slim: slim.trim() },
          ]);
        } else {
          rejected += 1;
        }
      } catch (caught) {
        if (stopped()) {
          return;
        }
        failed += 1;
        last_failure = reason(caught);
      }
    }
  };

  try {
    await Promise.all(Array.from({ length: worker_count }, work));
  } finally {
    slim_running.value = null;
  }
  if (stopped()) {
    return;
  }
  slim_note.value =
    failed === 0
      ? t("opening.books.slim_finished", { rejected })
      : t("opening.books.slim_failed", { rejected, failed, reason: last_failure });
}

const comparing = ref<OpeningBookEntry | null>(null);
const comparing_stored = computed(() => {
  void opening_store.slim_version;
  const name = book.value;
  const entry = comparing.value;
  return name === null || entry === null ? null : opening_store.get_slim(name, entry.uid);
});

async function save_compared(slim: string): Promise<void> {
  const name = book.value;
  const entry = comparing.value;
  if (name === null || entry === null) {
    return;
  }
  await opening_store.save_slims(name, [
    { uid: entry.uid, hash: content_hash(entry.content), slim },
  ]);
  comparing.value = null;
}

async function revert_slims(
  name: string,
  uids: readonly number[],
  label: string | null,
): Promise<void> {
  const removed: { uid: number; hash: string; slim: string }[] = [];
  for (const uid of uids) {
    const entry = await opening_store.remove_slim(name, uid);
    if (entry !== null) {
      removed.push({ uid, ...entry });
    }
  }
  if (removed.length === 0) {
    return;
  }
  toast.defer_deletion({
    subject: { label, count: removed.length },
    undo_label: t("app.deletion.undo"),
    failure_title: t("app.deletion.failed"),
    commit: () => Promise.resolve(),
    restore: () => {
      void opening_store.save_slims(name, removed);
    },
  });
}

function revert_compared(): void {
  const name = book.value;
  const entry = comparing.value;
  if (name === null || entry === null) {
    return;
  }
  comparing.value = null;
  void revert_slims(name, [entry.uid], t("opening.books.slim_label", { name: entry.name }));
}

function revert_entry(entry: OpeningBookEntry): void {
  const name = book.value;
  if (name !== null) {
    void revert_slims(name, [entry.uid], t("opening.books.slim_label", { name: entry.name }));
  }
}

function clear_book_slims(): void {
  const name = book.value;
  if (name !== null) {
    void revert_slims(name, [...slim_states.value.keys()], null);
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
        @create="open_name_dialog('create')"
      />
    </template>

    <template #drawer-actions>
      <AppButton
        v-if="host !== null"
        :icon="Plus"
        :label="t('opening.books.new')"
        variant="soft"
        size="xs"
        @click="open_name_dialog('create')"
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
              @click="open_name_dialog('rename')"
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

        <p v-if="error !== null" class="iw-field-error m-0" role="alert">{{ error }}</p>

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
            :disabled="working"
            @click="open_form(null)"
          />
        </div>

        <!-- 3. ENTRY CRUD TABLE IMMEDIATELY VISIBLE -->
        <StateSurface
          :status="loading ? 'loading' : shown.length === 0 ? 'empty' : 'ready'"
          :empty-title="t('opening.books.no_entries')"
          min-height="120px"
        >
          <div class="iw-card iw-card--flush" data-testid="worldbook-entries-card">
            <div class="iw-table-wrap">
              <table class="iw-table">
                <thead>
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
                <tbody>
                  <tr
                    v-for="entry in shown"
                    :key="entry.uid"
                    :class="!entry.enabled && 'opacity-55'"
                  >
                    <td>
                      <AppSwitch
                        :model-value="entry.enabled"
                        :label="t('opening.books.enabled', { name: entry.name })"
                        label-hidden
                        :disabled="working"
                        @update:model-value="(value) => void toggle(entry, value)"
                      />
                    </td>
                    <td>
                      <div class="font-medium text-[var(--iw-text)]">{{ entry.name }}</div>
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
                          class="iw-badge"
                        >
                          {{ key }}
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
                    <td class="text-right whitespace-nowrap">
                      <div class="inline-flex items-center justify-end gap-1">
                        <IconButton
                          v-if="slim_states.has(entry.uid)"
                          :icon="Undo2"
                          :label="t('opening.books.slim_revert_entry', { name: entry.name })"
                          size="sm"
                          :disabled="working || slim_running !== null"
                          @click="revert_entry(entry)"
                        />
                        <IconButton
                          :icon="Scissors"
                          :label="t('opening.books.slim_compare')"
                          size="sm"
                          :disabled="working"
                          @click="comparing = entry"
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
                          @click="deleting_entry = entry"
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
                v-if="slim_running !== null"
                :label="t('opening.status.stop')"
                variant="ghost"
                size="sm"
                @click="slim_running?.abort()"
              />
              <AppButton
                v-if="slim_states.size > 0"
                :label="t('opening.books.slim_clear')"
                variant="ghost"
                size="sm"
                :disabled="slim_running !== null"
                @click="clear_book_slims"
              />
              <AppButton
                :icon="Sparkles"
                :label="t('opening.books.slim_generate', { n: slim_stats.pending.length })"
                variant="primary"
                size="sm"
                :pending="slim_running !== null"
                :disabled="
                  port === null || slim_stats.pending.length === 0 || slim_running !== null
                "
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
      :title="form?.uid === undefined ? t('opening.books.add_entry') : t('opening.entry.edit')"
      :close-label="t('common.actions.close')"
      @update:open="(value) => (form = value ? form : null)"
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
      </div>

      <template #footer>
        <AppButton :label="t('common.actions.cancel')" variant="ghost" @click="form = null" />
        <AppButton
          :label="t('common.actions.save')"
          variant="primary"
          :pending="working"
          :disabled="form === null || form.name.trim() === ''"
          @click="() => void save_form()"
        />
      </template>
    </AppDialog>

    <!-- Create / Rename Worldbook Dialog -->
    <AppDialog
      :open="name_dialog !== null"
      :title="name_dialog === 'rename' ? t('opening.books.rename') : t('opening.books.new')"
      :description="name_dialog === 'rename' ? t('opening.books.rename_hint') : undefined"
      :close-label="t('common.actions.close')"
      size="sm"
      @update:open="(value) => (name_dialog = value ? name_dialog : null)"
    >
      <FieldGroup
        :label="t('opening.books.name_label')"
        :error="name_taken ? t('opening.write.name_taken') : null"
      >
        <template #default="{ fieldId }">
          <input
            :id="fieldId"
            v-model="name_draft"
            class="iw-input"
            maxlength="120"
            @keydown.enter.prevent="() => void save_name()"
          />
        </template>
      </FieldGroup>
      <template #footer>
        <AppButton
          :label="t('common.actions.cancel')"
          variant="ghost"
          @click="name_dialog = null"
        />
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
      :entry="comparing"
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
      :title="t('opening.books.delete_entry_title', { name: deleting_entry?.name ?? '' })"
      :description="t('opening.books.delete_entry_description')"
      :confirm-label="t('common.actions.delete')"
      :cancel-label="t('common.actions.cancel')"
      :pending="working"
      @update:open="(value) => (deleting_entry = value ? deleting_entry : null)"
      @confirm="delete_entry"
    />
  </SplitWorkspace>
</template>
