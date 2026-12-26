import { C as e, F as t, G as n, H as r, R as i, _ as a, ct as o, g as s, h as c, m as l, n as u, t as d, v as f, x as p } from "./AppIcon-Vn82Dy5J.js";
import { t as m } from "./AppTooltip-D8hNZnVR.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/minus.js
var h = u("minus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}]]), g = u("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]), _ = [
	"aria-label",
	"aria-pressed",
	"disabled"
], v = /* @__PURE__ */ e({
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
	setup(e, { emit: r }) {
		let i = e, a = r, u = {
			sm: "iw-icon-btn--sm",
			md: "iw-icon-btn--md",
			lg: "iw-icon-btn--lg"
		}, f = {
			sm: 16,
			md: 18,
			lg: 22
		}, h = l(() => u[i.size]), g = l(() => f[i.size]);
		function v(e) {
			i.disabled || a("click", e);
		}
		return (r, i) => (t(), s(m, { content: e.tooltip ?? e.label }, {
			default: n(() => [c("button", {
				type: "button",
				class: o(["iw-icon-btn", [
					h.value,
					e.destructive && "iw-icon-btn--danger",
					e.pressed === !0 && "is-active"
				]]),
				"aria-label": e.label,
				"aria-pressed": e.pressed === null ? void 0 : e.pressed,
				disabled: e.disabled,
				onClick: v
			}, [p(d, {
				icon: e.icon,
				size: g.value
			}, null, 8, ["icon", "size"])], 10, _)]),
			_: 1
		}, 8, ["content"]));
	}
}), y = [
	"id",
	"value",
	"rows",
	"placeholder",
	"disabled",
	"readonly",
	"aria-invalid",
	"aria-describedby",
	"aria-label"
], b = {
	key: 0,
	class: "iw-input-lead",
	"aria-hidden": "true"
}, x = [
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
], S = {
	key: 1,
	class: "iw-input-tail"
}, C = [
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
], w = /* @__PURE__ */ e({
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
	setup(e, { emit: n }) {
		let s = n, u = r(), m = l(() => !!u.tail);
		function h(e) {
			let t = e.target;
			s("update:modelValue", t.value);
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
			onInput: h,
			onBlur: r[0] ||= (e) => s("blur", e),
			onFocus: r[1] ||= (e) => s("focus", e),
			onKeydown: r[2] ||= (e) => s("keydown", e)
		}, null, 40, y)) : e.leadingIcon || m.value ? (t(), f("div", {
			key: 1,
			class: o(["iw-input-group", [e.leadingIcon && "iw-input-group--lead", m.value && "iw-input-group--tail"]])
		}, [
			e.leadingIcon ? (t(), f("span", b, [p(d, {
				icon: e.leadingIcon,
				size: 15
			}, null, 8, ["icon"])])) : a("", !0),
			c("input", {
				id: e.id,
				type: e.type,
				value: e.modelValue,
				class: o(["iw-input", e.size === "sm" && "iw-input--sm"]),
				placeholder: e.placeholder,
				disabled: e.disabled,
				readonly: e.readonly,
				autocomplete: e.autocomplete,
				"aria-invalid": e.invalid ? "true" : void 0,
				"aria-describedby": e.describedBy,
				"aria-label": e.ariaLabel,
				onInput: h,
				onBlur: r[3] ||= (e) => s("blur", e),
				onFocus: r[4] ||= (e) => s("focus", e),
				onKeydown: r[5] ||= (e) => s("keydown", e)
			}, null, 42, x),
			m.value ? (t(), f("span", S, [i(n.$slots, "tail")])) : a("", !0)
		], 2)) : (t(), f("input", {
			key: 2,
			id: e.id,
			type: e.type,
			value: e.modelValue,
			class: o(["iw-input", e.size === "sm" && "iw-input--sm"]),
			placeholder: e.placeholder,
			disabled: e.disabled,
			readonly: e.readonly,
			autocomplete: e.autocomplete,
			"aria-invalid": e.invalid ? "true" : void 0,
			"aria-describedby": e.describedBy,
			"aria-label": e.ariaLabel,
			onInput: h,
			onBlur: r[6] ||= (e) => s("blur", e),
			onFocus: r[7] ||= (e) => s("focus", e),
			onKeydown: r[8] ||= (e) => s("keydown", e)
		}, null, 42, C));
	}
});
//#endregion
export { h as i, v as n, g as r, w as t };
