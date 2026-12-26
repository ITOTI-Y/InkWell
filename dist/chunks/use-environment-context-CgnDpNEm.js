import { D as e, I as t, m as n } from "./AppIcon-Vn82Dy5J.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/shared.mjs
var r = (e, t) => e.map((n, r) => e[(Math.max(t, 0) + r) % e.length]), i = (...e) => (t) => e.reduce((e, t) => t(e), t), a = () => void 0, o = (e) => typeof e == "object" && !!e, s = 2147483647, c = (e) => e ? "" : void 0, l = (e) => e ? "true" : void 0, u = /\\/g, d = /"/g, f = (e) => globalThis.CSS?.escape?.(e) ?? e.replace(u, "\\\\").replace(d, "\\\""), p = (e) => `[data-ownedby~="${f(String(e))}"]`, m = 1, h = 9, g = 11, _ = (e) => o(e) && e.nodeType === m && typeof e.nodeName == "string", v = (e) => o(e) && e.nodeType === m && typeof e.nodeName == "string", y = (e) => o(e) && e.nodeType === h, b = (e) => o(e) && e === e.window, x = (e) => v(e) ? e.localName || "" : "#document";
function S(e) {
	return [
		"html",
		"body",
		"#document"
	].includes(x(e));
}
var C = (e) => o(e) && e.nodeType !== void 0, w = (e) => C(e) && e.nodeType === g && "host" in e, T = (e) => v(e) && e.localName === "input", E = (e) => !!e?.matches("a[href]"), D = (e) => v(e) ? e.offsetWidth > 0 || e.offsetHeight > 0 || e.getClientRects().length > 0 : !1;
function O(e) {
	return e ? F(e.getRootNode()) === e : !1;
}
var k = /(textarea|select)/;
function A(e) {
	if (e == null || !v(e)) return !1;
	try {
		return T(e) && e.selectionStart != null || k.test(e.localName) || e.isContentEditable || e.getAttribute("contenteditable") === "true" || e.getAttribute("contenteditable") === "";
	} catch {
		return !1;
	}
}
function j(e, t) {
	if (!e || !t || !v(e) || !C(t)) return !1;
	if (v(t) && e === t || e.contains(t)) return !0;
	let n = t.getRootNode?.();
	if (n && w(n)) {
		let n = t;
		for (; n;) {
			if (e === n) return !0;
			n = n.parentNode || n.host;
		}
	}
	let r = t.ownerDocument?.defaultView?.frameElement;
	return r && t.ownerDocument !== e.ownerDocument ? j(e, r) : !1;
}
function M(e) {
	return y(e) ? e : b(e) ? e.document : e?.ownerDocument ?? document;
}
function N(e) {
	return M(e).documentElement;
}
function P(e) {
	return w(e) ? P(e.host) : y(e) ? e.defaultView ?? window : v(e) ? e.ownerDocument?.defaultView ?? window : window;
}
function F(e) {
	let t = e.activeElement;
	for (; t?.shadowRoot;) {
		let e = t.shadowRoot.activeElement;
		if (!e || e === t) break;
		t = e;
	}
	return t;
}
function I(e, t) {
	return !e || e === M(e).body ? !1 : !t.some((t) => j(t, e));
}
function L(e) {
	if (x(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || w(e) && e.host || N(e);
	return w(t) ? t.host : t;
}
function R(e) {
	let t;
	try {
		if (t = e.getRootNode({ composed: !0 }), y(t) || w(t)) return t;
	} catch {}
	return e.ownerDocument ?? document;
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/utils/create-context.js
var z = (n) => {
	let r = Symbol(n);
	return [
		(e) => t(r, e),
		(t) => e(r, t),
		r
	];
}, [B, V] = z("EnvironmentContext"), H = n(() => ({
	getRootNode: () => document,
	getDocument: () => document,
	getWindow: () => window
}));
//#endregion
export { l as C, i as D, a as E, r as O, s as S, p as T, I as _, j as a, S as b, L as c, O as d, E as f, D as g, _ as h, z as i, R as l, A as m, B as n, F as o, y as p, V as r, M as s, H as t, P as u, v, c as w, w as x, T as y };
