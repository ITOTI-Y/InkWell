import { C as e, D as t, F as n, K as r, _ as i, b as a, ct as o, dt as s, f as c, g as l, h as u, lt as d, nt as f, t as p, v as m, x as h } from "./AppIcon-C7UkzpEV.js";
import { z as g } from "./get-styles-D_VDS0kT.js";
import { a as _, c as v, d as y, l as b, o as x, s as S, u as C } from "./StateSurface-BBic8gqj.js";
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
		return (t, f) => (n(), l(o(x), {
			open: e.open,
			role: "alertdialog",
			"close-on-interact-outside": !1,
			"close-on-escape": !0,
			"initial-focus-el": () => P.value,
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": F
		}, {
			default: r(() => [(n(), l(c, {
				to: o(N),
				disabled: !o(N)
			}, [h(o(y), { class: "iw-dialog-backdrop" }), h(o(S), { class: "iw-dialog-positioner" }, {
				default: r(() => [h(o(b), { class: "iw-dialog iw-dialog--sm" }, {
					default: r(() => [
						f[0] ||= u("span", {
							class: "iw-sheet-handle",
							"aria-hidden": "true"
						}, null, -1),
						u("header", T, [h(o(_), { class: "iw-dialog-title" }, {
							default: r(() => [a(s(e.title), 1)]),
							_: 1
						})]),
						h(o(v), { class: "iw-dialog-desc" }, {
							default: r(() => [a(s(e.description), 1)]),
							_: 1
						}),
						u("footer", E, [h(o(C), { "as-child": "" }, {
							default: r(() => [u("button", {
								ref_key: "cancel_button",
								ref: P,
								type: "button",
								class: "iw-btn",
								disabled: e.pending
							}, s(e.cancelLabel), 9, D)]),
							_: 1
						}), u("button", {
							type: "button",
							class: d(["iw-btn", e.destructive ? "iw-btn--danger" : "iw-btn--primary"]),
							disabled: e.pending,
							"aria-busy": e.pending,
							"aria-label": e.confirmLabel,
							onClick: I
						}, [u("span", {
							class: d(["iw-btn-content", { "iw-btn-content--pending": e.pending }]),
							"aria-hidden": "true"
						}, [u("span", k, s(e.confirmLabel), 1)], 2), e.pending ? (n(), m("span", A, [h(p, {
							icon: o(g),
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
