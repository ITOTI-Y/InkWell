import { C as e, F as t, S as n, ct as r, d as i, dt as a, g as o, h as s, i as c, m as l, nt as u, t as d, ut as f, v as p, x as m } from "./AppIcon-C7UkzpEV.js";
import { D as h, N as g, h as _ } from "./stores-Dyfnc8BE.js";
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
		let I = n(() => import("./ImageMetadataInspector-D9vuxCNa.js").then((e) => e.n)), L = e, R = F, { t: z } = c(), B = u(!1), V = g(), H = V === void 0 ? null : _(V), U = l(() => {
			let e = L.selection?.record_id;
			return e === void 0 || H === null ? null : H.records.find((t) => t.id === e) ?? null;
		}), W = l(() => L.selection ? z("common.inspector.selection.kind_gallery_record") : null), G = l(() => L.selection?.record_id ?? null), K = l(() => ({ "--iw-inspector-w": `${String(q(L.width))}px` }));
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
		return (n, c) => (t(), p("aside", {
			class: "iw-inspector is-open relative",
			style: f(K.value),
			"aria-label": r(z)("common.inspector.title"),
			"data-testid": "context-inspector"
		}, [
			s("div", {
				role: "separator",
				"aria-orientation": "vertical",
				tabindex: "0",
				class: "absolute inset-y-0 left-0 z-10 w-2 cursor-col-resize touch-none",
				"data-dragging": B.value,
				"aria-valuenow": L.width,
				"aria-valuemin": M,
				"aria-valuemax": N,
				"aria-label": r(z)("common.inspector.title"),
				onPointerdown: J,
				onKeydown: Y
			}, null, 40, y),
			s("header", b, [s("h2", x, a(r(z)("common.inspector.title")), 1), s("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": r(z)("common.actions.close"),
				onClick: c[0] ||= (e) => R("close")
			}, [m(d, {
				icon: r(h),
				size: 16
			}, null, 8, ["icon"])], 8, S)]),
			s("div", C, [U.value ? (t(), o(r(I), {
				key: 0,
				record: U.value,
				"record-id": U.value.id,
				"show-preview": !0,
				onClose: c[1] ||= (e) => R("close"),
				onOpenPreview: X
			}, null, 8, ["record", "record-id"])) : e.selection ? (t(), p(i, { key: 1 }, [s("p", w, a(W.value), 1), s("dl", T, [s("div", E, [s("dt", D, a(r(z)("common.inspector.selection.id_label")), 1), s("dd", O, a(G.value), 1)])])], 64)) : (t(), p("div", k, [s("p", A, a(r(z)("common.inspector.empty_title")), 1), s("p", j, a(r(z)("common.inspector.empty_description")), 1)]))])
		], 12, v));
	}
});
//#endregion
export { F as default };
