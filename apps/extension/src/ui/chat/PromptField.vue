<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import { PromptCodeEditor } from "../components/editors/index.js";

const props = withDefaults(
  defineProps<{
    readonly modelValue: string;
    readonly label: string;
    readonly translator: PromptTranslator | null;
    readonly placeholder?: string | undefined;
    readonly compact?: boolean;
  }>(),
  {
    placeholder: undefined,
    compact: true,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const { t } = useI18n();
const preparing = ref(false);

const tracked_translator = computed<PromptTranslator | null>(() => {
  const source = props.translator;
  if (source === null) {
    return null;
  }
  return {
    prepare: () => source.prepare(),
    to_tags: (prompt) => source.to_tags(prompt),
    read_in_chinese: (prompt) => source.read_in_chinese(prompt),
    async suggest(query) {
      const results = await source.suggest(query);
      preparing.value = results === null;
      return results;
    },
  };
});
</script>

<template>
  <div class="iw-field">
    <PromptCodeEditor
      :model-value="modelValue"
      :label="label"
      :placeholder="placeholder"
      :compact="compact"
      mode="danbooru"
      :allow-chips="true"
      :show-translate="true"
      :show-reading="true"
      :translator="tracked_translator"
      :source-label="t('chat.dialog.editor_source')"
      :chips-label="t('chat.dialog.editor_chips')"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <p v-if="preparing" class="iw-hint" data-testid="vocabulary-preparing">
      {{ t("chat.dialog.vocabulary_preparing") }}
    </p>
  </div>
</template>
