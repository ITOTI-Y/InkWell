import { C as e, F as t, R as n, _ as r, ct as i, dt as a, g as o, h as s, lt as c, m as l, n as u, t as d, v as f, x as p } from "./AppIcon-C7UkzpEV.js";
import { z as m } from "./get-styles-D_VDS0kT.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/refresh-cw.js
var h = u("refresh-cw", [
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
]), g = [
	"type",
	"disabled",
	"aria-busy",
	"aria-label"
], _ = ["aria-hidden"], v = {
	key: 1,
	class: "iw-btn-label"
}, y = {
	key: 0,
	class: "iw-btn-spinner",
	"aria-hidden": "true"
}, b = /* @__PURE__ */ e({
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
	setup(e, { emit: u }) {
		let h = e, b = u, x = {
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
		}, w = l(() => x[h.variant]), T = l(() => S[h.size]), E = l(() => C[h.size]), D = l(() => h.disabled || h.pending);
		function O(e) {
			D.value || b("click", e);
		}
		return (l, u) => (t(), f("button", {
			type: e.type,
			class: c(["iw-btn", [w.value, T.value]]),
			disabled: D.value,
			"aria-busy": e.pending,
			"aria-label": e.label,
			onClick: O
		}, [s("span", {
			class: c(["iw-btn-content", { "iw-btn-content--pending": e.pending }]),
			"aria-hidden": e.label ? "true" : void 0
		}, [e.icon ? (t(), o(d, {
			key: 0,
			icon: e.icon,
			size: E.value
		}, null, 8, ["icon", "size"])) : r("", !0), e.label ? (t(), f("span", v, a(e.label), 1)) : n(l.$slots, "default", {}, void 0, void 0, 2)], 10, _), e.pending ? (t(), f("span", y, [p(d, {
			icon: i(m),
			size: E.value
		}, null, 8, ["icon", "size"])])) : r("", !0)], 10, g));
	}
});
//#endregion
export { h as n, b as t };
