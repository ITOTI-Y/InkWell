import { ref, type Ref } from "vue";

const DOUBLE_CLICK_MS = 500;

/**
 * Copying an item replaces the buttons under the pointer, so the second click of a double click
 * would land on whatever took their place. `locked` stays true until that click has passed.
 */
export function use_double_click_guard(): {
  readonly locked: Readonly<Ref<boolean>>;
  readonly run: (action: () => void | Promise<void>) => Promise<void>;
} {
  const locked = ref(false);

  async function run(action: () => void | Promise<void>): Promise<void> {
    if (locked.value) {
      return;
    }
    locked.value = true;
    try {
      await action();
    } finally {
      setTimeout(() => {
        locked.value = false;
      }, DOUBLE_CLICK_MS);
    }
  }

  return { locked, run };
}
