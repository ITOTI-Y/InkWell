<script setup lang="ts">
import { Pencil, RefreshCw, Trash2 } from "lucide-vue-next";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

import type { OpeningEntry } from "../../../modules/opening/opening_model.js";
import AppButton from "../../components/AppButton.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";

const props = defineProps<{
  readonly entry: OpeningEntry;
  readonly rewriting: boolean;
  readonly disabled: boolean;
  /** Opens in edit mode, for an entry the user just added. */
  readonly editing?: boolean;
}>();

const emit = defineEmits<{
  save: [entry: OpeningEntry];
  remove: [];
  rewrite: [];
  cancel: [];
}>();

const { t } = useI18n();

const editing = ref(props.editing);
const title = ref("");
const constant = ref(false);
const keys = ref("");
const content = ref("");

function open_editor(): void {
  title.value = props.entry.title;
  constant.value = props.entry.constant;
  keys.value = props.entry.keys.join(", ");
  content.value = props.entry.content;
  editing.value = true;
}

if (editing.value) {
  open_editor();
}

function save(): void {
  const key_list = [
    ...new Set(
      keys.value
        .split(/[,，、]/u)
        .map((key) => key.trim())
        .filter((key) => key !== ""),
    ),
  ];
  emit("save", {
    id: props.entry.id,
    title: title.value.trim(),
    constant: constant.value,
    keys: constant.value ? [] : key_list.slice(0, 12),
    content: content.value.trim(),
  });
  editing.value = false;
}

function cancel(): void {
  editing.value = false;
  emit("cancel");
}
</script>

<template>
  <div v-if="editing" class="iw-card iw-card--sunken !p-4 iw-stack iw-stack--sm">
    <FieldGroup :label="t('opening.entry.title_label')">
      <template #default="{ fieldId }">
        <input :id="fieldId" v-model="title" class="iw-input" maxlength="120" />
      </template>
    </FieldGroup>

    <AppSwitch
      v-model="constant"
      :label="t('opening.entry.constant_label')"
      :description="t('opening.entry.constant_hint')"
    />

    <FieldGroup
      v-if="!constant"
      :label="t('opening.entry.keys_label')"
      :hint="t('opening.entry.keys_hint')"
    >
      <template #default="{ fieldId, describedBy }">
        <input :id="fieldId" v-model="keys" class="iw-input" :aria-describedby="describedBy" />
      </template>
    </FieldGroup>

    <FieldGroup :label="t('opening.entry.content_label')">
      <template #default="{ fieldId }">
        <textarea :id="fieldId" v-model="content" class="iw-textarea" maxlength="8000" />
      </template>
    </FieldGroup>

    <div class="iw-row justify-end gap-2">
      <AppButton :label="t('common.actions.cancel')" variant="ghost" size="sm" @click="cancel" />
      <AppButton
        :label="t('common.actions.save')"
        variant="primary"
        size="sm"
        :disabled="title.trim() === '' || content.trim() === ''"
        @click="save"
      />
    </div>
  </div>

  <article v-else class="iw-card iw-card--sunken !p-4 iw-stack iw-stack--xs">
    <div class="iw-row iw-row--between">
      <div class="iw-row flex-wrap gap-1.5 min-w-0">
        <strong class="text-sm font-semibold text-[var(--iw-text)]">{{ entry.title }}</strong>
        <span class="iw-badge" :class="entry.constant && 'iw-badge--accent'">
          {{ entry.constant ? t("opening.entry.constant") : t("opening.entry.keyword") }}
        </span>
      </div>

      <div class="iw-row gap-1 shrink-0">
        <IconButton
          :icon="RefreshCw"
          :label="t('opening.entry.rewrite')"
          size="sm"
          :disabled="disabled || rewriting"
          @click="emit('rewrite')"
        />
        <IconButton
          :icon="Pencil"
          :label="t('opening.entry.edit')"
          size="sm"
          :disabled="disabled"
          @click="open_editor"
        />
        <IconButton
          :icon="Trash2"
          :label="t('opening.entry.remove')"
          size="sm"
          destructive
          :disabled="disabled"
          @click="emit('remove')"
        />
      </div>
    </div>

    <div v-if="!entry.constant && entry.keys.length > 0" class="iw-row flex-wrap gap-1.5">
      <span class="text-xs text-[var(--iw-text-muted)]">{{ t("opening.entry.keys_label") }}</span>
      <span v-for="key in entry.keys" :key="key" class="iw-badge">{{ key }}</span>
    </div>

    <p v-if="rewriting" class="iw-hint m-0" role="status">{{ t("opening.status.rewriting") }}</p>

    <p class="m-0 text-[13px] text-[var(--iw-text-secondary)] leading-relaxed whitespace-pre-wrap">
      {{ entry.content }}
    </p>
  </article>
</template>
