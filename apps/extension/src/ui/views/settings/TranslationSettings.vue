<script setup lang="ts">
import type {
  GlossaryEntry,
  TavernCanvasSettings,
  VocabularyRemoteSettings,
} from "@tavern-canvas/contracts";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-vue-next";
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import { catalog_url_from_input } from "../../../modules/vocabulary/catalog_url.js";
import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useSettingsStore, useToastStore, useVocabularyStore } from "../../stores/index.js";

const props = defineProps<{
  readonly settings: TavernCanvasSettings | null;
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const toast_store = useToastStore();
const settings_store = useSettingsStore();
const vocabulary_store = useVocabularyStore();

const MAX_GLOSSARY_ENTRIES = 200;
const MAX_SOURCE_LENGTH = 32;
const MAX_TARGET_LENGTH = 128;

const translation = computed(() => props.settings?.translation ?? null);
const remote = computed<VocabularyRemoteSettings | null>(
  () => props.settings?.vocabulary_remote ?? null,
);

const endpoint_options = computed(() => [
  { value: "free", label: t("settings.translation.endpoint_free") },
  { value: "pro", label: t("settings.translation.endpoint_pro") },
]);

function set_endpoint(value: string): void {
  if (value === "free" || value === "pro") {
    void settings_store.update_translation({ deepl_endpoint: value });
  }
}

/* DeepL key (unified credential store, never written to settings) */
const key_draft = ref("");
const key_pending = ref<"save" | "clear" | null>(null);
const key_error = ref<string | null>(null);

async function save_key(): Promise<void> {
  const value = key_draft.value.trim();
  if (value === "") {
    return;
  }
  key_pending.value = "save";
  key_error.value = null;
  try {
    await props.controller.set_deepl_key(value);
    key_draft.value = "";
    toast_store.success(t("settings.translation.key_saved"));
  } catch (error) {
    key_error.value = t("settings.translation.key_failed", { reason: error_label(t, error) });
  } finally {
    key_pending.value = null;
  }
}

async function clear_key(): Promise<void> {
  key_pending.value = "clear";
  key_error.value = null;
  try {
    await props.controller.clear_deepl_key();
    toast_store.success(t("settings.translation.key_cleared"));
  } catch (error) {
    key_error.value = t("settings.translation.key_failed", { reason: error_label(t, error) });
  } finally {
    key_pending.value = null;
  }
}

/* Vocabulary index status, catalog URL & Hugging Face token */
const catalog_draft = ref("");
watch(
  () => remote.value?.catalog_url,
  (stored) => {
    if (stored !== undefined) {
      catalog_draft.value = stored;
    }
  },
  { immediate: true },
);
const catalog_invalid = ref(false);
const token_draft = ref("");
const token_pending = ref<"save" | "clear" | null>(null);
const token_error = ref<string | null>(null);

onMounted(() => {
  if (vocabulary_store.installed === null) {
    void vocabulary_store.load_installed().catch(() => {});
  }
});

async function save_catalog(): Promise<void> {
  const current = remote.value;
  const catalog_url = catalog_url_from_input(catalog_draft.value);
  catalog_invalid.value = catalog_url === null;
  if (current === null || catalog_url === null) {
    return;
  }
  catalog_draft.value = catalog_url;
  if (catalog_url !== current.catalog_url) {
    await settings_store.update_vocabulary_remote({ catalog_url });
  }
}

async function save_token(): Promise<void> {
  const value = token_draft.value.trim();
  if (value === "") {
    return;
  }
  token_pending.value = "save";
  token_error.value = null;
  try {
    await props.controller.set_vocabulary_token(value);
    token_draft.value = "";
    toast_store.success(t("settings.data.vocabulary_token_saved"));
  } catch (error) {
    token_error.value = t("settings.data.vocabulary_token_failed", {
      reason: error_label(t, error),
    });
  } finally {
    token_pending.value = null;
  }
}

async function clear_token(): Promise<void> {
  token_pending.value = "clear";
  token_error.value = null;
  try {
    await props.controller.clear_vocabulary_token();
    toast_store.success(t("settings.data.vocabulary_token_cleared"));
  } catch (error) {
    token_error.value = t("settings.data.vocabulary_token_failed", {
      reason: error_label(t, error),
    });
  } finally {
    token_pending.value = null;
  }
}

const installed_label = computed(() => {
  const installed = vocabulary_store.installed;
  if (installed === null) {
    return t("settings.vocabulary_sources.installed_none");
  }
  return t("settings.vocabulary_sources.installed_badge", {
    count: installed.record_count.toLocaleString(),
  });
});

/* Glossary Full CRUD: search, add, inline edit, delete with Undo */
const glossary_entries = computed<readonly GlossaryEntry[]>(
  () => translation.value?.glossary ?? [],
);
const glossary_query = ref("");
const add_source = ref("");
const add_target = ref("");
/** The entry as it was when editing started; its position changes as others are added or removed. */
const editing = ref<GlossaryEntry | null>(null);
const edit_source = ref("");
const edit_target = ref("");

const filtered_glossary = computed(() => {
  const q = glossary_query.value.trim().toLowerCase();
  return glossary_entries.value
    .map((entry, index) => ({ entry, index }))
    .filter(
      ({ entry }) =>
        q === "" ||
        entry.source.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q),
    );
});

function same_entry(left: GlossaryEntry, right: GlossaryEntry): boolean {
  return left.source === right.source && left.target === right.target;
}

function is_editing(entry: GlossaryEntry): boolean {
  return editing.value !== null && same_entry(editing.value, entry);
}

function entry_error(source: string, target: string): string | null {
  return source.trim().length > MAX_SOURCE_LENGTH || target.trim().length > MAX_TARGET_LENGTH
    ? t("settings.translation.glossary_too_long", {
        source: MAX_SOURCE_LENGTH,
        target: MAX_TARGET_LENGTH,
      })
    : null;
}

const add_error = computed(() => entry_error(add_source.value, add_target.value));
const edit_error = computed(() => entry_error(edit_source.value, edit_target.value));
const can_add = computed(
  () =>
    props.settings !== null &&
    add_source.value.trim() !== "" &&
    add_target.value.trim() !== "" &&
    add_error.value === null &&
    glossary_entries.value.length < MAX_GLOSSARY_ENTRIES,
);
const can_save_edit = computed(
  () =>
    edit_source.value.trim() !== "" && edit_target.value.trim() !== "" && edit_error.value === null,
);

async function add_glossary_entry(): Promise<void> {
  if (!can_add.value) {
    return;
  }
  const added = { source: add_source.value.trim(), target: add_target.value.trim() };
  const saved = await settings_store.update_translation({
    glossary: [added, ...glossary_entries.value],
  });
  if (saved !== null) {
    add_source.value = "";
    add_target.value = "";
  }
}

function start_edit_glossary(entry: GlossaryEntry): void {
  editing.value = entry;
  edit_source.value = entry.source;
  edit_target.value = entry.target;
}

function cancel_edit_glossary(): void {
  editing.value = null;
}

async function save_edit_glossary(): Promise<void> {
  const original = editing.value;
  if (original === null || !can_save_edit.value) {
    return;
  }
  const index = glossary_entries.value.findIndex((entry) => same_entry(entry, original));
  if (index === -1) {
    return;
  }
  const edited = { source: edit_source.value.trim(), target: edit_target.value.trim() };
  const saved = await settings_store.update_translation({
    glossary: glossary_entries.value.with(index, edited),
  });
  if (saved !== null) {
    editing.value = null;
  }
}

function remove_glossary_entry(index: number, removed: GlossaryEntry): void {
  if (is_editing(removed)) {
    editing.value = null;
  }
  void settings_store.update_translation({ glossary: glossary_entries.value.toSpliced(index, 1) });
  toast_store.push({
    title: t("settings.translation.glossary_deleted_toast", { term: removed.source }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: () => {
        restore_glossary_entry(index, removed);
      },
    },
  });
}

/** Puts the entry back into the stored glossary, which may have changed since, even after this view closed. */
function restore_glossary_entry(index: number, removed: GlossaryEntry): void {
  const stored = settings_store.settings?.translation.glossary ?? [];
  if (stored.length >= MAX_GLOSSARY_ENTRIES) {
    toast_store.error(t("settings.translation.glossary_full", { max: MAX_GLOSSARY_ENTRIES }));
    return;
  }
  void settings_store.update_translation({ glossary: stored.toSpliced(index, 0, removed) });
}
</script>

<template>
  <div class="iw-stack" data-testid="translation-settings">
    <!-- Row 1: Balanced 2-Column Aligned Cards (DeepL + Vocabulary Index / HF Token) -->
    <div class="iw-grid-2">
      <SectionCard
        :title="t('settings.nav.translation')"
        :subtitle="t('settings.translation.description')"
      >
        <div class="iw-field-row">
          <span class="iw-label">{{ t("settings.translation.endpoint_label") }}</span>
          <SegmentedControl
            :model-value="translation?.deepl_endpoint ?? 'free'"
            :options="endpoint_options"
            :label="t('settings.translation.endpoint_label')"
            :disabled="!settings"
            @update:model-value="set_endpoint"
          />
        </div>

        <FieldGroup
          :label="t('settings.translation.key_label')"
          :hint="t('settings.translation.key_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <div class="iw-row">
              <div class="min-w-[160px] flex-1">
                <AppInput
                  :id="fieldId"
                  v-model="key_draft"
                  type="password"
                  autocomplete="off"
                  :described-by="describedBy"
                  data-testid="deepl-key-input"
                />
              </div>
              <AppButton
                :label="t('settings.translation.key_save')"
                variant="primary"
                size="sm"
                :pending="key_pending === 'save'"
                :disabled="key_draft.trim() === '' || key_pending !== null"
                @click="void save_key()"
              />
              <AppButton
                :label="t('settings.translation.key_clear')"
                variant="ghost"
                size="sm"
                :pending="key_pending === 'clear'"
                :disabled="key_pending !== null"
                @click="void clear_key()"
              />
            </div>
          </template>
        </FieldGroup>

        <p v-if="key_error" class="iw-field-error m-0" role="alert">{{ key_error }}</p>
      </SectionCard>

      <SectionCard
        :title="t('settings.vocabulary_sources.index_title')"
        :subtitle="t('settings.vocabulary_sources.index_subtitle')"
      >
        <template #header-action>
          <span class="iw-badge iw-badge--success iw-badge--pill">
            <span class="iw-dot" />
            <span>{{ installed_label }}</span>
          </span>
        </template>

        <FieldGroup
          :label="t('settings.data.vocabulary_catalog_label')"
          :hint="t('settings.data.vocabulary_catalog_hint')"
          :error="catalog_invalid ? t('settings.data.vocabulary_catalog_invalid') : null"
        >
          <template #default="{ fieldId, describedBy }">
            <AppInput
              :id="fieldId"
              v-model="catalog_draft"
              type="url"
              autocomplete="off"
              :placeholder="t('settings.data.vocabulary_catalog_placeholder')"
              :described-by="describedBy"
              :disabled="remote === null"
              data-testid="vocabulary-catalog-input"
              @blur="void save_catalog()"
            />
          </template>
        </FieldGroup>

        <FieldGroup
          :label="t('settings.data.vocabulary_token_label')"
          :hint="t('settings.data.vocabulary_token_hint')"
        >
          <template #default="{ fieldId, describedBy }">
            <div class="iw-row">
              <div class="min-w-[160px] flex-1">
                <AppInput
                  :id="fieldId"
                  v-model="token_draft"
                  type="password"
                  autocomplete="off"
                  :described-by="describedBy"
                  data-testid="vocabulary-token-input"
                />
              </div>
              <AppButton
                :label="t('settings.data.vocabulary_token_save')"
                variant="soft"
                size="sm"
                :pending="token_pending === 'save'"
                :disabled="token_draft.trim() === '' || token_pending !== null"
                @click="void save_token()"
              />
              <AppButton
                v-if="remote?.token_saved === true"
                :label="t('settings.data.vocabulary_token_clear')"
                variant="ghost"
                size="sm"
                :pending="token_pending === 'clear'"
                :disabled="token_pending !== null"
                @click="void clear_token()"
              />
            </div>
          </template>
        </FieldGroup>

        <p v-if="token_error" class="iw-field-error m-0" role="alert">{{ token_error }}</p>
        <span v-else class="iw-hint">
          {{
            remote?.token_saved === true
              ? t("settings.data.vocabulary_token_present")
              : t("settings.data.vocabulary_token_absent")
          }}
        </span>
      </SectionCard>
    </div>

    <!-- Row 2: Glossary Full CRUD -->
    <SectionCard
      :title="t('settings.translation.glossary_title')"
      :subtitle="t('settings.translation.glossary_description')"
      data-testid="glossary-card"
    >
      <template #header-action>
        <span class="iw-badge iw-badge--pill iw-num">
          {{ t("settings.translation.glossary_count", { count: glossary_entries.length }) }}
        </span>
      </template>

      <div class="iw-grid-2">
        <AppInput
          v-model="glossary_query"
          type="search"
          :leading-icon="Search"
          :placeholder="t('settings.translation.glossary_search_placeholder')"
          :aria-label="t('settings.translation.glossary_search_placeholder')"
          data-testid="glossary-search-input"
        />

        <form class="iw-row" @submit.prevent="void add_glossary_entry()">
          <div class="min-w-[110px] flex-1">
            <AppInput
              v-model="add_source"
              :placeholder="t('settings.translation.glossary_source')"
              :aria-label="t('settings.translation.glossary_source')"
              data-testid="glossary-add-source"
            />
          </div>
          <div class="min-w-[130px] flex-1">
            <AppInput
              v-model="add_target"
              :placeholder="t('settings.translation.glossary_target')"
              :aria-label="t('settings.translation.glossary_target')"
              data-testid="glossary-add-target"
            />
          </div>
          <AppButton
            :label="t('settings.translation.glossary_add')"
            :icon="Plus"
            variant="primary"
            size="sm"
            type="submit"
            :disabled="!can_add"
            data-testid="glossary-add-submit"
          />
        </form>
      </div>

      <p v-if="add_error" class="iw-field-error m-0" role="alert">{{ add_error }}</p>
      <p v-else-if="glossary_entries.length >= MAX_GLOSSARY_ENTRIES" class="iw-hint m-0">
        {{ t("settings.translation.glossary_full", { max: MAX_GLOSSARY_ENTRIES }) }}
      </p>

      <div class="iw-table-wrap">
        <table class="iw-table" :aria-label="t('settings.translation.glossary_title')">
          <thead>
            <tr>
              <th class="w-[30%]">{{ t("settings.translation.glossary_source") }}</th>
              <th>{{ t("settings.translation.glossary_target") }}</th>
              <th class="w-[148px] text-right">{{ t("common.actions.edit") }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filtered_glossary.length === 0">
              <td colspan="3" class="py-6 text-center text-[var(--iw-text-muted)]">
                {{
                  glossary_query.trim() === ""
                    ? t("settings.translation.glossary_empty")
                    : t("settings.translation.glossary_no_match")
                }}
              </td>
            </tr>
            <tr
              v-for="{ entry, index } in filtered_glossary"
              :key="`${index}-${entry.source}`"
              data-testid="glossary-row"
            >
              <template v-if="is_editing(entry)">
                <td>
                  <AppInput
                    v-model="edit_source"
                    size="sm"
                    :aria-label="t('settings.translation.glossary_source')"
                    data-testid="glossary-edit-source"
                  />
                </td>
                <td>
                  <AppInput
                    v-model="edit_target"
                    size="sm"
                    :aria-label="t('settings.translation.glossary_target')"
                    data-testid="glossary-edit-target"
                  />
                  <p v-if="edit_error" class="iw-field-error m-0" role="alert">{{ edit_error }}</p>
                </td>
                <td class="whitespace-nowrap text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <AppButton
                      :label="t('common.actions.save')"
                      :icon="Check"
                      variant="primary"
                      size="xs"
                      :disabled="!can_save_edit"
                      data-testid="glossary-edit-save"
                      @click="void save_edit_glossary()"
                    />
                    <AppButton
                      :label="t('common.actions.cancel')"
                      :icon="X"
                      variant="ghost"
                      size="xs"
                      @click="cancel_edit_glossary"
                    />
                  </div>
                </td>
              </template>
              <template v-else>
                <td class="font-medium text-[var(--iw-text)]">{{ entry.source }}</td>
                <td class="iw-mono text-[12.5px]">{{ entry.target }}</td>
                <td class="whitespace-nowrap text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <AppButton
                      :label="t('common.actions.edit')"
                      :icon="Pencil"
                      variant="ghost"
                      size="xs"
                      @click="start_edit_glossary(entry)"
                    />
                    <AppButton
                      :label="t('settings.translation.glossary_remove')"
                      :icon="Trash2"
                      variant="destructive"
                      size="xs"
                      @click="remove_glossary_entry(index, entry)"
                    />
                  </div>
                </td>
              </template>
            </tr>
          </tbody>
        </table>
      </div>
    </SectionCard>
  </div>
</template>
