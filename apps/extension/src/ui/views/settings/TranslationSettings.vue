<script setup lang="ts">
import type {
  GlossaryEntry,
  TavernCanvasSettings,
  TranslationSettings,
  VocabularyRemoteSettings,
} from "@tavern-canvas/contracts";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";

import { catalog_url_from_input } from "../../../modules/vocabulary/catalog_url.js";
import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type { StudioController } from "../../controllers/studio_controller.js";
import { useToastStore, useVocabularyStore } from "../../stores/index.js";

const props = defineProps<{
  readonly settings: TavernCanvasSettings | null;
  readonly controller: StudioController;
}>();

const { t } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;
const vocabulary_store = active_pinia !== undefined ? useVocabularyStore(active_pinia) : null;

const MAX_GLOSSARY_ENTRIES = 200;

const translation = computed(() => props.settings?.translation ?? null);
const remote = computed<VocabularyRemoteSettings | null>(
  () => props.settings?.vocabulary_remote ?? null,
);

function update_translation(partial: Partial<TranslationSettings>): Promise<void> {
  const current = translation.value;
  return current === null
    ? Promise.resolve()
    : props.controller.update_settings({ translation: { ...current, ...partial } });
}

const endpoint_options = computed(() => [
  { value: "free", label: t("settings.translation.endpoint_free") },
  { value: "pro", label: t("settings.translation.endpoint_pro") },
]);

function set_endpoint(value: string): void {
  if (value === "free" || value === "pro") {
    void update_translation({ deepl_endpoint: value });
  }
}

/* DeepL key (unified credential store, never written to settings) */
const key_draft = ref("");
const key_status = ref<"idle" | "saving" | "saved" | "cleared" | "failed">("idle");

async function save_key(): Promise<void> {
  const value = key_draft.value.trim();
  if (value === "") {
    return;
  }
  key_status.value = "saving";
  try {
    await props.controller.set_deepl_key(value);
    key_draft.value = "";
    key_status.value = "saved";
    toast_store?.success(t("settings.translation.key_saved"));
  } catch {
    key_status.value = "failed";
    toast_store?.error(t("settings.translation.key_failed"));
  }
}

async function clear_key(): Promise<void> {
  key_status.value = "saving";
  try {
    await props.controller.clear_deepl_key();
    key_status.value = "cleared";
    toast_store?.info(t("settings.translation.key_cleared"));
  } catch {
    key_status.value = "failed";
    toast_store?.error(t("settings.translation.key_failed"));
  }
}

const key_status_text = computed(() => {
  switch (key_status.value) {
    case "saved":
      return t("settings.translation.key_saved");
    case "cleared":
      return t("settings.translation.key_cleared");
    case "failed":
      return t("settings.translation.key_failed");
    default:
      return "";
  }
});

/* Vocabulary index status, catalog URL & Hugging Face token */
const catalog_draft = ref(remote.value?.catalog_url ?? "");
const catalog_invalid = ref(false);
const token_draft = ref("");
const token_status = ref<"idle" | "saving" | "failed">("idle");

onMounted(() => {
  if (vocabulary_store !== null && vocabulary_store.installed === null) {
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
    await props.controller.update_settings({ vocabulary_remote: { ...current, catalog_url } });
  }
}

async function save_token(): Promise<void> {
  const value = token_draft.value.trim();
  if (value === "") {
    return;
  }
  token_status.value = "saving";
  try {
    await props.controller.set_vocabulary_token(value);
    token_draft.value = "";
    token_status.value = "idle";
    toast_store?.success(t("settings.data.vocabulary_token_present"));
  } catch {
    token_status.value = "failed";
    toast_store?.error(t("settings.data.vocabulary_token_failed"));
  }
}

async function clear_token(): Promise<void> {
  token_status.value = "saving";
  try {
    await props.controller.clear_vocabulary_token();
    token_status.value = "idle";
    toast_store?.info(t("settings.data.vocabulary_token_absent"));
  } catch {
    token_status.value = "failed";
    toast_store?.error(t("settings.data.vocabulary_token_failed"));
  }
}

const token_status_text = computed(() => {
  if (token_status.value === "failed") {
    return t("settings.data.vocabulary_token_failed");
  }
  return remote.value?.token_saved === true
    ? t("settings.data.vocabulary_token_present")
    : t("settings.data.vocabulary_token_absent");
});

const installed_label = computed(() => {
  const installed = vocabulary_store?.installed ?? null;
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
const editing_index = ref<number | null>(null);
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

function add_glossary_entry(): void {
  const source = add_source.value.trim();
  const target = add_target.value.trim();
  if (source === "" || target === "" || glossary_entries.value.length >= MAX_GLOSSARY_ENTRIES) {
    return;
  }
  const next: GlossaryEntry[] = [{ source, target }, ...glossary_entries.value];
  add_source.value = "";
  add_target.value = "";
  void update_translation({ glossary: next });
}

function start_edit_glossary(index: number, entry: GlossaryEntry): void {
  editing_index.value = index;
  edit_source.value = entry.source;
  edit_target.value = entry.target;
}

function cancel_edit_glossary(): void {
  editing_index.value = null;
}

function save_edit_glossary(index: number): void {
  const source = edit_source.value.trim();
  const target = edit_target.value.trim();
  if (source === "" || target === "") {
    return;
  }
  const next = glossary_entries.value.map((entry, i) => (i === index ? { source, target } : entry));
  editing_index.value = null;
  void update_translation({ glossary: next });
}

function remove_glossary_entry(index: number): void {
  const removed = glossary_entries.value[index];
  if (removed === undefined) {
    return;
  }
  const previous = glossary_entries.value.map((entry) => ({ ...entry }));
  const next = glossary_entries.value.filter((_, i) => i !== index);
  if (editing_index.value === index) {
    editing_index.value = null;
  }
  void update_translation({ glossary: next });
  toast_store?.push({
    title: t("settings.translation.glossary_deleted_toast", { term: removed.source }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: () => {
        void update_translation({ glossary: previous });
      },
    },
  });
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
                :pending="key_status === 'saving'"
                :disabled="key_draft.trim() === ''"
                @click="void save_key()"
              />
              <AppButton
                :label="t('settings.translation.key_clear')"
                variant="ghost"
                size="sm"
                @click="void clear_key()"
              />
            </div>
          </template>
        </FieldGroup>

        <span v-if="key_status_text" class="iw-hint" role="status">{{ key_status_text }}</span>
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
                :pending="token_status === 'saving'"
                :disabled="token_draft.trim() === ''"
                @click="void save_token()"
              />
              <AppButton
                v-if="remote?.token_saved === true"
                :label="t('settings.data.vocabulary_token_clear')"
                variant="ghost"
                size="sm"
                @click="void clear_token()"
              />
            </div>
          </template>
        </FieldGroup>

        <span class="iw-hint" role="status">{{ token_status_text }}</span>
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

        <form class="iw-row" @submit.prevent="add_glossary_entry">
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
            :disabled="
              !settings ||
              add_source.trim() === '' ||
              add_target.trim() === '' ||
              glossary_entries.length >= MAX_GLOSSARY_ENTRIES
            "
            data-testid="glossary-add-submit"
          />
        </form>
      </div>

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
              <template v-if="editing_index === index">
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
                </td>
                <td class="whitespace-nowrap text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <AppButton
                      :label="t('common.actions.save')"
                      :icon="Check"
                      variant="primary"
                      size="xs"
                      @click="save_edit_glossary(index)"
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
                      @click="start_edit_glossary(index, entry)"
                    />
                    <AppButton
                      :label="t('settings.translation.glossary_remove')"
                      :icon="Trash2"
                      variant="destructive"
                      size="xs"
                      @click="remove_glossary_entry(index)"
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
