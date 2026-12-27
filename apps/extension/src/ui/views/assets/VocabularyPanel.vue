<script setup lang="ts">
import type {
  VocabularyCatalogEntry,
  VocabularyCategory,
  VocabularySearchResult,
} from "@tavern-canvas/contracts";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect, { type AppSelectOption } from "../../components/AppSelect.vue";
import StateSurface from "../../components/StateSurface.vue";
import {
  CrudRail,
  PageHeader,
  SectionCard,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import type {
  CustomVocabularyTag,
  InstalledVocabularyView,
} from "../../contracts/ui_capabilities.js";
import type { CommandState, UiFailure } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { try_toast_store, try_vocabulary_store } from "./store_helpers.js";

/** Catalog entries matching /nsfw|adult|explicit/ are opt-in: hidden behind a collapsed disclosure and never preselected. */
const props = defineProps<{
  readonly catalog: readonly VocabularyCatalogEntry[];
  readonly installCommand: CommandState<void>;
  readonly loading: boolean;
  readonly catalogFailure: UiFailure | null;
  readonly controller: StudioController;
  readonly locale: "en" | "zh-CN";
}>();

const { t } = useI18n();

function failure_message(code: string, install: boolean): string {
  switch (code) {
    case "catalog_url_missing":
      return t("assets.vocabulary.failures.catalog_url_missing");
    case "catalog_unauthorized":
      return t("assets.vocabulary.failures.catalog_unauthorized");
    case "catalog_not_found":
      return t("assets.vocabulary.failures.catalog_not_found");
    case "not_exposed":
      return t("assets.vocabulary.failures.not_exposed");
    case "manifest_fetch_failed":
      return t("assets.vocabulary.failures.manifest_fetch_failed");
    default:
      return install
        ? t("assets.vocabulary.install_failed_code", { code })
        : t("assets.vocabulary.catalog_failed_code", { code });
  }
}

type InstalledState =
  | { readonly status: "loading" }
  | { readonly status: "ready"; readonly package: InstalledVocabularyView | null }
  | { readonly status: "failed" };

const installed = ref<InstalledState>({ status: "loading" });
const detail_open = ref(true);

async function load_installed(): Promise<void> {
  installed.value = { status: "loading" };
  try {
    installed.value = {
      status: "ready",
      package: await props.controller.load_installed_vocabulary(),
    };
  } catch {
    installed.value = { status: "failed" };
  }
}

/* ---------- Custom Tag & Translation Override CRUD ---------- */

const local_custom_tags = ref<readonly CustomVocabularyTag[]>([]);
const custom_search = ref("");
const checked_tags = reactive(new Set<string>());
const form_mode = ref<"create" | "edit" | "override">("create");
const form_tag = ref("");
const form_zh = ref("");
const form_category = ref<VocabularyCategory>("general");
const form_aliases = ref("");
const form_notes = ref("");
const form_saving = ref(false);
const form_error = ref<string | null>(null);
const selected_custom_tag = ref<string | null>(null);

const custom_tags = computed<readonly CustomVocabularyTag[]>(() => {
  const store = try_vocabulary_store();
  return store !== null ? store.custom_tags : local_custom_tags.value;
});

async function load_custom_tags(): Promise<void> {
  const store = try_vocabulary_store();
  if (store === null) {
    return;
  }
  try {
    await store.load_custom_tags();
  } catch {
    // Capability may be unavailable in standalone harnesses; custom list remains empty.
  }
}

const filtered_custom_tags = computed(() => {
  const needle = custom_search.value.trim().toLowerCase();
  if (needle === "") {
    return custom_tags.value;
  }
  return custom_tags.value.filter((entry) =>
    [entry.tag, entry.zh, entry.category, entry.notes, ...entry.aliases]
      .join(" ")
      .toLowerCase()
      .includes(needle),
  );
});

function category_label(category: string): string {
  return category_chips.value.find((chip) => chip.id === category)?.label ?? category;
}

const custom_rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_custom_tags.value.map((entry) => ({
    id: entry.tag,
    title: entry.tag,
    subtitle: entry.zh,
    badge: category_label(entry.category),
  })),
);

const checked_tag_list = computed(() =>
  custom_tags.value.filter((entry) => checked_tags.has(entry.tag)).map((entry) => entry.tag),
);

function toggle_check_tag(id: string, value: boolean): void {
  if (value) {
    checked_tags.add(id);
  } else {
    checked_tags.delete(id);
  }
}

function start_new_custom_tag(): void {
  selected_custom_tag.value = null;
  form_mode.value = "create";
  form_tag.value = "";
  form_zh.value = "";
  form_category.value = "general";
  form_aliases.value = "";
  form_notes.value = "";
  form_error.value = null;
  detail_open.value = true;
}

function select_custom_tag(tag: string): void {
  const found = custom_tags.value.find((entry) => entry.tag === tag);
  if (found === undefined) {
    return;
  }
  selected_custom_tag.value = found.tag;
  form_mode.value = "edit";
  form_tag.value = found.tag;
  form_zh.value = found.zh;
  form_category.value = found.category || "general";
  form_aliases.value = found.aliases.join(", ");
  form_notes.value = found.notes;
  form_error.value = null;
  detail_open.value = true;
}

function start_override_result(result: VocabularySearchResult): void {
  const existing = custom_tags.value.find(
    (entry) => entry.tag.toLowerCase() === result.display_text.toLowerCase(),
  );
  selected_custom_tag.value = existing?.tag ?? null;
  form_mode.value = "override";
  form_tag.value = result.display_text;
  form_zh.value = existing?.zh ?? "";
  form_category.value = result.category || existing?.category || "general";
  form_aliases.value = existing ? existing.aliases.join(", ") : "";
  form_notes.value = existing?.notes ?? "";
  form_error.value = null;
  detail_open.value = true;
}

async function save_custom_tag(): Promise<void> {
  const tag = form_tag.value.trim();
  const zh = form_zh.value.trim();
  if (tag === "" || zh === "") {
    form_error.value = t("errors.validation_required");
    return;
  }
  form_saving.value = true;
  form_error.value = null;
  const aliases = form_aliases.value
    .split(/[,，]/u)
    .map((part) => part.trim())
    .filter((part) => part !== "");
  const draft = {
    tag,
    category: form_category.value,
    zh,
    aliases,
    notes: form_notes.value.trim(),
  };
  try {
    const store = try_vocabulary_store();
    if (store !== null) {
      await store.upsert_custom_tag(draft);
    } else {
      const next_entry: CustomVocabularyTag = {
        ...draft,
        updated_at: new Date().toISOString(),
      };
      local_custom_tags.value = [
        next_entry,
        ...local_custom_tags.value.filter((item) => item.tag !== tag),
      ];
    }
    selected_custom_tag.value = tag;
    form_mode.value = "edit";
    try_toast_store()?.success(t("assets.vocabulary.custom_saved_toast", { tag }));
    if (search_query.value.trim() !== "") {
      await run_search();
    }
  } catch (cause) {
    form_error.value = cause instanceof Error ? cause.message : String(cause);
  } finally {
    form_saving.value = false;
  }
}

async function delete_custom_tags(tags: readonly string[]): Promise<void> {
  if (tags.length === 0) {
    return;
  }
  const snapshots = custom_tags.value.filter((entry) => tags.includes(entry.tag));
  const store = try_vocabulary_store();
  for (const tag of tags) {
    if (store !== null) {
      await store.delete_custom_tag(tag);
    } else {
      local_custom_tags.value = local_custom_tags.value.filter((item) => item.tag !== tag);
    }
    checked_tags.delete(tag);
    if (selected_custom_tag.value === tag) {
      start_new_custom_tag();
    }
  }
  const toast = try_toast_store();
  if (toast !== null) {
    const title =
      tags.length === 1 && tags[0] !== undefined
        ? t("assets.vocabulary.custom_deleted_toast", { tag: tags[0] })
        : t("app.deletion.deleted_count", { n: tags.length });
    toast.push({
      title,
      tone: "warning",
      action: {
        label: t("app.deletion.undo"),
        on_click: async () => {
          for (const entry of snapshots) {
            if (store !== null) {
              await store.upsert_custom_tag({
                tag: entry.tag,
                category: entry.category,
                zh: entry.zh,
                aliases: entry.aliases,
                notes: entry.notes,
              });
            } else {
              local_custom_tags.value = [entry, ...local_custom_tags.value];
            }
          }
          if (search_query.value.trim() !== "") {
            await run_search();
          }
        },
      },
    });
  }
  if (search_query.value.trim() !== "") {
    await run_search();
  }
}

const category_options = computed<readonly AppSelectOption[]>(() => [
  { value: "general", label: t("assets.vocabulary.cat_general") },
  { value: "character", label: t("assets.vocabulary.cat_character") },
  { value: "copyright", label: t("assets.vocabulary.cat_copyright") },
  { value: "artist", label: t("assets.vocabulary.cat_artist") },
  { value: "meta", label: t("assets.vocabulary.cat_meta") },
]);

const category_chips = computed<readonly { readonly id: string; readonly label: string }[]>(() => [
  { id: "all", label: t("assets.vocabulary.cat_all") },
  { id: "general", label: t("assets.vocabulary.cat_general") },
  { id: "character", label: t("assets.vocabulary.cat_character") },
  { id: "copyright", label: t("assets.vocabulary.cat_copyright") },
  { id: "artist", label: t("assets.vocabulary.cat_artist") },
  { id: "meta", label: t("assets.vocabulary.cat_meta") },
]);

const form_title = computed(() => {
  if (form_mode.value === "override") {
    return t("assets.vocabulary.custom_form_override");
  }
  if (form_mode.value === "edit") {
    return t("assets.vocabulary.custom_form_edit");
  }
  return t("assets.vocabulary.custom_form_create");
});

/* ---------- Live Community Danbooru Search ---------- */

const search_query = ref("");
const active_category = ref<string>("all");
const search_results = ref<readonly VocabularySearchResult[]>([]);
const next_cursor = ref<string | null>(null);
const searching = ref(false);
const search_failed = ref(false);
const loading_more = ref(false);
const copied_record_id = ref<number | null>(null);
let debounce_handle: ReturnType<typeof setTimeout> | null = null;

async function run_search(): Promise<void> {
  const query = search_query.value.trim();
  if (query === "") {
    search_results.value = [];
    next_cursor.value = null;
    return;
  }
  searching.value = true;
  search_failed.value = false;
  try {
    const category = active_category.value === "all" ? undefined : active_category.value;
    const page =
      category === undefined
        ? await props.controller.search_vocabulary(query)
        : await props.controller.search_vocabulary(query, category);
    search_results.value = page.results;
    next_cursor.value = page.next_cursor;
  } catch {
    search_results.value = [];
    next_cursor.value = null;
    search_failed.value = true;
  } finally {
    searching.value = false;
  }
}

async function load_more(): Promise<void> {
  if (next_cursor.value === null) {
    return;
  }
  loading_more.value = true;
  try {
    const page = await props.controller.load_more_vocabulary(next_cursor.value);
    search_results.value = [...search_results.value, ...page.results];
    next_cursor.value = page.next_cursor;
  } finally {
    loading_more.value = false;
  }
}

watch(search_query, () => {
  if (debounce_handle !== null) {
    clearTimeout(debounce_handle);
  }
  debounce_handle = setTimeout(() => {
    void run_search();
  }, 250);
});

function select_category_chip(category_id: string): void {
  active_category.value = category_id;
  if (search_query.value.trim() !== "") {
    void run_search();
  }
}

async function copy_result(result: VocabularySearchResult): Promise<void> {
  await navigator.clipboard.writeText(result.display_text);
  copied_record_id.value = result.record_id;
  setTimeout(() => {
    if (copied_record_id.value === result.record_id) {
      copied_record_id.value = null;
    }
  }, 2000);
}

/* ---------- Remote Catalog & Opt-in NSFW Disclosure ---------- */

const catalog_checked = ref(false);
/** `package_id` in `public/vocabulary/baseline/manifest.json`. */
const BUNDLED_PACKAGE_ID = "tavern-canvas-baseline";
const NSFW_PATTERN = /nsfw|adult|explicit/iu;

function check_updates(): void {
  catalog_checked.value = true;
  void props.controller.load_vocabulary_catalog();
}

function is_nsfw_entry(entry: VocabularyCatalogEntry): boolean {
  return (
    NSFW_PATTERN.test(entry.package_id) ||
    NSFW_PATTERN.test(entry.display_name.en) ||
    NSFW_PATTERN.test(entry.display_name["zh-CN"])
  );
}

const standard_entries = computed(() => props.catalog.filter((entry) => !is_nsfw_entry(entry)));
const nsfw_entries = computed(() => props.catalog.filter((entry) => is_nsfw_entry(entry)));
const nsfw_expanded = ref(false);

function entry_name(entry: VocabularyCatalogEntry): string {
  return props.locale === "zh-CN" ? entry.display_name["zh-CN"] : entry.display_name.en;
}

const installing_package_id = ref<string | null>(null);
const install_progress_label = ref<string | null>(null);

function progress_label(progress: { readonly phase: string }): string {
  switch (progress.phase) {
    case "verifying_catalog_manifest":
      return t("assets.vocabulary.progress_verifying_catalog_manifest");
    case "downloading":
      return t("assets.vocabulary.progress_downloading");
    case "verifying_package":
      return t("assets.vocabulary.progress_verifying_package");
    case "installing":
      return t("assets.vocabulary.progress_installing");
    default:
      return "";
  }
}

async function install(entry: VocabularyCatalogEntry): Promise<void> {
  if (installing_package_id.value !== null) {
    return;
  }
  installing_package_id.value = entry.package_id;
  install_progress_label.value = null;
  await props.controller.install_vocabulary_package(entry, (progress) => {
    install_progress_label.value = progress_label(progress);
  });
  installing_package_id.value = null;
  install_progress_label.value = null;
  if (props.controller.state.assets.vocabulary_install_command.status === "success") {
    search_results.value = [];
    next_cursor.value = null;
    void load_installed();
    if (search_query.value.trim() !== "") {
      await run_search();
    }
  }
}

const catalog_status = computed(() => {
  if (props.loading) {
    return "loading" as const;
  }
  if (props.catalogFailure !== null) {
    return "error" as const;
  }
  return props.catalog.length === 0 ? ("empty" as const) : ("ready" as const);
});

const search_status = computed(() => {
  if (searching.value && search_results.value.length === 0) {
    return "loading" as const;
  }
  if (search_failed.value) {
    return "error" as const;
  }
  if (search_query.value.trim() === "" || search_results.value.length > 0) {
    return "ready" as const;
  }
  return "empty" as const;
});

onMounted(() => {
  void load_installed();
  void load_custom_tags();
});

onBeforeUnmount(() => {
  if (debounce_handle !== null) {
    clearTimeout(debounce_handle);
  }
});
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="detail_open"
    mode="drawer"
    rail-width="wide"
    :detail-title="t('assets.tabs.vocabulary')"
    :back-label="t('assets.vocabulary.custom_title')"
    :rail-aria-label="t('assets.vocabulary.custom_title')"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.vocabulary.custom_title')"
        :items="custom_rail_items"
        :selected-id="selected_custom_tag"
        :checked-ids="checked_tag_list"
        :search-query="custom_search"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('assets.vocabulary.custom_add_action')"
        :empty-text="t('assets.vocabulary.custom_empty')"
        selectable
        searchable
        @update:search-query="(val) => (custom_search = val)"
        @select="select_custom_tag"
        @create="start_new_custom_tag"
        @toggle-check="toggle_check_tag"
      >
        <template #batch-actions="{ count }">
          <span class="iw-num text-[12px] font-semibold">
            {{ t("assets.selected_count", { n: count }) }}
          </span>
          <AppButton
            :label="t('assets.delete_selected_action')"
            :icon="Trash2"
            variant="destructive"
            size="xs"
            @click="() => void delete_custom_tags(checked_tag_list)"
          />
        </template>

        <template #item-leading>
          <div class="iw-rail-thumb">
            <AppIcon :icon="BookOpen" :size="16" class="text-[var(--iw-text-muted)]" />
          </div>
        </template>
      </CrudRail>
    </template>

    <div class="iw-main-inner">
      <PageHeader :title="t('assets.tabs.vocabulary')">
        <template #actions>
          <AppButton
            :label="t('assets.vocabulary.custom_add_action')"
            :icon="Plus"
            variant="primary"
            size="sm"
            @click="start_new_custom_tag"
          />
        </template>
      </PageHeader>

      <SectionCard
        :title="t('assets.vocabulary.installed_title')"
        variant="tinted"
        data-testid="vocabulary-installed"
      >
        <p v-if="installed.status === 'loading'" class="iw-hint m-0">
          {{ t("assets.vocabulary.installed_preparing") }}
        </p>
        <p v-else-if="installed.status === 'failed'" class="iw-field-error m-0" role="alert">
          {{ t("assets.vocabulary.installed_failed") }}
        </p>
        <p v-else-if="installed.package === null" class="iw-hint m-0">
          {{ t("assets.vocabulary.installed_none") }}
        </p>
        <div v-else class="iw-row iw-row--between">
          <span v-if="installed.package.package_id === BUNDLED_PACKAGE_ID" class="font-medium">{{
            t("assets.vocabulary.bundled_name")
          }}</span>
          <span v-else class="iw-mono font-medium text-[13.5px]">{{
            installed.package.package_id
          }}</span>
          <span class="iw-badge iw-badge--success iw-badge--pill iw-num">
            {{ installed.package.data_version }} ·
            {{ t("assets.vocabulary.tag_count", installed.package.record_count) }}
          </span>
        </div>
      </SectionCard>

      <!-- Custom Tag & Translation Override CRUD -->
      <SectionCard :title="form_title">
        <div class="iw-grid-3">
          <div class="iw-field">
            <label class="iw-label" for="vocab-custom-tag-input">{{
              t("assets.vocabulary.custom_tag_label")
            }}</label>
            <AppInput
              id="vocab-custom-tag-input"
              v-model="form_tag"
              :placeholder="t('assets.vocabulary.custom_tag_placeholder')"
              :readonly="form_mode === 'override'"
              class="iw-mono"
              data-testid="vocab-custom-tag"
            />
          </div>

          <div class="iw-field">
            <label class="iw-label" for="vocab-custom-zh-input">{{
              t("assets.vocabulary.custom_zh_label")
            }}</label>
            <AppInput
              id="vocab-custom-zh-input"
              v-model="form_zh"
              :placeholder="t('assets.vocabulary.custom_zh_placeholder')"
              data-testid="vocab-custom-zh"
            />
          </div>

          <div class="iw-field">
            <label class="iw-label" for="vocab-custom-cat-select">{{
              t("assets.vocabulary.custom_category_label")
            }}</label>
            <AppSelect
              id="vocab-custom-cat-select"
              :model-value="form_category"
              :options="category_options"
              :placeholder="t('assets.vocabulary.custom_category_label')"
              @update:model-value="(val) => (form_category = val)"
            />
          </div>
        </div>

        <div class="iw-grid-2">
          <div class="iw-field">
            <label class="iw-label" for="vocab-custom-aliases-input">{{
              t("assets.vocabulary.custom_aliases_label")
            }}</label>
            <AppInput id="vocab-custom-aliases-input" v-model="form_aliases" size="sm" />
          </div>

          <div class="iw-field">
            <label class="iw-label" for="vocab-custom-notes-input">{{
              t("assets.vocabulary.custom_notes_label")
            }}</label>
            <AppInput id="vocab-custom-notes-input" v-model="form_notes" size="sm" />
          </div>
        </div>

        <p v-if="form_error !== null" class="iw-field-error m-0" role="alert">{{ form_error }}</p>

        <template #footer>
          <div>
            <AppButton
              v-if="selected_custom_tag !== null"
              :label="t('common.actions.delete')"
              :icon="Trash2"
              variant="destructive"
              size="sm"
              data-testid="vocab-custom-delete"
              @click="() => void delete_custom_tags([selected_custom_tag!])"
            />
          </div>
          <AppButton
            :label="t('assets.vocabulary.custom_save_action')"
            :icon="RefreshCw"
            variant="primary"
            size="sm"
            :pending="form_saving"
            data-testid="vocab-custom-save"
            @click="() => void save_custom_tag()"
          />
        </template>
      </SectionCard>

      <!-- Live Search across active Danbooru source with category chips -->
      <SectionCard :title="t('assets.vocabulary.search_placeholder')">
        <AppInput
          id="vocabulary-search-input"
          v-model="search_query"
          type="search"
          :leading-icon="Search"
          :placeholder="t('assets.vocabulary.search_placeholder')"
          :aria-label="t('assets.vocabulary.search_placeholder')"
        />

        <div class="iw-row gap-1.5" role="group" :aria-label="t('assets.vocabulary.col_category')">
          <button
            v-for="chip in category_chips"
            :key="chip.id"
            type="button"
            class="iw-chip"
            :class="active_category === chip.id && 'is-active'"
            :aria-pressed="active_category === chip.id"
            :data-testid="`vocab-cat-${chip.id}`"
            @click="select_category_chip(chip.id)"
          >
            {{ chip.label }}
          </button>
        </div>

        <StateSurface
          :status="search_status"
          :empty-title="t('assets.vocabulary.no_results_title')"
          :empty-message="t('assets.vocabulary.no_results_description')"
          :error-message="t('assets.vocabulary.search_failed')"
          min-height="60px"
        >
          <div v-if="search_results.length > 0" class="iw-table-wrap">
            <table class="iw-table">
              <thead>
                <tr>
                  <th>{{ t("assets.vocabulary.col_tag") }}</th>
                  <th>{{ t("assets.vocabulary.col_category") }}</th>
                  <th>{{ t("assets.vocabulary.col_actions") }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="result in search_results" :key="result.record_id">
                  <td class="iw-mono font-medium">{{ result.display_text }}</td>
                  <td>
                    <span v-if="result.category" class="iw-badge">{{
                      category_label(result.category)
                    }}</span>
                  </td>
                  <td>
                    <div class="iw-row gap-1.5">
                      <AppButton
                        :label="
                          copied_record_id === result.record_id
                            ? t('common.actions.copied')
                            : t('common.actions.copy')
                        "
                        :icon="Copy"
                        variant="ghost"
                        size="xs"
                        @click="() => void copy_result(result)"
                      />
                      <AppButton
                        :label="t('assets.vocabulary.override_action')"
                        :icon="Pencil"
                        variant="soft"
                        size="xs"
                        @click="start_override_result(result)"
                      />
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </StateSurface>

        <div v-if="next_cursor !== null" class="flex justify-center">
          <AppButton
            :label="t('common.actions.next')"
            variant="secondary"
            size="sm"
            :pending="loading_more"
            @click="() => void load_more()"
          />
        </div>
      </SectionCard>

      <!-- Vocabulary Updates (on demand) -->
      <SectionCard :title="t('assets.vocabulary.updates_title')">
        <AppButton
          v-if="!catalog_checked"
          :label="t('assets.vocabulary.update_action')"
          variant="secondary"
          size="sm"
          class="w-fit"
          data-testid="vocabulary-check-updates"
          @click="check_updates"
        />
        <StateSurface
          v-else
          :status="catalog_status"
          :empty-title="t('assets.vocabulary.no_updates_title')"
          :empty-message="t('assets.vocabulary.no_updates_description')"
          :error-message="
            catalogFailure === null ? '' : failure_message(catalogFailure.code, false)
          "
          min-height="80px"
        >
          <div class="iw-stack iw-stack--xs">
            <div
              v-for="entry in standard_entries"
              :key="entry.package_id"
              class="iw-card iw-card--tinted px-3.5 py-3 flex-row items-center justify-between gap-3 flex-wrap"
            >
              <div class="flex flex-col gap-0.5 min-w-0">
                <span class="font-medium text-[13.5px]">{{ entry_name(entry) }}</span>
                <span class="iw-hint iw-num">
                  {{ t("assets.vocabulary.tag_count", entry.record_count) }}
                </span>
              </div>
              <span v-if="entry.bundled" class="iw-badge iw-badge--accent">
                {{ t("assets.vocabulary.bundled_label") }}
              </span>
              <AppButton
                v-else
                :label="t('assets.vocabulary.import_action')"
                :icon="Download"
                variant="primary"
                size="sm"
                :pending="installing_package_id === entry.package_id"
                @click="() => void install(entry)"
              />
            </div>
          </div>
        </StateSurface>

        <p
          v-if="installing_package_id !== null && install_progress_label !== null"
          class="iw-hint m-0"
        >
          {{ install_progress_label }}
        </p>
        <p
          v-if="installCommand.status === 'error'"
          class="iw-field-error m-0"
          role="alert"
          data-testid="vocabulary-install-error"
        >
          {{ failure_message(installCommand.failure.code, true) }}
        </p>

        <div
          v-if="nsfw_entries.length > 0"
          class="iw-stack iw-stack--xs pt-2 border-t border-[var(--iw-hairline)]"
        >
          <button
            type="button"
            class="iw-btn iw-btn--ghost iw-btn--sm w-fit"
            :aria-expanded="nsfw_expanded"
            data-testid="vocabulary-nsfw-toggle"
            @click="nsfw_expanded = !nsfw_expanded"
          >
            <AppIcon :icon="nsfw_expanded ? ChevronUp : ChevronDown" :size="14" />
            <span>{{ t("assets.vocabulary.nsfw_disclosure_label") }}</span>
          </button>
          <p class="iw-hint m-0">{{ t("assets.vocabulary.nsfw_disclosure_hint") }}</p>
          <div v-if="nsfw_expanded" class="iw-stack iw-stack--xs">
            <div
              v-for="entry in nsfw_entries"
              :key="entry.package_id"
              class="iw-card iw-card--tinted px-3.5 py-3 flex-row items-center justify-between gap-3 flex-wrap"
            >
              <div class="flex flex-col gap-0.5 min-w-0">
                <span class="font-medium text-[13.5px]">{{ entry_name(entry) }}</span>
                <span class="iw-hint iw-num">
                  {{ t("assets.vocabulary.tag_count", entry.record_count) }}
                </span>
              </div>
              <AppButton
                :label="t('assets.vocabulary.import_action')"
                :icon="Download"
                variant="destructive"
                size="sm"
                :pending="installing_package_id === entry.package_id"
                @click="() => void install(entry)"
              />
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  </SplitWorkspace>
</template>
