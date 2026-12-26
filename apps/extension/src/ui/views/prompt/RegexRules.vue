<script setup lang="ts">
import { Play, Plus, Trash2 } from "lucide-vue-next";
import { computed, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import StateSurface from "../../components/StateSurface.vue";
import { RegexCodeEditor } from "../../components/editors/index.js";
import { SectionCard } from "../../components/layout/index.js";
import type { PromptRegexRule, PromptReplacementRule } from "../../contracts/ui_capabilities.js";
import type { CommandState } from "../../contracts/view_models.js";

const props = withDefaults(
  defineProps<{
    readonly rules: readonly PromptRegexRule[];
    readonly replacementRules?: readonly PromptReplacementRule[];
    readonly testResults: Readonly<Record<string, CommandState<string>>>;
  }>(),
  {
    replacementRules: () => [],
  },
);

const emit = defineEmits<{
  "update:rules": [rules: PromptRegexRule[]];
  test: [rule: PromptRegexRule, sampleText: string];
}>();

const { t } = useI18n();
const sample_text_by_rule = reactive<Record<string, string>>({});
const live_sample = ref("");

function pattern_error(rule: PromptRegexRule): string | null {
  if (!rule.pattern) {
    return null;
  }
  try {
    const validity_check = new RegExp(rule.pattern, rule.flags);
    void validity_check;
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return t("prompt.regex_rules.invalid_pattern", { message });
  }
}

function add_rule(): void {
  const next: PromptRegexRule = {
    id: crypto.randomUUID(),
    pattern: "",
    flags: "",
    replacement: "",
  };
  emit("update:rules", [...props.rules, next]);
}

function update_rule(rule_id: string, patch: Partial<PromptRegexRule>): void {
  emit(
    "update:rules",
    props.rules.map((rule) => (rule.id === rule_id ? { ...rule, ...patch } : rule)),
  );
}

function remove_rule(rule_id: string): void {
  emit(
    "update:rules",
    props.rules.filter((rule) => rule.id !== rule_id),
  );
}

function run_test(rule: PromptRegexRule): void {
  emit("test", rule, sample_text_by_rule[rule.id] ?? "");
}

function test_result_text(rule_id: string): string | null {
  const result = props.testResults[rule_id];
  return result?.status === "success" ? result.result : null;
}

const live_pipeline_result = computed(() => {
  let output = live_sample.value;
  const errors: string[] = [];

  for (const rule of props.replacementRules) {
    for (const trigger of rule.triggers) {
      const needle = trigger.trim();
      if (needle !== "" && output.includes(needle)) {
        output = output.split(needle).join(rule.replacement);
      }
    }
  }

  for (const rule of props.rules) {
    if (!rule.pattern) {
      continue;
    }
    try {
      const regex = new RegExp(rule.pattern, rule.flags);
      output = output.replace(regex, rule.replacement);
    } catch (cause) {
      errors.push(cause instanceof Error ? cause.message : String(cause));
    }
  }

  return { output, errors };
});
</script>

<template>
  <SectionCard
    :title="`${t('prompt.regex_rules.title')} (${props.rules.length})`"
    :subtitle="t('prompt.regex_rules.empty_description')"
    data-testid="regex-rules"
  >
    <template #header-action>
      <AppButton
        :label="t('prompt.regex_rules.add_action')"
        :icon="Plus"
        variant="soft"
        size="sm"
        data-testid="add-regex-rule"
        @click="add_rule"
      />
    </template>

    <StateSurface
      :status="props.rules.length === 0 ? 'empty' : 'ready'"
      :empty-title="t('prompt.regex_rules.empty_title')"
      :empty-message="t('prompt.regex_rules.empty_description')"
      min-height="80px"
    >
      <div class="iw-stack iw-stack--sm">
        <div
          v-for="(rule, index) in props.rules"
          :key="rule.id"
          class="iw-card iw-card--sunken p-4 gap-3"
          data-testid="regex-rule-row"
        >
          <div class="iw-row iw-row--between">
            <span class="iw-badge iw-badge--accent">#{{ index + 1 }}</span>
            <span data-testid="remove-regex-rule">
              <IconButton
                :icon="Trash2"
                size="sm"
                destructive
                :label="t('common.actions.delete')"
                @click="remove_rule(rule.id)"
              />
            </span>
          </div>

          <div data-testid="regex-pattern-input">
            <RegexCodeEditor
              :model-value="rule.pattern"
              :flags="rule.flags"
              :label="t('prompt.regex_rules.pattern_label')"
              :placeholder="t('prompt.regex_rules.pattern_placeholder')"
              @update:model-value="(pattern) => update_rule(rule.id, { pattern })"
            />
          </div>

          <div class="iw-grid-2">
            <FieldGroup :label="t('prompt.regex_rules.flags_label')">
              <template #default="{ fieldId }">
                <AppInput
                  :id="fieldId"
                  :model-value="rule.flags"
                  size="sm"
                  class="iw-mono"
                  data-testid="regex-flags-input"
                  @update:model-value="(flags) => update_rule(rule.id, { flags })"
                />
              </template>
            </FieldGroup>

            <FieldGroup :label="t('prompt.replacement_rules.replacement_label')">
              <template #default="{ fieldId }">
                <AppInput
                  :id="fieldId"
                  :model-value="rule.replacement"
                  size="sm"
                  class="iw-mono"
                  data-testid="regex-replacement-input"
                  @update:model-value="(replacement) => update_rule(rule.id, { replacement })"
                />
              </template>
            </FieldGroup>
          </div>

          <div class="iw-row items-end">
            <div class="flex-1 min-w-[200px]">
              <FieldGroup :label="t('prompt.regex_rules.test_input_label')">
                <template #default="{ fieldId }">
                  <AppInput
                    :id="fieldId"
                    :model-value="sample_text_by_rule[rule.id] ?? ''"
                    size="sm"
                    class="iw-mono"
                    data-testid="regex-test-input"
                    @update:model-value="(val) => (sample_text_by_rule[rule.id] = val)"
                  />
                </template>
              </FieldGroup>
            </div>
            <AppButton
              :label="t('prompt.regex_rules.test_action')"
              :icon="Play"
              size="sm"
              :disabled="Boolean(pattern_error(rule))"
              data-testid="regex-test-run"
              @click="run_test(rule)"
            />
          </div>

          <p
            v-if="props.testResults[rule.id]?.status === 'success'"
            class="rounded-[8px] border border-[var(--iw-border-soft)] bg-[var(--iw-surface)] px-3 py-2 iw-mono text-[12.5px] m-0"
            data-testid="regex-test-result"
          >
            {{ t("prompt.regex_rules.test_result_label") }}: {{ test_result_text(rule.id) }}
          </p>
          <p
            v-else-if="props.testResults[rule.id]?.status === 'error'"
            role="alert"
            class="iw-field-error m-0"
            data-testid="regex-test-error"
          >
            {{ t("errors.unexpected") }}
          </p>
        </div>
      </div>
    </StateSurface>

    <div
      class="rounded-[12px] border border-[var(--iw-border-soft)] bg-[var(--iw-raised)] p-4 flex flex-col gap-3 mt-1"
      data-testid="regex-live-tester"
    >
      <span class="iw-label">{{ t("prompt.regex_rules.live_tester_title") }}</span>
      <div class="iw-grid-2">
        <FieldGroup :label="t('prompt.regex_rules.live_input_label')">
          <template #default="{ fieldId }">
            <AppInput
              :id="fieldId"
              v-model="live_sample"
              multiline
              :rows="3"
              class="iw-mono"
              :placeholder="t('prompt.regex_rules.live_input_placeholder')"
              data-testid="regex-live-input"
            />
          </template>
        </FieldGroup>

        <FieldGroup :label="t('prompt.regex_rules.live_output_label')">
          <template #default>
            <div
              class="rounded-[10px] border border-[var(--iw-border-soft)] bg-[var(--iw-surface)] px-3.5 py-2.5 iw-mono text-[13px] min-h-[92px] whitespace-pre-wrap break-words"
              data-testid="regex-live-output"
            >
              {{ live_pipeline_result.output }}
            </div>
            <p
              v-if="live_pipeline_result.errors.length > 0"
              class="iw-field-error m-0"
              role="alert"
            >
              {{ live_pipeline_result.errors.join("; ") }}
            </p>
          </template>
        </FieldGroup>
      </div>
    </div>
  </SectionCard>
</template>
