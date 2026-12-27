<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Plus, Trash2 } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import StateSurface from "../../components/StateSurface.vue";
import { drop_undefined } from "../../components/_prop_utils.js";
import { PageHeader, SectionCard, SplitWorkspace } from "../../components/layout/index.js";
import type { PromptPresetDraft, PromptRegexRule } from "../../contracts/ui_capabilities.js";
import type { CommandState, StudioState } from "../../contracts/view_models.js";
import { error_label } from "../../error_label.js";
import { DISCARD_HOST_KEY } from "../assets/discard_guard.js";
import { try_assets_store, try_toast_store } from "../assets/store_helpers.js";
import PresetBrowser from "./PresetBrowser.vue";
import PromptBuilder from "./PromptBuilder.vue";
import RegexRules from "./RegexRules.vue";
import ReplacementRules from "./ReplacementRules.vue";
import { use_double_click_guard } from "./use_double_click_guard.js";

const props = defineProps<{
  readonly state: StudioState;
  readonly testRegex: (rule: PromptRegexRule, sampleText: string) => Promise<string>;
}>();

const emit = defineEmits<{
  "select-preset": [presetId: Uuid];
  "new-preset": [];
  "duplicate-preset": [presetId: Uuid, displayName: string];
  "bulk-delete-presets": [presetIds: Uuid[]];
  "update-draft": [patch: Partial<PromptPresetDraft>];
  save: [draft: PromptPresetDraft];
}>();

const { t } = useI18n();
const assets_store = try_assets_store();

const detail_open = ref(props.state.prompt.draft !== null);
const pending_action = ref<(() => void) | null>(null);
const name_error = ref<string | null>(null);
const regex_test_results = ref<Record<string, CommandState<string>>>({});

const { locked: copy_locked, run: run_copy } = use_double_click_guard();
const header_locked = computed(
  () => copy_locked.value || assets_store?.duplicating_preset === true,
);

const baseline = computed(() => assets_store?.preset_baseline ?? null);
const load_error = computed(() => assets_store?.preset_load_error ?? null);
/** Changes when another preset is opened, so editors do not keep the last one's undo history. */
const session = computed(() => assets_store?.preset_session ?? 0);

const is_dirty = computed(
  () =>
    props.state.prompt.draft !== null &&
    baseline.value !== null &&
    JSON.stringify(props.state.prompt.draft) !== JSON.stringify(baseline.value),
);

/** A preset that was never saved has no saved state to show. */
const badge = computed(() => {
  if (props.state.prompt.draft === null) {
    return null;
  }
  if (is_dirty.value) {
    return { label: t("assets.unsaved_badge"), variant: "iw-badge--warning" };
  }
  return props.state.prompt.draft.id === null
    ? null
    : { label: t("assets.saved_badge"), variant: "iw-badge--success" };
});

const save_error = computed(() => {
  const command = props.state.prompt.save_command;
  return command.status === "error" ? error_label(t, command.failure.code) : null;
});

watch(session, () => {
  regex_test_results.value = {};
  name_error.value = null;
});

/** On a phone a deleted preset leaves an empty page, so the list takes over. */
watch(
  () => props.state.prompt.draft === null && load_error.value === null,
  (closed) => {
    if (closed) {
      detail_open.value = false;
    }
  },
);

/** Runs an action that replaces the open draft, asking first when that would lose edits. */
function leave_draft(action: () => void): void {
  if (is_dirty.value) {
    pending_action.value = action;
  } else {
    action();
  }
}

const discard_host = inject(DISCARD_HOST_KEY, null);
if (discard_host !== null) {
  onBeforeUnmount(discard_host.attach(leave_draft));
}

function request_select(preset_id: Uuid): void {
  if (is_dirty.value && props.state.prompt.draft?.id === preset_id) {
    detail_open.value = true;
    return;
  }
  leave_draft(() => {
    detail_open.value = true;
    emit("select-preset", preset_id);
  });
}

function request_new_preset(): void {
  leave_draft(() => {
    detail_open.value = true;
    emit("new-preset");
  });
}

function request_duplicate(source: PromptPresetDraft): void {
  const { id } = source;
  if (id === null || header_locked.value) {
    return;
  }
  const name = (baseline.value ?? source).display_name;
  leave_draft(() => {
    void run_copy(() => {
      emit("duplicate-preset", id, t("common.labels.copy_name", { name }));
    });
  });
}

function confirm_discard(): void {
  const action = pending_action.value;
  pending_action.value = null;
  action?.();
}

function discard_edits(): void {
  if (baseline.value !== null) {
    name_error.value = null;
    emit("update-draft", { ...baseline.value });
  }
}

function rename(display_name: string): void {
  name_error.value = null;
  emit("update-draft", { display_name });
}

function update_draft(patch: Partial<PromptPresetDraft>): void {
  emit("update-draft", patch);
}

function handle_save(): void {
  const { draft } = props.state.prompt;
  if (draft === null) {
    return;
  }
  if (draft.display_name.trim() === "") {
    name_error.value = t("errors.validation_required");
    return;
  }
  name_error.value = null;
  emit("save", draft);
}

watch(
  () => props.state.prompt.save_command,
  (command) => {
    if (command.status === "success") {
      try_toast_store()?.success(t("common.actions.save"), t("status.success"));
    }
  },
);

async function run_regex_test(rule: PromptRegexRule, sample_text: string): Promise<void> {
  regex_test_results.value = { ...regex_test_results.value, [rule.id]: { status: "pending" } };
  try {
    const result = await props.testRegex(rule, sample_text);
    regex_test_results.value = {
      ...regex_test_results.value,
      [rule.id]: { status: "success", result },
    };
  } catch (error) {
    const code =
      error instanceof Error && "code" in error && typeof error.code === "string"
        ? error.code
        : "command_failed";
    regex_test_results.value = {
      ...regex_test_results.value,
      [rule.id]: { status: "error", failure: { code } },
    };
  }
}

const editor_title = computed(
  () =>
    props.state.prompt.draft?.display_name.trim() || t("prompt.preset_browser.new_preset_action"),
);
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="detail_open"
    mode="drawer"
    rail-width="wide"
    :detail-title="editor_title"
    :back-label="t('common.actions.back')"
    :rail-aria-label="t('prompt.preset_browser.title')"
    data-testid="prompt-view"
  >
    <template #rail>
      <PresetBrowser
        :presets="props.state.prompt.presets"
        :selected-preset-id="props.state.prompt.selected_preset_id"
        :loading="props.state.loading.has('prompt_presets')"
        :has-error="props.state.failures.has('prompt_presets')"
        @select="request_select"
        @new-preset="request_new_preset"
        @bulk-delete="(ids) => emit('bulk-delete-presets', ids)"
      />
    </template>

    <div class="iw-main-inner">
      <StateSurface
        :status="props.state.prompt.draft ? 'ready' : load_error !== null ? 'error' : 'empty'"
        :error-message="load_error === null ? '' : error_label(t, load_error)"
        :empty-title="
          props.state.prompt.presets.length === 0
            ? t('prompt.preset_browser.empty_title')
            : t('prompt.preset_browser.select_title')
        "
        :empty-message="
          props.state.prompt.presets.length === 0
            ? t('prompt.preset_browser.empty_description')
            : t('prompt.preset_browser.select_description')
        "
        min-height="220px"
      >
        <template #action>
          <AppButton
            :label="t('prompt.preset_browser.new_preset_action')"
            :icon="Plus"
            variant="primary"
            @click="request_new_preset"
          />
        </template>

        <div v-if="props.state.prompt.draft" :key="session" class="iw-stack">
          <PageHeader
            :title="editor_title"
            :badge="props.state.prompt.draft.group || t('prompt.preset_browser.ungrouped_label')"
          >
            <template #actions>
              <AppButton
                v-if="props.state.prompt.draft.id !== null"
                :label="t('assets.duplicate_action')"
                :icon="Copy"
                size="sm"
                :disabled="header_locked"
                data-testid="duplicate-preset"
                @click="request_duplicate(props.state.prompt.draft)"
              />
              <AppButton
                v-if="props.state.prompt.draft.id !== null"
                :label="t('common.actions.delete')"
                :icon="Trash2"
                variant="destructive"
                size="sm"
                :disabled="header_locked"
                data-testid="delete-preset"
                @click="emit('bulk-delete-presets', [props.state.prompt.draft.id])"
              />
            </template>
          </PageHeader>

          <SectionCard :title="t('prompt.builder.title')">
            <div class="iw-grid-2">
              <FieldGroup :label="t('common.labels.name')" :error="name_error" required>
                <template #default="{ fieldId, describedBy, invalid }">
                  <AppInput
                    :id="fieldId"
                    :model-value="props.state.prompt.draft.display_name"
                    :placeholder="t('common.labels.name')"
                    :invalid="invalid"
                    v-bind="drop_undefined({ describedBy })"
                    data-testid="preset-name-input"
                    @update:model-value="rename"
                  />
                </template>
              </FieldGroup>

              <FieldGroup :label="t('prompt.preset_browser.group_label')">
                <template #default="{ fieldId }">
                  <AppInput
                    :id="fieldId"
                    :model-value="props.state.prompt.draft.group ?? ''"
                    :placeholder="t('prompt.preset_browser.group_placeholder')"
                    data-testid="preset-group-input"
                    @update:model-value="
                      (val) => update_draft({ group: val.trim() === '' ? null : val })
                    "
                  />
                </template>
              </FieldGroup>
            </div>

            <PromptBuilder
              :fixed-positive-prompt="props.state.prompt.draft.fixed_positive_prompt"
              :fixed-negative-prompt="props.state.prompt.draft.fixed_negative_prompt"
              @update:fixed-positive-prompt="
                (value) => update_draft({ fixed_positive_prompt: value })
              "
              @update:fixed-negative-prompt="
                (value) => update_draft({ fixed_negative_prompt: value })
              "
            />
          </SectionCard>

          <ReplacementRules
            :rules="props.state.prompt.draft.replacement_rules"
            @update:rules="(rules) => update_draft({ replacement_rules: rules })"
          />

          <RegexRules
            :rules="props.state.prompt.draft.regex_rules"
            :replacement-rules="props.state.prompt.draft.replacement_rules"
            :test-results="regex_test_results"
            @update:rules="(rules) => update_draft({ regex_rules: rules })"
            @test="run_regex_test"
          />
        </div>
      </StateSurface>
    </div>

    <template v-if="props.state.prompt.draft" #dock>
      <div class="iw-row">
        <span v-if="badge !== null" class="iw-badge iw-badge--pill" :class="badge.variant">
          {{ badge.label }}
        </span>
        <span
          v-if="save_error !== null"
          class="iw-field-error"
          role="alert"
          data-testid="preset-save-error"
        >
          {{ save_error }}
        </span>
      </div>
      <div class="iw-row">
        <AppButton
          :label="t('assets.discard_action')"
          variant="ghost"
          size="sm"
          :disabled="!is_dirty"
          @click="discard_edits"
        />
        <AppButton
          :label="t('common.actions.save')"
          :icon="Check"
          variant="primary"
          size="sm"
          :pending="props.state.prompt.save_command.status === 'pending'"
          data-testid="save-preset"
          @click="handle_save"
        />
      </div>
    </template>
  </SplitWorkspace>

  <ConfirmDialog
    :open="pending_action !== null"
    :title="t('confirmations.discard_unsaved.title')"
    :description="t('confirmations.discard_unsaved.description')"
    :confirm-label="t('confirmations.discard_unsaved.discard_action')"
    :cancel-label="t('confirmations.discard_unsaved.stay_action')"
    @update:open="(open) => (pending_action = open ? pending_action : null)"
    @confirm="confirm_discard"
  />
</template>
