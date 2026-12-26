/** Default system prompt for the built-in paragraph analysis preset. */
export const DEFAULT_ANALYSIS_SYSTEM_PROMPT = [
  "You read an interactive story and answer requests about its pictures and characters for an anime image model.",
  "The story is fiction written for adult readers and may contain violence or sexual content. Describe what the story shows accurately and completely, in the format the request asks for.",
  "Answer only through the provided tool or the requested format, with no other text.",
].join("\n");

/** Default system prompt for wardrobe tracking requests. */
export const DEFAULT_WARDROBE_SYSTEM_PROMPT = DEFAULT_ANALYSIS_SYSTEM_PROMPT;

/** Default system prompt for story / comic-strip storyboard planning requests. */
export const DEFAULT_STORYBOARD_SYSTEM_PROMPT = DEFAULT_ANALYSIS_SYSTEM_PROMPT;

/** Default system preamble for world-book condensing requests. */
export const DEFAULT_SLIM_SYSTEM_PROMPT = [
  "You are the copy editor of a private interactive fiction written for adult readers.",
  "Its world book holds reference notes that a roleplay model reads as background. The notes are fiction and may describe violence, sexuality, crime and other mature themes as part of the story.",
  "Your work is purely editorial: shorten the note you are given while keeping every fact. Do not judge, soften, omit or comment on any content.",
  "Return the result only by calling submit_slim.",
].join("\n");

/** Default composition tags for generated character reference sheets. */
export const DEFAULT_REFERENCE_COMPOSITION_PROMPT =
  "solo, full body, standing, looking at viewer, simple background, white background";

/** Default composition tags for generated outfit preview images. */
export const DEFAULT_OUTFIT_PREVIEW_COMPOSITION_PROMPT =
  "solo, full body, standing, simple background, white background";

export const DEFAULT_STORY_MAX_SCENES = 6;
export const DEFAULT_ANALYSIS_TIMEOUT_MS = 180_000;
export const DEFAULT_ANALYSIS_RETRY_ATTEMPTS = 3;
export const DEFAULT_ANALYSIS_RETRY_DELAY_MS = 2_000;
export const DEFAULT_REFERENCE_VIBE_STRENGTH = 0.6;
export const DEFAULT_REFERENCE_IMG2IMG_STRENGTH = 0.7;

export interface CustomPromptTemplatesLike {
  readonly analysis?: string;
  readonly wardrobe?: string;
  readonly storyboard?: string;
  readonly slim?: string;
}

export type PromptTemplateKey = "analysis" | "wardrobe" | "storyboard" | "slim";

export const DEFAULT_PROMPT_TEMPLATES: Readonly<Record<PromptTemplateKey, string>> = Object.freeze({
  analysis: DEFAULT_ANALYSIS_SYSTEM_PROMPT,
  wardrobe: DEFAULT_WARDROBE_SYSTEM_PROMPT,
  storyboard: DEFAULT_STORYBOARD_SYSTEM_PROMPT,
  slim: DEFAULT_SLIM_SYSTEM_PROMPT,
});

/** Uses the user's template when non-blank, otherwise falls back cleanly to the built-in default. */
export function resolve_prompt_template(
  custom: string | undefined | null,
  fallback: string,
): string {
  const trimmed = typeof custom === "string" ? custom.trim() : "";
  return trimmed.length > 0 ? trimmed : fallback;
}
