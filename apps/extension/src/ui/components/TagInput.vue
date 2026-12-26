<script setup lang="ts">
import PromptCodeEditor from "./editors/PromptCodeEditor.vue";

withDefaults(
  defineProps<{
    /** Comma-separated tags, the form asset payloads store them in. */
    readonly modelValue: string;
    readonly id?: string | undefined;
    readonly describedBy?: string | undefined;
  }>(),
  { id: undefined, describedBy: undefined },
);

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>

<template>
  <PromptCodeEditor
    :id="id"
    :model-value="modelValue"
    :described-by="describedBy"
    initial-view="chips"
    :allow-chips="true"
    :show-header="false"
    compact
    @update:model-value="(val) => emit('update:modelValue', val)"
  />
</template>
