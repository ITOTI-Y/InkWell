const SEPARATOR = /[,，、]/u;
const KEY_END = /^\s*(?:[,，、]|$)/u;
const REGEX_KEY = /^\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^\\/[])+\/[dgimsuvy]*(?=\s*(?:[,，、]|$))/u;

export function join_keys(keys: readonly string[]): string {
  return keys.join(", ");
}

/**
 * Reads keywords separated by commas. A `/source/flags` key and every key in `known` stay whole,
 * whatever separators they contain.
 */
export function split_keys(text: string, known: readonly string[]): string[] {
  const whole = known.filter((key) => key !== "").sort((a, b) => b.length - a.length);
  const keys = new Set<string>();
  let rest = text.trimStart();
  while (rest !== "") {
    const key =
      whole.find((item) => rest.startsWith(item) && KEY_END.test(rest.slice(item.length))) ??
      REGEX_KEY.exec(rest)?.[0] ??
      rest.split(SEPARATOR, 1)[0] ??
      "";
    if (key.trim() !== "") {
      keys.add(key.trim());
    }
    rest = rest.slice(key.length).replace(/^\s*[,，、]?\s*/u, "");
  }
  return [...keys];
}
