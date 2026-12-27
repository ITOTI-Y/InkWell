<script setup lang="ts">
import { useI18n } from "vue-i18n";

import FieldGroup from "../../components/FieldGroup.vue";
import { PromptCodeEditor } from "../../components/editors/index.js";

const props = defineProps<{
  readonly fixedPositivePrompt: string;
  readonly fixedNegativePrompt: string;
}>();

const emit = defineEmits<{
  "update:fixedPositivePrompt": [value: string];
  "update:fixedNegativePrompt": [value: string];
}>();

const { t } = useI18n();
</script>

<template>
  <div class="iw-grid-2" data-testid="prompt-builder">
    <FieldGroup :label="t('prompt.fixed_prompts.positive_label')">
      <template #default="{ fieldId }">
        <div data-testid="fixed-positive-prompt">
          <PromptCodeEditor
            :id="fieldId"
            :model-value="props.fixedPositivePrompt"
            :aria-label="t('prompt.fixed_prompts.positive_label')"
            :placeholder="t('prompt.fixed_prompts.positive_placeholder')"
            :source-label="t('assets.source_mode')"
            :chips-label="t('assets.chips_mode')"
            compact
            @update:model-value="(val) => emit('update:fixedPositivePrompt', val)"
          />
        </div>
      </template>
    </FieldGroup>

    <FieldGroup :label="t('prompt.fixed_prompts.negative_label')">
      <template #default="{ fieldId }">
        <div data-testid="fixed-negative-prompt">
          <PromptCodeEditor
            :id="fieldId"
            :model-value="props.fixedNegativePrompt"
            :aria-label="t('prompt.fixed_prompts.negative_label')"
            :placeholder="t('prompt.fixed_prompts.negative_placeholder')"
            :source-label="t('assets.source_mode')"
            :chips-label="t('assets.chips_mode')"
            compact
            @update:model-value="(val) => emit('update:fixedNegativePrompt', val)"
          />
        </div>
      </template>
    </FieldGroup>
  </div>
</template>
