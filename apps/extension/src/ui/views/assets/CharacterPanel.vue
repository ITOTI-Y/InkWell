<script setup lang="ts">
import { APPEARANCE_SLOTS, OUTFIT_SLOTS, type Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Globe, Plus, Shuffle, Trash2, User } from "lucide-vue-next";
import { computed, inject, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { CharacterTags } from "../../../modules/wardrobe/character_from_image.js";
import type { OutfitTags } from "../../../modules/wardrobe/outfit_from_image.js";
import {
  join_tags,
  read_outfit,
  split_tags,
  type CharacterReferenceMode,
} from "../../../modules/wardrobe/wardrobe_library.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import AppSelect, { type AppSelectOption } from "../../components/AppSelect.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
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
import { REFERENCE_IMAGE_KEY } from "../../contracts/portal_keys.js";
import type { AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import type { AssetFieldSpec } from "./asset_field_schema.js";
import CharacterReference from "./CharacterReference.vue";
import { bind_to_chats, use_chat_scope, type ChatScopeFilter } from "./chat_scope.js";
import { report_failure, try_settings_store, try_toast_store } from "./store_helpers.js";
import SaveStateBadge from "./SaveStateBadge.vue";
import { use_asset_category_panel } from "./use_asset_category_panel.js";
import { appearance_slot_label } from "./wardrobe_labels.js";

const props = defineProps<{
  readonly records: readonly AssetRecordSummary[];
  readonly outfitRecords: readonly AssetRecordSummary[];
  readonly loading: boolean;
  readonly controller: StudioController;
  readonly showAllChats: boolean;
  readonly hasOtherChatEntries?: boolean;
}>();

const emit = defineEmits<{
  "update:showAllChats": [value: boolean];
}>();

const { t } = useI18n();
const NO_OUTFIT = "none";
const DEFAULT_REFERENCE_COMPOSITION =
  "solo, full body, standing, looking at viewer, simple background, white background";
const SUBJECT_TAGS = { girl: "1girl", boy: "1boy", other: "" } as const;

const search_query = ref("");
const scope_filter = ref<ChatScopeFilter>("all");
const slot_view_mode = ref<"source" | "chips">("source");
const checked = reactive(new Set<Uuid>());

const { visible } = use_chat_scope(
  () => props.records,
  () => ({
    this_chat: t("assets.chat_scope_label"),
    other_chat: (chat) => t("assets.other_chat_scope_label", { chat }),
  }),
  () => props.showAllChats,
  () => scope_filter.value,
);

const FIELDS = computed<readonly AssetFieldSpec[]>(() => [
  {
    key: "aliases",
    label: t("assets.characters.aliases_label"),
    kind: "text",
    hint: t("assets.characters.aliases_hint"),
  },
  ...APPEARANCE_SLOTS.map((slot): AssetFieldSpec => ({
    key: slot,
    label: appearance_slot_label(t, slot),
    kind: "tags",
    ...(slot === "character" ? { hint: t("assets.characters.character_tag_hint") } : {}),
  })),
  {
    key: "excluded_traits",
    label: t("assets.characters.excluded_traits_label"),
    kind: "tags",
    hint: t("assets.characters.excluded_traits_hint"),
  },
]);

const PRESERVED_KEYS = [
  "subject",
  "default_outfit_id",
  "reference_image",
  "reference_image_sha256",
  "reference_send",
  "reference_mode",
  "reference_vibe_strength",
  "reference_information_extracted",
  "reference_img2img_strength",
  "reference_img2img_noise",
  "reference_precise_fidelity",
  "reference_precise_strength",
  "origin",
  "locked_fields",
  "chat_id",
  "created_from_message_id",
] as const;

const panel = use_asset_category_panel(
  "character",
  props.controller,
  () => FIELDS.value,
  () => t("errors.validation_required"),
  PRESERVED_KEYS,
  { reference_image: "reference_thumbnail" },
);

function payload_text(record: AssetRecordSummary, key: string): string {
  const value = record.payload[key];
  return typeof value === "string" ? value : "";
}

function payload_number(key: string, fallback: number): number {
  const raw = panel.values[key];
  return typeof raw === "number" && Number.isFinite(raw) ? raw : fallback;
}

function subject_label(value: string): string {
  if (value === "boy") {
    return t("assets.characters.subject_boy");
  }
  return value === "other"
    ? t("assets.characters.subject_other")
    : t("assets.characters.subject_girl");
}

const filtered_records = computed(() => {
  const needle = search_query.value.trim().toLowerCase();
  if (needle === "") {
    return visible.value;
  }
  return visible.value.filter((record) => {
    const haystack = [
      record.display_name,
      payload_text(record, "aliases"),
      payload_text(record, "scope_label"),
      ...APPEARANCE_SLOTS.map((slot) => payload_text(record, slot)),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
});

panel.follow_list(() => filtered_records.value);

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_records.value.map((record, index) => {
    const thumb =
      payload_text(record, "reference_thumbnail") || payload_text(record, "reference_image");
    const aliases = split_tags(payload_text(record, "aliases")).join(", ");
    const subj = subject_label(payload_text(record, "subject"));
    const scope = payload_text(record, "scope_label");
    return {
      id: record.id,
      title: record.display_name,
      subtitle: aliases ? `${subj} · ${aliases}` : subj,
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
    panel.open_create({ origin: "user" });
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

const scope_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "all", label: t("assets.scope_all") },
  { value: "global", label: t("assets.scope_global") },
  { value: "chat", label: t("assets.scope_chat") },
]);

const slot_mode_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "source", label: t("assets.all_source_mode") },
  { value: "chips", label: t("assets.all_chips_mode") },
]);

const subject_options = computed<readonly SegmentedControlOption[]>(() => [
  { value: "girl", label: t("assets.characters.subject_girl") },
  { value: "boy", label: t("assets.characters.subject_boy") },
  { value: "other", label: t("assets.characters.subject_other") },
]);

const subject = computed(() =>
  panel.values.subject === "boy" || panel.values.subject === "other"
    ? panel.values.subject
    : "girl",
);

const outfit_options = computed<readonly AppSelectOption[]>(() => {
  const id = panel.record_id.value;
  return [
    { value: NO_OUTFIT, label: t("assets.characters.default_outfit_first") },
    ...props.outfitRecords
      .filter((record) => {
        const owner = record.payload.character_id;
        return typeof owner !== "string" || owner === "" || owner === id;
      })
      .map((record) => ({ value: record.id, label: record.display_name })),
  ];
});

const default_outfit = computed(() =>
  typeof panel.values.default_outfit_id === "string" && panel.values.default_outfit_id !== ""
    ? panel.values.default_outfit_id
    : NO_OUTFIT,
);

const bound_to_chat = computed(
  () => typeof panel.values.chat_id === "string" && panel.values.chat_id !== "",
);

const reference_image = computed(() =>
  typeof panel.values.reference_image === "string" && panel.values.reference_image !== ""
    ? panel.values.reference_image
    : null,
);

const reference_sha256 = computed(() =>
  typeof panel.values.reference_image_sha256 === "string" &&
  panel.values.reference_image_sha256 !== ""
    ? panel.values.reference_image_sha256
    : null,
);

const reference_mode = computed<CharacterReferenceMode>(() =>
  panel.values.reference_mode === "img2img" || panel.values.reference_mode === "precise"
    ? panel.values.reference_mode
    : "vibe",
);

const default_vibe_strength = computed(
  () => try_settings_store()?.settings?.illustration.reference_vibe_strength ?? 0.6,
);
const default_img2img_strength = computed(
  () => try_settings_store()?.settings?.illustration.reference_img2img_strength ?? 0.7,
);

const locked_set = computed(() => new Set(split_tags(panel.values.locked_fields)));

const assembled_preview = computed(() =>
  join_tags(APPEARANCE_SLOTS.flatMap((slot) => split_tags(panel.values[slot]))),
);

function set_reference_image(image: string | null): void {
  if (image === null) {
    for (const key of [
      "reference_image",
      "reference_image_sha256",
      "reference_send",
      "reference_mode",
    ]) {
      Reflect.deleteProperty(panel.values, key);
    }
    return;
  }
  panel.values.reference_image = image;
  panel.values.reference_mode = reference_mode.value;
}

const reference_port = inject(REFERENCE_IMAGE_KEY, null);
const outfit_offer = ref<string | null>(null);
const outfit_pending = ref(false);
const outfit_error = ref<string | null>(null);
const character_offer = ref<string | null>(null);
const character_pending = ref(false);

function offer_outfit(image: string): void {
  const has_outfit = props.outfitRecords.some(
    (record) => record.payload.character_id === panel.record_id.value,
  );
  if (!has_outfit) {
    outfit_offer.value = image;
  }
}

watch(panel.record_id, () => {
  outfit_offer.value = null;
  outfit_pending.value = false;
  outfit_error.value = null;
  character_offer.value = null;
  character_pending.value = false;
});

async function save_default_outfit(character_id: Uuid, outfit: OutfitTags): Promise<void> {
  const id = crypto.randomUUID();
  await props.controller.save_asset("outfit", {
    id,
    category: "outfit",
    record_key: id,
    display_name: outfit.name,
    payload: {
      ...Object.fromEntries(
        OUTFIT_SLOTS.map((slot) => [slot, join_tags(outfit.slots[slot] ?? [])]),
      ),
      character_id,
      origin: "analysis",
      chat_id: typeof panel.values.chat_id === "string" ? panel.values.chat_id : "",
    },
  });
  if (panel.record_id.value === character_id) {
    panel.values.default_outfit_id = id;
  }
}

async function create_outfit_from_reference(): Promise<void> {
  const image = outfit_offer.value;
  if (image === null || reference_port === null) {
    return;
  }
  const character_id = panel.record_id.value;
  outfit_pending.value = true;
  outfit_error.value = null;
  let failure: string | null = null;
  try {
    const outfit = await reference_port.read_outfit(image);
    if (panel.record_id.value === character_id) {
      await save_default_outfit(character_id, outfit);
    }
  } catch (cause) {
    failure = t("assets.characters.outfit_from_reference_failed", {
      reason: error_label(t, cause),
    });
  }
  if (panel.record_id.value === character_id) {
    outfit_error.value = failure;
    outfit_pending.value = false;
    outfit_offer.value = null;
  }
}

function offer_character(image: string): void {
  if (reference_port !== null) {
    character_offer.value = image;
  }
}

async function read_character_from_image(image: string): Promise<void> {
  if (reference_port === null) {
    return;
  }
  const character_id = panel.record_id.value;
  character_pending.value = true;
  outfit_error.value = null;
  let failure: string | null = null;
  try {
    const character = await reference_port.read_character(image);
    if (panel.record_id.value === character_id) {
      await fill_character(character_id, character);
    }
  } catch (cause) {
    failure = t("assets.characters.character_from_reference_failed", {
      reason: error_label(t, cause),
    });
  }
  if (panel.record_id.value === character_id) {
    outfit_error.value = failure;
    character_pending.value = false;
    character_offer.value = null;
  }
}

/** Fills what is still empty in the form of the open character `character_id`. */
async function fill_character(character_id: Uuid, character: CharacterTags): Promise<void> {
  for (const slot of APPEARANCE_SLOTS) {
    const tags = character.appearance[slot];
    if (tags !== undefined && split_tags(panel.values[slot]).length === 0) {
      panel.values[slot] = join_tags(tags);
    }
  }
  if (panel.values.subject !== "girl" && panel.values.subject !== "boy") {
    panel.values.subject = character.subject;
  }
  if (character.outfit !== null) {
    await save_default_outfit(character_id, character.outfit);
  }
}

async function fill_character_from_reference(): Promise<void> {
  const image = character_offer.value;
  if (image !== null) {
    await read_character_from_image(image);
  }
}

const default_outfit_tags = computed(() => {
  const id = panel.record_id.value;
  const outfits = props.outfitRecords.map(read_outfit);
  const outfit =
    outfits.find((candidate) => candidate.id === panel.values.default_outfit_id) ??
    outfits.find((candidate) => candidate.character_id === id);
  return outfit === undefined ? [] : OUTFIT_SLOTS.flatMap((slot) => outfit.slots[slot]);
});

const reference_prompt = computed(() => {
  const custom_comp =
    try_settings_store()?.settings?.illustration.reference_composition_prompt.trim() ?? "";
  const composition = custom_comp !== "" ? custom_comp : DEFAULT_REFERENCE_COMPOSITION;
  return {
    positive_prompt: join_tags(
      [
        SUBJECT_TAGS[subject.value],
        composition,
        ...APPEARANCE_SLOTS.flatMap((slot) => split_tags(panel.values[slot])),
        ...default_outfit_tags.value,
      ].filter((tag) => tag !== ""),
    ),
    negative_prompt: join_tags(split_tags(panel.values.excluded_traits)),
  };
});

async function save(): Promise<void> {
  const previous = panel.editing_record.value?.payload ?? {};
  const changed = APPEARANCE_SLOTS.filter(
    (slot) =>
      split_tags(panel.values[slot]).join(",") !==
      split_tags(typeof previous[slot] === "string" ? previous[slot] : "").join(","),
  );
  const locked = new Set([...split_tags(panel.values.locked_fields), ...changed]);
  panel.values.locked_fields = [...locked].join(", ");
  panel.values.origin = typeof panel.values.origin === "string" ? panel.values.origin : "user";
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
    "character",
    new Map([...chats.keys()].map((id) => [id, ""] as const)),
  );
  checked.clear();
  try_toast_store()?.push({
    title: t("assets.promoted_toast", { n: chats.size }, chats.size),
    tone: "success",
    action: {
      label: t("app.deletion.undo"),
      on_click: () => report_failure(t, () => bind_to_chats(props.controller, "character", chats)),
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
  () => panel.editing_record.value?.display_name ?? t("assets.characters.add_action"),
);
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="panel.detail_open.value"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('assets.tabs.characters')"
  >
    <template #rail>
      <CrudRail
        :title="t('assets.tabs.characters')"
        :items="rail_items"
        :selected-id="panel.dialog_open.value ? panel.record_id.value : null"
        :checked-ids="checked_ids"
        :search-query="search_query"
        :search-placeholder="t('common.actions.search')"
        :new-label="t('assets.characters.add_action')"
        :empty-text="
          records.length === 0 ? t('assets.characters.empty_title') : t('common.labels.no_match')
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
              data-testid="asset-promote-selected"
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
            <AppIcon v-else :icon="User" :size="16" class="text-[var(--iw-text-muted)]" />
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
          records.length === 0 ? t('assets.characters.empty_title') : t('common.labels.no_match')
        "
        :empty-message="records.length === 0 ? t('assets.characters.empty_description') : ''"
        min-height="220px"
      >
        <template #action>
          <AppButton
            :label="t('assets.characters.add_action')"
            :icon="Plus"
            variant="primary"
            @click="create_new"
          />
        </template>
      </StateSurface>

      <form v-else class="iw-stack" data-testid="asset-editor" @submit.prevent="() => void save()">
        <PageHeader
          :title="editor_title"
          :subtitle="
            panel.editing_record.value
              ? t('assets.characters.editor_description', {
                  name: panel.editing_record.value.display_name,
                })
              : t('assets.form_dialog_description')
          "
          :badge="bound_to_chat ? t('assets.chat_scope_label') : t('assets.scope_global')"
          :badge-variant="bound_to_chat ? 'accent' : 'default'"
        >
          <template #actions>
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('assets.duplicate_action')"
              :icon="Copy"
              size="sm"
              data-testid="asset-duplicate"
              @click="handle_duplicate"
            />
            <AppButton
              v-if="panel.editing_record.value !== null"
              :label="t('common.actions.delete')"
              :icon="Trash2"
              variant="destructive"
              size="sm"
              data-testid="asset-delete-current"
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
            data-testid="import-to-global"
            @click="() => void import_to_global()"
          />
        </div>

        <SectionCard :title="t('assets.characters.identity_section')">
          <div class="iw-grid-2">
            <FieldGroup :label="t('common.labels.name')" :error="panel.name_error.value" required>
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

            <FieldGroup :label="t('assets.characters.subject_label')">
              <template #default>
                <SegmentedControl
                  :model-value="subject"
                  :options="subject_options"
                  :label="t('assets.characters.subject_label')"
                  @update:model-value="(val) => (panel.values.subject = val)"
                />
              </template>
            </FieldGroup>

            <FieldGroup
              :label="t('assets.characters.aliases_label')"
              :hint="t('assets.characters.aliases_hint')"
            >
              <template #default="{ fieldId, describedBy }">
                <AppInput
                  :id="fieldId"
                  :model-value="String(panel.values.aliases ?? '')"
                  v-bind="drop_undefined({ describedBy })"
                  @update:model-value="(val) => (panel.values.aliases = val)"
                />
              </template>
            </FieldGroup>

            <FieldGroup :label="t('assets.characters.default_outfit_label')">
              <template #default="{ fieldId, describedBy }">
                <AppSelect
                  :id="fieldId"
                  :model-value="default_outfit"
                  :options="outfit_options"
                  :placeholder="t('assets.characters.default_outfit_label')"
                  v-bind="drop_undefined({ describedBy })"
                  @update:model-value="
                    (value) => (panel.values.default_outfit_id = value === NO_OUTFIT ? '' : value)
                  "
                />
              </template>
            </FieldGroup>
          </div>
        </SectionCard>

        <SectionCard :title="t('assets.characters.reference_image_label')">
          <CharacterReference
            :key="panel.record_id.value"
            :image="reference_image"
            :blob-sha256="reference_sha256"
            :send="panel.values.reference_send === 1"
            :mode="reference_mode"
            :vibe-strength="payload_number('reference_vibe_strength', default_vibe_strength)"
            :information-extracted="payload_number('reference_information_extracted', 1)"
            :img2img-strength="
              payload_number('reference_img2img_strength', default_img2img_strength)
            "
            :img2img-noise="payload_number('reference_img2img_noise', 0)"
            :precise-fidelity="payload_number('reference_precise_fidelity', 1)"
            :precise-strength="payload_number('reference_precise_strength', 1)"
            :reading-character="character_pending"
            :default-prompt="reference_prompt"
            @update:image="set_reference_image"
            @update:send="(send) => (panel.values.reference_send = send ? 1 : 0)"
            @update:mode="(mode) => (panel.values.reference_mode = mode)"
            @update:vibe-strength="(val) => (panel.values.reference_vibe_strength = val)"
            @update:information-extracted="
              (val) => (panel.values.reference_information_extracted = val)
            "
            @update:img2img-strength="(val) => (panel.values.reference_img2img_strength = val)"
            @update:img2img-noise="(val) => (panel.values.reference_img2img_noise = val)"
            @update:precise-fidelity="(val) => (panel.values.reference_precise_fidelity = val)"
            @update:precise-strength="(val) => (panel.values.reference_precise_strength = val)"
            @generated="offer_outfit"
            @uploaded="offer_character"
            @read-character="(img) => void read_character_from_image(img)"
          />
          <p v-if="outfit_error !== null" class="iw-field-error m-0" role="alert">
            {{ outfit_error }}
          </p>
        </SectionCard>

        <SectionCard :title="t('assets.characters.slots_section')">
          <template #header-action>
            <SegmentedControl
              :model-value="slot_view_mode"
              :options="slot_mode_options"
              :label="t('assets.characters.slots_section')"
              @update:model-value="(val) => (slot_view_mode = val as 'source' | 'chips')"
            />
          </template>

          <div class="iw-grid-2">
            <FieldGroup
              v-for="slot in APPEARANCE_SLOTS"
              :key="`${panel.record_id.value}:${slot}:${slot_view_mode}`"
              :label="appearance_slot_label(t, slot)"
              v-bind="
                drop_undefined({
                  hint:
                    slot === 'character' ? t('assets.characters.character_tag_hint') : undefined,
                })
              "
            >
              <template #default="{ fieldId, describedBy }">
                <div class="flex flex-col gap-1.5">
                  <div v-if="locked_set.has(slot)" class="flex justify-end">
                    <span class="iw-badge iw-badge--accent iw-badge--pill">
                      {{ t("assets.characters.slot_locked_badge") }}
                    </span>
                  </div>
                  <PromptCodeEditor
                    :id="fieldId"
                    :model-value="String(panel.values[slot] ?? '')"
                    :aria-label="appearance_slot_label(t, slot)"
                    :initial-view="slot_view_mode"
                    :source-label="t('assets.source_mode')"
                    :chips-label="t('assets.chips_mode')"
                    compact
                    v-bind="drop_undefined({ describedBy })"
                    @update:model-value="(val) => (panel.values[slot] = val)"
                  />
                </div>
              </template>
            </FieldGroup>
          </div>

          <FieldGroup
            :label="t('assets.characters.excluded_traits_label')"
            :hint="t('assets.characters.excluded_traits_hint')"
          >
            <template #default="{ fieldId, describedBy }">
              <PromptCodeEditor
                :id="fieldId"
                :key="`${panel.record_id.value}:excluded:${slot_view_mode}`"
                :model-value="String(panel.values.excluded_traits ?? '')"
                :aria-label="t('assets.characters.excluded_traits_label')"
                :initial-view="slot_view_mode"
                :source-label="t('assets.source_mode')"
                :chips-label="t('assets.chips_mode')"
                compact
                v-bind="drop_undefined({ describedBy })"
                @update:model-value="(val) => (panel.values.excluded_traits = val)"
              />
            </template>
          </FieldGroup>

          <div v-if="assembled_preview !== ''" class="iw-field">
            <span class="iw-hint">{{ t("assets.characters.assembled_preview_label") }}</span>
            <div
              class="rounded-[10px] border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5 iw-mono text-[12.5px] text-[var(--iw-text-secondary)] break-words"
            >
              {{ assembled_preview }}
            </div>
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

  <ConfirmDialog
    :open="outfit_offer !== null"
    :title="t('assets.characters.outfit_from_reference_title')"
    :description="t('assets.characters.outfit_from_reference_description')"
    :confirm-label="t('assets.characters.outfit_from_reference_confirm')"
    :cancel-label="t('assets.characters.outfit_from_reference_cancel')"
    :pending="outfit_pending"
    :destructive="false"
    @update:open="
      (open) => {
        if (!open && !outfit_pending) outfit_offer = null;
      }
    "
    @confirm="create_outfit_from_reference"
  />

  <ConfirmDialog
    :open="character_offer !== null"
    :title="t('assets.characters.character_from_reference_title')"
    :description="t('assets.characters.character_from_reference_description')"
    :confirm-label="t('assets.characters.character_from_reference_confirm')"
    :cancel-label="t('assets.characters.character_from_reference_cancel')"
    :pending="character_pending"
    :destructive="false"
    @update:open="
      (open) => {
        if (!open && !character_pending) character_offer = null;
      }
    "
    @confirm="fill_character_from_reference"
  />
</template>
