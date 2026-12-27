<script setup lang="ts">
import type { Uuid } from "@tavern-canvas/contracts";
import { Check, Copy, Plus, Trash2 } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import StateSurface from "../../components/StateSurface.vue";
import { PageHeader, SectionCard, SplitWorkspace } from "../../components/layout/index.js";
import type { PromptPresetDraft, PromptRegexRule } from "../../contracts/ui_capabilities.js";
import type { CommandState, StudioState } from "../../contracts/view_models.js";
import { try_toast_store } from "../assets/store_helpers.js";
import PresetBrowser from "./PresetBrowser.vue";
import PromptBuilder from "./PromptBuilder.vue";
import RegexRules from "./RegexRules.vue";
import ReplacementRules from "./ReplacementRules.vue";

const props = defineProps<{
  readonly state: StudioState;
  readonly testRegex: (rule: PromptRegexRule, sampleText: string) => Promise<string>;
}>();

const emit = defineEmits<{
  "select-preset": [presetId: Uuid];
  "new-preset": [];
  "duplicate-preset": [presetId: Uuid];
  "bulk-delete-presets": [presetIds: Uuid[]];
  "update-draft": [patch: Partial<PromptPresetDraft>];
  save: [draft: PromptPresetDraft];
}>();

const { t } = useI18n();

const detail_open = ref(props.state.prompt.draft !== null);
const saved_snapshot = ref<PromptPresetDraft | null>(null);
const awaiting_baseline = ref(false);
const pending_action = ref<{ kind: "select"; presetId: Uuid } | { kind: "new" } | null>(null);
const regex_test_results = ref<Record<string, CommandState<string>>>({});

function snapshot_key(draft: PromptPresetDraft | null): string {
  return draft ? JSON.stringify(draft) : "";
}

const is_dirty = computed(
  () =>
    props.state.prompt.draft !== null &&
    saved_snapshot.value !== null &&
    snapshot_key(props.state.prompt.draft) !== snapshot_key(saved_snapshot.value),
);

watch(
  () => props.state.prompt.draft,
  (draft) => {
    const needs_baseline = awaiting_baseline.value || saved_snapshot.value === null;
    if (needs_baseline && draft) {
      saved_snapshot.value = draft;
      awaiting_baseline.value = false;
      regex_test_results.value = {};
    }
    if (draft === null) {
      saved_snapshot.value = null;
    }
  },
  { immediate: true },
);

function request_select(preset_id: Uuid): void {
  if (is_dirty.value) {
    pending_action.value = { kind: "select", presetId: preset_id };
    return;
  }
  awaiting_baseline.value = true;
  detail_open.value = true;
  emit("select-preset", preset_id);
}

function request_new_preset(): void {
  if (is_dirty.value) {
    pending_action.value = { kind: "new" };
    return;
  }
  awaiting_baseline.value = true;
  detail_open.value = true;
  emit("new-preset");
}

function confirm_discard(): void {
  const action = pending_action.value;
  pending_action.value = null;
  if (!action) {
    return;
  }
  awaiting_baseline.value = true;
  detail_open.value = true;
  if (action.kind === "select") {
    emit("select-preset", action.presetId);
  } else {
    emit("new-preset");
  }
}

function discard_edits(): void {
  if (saved_snapshot.value !== null) {
    emit("update-draft", {
      display_name: saved_snapshot.value.display_name,
      group: saved_snapshot.value.group,
      fixed_positive_prompt: saved_snapshot.value.fixed_positive_prompt,
      fixed_negative_prompt: saved_snapshot.value.fixed_negative_prompt,
      replacement_rules: [...saved_snapshot.value.replacement_rules],
      regex_rules: [...saved_snapshot.value.regex_rules],
    });
  }
}

function update_draft(patch: Partial<PromptPresetDraft>): void {
  emit("update-draft", patch);
}

function handle_save(): void {
  if (!props.state.prompt.draft) {
    return;
  }
  emit("save", props.state.prompt.draft);
}

watch(
  () => props.state.prompt.save_command,
  (command) => {
    if (command.status === "success") {
      try_toast_store()?.success(t("common.actions.save"), t("status.success"));
      saved_snapshot.value = null;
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

    <template #drawer-actions>
      <span
        v-if="props.state.prompt.draft"
        class="iw-badge iw-badge--pill"
        :class="is_dirty ? 'iw-badge--warning' : 'iw-badge--success'"
      >
        {{ is_dirty ? t("assets.unsaved_badge") : t("assets.saved_badge") }}
      </span>
    </template>

    <div class="iw-main-inner">
      <StateSurface
        :status="props.state.prompt.draft ? 'ready' : 'empty'"
        :empty-title="t('prompt.preset_browser.empty_title')"
        :empty-message="t('prompt.preset_browser.empty_description')"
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

        <div v-if="props.state.prompt.draft" class="iw-stack">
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
                data-testid="duplicate-preset"
                @click="emit('duplicate-preset', props.state.prompt.draft.id)"
              />
              <AppButton
                v-if="props.state.prompt.draft.id !== null"
                :label="t('common.actions.delete')"
                :icon="Trash2"
                variant="destructive"
                size="sm"
                data-testid="delete-preset"
                @click="emit('bulk-delete-presets', [props.state.prompt.draft.id])"
              />
            </template>
          </PageHeader>

          <SectionCard :title="t('prompt.builder.title')">
            <div class="iw-grid-2">
              <FieldGroup :label="t('common.labels.name')" required>
                <template #default="{ fieldId }">
                  <AppInput
                    :id="fieldId"
                    :model-value="props.state.prompt.draft.display_name"
                    :placeholder="t('common.labels.name')"
                    data-testid="preset-name-input"
                    @update:model-value="(val) => update_draft({ display_name: val })"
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
      <span
        class="iw-badge iw-badge--pill"
        :class="is_dirty ? 'iw-badge--warning' : 'iw-badge--success'"
      >
        {{ is_dirty ? t("assets.unsaved_badge") : t("assets.saved_badge") }}
      </span>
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
