import { A as e, B as t, C as n, F as r, G as i, O as a, R as o, _ as s, at as c, g as l, m as u, st as d } from "./AppIcon-Vn82Dy5J.js";
import { C as ee, T as f, a as p, d as m, i as h, r as g, t as _, w as v } from "./use-environment-context-CgnDpNEm.js";
import { J as te, N as ne, Q as y, S as re, _ as ie, b, c as ae, d as oe, et as se, f as ce, g as x, h as le, k as ue, l as de, m as S, mt as C, n as w, p as T, r as fe, t as pe, tt as me, u as he, ut as ge, w as E, y as D } from "./get-styles-CUARyw1E.js";
import { a as O, f as k, i as A, l as j, n as M, o as N, p as P, r as F } from "./_prop_utils-BCRpl_dh.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/proxy-tab-focus.mjs
function I(e) {
	return e == null ? null : typeof e == "function" ? e() : e;
}
function L(e, t, n) {
	if (!t) return null;
	let r = P(e.ownerDocument.body, { getShadowRoot: n }), i = r.indexOf(t);
	if (i === -1) return null;
	for (let t = i + 1; t < r.length; t++) {
		let n = r[t];
		if (!p(e, n)) return n;
	}
	return null;
}
function _e(e, t = {}) {
	let { triggerElement: n, onFocus: r, onFocusEnter: i, getShadowRoot: a } = t, o = (I(e) ?? I(n))?.ownerDocument || document;
	function s(t) {
		if (t.key !== "Tab") return;
		let o = I(e), s = I(n);
		if (!o) return;
		let [c, l] = k(o, {
			includeContainer: !0,
			getShadowRoot: a
		}), u = !c && !l, d = null;
		if (t.shiftKey && (m(c) || u)) d = s;
		else if (!t.shiftKey && m(s)) i?.(), d = c;
		else if (!t.shiftKey && (m(l) || u)) d = L(o, s, a);
		else if (t.shiftKey) {
			let e = L(o, s, a);
			m(e) && (i?.(), d = l);
		}
		d && (t.preventDefault(), typeof r == "function" ? r(d) : d.focus());
	}
	return me(o, "keydown", s, !0);
}
function ve(e, t) {
	let { defer: n, ...r } = t, i = n ? se : (e) => e(), a = [];
	return a.push(i(() => {
		a.push(_e(e, r));
	})), () => {
		a.forEach((e) => e?.());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/popover/use-popover-context.js
var [ye, R] = h("PopoverContext"), be = /* @__PURE__ */ n({
	__name: "popover-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = R(), a = T(), c = u(() => E(n.value.getContentProps(), a.value.presenceProps));
		return x(), (n, u) => d(a).unmounted ? s("", !0) : (r(), l(d(S).div, e({ key: 0 }, c.value, { "as-child": t.asChild }), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), xe = /* @__PURE__ */ n({
	__name: "popover-positioner",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = R(), a = T();
		return x(), (c, u) => d(a).unmounted ? s("", !0) : (r(), l(d(S).div, e({ key: 0 }, d(n).getPositionerProps(), { "as-child": t.asChild }), {
			default: i(() => [o(c.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), z = oe("popover").parts("arrow", "arrowTip", "anchor", "trigger", "indicator", "positioner", "content", "title", "description", "closeTrigger").build(), B = (e) => e.ids?.anchor ?? `popover:${e.id}:anchor`, V = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `popover:${e.id}:trigger:${t}` : `popover:${e.id}:trigger` : ne(n) ? n(t) : n;
}, H = (e) => e.ids?.content ?? `popover:${e.id}:content`, U = (e) => e.ids?.positioner ?? `popover:${e.id}:popper`, Se = (e) => e.ids?.arrow ?? `popover:${e.id}:arrow`, W = (e) => e.ids?.title ?? `popover:${e.id}:title`, G = (e) => e.ids?.description ?? `popover:${e.id}:desc`, Ce = (e) => e.ids?.closeTrigger ?? `popover:${e.id}:close`, K = (e) => e.getById(B(e)), q = (e) => e.getById(V(e)), J = (e) => te(e.getRootNode(), `[data-scope="popover"][data-part="trigger"]${f(e.id)}`), Y = (e, t) => t == null ? q(e) ?? J(e)[0] : e.getById(V(e, t)), X = (e) => e.getById(H(e)), Z = (e) => e.getById(U(e)), Q = (e) => e.getById(W(e)), $ = (e) => e.getById(G(e)), we = { closeTriggerLabel: "close" };
function Te(e, t) {
	let { state: n, context: r, send: i, computed: a, prop: o, scope: s } = e, c = ue(we, o("translations")), l = n.matches("open"), u = r.get("currentPlacement"), d = u ? fe(u) : void 0, f = a("currentPortalled"), p = r.get("renderedElements"), m = r.get("triggerValue"), h = pe({
		...o("positioning"),
		placement: u
	});
	return {
		portalled: f,
		open: l,
		setOpen(e) {
			i({
				type: e ? "OPEN" : "CLOSE",
				replaces: "open"
			});
		},
		triggerValue: m,
		setTriggerValue(e) {
			i({
				type: "TRIGGER_VALUE.SET",
				value: e
			});
		},
		reposition(e = {}) {
			i({
				type: "POSITIONING.SET",
				options: e
			});
		},
		getArrowProps() {
			return t.element({
				id: Se(s),
				...z.arrow.attrs,
				dir: o("dir"),
				style: h.arrow
			});
		},
		getArrowTipProps() {
			return t.element({
				...z.arrowTip.attrs,
				dir: o("dir"),
				style: h.arrowTip
			});
		},
		getAnchorProps() {
			return t.element({
				...z.anchor.attrs,
				dir: o("dir"),
				id: B(s)
			});
		},
		getTriggerProps(e = {}) {
			let { value: n } = e, r = n != null && m === n;
			return t.button({
				...z.trigger.attrs,
				dir: o("dir"),
				type: "button",
				"data-placement": u,
				"data-side": d,
				id: V(s, n),
				"data-ownedby": s.id,
				"data-value": n,
				"data-current": v(r),
				"aria-haspopup": "dialog",
				"aria-expanded": n == null ? l : l && r,
				"data-state": l ? "open" : "closed",
				"aria-controls": H(s),
				onPointerDown(e) {
					ge(e) && C() && e.currentTarget.focus();
				},
				onClick(e) {
					e.defaultPrevented || i({
						type: l && n != null && !r ? "TRIGGER_VALUE.SET" : "TOGGLE",
						value: n
					});
				},
				onBlur(e) {
					i({
						type: "TRIGGER_BLUR",
						target: e.relatedTarget
					});
				}
			});
		},
		getIndicatorProps() {
			return t.element({
				...z.indicator.attrs,
				dir: o("dir"),
				"data-state": l ? "open" : "closed"
			});
		},
		getPositionerProps() {
			return t.element({
				id: U(s),
				...z.positioner.attrs,
				dir: o("dir"),
				style: h.floating
			});
		},
		getContentProps() {
			return t.element({
				...z.content.attrs,
				dir: o("dir"),
				id: H(s),
				tabIndex: -1,
				role: "dialog",
				"aria-modal": ee(o("modal")),
				hidden: !l,
				"data-state": l ? "open" : "closed",
				"data-expanded": v(l),
				"aria-labelledby": p.title ? W(s) : void 0,
				"aria-describedby": p.description ? G(s) : void 0,
				"data-placement": u,
				"data-side": d
			});
		},
		getTitleProps() {
			return t.element({
				...z.title.attrs,
				id: W(s),
				dir: o("dir")
			});
		},
		getDescriptionProps() {
			return t.element({
				...z.description.attrs,
				id: G(s),
				dir: o("dir")
			});
		},
		getCloseTriggerProps() {
			return t.button({
				...z.closeTrigger.attrs,
				dir: o("dir"),
				id: Ce(s),
				type: "button",
				"aria-label": c.closeTriggerLabel,
				onClick(e) {
					e.defaultPrevented || (e.stopPropagation(), i({ type: "CLOSE" }));
				}
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+popover@1.49.2/node_modules/@zag-js/popover/dist/popover.machine.mjs
var Ee = re({
	props({ props: e }) {
		return {
			closeOnInteractOutside: !0,
			closeOnEscape: !0,
			autoFocus: !0,
			modal: !1,
			portalled: !0,
			restoreFocus: !0,
			...e,
			positioning: {
				placement: "bottom",
				...e.positioning
			}
		};
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "closed";
	},
	context({ bindable: e, prop: t, scope: n }) {
		return {
			currentPlacement: e(() => ({ defaultValue: void 0 })),
			renderedElements: e(() => ({ defaultValue: {
				title: !0,
				description: !0
			} })),
			triggerValue: e(() => ({
				defaultValue: t("defaultTriggerValue") ?? null,
				value: t("triggerValue"),
				onChange(e) {
					let r = t("onTriggerValueChange");
					r && r({
						value: e,
						triggerElement: Y(n, e)
					});
				}
			}))
		};
	},
	computed: { currentPortalled: ({ prop: e }) => !!e("modal") || !!e("portalled") },
	watch({ track: e, prop: t, action: n }) {
		e([() => t("open")], () => {
			n(["toggleVisibility"]);
		});
	},
	refs() {
		return {
			renderedElementsFrame: y.create(),
			initialFocusFrame: y.create(),
			finalFocusFrame: y.create()
		};
	},
	entry: ["checkRenderedElements"],
	exit: [
		"cancelRenderedElementsCheck",
		"cancelInitialFocus",
		"cancelFinalFocus"
	],
	on: { "TRIGGER_VALUE.SET": { actions: ["setTriggerValue", "reposition"] } },
	states: {
		closed: {
			exit: ["cancelFinalFocus"],
			on: {
				"CONTROLLED.OPEN": {
					target: "open",
					actions: ["setInitialFocus"]
				},
				TOGGLE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen", "setTriggerValue"]
				}, {
					target: "open",
					actions: [
						"invokeOnOpen",
						"setTriggerValue",
						"setInitialFocus"
					]
				}],
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen", "setTriggerValue"]
				}, {
					target: "open",
					actions: [
						"invokeOnOpen",
						"setTriggerValue",
						"setInitialFocus"
					]
				}]
			}
		},
		open: {
			exit: ["cancelInitialFocus"],
			effects: [
				"trackRenderedElements",
				"trapFocus",
				"preventScroll",
				"hideContentBelow",
				"trackDismissableElement",
				"trackPositioning",
				"proxyTabFocus"
			],
			on: {
				"CONTROLLED.CLOSE": {
					target: "closed",
					actions: ["setFinalFocus"]
				},
				CLOSE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose", "setFinalFocus"]
				}],
				TOGGLE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"POSITIONING.SET": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: { isOpenControlled: ({ prop: e }) => e("open") != null },
		effects: {
			trackRenderedElements({ context: e, scope: t }) {
				return N({
					getContainerEl: () => X(t),
					getRootNode: () => t.getRootNode(),
					parts: {
						title: () => Q(t),
						description: () => $(t)
					},
					onChange: (t) => e.set("renderedElements", t)
				});
			},
			trackPositioning({ context: e, prop: t, scope: n }) {
				e.set("currentPlacement", t("positioning").placement);
				let r = K(n);
				return w(() => r ?? Y(n, e.get("triggerValue")), () => Z(n), {
					...t("positioning"),
					defer: !0,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			trackDismissableElement({ send: e, prop: t, scope: n }) {
				let r = () => X(n), i = !0;
				return A(r, {
					type: "popover",
					pointerBlocking: t("modal"),
					exclude: [q(n), ...J(n)].filter(Boolean),
					defer: !0,
					getRootNode: n.getRootNode,
					layerStyleTargets: [() => Z(n)],
					onEscapeKeyDown(e) {
						t("onEscapeKeyDown")?.(e), !t("closeOnEscape") && e.preventDefault();
					},
					onInteractOutside(e) {
						t("onInteractOutside")?.(e), !e.defaultPrevented && (i = !(e.detail.focusable || e.detail.contextmenu), t("closeOnInteractOutside") || e.preventDefault());
					},
					onPointerDownOutside: t("onPointerDownOutside"),
					onFocusOutside: t("onFocusOutside"),
					persistentElements: t("persistentElements"),
					onRequestDismiss: t("onRequestDismiss"),
					onDismiss(t) {
						e({
							type: "CLOSE",
							src: "interact-outside",
							restoreFocus: i,
							focusVisible: t?.type === "keydown"
						});
					}
				});
			},
			proxyTabFocus({ prop: e, scope: t, context: n }) {
				return e("modal") || !e("portalled") ? void 0 : ve(() => X(t), {
					triggerElement: Y(t, n.get("triggerValue")),
					defer: !0,
					getShadowRoot: !0,
					onFocus(e) {
						e.focus({ preventScroll: !0 });
					}
				});
			},
			hideContentBelow({ prop: e, scope: t, context: n }) {
				return e("modal") ? O(() => [X(t), Y(t, n.get("triggerValue"))], { defer: !0 }) : void 0;
			},
			preventScroll({ prop: e, scope: t }) {
				if (e("modal")) return M(t.getDoc());
			},
			trapFocus({ prop: e, scope: t, context: n }) {
				return e("modal") ? F(() => X(t), {
					preventScroll: !0,
					returnFocusOnDeactivate: !!e("restoreFocus"),
					initialFocus: () => j({
						root: X(t),
						getInitialEl: e("initialFocusEl"),
						enabled: e("autoFocus")
					}),
					setReturnFocus: (r) => {
						let i = e("finalFocusEl")?.();
						if (i) return i;
						let a = n.get("triggerValue");
						if (a) {
							let e = Y(t, a);
							if (e) return e;
						}
						return J(t)[0] || r;
					},
					getShadowRoot: !0,
					getRootNode: t.getRootNode
				}) : void 0;
			}
		},
		actions: {
			reposition({ event: e, prop: t, scope: n, context: r }) {
				let i = K(n);
				w(() => i ?? Y(n, r.get("triggerValue")), () => Z(n), {
					...t("positioning"),
					...e.options,
					defer: !0,
					listeners: !1,
					onComplete(e) {
						r.set("currentPlacement", e.placement);
					}
				});
			},
			setTriggerValue({ context: e, event: t }) {
				t.value !== void 0 && e.set("triggerValue", t.value);
			},
			checkRenderedElements({ context: e, scope: t, refs: n }) {
				n.get("renderedElementsFrame").request(() => {
					e.set("renderedElements", {
						title: !!Q(t),
						description: !!$(t)
					});
				});
			},
			cancelRenderedElementsCheck({ refs: e }) {
				e.get("renderedElementsFrame").cancel();
			},
			cancelInitialFocus({ refs: e }) {
				e.get("initialFocusFrame").cancel();
			},
			cancelFinalFocus({ refs: e }) {
				e.get("finalFocusFrame").cancel();
			},
			setInitialFocus({ prop: e, scope: t, refs: n }) {
				e("modal") || n.get("initialFocusFrame").request(() => {
					let n = j({
						root: X(t),
						getInitialEl: e("initialFocusEl"),
						enabled: e("autoFocus")
					});
					n && n.focus({ preventScroll: !0 });
				});
			},
			setFinalFocus({ event: e, prop: t, scope: n, context: r, refs: i }) {
				let a = e.restoreFocus ?? e.previousEvent?.restoreFocus;
				if (a != null && !a || !t("restoreFocus")) return;
				let o = De(e);
				i.get("finalFocusFrame").request(() => {
					let e = t("finalFocusEl")?.();
					if (e) {
						e.focus(o);
						return;
					}
					Y(n, r.get("triggerValue"))?.focus(o);
				});
			},
			invokeOnOpen({ prop: e, flush: t }) {
				t(() => {
					e("onOpenChange")?.({ open: !0 });
				});
			},
			invokeOnClose({ prop: e, flush: t }) {
				t(() => {
					e("onOpenChange")?.({ open: !1 });
				});
			},
			toggleVisibility({ event: e, send: t, prop: n }) {
				t({
					type: n("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: e
				});
			}
		}
	}
});
function De(e) {
	return e.focusVisible ?? e.previousEvent?.focusVisible ? {
		preventScroll: !0,
		focusVisible: !0
	} : { preventScroll: !0 };
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/popover/use-popover.js
var Oe = (e = {}, n) => {
	let r = t(), i = g(_), a = he(de), o = u(() => {
		let t = c(e);
		return {
			id: r,
			dir: a.value.dir,
			getRootNode: i?.value.getRootNode,
			...ae(t),
			onOpenChange: (e) => {
				n?.("openChange", e), n?.("update:open", e.open), t.onOpenChange?.(e);
			},
			onTriggerValueChange: (e) => {
				n?.("triggerValueChange", e), n?.("update:triggerValue", e.value), t.onTriggerValueChange?.(e);
			},
			onEscapeKeyDown: (e) => {
				n?.("escapeKeyDown", e), t.onEscapeKeyDown?.(e);
			},
			onFocusOutside: (e) => {
				n?.("focusOutside", e), t.onFocusOutside?.(e);
			},
			onInteractOutside: (e) => {
				n?.("interactOutside", e), t.onInteractOutside?.(e);
			},
			onPointerDownOutside: (e) => {
				n?.("pointerDownOutside", e), t.onPointerDownOutside?.(e);
			},
			onRequestDismiss: (e) => {
				n?.("requestDismiss", e), t.onRequestDismiss?.(e);
			}
		};
	}), s = D(Ee, o);
	return u(() => Te(s, b));
}, ke = /* @__PURE__ */ n({
	__name: "popover-root",
	props: /*@__PURE__*/ a({
		autoFocus: { type: Boolean },
		closeOnEscape: { type: Boolean },
		closeOnInteractOutside: { type: Boolean },
		defaultOpen: { type: Boolean },
		finalFocusEl: { type: Function },
		id: {},
		ids: {},
		initialFocusEl: { type: Function },
		modal: { type: Boolean },
		open: { type: Boolean },
		persistentElements: {},
		portalled: { type: Boolean },
		positioning: {},
		restoreFocus: { type: Boolean },
		translations: {},
		triggerValue: {},
		defaultTriggerValue: {},
		lazyMount: { type: Boolean },
		unmountOnExit: { type: Boolean }
	}, {
		autoFocus: void 0,
		closeOnEscape: void 0,
		closeOnInteractOutside: void 0,
		defaultOpen: void 0,
		modal: void 0,
		open: void 0,
		portalled: void 0,
		restoreFocus: void 0
	}),
	emits: [
		"escapeKeyDown",
		"enterComplete",
		"exitComplete",
		"focusOutside",
		"interactOutside",
		"openChange",
		"pointerDownOutside",
		"requestDismiss",
		"triggerValueChange",
		"update:open",
		"update:triggerValue"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Oe(n, r), a = le(u(() => ({
			present: i.value.open,
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		})), r);
		return ye(i), ce(a), ie(u(() => ({
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		}))), x(), (e, t) => o(e.$slots, "default");
	}
}), Ae = /* @__PURE__ */ n({
	__name: "popover-trigger",
	props: {
		value: {},
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, a = R();
		return x(), (s, c) => (r(), l(d(S).button, e(d(a).getTriggerProps(n), { "as-child": t.asChild }), {
			default: i(() => [o(s.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
});
//#endregion
export { be as i, ke as n, xe as r, Ae as t };
