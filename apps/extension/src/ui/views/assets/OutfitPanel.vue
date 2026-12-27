<script setup lang="ts">
import { OUTFIT_SLOTS, type Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Globe, Plus, Shirt, Shuffle, Trash2 } from "lucide-vue-next";
import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";

import { split_tags } from "../../../modules/wardrobe/wardrobe_library.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect, { type AppSelectOption } from "../../components/AppSelect.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import SegmentedControl, {
  type SegmentedControlOption,
} from "../../components/SegmentedControl.vue";
import StateSurface from "../../components/StateSurface.vue";
import { drop_undefined } from "../../components/_prop_utils.js";
import { PromptCodeEditor } from "../../components/editors/index.js";
import {
  CrudRail,
  PageHeader,
  SectionCard,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import type { AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import type { AssetFieldSpec } from "./asset_field_schema.js";
import { bind_to_chats, use_chat_scope, type ChatScopeFilter } from "./chat_scope.js";
import OutfitPreview from "./OutfitPreview.vue";
import { report_failure, try_settings_store, try_toast_store } from "./store_helpers.js";
import SaveStateBadge from "./SaveStateBadge.vue";
import { use_asset_category_panel } from "./use_asset_category_panel.js";
import { outfit_slot_label } from "./wardrobe_labels.js";

const props = defineProps<{
  readonly records: readonly AssetRecordSummary[];
  readonly characterRecords: readonly AssetRecordSummary[];
  readonly loading: boolean;
  readonly controller: StudioController;
  readonly showAllChats: boolean;
  readonly hasOtherChatEntries?: boolean;
}>();

const emit = defineEmits<{
  "update:showAllChats": [value: boolean];
}>();

const { t } = useI18n();
const ALL_CHARS = "__all__";
const UNLINKED_CHAR = "__unlinked__";
const SUBJECT_TAGS: Readonly<Record<string, string>> = { girl: "1girl", boy: "1boy" };
const DEFAULT_PREVIEW_COMPOSITION =
  "solo, full body, standing, simple background, white background";

const search_query = ref("");
const character_filter = ref<string>(ALL_CHARS);
const scope_filter = ref<ChatScopeFilter>("all");
const slot_view_mode = ref<"source" | "chips">("source");
const checked = reactive(new Set<Uuid>());

const FIELDS = computed<readonly AssetFieldSpec[]>(() =>
  OUTFIT_SLOTS.map((slot) => ({ key: slot, label: outfit_slot_label(t, slot), kind: "tags" })),
);

const { visible: scoped } = use_chat_scope(
  () => props.records,
  () => ({
    this_chat: t("assets.chat_scope_label"),
    other_chat: (chat) => t("assets.other_chat_scope_label", { chat }),
  }),
  () => props.showAllChats,
  () => scope_filter.value,
);

const visible = computed(() =>
  scoped.value.map((record) => {
    const owner = props.characterRecords.find(
      (character) => character.id === record.payload.character_id,
    );
    return owner === undefined
      ? record
      : { ...record, payload: { ...record.payload, owner_label: owner.display_name } };
  }),
);

function payload_text(record: AssetRecordSummary, key: string): string {
  const value = record.payload[key];
  return typeof value === "string" ? value : "";
}

const filtered_records = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  return visible.value.filter((record) => {
    const owner_id = payload_text(record, "character_id");
    if (character_filter.value === UNLINKED_CHAR && owner_id !== "") {
      return false;
    }
    if (
      character_filter.value !== ALL_CHARS &&
      character_filter.value !== UNLINKED_CHAR &&
      owner_id !== character_filter.value
    ) {
      return false;
    }
    if (needle === "") {
      return true;
    }
    const haystack = [
      record.display_name,
      payload_text(record, "owner_label"),
      payload_text(record, "scope_label"),
      ...OUTFIT_SLOTS.map((slot) => payload_text(record, slot)),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
});

const { visible: visible_characters } = use_chat_scope(
  () => props.characterRecords,
  () => ({
    this_chat: t("assets.chat_scope_label"),
    other_chat: (chat) => t("assets.other_chat_scope_label", { chat }),
  }),
);

const panel = use_asset_category_panel(
  "outfit",
  props.controller,
  () => FIELDS.value,
  () => t("errors.validation_required"),
  ["character_id", "origin", "chat_id", "preview_image", "preview_image_sha256"],
  { preview_image: "preview_thumbnail" },
);

panel.follow_list(() => filtered_records.value);

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_records.value.map((record, index) => {
    const thumb =
      payload_text(record, "preview_thumbnail") || payload_text(record, "preview_image");
    const owner = payload_text(record, "owner_label") || t("assets.outfits.unlinked_option");
    const scope = payload_text(record, "scope_label");
    return {
      id: record.id,
      title: record.display_name,
      subtitle: owner,
      badge: scope || undefined,
      thumbnail: thumb === "" ? undefined : thumb,
      canMoveUp: index > 0,
      canMoveDown: index < filtered_records.value.length - 1,
    };
  }),
);

const checked_ids = computed<readonly Uuid[]>(() =>
  filtered_records.value.filter((record) => checked.has(record.id)).map((record) => record.id),
);

const select_all_state = computed<boolean | "indeterminate">(() => {
  const shown = filtered_records.value;
  const count = shown.filter((record) => checked.has(record.id)).length;
  if (count === 0) {
    return false;
  }
  return count === shown.length ? true : "indeterminate";
});

function toggle_check(id: string, value: boolean): void {
  if (value) {
    checked.add(id);
  } else {
    checked.delete(id);
  }
}

function toggle_select_all(): void {
  const select = select_all_state.value !== true;
  for (const record of filtered_records.value) {
    toggle_check(record.id, select);
  }
}

function create_new(): void {
  panel.guard(() => {
    panel.open_create();
  });
}

function select_by_id(id: string): void {
  const found = filtered_records.value.find((record) => record.id === id);
  if (found !== undefined) {
    panel.select(found);
  }
}

function handle_move(id: string, direction: "up" | "down"): void {
  const list = filtered_records.value;
  const index = list.findIndex((record) => record.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= list.length) {
    return;
  }
  const ordered = [...list];
  const [moved] = ordered.splice(index, 1);
  if (moved === undefined) {
    return;
  }
  ordered.splice(target, 0, moved);
  void report_failure(t, () => panel.reorder(ordered.map((record) => record.id)));
}

function pick_random(): void {
  const list = filtered_records.value;
  if (list.length === 0) {
    return;
  }
  const chosen = list[Math.floor(Math.random() * list.length)];
  if (chosen !== undefined) {
    panel.select(chosen);
  }
}

const character_filter_options = computed<readonly AppSelectOption[]>(() => [
  { value: ALL_CHARS, label: t("assets.filter_all_characters") },
  { value: UNLINKED_CHAR, label: t("assets.filter_unlinked") },
  ...props.characterRecords.map((record) => ({ value: record.id, label: record.display_name })),
]);

const scope_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "all", label: t("assets.scope_all") },
  { value: "global", label: t("assets.scope_global") },
  { value: "chat", label: t("assets.scope_chat") },
]);

const slot_mode_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "source", label: t("assets.all_source_mode") },
  { value: "chips", label: t("assets.all_chips_mode") },
]);

const preview_image = computed(() =>
  typeof panel.values.preview_image === "string" && panel.values.preview_image !== ""
    ? panel.values.preview_image
    : null,
);

const preview_sha256 = computed(() =>
  typeof panel.values.preview_image_sha256 === "string" && panel.values.preview_image_sha256 !== ""
    ? panel.values.preview_image_sha256
    : null,
);

function set_preview_image(image: string | null): void {
  if (image === null) {
    Reflect.deleteProperty(panel.values, "preview_image");
    Reflect.deleteProperty(panel.values, "preview_image_sha256");
  } else {
    panel.values.preview_image = image;
  }
}

function preview_prompt(): { positive_prompt: string; negative_prompt: string } {
  const owner = props.characterRecords.find(
    (character) => character.id === panel.values.character_id,
  );
  const subject = owner === undefined ? "" : (SUBJECT_TAGS[String(owner.payload.subject)] ?? "");
  const custom_comp =
    try_settings_store()?.settings?.illustration.outfit_preview_composition_prompt.trim() ?? "";
  const composition = custom_comp !== "" ? custom_comp : DEFAULT_PREVIEW_COMPOSITION;
  return {
    positive_prompt: [
      subject,
      composition,
      ...OUTFIT_SLOTS.flatMap((slot) => split_tags(panel.values[slot])),
    ]
      .filter((tag) => tag !== "")
      .join(", "),
    negative_prompt: "",
  };
}

const bound_to_chat = computed(
  () => typeof panel.values.chat_id === "string" && panel.values.chat_id !== "",
);

const character_options = computed<readonly AppSelectOption[]>(() => [
  { value: UNLINKED_CHAR, label: t("assets.outfits.unlinked_option") },
  ...visible_characters.value.map((record) => ({ value: record.id, label: record.display_name })),
]);

const selected_character_id = computed<string>(() => {
  const raw = panel.values.character_id;
  return typeof raw === "string" && raw !== "" ? raw : UNLINKED_CHAR;
});

function set_character_id(character_id: string): void {
  panel.values.character_id = character_id === UNLINKED_CHAR ? "" : character_id;
}

async function save(): Promise<void> {
  const ok = await panel.save();
  if (ok) {
    try_toast_store()?.success(t("assets.saved_toast", { name: panel.name.value }));
  }
}

async function import_to_global(): Promise<void> {
  panel.values.chat_id = "";
  await save();
}

async function promote_selected(): Promise<void> {
  const chats = new Map(
    filtered_records.value
      .filter((record) => checked.has(record.id) && payload_text(record, "chat_id") !== "")
      .map((record) => [record.id, payload_text(record, "chat_id")] as const),
  );
  if (chats.size === 0) {
    try_toast_store()?.info(t("assets.promoted_none_toast"));
    return;
  }
  await bind_to_chats(
    props.controller,
    "outfit",
    new Map([...chats.keys()].map((id) => [id, ""] as const)),
  );
  checked.clear();
  try_toast_store()?.push({
    title: t("assets.promoted_toast", { n: chats.size }, chats.size),
    tone: "success",
    action: {
      label: t("app.deletion.undo"),
      on_click: () => report_failure(t, () => bind_to_chats(props.controller, "outfit", chats)),
    },
  });
}

async function batch_delete(): Promise<void> {
  const ids = [...checked_ids.value];
  if (ids.length === 0) {
    return;
  }
  checked.clear();
  await panel.remove_many(ids);
}

function handle_duplicate(): void {
  const record = panel.editing_record.value;
  if (record === null) {
    return;
  }
  panel.guard(() => {
    void report_failure(t, async () => {
      const copy = await panel.duplicate(
        record,
        t("common.labels.copy_name", { name: record.display_name }),
      );
      if (copy !== null) {
        try_toast_store()?.success(t("assets.duplicated_toast", { name: copy.display_name }));
      }
    });
  });
}

async function handle_delete_current(): Promise<void> {
  if (panel.editing_record.value === null) {
    panel.close_dialog();
    return;
  }
  await panel.remove(panel.editing_record.value.id);
}

const editor_title = computed(
  () => panel.editing_record.value?.display_name ?? t("assets.outfits.add_action"),
);
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="panel.detail_open.value"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('assets.tabs.outfits')"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.tabs.outfits')"
        :items="rail_items"
        :selected-id="panel.dialog_open.value ? panel.record_id.value : null"
        :checked-ids="checked_ids"
        :search-query="search_query"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('assets.outfits.add_action')"
        :empty-text="
          records.length === 0 ? t('assets.outfits.empty_title') : t('common.labels.no_match')
        "
        selectable
        searchable
        reorderable
        @update:search-query="(val) => (search_query = val)"
        @select="select_by_id"
        @create="create_new"
        @toggle-check="toggle_check"
        @move="handle_move"
      >
        <template #filters>
          <AppSelect
            :model-value="character_filter"
            :options="character_filter_options"
            :placeholder="t('assets.filter_all_characters')"
            :aria-label="t('assets.outfits.character_label')"
            size="sm"
            @update:model-value="(val) => (character_filter = val)"
          />
          <SegmentedControl
            :model-value="scope_filter"
            :options="scope_options"
            :label="t('assets.scope_label')"
            @update:model-value="(val) => (scope_filter = val as ChatScopeFilter)"
          />
          <AppSwitch
            v-if="hasOtherChatEntries"
            :model-value="showAllChats"
            :label="t('assets.show_all_chats_label')"
            @update:model-value="(val) => emit('update:showAllChats', val)"
          />
          <div v-if="filtered_records.length > 0" class="iw-row iw-row--between">
            <AppCheckbox
              :model-value="select_all_state"
              :label="t('common.actions.select_all')"
              data-testid="asset-select-all"
              @update:model-value="toggle_select_all"
            />
            <IconButton
              :icon="Shuffle"
              size="sm"
              :label="t('assets.random_selection_action')"
              @click="pick_random"
            />
          </div>
        </template>

        <template #batch-actions="{ count }">
          <span class="iw-num text-[12px] font-semibold">
            {{ t("assets.selected_count", { n: count }) }}
          </span>
          <div class="iw-row gap-1.5">
            <AppButton
              :label="t('assets.promote_selected_action')"
              :icon="Globe"
              variant="soft"
              size="xs"
              @click="() => void report_failure(t, promote_selected)"
            />
            <AppButton
              :label="t('assets.delete_selected_action')"
              :icon="Trash2"
              variant="destructive"
              size="xs"
              data-testid="asset-delete-selected"
              @click="() => void batch_delete()"
            />
          </div>
        </template>

        <template #item-leading="{ item }">
          <div class="iw-rail-thumb">
            <img v-if="item.thumbnail" :src="item.thumbnail" :alt="item.title" />
            <AppIcon v-else :icon="Shirt" :size="16" class="text-[var(--iw-text-muted)]" />
          </div>
        </template>

        <template #footer>
          <span>{{ t("assets.reorder_hint") }}</span>
        </template>
      </CrudRail>
    </template>

    <div class="iw-main-inner">
      <StateSurface
        v-if="!panel.dialog_open.value"
        :status="loading ? 'loading' : 'empty'"
        :empty-title="
          records.length === 0 ? t('assets.outfits.empty_title') : t('common.labels.no_match')
        "
        :empty-message="records.length === 0 ? t('assets.outfits.empty_description') : ''"
        min-height="220px"
      >
        <template #action>
          <AppButton
            :label="t('assets.outfits.add_action')"
            :icon="Plus"
            variant="primary"
            @click="create_new"
          />
        </template>
      </StateSurface>

      <form v-else class="iw-stack" data-testid="asset-editor" @submit.prevent="() => void save()">
        <PageHeader
          :title="editor_title"
          :subtitle="t('assets.outfits.empty_description')"
          :badge="bound_to_chat ? t('assets.chat_scope_label') : t('assets.scope_global')"
          :badge-variant="bound_to_chat ? 'accent' : 'default'"
        >
          <template #actions>
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('assets.duplicate_action')"
              :icon="Copy"
              size="sm"
              @click="handle_duplicate"
            />
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('common.actions.delete')"
              :icon="Trash2"
              variant="destructive"
              size="sm"
              @click="() => void handle_delete_current()"
            />
          </template>
        </PageHeader>

        <div
          v-if="bound_to_chat"
          class="iw-row iw-row--between rounded-[10px] bg-[var(--iw-accent-soft)] px-4 py-3 text-[13px]"
        >
          <span>{{ t("assets.chat_scope_note") }}</span>
          <AppButton
            :label="t('assets.import_to_global_action')"
            :icon="Globe"
            variant="primary"
            size="sm"
            @click="() => void import_to_global()"
          />
        </div>

        <SectionCard :title="t('assets.outfits.identity_section')">
          <OutfitPreview
            :key="panel.record_id.value"
            :image="preview_image"
            :blob-sha256="preview_sha256"
            :prompt="preview_prompt"
            @update:image="set_preview_image"
          >
            <template #identity-fields>
              <div class="iw-grid-2">
                <FieldGroup
                  :label="t('common.labels.name')"
                  :error="panel.name_error.value"
                  required
                >
                  <template #default="{ fieldId, describedBy, invalid }">
                    <AppInput
                      :id="fieldId"
                      :model-value="panel.name.value"
                      :placeholder="t('common.labels.name')"
                      :invalid="invalid"
                      v-bind="drop_undefined({ describedBy })"
                      @update:model-value="(val) => (panel.name.value = val)"
                    />
                  </template>
                </FieldGroup>

                <FieldGroup :label="t('assets.outfits.character_label')">
                  <template #default="{ fieldId, describedBy }">
                    <AppSelect
                      :id="fieldId"
                      :model-value="selected_character_id"
                      :options="character_options"
                      :placeholder="t('assets.outfits.character_placeholder')"
                      v-bind="drop_undefined({ describedBy })"
                      @update:model-value="set_character_id"
                    />
                  </template>
                </FieldGroup>
              </div>
            </template>
          </OutfitPreview>
        </SectionCard>

        <SectionCard :title="t('assets.outfits.slots_section')">
          <template #header-action>
            <SegmentedControl
              :model-value="slot_view_mode"
              :options="slot_mode_options"
              :label="t('assets.outfits.slots_section')"
              @update:model-value="(val) => (slot_view_mode = val as 'source' | 'chips')"
            />
          </template>

          <div class="iw-grid-2">
            <FieldGroup
              v-for="slot in OUTFIT_SLOTS"
              :key="`${panel.record_id.value}:${slot}:${slot_view_mode}`"
              :label="outfit_slot_label(t, slot)"
            >
              <template #default="{ fieldId, describedBy }">
                <PromptCodeEditor
                  :id="fieldId"
                  :model-value="String(panel.values[slot] ?? '')"
                  :aria-label="outfit_slot_label(t, slot)"
                  :initial-view="slot_view_mode"
                  :source-label="t('assets.source_mode')"
                  :chips-label="t('assets.chips_mode')"
                  compact
                  v-bind="drop_undefined({ describedBy })"
                  @update:model-value="(val) => (panel.values[slot] = val)"
                />
              </template>
            </FieldGroup>
          </div>
        </SectionCard>
      </form>
    </div>

    <template v-if="panel.dialog_open.value" #dock>
      <div class="iw-row">
        <SaveStateBadge :state="panel.save_state.value" />
        <span v-if="panel.save_error.value" class="iw-field-error" role="alert">
          {{ error_label(t, panel.save_error.value) }}
        </span>
      </div>
      <div class="iw-row">
        <AppButton
          :label="t('assets.discard_action')"
          variant="ghost"
          size="sm"
          :disabled="!panel.is_dirty.value && panel.editing_record.value !== null"
          @click="panel.discard"
        />
        <AppButton
          :label="t('common.actions.save')"
          :icon="Check"
          variant="primary"
          size="sm"
          :pending="panel.saving.value"
          data-testid="asset-save"
          @click="() => void save()"
        />
      </div>
    </template>
  </SplitWorkspace>
</template>
