import { C as e, F as t, R as n, _ as r, ct as i, g as a, h as o, m as s, n as c, st as l, t as u, ut as d, v as f, x as p } from "./AppIcon-Vn82Dy5J.js";
import { z as m } from "./get-styles-CUARyw1E.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/check.js
var h = c("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]), g = c("refresh-cw", [
	["path", {
		d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
		key: "v9h5vc"
	}],
	["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}],
	["path", {
		d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
		key: "3uifl3"
	}],
	["path", {
		d: "M8 16H3v5",
		key: "1cv678"
	}]
]), _ = [
	"type",
	"disabled",
	"aria-busy",
	"aria-label"
], v = ["aria-hidden"], y = {
	key: 1,
	class: "iw-btn-label"
}, b = {
	key: 0,
	class: "iw-btn-spinner",
	"aria-hidden": "true"
}, x = /* @__PURE__ */ e({
	__name: "AppButton",
	props: {
		label: { default: void 0 },
		icon: { default: void 0 },
		variant: { default: "secondary" },
		size: { default: "md" },
		pending: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		type: { default: "button" }
	},
	emits: ["click"],
	setup(e, { emit: c }) {
		let h = e, g = c, x = {
			primary: "iw-btn--primary",
			soft: "iw-btn--soft",
			secondary: void 0,
			ghost: "iw-btn--ghost",
			destructive: "iw-btn--danger"
		}, S = {
			xs: "iw-btn--xs",
			sm: "iw-btn--sm",
			md: void 0
		}, C = {
			xs: 14,
			sm: 15,
			md: 16
		}, w = s(() => x[h.variant]), T = s(() => S[h.size]), E = s(() => C[h.size]), D = s(() => h.disabled || h.pending);
		function O(e) {
			D.value || g("click", e);
		}
		return (s, c) => (t(), f("button", {
			type: e.type,
			class: i(["iw-btn", [w.value, T.value]]),
			disabled: D.value,
			"aria-busy": e.pending,
			"aria-label": e.label,
			onClick: O
		}, [o("span", {
			class: i(["iw-btn-content", { "iw-btn-content--pending": e.pending }]),
			"aria-hidden": e.label ? "true" : void 0
		}, [e.icon ? (t(), a(u, {
			key: 0,
			icon: e.icon,
			size: E.value
		}, null, 8, ["icon", "size"])) : r("", !0), e.label ? (t(), f("span", y, d(e.label), 1)) : n(s.$slots, "default", {}, void 0, void 0, 2)], 10, v), e.pending ? (t(), f("span", b, [p(u, {
			icon: l(m),
			size: E.value
		}, null, 8, ["icon", "size"])])) : r("", !0)], 10, _));
	}
});
//#endregion
export { g as n, h as r, x as t };
