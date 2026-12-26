import { n as e } from "./provider-DTDQeoOp.js";
import { n as t } from "./AppIcon-Vn82Dy5J.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/maximize-2.js
var n = t("maximize-2", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "m21 3-7 7",
		key: "1l2asr"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M9 21H3v-6",
		key: "wtvkvv"
	}]
]);
//#endregion
//#region src/ui/chat/slot_error_label.ts
function r(t, n) {
	switch (n) {
		case "analysis_unparsable": return t("chat.errors.analysis_unparsable");
		case "inline_missing": return t("chat.errors.inline_missing");
		case "message_changed": return t("chat.errors.message_changed");
		case "no_chat_open": return t("chat.errors.no_chat_open");
	}
	let r = e.safeParse(n);
	if (!r.success) return n;
	switch (r.data) {
		case "auth_failed": return t("chat.errors.auth_failed");
		case "rate_limited": return t("chat.errors.rate_limited");
		case "content_blocked": return t("chat.errors.content_blocked");
		case "invalid_request": return t("chat.errors.invalid_request");
		case "provider_unavailable": return t("chat.errors.provider_unavailable");
		case "timed_out": return t("chat.errors.timed_out");
		case "cancelled": return t("chat.errors.cancelled");
		case "malformed_response": return t("chat.errors.malformed_response");
		case "not_configured": return t("chat.errors.not_configured");
		case "storage_failed": return t("chat.errors.storage_failed");
		case "interrupted": return t("chat.errors.interrupted");
	}
}
//#endregion
export { n, r as t };
