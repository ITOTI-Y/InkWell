import { C as e, F as t, M as n, S as r, W as i, _ as a, ct as o, d as s, dt as c, f as l, g as u, h as d, i as f, j as p, m, t as h, v as g, x as _ } from "./AppIcon-C7UkzpEV.js";
import { D as v, N as y, h as b } from "./stores-RVPvGwLL.js";
import { i as x } from "./keyboard-CvwNYkWK.js";
import { t as S } from "./use_portal_target-Dx9fTZMf.js";
//#region src/ui/shell/InspectorSheet.vue?vue&type=script&setup=true&lang.ts
var C = ["aria-label"], w = { class: "iw-inspector-head" }, T = { class: "iw-card-title truncate" }, E = ["aria-label"], D = { class: "iw-inspector-body" }, O = { class: "text-xs font-semibold text-iw-text-muted" }, k = { class: "iw-stack iw-stack--xs text-xs" }, A = { class: "iw-row iw-row--between" }, j = { class: "text-iw-text-muted" }, M = { class: "iw-mono iw-num truncate" }, N = {
	key: 2,
	class: "iw-state-surface"
}, P = { class: "iw-state-title" }, F = { class: "iw-state-desc" }, I = /* @__PURE__ */ e({
	__name: "InspectorSheet",
	props: {
		open: { type: Boolean },
		selection: {}
	},
	emits: ["update:open"],
	setup(e, { emit: I }) {
		let L = r(() => import("./ImageMetadataInspector-CJeJctZe.js").then((e) => e.n)), R = e, z = I, { t: B } = f(), V = S(), H = y(), U = H === void 0 ? null : b(H), W = m(() => {
			let e = R.selection?.record_id;
			return e === void 0 || U === null ? null : U.records.find((t) => t.id === e) ?? null;
		});
		function G() {
			z("update:open", !1);
		}
		function K(e) {
			let t = e.activeElement;
			return t?.shadowRoot ? K(t.shadowRoot) : t;
		}
		let q = null;
		i(() => R.open, (e, t) => {
			if (e) {
				let e = K(document);
				q = e instanceof HTMLElement ? e : null;
			} else if (t) {
				let e = q;
				q = null, p(() => {
					e?.focus();
				});
			}
		});
		function J(e) {
			R.open && e.key === "Escape" && !e.defaultPrevented && (e.preventDefault(), G());
		}
		n(x(J));
		let Y = m(() => R.selection ? B("common.inspector.selection.kind_gallery_record") : null), X = m(() => R.selection?.record_id ?? null);
		function Z(e) {
			U?.open_preview(e);
		}
		return (n, r) => (t(), u(l, { to: o(V) }, [e.open ? (t(), g(s, { key: 0 }, [d("div", {
			class: "iw-sheet-backdrop is-open",
			"aria-hidden": "true",
			onClick: G
		}), d("aside", {
			class: "iw-inspector is-open",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": o(B)("common.inspector.title"),
			"data-testid": "inspector-sheet"
		}, [
			r[0] ||= d("span", {
				class: "iw-sheet-handle",
				"aria-hidden": "true"
			}, null, -1),
			d("header", w, [d("h2", T, c(o(B)("common.inspector.title")), 1), d("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": o(B)("common.actions.close"),
				onClick: G
			}, [_(h, {
				icon: o(v),
				size: 18
			}, null, 8, ["icon"])], 8, E)]),
			d("div", D, [W.value ? (t(), u(o(L), {
				key: 0,
				record: W.value,
				"record-id": W.value.id,
				"show-preview": !0,
				onClose: G,
				onOpenPreview: Z
			}, null, 8, ["record", "record-id"])) : e.selection ? (t(), g(s, { key: 1 }, [d("p", O, c(Y.value), 1), d("dl", k, [d("div", A, [d("dt", j, c(o(B)("common.inspector.selection.id_label")), 1), d("dd", M, c(X.value), 1)])])], 64)) : (t(), g("div", N, [d("p", P, c(o(B)("common.inspector.empty_title")), 1), d("p", F, c(o(B)("common.inspector.empty_description")), 1)]))])
		], 8, C)], 64)) : a("", !0)], 8, ["to"]));
	}
});
//#endregion
export { I as default };
