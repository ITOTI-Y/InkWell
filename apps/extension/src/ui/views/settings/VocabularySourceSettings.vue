<script setup lang="ts">
import type {
  TavernCanvasSettings,
  VocabularyRemoteSettings,
  VocabularySourceConfig,
} from "@tavern-canvas/contracts";
import { COMMUNITY_VOCABULARY_SOURCES, preview_community_csv } from "@tavern-canvas/vocabulary";
import { Plus, RefreshCw, Trash2, Upload } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect from "../../components/AppSelect.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type {
  CommunityVocabularySourceInput,
  VocabularyColumnMapping,
  VocabularyImportProgressView,
} from "../../contracts/ui_capabilities.js";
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

const remote = computed<VocabularyRemoteSettings | null>(
  () => props.settings?.vocabulary_remote ?? null,
);

const saved_sources = computed(() => remote.value?.sources ?? []);
const frequent_only = ref(true);

const PRESET_IDS = new Set(COMMUNITY_VOCABULARY_SOURCES.map((preset) => preset.id));

interface DisplaySource {
  readonly id: string;
  readonly name: string;
  readonly repo: string;
  readonly url: string;
  readonly format: "csv" | "jsonl" | "auto";
  readonly badge: string;
  readonly description: string;
  readonly enabled: boolean;
  readonly is_custom: boolean;
  readonly additional_urls?: readonly string[];
  readonly mapping?: VocabularyColumnMapping;
}

function normalize_column_map(
  map: VocabularySourceConfig["column_map"],
): VocabularyColumnMapping | undefined {
  if (map === undefined) {
    return undefined;
  }
  const normalized: {
    tag_col?: string;
    zh_col?: string;
    category_col?: string;
    count_col?: string;
    aliases_col?: string;
  } = {};
  if (map.tag_col !== undefined) normalized.tag_col = map.tag_col;
  if (map.zh_col !== undefined) normalized.zh_col = map.zh_col;
  if (map.category_col !== undefined) normalized.category_col = map.category_col;
  if (map.count_col !== undefined) normalized.count_col = map.count_col;
  if (map.aliases_col !== undefined) normalized.aliases_col = map.aliases_col;
  return normalized;
}

const display_sources = computed<readonly DisplaySource[]>(() => {
  const descriptions: Record<string, string> = {
    "deepghs-site-tags": t("settings.vocabulary_sources.deepghs_site_tags"),
    "amenorira-danbooru-zh": t("settings.vocabulary_sources.amenorira_danbooru_zh"),
    "storyaura-character-tags": t("settings.vocabulary_sources.storyaura_character_tags"),
    "newtextdoc1111-danbooru-tag-csv": t(
      "settings.vocabulary_sources.newtextdoc1111_danbooru_tag_csv",
    ),
  };
  const by_id = new Map(saved_sources.value.map((source) => [source.id, source]));
  const presets: DisplaySource[] = COMMUNITY_VOCABULARY_SOURCES.map((preset) => {
    const stored = by_id.get(preset.id);
    const mapping = normalize_column_map(stored?.column_map) ?? preset.column_mapping;
    return {
      id: preset.id,
      name: preset.name,
      repo: preset.repo,
      url: stored?.url ?? preset.url,
      format: "csv",
      badge: preset.language === "zh-CN" ? "ZH / CSV" : "EN / CSV",
      description: descriptions[preset.id] ?? preset.description,
      ...(preset.additional_urls && (!stored || stored.url === preset.url)
        ? { additional_urls: preset.additional_urls }
        : {}),
      enabled: stored?.enabled ?? false,
      is_custom: false,
      ...(mapping ? { mapping } : {}),
    };
  });
  const customs: DisplaySource[] = saved_sources.value
    .filter((source) => !PRESET_IDS.has(source.id))
    .map((source) => {
      const mapping = normalize_column_map(source.column_map);
      return {
        id: source.id,
        name: source.name,
        repo: source.name,
        url: source.url,
        format: source.kind === "custom_jsonl" ? "jsonl" : "csv",
        badge: source.kind === "custom_jsonl" ? "JSONL" : "CSV",
        description: source.url,
        enabled: source.enabled,
        is_custom: true,
        ...(mapping === undefined ? {} : { mapping }),
      };
    });
  return [...presets, ...customs];
});

function persist_sources(next_sources: readonly VocabularySourceConfig[]): void {
  const current = remote.value;
  if (current === null) {
    return;
  }
  void props.controller.update_settings({
    vocabulary_remote: { ...current, sources: [...next_sources] },
  });
}

function preset_kind(id: string): VocabularySourceConfig["kind"] {
  switch (id) {
    case "deepghs-site-tags":
      return "deepghs_site_tags";
    case "amenorira-danbooru-zh":
      return "amenorira_danbooru_zh";
    case "newtextdoc1111-danbooru-tag-csv":
      return "newtextdoc1111_danbooru_csv";
    default:
      return "custom_csv";
  }
}

function toggle_source(source: DisplaySource, enabled: boolean): void {
  const existing = saved_sources.value.find((item) => item.id === source.id);
  if (existing !== undefined) {
    persist_sources(
      saved_sources.value.map((item) => (item.id === source.id ? { ...item, enabled } : item)),
    );
    return;
  }
  persist_sources([
    ...saved_sources.value,
    {
      id: source.id,
      name: source.name,
      kind: preset_kind(source.id),
      url: source.url,
      enabled,
    },
  ]);
}

function remove_custom_source(source: DisplaySource): void {
  const previous = saved_sources.value.map((item) => ({ ...item }));
  persist_sources(saved_sources.value.filter((item) => item.id !== source.id));
  toast_store?.push({
    title: t("settings.vocabulary_sources.source_removed_toast", { name: source.name }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: () => {
        persist_sources(previous);
      },
    },
  });
}

/* Add Custom HTTPS Source */
const custom_url = ref("");
const custom_url_invalid = ref(false);

function add_custom_source(): void {
  const raw = custom_url.value.trim();
  if (!URL.canParse(raw) || new URL(raw).protocol !== "https:") {
    custom_url_invalid.value = true;
    return;
  }
  custom_url_invalid.value = false;
  const parsed = new URL(raw);
  const tail = parsed.pathname.split("/").filter(Boolean).slice(-2).join("/") || parsed.hostname;
  const is_jsonl = /\.(jsonl|ndjson)$/iu.test(parsed.pathname);
  const created: VocabularySourceConfig = {
    id: `custom-${crypto.randomUUID().slice(0, 8)}`,
    name: tail.slice(0, 128),
    kind: is_jsonl ? "custom_jsonl" : "custom_csv",
    url: raw,
    enabled: true,
  };
  persist_sources([...saved_sources.value, created]);
  custom_url.value = "";
}

/* Progress state shared across community sync & local imports */
const import_pending = ref(false);
const import_success = ref(false);
const import_error = ref<string | null>(null);
const import_progress = ref<VocabularyImportProgressView | null>(null);
const active_sync_id = ref<string | null>(null);

const progress_percent = computed<number>(() => {
  const progress = import_progress.value;
  if (progress === null) {
    return 0;
  }
  switch (progress.phase) {
    case "reading":
      return progress.total_bytes > 0
        ? Math.min(25, Math.round((progress.received_bytes / progress.total_bytes) * 25))
        : 10;
    case "batch":
      return progress.batch_count > 0
        ? 25 + Math.round(((progress.batch_index + 1) / progress.batch_count) * 40)
        : 45;
    case "indexing":
      return 70;
    case "staging_shard":
      return progress.shard_count > 0
        ? 75 + Math.round(((progress.shard_index + 1) / progress.shard_count) * 20)
        : 85;
    case "activating":
      return 96;
    case "complete":
      return 100;
    case "cancelled":
      return 0;
  }
});

const progress_label = computed(() => {
  const progress = import_progress.value;
  if (progress === null) {
    return null;
  }
  switch (progress.phase) {
    case "reading":
      return t("settings.data.vocabulary_import.progress_reading", {
        received: progress.received_bytes,
        total: progress.total_bytes,
      });
    case "batch":
      return t("settings.data.vocabulary_import.progress_batch", {
        current: progress.batch_index + 1,
        total: progress.batch_count,
      });
    case "indexing":
      return t("settings.data.vocabulary_import.progress_indexing");
    case "staging_shard":
      return t("settings.data.vocabulary_import.progress_staging", {
        current: progress.shard_index + 1,
        total: progress.shard_count,
      });
    case "activating":
      return t("settings.data.vocabulary_import.progress_activating");
    case "complete":
      return t("settings.data.vocabulary_import.progress_complete", {
        count: progress.record_count,
      });
    case "cancelled":
      return t("settings.data.vocabulary_import.progress_cancelled");
  }
});

function error_code_of(error: unknown): string {
  return error !== null &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
    ? error.code
    : "vocabulary_import_failed";
}

function import_failure(error: unknown): string {
  const code = error_code_of(error);
  if (code === "vocabulary_import_cancelled")
    return t("settings.data.vocabulary_import.progress_cancelled");
  const message = t("settings.data.vocabulary_import_error", { code });
  if (
    error instanceof Error &&
    (code === "vocabulary_import_size_limit" ||
      code === "vocabulary_import_invalid_file" ||
      code === "vocabulary_import_invalid_format" ||
      /: HTTP \d{3}$/u.test(error.message))
  )
    return message + " " + error.message;
  return message;
}

async function sync_sources(sources: readonly DisplaySource[]): Promise<void> {
  const first = sources[0];
  if (!first || import_pending.value || !vocabulary_store) return;
  if (!first.enabled) toggle_source(first, true);
  import_pending.value = true;
  active_sync_id.value = first.id;
  import_success.value = false;
  import_error.value = null;
  import_progress.value = null;
  const inputs: CommunityVocabularySourceInput[] = sources.flatMap((source) =>
    [source.url, ...(source.additional_urls ?? [])].map((url) => ({
      id: source.id,
      url,
      format: source.format,
      ...(source.id === "deepghs-site-tags" && frequent_only.value ? { minimum_posts: 10 } : {}),
      ...(source.mapping ? { mapping: source.mapping } : {}),
    })),
  );
  try {
    await vocabulary_store.sync_community_source(inputs, (progress) => {
      import_progress.value = progress;
    });
    import_success.value = true;
    toast_store?.success(
      t("settings.vocabulary_sources.sync_success", {
        name: sources.map((s) => s.repo).join(", "),
      }),
    );
  } catch (error) {
    import_progress.value = null;
    import_error.value = import_failure(error);
    toast_store?.error(import_error.value);
  } finally {
    import_pending.value = false;
    active_sync_id.value = null;
  }
}

function cancel_import(): void {
  if (vocabulary_store?.importing) vocabulary_store.cancel_install();
  else props.controller.cancel_vocabulary_import();
}

/* Local CSV / JSONL / Package Import + Column-Mapping Preview */
const NONE_COL = "__none__";
const file_input = ref<HTMLInputElement | null>(null);
const drag_over = ref(false);
const pending_csv_file = ref<File | null>(null);
const preview_headers = ref<readonly string[]>([]);
const preview_rows = ref<readonly (readonly string[])[]>([]);
const map_tag = ref("0");
const map_zh = ref(NONE_COL);
const map_cat = ref(NONE_COL);
const map_count = ref(NONE_COL);
const map_aliases = ref(NONE_COL);

const column_options = computed(() => [
  { value: NONE_COL, label: t("settings.vocabulary_sources.mapping_none") },
  ...preview_headers.value.map((header, index) => ({ value: String(index), label: header })),
]);

const has_header = ref(false);
const sample = ref("");
function update_preview(header?: boolean): void {
  const preview = preview_community_csv(sample.value, {
    max_rows: 4,
    ...(header === undefined ? {} : { column_mapping: { has_header: header } }),
  });
  has_header.value = preview.has_header;
  preview_headers.value = preview.columns;
  preview_rows.value = preview.sample_rows;
  const column = (value: string | number | null): string => {
    if (value === null) return NONE_COL;
    return String(typeof value === "number" ? value : preview.columns.indexOf(value));
  };
  const mapping = preview.resolved_mapping;
  map_tag.value = column(mapping.tag_col);
  map_zh.value = column(mapping.zh_col);
  map_cat.value = column(mapping.category_col);
  map_count.value = column(mapping.count_col);
  map_aliases.value = column(mapping.aliases_col);
}

async function open_mapping_preview(file: File): Promise<void> {
  sample.value = await file.slice(0, 8192).text();
  update_preview();
  pending_csv_file.value = file;
}

function close_mapping_preview(): void {
  pending_csv_file.value = null;
  preview_headers.value = [];
  preview_rows.value = [];
}

function cell_for(row: readonly string[], col: string): string {
  if (col === NONE_COL) {
    return "";
  }
  return row[Number(col)] ?? "";
}

async function commit_mapped_import(): Promise<void> {
  const file = pending_csv_file.value;
  if (file === null || import_pending.value) {
    return;
  }
  const mapping: VocabularyColumnMapping = {
    ...(map_tag.value === NONE_COL ? {} : { tag_col: Number(map_tag.value) }),
    zh_col: map_zh.value === NONE_COL ? -1 : Number(map_zh.value),
    category_col: map_cat.value === NONE_COL ? -1 : Number(map_cat.value),
    count_col: map_count.value === NONE_COL ? -1 : Number(map_count.value),
    aliases_col: map_aliases.value === NONE_COL ? -1 : Number(map_aliases.value),
    has_header: has_header.value,
  };
  close_mapping_preview();
  import_pending.value = true;
  import_success.value = false;
  import_error.value = null;
  import_progress.value = null;
  try {
    if (vocabulary_store !== null) {
      await vocabulary_store.import_csv_or_jsonl(file, mapping, (progress) => {
        import_progress.value = progress;
      });
    } else {
      await props.controller.import_vocabulary_package(file, (progress) => {
        import_progress.value = progress;
      });
    }
    import_success.value = true;
    toast_store?.success(t("settings.data.vocabulary_import.success"));
  } catch (error) {
    import_progress.value = null;
    import_error.value = import_failure(error);
    toast_store?.error(import_error.value);
  } finally {
    import_pending.value = false;
  }
}

async function import_native_package(file: File): Promise<void> {
  if (import_pending.value) {
    return;
  }
  import_pending.value = true;
  import_success.value = false;
  import_error.value = null;
  import_progress.value = null;
  try {
    await props.controller.import_vocabulary_package(file, (progress) => {
      import_progress.value = progress;
    });
    import_success.value = true;
    toast_store?.success(t("settings.data.vocabulary_import.success"));
  } catch (error) {
    import_progress.value = null;
    import_error.value = import_failure(error);
    toast_store?.error(import_error.value);
  } finally {
    import_pending.value = false;
  }
}

async function process_selected_file(file: File): Promise<void> {
  if (/\.csv$/iu.test(file.name)) {
    await open_mapping_preview(file);
    return;
  }
  await import_native_package(file);
}

function trigger_file_picker(): void {
  file_input.value?.click();
}

function handle_file_change(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (file) {
    void process_selected_file(file);
  }
}

function handle_drop(event: DragEvent): void {
  drag_over.value = false;
  const file = event.dataTransfer?.files[0];
  if (file) {
    void process_selected_file(file);
  }
}
</script>

<template>
  <SectionCard
    :title="t('settings.vocabulary_sources.sources_title')"
    :subtitle="t('settings.vocabulary_sources.sources_subtitle')"
    data-testid="vocabulary-source-settings"
  >
    <template #header-action>
      <AppButton
        :label="t('settings.vocabulary_sources.sync_enabled_action')"
        :icon="RefreshCw"
        variant="primary"
        size="sm"
        :pending="import_pending && active_sync_id !== null"
        :disabled="!display_sources.some((s) => s.enabled) || vocabulary_store === null"
        @click="void sync_sources(display_sources.filter((s) => s.enabled))"
      />
    </template>

    <div
      v-if="import_pending || progress_label"
      class="flex flex-col gap-2.5 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5"
      data-testid="vocabulary-import-progress"
    >
      <div class="iw-row iw-row--between">
        <span class="iw-label text-[13px]">
          {{ progress_label ?? t("settings.data.vocabulary_import.progress_indexing") }}
        </span>
        <div class="iw-row">
          <span class="iw-mono text-[12.5px] font-semibold text-[var(--iw-accent-text)]">
            {{ progress_percent }}%
          </span>
          <AppButton
            v-if="
              import_pending &&
              import_progress?.phase !== 'activating' &&
              import_progress?.phase !== 'complete'
            "
            :label="t('settings.data.vocabulary_import.cancel_action')"
            variant="destructive"
            size="xs"
            @click="cancel_import"
          />
        </div>
      </div>
      <div class="iw-meter">
        <div class="iw-meter-track">
          <div class="iw-meter-fill" :style="{ width: `${progress_percent}%` }" />
        </div>
      </div>
    </div>

    <p
      v-if="import_success"
      class="m-0 text-[13px] text-[var(--iw-success)]"
      data-testid="vocabulary-import-success"
    >
      {{ t("settings.data.vocabulary_import.success") }}
    </p>
    <p
      v-if="import_error"
      class="iw-field-error m-0"
      role="alert"
      data-testid="vocabulary-import-error"
    >
      {{ import_error }}
    </p>

    <!-- Curated Community Danbooru Sources + Custom Sources Grid -->
    <div class="iw-grid-2">
      <div
        v-for="source in display_sources"
        :key="source.id"
        class="flex flex-col justify-between gap-2.5 rounded-xl border p-4 transition-colors"
        :class="
          source.enabled
            ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
            : 'border-[var(--iw-hairline)] bg-[var(--iw-sunken)]'
        "
        data-testid="community-vocab-source"
      >
        <div class="iw-stack iw-stack--xs">
          <div class="flex items-center justify-between gap-2">
            <AppCheckbox
              :model-value="source.enabled"
              :label="source.repo"
              :disabled="!settings"
              @update:model-value="(value) => toggle_source(source, value)"
            />
            <span class="iw-badge iw-badge--pill shrink-0">{{ source.badge }}</span>
          </div>
          <p class="iw-hint m-0 wrap-anywhere">{{ source.description }}</p>
          <AppCheckbox
            v-if="source.id === 'deepghs-site-tags'"
            v-model="frequent_only"
            :disabled="import_pending"
            :label="t('settings.vocabulary_sources.frequent')"
          />
        </div>

        <div class="iw-row iw-row--between pt-1">
          <AppButton
            v-if="source.is_custom"
            :label="t('common.actions.delete')"
            :icon="Trash2"
            variant="ghost"
            size="xs"
            @click="remove_custom_source(source)"
          />
          <span v-else />
          <AppButton
            :label="t('settings.vocabulary_sources.sync_now_action')"
            :icon="RefreshCw"
            variant="soft"
            size="xs"
            :pending="active_sync_id === source.id"
            :disabled="import_pending || vocabulary_store === null"
            @click="void sync_sources([source])"
          />
        </div>
      </div>
    </div>

    <!-- Custom HTTPS URL + Local CSV / JSONL / Package Dropzone -->
    <div class="iw-grid-2">
      <div
        class="flex flex-col gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
      >
        <span class="iw-label font-semibold">{{
          t("settings.vocabulary_sources.custom_url_title")
        }}</span>
        <FieldGroup
          :label="t('settings.vocabulary_sources.custom_url_title')"
          :hint="t('settings.vocabulary_sources.custom_url_hint')"
          :error="custom_url_invalid ? t('settings.vocabulary_sources.custom_url_invalid') : null"
        >
          <template #default="{ fieldId, describedBy }">
            <div class="iw-row">
              <div class="min-w-[160px] flex-1">
                <AppInput
                  :id="fieldId"
                  v-model="custom_url"
                  type="url"
                  :placeholder="t('settings.vocabulary_sources.custom_url_placeholder')"
                  :described-by="describedBy"
                  :disabled="!settings"
                  data-testid="custom-vocab-source-url"
                />
              </div>
              <AppButton
                :label="t('settings.vocabulary_sources.custom_url_add')"
                :icon="Plus"
                variant="soft"
                size="sm"
                :disabled="!settings || custom_url.trim() === ''"
                data-testid="custom-vocab-source-add"
                @click="add_custom_source"
              />
            </div>
          </template>
        </FieldGroup>
      </div>

      <div
        class="flex flex-col gap-3 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-4"
      >
        <div class="iw-row iw-row--between">
          <span class="iw-label font-semibold">{{
            t("settings.vocabulary_sources.local_import_title")
          }}</span>
          <AppButton
            :label="t('settings.data.vocabulary_import.action')"
            :icon="Upload"
            variant="soft"
            size="xs"
            :pending="import_pending && active_sync_id === null"
            @click="trigger_file_picker"
          />
        </div>

        <div
          role="button"
          tabindex="0"
          class="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-5 text-center transition-colors"
          :class="
            drag_over
              ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
              : 'border-[var(--iw-border-hover)] bg-[var(--iw-surface)] hover:border-[var(--iw-accent)]'
          "
          @click="trigger_file_picker"
          @keydown.enter.prevent="trigger_file_picker"
          @dragover.prevent="drag_over = true"
          @dragleave="drag_over = false"
          @drop.prevent="handle_drop"
        >
          <AppIcon :icon="Upload" :size="20" class="text-[var(--iw-accent-text)]" />
          <span class="text-[13px] font-medium text-[var(--iw-text)]">
            {{ t("settings.vocabulary_sources.dropzone_prompt") }}
          </span>
          <span class="iw-hint">{{ t("settings.vocabulary_sources.dropzone_hint") }}</span>
        </div>

        <input
          ref="file_input"
          type="file"
          accept=".csv,.json,.jsonl,.ndjson,text/csv,application/json,application/x-ndjson"
          class="iw-sr-only"
          :aria-label="t('settings.data.vocabulary_import.action')"
          data-testid="vocabulary-import-input"
          @change="handle_file_change"
        />
      </div>
    </div>

    <!-- Interactive Column-Mapping Preview (CSV / JSONL) -->
    <div
      v-if="pending_csv_file !== null"
      class="flex flex-col gap-3.5 rounded-xl border border-[var(--iw-accent)] bg-[var(--iw-sunken)] p-4"
      data-testid="csv-mapping-preview"
    >
      <div class="iw-row iw-row--between">
        <span class="iw-label font-semibold">
          {{ t("settings.vocabulary_sources.mapping_title", { name: pending_csv_file.name }) }}
        </span>
        <div class="iw-row">
          <AppButton
            :label="t('common.actions.cancel')"
            variant="ghost"
            size="sm"
            @click="close_mapping_preview"
          />
          <AppButton
            :label="t('settings.vocabulary_sources.mapping_confirm')"
            variant="primary"
            size="sm"
            :disabled="map_tag === NONE_COL"
            data-testid="csv-mapping-confirm"
            @click="void commit_mapped_import()"
          />
        </div>
      </div>

      <AppCheckbox
        :model-value="has_header"
        :label="t('settings.vocabulary_sources.has_header')"
        @update:model-value="update_preview"
      />
      <div class="iw-grid-4">
        <FieldGroup :label="t('settings.vocabulary_sources.mapping_tag')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              v-model="map_tag"
              :options="column_options"
              :placeholder="t('settings.vocabulary_sources.mapping_tag')"
              size="sm"
            />
          </template>
        </FieldGroup>
        <FieldGroup :label="t('settings.vocabulary_sources.mapping_zh')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              v-model="map_zh"
              :options="column_options"
              :placeholder="t('settings.vocabulary_sources.mapping_none')"
              size="sm"
            />
          </template>
        </FieldGroup>
        <FieldGroup :label="t('settings.vocabulary_sources.mapping_category')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              v-model="map_cat"
              :options="column_options"
              :placeholder="t('settings.vocabulary_sources.mapping_none')"
              size="sm"
            />
          </template>
        </FieldGroup>
        <FieldGroup :label="t('settings.vocabulary_sources.mapping_count')">
          <template #default="{ fieldId }">
            <AppSelect
              :id="fieldId"
              v-model="map_count"
              :options="column_options"
              :placeholder="t('settings.vocabulary_sources.mapping_none')"
              size="sm"
            />
          </template>
        </FieldGroup>
      </div>

      <div class="iw-table-wrap">
        <table class="iw-table">
          <thead>
            <tr>
              <th>{{ t("settings.vocabulary_sources.mapping_tag") }}</th>
              <th>{{ t("settings.vocabulary_sources.mapping_zh") }}</th>
              <th>{{ t("settings.vocabulary_sources.mapping_category") }}</th>
              <th>{{ t("settings.vocabulary_sources.mapping_count") }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, r_idx) in preview_rows" :key="r_idx">
              <td class="iw-mono">{{ cell_for(row, map_tag) }}</td>
              <td>{{ cell_for(row, map_zh) }}</td>
              <td>
                <span v-if="cell_for(row, map_cat)" class="iw-badge">{{
                  cell_for(row, map_cat)
                }}</span>
              </td>
              <td class="iw-mono text-[var(--iw-text-muted)]">{{ cell_for(row, map_count) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </SectionCard>
</template>
