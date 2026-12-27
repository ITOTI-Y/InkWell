<script setup lang="ts">
import { Sparkles } from "lucide-vue-next";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { OpeningBookEntry } from "../../../modules/opening/opening_host.js";
import {
  accept_slim,
  MAX_SLIM_RATIO,
  slim_request,
} from "../../../modules/world_info/slim_requests.js";
import { content_hash, type SlimEntry } from "../../../modules/world_info/slim_store.js";
import AppButton from "../../components/AppButton.vue";
import AppDialog from "../../components/AppDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import type { OpeningPort } from "../../contracts/opening_port.js";
import { error_label } from "../../error_label.js";

/**
 * One entry's original beside its condensed version: the condensed text can be written, generated,
 * edited, or removed so the original is sent again.
 */
const props = withDefaults(
  defineProps<{
    /** `null` closes the dialog. */
    readonly entry: OpeningBookEntry | null;
    readonly stored: SlimEntry | null;
    readonly port: OpeningPort | null;
    /** The user's requirements, sent with a generation; edits here are saved for every request. */
    readonly guidance: string;
    readonly maxRatio?: number;
    readonly customSlimTemplate?: string;
    /** Why the last save failed. */
    readonly saveError?: string | null;
  }>(),
  {
    maxRatio: MAX_SLIM_RATIO,
    customSlimTemplate: "",
    saveError: null,
  },
);

const emit = defineEmits<{
  close: [];
  save: [slim: string];
  remove: [];
  "set-guidance": [text: string];
}>();

const { t } = useI18n();

const draft = ref("");
const guidance_draft = ref("");
const running = ref<AbortController | null>(null);
const failure = ref<string | null>(null);

watch(
  () => props.entry,
  () => {
    running.value?.abort();
    running.value = null;
    failure.value = null;
    draft.value = props.stored?.slim ?? "";
    guidance_draft.value = props.guidance;
  },
  { immediate: true },
);

const original = computed(() => props.entry?.content.trim() ?? "");
const stale = computed(
  () =>
    props.entry !== null &&
    props.stored !== null &&
    props.stored.hash !== content_hash(props.entry.content),
);
const ratio = computed(() =>
  original.value === "" ? 0 : Math.round((draft.value.trim().length / original.value.length) * 100),
);
const passes = computed(
  () =>
    props.entry !== null &&
    accept_slim(
      {
        uid: props.entry.uid,
        name: props.entry.name,
        keys: props.entry.keys,
        content: props.entry.content,
      },
      draft.value,
      props.maxRatio,
    ),
);

async function generate(): Promise<void> {
  const entry = props.entry;
  const port = props.port;
  if (entry === null || port === null || running.value !== null) {
    return;
  }
  const controller = new AbortController();
  running.value = controller;
  failure.value = null;
  emit("set-guidance", guidance_draft.value);
  try {
    const { preamble, request } = slim_request(
      {
        uid: entry.uid,
        name: entry.name,
        keys: entry.keys,
        content: entry.content,
      },
      guidance_draft.value,
      {
        slim_max_ratio: props.maxRatio,
        ...(props.customSlimTemplate ? { custom_slim_template: props.customSlimTemplate } : {}),
      },
    );
    const slim = await port.request_lean(request, preamble, controller.signal);
    if (props.entry === entry) {
      draft.value = slim.trim();
    }
  } catch (caught) {
    if (!controller.signal.aborted) {
      failure.value = t("opening.errors.failed", { reason: error_label(t, caught) });
    }
  } finally {
    if (running.value === controller) {
      running.value = null;
    }
  }
}

function save(): void {
  emit("set-guidance", guidance_draft.value);
  emit("save", draft.value.trim());
}

function close(): void {
  running.value?.abort();
  emit("close");
}
</script>

<template>
  <AppDialog
    :open="entry !== null"
    :title="t('opening.books.slim_compare_title', { name: entry?.name ?? '' })"
    :close-label="t('common.actions.close')"
    wide
    @update:open="(value) => !value && close()"
  >
    <div v-if="entry !== null" class="iw-stack iw-stack--sm">
      <div class="iw-grid-2">
        <div class="iw-field">
          <div class="iw-row iw-row--between">
            <span class="iw-label">{{
              t("opening.books.slim_original", { n: original.length })
            }}</span>
            <span class="iw-badge iw-mono tc-tabular-nums">{{ original.length }}</span>
          </div>
          <textarea class="iw-textarea !min-h-[190px] flex-1" :value="original" readonly />
        </div>

        <div class="iw-field">
          <div class="iw-row iw-row--between">
            <span class="iw-label">
              {{ t("opening.books.slim_condensed", { n: draft.trim().length, ratio }) }}
            </span>
            <span
              class="iw-badge iw-mono tc-tabular-nums"
              :class="draft.trim() === '' ? '' : passes ? 'iw-badge--success' : 'iw-badge--warning'"
            >
              {{ ratio }}%
            </span>
          </div>
          <textarea
            v-model="draft"
            class="iw-textarea !min-h-[190px] flex-1"
            :placeholder="t('opening.books.slim_placeholder')"
          />
        </div>
      </div>

      <FieldGroup :label="t('opening.books.slim_guidance')">
        <template #default="{ fieldId }">
          <textarea
            :id="fieldId"
            v-model="guidance_draft"
            class="iw-textarea !min-h-[68px]"
            maxlength="2000"
            :placeholder="t('opening.books.slim_guidance_placeholder')"
          />
        </template>
      </FieldGroup>

      <p v-if="stale" class="iw-field-error m-0">{{ t("opening.books.slim_stale") }}</p>
      <p v-else-if="draft.trim() !== '' && !passes" class="iw-hint m-0">
        {{ t("opening.books.slim_check_warning", { ratio: Math.round(maxRatio * 100) }) }}
      </p>
      <p v-if="failure !== null || saveError !== null" class="iw-field-error m-0" role="alert">
        {{ failure ?? saveError }}
      </p>
    </div>

    <template #footer>
      <div class="iw-row iw-row--between w-full">
        <div class="iw-row gap-2">
          <AppButton
            :icon="Sparkles"
            :label="
              draft.trim() === ''
                ? t('opening.books.slim_generate_one')
                : t('opening.books.slim_regenerate')
            "
            variant="soft"
            size="sm"
            :pending="running !== null"
            :disabled="port === null || running !== null"
            @click="() => void generate()"
          />
          <AppButton
            v-if="running !== null"
            :label="t('opening.status.stop')"
            variant="ghost"
            size="sm"
            @click="running?.abort()"
          />
          <AppButton
            v-if="stored !== null"
            :label="t('opening.books.slim_revert')"
            variant="ghost"
            size="sm"
            @click="emit('remove')"
          />
        </div>

        <div class="iw-row gap-2">
          <AppButton :label="t('common.actions.cancel')" variant="ghost" @click="close" />
          <AppButton
            :label="t('common.actions.save')"
            variant="primary"
            :disabled="draft.trim() === '' || running !== null"
            @click="save"
          />
        </div>
      </div>
    </template>
  </AppDialog>
</template>
