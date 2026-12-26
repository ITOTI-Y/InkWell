<script setup lang="ts" generic="TItem">
import { useVirtualizer } from "@tanstack/vue-virtual";
import { computed, ref } from "vue";

const props = withDefaults(
  defineProps<{
    readonly items: readonly TItem[];
    readonly itemSize: number;
    readonly height: string;
    readonly overscan?: number;
    readonly getKey?: ((item: TItem, index: number) => string | number) | undefined;
    readonly ariaLabel?: string | undefined;
  }>(),
  {
    getKey: undefined,
    ariaLabel: undefined,
    overscan: 6,
  },
);

const scroll_parent = ref<HTMLElement | null>(null);

const virtualizer = useVirtualizer(
  computed(() => ({
    count: props.items.length,
    getScrollElement: () => scroll_parent.value,
    estimateSize: () => props.itemSize,
    overscan: props.overscan,
    getItemKey: (index: number) => {
      const item = props.items[index];
      if (props.getKey && item !== undefined) {
        return props.getKey(item, index);
      }
      return index;
    },
  })),
);

const virtual_items = computed(() => virtualizer.value.getVirtualItems());
const total_size = computed(() => virtualizer.value.getTotalSize());
</script>

<template>
  <div
    ref="scroll_parent"
    class="iw-virtual-list"
    :style="{ height }"
    role="list"
    :aria-label="ariaLabel"
  >
    <div class="iw-virtual-sizer" :style="{ height: `${total_size}px` }">
      <div
        v-for="virtual_row in virtual_items"
        :key="String(virtual_row.key)"
        role="listitem"
        class="iw-virtual-item"
        :style="{
          height: `${virtual_row.size}px`,
          transform: `translateY(${virtual_row.start}px)`,
        }"
      >
        <slot :item="items[virtual_row.index]" :index="virtual_row.index" />
      </div>
    </div>
  </div>
</template>
