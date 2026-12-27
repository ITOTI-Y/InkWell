<script setup lang="ts">
import { Download, Tag, Trash2, Unlink, X } from "lucide-vue-next";

import AppButton from "../../components/AppButton.vue";
import IconButton from "../../components/IconButton.vue";

defineProps<{
  readonly selectedCountLabel: string;
  readonly selectAllLabel: string;
  readonly allSelected: boolean;
  readonly tagLabel: string;
  readonly downloadLabel: string;
  readonly deleteLabel: string;
  readonly detachLabel: string;
  readonly clearLabel: string;
  readonly canDetach: boolean;
  readonly pending?: boolean;
}>();

const emit = defineEmits<{
  "select-all": [];
  tag: [];
  download: [];
  delete: [];
  detach: [];
  clear: [];
}>();
</script>

<template>
  <div
    class="iw-bulk-bar is-visible"
    role="region"
    :aria-label="selectedCountLabel"
    data-testid="gallery-bulk-bar"
  >
    <span class="iw-badge iw-badge--accent iw-badge--pill iw-num tc-tabular-nums">
      {{ selectedCountLabel }}
    </span>

    <AppButton
      v-if="!allSelected"
      :label="selectAllLabel"
      variant="ghost"
      size="sm"
      data-testid="gallery-select-all"
      @click="emit('select-all')"
    />

    <div class="hidden sm:flex items-center gap-1.5">
      <AppButton
        :label="tagLabel"
        :icon="Tag"
        variant="soft"
        size="sm"
        data-testid="gallery-bulk-tag"
        @click="emit('tag')"
      />
      <AppButton
        :label="downloadLabel"
        :icon="Download"
        variant="secondary"
        size="sm"
        @click="emit('download')"
      />
      <AppButton
        :label="detachLabel"
        :icon="Unlink"
        variant="secondary"
        size="sm"
        :disabled="!canDetach"
        @click="emit('detach')"
      />
      <AppButton
        :label="deleteLabel"
        :icon="Trash2"
        variant="destructive"
        size="sm"
        :pending="pending"
        @click="emit('delete')"
      />
    </div>

    <div class="flex sm:hidden items-center gap-1">
      <IconButton :icon="Tag" size="sm" :label="tagLabel" @click="emit('tag')" />
      <IconButton :icon="Download" size="sm" :label="downloadLabel" @click="emit('download')" />
      <IconButton
        :icon="Unlink"
        size="sm"
        :label="detachLabel"
        :disabled="!canDetach"
        @click="emit('detach')"
      />
      <IconButton
        :icon="Trash2"
        size="sm"
        destructive
        :label="deleteLabel"
        @click="emit('delete')"
      />
    </div>

    <IconButton :icon="X" size="sm" :label="clearLabel" @click="emit('clear')" />
  </div>
</template>
