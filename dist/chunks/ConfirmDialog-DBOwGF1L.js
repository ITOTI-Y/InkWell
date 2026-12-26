import { C as e, D as t, F as n, G as r, _ as i, b as a, ct as o, f as s, g as c, h as l, st as u, t as d, tt as f, ut as p, v as m, x as h } from "./AppIcon-Vn82Dy5J.js";
import { z as g } from "./get-styles-CUARyw1E.js";
import { a as _, c as v, d as y, l as b, o as x, s as S, u as C } from "./StateSurface-DD8F4Gih.js";
import { r as w } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/components/ConfirmDialog.vue?vue&type=script&setup=true&lang.ts
var T = { class: "iw-dialog-head" }, E = { class: "iw-dialog-foot" }, D = ["disabled"], O = [
	"disabled",
	"aria-busy",
	"aria-label"
], k = { class: "iw-btn-label" }, A = {
	key: 0,
	class: "iw-btn-spinner",
	"aria-hidden": "true"
}, j = /* @__PURE__ */ e({
	__name: "ConfirmDialog",
	props: {
		open: { type: Boolean },
		title: {},
		description: {},
		confirmLabel: {},
		cancelLabel: {},
		pending: {
			type: Boolean,
			default: !1
		},
		destructive: {
			type: Boolean,
			default: !0
		}
	},
	emits: ["update:open", "confirm"],
	setup(e, { emit: j }) {
		let M = j, N = t(w, void 0), P = f(null);
		function F(e) {
			M("update:open", e);
		}
		function I() {
			M("confirm");
		}
		return (t, f) => (n(), c(u(x), {
			open: e.open,
			role: "alertdialog",
			"close-on-interact-outside": !1,
			"close-on-escape": !0,
			"initial-focus-el": () => P.value,
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": F
		}, {
			default: r(() => [(n(), c(s, {
				to: u(N),
				disabled: !u(N)
			}, [h(u(y), { class: "iw-dialog-backdrop" }), h(u(S), { class: "iw-dialog-positioner" }, {
				default: r(() => [h(u(b), { class: "iw-dialog iw-dialog--sm" }, {
					default: r(() => [
						f[0] ||= l("span", {
							class: "iw-sheet-handle",
							"aria-hidden": "true"
						}, null, -1),
						l("header", T, [h(u(_), { class: "iw-dialog-title" }, {
							default: r(() => [a(p(e.title), 1)]),
							_: 1
						})]),
						h(u(v), { class: "iw-dialog-desc" }, {
							default: r(() => [a(p(e.description), 1)]),
							_: 1
						}),
						l("footer", E, [h(u(C), { "as-child": "" }, {
							default: r(() => [l("button", {
								ref_key: "cancel_button",
								ref: P,
								type: "button",
								class: "iw-btn",
								disabled: e.pending
							}, p(e.cancelLabel), 9, D)]),
							_: 1
						}), l("button", {
							type: "button",
							class: o(["iw-btn", e.destructive ? "iw-btn--danger" : "iw-btn--primary"]),
							disabled: e.pending,
							"aria-busy": e.pending,
							"aria-label": e.confirmLabel,
							onClick: I
						}, [l("span", {
							class: o(["iw-btn-content", { "iw-btn-content--pending": e.pending }]),
							"aria-hidden": "true"
						}, [l("span", k, p(e.confirmLabel), 1)], 2), e.pending ? (n(), m("span", A, [h(d, {
							icon: u(g),
							size: 16
						}, null, 8, ["icon"])])) : i("", !0)], 10, O)])
					]),
					_: 1
				})]),
				_: 1
			})], 8, ["to", "disabled"]))]),
			_: 1
		}, 8, ["open", "initial-focus-el"]));
	}
});
//#endregion
export { j as t };
