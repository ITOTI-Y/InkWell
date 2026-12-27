<script setup lang="ts">
import type {
  IllustrationSlot,
  ImageSize,
  NovelAiCostEstimate,
  SlotCharacterPrompt,
  Wearing,
} from "@tavern-canvas/contracts";
import { Sparkles } from "lucide-vue-next";
import { computed, getCurrentInstance, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { HostSwipeLocation } from "../../host/index.js";
import { AnalysisParseError } from "../../modules/illustration/analysis_error.js";
import type { IllustrationService } from "../../modules/illustration/illustration_service.js";
import { is_named, type SlotLibrary } from "../../modules/illustration/library_match.js";
import { active_sizes } from "../../modules/illustration/size_choice.js";
import type { Paragraph } from "../../modules/illustration/slot_markers.js";
import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import { replace_outfit_tags, wearing_of, wearing_tags } from "../../modules/wardrobe/wearing.js";
import AppButton from "../components/AppButton.vue";
import AppCheckbox from "../components/AppCheckbox.vue";
import AppCollapsible from "../components/AppCollapsible.vue";
import AppDialog from "../components/AppDialog.vue";
import AppSelect from "../components/AppSelect.vue";
import StateSurface from "../components/StateSurface.vue";
import type { PromptTagsPort } from "../contracts/prompt_tags_port.js";
import type { NovelAiCapability } from "../contracts/ui_capabilities.js";
import { useSettingsStore } from "../stores/index.js";
import type { IllustrateRequest } from "./illustrate_request.js";
import OutfitPicker from "./OutfitPicker.vue";
import PromptField from "./PromptField.vue";
import PromptTagChips from "./PromptTagChips.vue";
import { error_label } from "../error_label.js";

interface SlotDraft {
  readonly slot_id: string;
  readonly anchor: string;
  readonly scene: string;
  selected: boolean;
  positive_prompt: string;
  negative_prompt: string;
  character_prompts: { -readonly [Key in keyof SlotCharacterPrompt]: SlotCharacterPrompt[Key] }[];
  size: ImageSize | undefined;
  estimate: NovelAiCostEstimate | null;
}

type DialogState =
  | { readonly status: "analyzing" }
  | { readonly status: "ready"; readonly location: HostSwipeLocation }
  | { readonly status: "failed"; readonly message: string; readonly excerpt: string | null };

const props = defineProps<{
  readonly request: IllustrateRequest | null;
  readonly service: IllustrationService;
  readonly novelai: NovelAiCapability;
  readonly translator: PromptTranslator | null;
  readonly promptTags: PromptTagsPort;
}>();

const emit = defineEmits<{
  close: [];
}>();

const { t } = useI18n();
const has_pinia = getCurrentInstance()?.appContext.config.globalProperties.$pinia !== undefined;
const settings_store = has_pinia ? useSettingsStore() : null;

const state = ref<DialogState>({ status: "analyzing" });
const drafts = ref<SlotDraft[]>([]);
const submitting = ref(false);
const submit_error = ref<string | null>(null);
const wardrobe = ref<{ library: SlotLibrary; snapshot: readonly Wearing[] } | null>(null);
const open_paragraphs = ref<readonly Paragraph[]>([]);
const chosen = ref<readonly number[]>([]);
const picker_open = ref(false);
const adding = ref(false);
const add_error = ref<string | null>(null);
const wearing_error = ref<string | null>(null);
let load_token = 0;

const PARAGRAPH_LABEL_LENGTH = 120;
const DEFAULT_SIZE_VALUE = "__default__";

const available_sizes = computed(() => {
  const illustration = settings_store?.settings?.illustration;
  if (!illustration || state.value.status !== "ready") {
    return [];
  }
  return active_sizes(illustration, state.value.location.chat_id);
});

const size_select_options = computed(() => [
  { value: DEFAULT_SIZE_VALUE, label: t("chat.dialog.size_default") },
  ...available_sizes.value.map((entry) => ({
    value: `${String(entry.width)}x${String(entry.height)}`,
    label: `${String(entry.width)} x ${String(entry.height)}`,
  })),
]);

function size_key_of(size: ImageSize | undefined): string {
  return size === undefined ? DEFAULT_SIZE_VALUE : `${String(size.width)}x${String(size.height)}`;
}

function change_draft_size(draft: SlotDraft, value: string): void {
  if (value === DEFAULT_SIZE_VALUE) {
    draft.size = undefined;
  } else {
    const [w, h] = value.split("x").map(Number);
    if (
      w !== undefined &&
      h !== undefined &&
      Number.isInteger(w) &&
      Number.isInteger(h) &&
      w > 0 &&
      h > 0
    ) {
      draft.size = { width: w, height: h };
    }
  }
  if (state.value.status === "ready") {
    void estimate(state.value.location, draft);
  }
}

function paragraph_label(paragraph: Paragraph): string {
  return paragraph.text.length > PARAGRAPH_LABEL_LENGTH
    ? `${paragraph.text.slice(0, PARAGRAPH_LABEL_LENGTH)}…`
    : paragraph.text;
}

function toggle_paragraph(index: number, on: boolean): void {
  chosen.value = on
    ? [...chosen.value, index]
    : chosen.value.filter((candidate) => candidate !== index);
}

function to_draft(slot: IllustrationSlot, selected: boolean): SlotDraft {
  return {
    slot_id: slot.slot_id,
    anchor: slot.anchor,
    scene: slot.scene,
    selected,
    positive_prompt: slot.positive_prompt,
    negative_prompt: slot.negative_prompt,
    character_prompts: slot.character_prompts.map((character) => ({ ...character })),
    size:
      slot.size === undefined ? undefined : { width: slot.size.width, height: slot.size.height },
    estimate: null,
  };
}

function library_character(name: string) {
  return wardrobe.value?.library.characters.find((character) => is_named(character, name)) ?? null;
}

/** The picker's data for a library character, as a list of zero or one for `v-for`. */
function outfit_views(name: string) {
  const view = wardrobe.value;
  const character = library_character(name);
  return view === null || character === null
    ? []
    : [
        {
          character,
          wearing: wearing_of(character, view.snapshot, view.library.outfits),
          outfits: view.library.outfits,
        },
      ];
}

function wearing_for(name: string): Wearing | null {
  const view = wardrobe.value;
  const character = library_character(name);
  return view === null || character === null
    ? null
    : wearing_of(character, view.snapshot, view.library.outfits);
}

/** Shows the outfit in the picker and swaps its tags in every draft's prompt. */
function show_wearing(name: string, from: Wearing, to: Wearing): void {
  const view = wardrobe.value;
  if (view === null) {
    return;
  }
  const old_tags = wearing_tags(from, view.library.outfits);
  const new_tags = wearing_tags(to, view.library.outfits);
  for (const draft of drafts.value) {
    for (const character of draft.character_prompts) {
      if (character.name === name) {
        character.prompt = replace_outfit_tags(character.prompt, old_tags, new_tags);
      }
    }
  }
  wardrobe.value = {
    ...view,
    snapshot: [...view.snapshot.filter((item) => item.character_id !== to.character_id), to],
  };
}

/** Saves the corrected outfit on this reply. */
async function change_wearing(name: string, next: Wearing): Promise<void> {
  const previous = wearing_for(name);
  if (previous === null || state.value.status !== "ready") {
    return;
  }
  const token = load_token;
  wearing_error.value = null;
  show_wearing(name, previous, next);
  try {
    await props.service.set_wearing(state.value.location, next);
  } catch (error) {
    if (token === load_token) {
      show_wearing(name, next, previous);
      wearing_error.value = t("chat.dialog.outfit_failed", { reason: error_label(t, error) });
    }
  }
}

const selected = computed(() => drafts.value.filter((draft) => draft.selected));
const free_count = computed(
  () => selected.value.filter((draft) => draft.estimate?.opus_free === true).length,
);
const total_anlas = computed(() => {
  let total = 0;
  for (const draft of selected.value) {
    if (draft.estimate?.anlas === null || draft.estimate === null) {
      return null;
    }
    total += draft.estimate.anlas;
  }
  return total;
});

async function estimate(location: HostSwipeLocation, draft: SlotDraft): Promise<void> {
  try {
    const request = await props.service.preview_request(location, draft.slot_id, {
      positive_prompt: draft.positive_prompt,
      negative_prompt: draft.negative_prompt,
      character_prompts: draft.character_prompts,
      ...(draft.size === undefined ? {} : { size: draft.size }),
    });
    if (request.provider_id === "novelai") {
      draft.estimate = await props.novelai.estimate_cost(request);
    }
  } catch {
    draft.estimate = null;
  }
}

async function load(request: IllustrateRequest): Promise<void> {
  const token = (load_token += 1);
  state.value = { status: "analyzing" };
  drafts.value = [];
  wardrobe.value = null;
  submit_error.value = null;
  open_paragraphs.value = [];
  chosen.value = [];
  picker_open.value = false;
  add_error.value = null;
  wearing_error.value = null;
  try {
    const record = await props.service.analyze(request.message_id);
    const location = await props.service.active_location(request.message_id);
    const view = await props.service.wardrobe_view(location);
    const paragraphs =
      request.slot_id === null ? await props.service.open_paragraphs(location) : [];
    if (token !== load_token) {
      return;
    }
    drafts.value = record.slots
      .filter((slot) => request.slot_id === null || slot.slot_id === request.slot_id)
      .map((slot) => to_draft(slot, request.slot_id !== null || slot.image_ids.length === 0));
    wardrobe.value = view;
    open_paragraphs.value = paragraphs;
    state.value = { status: "ready", location };
    await Promise.all(drafts.value.map((draft) => estimate(location, draft)));
  } catch (error) {
    if (token !== load_token) {
      return;
    }
    state.value = {
      status: "failed",
      message: error_label(t, error),
      excerpt: error instanceof AnalysisParseError ? error.excerpt : null,
    };
  }
}

watch(
  () => props.request,
  (request) => {
    if (request !== null) {
      void load(request);
    }
  },
  { immediate: true },
);

async function add_chosen(): Promise<void> {
  const current = state.value;
  if (current.status !== "ready" || chosen.value.length === 0) {
    return;
  }
  adding.value = true;
  add_error.value = null;
  try {
    const slots = await props.service.add_paragraphs(current.location, chosen.value);
    const added = slots.map((slot) => to_draft(slot, true));
    drafts.value = [...drafts.value, ...added];
    const taken = new Set(slots.map((slot) => slot.paragraph));
    open_paragraphs.value = open_paragraphs.value.filter(
      (paragraph) => !taken.has(paragraph.index),
    );
    chosen.value = [];
    picker_open.value = false;
    await Promise.all(
      drafts.value.slice(-added.length).map((draft) => estimate(current.location, draft)),
    );
  } catch (error) {
    add_error.value = error_label(t, error);
  } finally {
    adding.value = false;
  }
}

async function confirm(): Promise<void> {
  const current = state.value;
  if (current.status !== "ready") {
    return;
  }
  submitting.value = true;
  submit_error.value = null;
  const total = selected.value.length;
  let submitted = 0;
  try {
    for (const draft of selected.value) {
      await props.service.generate(current.location, draft.slot_id, {
        positive_prompt: draft.positive_prompt,
        negative_prompt: draft.negative_prompt,
        character_prompts: draft.character_prompts.filter(
          (character) => character.prompt.trim() !== "",
        ),
        ...(draft.size === undefined ? {} : { size: draft.size }),
      });
      draft.selected = false;
      submitted += 1;
    }
    emit("close");
  } catch (error) {
    submit_error.value = t("chat.dialog.submit_partial", {
      submitted,
      total,
      reason: error_label(t, error),
    });
  } finally {
    submitting.value = false;
  }
}

function estimate_label(draft: SlotDraft): string {
  if (draft.estimate === null) {
    return "";
  }
  if (draft.estimate.opus_free) {
    return t("chat.dialog.cost_free");
  }
  return draft.estimate.anlas === null
    ? t("chat.dialog.cost_rejected")
    : t("chat.dialog.cost_anlas", { anlas: draft.estimate.anlas });
}

function estimate_badge_class(draft: SlotDraft): string {
  if (draft.estimate?.opus_free) {
    return "iw-badge iw-badge--success iw-badge--pill";
  }
  if (draft.estimate?.anlas === null) {
    return "iw-badge iw-badge--error iw-badge--pill";
  }
  return "iw-badge iw-badge--accent iw-badge--pill";
}

function update_open(open: boolean): void {
  if (!open) {
    if (state.value.status === "analyzing" && props.request !== null) {
      props.service.cancel_analysis(props.request.message_id);
    }
    emit("close");
  }
}
</script>

<template>
  <AppDialog
    :open="request !== null"
    :title="t('chat.dialog.title')"
    :close-label="t('chat.dialog.close')"
    size="lg"
    @update:open="update_open"
  >
    <div class="iw-stack">
      <StateSurface v-if="state.status === 'analyzing'" status="loading" min-height="180px" />

      <div v-else-if="state.status === 'failed'" class="iw-card iw-card--tinted">
        <div class="iw-card-body">
          <p class="iw-field-error m-0" role="alert">{{ state.message }}</p>
          <template v-if="state.excerpt !== null">
            <p class="iw-hint m-0">{{ t("chat.dialog.parse_failed_hint") }}</p>
            <pre
              class="iw-mono m-0 max-h-[180px] overflow-auto whitespace-pre-wrap rounded-[10px] bg-[var(--iw-sunken)] p-3 text-[12px] text-[var(--iw-text-secondary)]"
              >{{ state.excerpt }}</pre>
          </template>
        </div>
      </div>

      <template v-else>
        <p v-if="drafts.length === 0" class="iw-hint m-0 py-4 text-center">
          {{ t("chat.dialog.no_slots") }}
        </p>

        <section
          v-for="draft in drafts"
          :key="draft.slot_id"
          class="iw-card iw-card--tinted transition-opacity"
          :class="!draft.selected && 'opacity-65'"
        >
          <div class="iw-card-body">
            <div class="iw-row iw-row--between">
              <AppCheckbox v-model="draft.selected" :label="draft.scene" />
              <div class="iw-row">
                <div v-if="available_sizes.length > 0" class="min-w-[152px]">
                  <AppSelect
                    size="sm"
                    :model-value="size_key_of(draft.size)"
                    :options="size_select_options"
                    :placeholder="t('chat.dialog.size_label')"
                    :aria-label="t('chat.dialog.size_label')"
                    @update:model-value="(value) => change_draft_size(draft, value)"
                  />
                </div>
                <span v-if="draft.estimate !== null" :class="estimate_badge_class(draft)">
                  {{ estimate_label(draft) }}
                </span>
              </div>
            </div>

            <blockquote
              class="m-0 rounded-r-[10px] border-l-[3px] border-[var(--iw-accent)] bg-[var(--iw-surface)] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--iw-text-secondary)]"
            >
              {{ draft.anchor }}
            </blockquote>

            <PromptField
              v-model="draft.positive_prompt"
              :label="
                draft.character_prompts.length > 0
                  ? t('chat.dialog.base_prompt')
                  : t('chat.dialog.positive_prompt')
              "
              :translator="translator"
            />
            <div class="flex justify-end -mt-1.5">
              <PromptTagChips :port="promptTags" kind="quality" />
            </div>

            <template v-for="character in draft.character_prompts" :key="character.name">
              <OutfitPicker
                v-for="view in outfit_views(character.name)"
                :key="view.character.id"
                :character="view.character"
                :wearing="view.wearing"
                :outfits="view.outfits"
                @change="(next) => void change_wearing(character.name, next)"
              />
              <PromptField
                v-model="character.prompt"
                :label="t('chat.dialog.character_prompt', { name: character.name })"
                :translator="translator"
                data-testid="character-prompt"
              />
            </template>

            <PromptField
              v-model="draft.negative_prompt"
              :label="t('chat.dialog.negative_prompt')"
              :translator="translator"
            />
            <div class="flex justify-end -mt-1.5">
              <PromptTagChips :port="promptTags" kind="undesired_content" />
            </div>
          </div>
        </section>

        <AppCollapsible
          v-if="open_paragraphs.length > 0"
          v-model:open="picker_open"
          :title="t('chat.dialog.pick_paragraphs', { count: open_paragraphs.length })"
          :subtitle="t('chat.dialog.pick_paragraphs_hint')"
          data-testid="pick-paragraphs"
        >
          <div class="iw-stack iw-stack--xs max-h-[240px] overflow-y-auto">
            <div
              v-for="paragraph in open_paragraphs"
              :key="paragraph.index"
              class="rounded-[10px] border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3 py-2"
            >
              <AppCheckbox
                :model-value="chosen.includes(paragraph.index)"
                :label="paragraph_label(paragraph)"
                @update:model-value="(on) => toggle_paragraph(paragraph.index, on === true)"
              />
            </div>
          </div>
          <p v-if="add_error !== null" class="iw-field-error m-0" role="alert">{{ add_error }}</p>
          <div class="flex justify-end">
            <AppButton
              variant="soft"
              size="sm"
              :icon="Sparkles"
              :label="t('chat.dialog.add_paragraphs', { count: chosen.length })"
              :pending="adding"
              :disabled="chosen.length === 0"
              data-testid="add-paragraphs"
              @click="add_chosen"
            />
          </div>
        </AppCollapsible>

        <p v-if="wearing_error !== null" class="iw-field-error m-0" role="alert">
          {{ wearing_error }}
        </p>
        <p v-if="submit_error !== null" class="iw-field-error m-0" role="alert">
          {{ submit_error }}
        </p>
      </template>
    </div>

    <template v-if="state.status === 'failed'" #footer>
      <div class="flex w-full items-center justify-end gap-2.5">
        <AppButton variant="ghost" :label="t('chat.dialog.cancel')" @click="emit('close')" />
        <AppButton
          variant="primary"
          :label="t('chat.dialog.retry')"
          @click="request !== null && load(request)"
        />
      </div>
    </template>

    <template v-else-if="state.status === 'ready'" #footer>
      <div class="flex w-full flex-wrap items-center justify-between gap-3">
        <div class="iw-row">
          <span
            v-if="free_count > 0 && selected.length > 0"
            class="iw-badge iw-badge--success iw-badge--pill"
          >
            {{ t("chat.dialog.cost_free") }} × {{ free_count }}
          </span>
          <span
            v-if="total_anlas !== null && selected.length > 0"
            class="iw-badge iw-badge--accent iw-badge--pill iw-num"
          >
            {{ t("chat.dialog.total_anlas", { anlas: total_anlas }) }}
          </span>
        </div>

        <div class="iw-row">
          <AppButton variant="ghost" :label="t('chat.dialog.cancel')" @click="emit('close')" />
          <AppButton
            variant="primary"
            :icon="Sparkles"
            :label="t('chat.dialog.confirm', { count: selected.length })"
            :pending="submitting"
            :disabled="selected.length === 0"
            @click="confirm"
          />
        </div>
      </div>
    </template>
  </AppDialog>
</template>
