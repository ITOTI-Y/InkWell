import { C as e, D as t, F as n, M as r, N as i, S as a, U as o, _ as s, d as c, f as l, g as u, h as d, i as f, j as p, m, st as h, t as g, ut as _, v, x as y } from "./AppIcon-Vn82Dy5J.js";
import { C as b, l as x, x as S } from "./stores-BrlPIGJT.js";
import { r as C } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/shell/use_portal_target.ts
function w() {
	let e = t(C);
	if (e === void 0) throw Error("No portal target was provided: every portal must render inside the Shadow Root's dedicated portal element (see contracts/portal_keys.ts). Wrap this component tree in <PortalProvider>.");
	return e;
}
//#endregion
//#region src/ui/shell/InspectorSheet.vue?vue&type=script&setup=true&lang.ts
var T = ["aria-label"], E = { class: "iw-inspector-head" }, D = { class: "iw-card-title truncate" }, O = ["aria-label"], k = { class: "iw-inspector-body" }, A = { class: "text-xs font-semibold text-iw-text-muted" }, j = { class: "iw-stack iw-stack--xs text-xs" }, M = { class: "iw-row iw-row--between" }, N = { class: "text-iw-text-muted" }, P = { class: "iw-mono iw-num truncate" }, F = {
	key: 2,
	class: "iw-state-surface"
}, I = { class: "iw-state-title" }, L = { class: "iw-state-desc" }, R = /* @__PURE__ */ e({
	__name: "InspectorSheet",
	props: {
		open: { type: Boolean },
		selection: {}
	},
	emits: ["update:open"],
	setup(e, { emit: t }) {
		let C = a(() => import("./ImageMetadataInspector-DbV0py0n.js").then((e) => e.n)), R = e, z = t, { t: B } = f(), V = w(), H = b(), U = H === void 0 ? null : x(H), W = m(() => {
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
		o(() => R.open, (e, t) => {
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
			R.open && e.key === "Escape" && (e.preventDefault(), G());
		}
		i(() => {
			window.addEventListener("keydown", J);
		}), r(() => {
			window.removeEventListener("keydown", J);
		});
		let Y = m(() => R.selection ? B("common.inspector.selection.kind_gallery_record") : null), X = m(() => R.selection?.record_id ?? null);
		function Z(e) {
			U?.open_preview(e);
		}
		function Q(e) {
			U?.open_quick_edit(e);
		}
		return (t, r) => (n(), u(l, { to: h(V) }, [e.open ? (n(), v(c, { key: 0 }, [d("div", {
			class: "iw-sheet-backdrop is-open",
			"aria-hidden": "true",
			onClick: G
		}), d("aside", {
			class: "iw-inspector is-open",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": h(B)("common.inspector.title"),
			"data-testid": "inspector-sheet"
		}, [
			r[0] ||= d("span", {
				class: "iw-sheet-handle",
				"aria-hidden": "true"
			}, null, -1),
			d("header", E, [d("h2", D, _(h(B)("common.inspector.title")), 1), d("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": h(B)("common.actions.close"),
				onClick: G
			}, [y(g, {
				icon: h(S),
				size: 18
			}, null, 8, ["icon"])], 8, O)]),
			d("div", k, [W.value ? (n(), u(h(C), {
				key: 0,
				record: W.value,
				"record-id": W.value.id,
				"show-preview": !0,
				onClose: G,
				onOpenPreview: Z,
				onQuickEdit: Q
			}, null, 8, ["record", "record-id"])) : e.selection ? (n(), v(c, { key: 1 }, [d("p", A, _(Y.value), 1), d("dl", j, [d("div", M, [d("dt", N, _(h(B)("common.inspector.selection.id_label")), 1), d("dd", P, _(X.value), 1)])])], 64)) : (n(), v("div", F, [d("p", I, _(h(B)("common.inspector.empty_title")), 1), d("p", L, _(h(B)("common.inspector.empty_description")), 1)]))])
		], 8, T)], 64)) : s("", !0)], 8, ["to"]));
	}
});
//#endregion
export { R as default };
