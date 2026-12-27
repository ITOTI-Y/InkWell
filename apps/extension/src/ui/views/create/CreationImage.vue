<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";

import ZoomableImage from "../../components/ZoomableImage.vue";

const props = defineProps<{
  readonly imageId: string;
  readonly alt: string;
  readonly readImage: (image_id: string) => Promise<Blob>;
  readonly imageClass?: string | undefined;
  readonly zoomable?: boolean;
}>();

const url = ref<string | null>(null);
const failed = ref(false);
let token = 0;

function release(): void {
  if (url.value !== null) {
    URL.revokeObjectURL(url.value);
    url.value = null;
  }
}

watch(
  () => props.imageId,
  async (image_id) => {
    const current = (token += 1);
    release();
    failed.value = false;
    try {
      const blob = await props.readImage(image_id);
      if (current === token) {
        url.value = URL.createObjectURL(blob);
      }
    } catch {
      if (current === token) {
        failed.value = true;
      }
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  token += 1;
  release();
});
</script>

<template>
  <!-- Shown instead of an image that is gone from the gallery or cannot be decoded. -->
  <slot v-if="failed" />
  <div v-else-if="url !== null" class="contents" @error.capture="failed = true">
    <ZoomableImage v-if="zoomable" :src="url" :alt="alt" :image-class="imageClass" />
    <img v-else :src="url" :alt="alt" :class="imageClass" />
  </div>
</template>
