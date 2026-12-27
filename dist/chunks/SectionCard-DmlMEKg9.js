import { A as e, B as t, C as n, F as r, G as i, H as a, L as o, O as s, R as c, _ as l, at as u, b as d, ct as f, d as p, g as m, h, m as g, st as _, ut as v, v as y, x as b } from "./AppIcon-Vn82Dy5J.js";
import { T as x, i as S, r as ee, t as te, w as C } from "./use-environment-context-CgnDpNEm.js";
import { J as w, S as T, a as E, at as D, b as O, c as k, d as ne, g as A, l as re, m as j, mt as ie, s as ae, u as oe, ut as se, x as ce, y as M } from "./get-styles-CUARyw1E.js";
import { o as N } from "./_prop_utils-BCRpl_dh.js";
import { m as P, p as F, v as I } from "./StateSurface-DsMHm2jR.js";
import { _ as L, y as R } from "./number-CXG91GRh.js";
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/segment-group/use-segment-group-context.js
var [z, B] = S("SegmentGroupContext"), V = ne("radio-group").parts("root", "label", "item", "itemText", "itemControl", "indicator"), H = V.build(), U = (e) => e.ids?.root ?? `radio-group:${e.id}`, W = (e) => e.ids?.label ?? `radio-group:${e.id}:label`, G = (e, t) => e.ids?.item?.(t) ?? `radio-group:${e.id}:radio:${t}`, K = (e, t) => e.ids?.itemHiddenInput?.(t) ?? `radio-group:${e.id}:radio:input:${t}`, le = (e, t) => e.ids?.itemControl?.(t) ?? `radio-group:${e.id}:radio:control:${t}`, q = (e, t) => e.ids?.itemLabel?.(t) ?? `radio-group:${e.id}:radio:label:${t}`, J = (e) => e.ids?.indicator ?? `radio-group:${e.id}:indicator`, Y = (e) => e.getById(U(e)), ue = (e, t) => e.getById(K(e, t)), de = (e) => e.getById(J(e)), fe = (e) => Y(e)?.querySelector("input:not(:disabled)"), pe = (e) => Y(e)?.querySelector("input:not(:disabled):checked"), X = (e) => {
	let t = `input[type=radio]${x(U(e))}`;
	return w(Y(e), t);
}, me = (e, t) => {
	if (t) return e.getById(G(e, t));
}, he = (e) => ({
	x: e?.offsetLeft ?? 0,
	y: e?.offsetTop ?? 0,
	width: e?.offsetWidth ?? 0,
	height: e?.offsetHeight ?? 0
}), ge = (e) => e.getById(W(e));
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+radio-group@1.49.2/node_modules/@zag-js/radio-group/dist/radio-group.connect.mjs
function _e(e, t) {
	let { context: n, send: r, computed: i, prop: a, scope: o } = e, s = n.get("rendered"), c = i("isDisabled"), l = a("invalid"), u = a("readOnly");
	function d(e) {
		return {
			value: e.value,
			invalid: !!e.invalid || !!l,
			disabled: !!e.disabled || c,
			checked: n.get("value") === e.value,
			focused: n.get("focusedValue") === e.value,
			focusVisible: n.get("focusVisibleValue") === e.value,
			hovered: n.get("hoveredValue") === e.value,
			active: n.get("activeValue") === e.value
		};
	}
	function f(e) {
		let t = d(e);
		return {
			"data-focus": C(t.focused),
			"data-focus-visible": C(t.focusVisible),
			"data-disabled": C(t.disabled),
			"data-readonly": C(u),
			"data-state": t.checked ? "checked" : "unchecked",
			"data-hover": C(t.hovered),
			"data-invalid": C(t.invalid),
			"data-orientation": a("orientation"),
			"data-ssr": C(n.get("ssr"))
		};
	}
	let p = () => {
		(pe(o) ?? fe(o))?.focus();
	};
	return {
		focus: p,
		value: n.get("value"),
		setValue(e) {
			r({
				type: "SET_VALUE",
				value: e,
				isTrusted: !1
			});
		},
		clearValue() {
			r({
				type: "SET_VALUE",
				value: null,
				isTrusted: !1
			});
		},
		getRootProps() {
			return t.element({
				...H.root.attrs,
				role: "radiogroup",
				id: U(o),
				"aria-labelledby": s.label ? W(o) : void 0,
				"aria-required": a("required") || void 0,
				"aria-disabled": c || void 0,
				"aria-readonly": u || void 0,
				"data-orientation": a("orientation"),
				"data-disabled": C(c),
				"data-invalid": C(l),
				"data-required": C(a("required")),
				"aria-orientation": a("orientation"),
				dir: a("dir"),
				style: { position: "relative" }
			});
		},
		getLabelProps() {
			return t.element({
				...H.label.attrs,
				dir: a("dir"),
				"data-orientation": a("orientation"),
				"data-disabled": C(c),
				"data-invalid": C(l),
				"data-required": C(a("required")),
				id: W(o),
				onClick: p
			});
		},
		getItemState: d,
		getItemProps(e) {
			let n = d(e);
			return t.label({
				...H.item.attrs,
				dir: a("dir"),
				id: G(o, e.value),
				htmlFor: K(o, e.value),
				...f(e),
				onPointerMove() {
					n.disabled || n.hovered || r({
						type: "SET_HOVERED",
						value: e.value,
						hovered: !0
					});
				},
				onPointerLeave() {
					n.disabled || r({
						type: "SET_HOVERED",
						value: null
					});
				},
				onPointerDown(t) {
					n.disabled || se(t) && (n.focused && t.pointerType === "mouse" && t.preventDefault(), r({
						type: "SET_ACTIVE",
						value: e.value,
						active: !0
					}));
				},
				onPointerUp() {
					n.disabled || r({
						type: "SET_ACTIVE",
						value: null
					});
				},
				onClick() {
					!n.disabled && ie() && ue(o, e.value)?.focus();
				}
			});
		},
		getItemTextProps(e) {
			return t.element({
				...H.itemText.attrs,
				dir: a("dir"),
				id: q(o, e.value),
				...f(e)
			});
		},
		getItemControlProps(e) {
			let n = d(e);
			return t.element({
				...H.itemControl.attrs,
				dir: a("dir"),
				id: le(o, e.value),
				"data-active": C(n.active),
				"aria-hidden": !0,
				...f(e)
			});
		},
		getItemHiddenInputProps(e) {
			let n = d(e);
			return t.input({
				"data-ownedby": U(o),
				id: K(o, e.value),
				type: "radio",
				name: a("name") || a("id"),
				form: a("form"),
				value: e.value,
				required: a("required"),
				"aria-labelledby": q(o, e.value),
				"aria-invalid": n.invalid || void 0,
				onClick(t) {
					if (u) {
						t.preventDefault();
						return;
					}
					t.currentTarget.checked && r({
						type: "SET_VALUE",
						value: e.value,
						isTrusted: !0
					});
				},
				onBlur() {
					r({
						type: "SET_FOCUSED",
						value: null,
						focused: !1,
						focusVisible: !1
					});
				},
				onFocus() {
					let t = E();
					r({
						type: "SET_FOCUSED",
						value: e.value,
						focused: !0,
						focusVisible: t
					});
				},
				onKeyDown(t) {
					t.defaultPrevented || t.key === " " && r({
						type: "SET_ACTIVE",
						value: e.value,
						active: !0
					});
				},
				onKeyUp(e) {
					e.defaultPrevented || e.key === " " && r({
						type: "SET_ACTIVE",
						value: null
					});
				},
				disabled: n.disabled || u,
				defaultChecked: n.checked,
				style: F
			});
		},
		getIndicatorProps() {
			let e = n.get("indicatorRect"), i = n.get("animateIndicator");
			return t.element({
				id: J(o),
				...H.indicator.attrs,
				dir: a("dir"),
				hidden: n.get("value") == null || ve(e),
				"data-disabled": C(c),
				"data-orientation": a("orientation"),
				onTransitionEnd(e) {
					D(e) === e.currentTarget && r({ type: "INDICATOR_TRANSITION_END" });
				},
				style: {
					"--transition-property": "left, top, width, height",
					"--left": L(e?.x),
					"--top": L(e?.y),
					"--width": L(e?.width),
					"--height": L(e?.height),
					position: "absolute",
					willChange: i ? "var(--transition-property)" : "auto",
					transitionProperty: i ? "var(--transition-property)" : "none",
					transitionDuration: i ? "var(--transition-duration, 150ms)" : "0ms",
					transitionTimingFunction: "var(--transition-timing-function)",
					[a("orientation") === "horizontal" ? "left" : "top"]: a("orientation") === "horizontal" ? "var(--left)" : "var(--top)"
				}
			});
		}
	};
}
var ve = (e) => e == null || e.width === 0 && e.height === 0 && e.x === 0 && e.y === 0, { not: ye } = ce(), be = T({
	props({ props: e }) {
		return {
			orientation: "vertical",
			...e
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t }) {
		return {
			rendered: t(() => ({ defaultValue: { label: !0 } })),
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				onChange(t) {
					e("onValueChange")?.({ value: t });
				}
			})),
			activeValue: t(() => ({ defaultValue: null })),
			focusedValue: t(() => ({ defaultValue: null })),
			focusVisibleValue: t(() => ({ defaultValue: null })),
			hoveredValue: t(() => ({ defaultValue: null })),
			indicatorRect: t(() => ({ defaultValue: null })),
			animateIndicator: t(() => ({ defaultValue: !1 })),
			fieldsetDisabled: t(() => ({ defaultValue: !1 })),
			ssr: t(() => ({ defaultValue: !0 }))
		};
	},
	refs() {
		return {
			indicatorCleanup: null,
			focusVisibleValue: null,
			prevValue: null
		};
	},
	computed: { isDisabled: ({ prop: e, context: t }) => !!e("disabled") || t.get("fieldsetDisabled") },
	entry: [
		"syncPrevValue",
		"syncIndicatorRect",
		"syncSsr"
	],
	exit: ["cleanupObserver"],
	effects: [
		"trackFormControlState",
		"trackFocusVisible",
		"trackRenderedElements"
	],
	watch({ track: e, action: t, context: n }) {
		e([() => n.get("value")], () => {
			t([
				"syncIndicatorAnimation",
				"syncIndicatorRect",
				"syncInputElements"
			]);
		});
	},
	on: {
		SET_VALUE: [{
			guard: ye("isTrusted"),
			actions: ["setValue", "dispatchChangeEvent"]
		}, { actions: ["setValue"] }],
		SET_HOVERED: { actions: ["setHovered"] },
		SET_ACTIVE: { actions: ["setActive"] },
		SET_FOCUSED: { actions: ["setFocused"] },
		INDICATOR_TRANSITION_END: { actions: ["clearIndicatorAnimation"] }
	},
	states: { idle: {} },
	implementations: {
		guards: { isTrusted: ({ event: e }) => !!e.isTrusted },
		effects: {
			trackRenderedElements({ context: e, scope: t }) {
				return N({
					getContainerEl: () => Y(t),
					getRootNode: () => t.getRootNode(),
					parts: { label: () => ge(t) },
					onChange: (t) => e.set("rendered", t)
				});
			},
			trackFormControlState({ context: e, scope: t }) {
				return I(Y(t), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						e.set("value", e.initial("value"));
					}
				});
			},
			trackFocusVisible({ scope: e }) {
				return ae({ root: e.getRootNode?.() });
			}
		},
		actions: {
			setValue({ context: e, event: t }) {
				e.set("value", t.value);
			},
			setHovered({ context: e, event: t }) {
				e.set("hoveredValue", t.value);
			},
			setActive({ context: e, event: t }) {
				e.set("activeValue", t.value);
			},
			setFocused({ context: e, event: t }) {
				e.set("focusedValue", t.value);
				let n = t.value != null && t.focusVisible ? t.value : null;
				e.set("focusVisibleValue", n);
			},
			syncPrevValue({ context: e, refs: t }) {
				t.set("prevValue", e.get("value"));
			},
			syncIndicatorAnimation({ context: e, refs: t }) {
				let n = t.get("prevValue"), r = e.get("value"), i = n != null && r != null && n !== r;
				e.set("animateIndicator", i), t.set("prevValue", r);
			},
			clearIndicatorAnimation({ context: e }) {
				e.set("animateIndicator", !1);
			},
			syncInputElements({ context: e, scope: t }) {
				X(t).forEach((t) => {
					t.checked = t.value === e.get("value");
				});
			},
			cleanupObserver({ refs: e }) {
				e.get("indicatorCleanup")?.();
			},
			syncSsr({ context: e }) {
				e.set("ssr", !1);
			},
			syncIndicatorRect({ context: e, scope: t, refs: n }) {
				if (n.get("indicatorCleanup")?.(), !de(t)) return;
				let r = e.get("value"), i = me(t, r);
				if (r == null || !i) {
					e.set("indicatorRect", null);
					return;
				}
				let a = () => {
					e.set("indicatorRect", he(i));
				};
				a();
				let o = R.observe(i, a);
				n.set("indicatorCleanup", o);
			},
			dispatchChangeEvent({ context: e, scope: t }) {
				X(t).forEach((t) => {
					let n = t.value === e.get("value");
					n !== t.checked && P(t, { checked: n });
				});
			}
		}
	}
}), Z = V.rename("segment-group").build(), xe = /* @__PURE__ */ n({
	__name: "segment-group-indicator",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B();
		return A(), (a, o) => (r(), m(_(j).div, e(_(n).getIndicatorProps(), {
			"as-child": t.asChild,
			"data-scope": _(Z).indicator.attrs["data-scope"],
			"data-part": _(Z).indicator.attrs["data-part"]
		}), {
			default: i(() => [c(a.$slots, "default")]),
			_: 3
		}, 16, [
			"as-child",
			"data-scope",
			"data-part"
		]));
	}
}), [Se, Ce] = S("SegmentGroupItemContext"), [we, Q] = S("SegmentGroupItemPropsContext"), Te = /* @__PURE__ */ n({
	__name: "segment-group-item-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B(), a = Q();
		return A(), (o, s) => (r(), m(_(j).div, e(_(n).getItemControlProps(_(a)), {
			"as-child": t.asChild,
			"data-scope": _(Z).itemControl.attrs["data-scope"],
			"data-part": _(Z).itemControl.attrs["data-part"]
		}), {
			default: i(() => [c(o.$slots, "default")]),
			_: 3
		}, 16, [
			"as-child",
			"data-scope",
			"data-part"
		]));
	}
}), Ee = /* @__PURE__ */ n({
	__name: "segment-group-item-hidden-input",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B(), a = Q();
		return A(), (o, s) => (r(), m(_(j).input, e(_(n).getItemHiddenInputProps(_(a)), { "as-child": t.asChild }), {
			default: i(() => [c(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), De = /* @__PURE__ */ n({
	__name: "segment-group-item-text",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = B(), a = Q();
		return A(), (o, s) => (r(), m(_(j).span, e(_(n).getItemTextProps(_(a)), {
			"data-scope": _(Z).itemText.attrs["data-scope"],
			"data-part": _(Z).itemText.attrs["data-part"],
			"as-child": t.asChild
		}), {
			default: i(() => [c(o.$slots, "default")]),
			_: 3
		}, 16, [
			"data-scope",
			"data-part",
			"as-child"
		]));
	}
}), Oe = /* @__PURE__ */ n({
	__name: "segment-group-item",
	props: {
		value: {},
		disabled: { type: Boolean },
		invalid: { type: Boolean },
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, a = B();
		return we(n), Se(g(() => a.value.getItemState(n))), A(), (o, s) => (r(), m(_(j).label, e(_(a).getItemProps(n), {
			"data-scope": _(Z).item.attrs["data-scope"],
			"data-part": _(Z).item.attrs["data-part"],
			"as-child": t.asChild
		}), {
			default: i(() => [c(o.$slots, "default")]),
			_: 3
		}, 16, [
			"data-scope",
			"data-part",
			"as-child"
		]));
	}
}), ke = (e = {}, n) => {
	let r = t(), i = ee(te), a = oe(re), o = g(() => {
		let t = u(e);
		return {
			id: r,
			dir: a.value.dir,
			value: t.modelValue,
			getRootNode: i?.value.getRootNode,
			...k(t),
			onValueChange: (e) => {
				n?.("valueChange", e), n?.("update:modelValue", e.value), t.onValueChange?.(e);
			}
		};
	}), s = M(be, o);
	return g(() => _e(s, O));
}, Ae = /* @__PURE__ */ n({
	__name: "segment-group-root",
	props: /*@__PURE__*/ s({
		defaultValue: {},
		disabled: { type: Boolean },
		form: {},
		id: {},
		ids: {},
		invalid: { type: Boolean },
		modelValue: {},
		name: {},
		orientation: {},
		readOnly: { type: Boolean },
		required: { type: Boolean },
		asChild: { type: Boolean }
	}, {
		disabled: void 0,
		invalid: void 0,
		readOnly: void 0,
		required: void 0
	}),
	emits: ["valueChange", "update:modelValue"],
	setup(t, { emit: n }) {
		let a = ke(t, n);
		return z(a), A(), (n, o) => (r(), m(_(j).div, e(_(a).getRootProps(), {
			"data-scope": _(Z).root.attrs["data-scope"],
			"data-part": _(Z).root.attrs["data-part"],
			"as-child": t.asChild
		}), {
			default: i(() => [c(n.$slots, "default")]),
			_: 3
		}, 16, [
			"data-scope",
			"data-part",
			"as-child"
		]));
	}
}), $ = /* @__PURE__ */ n({
	__name: "SegmentedControl",
	props: {
		modelValue: {},
		options: {},
		label: {},
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = t;
		function a(e) {
			e !== null && n("update:modelValue", e);
		}
		return (t, n) => (r(), m(_(Ae), {
			class: "iw-seg",
			"model-value": e.modelValue,
			disabled: e.disabled,
			orientation: "horizontal",
			"aria-label": e.label,
			"onUpdate:modelValue": a
		}, {
			default: i(() => [b(_(xe)), (r(!0), y(p, null, o(e.options, (e) => (r(), m(_(Oe), {
				key: e.value,
				class: "iw-seg-btn",
				value: e.value
			}, {
				default: i(() => [
					b(_(De), { class: "iw-seg-btn-label" }, {
						default: i(() => [d(v(e.label), 1)]),
						_: 2
					}, 1024),
					b(_(Te)),
					b(_(Ee))
				]),
				_: 2
			}, 1032, ["value"]))), 128))]),
			_: 1
		}, 8, [
			"model-value",
			"disabled",
			"aria-label"
		]));
	}
}), je = {
	key: 0,
	class: "iw-card-head"
}, Me = { class: "iw-card-heading" }, Ne = {
	key: 0,
	class: "iw-card-title"
}, Pe = {
	key: 1,
	class: "iw-card-sub"
}, Fe = {
	key: 0,
	class: "iw-card-actions"
}, Ie = { class: "iw-card-body" }, Le = {
	key: 1,
	class: "iw-card-foot"
}, Re = /* @__PURE__ */ n({
	__name: "SectionCard",
	props: {
		title: { default: void 0 },
		subtitle: { default: void 0 },
		variant: { default: "default" },
		flush: {
			type: Boolean,
			default: !1
		},
		interactive: {
			type: Boolean,
			default: !1
		},
		selected: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let t = e, n = a(), i = g(() => !!(t.title || t.subtitle || n["header-action"])), o = g(() => [
			"iw-card",
			t.variant === "tinted" && "iw-card--tinted",
			t.variant === "sunken" && "iw-card--sunken",
			t.variant === "glass" && "iw-card--glass",
			t.flush && "iw-card--flush",
			t.interactive && "iw-card--interactive",
			t.selected && "iw-card--selected"
		]);
		return (t, a) => (r(), y("section", { class: f(o.value) }, [
			i.value ? (r(), y("header", je, [h("div", Me, [e.title ? (r(), y("h2", Ne, v(e.title), 1)) : l("", !0), e.subtitle ? (r(), y("p", Pe, v(e.subtitle), 1)) : l("", !0)]), _(n)["header-action"] ? (r(), y("div", Fe, [c(t.$slots, "header-action")])) : l("", !0)])) : l("", !0),
			h("div", Ie, [c(t.$slots, "default")]),
			_(n).footer ? (r(), y("footer", Le, [c(t.$slots, "footer")])) : l("", !0)
		], 2));
	}
});
//#endregion
export { $ as n, Re as t };
