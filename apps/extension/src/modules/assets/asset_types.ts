import type { Uuid } from "@tavern-canvas/contracts";

export type AssetCategory =
  "character" | "outfit" | "lora" | "vibe" | "workflow" | "prompt_tag" | "creation" | "opening";

export interface AssetRecordView {
  readonly id: Uuid;
  readonly category: AssetCategory;
  readonly record_key: string;
  readonly display_name: string;
  readonly updated_at: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

export interface AssetStorePort {
  load(): Promise<Readonly<Record<AssetCategory, readonly AssetRecordView[]>>>;
  /** Optional targeted category loader to avoid full 8-table scans when only one category is needed. */
  load_category?(category: AssetCategory): Promise<readonly AssetRecordView[]>;
  save(
    category: AssetCategory,
    asset: Omit<AssetRecordView, "updated_at">,
  ): Promise<AssetRecordView>;
}

export interface PromptReplacementRuleView {
  readonly id: string;
  readonly triggers: readonly string[];
  readonly replacement: string;
}

export interface PromptRegexRuleView {
  readonly id: string;
  readonly pattern: string;
  readonly flags: string;
  readonly replacement: string;
}

export interface PromptPresetDraftView {
  readonly id: Uuid | null;
  readonly display_name: string;
  readonly group: string | null;
  readonly fixed_positive_prompt: string;
  readonly fixed_negative_prompt: string;
  readonly replacement_rules: readonly PromptReplacementRuleView[];
  readonly regex_rules: readonly PromptRegexRuleView[];
}

export interface PromptPresetDraftPort {
  load_draft(preset_id: Uuid): Promise<PromptPresetDraftView>;
}
