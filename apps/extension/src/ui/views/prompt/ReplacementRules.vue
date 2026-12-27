<script setup lang="ts">
import { Plus, Trash2 } from "lucide-vue-next";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import StateSurface from "../../components/StateSurface.vue";
import { SectionCard } from "../../components/layout/index.js";
import type { PromptReplacementRule } from "../../contracts/ui_capabilities.js";

const props = defineProps<{
  readonly rules: readonly PromptReplacementRule[];
}>();

const emit = defineEmits<{
  "update:rules": [rules: PromptReplacementRule[]];
}>();

const { t } = useI18n();

/** The text as typed, shown until the field is left; rewriting it earlier would break an input method. */
const typing = ref<{ readonly rule_id: string; readonly text: string } | null>(null);

function split_triggers(text: string): string[] {
  return text
    .split(/[,，]/u)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function triggers_text(rule: PromptReplacementRule): string {
  const stored = rule.triggers.join(", ");
  return typing.value?.rule_id === rule.id &&
    split_triggers(typing.value.text).join(", ") === stored
    ? typing.value.text
    : stored;
}

function add_rule(): void {
  const next: PromptReplacementRule = { id: crypto.randomUUID(), triggers: [], replacement: "" };
  emit("update:rules", [...props.rules, next]);
}

function update_triggers(rule_id: string, text: string): void {
  typing.value = { rule_id, text };
  const triggers = split_triggers(text);
  emit(
    "update:rules",
    props.rules.map((rule) => (rule.id === rule_id ? { ...rule, triggers } : rule)),
  );
}

function update_replacement(rule_id: string, replacement: string): void {
  emit(
    "update:rules",
    props.rules.map((rule) => (rule.id === rule_id ? { ...rule, replacement } : rule)),
  );
}

function remove_rule(rule_id: string): void {
  emit(
    "update:rules",
    props.rules.filter((rule) => rule.id !== rule_id),
  );
}
</script>

<template>
  <SectionCard
    :title="`${t('prompt.replacement_rules.title')} (${props.rules.length})`"
    :subtitle="t('prompt.replacement_rules.empty_description')"
    data-testid="replacement-rules"
  >
    <template #header-action>
      <AppButton
        :label="t('prompt.replacement_rules.add_action')"
        :icon="Plus"
        variant="soft"
        size="sm"
        data-testid="add-replacement-rule"
        @click="add_rule"
      />
    </template>

    <StateSurface
      :status="props.rules.length === 0 ? 'empty' : 'ready'"
      :empty-title="t('prompt.replacement_rules.empty_title')"
      :empty-message="t('prompt.replacement_rules.empty_description')"
      min-height="80px"
    >
      <div class="iw-stack iw-stack--sm">
        <div
          v-for="(rule, index) in props.rules"
          :key="rule.id"
          class="iw-card iw-card--sunken p-4 gap-3"
          data-testid="replacement-rule-row"
        >
          <div class="iw-row iw-row--between">
            <span class="iw-badge">#{{ index + 1 }}</span>
            <span data-testid="remove-replacement-rule">
              <IconButton
                :icon="Trash2"
                size="sm"
                destructive
                :label="t('common.actions.delete')"
                @click="remove_rule(rule.id)"
              />
            </span>
          </div>

          <div class="iw-grid-2">
            <FieldGroup
              :label="t('prompt.replacement_rules.trigger_label')"
              :hint="t('prompt.replacement_rules.triggers_hint')"
            >
              <template #default="{ fieldId }">
                <AppInput
                  :id="fieldId"
                  :model-value="triggers_text(rule)"
                  :placeholder="t('prompt.replacement_rules.trigger_placeholder')"
                  size="sm"
                  data-testid="replacement-triggers-input"
                  @update:model-value="(val) => update_triggers(rule.id, val)"
                  @blur="typing = null"
                />
              </template>
            </FieldGroup>

            <FieldGroup :label="t('prompt.replacement_rules.replacement_label')">
              <template #default="{ fieldId }">
                <AppInput
                  :id="fieldId"
                  :model-value="rule.replacement"
                  :placeholder="t('prompt.replacement_rules.replacement_placeholder')"
                  size="sm"
                  class="iw-mono"
                  data-testid="replacement-value-input"
                  @update:model-value="(val) => update_replacement(rule.id, val)"
                />
              </template>
            </FieldGroup>
          </div>
        </div>
      </div>
    </StateSurface>
  </SectionCard>
</template>
