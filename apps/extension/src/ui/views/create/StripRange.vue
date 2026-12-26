<script setup lang="ts">
import { MessageCircle } from "lucide-vue-next";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppIcon from "../../components/AppIcon.vue";
import type { StripMessageView } from "../../contracts/creation_port.js";

const PAGE = 40;

const props = defineProps<{
  readonly messages: readonly StripMessageView[];
  readonly from: number;
  readonly to: number;
}>();

const emit = defineEmits<{
  change: [from: number, to: number];
}>();

const { t } = useI18n();

const shown_count = ref(PAGE);
const shown = computed(() => props.messages.slice(-shown_count.value));
const chosen_count = computed(
  () =>
    props.messages.filter(
      (message) => message.message_id >= props.from && message.message_id <= props.to,
    ).length,
);

/** The first click starts a new range at that message; the next one closes it. */
const anchor = ref<number | null>(null);

function pick(message_id: number): void {
  if (anchor.value === null) {
    anchor.value = message_id;
    emit("change", message_id, message_id);
    return;
  }
  emit("change", Math.min(anchor.value, message_id), Math.max(anchor.value, message_id));
  anchor.value = null;
}

function latest_reply(): void {
  const reply = props.messages.findLast((message) => !message.is_user);
  if (reply !== undefined) {
    anchor.value = null;
    emit("change", reply.message_id, reply.message_id);
  }
}

function bound_label(message_id: number): string {
  if (message_id === props.from && message_id === props.to) {
    return t("create.range_from");
  }
  if (message_id === props.from) {
    return t("create.range_from");
  }
  return message_id === props.to ? t("create.range_to") : "";
}

function excerpt(text: string): string {
  return text.slice(0, 400).replace(/\s+/gu, " ").trim();
}
</script>

<template>
  <div class="iw-stack iw-stack--sm">
    <div class="iw-row iw-row--between">
      <div class="iw-row gap-2">
        <AppIcon :icon="MessageCircle" :size="16" class="text-[var(--iw-accent)]" />
        <span class="text-[13.5px] font-medium text-[var(--iw-text)]">
          {{ t("create.range_summary", { from: `#${from}`, to: `#${to}`, n: chosen_count }) }}
        </span>
      </div>
      <AppButton :label="t('create.range_latest')" variant="soft" size="xs" @click="latest_reply" />
    </div>

    <p class="iw-hint m-0">
      {{ anchor === null ? t("create.range_hint_start") : t("create.range_hint_end") }}
    </p>

    <div
      class="flex flex-col gap-1.5 max-h-[290px] overflow-y-auto p-1.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)]"
      role="group"
      :aria-label="t('create.range_label')"
    >
      <AppButton
        v-if="shown.length < messages.length"
        :label="t('create.range_more')"
        variant="ghost"
        size="sm"
        @click="shown_count += PAGE"
      />

      <button
        v-for="message in shown"
        :key="message.message_id"
        type="button"
        class="w-full px-3 py-2.5 rounded-[11px] border text-left flex items-start gap-2.5 transition-colors"
        :class="[
          message.message_id >= from && message.message_id <= to
            ? 'bg-[var(--iw-accent-soft)] text-[var(--iw-text)]'
            : 'bg-transparent text-[var(--iw-text-secondary)] hover:bg-[var(--iw-hover)]',
          message.message_id === from || message.message_id === to
            ? 'border-[var(--iw-accent)]/45'
            : 'border-transparent',
        ]"
        :data-in-range="String(message.message_id >= from && message.message_id <= to)"
        :data-edge="String(message.message_id === from || message.message_id === to)"
        :data-user="String(message.is_user)"
        :aria-pressed="message.message_id >= from && message.message_id <= to"
        @click="pick(message.message_id)"
      >
        <span class="w-8 shrink-0 flex justify-center pt-0.5">
          <span v-if="bound_label(message.message_id) !== ''" class="iw-badge iw-badge--accent">
            {{ bound_label(message.message_id) }}
          </span>
          <span v-else class="iw-mono text-[11.5px] text-[var(--iw-text-muted)]">
            #{{ message.message_id }}
          </span>
        </span>

        <span class="min-w-0 flex-1 flex flex-col gap-0.5">
          <span class="flex items-center gap-1.5">
            <strong class="text-[13px] font-semibold text-[var(--iw-text)]">
              {{ message.name }}
            </strong>
            <span class="iw-mono text-[11.5px] text-[var(--iw-text-muted)]">
              #{{ message.message_id }}
            </span>
          </span>
          <span class="text-[12.5px] leading-snug line-clamp-2">{{ excerpt(message.text) }}</span>
        </span>
      </button>
    </div>
  </div>
</template>
