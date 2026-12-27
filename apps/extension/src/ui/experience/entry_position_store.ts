import type {
  FloatingEntryPosition,
  FloatingEntryPositionStore,
  ViewportBucket,
} from "../../modules/experience/floating_entry.js";

const KEY_PREFIX = "inkwell-entry-position-";

/** Remembers where the entry button was dragged to on this device. */
export function create_entry_position_store(): FloatingEntryPositionStore {
  return {
    get(bucket: ViewportBucket): FloatingEntryPosition | null {
      const [x, y] = (localStorage.getItem(KEY_PREFIX + bucket) ?? "").split(",").map(Number);
      return x !== undefined && y !== undefined && Number.isFinite(x) && Number.isFinite(y)
        ? { x, y }
        : null;
    },
    set(bucket, position) {
      localStorage.setItem(KEY_PREFIX + bucket, `${String(position.x)},${String(position.y)}`);
    },
  };
}
