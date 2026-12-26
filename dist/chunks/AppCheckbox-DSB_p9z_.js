import { A as e, B as t, C as n, F as r, G as i, O as a, R as o, _ as s, at as c, b as l, g as u, m as d, n as f, st as p, t as m, ut as h, x as g } from "./AppIcon-Vn82Dy5J.js";
import { i as _, r as ee, t as te, w as v } from "./use-environment-context-CgnDpNEm.js";
import { F as y, S as b, a as ne, at as x, b as S, c as C, d as re, g as w, l as ie, m as T, s as ae, u as oe, w as se, x as E, y as D } from "./get-styles-CUARyw1E.js";
import { o as O } from "./_prop_utils-BCRpl_dh.js";
import { g as k, m as A, p as j, r as M, v as N } from "./StateSurface-DD8F4Gih.js";
import { n as P } from "./chevron-left-CdYC6Jv-.js";
import { r as F } from "./AppButton-Be9aoYMm.js";
import { i as I } from "./AppInput-GMT-ORRY.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/pencil.js
var L = f("pencil", [["path", {
	d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
	key: "1a8usu"
}], ["path", {
	d: "m15 5 4 4",
	key: "1mk7zo"
}]]);
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+core@1.49.2/node_modules/@zag-js/core/dist/memo.mjs
function R(e, t, n) {
	let r = [], i;
	return (a) => {
		let o = e(a);
		return o.length !== r.length || o.some((e, t) => !y(r[t], e)) ? (r = o, i = t(o, a), n?.onChange?.(i), i) : i;
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/checkbox/use-checkbox-context.js
var [z, B] = _("CheckboxContext"), V = /* @__PURE__ */ n({
	__name: "checkbox-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B();
		return w(), (a, s) => (r(), u(p(T).div, e(p(n).getControlProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), H = re("checkbox").parts("root", "label", "control", "indicator").build(), U = (e) => e.ids?.root ?? `checkbox:${e.id}`, W = (e) => e.ids?.label ?? `checkbox:${e.id}:label`, G = (e) => e.ids?.control ?? `checkbox:${e.id}:control`, K = (e) => e.ids?.hiddenInput ?? `checkbox:${e.id}:input`, q = (e) => e.getById(U(e)), ce = (e) => e.getById(W(e)), J = (e) => e.getById(K(e)), Y = (e, t) => {
	let n = J(e);
	n && (k(n, t === !0), n.indeterminate = t === "indeterminate");
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+checkbox@1.49.2/node_modules/@zag-js/checkbox/dist/checkbox.connect.mjs
function le(e, t) {
	let { send: n, context: r, prop: i, computed: a, scope: o } = e, s = r.get("rendered"), c = !!i("disabled"), l = !!i("readOnly"), u = !!i("required"), d = !!i("invalid"), f = !c && r.get("focused"), p = !c && r.get("focusVisible"), m = a("checked"), h = a("indeterminate"), g = r.get("checked"), _ = {
		"data-active": v(r.get("active")),
		"data-focus": v(f),
		"data-focus-visible": v(p),
		"data-readonly": v(l),
		"data-hover": v(r.get("hovered")),
		"data-disabled": v(c),
		"data-state": h ? "indeterminate" : m ? "checked" : "unchecked",
		"data-invalid": v(d),
		"data-required": v(u)
	};
	return {
		checked: m,
		disabled: c,
		indeterminate: h,
		focused: f,
		checkedState: g,
		setChecked(e) {
			n({
				type: "CHECKED.SET",
				checked: e,
				isTrusted: !1
			});
		},
		toggleChecked() {
			n({
				type: "CHECKED.TOGGLE",
				checked: m,
				isTrusted: !1
			});
		},
		getRootProps() {
			return t.label({
				...H.root.attrs,
				..._,
				dir: i("dir"),
				id: U(o),
				htmlFor: K(o),
				onPointerMove() {
					c || n({
						type: "CONTEXT.SET",
						context: { hovered: !0 }
					});
				},
				onPointerLeave() {
					c || n({
						type: "CONTEXT.SET",
						context: { hovered: !1 }
					});
				},
				onClick(e) {
					x(e) === J(o) && e.stopPropagation();
				}
			});
		},
		getLabelProps() {
			return t.element({
				...H.label.attrs,
				..._,
				dir: i("dir"),
				id: W(o)
			});
		},
		getControlProps() {
			return t.element({
				...H.control.attrs,
				..._,
				dir: i("dir"),
				id: G(o),
				"aria-hidden": !0
			});
		},
		getIndicatorProps() {
			return t.element({
				...H.indicator.attrs,
				..._,
				dir: i("dir"),
				hidden: !h && !m
			});
		},
		getHiddenInputProps() {
			return t.input({
				id: K(o),
				type: "checkbox",
				required: i("required"),
				defaultChecked: m,
				disabled: c,
				"aria-labelledby": s.label ? W(o) : void 0,
				"aria-invalid": d,
				name: i("name"),
				form: i("form"),
				value: i("value"),
				style: j,
				onFocus() {
					let e = ne();
					n({
						type: "CONTEXT.SET",
						context: {
							focused: !0,
							focusVisible: e
						}
					});
				},
				onBlur() {
					n({
						type: "CONTEXT.SET",
						context: {
							focused: !1,
							focusVisible: !1
						}
					});
				},
				onClick(e) {
					if (l) {
						e.preventDefault();
						return;
					}
					let t = e.currentTarget.checked;
					n({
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
//#region ../../node_modules/.pnpm/@zag-js+checkbox@1.49.2/node_modules/@zag-js/checkbox/dist/checkbox.machine.mjs
var { not: X } = E(), ue = b({
	props({ props: e }) {
		return {
			value: "on",
			...e,
			defaultChecked: e.defaultChecked ?? !1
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
	entry: ["syncInputElement"],
	watch({ track: e, context: t, prop: n, action: r }) {
		e([() => n("disabled")], () => {
			r(["removeFocusIfNeeded"]);
		}), e([() => t.get("checked")], () => {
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
			guard: X("isTrusted"),
			actions: ["toggleChecked", "dispatchChangeEvent"]
		}, { actions: ["toggleChecked"] }],
		"CHECKED.SET": [
			{
				guard: X("isTrusted"),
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
	computed: {
		indeterminate: ({ context: e }) => Z(e.get("checked")),
		checked: ({ context: e }) => de(e.get("checked")),
		disabled: ({ context: e, prop: t }) => !!t("disabled") || e.get("fieldsetDisabled")
	},
	states: { ready: {} },
	implementations: {
		guards: {
			isTrusted: ({ event: e }) => !!e.isTrusted,
			isControlled: ({ prop: e }) => e("checked") !== void 0
		},
		effects: {
			trackPressEvent({ context: e, computed: t, scope: n }) {
				if (!t("disabled")) return P({
					pointerNode: q(n),
					keyboardNode: J(n),
					isValidKey: (e) => e.key === " ",
					onPress: () => e.set("active", !1),
					onPressStart: () => e.set("active", !0),
					onPressEnd: () => e.set("active", !1)
				});
			},
			trackFocusVisible({ computed: e, scope: t }) {
				if (!e("disabled")) return ae({ root: t.getRootNode?.() });
			},
			trackFormControlState({ context: e, scope: t }) {
				return N(J(t), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						e.set("checked", e.initial("checked"));
					}
				});
			},
			trackRenderedElements({ context: e, scope: t }) {
				return O({
					getContainerEl: () => q(t),
					getRootNode: () => t.getRootNode(),
					parts: { label: () => ce(t) },
					onChange: (t) => e.set("rendered", t)
				});
			}
		},
		actions: {
			setContext({ context: e, event: t }) {
				for (let n in t.context) e.set(n, t.context[n]);
			},
			syncInputElement({ context: e, scope: t }) {
				Y(t, e.get("checked"));
			},
			restoreInputElement({ context: e, scope: t }) {
				queueMicrotask(() => {
					Y(t, e.get("checked"));
				});
			},
			removeFocusIfNeeded({ context: e, prop: t }) {
				t("disabled") && e.get("focused") && (e.set("focused", !1), e.set("focusVisible", !1));
			},
			setChecked({ context: e, event: t }) {
				e.set("checked", t.checked);
			},
			toggleChecked({ context: e, computed: t }) {
				let n = Z(t("checked")) ? !0 : !t("checked");
				e.set("checked", n);
			},
			dispatchChangeEvent({ computed: e, scope: t }) {
				queueMicrotask(() => {
					let n = J(t);
					A(n, { checked: e("checked") });
				});
			}
		}
	}
});
function Z(e) {
	return e === "indeterminate";
}
function de(e) {
	return !Z(e) && !!e;
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/checkbox/use-checkbox-group-context.js
var [fe, pe] = _("CheckboxGroupContext"), me = /* @__PURE__ */ n({
	__name: "checkbox-hidden-input",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B(), a = M();
		return w(), (s, c) => (r(), u(p(T).input, e({ "aria-describedby": p(a)?.ariaDescribedby }, p(n).getHiddenInputProps(), { "as-child": t.asChild }), {
			default: i(() => [o(s.$slots, "default")]),
			_: 3
		}, 16, ["aria-describedby", "as-child"]));
	}
}), Q = /* @__PURE__ */ n({
	__name: "checkbox-indicator",
	props: {
		indeterminate: { type: Boolean },
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, a = B(), s = d(() => n.indeterminate ? a.value.indeterminate : a.value.checked);
		return w(), (n, c) => (r(), u(p(T).div, e(p(a).getIndicatorProps(), {
			hidden: !s.value,
			"as-child": t.asChild
		}), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["hidden", "as-child"]));
	}
}), he = /* @__PURE__ */ n({
	__name: "checkbox-label",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B();
		return w(), (a, s) => (r(), u(p(T).span, e(p(n).getLabelProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ge = (e = {}, n) => {
	let r = t(), i = ee(te), a = oe(ie), o = M(), s = pe(), l = d(() => {
		let t = c(e);
		return se(s?.value.getItemProps({ value: t.value }) ?? {}, t);
	}), u = d(() => {
		let e = c(l);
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
			...C(e),
			onCheckedChange(t) {
				n?.("checkedChange", t), n?.("update:checked", t.checked), e.onCheckedChange?.(t);
			}
		};
	}), f = D(ue, u);
	return d(() => le(f, S));
}, $ = /* @__PURE__ */ n({
	__name: "checkbox-root",
	props: /*@__PURE__*/ a({
		checked: {},
		defaultChecked: {},
		disabled: { type: Boolean },
		form: {},
		id: {},
		ids: {},
		invalid: { type: Boolean },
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
		let a = ge(t, n);
		return z(a), w(), (n, s) => (r(), u(p(T).label, e(p(a).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), _e = /* @__PURE__ */ n({
	__name: "AppCheckbox",
	props: {
		modelValue: { type: [Boolean, String] },
		label: {},
		labelHidden: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, a = t, o = d(() => n.modelValue === "indeterminate" ? "mixed" : n.modelValue);
		function c(e) {
			a("update:modelValue", e === !0);
		}
		return (t, n) => (r(), u(p($), {
			class: "iw-check-row",
			checked: e.modelValue,
			disabled: e.disabled,
			"onUpdate:checked": c
		}, {
			default: i(() => [
				g(p(V), { class: "iw-check-box" }, {
					default: i(() => [g(p(Q), { class: "iw-check-indicator" }, {
						default: i(() => [g(m, {
							icon: p(F),
							size: 13
						}, null, 8, ["icon"])]),
						_: 1
					}), g(p(Q), {
						indeterminate: "",
						class: "iw-check-indicator"
					}, {
						default: i(() => [g(m, {
							icon: p(I),
							size: 13
						}, null, 8, ["icon"])]),
						_: 1
					})]),
					_: 1
				}),
				e.labelHidden ? s("", !0) : (r(), u(p(he), {
					key: 0,
					class: "iw-check-label"
				}, {
					default: i(() => [l(h(e.label), 1)]),
					_: 1
				})),
				g(p(me), {
					role: "checkbox",
					"aria-checked": o.value,
					"aria-label": e.labelHidden ? e.label : void 0
				}, null, 8, ["aria-checked", "aria-label"])
			]),
			_: 1
		}, 8, ["checked", "disabled"]));
	}
});
//#endregion
export { R as n, L as r, _e as t };
