import { C as e, F as t, H as n, K as r, R as i, _ as a, g as o, h as s, lt as c, m as l, n as u, t as d, v as f, x as p } from "./AppIcon-C7UkzpEV.js";
import { t as m } from "./AppTooltip-DC7LdgfF.js";
import { t as h } from "./keyboard-CvwNYkWK.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/minus.js
var g = u("minus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}]]), _ = u("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]), v = [
	"aria-label",
	"aria-pressed",
	"disabled"
], y = /* @__PURE__ */ e({
	__name: "IconButton",
	props: {
		icon: {},
		label: {},
		tooltip: { default: void 0 },
		size: { default: "md" },
		pressed: {
			type: [Boolean, null],
			default: null
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		destructive: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["click"],
	setup(e, { emit: n }) {
		let i = e, a = n, u = {
			sm: "iw-icon-btn--sm",
			md: "iw-icon-btn--md",
			lg: "iw-icon-btn--lg"
		}, f = {
			sm: 16,
			md: 18,
			lg: 22
		}, h = l(() => u[i.size]), g = l(() => f[i.size]);
		function _(e) {
			i.disabled || a("click", e);
		}
		return (n, i) => (t(), o(m, { content: e.tooltip ?? e.label }, {
			default: r(() => [s("button", {
				type: "button",
				class: c(["iw-icon-btn", [
					h.value,
					e.destructive && "iw-icon-btn--danger",
					e.pressed === !0 && "is-active"
				]]),
				"aria-label": e.label,
				"aria-pressed": e.pressed === null ? void 0 : e.pressed,
				disabled: e.disabled,
				onClick: _
			}, [p(d, {
				icon: e.icon,
				size: g.value
			}, null, 8, ["icon", "size"])], 10, v)]),
			_: 1
		}, 8, ["content"]));
	}
}), b = [
	"id",
	"value",
	"rows",
	"placeholder",
	"disabled",
	"readonly",
	"aria-invalid",
	"aria-describedby",
	"aria-label"
], x = {
	key: 0,
	class: "iw-input-lead",
	"aria-hidden": "true"
}, S = [
	"id",
	"type",
	"value",
	"placeholder",
	"disabled",
	"readonly",
	"autocomplete",
	"aria-invalid",
	"aria-describedby",
	"aria-label"
], C = {
	key: 1,
	class: "iw-input-tail"
}, w = [
	"id",
	"type",
	"value",
	"placeholder",
	"disabled",
	"readonly",
	"autocomplete",
	"aria-invalid",
	"aria-describedby",
	"aria-label"
], T = /* @__PURE__ */ e({
	__name: "AppInput",
	props: {
		modelValue: {},
		type: { default: "text" },
		placeholder: { default: void 0 },
		size: { default: "md" },
		leadingIcon: { default: void 0 },
		multiline: {
			type: Boolean,
			default: !1
		},
		rows: { default: 3 },
		disabled: {
			type: Boolean,
			default: !1
		},
		readonly: {
			type: Boolean,
			default: !1
		},
		invalid: {
			type: Boolean,
			default: !1
		},
		autocomplete: { default: void 0 },
		id: { default: void 0 },
		describedBy: { default: void 0 },
		ariaLabel: { default: void 0 }
	},
	emits: [
		"update:modelValue",
		"blur",
		"focus",
		"keydown"
	],
	setup(e, { emit: r }) {
		let o = r, u = n(), m = l(() => !!u.tail);
		function g(e) {
			let t = e.target;
			o("update:modelValue", t.value);
		}
		function _(e) {
			h(e) || o("keydown", e);
		}
		return (n, r) => e.multiline ? (t(), f("textarea", {
			key: 0,
			id: e.id,
			value: e.modelValue,
			rows: e.rows,
			class: "iw-textarea",
			placeholder: e.placeholder,
			disabled: e.disabled,
			readonly: e.readonly,
			"aria-invalid": e.invalid ? "true" : void 0,
			"aria-describedby": e.describedBy,
			"aria-label": e.ariaLabel,
			onInput: g,
			onBlur: r[0] ||= (e) => o("blur", e),
			onFocus: r[1] ||= (e) => o("focus", e),
			onKeydown: _
		}, null, 40, b)) : e.leadingIcon || m.value ? (t(), f("div", {
			key: 1,
			class: c(["iw-input-group", [e.leadingIcon && "iw-input-group--lead", m.value && "iw-input-group--tail"]])
		}, [
			e.leadingIcon ? (t(), f("span", x, [p(d, {
				icon: e.leadingIcon,
				size: 15
			}, null, 8, ["icon"])])) : a("", !0),
			s("input", {
				id: e.id,
				type: e.type,
				value: e.modelValue,
				class: c(["iw-input", e.size === "sm" && "iw-input--sm"]),
				placeholder: e.placeholder,
				disabled: e.disabled,
				readonly: e.readonly,
				autocomplete: e.autocomplete,
				"aria-invalid": e.invalid ? "true" : void 0,
				"aria-describedby": e.describedBy,
				"aria-label": e.ariaLabel,
				onInput: g,
				onBlur: r[2] ||= (e) => o("blur", e),
				onFocus: r[3] ||= (e) => o("focus", e),
				onKeydown: _
			}, null, 42, S),
			m.value ? (t(), f("span", C, [i(n.$slots, "tail")])) : a("", !0)
		], 2)) : (t(), f("input", {
			key: 2,
			id: e.id,
			type: e.type,
			value: e.modelValue,
			class: c(["iw-input", e.size === "sm" && "iw-input--sm"]),
			placeholder: e.placeholder,
			disabled: e.disabled,
			readonly: e.readonly,
			autocomplete: e.autocomplete,
			"aria-invalid": e.invalid ? "true" : void 0,
			"aria-describedby": e.describedBy,
			"aria-label": e.ariaLabel,
			onInput: g,
			onBlur: r[4] ||= (e) => o("blur", e),
			onFocus: r[5] ||= (e) => o("focus", e),
			onKeydown: _
		}, null, 42, w));
	}
});
//#endregion
export { g as i, y as n, _ as r, T as t };
