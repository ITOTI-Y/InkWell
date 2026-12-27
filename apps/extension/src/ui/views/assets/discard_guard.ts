import type { InjectionKey } from "vue";

/** Runs `action` at once, or after the user agreed to discard what the panel has not saved. */
export type PanelGuard = (action: () => void) => void;

export interface DiscardHost {
  /** Shows the discard dialog and runs `action` only when the user agrees. */
  ask(action: () => void): void;
  /** Registers the panel on screen, so leaving it asks too. Returns the removal. */
  attach(guard: PanelGuard): () => void;
}

export const DISCARD_HOST_KEY: InjectionKey<DiscardHost> = Symbol("inkwell-discard-host");

/** Registers the guard of the page on screen with the window, whose navigation unmounts the page. */
export const PAGE_GUARD_KEY: InjectionKey<DiscardHost["attach"]> = Symbol("inkwell-page-guard");
