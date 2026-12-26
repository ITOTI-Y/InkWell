import type { ImageSize, SlotCharacterPrompt } from "@tavern-canvas/contracts";

import type { ToolPlan } from "./structured_output.js";

/** Which backend writes the opening: the analysis settings' connection, the chat's, or a proxy preset. */
export type OpeningConnection =
  | { readonly kind: "analysis" }
  | { readonly kind: "current" }
  | { readonly kind: "proxy_preset"; readonly proxy_preset: string };

export interface OpeningRequestOptions {
  readonly connection: OpeningConnection;
  /** A chat completion preset name; `in_use` is the one currently loaded. */
  readonly preset_name: string;
  /** Books whose entries this text activates are sent as world info; empty sends none. */
  readonly worldbooks: readonly string[];
  readonly text: string;
}

/** One structured LLM request answered with JSON that matches `json_schema` and that `parse` validates. */
export interface StructuredRequest<T> {
  readonly user_input: string;
  readonly json_schema: {
    readonly name: string;
    readonly value: Readonly<Record<string, unknown>>;
  };
  readonly parse: (raw: string) => T;
  /** Defaults to one submit tool taking `json_schema`. */
  readonly tools?: ToolPlan<T>;
}

export interface SlotGenerationInput {
  readonly positive_prompt: string;
  readonly negative_prompt: string;
  readonly character_prompts: readonly SlotCharacterPrompt[];
  /** Replaces the profile's default canvas, for providers whose requests carry a width and height. */
  readonly size?: ImageSize;
}
