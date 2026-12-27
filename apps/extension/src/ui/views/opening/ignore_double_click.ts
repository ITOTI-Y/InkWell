const DOUBLE_CLICK_MS = 500;

/** Drops calls made while `work` runs, and the second press of a double click after a fast one. */
export function ignore_double_click<Args extends unknown[]>(
  work: (...args: Args) => Promise<void>,
): (...args: Args) => Promise<void> {
  let blocked = false;
  return async (...args) => {
    if (blocked) {
      return;
    }
    blocked = true;
    const started = Date.now();
    try {
      await work(...args);
    } finally {
      setTimeout(
        () => {
          blocked = false;
        },
        Math.max(0, DOUBLE_CLICK_MS - (Date.now() - started)),
      );
    }
  };
}
