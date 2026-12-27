import type { ProviderErrorCode } from "@tavern-canvas/contracts";

import { failure_code } from "../modules/failure.js";

type Translate = (key: string, named?: Record<string, string>) => string;
type Label = (t: Translate, detail: string) => string;

const PROVIDER_LABELS: Readonly<Record<ProviderErrorCode, Label>> = {
  auth_failed: (t) => t("errors.auth_failed"),
  rate_limited: (t) => t("errors.rate_limited"),
  content_blocked: (t) => t("errors.content_blocked"),
  invalid_request: (t) => t("errors.invalid_request"),
  provider_unavailable: (t) => t("errors.provider_unavailable"),
  timed_out: (t) => t("errors.timed_out"),
  cancelled: (t) => t("errors.cancelled"),
  malformed_response: (t) => t("errors.malformed_response"),
  not_configured: (t) => t("errors.not_configured"),
  storage_failed: (t) => t("errors.storage_failed"),
  interrupted: (t) => t("errors.interrupted"),
};

const LABELS: ReadonlyMap<string, Label> = new Map<string, Label>([
  ...Object.entries(PROVIDER_LABELS),
  ["analysis_unparsable", (t) => t("errors.analysis_unparsable")],
  ["inline_missing", (t) => t("errors.inline_missing")],
  ["message_changed", (t) => t("errors.message_changed")],
  ["no_chat_open", (t) => t("errors.no_chat_open")],
  ["no_active_profile", (t) => t("errors.no_active_profile")],
  ["generation_failed", (t) => t("errors.generation_failed")],
  ["failed", (t) => t("errors.generation_failed")],
  ["network_failed", (t) => t("errors.network_failed")],
  ["already_analyzing", (t) => t("errors.already_analyzing")],
  ["already_generating", (t) => t("errors.already_generating")],
  ["message_unavailable", (t) => t("errors.message_unavailable")],
  ["not_assistant_reply", (t) => t("errors.not_assistant_reply")],
  ["deepl_key_missing", (t) => t("errors.deepl_key_missing")],
  ["deepl_failed", (t, detail) => t("errors.deepl_failed", { detail })],
  ["comfyui_workflow_missing", (t) => t("errors.comfyui_workflow_missing")],
  ["comfyui_mapping_missing", (t, detail) => t("errors.comfyui_mapping_missing", { detail })],
  ["workflow_not_json", (t) => t("errors.workflow_not_json")],
  ["workflow_not_api_format", (t) => t("errors.workflow_not_api_format")],
  ["workflow_not_editor_format", (t) => t("errors.workflow_not_editor_format")],
  ["workflow_has_subgraphs", (t) => t("errors.workflow_has_subgraphs")],
  ["workflow_nodes_missing", (t, detail) => t("errors.workflow_nodes_missing", { detail })],
  ["workflow_empty", (t) => t("errors.workflow_empty")],
  ["novelai_model_unknown", (t, detail) => t("errors.novelai_model_unknown", { detail })],
  ["novelai_vibe_unsupported", (t, detail) => t("errors.novelai_vibe_unsupported", { detail })],
  ["novelai_models_failed", (t) => t("errors.novelai_models_failed")],
  ["novelai_required", (t) => t("errors.novelai_required")],
  ["novelai_token_missing", (t) => t("errors.novelai_token_missing")],
  ["keys_unreadable", (t) => t("errors.keys_unreadable")],
  ["key_store_unavailable", (t) => t("errors.key_store_unavailable")],
  ["key_not_found", (t) => t("errors.key_not_found")],
  ["key_store_locked", (t) => t("errors.key_store_locked")],
  ["key_store_corrupted", (t) => t("errors.key_store_corrupted")],
  ["invalid_passphrase", (t) => t("errors.invalid_passphrase")],
  ["cors_proxy_disabled", (t) => t("errors.cors_proxy_disabled")],
  ["image_missing", (t) => t("errors.image_missing")],
  ["image_unreadable", (t) => t("errors.image_unreadable")],
  ["page_too_large", (t) => t("errors.page_too_large")],
  ["strip_other_chat", (t) => t("errors.strip_other_chat")],
  ["video_not_supported", (t) => t("errors.video_not_supported")],
  ["browser_unsupported", (t) => t("errors.browser_unsupported")],
  ["capability_unavailable", (t) => t("errors.capability_unavailable")],
  ["capability_not_implemented", (t) => t("errors.capability_unavailable")],
  ["opening_host_unavailable", (t) => t("errors.opening_host_unavailable")],
  ["book_exists", (t, detail) => t("errors.book_exists", { detail })],
  ["entry_missing", (t) => t("errors.entry_missing")],
  ["host_write_failed", (t) => t("errors.host_write_failed")],
  ["host_data_invalid", (t) => t("errors.host_data_invalid")],
  ["invalid_value", (t) => t("errors.invalid_value")],
  ["copy_blocked", (t) => t("errors.copy_blocked")],
  ["translate_outdated", (t) => t("errors.translate_outdated")],
  ["command_failed", (t) => t("errors.command_failed")],
  ["backup_invalid", (t) => t("errors.backup_invalid")],
  ["backup_too_large", (t) => t("errors.backup_too_large")],
  ["vocabulary_import_busy", (t) => t("errors.vocabulary_import_busy")],
  ["vocabulary_import_cancelled", (t) => t("errors.vocabulary_import_cancelled")],
  ["vocabulary_import_invalid_file", (t) => t("errors.vocabulary_import_invalid_file")],
  ["vocabulary_import_invalid_format", (t) => t("errors.vocabulary_import_invalid_format")],
  ["vocabulary_import_size_limit", (t) => t("errors.vocabulary_import_size_limit")],
  ["vocabulary_import_unavailable", (t) => t("errors.vocabulary_import_unavailable")],
  ["vocabulary_import_failed", (t) => t("errors.vocabulary_import_failed")],
  ["unavailable", (t) => t("errors.key_store_unavailable")],
  ["invalid_reference", (t) => t("errors.key_store_unavailable")],
  ["invalid_secret", (t) => t("errors.key_store_unavailable")],
  ["already_initialized", (t) => t("errors.key_store_unavailable")],
  ["not_found", (t) => t("errors.key_not_found")],
  ["locked", (t) => t("errors.key_store_locked")],
  ["corrupted", (t) => t("errors.key_store_corrupted")],
  ["not_exposed", (t) => t("errors.keys_unreadable")],
  ["unsupported_host", (t) => t("errors.keys_unreadable")],
]);

const CODE_WITH_DETAIL = /^([a-z0-9_]+)(?:: (.*))?$/su;

/** Text for an error, or for a code or message stored earlier with `failure_code`. */
export function error_label(t: Translate, error: unknown): string {
  const failure = typeof error === "string" ? error : failure_code(error);
  const [, code = "", detail = ""] = CODE_WITH_DETAIL.exec(failure) ?? [];
  return LABELS.get(code)?.(t, detail) ?? t("errors.unknown", { detail: failure });
}
