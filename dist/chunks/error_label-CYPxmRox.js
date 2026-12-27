import { D as e, I as t, m as n } from "./AppIcon-C7UkzpEV.js";
import { n as r } from "./failure-S2VrEOWI.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/shared.mjs
var i = (e, t) => e.map((n, r) => e[(Math.max(t, 0) + r) % e.length]), a = (...e) => (t) => e.reduce((e, t) => t(e), t), o = () => void 0, s = (e) => typeof e == "object" && !!e, c = 2147483647, l = (e) => e ? "" : void 0, u = (e) => e ? "true" : void 0, d = /\\/g, f = /"/g, p = (e) => globalThis.CSS?.escape?.(e) ?? e.replace(d, "\\\\").replace(f, "\\\""), m = (e) => `[data-ownedby~="${p(String(e))}"]`, h = 1, g = 9, _ = 11, v = (e) => s(e) && e.nodeType === h && typeof e.nodeName == "string", y = (e) => s(e) && e.nodeType === h && typeof e.nodeName == "string", b = (e) => s(e) && e.nodeType === g, x = (e) => s(e) && e === e.window, S = (e) => y(e) ? e.localName || "" : "#document";
function C(e) {
	return [
		"html",
		"body",
		"#document"
	].includes(S(e));
}
var w = (e) => s(e) && e.nodeType !== void 0, T = (e) => w(e) && e.nodeType === _ && "host" in e, E = (e) => y(e) && e.localName === "input", D = (e) => !!e?.matches("a[href]"), O = (e) => y(e) ? e.offsetWidth > 0 || e.offsetHeight > 0 || e.getClientRects().length > 0 : !1;
function k(e) {
	return e ? I(e.getRootNode()) === e : !1;
}
var A = /(textarea|select)/;
function j(e) {
	if (e == null || !y(e)) return !1;
	try {
		return E(e) && e.selectionStart != null || A.test(e.localName) || e.isContentEditable || e.getAttribute("contenteditable") === "true" || e.getAttribute("contenteditable") === "";
	} catch {
		return !1;
	}
}
function M(e, t) {
	if (!e || !t || !y(e) || !w(t)) return !1;
	if (y(t) && e === t || e.contains(t)) return !0;
	let n = t.getRootNode?.();
	if (n && T(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	let r = t.ownerDocument?.defaultView?.frameElement;
	return r && t.ownerDocument !== e.ownerDocument ? M(e, r) : !1;
}
function N(e) {
	return b(e) ? e : x(e) ? e.document : e?.ownerDocument ?? document;
}
function P(e) {
	return N(e).documentElement;
}
function F(e) {
	return T(e) ? F(e.host) : b(e) ? e.defaultView ?? window : y(e) ? e.ownerDocument?.defaultView ?? window : window;
}
function I(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot;) {
		let e = t.shadowRoot.activeElement;
		if (!e || e === t) break;
		t = e;
	}
	return t;
}
function L(e, t) {
	return !e || e === N(e).body ? !1 : !t.some((t) => M(t, e));
}
function R(e) {
	if (S(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || T(e) && e.host || P(e);
	return T(t) ? t.host : t;
}
function z(e) {
	let t;
	try {
		if (t = e.getRootNode({ composed: !0 }), b(t) || T(t)) return t;
	} catch {}
	return e.ownerDocument ?? document;
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/utils/create-context.js
var B = (n) => {
	let r = Symbol(n);
	return [
		(e) => t(r, e),
		(t) => e(r, t),
		r
	];
}, [V, H] = B("EnvironmentContext"), U = n(() => ({
	getRootNode: () => document,
	getDocument: () => document,
	getWindow: () => window
})), W = new Map([
	...Object.entries({
		auth_failed: (e) => e("errors.auth_failed"),
		rate_limited: (e) => e("errors.rate_limited"),
		content_blocked: (e) => e("errors.content_blocked"),
		invalid_request: (e) => e("errors.invalid_request"),
		provider_unavailable: (e) => e("errors.provider_unavailable"),
		timed_out: (e) => e("errors.timed_out"),
		cancelled: (e) => e("errors.cancelled"),
		malformed_response: (e) => e("errors.malformed_response"),
		not_configured: (e) => e("errors.not_configured"),
		storage_failed: (e) => e("errors.storage_failed"),
		interrupted: (e) => e("errors.interrupted")
	}),
	["analysis_unparsable", (e) => e("errors.analysis_unparsable")],
	["inline_missing", (e) => e("errors.inline_missing")],
	["message_changed", (e) => e("errors.message_changed")],
	["no_chat_open", (e) => e("errors.no_chat_open")],
	["no_active_profile", (e) => e("errors.no_active_profile")],
	["generation_failed", (e) => e("errors.generation_failed")],
	["failed", (e) => e("errors.generation_failed")],
	["network_failed", (e) => e("errors.network_failed")],
	["already_analyzing", (e) => e("errors.already_analyzing")],
	["already_generating", (e) => e("errors.already_generating")],
	["message_unavailable", (e) => e("errors.message_unavailable")],
	["not_assistant_reply", (e) => e("errors.not_assistant_reply")],
	["deepl_key_missing", (e) => e("errors.deepl_key_missing")],
	["deepl_failed", (e, t) => e("errors.deepl_failed", { detail: t })],
	["comfyui_workflow_missing", (e) => e("errors.comfyui_workflow_missing")],
	["comfyui_mapping_missing", (e, t) => e("errors.comfyui_mapping_missing", { detail: t })],
	["workflow_not_json", (e) => e("errors.workflow_not_json")],
	["workflow_not_api_format", (e) => e("errors.workflow_not_api_format")],
	["workflow_not_editor_format", (e) => e("errors.workflow_not_editor_format")],
	["workflow_has_subgraphs", (e) => e("errors.workflow_has_subgraphs")],
	["workflow_nodes_missing", (e, t) => e("errors.workflow_nodes_missing", { detail: t })],
	["workflow_empty", (e) => e("errors.workflow_empty")],
	["novelai_model_unknown", (e, t) => e("errors.novelai_model_unknown", { detail: t })],
	["novelai_vibe_unsupported", (e, t) => e("errors.novelai_vibe_unsupported", { detail: t })],
	["novelai_models_failed", (e) => e("errors.novelai_models_failed")],
	["novelai_required", (e) => e("errors.novelai_required")],
	["novelai_token_missing", (e) => e("errors.novelai_token_missing")],
	["keys_unreadable", (e) => e("errors.keys_unreadable")],
	["key_store_unavailable", (e) => e("errors.key_store_unavailable")],
	["key_not_found", (e) => e("errors.key_not_found")],
	["key_store_locked", (e) => e("errors.key_store_locked")],
	["key_store_corrupted", (e) => e("errors.key_store_corrupted")],
	["invalid_passphrase", (e) => e("errors.invalid_passphrase")],
	["cors_proxy_disabled", (e) => e("errors.cors_proxy_disabled")],
	["image_missing", (e) => e("errors.image_missing")],
	["image_unreadable", (e) => e("errors.image_unreadable")],
	["page_too_large", (e) => e("errors.page_too_large")],
	["strip_other_chat", (e) => e("errors.strip_other_chat")],
	["video_not_supported", (e) => e("errors.video_not_supported")],
	["browser_unsupported", (e) => e("errors.browser_unsupported")],
	["capability_unavailable", (e) => e("errors.capability_unavailable")],
	["capability_not_implemented", (e) => e("errors.capability_unavailable")],
	["opening_host_unavailable", (e) => e("errors.opening_host_unavailable")],
	["book_exists", (e, t) => e("errors.book_exists", { detail: t })],
	["entry_missing", (e) => e("errors.entry_missing")],
	["host_write_failed", (e) => e("errors.host_write_failed")],
	["host_data_invalid", (e) => e("errors.host_data_invalid")],
	["invalid_value", (e) => e("errors.invalid_value")],
	["copy_blocked", (e) => e("errors.copy_blocked")],
	["translate_outdated", (e) => e("errors.translate_outdated")],
	["command_failed", (e) => e("errors.command_failed")],
	["backup_invalid", (e) => e("errors.backup_invalid")],
	["backup_too_large", (e) => e("errors.backup_too_large")],
	["vocabulary_import_busy", (e) => e("errors.vocabulary_import_busy")],
	["vocabulary_import_cancelled", (e) => e("errors.vocabulary_import_cancelled")],
	["vocabulary_import_invalid_file", (e) => e("errors.vocabulary_import_invalid_file")],
	["vocabulary_import_invalid_format", (e) => e("errors.vocabulary_import_invalid_format")],
	["vocabulary_import_size_limit", (e) => e("errors.vocabulary_import_size_limit")],
	["vocabulary_import_unavailable", (e) => e("errors.vocabulary_import_unavailable")],
	["vocabulary_import_failed", (e) => e("errors.vocabulary_import_failed")],
	["unavailable", (e) => e("errors.key_store_unavailable")],
	["invalid_reference", (e) => e("errors.key_store_unavailable")],
	["invalid_secret", (e) => e("errors.key_store_unavailable")],
	["already_initialized", (e) => e("errors.key_store_unavailable")],
	["not_found", (e) => e("errors.key_not_found")],
	["locked", (e) => e("errors.key_store_locked")],
	["corrupted", (e) => e("errors.key_store_corrupted")],
	["not_exposed", (e) => e("errors.keys_unreadable")],
	["unsupported_host", (e) => e("errors.keys_unreadable")]
]), G = /^([a-z0-9_]+)(?:: (.*))?$/su;
function K(e, t) {
	let n = typeof t == "string" ? t : r(t), [, i = "", a = ""] = G.exec(n) ?? [];
	return W.get(i)?.(e, a) ?? e("errors.unknown", { detail: n });
}
//#endregion
export { c as C, o as D, m as E, a as O, T as S, l as T, O as _, B as a, E as b, N as c, F as d, k as f, v as g, j as h, H as i, i as k, R as l, b as m, U as n, M as o, D as p, V as r, I as s, K as t, z as u, L as v, u as w, C as x, y };
