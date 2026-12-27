import { C as e, F as t, M as n, N as r, S as i, U as a, _ as o, d as s, f as c, g as l, h as u, i as d, j as f, m as p, st as m, t as h, ut as g, v as _, x as v } from "./AppIcon-Vn82Dy5J.js";
import { C as y, l as b, x } from "./stores-MKWzS2ev.js";
import { t as S } from "./use_portal_target-BuetRm_w.js";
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
		let L = i(() => import("./ImageMetadataInspector-DtlipnF6.js").then((e) => e.n)), R = e, z = I, { t: B } = d(), V = S(), H = y(), U = H === void 0 ? null : b(H), W = p(() => {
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
		a(() => R.open, (e, t) => {
			if (e) {
				let e = K(document);
				q = e instanceof HTMLElement ? e : null;
			} else if (t) {
				let e = q;
				q = null, f(() => {
					e?.focus();
				});
			}
		});
		function J(e) {
			R.open && e.key === "Escape" && (e.preventDefault(), G());
		}
		r(() => {
			window.addEventListener("keydown", J);
		}), n(() => {
			window.removeEventListener("keydown", J);
		});
		let Y = p(() => R.selection ? B("common.inspector.selection.kind_gallery_record") : null), X = p(() => R.selection?.record_id ?? null);
		function Z(e) {
			U?.open_preview(e);
		}
		function Q(e) {
			U?.open_quick_edit(e);
		}
		return (n, r) => (t(), l(c, { to: m(V) }, [e.open ? (t(), _(s, { key: 0 }, [u("div", {
			class: "iw-sheet-backdrop is-open",
			"aria-hidden": "true",
			onClick: G
		}), u("aside", {
			class: "iw-inspector is-open",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": m(B)("common.inspector.title"),
			"data-testid": "inspector-sheet"
		}, [
			r[0] ||= u("span", {
				class: "iw-sheet-handle",
				"aria-hidden": "true"
			}, null, -1),
			u("header", w, [u("h2", T, g(m(B)("common.inspector.title")), 1), u("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": m(B)("common.actions.close"),
				onClick: G
			}, [v(h, {
				icon: m(x),
				size: 18
			}, null, 8, ["icon"])], 8, E)]),
			u("div", D, [W.value ? (t(), l(m(L), {
				key: 0,
				record: W.value,
				"record-id": W.value.id,
				"show-preview": !0,
				onClose: G,
				onOpenPreview: Z,
				onQuickEdit: Q
			}, null, 8, ["record", "record-id"])) : e.selection ? (t(), _(s, { key: 1 }, [u("p", O, g(Y.value), 1), u("dl", k, [u("div", A, [u("dt", j, g(m(B)("common.inspector.selection.id_label")), 1), u("dd", M, g(X.value), 1)])])], 64)) : (t(), _("div", N, [u("p", P, g(m(B)("common.inspector.empty_title")), 1), u("p", F, g(m(B)("common.inspector.empty_description")), 1)]))])
		], 8, C)], 64)) : o("", !0)], 8, ["to"]));
	}
});
//#endregion
export { I as default };
