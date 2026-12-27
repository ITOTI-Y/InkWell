import { computed, ref, type ComputedRef, type Ref } from "vue";

export interface SavedDraft {
  readonly is_dirty: ComputedRef<boolean>;
  /** Call before saving; the returned function records what was sent as saved. */
  readonly begin_save: () => () => void;
}

export function use_saved_draft(draft: Ref<object>): SavedDraft {
  const current = computed(() => JSON.stringify(draft.value));
  const saved = ref(current.value);
  return {
    is_dirty: computed(() => current.value !== saved.value),
    begin_save: () => {
      const sent = current.value;
      return () => {
        saved.value = sent;
      };
    },
  };
}
