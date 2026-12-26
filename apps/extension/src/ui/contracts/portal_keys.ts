import type { InjectionKey, Ref } from "vue";

import type { DeferredDeletionActions } from "../controllers/studio_controller.js";
import type { DeletionSubject } from "./view_models.js";

import type { PromptTranslator } from "../../modules/translation/prompt_translator.js";
import type { CharacterTags } from "../../modules/wardrobe/character_from_image.js";
import type { OutfitTags } from "../../modules/wardrobe/outfit_from_image.js";

/** Deletes after an undo window; views hide the item themselves and `restore` shows it again. */
export type DeferDeletion = (subject: DeletionSubject, actions: DeferredDeletionActions) => void;
export const DEFER_DELETION_KEY: InjectionKey<DeferDeletion> = Symbol(
  "tavern-canvas-defer-deletion",
);

/** Portals must render into the Shadow Root's portal element, never `document.body`. */
export const PORTAL_TARGET_KEY: InjectionKey<HTMLElement> = Symbol("tavern-canvas-portal-target");

/**
 * The live ShadowRoot (or Document fallback in unit tests) for CodeMirror 6 `EditorView({ root })`
 * and Ark UI `EnvironmentProvider`.
 */
export const SHADOW_ROOT_KEY: InjectionKey<ShadowRoot | Document> = Symbol(
  "tavern-canvas-shadow-root",
);

/** Provided as `true` by `StudioShell` so views avoid mounting a duplicate inspector panel. */
export const SHELL_INSPECTOR_HOST_KEY: InjectionKey<boolean> = Symbol(
  "tavern-canvas-shell-inspector-host",
);

/** Provided as `true` by `AppRoot` when it mounts the single global `<ToastHost />`. */
export const TOAST_HOST_MOUNTED_KEY: InjectionKey<boolean> = Symbol(
  "tavern-canvas-toast-host-mounted",
);

/** The active chat's id, so library views can show the entries bound to it; `null` without a host. */
export const ACTIVE_CHAT_ID_KEY: InjectionKey<Readonly<Ref<string | null>>> = Symbol(
  "tavern-canvas-active-chat-id",
);

/** Generates a character's reference image and reads the character or outfit an image shows. */
export interface ReferenceImagePort {
  /** Uses the active provider profile. */
  generate(prompt: {
    readonly positive_prompt: string;
    readonly negative_prompt: string;
  }): Promise<Blob>;
  /** Uses the wardrobe model, which must accept images; `image` is a data URL. */
  read_outfit(image: string): Promise<OutfitTags>;
  /** Like `read_outfit`, also reading the subject and appearance. */
  read_character(image: string): Promise<CharacterTags>;
}

/** `null` when no chat host is attached, since generation runs through the chat illustration service. */
export const REFERENCE_IMAGE_KEY: InjectionKey<ReferenceImagePort | null> = Symbol(
  "tavern-canvas-reference-image",
);

/** Vocabulary tag suggestions for tag fields, Chinese queries included; `null` without a vocabulary. */
export const TAG_SUGGESTIONS_KEY: InjectionKey<Pick<PromptTranslator, "suggest"> | null> = Symbol(
  "tavern-canvas-tag-suggestions",
);
