import { A as e, B as t, C as n, F as r, G as i, O as a, R as o, _ as s, at as c, g as l, h as u, m as d, st as f, ut as p, v as m, x as h } from "./AppIcon-Vn82Dy5J.js";
import { i as g, r as ee, t as _, w as v } from "./use-environment-context-CgnDpNEm.js";
import { S as y, a as b, at as te, b as x, c as S, d as C, g as w, l as ne, m as T, mt as re, s as ie, u as E, x as D, y as O } from "./get-styles-CUARyw1E.js";
import { o as k, t as A } from "./_prop_utils-BCRpl_dh.js";
import { g as j, m as M, p as N, r as P, v as F } from "./StateSurface-DD8F4Gih.js";
import { n as I } from "./chevron-left-CdYC6Jv-.js";
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/switch/use-switch-context.js
var [L, R] = g("SwitchContext"), z = /* @__PURE__ */ n({
	__name: "switch-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = R();
		return w(), (a, s) => (r(), l(f(T).span, e(f(n).getControlProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), B = /* @__PURE__ */ n({
	__name: "switch-hidden-input",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = R(), a = P();
		return w(), (s, c) => (r(), l(f(T).input, e({ "aria-describedby": f(a)?.ariaDescribedby }, f(n).getHiddenInputProps(), { "as-child": t.asChild }), {
			default: i(() => [o(s.$slots, "default")]),
			_: 3
		}, 16, ["aria-describedby", "as-child"]));
	}
}), V = /* @__PURE__ */ n({
	__name: "switch-label",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = R();
		return w(), (a, s) => (r(), l(f(T).span, e(f(n).getLabelProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), H = C("switch").parts("root", "label", "control", "thumb").build(), U = (e) => e.ids?.root ?? `switch:${e.id}`, W = (e) => e.ids?.label ?? `switch:${e.id}:label`, G = (e) => e.ids?.thumb ?? `switch:${e.id}:thumb`, K = (e) => e.ids?.control ?? `switch:${e.id}:control`, q = (e) => e.ids?.hiddenInput ?? `switch:${e.id}:input`, J = (e) => e.getById(U(e)), Y = (e) => e.getById(W(e)), X = (e) => e.getById(q(e)), Z = (e, t) => {
	let n = X(e);
	n && j(n, t);
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+switch@1.49.2/node_modules/@zag-js/switch/dist/switch.connect.mjs
function ae(e, t) {
	let { context: n, send: r, prop: i, scope: a } = e, o = n.get("rendered"), s = !!i("disabled"), c = !!i("readOnly"), l = !!i("required"), u = !!n.get("checked"), d = !s && n.get("focused"), f = !s && n.get("focusVisible"), p = !s && n.get("active"), m = {
		"data-active": v(p),
		"data-focus": v(d),
		"data-focus-visible": v(f),
		"data-readonly": v(c),
		"data-hover": v(n.get("hovered")),
		"data-disabled": v(s),
		"data-state": u ? "checked" : "unchecked",
		"data-invalid": v(i("invalid")),
		"data-required": v(l)
	};
	return {
		checked: u,
		disabled: s,
		focused: d,
		setChecked(e) {
			r({
				type: "CHECKED.SET",
				checked: e,
				isTrusted: !1
			});
		},
		toggleChecked() {
			r({
				type: "CHECKED.TOGGLE",
				checked: u,
				isTrusted: !1
			});
		},
		getRootProps() {
			return t.label({
				...H.root.attrs,
				...m,
				dir: i("dir"),
				id: U(a),
				htmlFor: q(a),
				onPointerMove() {
					s || r({
						type: "CONTEXT.SET",
						context: { hovered: !0 }
					});
				},
				onPointerLeave() {
					s || r({
						type: "CONTEXT.SET",
						context: { hovered: !1 }
					});
				},
				onClick(e) {
					s || (te(e) === X(a) && e.stopPropagation(), re() && X(a)?.focus());
				}
			});
		},
		getLabelProps() {
			return t.element({
				...H.label.attrs,
				...m,
				dir: i("dir"),
				id: W(a)
			});
		},
		getThumbProps() {
			return t.element({
				...H.thumb.attrs,
				...m,
				dir: i("dir"),
				id: G(a),
				"aria-hidden": !0
			});
		},
		getControlProps() {
			return t.element({
				...H.control.attrs,
				...m,
				dir: i("dir"),
				id: K(a),
				"aria-hidden": !0
			});
		},
		getHiddenInputProps() {
			return t.input({
				id: q(a),
				type: "checkbox",
				required: i("required"),
				defaultChecked: u,
				disabled: s,
				"aria-labelledby": o.label ? W(a) : void 0,
				"aria-invalid": i("invalid"),
				name: i("name"),
				form: i("form"),
				value: i("value"),
				style: N,
				onFocus() {
					let e = b();
					r({
						type: "CONTEXT.SET",
						context: {
							focused: !0,
							focusVisible: e
						}
					});
				},
				onBlur() {
					r({
						type: "CONTEXT.SET",
						context: {
							focused: !1,
							focusVisible: !1
						}
					});
				},
				onClick(e) {
					if (c) {
						e.preventDefault();
						return;
					}
					let t = e.currentTarget.checked;
					r({
						type: "CHECKED.SET",
						checked: t,
						isTrusted: !0
					});
				}
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+switch@1.49.2/node_modules/@zag-js/switch/dist/switch.machine.mjs
var { not: Q } = D(), oe = y({
	props({ props: e }) {
		return {
			defaultChecked: !1,
			label: "switch",
			value: "on",
			...e
		};
	},
	initialState() {
		return "ready";
	},
	context({ prop: e, bindable: t }) {
		return {
			checked: t(() => ({
				defaultValue: e("defaultChecked"),
				value: e("checked"),
				onChange(t) {
					e("onCheckedChange")?.({ checked: t });
				}
			})),
			fieldsetDisabled: t(() => ({ defaultValue: !1 })),
			focusVisible: t(() => ({ defaultValue: !1 })),
			active: t(() => ({ defaultValue: !1 })),
			focused: t(() => ({ defaultValue: !1 })),
			hovered: t(() => ({ defaultValue: !1 })),
			rendered: t(() => ({ defaultValue: { label: !0 } }))
		};
	},
	computed: { isDisabled: ({ context: e, prop: t }) => t("disabled") || e.get("fieldsetDisabled") },
	watch({ track: e, prop: t, context: n, action: r }) {
		e([() => t("disabled")], () => {
			r(["removeFocusIfNeeded"]);
		}), e([() => n.get("checked")], () => {
			r(["syncInputElement"]);
		});
	},
	effects: [
		"trackFormControlState",
		"trackPressEvent",
		"trackFocusVisible",
		"trackRenderedElements"
	],
	on: {
		"CHECKED.TOGGLE": [{
			guard: Q("isTrusted"),
			actions: ["toggleChecked", "dispatchChangeEvent"]
		}, { actions: ["toggleChecked"] }],
		"CHECKED.SET": [
			{
				guard: Q("isTrusted"),
				actions: ["setChecked", "dispatchChangeEvent"]
			},
			{
				guard: "isControlled",
				actions: ["setChecked", "restoreInputElement"]
			},
			{ actions: ["setChecked"] }
		],
		"CONTEXT.SET": { actions: ["setContext"] }
	},
	states: { ready: {} },
	implementations: {
		guards: {
			isTrusted: ({ event: e }) => !!e.isTrusted,
			isControlled: ({ prop: e }) => e("checked") !== void 0
		},
		effects: {
			trackPressEvent({ computed: e, scope: t, context: n }) {
				if (!e("isDisabled")) return I({
					pointerNode: J(t),
					keyboardNode: X(t),
					isValidKey: (e) => e.key === " ",
					onPress: () => n.set("active", !1),
					onPressStart: () => n.set("active", !0),
					onPressEnd: () => n.set("active", !1)
				});
			},
			trackFocusVisible({ computed: e, scope: t }) {
				if (!e("isDisabled")) return ie({ root: t.getRootNode() });
			},
			trackFormControlState({ context: e, send: t, scope: n }) {
				return F(X(n), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						t({
							type: "CHECKED.SET",
							checked: !!e.initial("checked"),
							src: "form-reset"
						});
					}
				});
			},
			trackRenderedElements({ context: e, scope: t }) {
				return k({
					getContainerEl: () => J(t),
					getRootNode: () => t.getRootNode(),
					parts: { label: () => Y(t) },
					onChange: (t) => e.set("rendered", t)
				});
			}
		},
		actions: {
			setContext({ context: e, event: t }) {
				for (let n in t.context) e.set(n, t.context[n]);
			},
			syncInputElement({ context: e, scope: t }) {
				Z(t, !!e.get("checked"));
			},
			restoreInputElement({ context: e, scope: t }) {
				queueMicrotask(() => {
					Z(t, !!e.get("checked"));
				});
			},
			removeFocusIfNeeded({ context: e, prop: t }) {
				t("disabled") && e.set("focused", !1);
			},
			setChecked({ context: e, event: t }) {
				e.set("checked", t.checked);
			},
			toggleChecked({ context: e }) {
				e.set("checked", !e.get("checked"));
			},
			dispatchChangeEvent({ context: e, scope: t }) {
				queueMicrotask(() => {
					let n = X(t);
					M(n, { checked: e.get("checked") });
				});
			}
		}
	}
}), se = (e = {}, n) => {
	let r = t(), i = ee(_), a = E(ne), o = P(), s = d(() => {
		let t = c(e);
		return {
			id: r,
			ids: {
				label: o?.value.ids.label,
				hiddenInput: o?.value.ids.control
			},
			disabled: o?.value.disabled,
			readOnly: o?.value.readOnly,
			invalid: o?.value.invalid,
			required: o?.value.required,
			dir: a.value.dir,
			getRootNode: i?.value.getRootNode,
			...S(t),
			onCheckedChange(e) {
				n?.("checkedChange", e), n?.("update:checked", e.checked), t.onCheckedChange?.(e);
			}
		};
	}), l = O(oe, s);
	return d(() => ae(l, x));
}, ce = /* @__PURE__ */ n({
	__name: "switch-root",
	props: /*@__PURE__*/ a({
		checked: { type: Boolean },
		defaultChecked: { type: Boolean },
		disabled: { type: Boolean },
		form: {},
		id: {},
		ids: {},
		invalid: { type: Boolean },
		label: {},
		name: {},
		readOnly: { type: Boolean },
		required: { type: Boolean },
		value: {},
		asChild: { type: Boolean }
	}, {
		checked: void 0,
		defaultChecked: void 0,
		disabled: void 0,
		invalid: void 0,
		readOnly: void 0,
		required: void 0
	}),
	emits: ["checkedChange", "update:checked"],
	setup(t, { emit: n }) {
		let a = se(t, n);
		return L(a), w(), (n, s) => (r(), l(f(T).label, e(f(a).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), le = /* @__PURE__ */ n({
	__name: "switch-thumb",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = R();
		return w(), (a, s) => (r(), l(f(T).span, e(f(n).getThumbProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), $ = { class: "iw-label" }, ue = {
	key: 0,
	class: "iw-hint"
}, de = /* @__PURE__ */ n({
	__name: "AppSwitch",
	props: {
		modelValue: { type: Boolean },
		label: {},
		labelHidden: {
			type: Boolean,
			default: !1
		},
		description: { default: void 0 },
		disabled: {
			type: Boolean,
			default: !1
		},
		id: { default: void 0 },
		describedBy: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(t, { emit: n }) {
		let a = t, o = n;
		function c(e) {
			o("update:modelValue", e);
		}
		let g = d(() => A({
			id: a.id,
			"aria-describedby": a.describedBy,
			"aria-label": a.labelHidden ? a.label : void 0
		}));
		return (n, a) => (r(), l(f(ce), {
			class: "iw-switch-row",
			checked: t.modelValue,
			disabled: t.disabled,
			"onUpdate:checked": c
		}, {
			default: i(() => [
				t.labelHidden ? s("", !0) : (r(), l(f(V), {
					key: 0,
					class: "iw-field-meta"
				}, {
					default: i(() => [u("span", $, p(t.label), 1), t.description ? (r(), m("span", ue, p(t.description), 1)) : s("", !0)]),
					_: 1
				})),
				h(f(z), { class: "iw-switch-track" }, {
					default: i(() => [h(f(le), { class: "iw-switch-thumb" })]),
					_: 1
				}),
				h(f(B), e(g.value, {
					role: "switch",
					"aria-checked": t.modelValue
				}), null, 16, ["aria-checked"])
			]),
			_: 1
		}, 8, ["checked", "disabled"]));
	}
});
//#endregion
export { de as t };
