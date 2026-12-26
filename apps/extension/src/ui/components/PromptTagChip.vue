<script setup lang="ts">
import {
  PopoverContent,
  PopoverPositioner,
  PopoverRoot,
  PopoverTrigger,
} from "@ark-ui/vue/popover";
import type { PromptTagChoice, PromptTagPreset } from "@tavern-canvas/contracts";
import { Check } from "lucide-vue-next";
import { computed, inject, ref } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import AppIcon from "./AppIcon.vue";

const props = defineProps<{
  readonly prefix: string;
  readonly choice: PromptTagChoice;
  /** Presets of this chip's kind, built-in ones first. */
  readonly presets: readonly PromptTagPreset[];
  readonly customGroupLabel: string;
  readonly missingLabel: string;
  readonly enableLabel: string;
  readonly disableLabel: string;
}>();

const emit = defineEmits<{
  "update:choice": [choice: PromptTagChoice];
}>();

const portal_target = inject(PORTAL_TARGET_KEY, undefined);
const open = ref(false);

const selected = computed(() =>
  props.presets.find((preset) => preset.id === props.choice.preset_id),
);
const selected_label = computed(() => {
  const preset = selected.value;
  if (preset === undefined) {
    return props.missingLabel;
  }
  return preset.group === null ? preset.label : `${preset.label} · ${preset.group}`;
});

const groups = computed(() => {
  const by_group = new Map<string, PromptTagPreset[]>();
  for (const preset of props.presets) {
    const group = preset.group ?? props.customGroupLabel;
    by_group.set(group, [...(by_group.get(group) ?? []), preset]);
  }
  return [...by_group.entries()].map(([label, presets]) => ({ label, presets }));
});

function choose(preset: PromptTagPreset): void {
  emit("update:choice", { enabled: true, preset_id: preset.id });
  open.value = false;
}

function toggle(): void {
  emit("update:choice", { ...props.choice, enabled: !props.choice.enabled });
}
</script>

<template>
  <div class="iw-prompt-tag-chip" :data-enabled="choice.enabled ? '' : undefined">
    <PopoverRoot
      v-model:open="open"
      :positioning="{ placement: 'bottom-end', gutter: 6 }"
      lazy-mount
      unmount-on-exit
    >
      <PopoverTrigger class="iw-prompt-tag-trigger">
        {{ prefix }}{{ selected_label }}
      </PopoverTrigger>
      <Teleport :to="portal_target" :disabled="!portal_target">
        <PopoverPositioner class="iw-popover-positioner">
          <PopoverContent class="iw-popover-content" data-testid="prompt-tag-list">
            <div class="flex flex-col gap-3">
              <section v-for="group in groups" :key="group.label" class="flex flex-col gap-1">
                <h4 class="iw-rail-label px-2">{{ group.label }}</h4>
                <button
                  v-for="preset in group.presets"
                  :key="preset.id"
                  type="button"
                  class="iw-select-item flex-col items-start gap-1 text-left"
                  :data-state="preset.id === choice.preset_id ? 'checked' : undefined"
                  :aria-pressed="preset.id === choice.preset_id"
                  @click="choose(preset)"
                >
                  <span class="flex w-full items-center justify-between gap-2 font-medium">
                    <span>{{ preset.label }}</span>
                    <AppIcon v-if="preset.id === choice.preset_id" :icon="Check" :size="14" />
                  </span>
                  <span
                    class="iw-hint iw-mono text-[11.5px] break-words"
                    :class="preset.kind === 'undesired_content' && 'line-clamp-2'"
                    >{{ preset.text }}</span
                  >
                </button>
              </section>
            </div>
          </PopoverContent>
        </PopoverPositioner>
      </Teleport>
    </PopoverRoot>
    <button
      type="button"
      class="iw-prompt-tag-toggle"
      :aria-pressed="choice.enabled"
      :aria-label="choice.enabled ? disableLabel : enableLabel"
      @click="toggle"
    >
      <AppIcon :icon="Check" :size="14" />
    </button>
  </div>
</template>
