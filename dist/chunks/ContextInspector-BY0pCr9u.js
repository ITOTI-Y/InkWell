import { C as e, F as t, S as n, d as r, g as i, h as a, i as o, lt as s, m as c, st as l, t as u, tt as d, ut as f, v as p, x as m } from "./AppIcon-Vn82Dy5J.js";
import { C as h, l as g, x as _ } from "./stores-BrlPIGJT.js";
//#region src/ui/shell/ContextInspector.vue?vue&type=script&setup=true&lang.ts
var v = ["aria-label"], y = [
	"data-dragging",
	"aria-valuenow",
	"aria-label"
], b = { class: "iw-inspector-head" }, x = { class: "iw-card-title truncate" }, S = ["aria-label"], C = { class: "iw-inspector-body" }, w = { class: "text-xs font-semibold text-iw-text-muted" }, T = { class: "iw-stack iw-stack--xs text-xs" }, E = { class: "iw-row iw-row--between" }, D = { class: "text-iw-text-muted" }, O = { class: "iw-mono iw-num truncate" }, k = {
	key: 2,
	class: "iw-state-surface"
}, A = { class: "iw-state-title" }, j = { class: "iw-state-desc" }, M = 240, N = 720, P = 16, F = /* @__PURE__ */ e({
	__name: "ContextInspector",
	props: {
		width: {},
		selection: {}
	},
	emits: ["resize", "close"],
	setup(e, { emit: F }) {
		let I = n(() => import("./ImageMetadataInspector-DbV0py0n.js").then((e) => e.n)), L = e, R = F, { t: z } = o(), B = d(!1), V = h(), H = V === void 0 ? null : g(V), U = c(() => {
			let e = L.selection?.record_id;
			return e === void 0 || H === null ? null : H.records.find((t) => t.id === e) ?? null;
		}), W = c(() => L.selection ? z("common.inspector.selection.kind_gallery_record") : null), G = c(() => L.selection?.record_id ?? null), K = c(() => ({ "--iw-inspector-w": `${String(q(L.width))}px` }));
		function q(e) {
			return Math.min(N, Math.max(M, e));
		}
		function J(e) {
			if (e.button !== 0) return;
			e.preventDefault();
			let t = e.clientX, n = L.width, r = e.pointerId, i = e.currentTarget;
			i.setPointerCapture(r), B.value = !0;
			function a(e) {
				let r = t - e.clientX;
				R("resize", q(n + r));
			}
			function o() {
				i.hasPointerCapture(r) && i.releasePointerCapture(r), i.removeEventListener("pointermove", a), i.removeEventListener("pointerup", o), i.removeEventListener("pointercancel", o), B.value = !1;
			}
			i.addEventListener("pointermove", a), i.addEventListener("pointerup", o), i.addEventListener("pointercancel", o);
		}
		function Y(e) {
			e.key === "ArrowLeft" ? (e.preventDefault(), R("resize", q(L.width + P))) : e.key === "ArrowRight" && (e.preventDefault(), R("resize", q(L.width - P)));
		}
		function X(e) {
			H?.open_preview(e);
		}
		function Z(e) {
			H?.open_quick_edit(e);
		}
		return (n, o) => (t(), p("aside", {
			class: "iw-inspector is-open relative",
			style: s(K.value),
			"aria-label": l(z)("common.inspector.title"),
			"data-testid": "context-inspector"
		}, [
			a("div", {
				role: "separator",
				"aria-orientation": "vertical",
				tabindex: "0",
				class: "absolute inset-y-0 left-0 z-10 w-2 cursor-col-resize touch-none",
				"data-dragging": B.value,
				"aria-valuenow": L.width,
				"aria-valuemin": M,
				"aria-valuemax": N,
				"aria-label": l(z)("common.inspector.title"),
				onPointerdown: J,
				onKeydown: Y
			}, null, 40, y),
			a("header", b, [a("h2", x, f(l(z)("common.inspector.title")), 1), a("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": l(z)("common.actions.close"),
				onClick: o[0] ||= (e) => R("close")
			}, [m(u, {
				icon: l(_),
				size: 16
			}, null, 8, ["icon"])], 8, S)]),
			a("div", C, [U.value ? (t(), i(l(I), {
				key: 0,
				record: U.value,
				"record-id": U.value.id,
				"show-preview": !0,
				onClose: o[1] ||= (e) => R("close"),
				onOpenPreview: X,
				onQuickEdit: Z
			}, null, 8, ["record", "record-id"])) : e.selection ? (t(), p(r, { key: 1 }, [a("p", w, f(W.value), 1), a("dl", T, [a("div", E, [a("dt", D, f(l(z)("common.inspector.selection.id_label")), 1), a("dd", O, f(G.value), 1)])])], 64)) : (t(), p("div", k, [a("p", A, f(l(z)("common.inspector.empty_title")), 1), a("p", j, f(l(z)("common.inspector.empty_description")), 1)]))])
		], 12, v));
	}
});
//#endregion
export { F as default };
