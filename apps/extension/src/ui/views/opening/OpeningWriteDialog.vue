<script setup lang="ts">
import { RefreshCw } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { OpeningBookEntry, OpeningHost } from "../../../modules/opening/opening_host.js";
import type { OpeningEntry, WrittenEntry } from "../../../modules/opening/opening_model.js";
import {
  plan_write,
  write_changes,
  written_after,
  type WritePlacement,
  type WriteRow,
} from "../../../modules/opening/opening_output.js";
import type { OpeningLists } from "../../contracts/opening_port.js";
import { error_label } from "../../error_label.js";
import { useOpeningStore } from "../../stores/index.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppDialog from "../../components/AppDialog.vue";
import AppSelect from "../../components/AppSelect.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";

const props = withDefaults(
  defineProps<{
    readonly host: OpeningHost;
    readonly entries: readonly OpeningEntry[];
    readonly defaultName: string;
    readonly defaultDepth?: number;
    readonly lists: OpeningLists;
    /** The draft's last write to each book, by book name. */
    readonly written: Readonly<Record<string, readonly WrittenEntry[]>>;
  }>(),
  {
    defaultDepth: 4,
  },
);

const open = defineModel<boolean>("open", { required: true });

const emit = defineEmits<{
  /** The book now holds the chosen entries. */
  written: [book: string, snapshot: WrittenEntry[]];
  /** Every part of the write succeeded. */
  finished: [book: string];
  "refresh-lists": [];
}>();

const { t } = useI18n();
const opening_store = useOpeningStore();

const mode = ref<"new" | "existing">("new");
const new_name = ref("");
const book = ref<string | undefined>(undefined);
const existing = ref<readonly OpeningBookEntry[]>([]);
const loading = ref(false);
const read_failed = ref(false);
const writing = ref(false);
const error = ref<string | null>(null);
const chosen = ref(new Set<string>());

/** What a write that failed halfway already did, so trying again does only the rest. */
interface WriteProgress {
  readonly book: string;
  readonly stage: "created" | "saved" | "recorded";
}
const progress = ref<WriteProgress | null>(null);
/** The entries are in the book and only the steps after that are left. */
const unfinished = ref(false);
const entries_saved = computed(
  () => progress.value?.stage === "saved" || progress.value?.stage === "recorded",
);

const mode_options = computed(() => [
  { value: "new", label: t("opening.write.mode_new") },
  { value: "existing", label: t("opening.write.mode_existing") },
]);

const book_options = computed(() =>
  props.lists.books.map((name) => ({ value: name, label: name })),
);

const position = ref<WritePlacement["position"]>("after_character_definition");
const depth = ref<number>(props.defaultDepth);
const constant_no_recursion = ref(true);

const position_options = computed(() => [
  { value: "after_character_definition", label: t("opening.write.position_after") },
  { value: "before_character_definition", label: t("opening.write.position_before") },
  { value: "at_depth", label: t("opening.write.position_at_depth") },
]);

const previous = computed<readonly WrittenEntry[]>(() =>
  mode.value === "existing" && book.value !== undefined ? (props.written[book.value] ?? []) : [],
);

const rows = computed<WriteRow[]>(() =>
  plan_write(props.entries, mode.value === "existing" ? existing.value : [], previous.value),
);

function choose_defaults(): void {
  chosen.value = new Set(rows.value.filter((row) => row.suggested).map((row) => row.key));
}

function row_name(row: WriteRow): string {
  return row.entry?.title ?? row.existing?.name ?? "";
}

let latest_read: symbol | null = null;

async function load_book(): Promise<void> {
  const read = Symbol();
  latest_read = read;
  existing.value = [];
  error.value = null;
  read_failed.value = false;
  const name = book.value;
  loading.value = mode.value === "existing" && name !== undefined;
  if (mode.value === "existing" && name !== undefined) {
    try {
      const entries = await props.host.read_entries(name);
      if (latest_read !== read) {
        return;
      }
      existing.value = opening_store.without_deleted(name, entries);
    } catch (caught) {
      if (latest_read !== read) {
        return;
      }
      read_failed.value = true;
      error.value = t("opening.write.read_failed", { reason: error_label(t, caught) });
    }
    loading.value = false;
  }
  choose_defaults();
}

watch(open, (value) => {
  if (!value) {
    return;
  }
  progress.value = null;
  unfinished.value = false;
  new_name.value = props.defaultName;
  depth.value = Math.min(99, Math.max(0, Math.round(props.defaultDepth)));
  book.value = props.lists.chat_book ?? props.lists.books[0];
  mode.value = props.lists.chat_book === null ? "new" : "existing";
  void load_book();
});

watch([mode, book], () => {
  void load_book();
});

function toggle(id: string, value: boolean | "indeterminate"): void {
  const next = new Set(chosen.value);
  if (value === true) {
    next.add(id);
  } else {
    next.delete(id);
  }
  chosen.value = next;
}

const target = computed(() => (mode.value === "new" ? new_name.value.trim() : (book.value ?? "")));
const name_taken = computed(
  () =>
    mode.value === "new" &&
    props.lists.books.includes(new_name.value.trim()) &&
    progress.value?.book !== new_name.value.trim(),
);

const chosen_count = computed(
  () => rows.value.filter((row) => row.status !== "same" && chosen.value.has(row.key)).length,
);
const chat_name = computed(() => (open.value ? props.host.chat_name() : null));

function status_label(row: WriteRow): string {
  switch (row.status) {
    case "new":
      return t("opening.write.status_new");
    case "changed":
      return t("opening.write.status_modified");
    case "same":
      return t("opening.write.status_same");
    case "book_edited":
      return t("opening.write.status_book_edited");
    case "conflict":
      return t("opening.write.status_conflict");
    case "book_deleted":
      return t("opening.write.status_book_deleted");
    case "removed":
      return t("opening.write.status_removed");
  }
}

function status_badge_class(status: WriteRow["status"]): string {
  if (status === "new") return "iw-badge--success";
  if (status === "changed" || status === "book_edited") return "iw-badge--warning";
  if (status === "conflict" || status === "book_deleted" || status === "removed") {
    return "iw-badge--error";
  }
  return "";
}

async function write(): Promise<void> {
  const name = target.value;
  if (name === "" || name_taken.value || writing.value) {
    return;
  }
  writing.value = true;
  error.value = null;
  try {
    if (mode.value === "new" && progress.value?.book !== name) {
      await props.host.create_worldbook(name);
      progress.value = { book: name, stage: "created" };
      emit("refresh-lists");
    }
    if (!entries_saved.value) {
      const placement: WritePlacement = {
        position: position.value,
        depth: Math.min(99, Math.max(0, Math.round(depth.value))),
        constant_no_recursion: constant_no_recursion.value,
      };
      await props.host.save_entries(
        name,
        write_changes(rows.value, chosen.value, existing.value, placement),
      );
      progress.value = { book: name, stage: "saved" };
    }
    if (progress.value?.stage !== "recorded") {
      const book_after = opening_store.without_deleted(name, await props.host.read_entries(name));
      const snapshot = written_after(rows.value, chosen.value, book_after, previous.value);
      progress.value = { book: name, stage: "recorded" };
      emit("written", name, snapshot);
    }
    if (props.host.chat_name() !== null) {
      await props.host.bind_chat_worldbook(name);
    }
    emit("finished", name);
    open.value = false;
  } catch (caught) {
    const reason = error_label(t, caught);
    unfinished.value = entries_saved.value;
    error.value = unfinished.value
      ? t("opening.write.unfinished", { book: name, reason })
      : t("opening.write.failed", { reason });
  } finally {
    writing.value = false;
  }
}
</script>

<template>
  <AppDialog
    v-model:open="open"
    :title="t('opening.write.title')"
    :description="t('opening.write.description')"
    :close-label="t('common.actions.close')"
  >
    <div class="iw-stack iw-stack--sm">
      <fieldset
        v-if="!unfinished"
        class="iw-stack iw-stack--sm border-0 m-0 p-0 min-w-0"
        :disabled="writing"
      >
        <div class="iw-row iw-row--between">
          <SegmentedControl
            v-model="mode"
            :options="mode_options"
            :label="t('opening.write.mode_label')"
          />
          <span class="iw-badge iw-badge--accent iw-badge--pill">
            {{ t("opening.write.confirm", { n: chosen_count }) }}
          </span>
        </div>

        <FieldGroup
          v-if="mode === 'new'"
          :label="t('opening.write.name_label')"
          :error="name_taken ? t('opening.write.name_taken') : null"
        >
          <template #default="{ fieldId }">
            <input :id="fieldId" v-model="new_name" class="iw-input" maxlength="120" />
          </template>
        </FieldGroup>

        <FieldGroup v-else :label="t('opening.write.book_label')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              v-model="book"
              :options="book_options"
              :placeholder="t('opening.write.book_placeholder')"
              :aria-label="t('opening.write.book_label')"
            />
          </template>
        </FieldGroup>

        <p v-if="loading" class="iw-hint m-0" role="status">{{ t("opening.write.loading") }}</p>

        <div v-else class="iw-stack iw-stack--xs max-h-[240px] overflow-y-auto">
          <div
            v-for="row in rows"
            :key="row.key"
            class="flex items-start gap-2.5 p-3 rounded-[12px] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)]"
            :data-status="row.status"
          >
            <AppCheckbox
              :model-value="row.status !== 'same' && chosen.has(row.key)"
              :label="row_name(row)"
              label-hidden
              :disabled="row.status === 'same'"
              @update:model-value="(value) => toggle(row.key, value)"
            />
            <span class="iw-badge shrink-0" :class="status_badge_class(row.status)">
              {{ status_label(row) }}
            </span>
            <div class="min-w-0 flex-1 text-[13px]">
              <strong class="font-medium text-[var(--iw-text)]">{{ row_name(row) }}</strong>
              <div
                v-if="
                  row.entry !== null &&
                  row.existing !== null &&
                  (row.status === 'changed' ||
                    row.status === 'conflict' ||
                    row.status === 'book_edited')
                "
                class="mt-1 flex flex-col gap-1 text-xs"
              >
                <del class="text-[var(--iw-error)] opacity-80 line-clamp-2">
                  {{ row.existing.content }}
                </del>
                <ins class="text-[var(--iw-success)] no-underline line-clamp-2">
                  {{ row.entry.content }}
                </ins>
              </div>
            </div>
          </div>
        </div>

        <div class="iw-card iw-card--tinted !p-4 iw-stack iw-stack--sm">
          <div class="iw-grid-2">
            <FieldGroup :label="t('opening.write.position_label')">
              <template #default="{ fieldId }">
                <AppSelect
                  :id="fieldId"
                  v-model="position"
                  :options="position_options"
                  :placeholder="t('opening.write.position_label')"
                  :aria-label="t('opening.write.position_label')"
                />
              </template>
            </FieldGroup>

            <FieldGroup
              :label="t('opening.write.depth_label')"
              :hint="t('opening.write.depth_hint')"
            >
              <template #default="{ fieldId }">
                <NumberStepper
                  :id="fieldId"
                  :model-value="depth"
                  :label="t('opening.write.depth_label')"
                  :increment-label="t('common.actions.increase')"
                  :decrement-label="t('common.actions.decrease')"
                  :min="0"
                  :max="99"
                  :disabled="position !== 'at_depth'"
                  data-testid="opening-write-depth"
                  @update:model-value="depth = $event ?? 4"
                />
              </template>
            </FieldGroup>
          </div>

          <AppSwitch
            v-model="constant_no_recursion"
            :label="t('opening.write.constant_no_recursion')"
          />

          <p class="iw-hint m-0">{{ t("opening.write.placement_hint") }}</p>
        </div>
      </fieldset>

      <p class="iw-hint m-0">
        {{
          chat_name === null
            ? t("opening.write.no_chat")
            : t("opening.write.bind_note", { book: target, chat: chat_name })
        }}
      </p>

      <p v-if="error !== null" class="iw-field-error m-0" role="alert">{{ error }}</p>
      <div v-if="error !== null && mode === 'existing' && !unfinished" class="iw-row">
        <AppButton
          :icon="RefreshCw"
          :label="t('opening.write.read_again')"
          variant="soft"
          size="sm"
          @click="() => void load_book()"
        />
      </div>
    </div>

    <template #footer>
      <AppButton :label="t('common.actions.cancel')" variant="ghost" @click="open = false" />
      <AppButton
        :label="
          unfinished ? t('opening.write.finish') : t('opening.write.confirm', { n: chosen_count })
        "
        variant="primary"
        :pending="writing"
        :disabled="
          !unfinished &&
          (chosen_count === 0 || target === '' || name_taken || loading || read_failed)
        "
        @click="() => void write()"
      />
    </template>
  </AppDialog>
</template>
