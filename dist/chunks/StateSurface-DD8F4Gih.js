import { A as e, B as t, C as n, D as r, F as i, G as a, H as o, L as s, O as c, R as l, _ as u, at as d, b as f, ct as p, d as m, f as h, g, h as _, lt as v, m as y, n as b, st as x, t as S, ut as C, v as w, x as T } from "./AppIcon-Vn82Dy5J.js";
import { x as E } from "./stores-BrlPIGJT.js";
import { C as ee, O as te, T as ne, _ as re, a as ie, i as D, m as ae, r as oe, t as se, u as O, w as k } from "./use-environment-context-CgnDpNEm.js";
import { F as ce, I as le, J as ue, M as de, N as fe, O as pe, P as me, S as he, T as ge, U as _e, W as ve, _ as ye, at as be, b as xe, c as Se, d as Ce, et as A, f as we, g as j, h as Te, i as Ee, k as De, l as Oe, m as M, n as ke, nt as Ae, o as je, ot as Me, p as N, r as Ne, s as Pe, t as Fe, u as Ie, v as Le, w as Re, x as ze, y as Be } from "./get-styles-CUARyw1E.js";
import { a as Ve, i as He, l as Ue, n as We, o as Ge, r as Ke, s as qe, t as Je, u as Ye } from "./_prop_utils-BCRpl_dh.js";
import { r as Xe } from "./AppButton-Be9aoYMm.js";
import { r as Ze } from "./portal_keys-BL5sF4dO.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/form.mjs
function Qe(e, t) {
	let { type: n = "HTMLInputElement", property: r = "value" } = t, i = O(e)[n].prototype;
	return Object.getOwnPropertyDescriptor(i, r) ?? {};
}
function $e(e) {
	if (e.localName === "input") return "HTMLInputElement";
	if (e.localName === "textarea") return "HTMLTextAreaElement";
	if (e.localName === "select") return "HTMLSelectElement";
}
function et(e, t, n = "value") {
	if (!e) return;
	let r = $e(e);
	r && Qe(e, {
		type: r,
		property: n
	}).set?.call(e, t), e.setAttribute(n, t);
}
function tt(e, t) {
	e && (Qe(e, {
		type: "HTMLInputElement",
		property: "checked"
	}).set?.call(e, t), t ? e.setAttribute("checked", "") : e.removeAttribute("checked"));
}
function nt(e, t) {
	let { value: n, bubbles: r = !0 } = t;
	if (!e) return;
	let i = O(e);
	if (!(e instanceof i.HTMLInputElement)) return;
	et(e, `${n}`);
	let a = new i.Event("input", { bubbles: r });
	e.dispatchEvent(P(a));
}
function rt(e, t) {
	let { checked: n, bubbles: r = !0 } = t;
	if (!e) return;
	let i = O(e);
	if (!(e instanceof i.HTMLInputElement)) return;
	tt(e, n);
	let a = new i.Event("click", { bubbles: r });
	e.dispatchEvent(P(a));
}
function it(e) {
	return e.matches("textarea, input, select, button");
}
function at(e, t) {
	if (!e) return;
	let n = it(e) ? e.form : e.closest("form"), r = (e) => {
		e.defaultPrevented || t();
	};
	return n?.addEventListener("reset", r, { passive: !0 }), () => n?.removeEventListener("reset", r);
}
function ot(e, t) {
	let n = e?.closest("fieldset");
	if (!n) return;
	t(n.disabled);
	let r = new (O(n)).MutationObserver(() => t(n.disabled));
	return r.observe(n, {
		attributes: !0,
		attributeFilter: ["disabled"]
	}), () => r.disconnect();
}
function st(e, t) {
	if (!e) return;
	let { onFieldsetDisabledChange: n, onFormReset: r } = t, i = [at(e, r), ot(e, n)];
	return () => i.forEach((e) => e?.());
}
var ct = Symbol.for("zag.changeEvent");
function lt(e) {
	return Object.prototype.hasOwnProperty.call(e, ct);
}
function P(e) {
	return lt(e) || Object.defineProperty(e, ct, { value: !0 }), e;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/scroll.mjs
function ut(e, t) {
	let { rootEl: n } = t || {};
	if (!e || !n || !n.contains(e)) return null;
	let r = O(n), i = n.getBoundingClientRect(), a = e.getBoundingClientRect(), o = r.getComputedStyle(n), s = r.getComputedStyle(e), c = n.offsetWidth ? i.width / n.offsetWidth : 1, l = n.offsetHeight ? i.height / n.offsetHeight : 1, { clientTop: u, clientLeft: d, clientWidth: f, clientHeight: p } = n, m = ft(u + I(o.scrollPaddingTop, p), u + p - I(o.scrollPaddingBottom, p), (a.top - i.top) / l - F(s.scrollMarginTop), (a.bottom - i.top) / l + F(s.scrollMarginBottom)), h = ft(d + I(o.scrollPaddingLeft, f), d + f - I(o.scrollPaddingRight, f), (a.left - i.left) / c - F(s.scrollMarginLeft), (a.right - i.left) / c + F(s.scrollMarginRight));
	return h === 0 && m === 0 ? null : {
		top: n.scrollTop + m,
		left: n.scrollLeft + h
	};
}
function dt(e, t) {
	let { rootEl: n } = t || {}, r = ut(e, { rootEl: n });
	if (!n || !r) return !1;
	let i = t?.behavior;
	return i === "smooth" && pt(n) && (i = "instant"), n.scrollTo({
		...r,
		...i && { behavior: i }
	}), !0;
}
function ft(e, t, n, r) {
	if (n < e && r > t) return 0;
	let i = r - n > t - e;
	return n < e ? i ? r - t : n - e : r > t ? i ? n - e : r - t : 0;
}
var pt = (e) => !!O(e).matchMedia?.("(prefers-reduced-motion: reduce)").matches, F = (e) => {
	let t = Number.parseFloat(e);
	return Number.isNaN(t) ? 0 : t;
}, I = (e, t) => {
	let n = F(e);
	return e.trim().endsWith("%") ? n * t / 100 : n;
}, mt, ht = () => mt ??= new Intl.Collator(void 0, {
	usage: "search",
	sensitivity: "base"
}), gt = (e) => e.normalize("NFC").trim(), _t = (e) => gt(e.dataset?.valuetext ?? e.textContent ?? ""), vt = (e, t) => {
	let n = t.normalize("NFC");
	return ht().compare(e.slice(0, n.length), n) === 0;
};
function yt(e, t, n, r = _e) {
	let i = n ? ve(e, n, r) : -1, a = n ? te(e, i) : e;
	return t.length === 1 && (a = a.filter((e) => r(e) !== n)), a.find((e) => vt(_t(e), t));
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/typeahead.mjs
function bt(e, t) {
	let { state: n, activeId: r, key: i, timeout: a = 350, itemToId: o } = t, s = n.keysSoFar + i, c = s.length > 1 && Array.from(s).every((e) => e === s[0]) ? s[0] : s, l = yt(e.slice(), c, r, o);
	function u() {
		clearTimeout(n.timer), n.timer = -1;
	}
	function d(e) {
		n.keysSoFar = e, u(), e !== "" && (n.timer = +setTimeout(() => {
			d(""), u();
		}, a));
	}
	return d(s), l;
}
var xt = /*#__PURE__*/ Object.assign(bt, {
	defaultOptions: {
		keysSoFar: "",
		timer: -1
	},
	isValidEvent: St
});
function St(e) {
	return e.key.length === 1 && !e.ctrlKey && !e.metaKey;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/visually-hidden.mjs
var Ct = {
	border: "0",
	clip: "rect(0 0 0 0)",
	height: "1px",
	margin: "-1px",
	overflow: "hidden",
	padding: "0",
	position: "absolute",
	width: "1px",
	whiteSpace: "nowrap",
	wordWrap: "normal"
}, wt = b("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]), [Tt, L] = D("DialogContext"), Et = /* @__PURE__ */ n({
	__name: "dialog-backdrop",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = L(), r = Le(), o = Te(y(() => ({
			...r.value,
			present: n.value.open
		}))), s = y(() => Re(n.value.getBackdropProps(), o.value.presenceProps));
		return j(), (n, r) => x(o).unmounted ? u("", !0) : (i(), g(x(M).div, e({ key: 0 }, s.value, { "as-child": t.asChild }), {
			default: a(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Dt = /* @__PURE__ */ n({
	__name: "dialog-close-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = L();
		return j(), (r, o) => (i(), g(x(M).button, e(x(n).getCloseTriggerProps(), { "as-child": t.asChild }), {
			default: a(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Ot = /* @__PURE__ */ n({
	__name: "dialog-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = L(), r = N(), o = y(() => Re(n.value.getContentProps(), r.value.presenceProps));
		return j(), (n, s) => x(r).unmounted ? u("", !0) : (i(), g(x(M).div, e({ key: 0 }, o.value, { "as-child": t.asChild }), {
			default: a(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), kt = /* @__PURE__ */ n({
	__name: "dialog-description",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = L();
		return j(), (r, o) => (i(), g(x(M).div, e(x(n).getDescriptionProps(), { "as-child": t.asChild }), {
			default: a(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), At = /* @__PURE__ */ n({
	__name: "dialog-positioner",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = L(), r = N();
		return j(), (o, s) => x(r).unmounted ? u("", !0) : (i(), g(x(M).div, e({ key: 0 }, x(n).getPositionerProps(), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), R = Ce("dialog").parts("trigger", "backdrop", "positioner", "content", "title", "description", "closeTrigger").build(), jt = (e) => e.ids?.positioner ?? `dialog:${e.id}:positioner`, Mt = (e) => e.ids?.backdrop ?? `dialog:${e.id}:backdrop`, Nt = (e) => e.ids?.content ?? `dialog:${e.id}:content`, Pt = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `dialog:${e.id}:trigger:${t}` : `dialog:${e.id}:trigger` : fe(n) ? n(t) : n;
}, Ft = (e) => e.ids?.title ?? `dialog:${e.id}:title`, It = (e) => e.ids?.description ?? `dialog:${e.id}:description`, Lt = (e) => e.ids?.closeTrigger ?? `dialog:${e.id}:close`, z = (e) => e.getById(Nt(e)), Rt = (e) => e.getById(jt(e)), zt = (e) => e.getById(Mt(e)), Bt = (e) => e.getById(Pt(e)), Vt = (e) => e.getById(Ft(e)), Ht = (e) => e.getById(It(e)), Ut = (e) => e.getById(Lt(e)), Wt = (e) => ue(e.getRootNode(), `[data-scope="dialog"][data-part="trigger"]${ne(e.id)}`), Gt = (e, t) => t == null ? Bt(e) ?? Wt(e)[0] : e.getById(Pt(e, t)), Kt = (e, t) => {
	let n = t.finalFocusEl?.();
	if (n) return n;
	if (t.triggerValue) {
		let n = Gt(e, t.triggerValue);
		if (n) return n;
	}
	return Wt(e)[0] ?? null;
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dialog@1.49.2/node_modules/@zag-js/dialog/dist/dialog.connect.mjs
function qt(e, t) {
	let { state: n, send: r, context: i, prop: a, scope: o } = e, s = a("aria-label"), c = n.matches("open"), l = i.get("triggerValue");
	return {
		open: c,
		modal: !!a("modal"),
		setOpen(e) {
			r({
				type: e ? "OPEN" : "CLOSE",
				replaces: "open"
			});
		},
		triggerValue: l,
		setTriggerValue(e) {
			r({
				type: "TRIGGER_VALUE.SET",
				value: e
			});
		},
		getTriggerProps(e = {}) {
			let { value: n } = e, i = n != null && l === n;
			return t.button({
				...R.trigger.attrs,
				dir: a("dir"),
				id: Pt(o, n),
				"data-ownedby": o.id,
				"data-value": n,
				"aria-haspopup": "dialog",
				type: "button",
				"aria-expanded": n == null ? c : c && i,
				"data-state": c ? "open" : "closed",
				"aria-controls": Nt(o),
				"data-current": k(i),
				onClick(e) {
					e.defaultPrevented || r({
						type: c && n != null && !i ? "TRIGGER_VALUE.SET" : "TOGGLE",
						value: n
					});
				}
			});
		},
		getBackdropProps() {
			return t.element({
				...R.backdrop.attrs,
				dir: a("dir"),
				hidden: !c,
				id: Mt(o),
				"data-state": c ? "open" : "closed"
			});
		},
		getPositionerProps() {
			return t.element({
				...R.positioner.attrs,
				dir: a("dir"),
				id: jt(o),
				style: pe({ pointerEvents: !c || !a("modal") ? "none" : void 0 })
			});
		},
		getContentProps() {
			let e = i.get("rendered");
			return t.element({
				...R.content.attrs,
				dir: a("dir"),
				role: a("role"),
				hidden: !c,
				id: Nt(o),
				tabIndex: -1,
				"data-state": c ? "open" : "closed",
				"aria-modal": a("modal"),
				"aria-label": s || void 0,
				"aria-labelledby": s || !e.title ? void 0 : Ft(o),
				"aria-describedby": e.description ? It(o) : void 0,
				style: pe({ pointerEvents: a("modal") ? void 0 : "auto" })
			});
		},
		getTitleProps() {
			return t.element({
				...R.title.attrs,
				dir: a("dir"),
				id: Ft(o)
			});
		},
		getDescriptionProps() {
			return t.element({
				...R.description.attrs,
				dir: a("dir"),
				id: It(o)
			});
		},
		getCloseTriggerProps() {
			return t.button({
				...R.closeTrigger.attrs,
				dir: a("dir"),
				id: Lt(o),
				type: "button",
				onClick(e) {
					e.defaultPrevented || (e.stopPropagation(), r({ type: "CLOSE" }));
				}
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dialog@1.49.2/node_modules/@zag-js/dialog/dist/dialog.machine.mjs
var Jt = he({
	props({ props: e, scope: t }) {
		let n = e.role === "alertdialog", r = n ? () => Ut(t) : void 0, i = typeof e.modal != "boolean" || e.modal;
		return {
			role: "dialog",
			modal: i,
			trapFocus: i,
			preventScroll: i,
			closeOnInteractOutside: i && !n,
			closeOnEscape: !0,
			restoreFocus: !0,
			initialFocusEl: r,
			...e
		};
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "closed";
	},
	context({ bindable: e, prop: t, scope: n }) {
		return {
			rendered: e(() => ({ defaultValue: {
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
						triggerElement: Gt(n, e)
					});
				}
			}))
		};
	},
	refs() {
		return { returnFocusEl: null };
	},
	watch({ track: e, action: t, prop: n }) {
		e([() => n("open")], () => {
			t(["toggleVisibility"]);
		});
	},
	states: {
		open: {
			entry: ["setReturnFocusEl", "setInitialFocus"],
			effects: [
				"trackRenderedElements",
				"trackDismissableElement",
				"trapFocus",
				"preventScroll",
				"hideContentBelow"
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
					actions: ["invokeOnClose", "setFinalFocus"]
				}],
				"TRIGGER_VALUE.SET": { actions: ["setTriggerValue"] }
			}
		},
		closed: { on: {
			"CONTROLLED.OPEN": { target: "open" },
			OPEN: [{
				guard: "isOpenControlled",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}, {
				target: "open",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}],
			TOGGLE: [{
				guard: "isOpenControlled",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}, {
				target: "open",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}],
			"TRIGGER_VALUE.SET": { actions: ["setTriggerValue"] }
		} }
	},
	implementations: {
		guards: { isOpenControlled: ({ prop: e }) => e("open") != null },
		effects: {
			trackRenderedElements({ context: e, scope: t }) {
				return Ge({
					getContainerEl: () => z(t),
					getRootNode: () => t.getRootNode(),
					parts: {
						title: () => Vt(t),
						description: () => Ht(t)
					},
					onChange: (t) => e.set("rendered", t)
				});
			},
			trackDismissableElement({ scope: e, send: t, prop: n }) {
				let r = () => z(e), i = !0;
				return He(r, {
					type: "dialog",
					defer: !0,
					getRootNode: e.getRootNode,
					pointerBlocking: n("modal"),
					layerStyleTargets: [() => zt(e), () => Rt(e)],
					exclude: [Bt(e), ...Wt(e)].filter(Boolean),
					onInteractOutside(e) {
						n("onInteractOutside")?.(e), n("closeOnInteractOutside") || e.preventDefault(), i = !(e.detail.focusable || e.detail.contextmenu);
					},
					persistentElements: n("persistentElements"),
					onFocusOutside: n("onFocusOutside"),
					onPointerDownOutside: n("onPointerDownOutside"),
					onRequestDismiss: n("onRequestDismiss"),
					onEscapeKeyDown(e) {
						n("onEscapeKeyDown")?.(e), n("closeOnEscape") || e.preventDefault();
					},
					onDismiss() {
						t({
							type: "CLOSE",
							src: "interact-outside",
							restoreFocus: i
						});
					}
				});
			},
			preventScroll({ scope: e, prop: t }) {
				if (t("preventScroll")) return We(e.getDoc());
			},
			trapFocus({ scope: e, prop: t, context: n }) {
				return t("trapFocus") ? Ke(() => z(e), {
					preventScroll: !0,
					returnFocusOnDeactivate: !!t("restoreFocus"),
					initialFocus: () => Ue({
						root: z(e),
						getInitialEl: t("initialFocusEl")
					}),
					setReturnFocus: (r) => Kt(e, {
						finalFocusEl: t("finalFocusEl"),
						triggerValue: n.get("triggerValue")
					}) ?? r,
					getShadowRoot: !0,
					getRootNode: e.getRootNode
				}) : void 0;
			},
			hideContentBelow({ scope: e, prop: t }) {
				return t("modal") ? Ve(() => [z(e)], { defer: !0 }) : void 0;
			}
		},
		actions: {
			setReturnFocusEl({ refs: e, scope: t }) {
				A(() => e.set("returnFocusEl", t.getActiveElement()));
			},
			setFinalFocus({ event: e, prop: t, refs: n, scope: r, context: i }) {
				if (t("trapFocus") || !t("restoreFocus") || (e.restoreFocus ?? e.previousEvent?.restoreFocus) === !1) return;
				let a = z(r), o = Kt(r, {
					finalFocusEl: t("finalFocusEl"),
					triggerValue: i.get("triggerValue")
				}) ?? n.get("returnFocusEl");
				A(() => {
					re(r.getActiveElement(), [a]) || o?.focus({ preventScroll: !0 });
				});
			},
			setInitialFocus({ prop: e, scope: t }) {
				e("trapFocus") || A(() => {
					let n = Ue({
						root: z(t),
						getInitialEl: e("initialFocusEl")
					});
					n && n.focus({ preventScroll: !0 });
				});
			},
			invokeOnClose({ prop: e }) {
				e("onOpenChange")?.({ open: !1 });
			},
			invokeOnOpen({ prop: e }) {
				e("onOpenChange")?.({ open: !0 });
			},
			setTriggerValue({ context: e, event: t }) {
				t.value !== void 0 && e.set("triggerValue", t.value);
			},
			toggleVisibility({ prop: e, send: t, event: n }) {
				t({
					type: e("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: n
				});
			}
		}
	}
}), Yt = (e = {}, n) => {
	let r = t(), i = oe(se), a = Ie(Oe), o = y(() => {
		let t = d(e);
		return {
			id: r,
			dir: a.value.dir,
			getRootNode: i?.value.getRootNode,
			...Se(t),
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
	}), s = Be(Jt, o);
	return y(() => qt(s, xe));
}, Xt = /* @__PURE__ */ n({
	__name: "dialog-root",
	props: /*@__PURE__*/ c({
		"aria-label": {},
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
		preventScroll: { type: Boolean },
		restoreFocus: { type: Boolean },
		role: {},
		trapFocus: { type: Boolean },
		triggerValue: {},
		defaultTriggerValue: {},
		lazyMount: { type: Boolean },
		unmountOnExit: { type: Boolean }
	}, {
		closeOnEscape: void 0,
		closeOnInteractOutside: void 0,
		defaultOpen: void 0,
		modal: void 0,
		open: void 0,
		preventScroll: void 0,
		restoreFocus: void 0,
		trapFocus: void 0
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
		let n = e, r = t, i = Yt(n, r), a = Te(y(() => ({
			present: i.value.open,
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		})), r);
		return Tt(i), we(a), ye(y(() => ({
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		}))), j(), (e, t) => l(e.$slots, "default");
	}
}), Zt = /* @__PURE__ */ n({
	__name: "dialog-title",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = L();
		return j(), (r, o) => (i(), g(x(M).h2, e(x(n).getTitleProps(), { "as-child": t.asChild }), {
			default: a(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Qt = { class: "iw-dialog-head" }, $t = { class: "iw-dialog-body" }, en = {
	key: 1,
	class: "iw-dialog-foot"
}, tn = /* @__PURE__ */ n({
	__name: "AppDialog",
	props: {
		open: { type: Boolean },
		title: {},
		description: { default: void 0 },
		closeLabel: {},
		wide: {
			type: Boolean,
			default: !1
		},
		size: { default: "md" },
		closeOnInteractOutside: {
			type: Boolean,
			default: !0
		},
		closeOnEscape: {
			type: Boolean,
			default: !0
		}
	},
	emits: ["update:open"],
	setup(e, { emit: t }) {
		let n = e, s = t, c = o(), d = r(Ze, void 0), m = y(() => {
			if (n.wide || n.size === "lg") return "iw-dialog--lg";
			if (n.size === "sm") return "iw-dialog--sm";
		});
		function v(e) {
			let t = e.detail?.originalEvent ?? e;
			return (typeof t.composedPath == "function" ? t.composedPath() : []).some((e) => {
				if (!(e instanceof HTMLElement)) return !1;
				let t = e.dataset.scope;
				return t === "popover" || t === "select" || t === "combobox" || t === "menu" || e.dataset.testid === "prompt-tag-list";
			});
		}
		function b(e) {
			v(e) && e.preventDefault();
		}
		function ee(e) {
			s("update:open", e);
		}
		return (t, n) => (i(), g(x(Xt), {
			open: e.open,
			"close-on-interact-outside": e.closeOnInteractOutside,
			"close-on-escape": e.closeOnEscape,
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": ee,
			onPointerDownOutside: b,
			onInteractOutside: b
		}, {
			default: a(() => [(i(), g(h, {
				to: x(d),
				disabled: !x(d)
			}, [T(x(Et), { class: "iw-dialog-backdrop" }), T(x(At), { class: "iw-dialog-positioner" }, {
				default: a(() => [T(x(Ot), {
					class: p(["iw-dialog", m.value]),
					"data-wide": e.wide || e.size === "lg" ? "" : void 0
				}, {
					default: a(() => [
						n[0] ||= _("span", {
							class: "iw-sheet-handle",
							"aria-hidden": "true"
						}, null, -1),
						_("header", Qt, [T(x(Zt), { class: "iw-dialog-title" }, {
							default: a(() => [f(C(e.title), 1)]),
							_: 1
						}), T(x(Dt), {
							class: "iw-icon-btn iw-icon-btn--sm",
							"aria-label": e.closeLabel
						}, {
							default: a(() => [T(S, {
								icon: x(E),
								size: 18
							}, null, 8, ["icon"])]),
							_: 1
						}, 8, ["aria-label"])]),
						e.description ? (i(), g(x(kt), {
							key: 0,
							class: "iw-dialog-desc"
						}, {
							default: a(() => [f(C(e.description), 1)]),
							_: 1
						})) : u("", !0),
						_("div", $t, [l(t.$slots, "default")]),
						x(c).footer ? (i(), w("footer", en, [l(t.$slots, "footer")])) : u("", !0)
					]),
					_: 3
				}, 8, ["class", "data-wide"])]),
				_: 3
			})], 8, ["to", "disabled"]))]),
			_: 3
		}, 8, [
			"open",
			"close-on-interact-outside",
			"close-on-escape"
		]));
	}
}), [nn, B] = D("FieldContext");
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/typeof.mjs
function V(e) {
	"@babel/helpers - typeof";
	return V = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, V(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPrimitive.mjs
function rn(e, t) {
	if (V(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (V(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPropertyKey.mjs
function an(e) {
	var t = rn(e, "string");
	return V(t) == "symbol" ? t : t + "";
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/defineProperty.mjs
function H(e, t, n) {
	return (t = an(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/list-collection.mjs
var on, U = {
	itemToValue(e) {
		return typeof e == "string" ? e : me(e) && de(e, "value") ? e.value : "";
	},
	itemToString(e) {
		return typeof e == "string" ? e : me(e) && de(e, "label") ? e.label : U.itemToValue(e);
	},
	isItemDisabled(e) {
		return me(e) && de(e, "disabled") ? !!e.disabled : !1;
	}
}, sn = 2;
on = Symbol.iterator;
var cn = class e {
	constructor(e) {
		this.options = e, H(this, "items", void 0), H(this, "indexMap", null), H(this, "orderedItems", null), H(this, "cacheSource", null), H(this, "scannedCount", 0), H(this, "copy", (e) => this.createCollection(e ?? [...this.items])), H(this, "isEqual", (e) => ce(this.items, e.items)), H(this, "setItems", (e) => this.copy(e)), H(this, "getValues", (e = this.items) => {
			let t = [];
			for (let n of e) {
				let e = this.getItemValue(n);
				e != null && t.push(e);
			}
			return t;
		}), H(this, "find", (e) => {
			if (e == null) return null;
			let t = this.indexOf(e);
			return t === -1 ? null : this.at(t);
		}), H(this, "findMany", (e) => {
			let t = [];
			for (let n of e) {
				let e = this.find(n);
				e != null && t.push(e);
			}
			return t;
		}), H(this, "at", (e) => this.isGrouped() ? this.getOrderedItems()[e] ?? null : this.items[e] ?? null), H(this, "sortFn", (e, t) => {
			let n = this.indexOf(e), r = this.indexOf(t);
			return (n ?? 0) - (r ?? 0);
		}), H(this, "sort", (e) => [...e].sort(this.sortFn.bind(this))), H(this, "getItemValue", (e) => e == null ? null : this.options.itemToValue?.(e) ?? U.itemToValue(e)), H(this, "getItemDisabled", (e) => e == null ? !1 : this.options.isItemDisabled?.(e) ?? U.isItemDisabled(e)), H(this, "stringifyItem", (e) => e == null ? null : this.options.itemToString?.(e) ?? U.itemToString(e)), H(this, "stringify", (e) => e == null ? null : this.stringifyItem(this.find(e))), H(this, "stringifyItems", (e, t = ", ") => {
			let n = [];
			for (let t of e) {
				let e = this.stringifyItem(t);
				e != null && n.push(e);
			}
			return n.join(t);
		}), H(this, "stringifyMany", (e, t) => this.stringifyItems(this.findMany(e), t)), H(this, "has", (e) => this.indexOf(e) !== -1), H(this, "hasItem", (e) => e != null && this.has(this.getItemValue(e))), H(this, "group", () => {
			let { groupBy: e, groupSort: t } = this.options;
			if (!e) return [["", [...this.items]]];
			let n = /* @__PURE__ */ new Map();
			this.items.forEach((t, r) => {
				let i = e(t, r);
				n.has(i) || n.set(i, []), n.get(i).push(t);
			});
			let r = Array.from(n.entries());
			return t && r.sort(([e], [n]) => {
				if (typeof t == "function") return t(e, n);
				if (Array.isArray(t)) {
					let r = t.indexOf(e), i = t.indexOf(n);
					return r === -1 ? 1 : i === -1 ? -1 : r - i;
				}
				return t === "asc" ? e.localeCompare(n) : t === "desc" ? n.localeCompare(e) : 0;
			}), r;
		}), H(this, "getNextValue", (e, t = 1, n = !1) => {
			let r = this.indexOf(e);
			if (r === -1) return null;
			for (r = n ? Math.min(r + t, this.size - 1) : r + t; r <= this.size && this.getItemDisabled(this.at(r));) r++;
			return this.getItemValue(this.at(r));
		}), H(this, "getPreviousValue", (e, t = 1, n = !1) => {
			let r = this.indexOf(e);
			if (r === -1) return null;
			for (r = n ? Math.max(r - t, 0) : r - t; r >= 0 && this.getItemDisabled(this.at(r));) r--;
			return this.getItemValue(this.at(r));
		}), H(this, "indexOf", (e) => {
			if (e == null) return -1;
			if (this.syncCache(), !this.indexMap && !this.isGrouped() && this.scannedCount < this.items.length * sn) {
				let t = this.getItemIndex(e);
				return this.scannedCount += t === -1 ? this.items.length : t + 1, t;
			}
			if (!this.indexMap) {
				let e = /* @__PURE__ */ new Map(), t = this.getOrderedItems();
				for (let n = 0; n < t.length; n++) {
					let r = this.getItemValue(t[n]);
					r != null && !e.has(r) && e.set(r, n);
				}
				this.indexMap = e;
			}
			return this.indexMap.get(e) ?? -1;
		}), H(this, "getByText", (e, t) => {
			let n = t == null ? -1 : this.indexOf(t), r = e.length === 1, i = this.getOrderedItems();
			for (let a = 0; a < i.length; a++) {
				let o = i[(n + a + 1) % i.length];
				if (!(r && this.getItemValue(o) === t) && !this.getItemDisabled(o) && ln(this.stringifyItem(o), e)) return o;
			}
		}), H(this, "search", (e, t) => {
			let { state: n, currentValue: r, timeout: i = 350 } = t, a = n.keysSoFar + e, o = a.length > 1 && Array.from(a).every((e) => e === a[0]) ? a[0] : a, s = this.getByText(o, r), c = this.getItemValue(s);
			function l() {
				clearTimeout(n.timer), n.timer = -1;
			}
			function u(e) {
				n.keysSoFar = e, l(), e !== "" && (n.timer = +setTimeout(() => {
					u(""), l();
				}, i));
			}
			return u(a), c;
		}), H(this, "update", (e, t) => {
			let n = this.getItemIndex(e);
			return n === -1 ? this.unchanged() : this.copy([
				...this.items.slice(0, n),
				t,
				...this.items.slice(n + 1)
			]);
		}), H(this, "upsert", (e, t, n = "append") => {
			let r = this.getItemIndex(e);
			return r === -1 ? (n === "append" ? this.append : this.prepend)(t) : this.copy([
				...this.items.slice(0, r),
				t,
				...this.items.slice(r + 1)
			]);
		}), H(this, "insert", (e, ...t) => this.copy(W(this.items, e, ...t))), H(this, "insertBefore", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) if (this.items.length === 0) n = 0;
			else return this.unchanged();
			return this.copy(W(this.items, n, ...t));
		}), H(this, "insertAfter", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) if (this.items.length === 0) n = 0;
			else return this.unchanged();
			return this.copy(W(this.items, n + 1, ...t));
		}), H(this, "prepend", (...e) => this.copy(W(this.items, 0, ...e))), H(this, "append", (...e) => this.copy(W(this.items, this.items.length, ...e))), H(this, "filter", (e) => {
			let t = this.items.filter((t, n) => e(this.stringifyItem(t), n, t));
			return this.copy(t);
		}), H(this, "remove", (...e) => {
			let t = e.map((e) => typeof e == "string" ? e : this.getItemValue(e));
			return this.copy(this.items.filter((e) => {
				let n = this.getItemValue(e);
				return n != null && !t.includes(n);
			}));
		}), H(this, "move", (e, t) => {
			let n = this.getItemIndex(e);
			return n === -1 ? this.unchanged() : this.copy(G(this.items, [n], t));
		}), H(this, "moveBefore", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) return this.unchanged();
			let r = t.map((e) => this.getItemIndex(e)).sort((e, t) => e - t);
			return this.copy(G(this.items, r, n));
		}), H(this, "moveAfter", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) return this.unchanged();
			let r = t.map((e) => this.getItemIndex(e)).sort((e, t) => e - t);
			return this.copy(G(this.items, r, n + 1));
		}), H(this, "reorder", (e, t) => this.copy(G(this.items, [e], t))), H(this, "compareValue", (e, t) => {
			let n = this.indexOf(e), r = this.indexOf(t);
			return n < r ? -1 : +(n > r);
		}), H(this, "range", (e, t) => {
			let n = [], r = e;
			for (; r != null;) {
				if (this.find(r) && n.push(r), r === t) return n;
				r = this.getNextValue(r);
			}
			return [];
		}), H(this, "getValueRange", (e, t) => e && t ? this.compareValue(e, t) <= 0 ? this.range(e, t) : this.range(t, e) : []), H(this, "toString", () => {
			let e = "";
			for (let t of this.items) {
				let n = [
					this.getItemValue(t),
					this.stringifyItem(t),
					this.getItemDisabled(t)
				].filter(Boolean).join(":");
				e += n + ",";
			}
			return e;
		}), H(this, "toJSON", () => ({
			size: this.size,
			first: this.firstValue,
			last: this.lastValue
		})), this.items = [...e.items];
	}
	unchanged() {
		return this;
	}
	createCollection(t) {
		return new e({
			...this.options,
			items: t
		});
	}
	isGrouped() {
		return !!(this.options.groupBy || this.options.groupSort);
	}
	syncCache() {
		this.cacheSource !== this.items && (this.cacheSource = this.items, this.indexMap = null, this.orderedItems = null, this.scannedCount = 0);
	}
	getOrderedItems() {
		if (!this.isGrouped()) return this.items;
		if (this.syncCache(), !this.orderedItems) {
			let e = [];
			for (let [, t] of this.group()) for (let n of t) e.push(n);
			this.orderedItems = e;
		}
		return this.orderedItems;
	}
	get size() {
		return this.items.length;
	}
	get firstValue() {
		let e = 0;
		for (; this.getItemDisabled(this.at(e));) e++;
		return this.getItemValue(this.at(e));
	}
	get lastValue() {
		let e = this.size - 1;
		for (; this.getItemDisabled(this.at(e));) e--;
		return this.getItemValue(this.at(e));
	}
	getItemIndex(e) {
		return this.items.findIndex((t) => this.getItemValue(t) === e);
	}
	*[on]() {
		yield* this.items;
	}
}, ln = (e, t) => !!e?.toLowerCase().startsWith(t.toLowerCase());
function W(e, t, ...n) {
	return [
		...e.slice(0, t),
		...n,
		...e.slice(t)
	];
}
function G(e, t, n) {
	t = [...t].sort((e, t) => e - t);
	let r = t.map((t) => e[t]);
	for (let n = t.length - 1; n >= 0; n--) e = [...e.slice(0, t[n]), ...e.slice(t[n] + 1)];
	return n = Math.max(0, n - t.filter((e) => e < n).length), [
		...e.slice(0, n),
		...r,
		...e.slice(n)
	];
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/selection-map.mjs
function un({ values: e, collection: t, selectedItemMap: n }) {
	let r = [];
	for (let i of e) {
		let e = t.find(i) ?? n.get(i);
		e != null && r.push(e);
	}
	return r;
}
function dn({ selectedItemMap: e, values: t, selectedItems: n, collection: r }) {
	let i = new Map(e);
	for (let e of n) {
		let t = r.getItemValue(e);
		t != null && i.set(t, e);
	}
	let a = new Set(t);
	for (let e of i.keys()) a.has(e) || i.delete(e);
	return i;
}
function K({ values: e, collection: t, selectedItemMap: n }) {
	let r = un({
		values: e,
		collection: t,
		selectedItemMap: n
	});
	return {
		selectedItems: r,
		nextSelectedItemMap: dn({
			selectedItemMap: n,
			values: e,
			selectedItems: r,
			collection: t
		})
	};
}
function fn({ selectedItems: e, collection: t }) {
	return dn({
		selectedItemMap: /* @__PURE__ */ new Map(),
		values: e.map((e) => t.getItemValue(e)).filter(Boolean),
		selectedItems: e,
		collection: t
	});
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/collection/list-collection.js
var pn = (e) => new cn(e), [mn, q] = D("SelectContext"), hn = /* @__PURE__ */ n({
	__name: "select-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q(), r = N(), o = y(() => Re(n.value.getContentProps(), r.value.presenceProps));
		return j(), (n, s) => x(r).unmounted ? u("", !0) : (i(), g(x(M).div, e({ key: 0 }, o.value, { "as-child": t.asChild }), {
			default: a(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), gn = /* @__PURE__ */ n({
	__name: "select-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q();
		return j(), (r, o) => (i(), g(x(M).div, e(x(n).getControlProps(), { "as-child": t.asChild }), {
			default: a(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), _n = {
	key: 0,
	value: ""
}, vn = ["value", "disabled"], yn = /* @__PURE__ */ n({
	__name: "select-hidden-select",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q(), r = B();
		return j(), (t, o) => (i(), g(x(M).select, e({ "aria-describedby": x(r)?.ariaDescribedby }, x(n).getHiddenSelectProps()), {
			default: a(() => [x(n).value.length === 0 ? (i(), w("option", _n)) : u("", !0), (i(!0), w(m, null, s(x(n).collection.items, (e) => (i(), w("option", {
				key: e.value,
				value: x(n).collection.getItemValue(e),
				disabled: x(n).collection.getItemDisabled(e)
			}, C(x(n).collection.stringifyItem(e)) + " > ", 9, vn))), 128))]),
			_: 1
		}, 16, ["aria-describedby"]));
	}
}), bn = /* @__PURE__ */ n({
	__name: "select-indicator",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q();
		return j(), (r, o) => (i(), g(x(M).div, e(x(n).getIndicatorProps(), { "as-child": t.asChild }), {
			default: a(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), [xn, Sn] = D("SelectItemContext"), [Cn, wn] = D("SelectItemPropsContext"), Tn = /* @__PURE__ */ n({
	__name: "select-item-indicator",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q(), r = wn();
		return j(), (o, s) => (i(), g(x(M).div, e(x(n).getItemIndicatorProps(x(r)), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), En = /* @__PURE__ */ n({
	__name: "select-item-text",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q(), r = wn();
		return j(), (o, s) => (i(), g(x(M).span, e(x(n).getItemTextProps(x(r)), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Dn = /* @__PURE__ */ n({
	__name: "select-item",
	props: {
		item: {},
		persistFocus: { type: Boolean },
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, r = q();
		return Cn(n), xn(y(() => r.value.getItemState(n))), j(), (o, s) => (i(), g(x(M).div, e(x(r).getItemProps(n), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), On = /* @__PURE__ */ n({
	__name: "select-positioner",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q(), r = N();
		return j(), (o, s) => x(r).unmounted ? u("", !0) : (i(), g(x(M).div, e({ key: 0 }, x(n).getPositionerProps(), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), J = Ce("select").parts("label", "positioner", "trigger", "indicator", "clearTrigger", "item", "itemText", "itemIndicator", "itemGroup", "itemGroupLabel", "list", "content", "root", "control", "valueText").build(), kn = (e) => new cn(e);
kn.empty = () => new cn({ items: [] });
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+select@1.49.2/node_modules/@zag-js/select/dist/select.dom.mjs
var An = (e) => e.ids?.root ?? `select:${e.id}`, jn = (e) => e.ids?.content ?? `select:${e.id}:content`, Mn = (e) => e.ids?.trigger ?? `select:${e.id}:trigger`, Nn = (e) => e.ids?.clearTrigger ?? `select:${e.id}:clear-trigger`, Y = (e) => e.ids?.label ?? `select:${e.id}:label`, Pn = (e) => e.ids?.control ?? `select:${e.id}:control`, Fn = (e, t) => e.ids?.item?.(t) ?? `select:${e.id}:option:${t}`, In = (e) => e.ids?.hiddenSelect ?? `select:${e.id}:select`, Ln = (e) => e.ids?.positioner ?? `select:${e.id}:positioner`, Rn = (e, t) => e.ids?.itemGroup?.(t) ?? `select:${e.id}:optgroup:${t}`, zn = (e, t) => e.ids?.itemGroupLabel?.(t) ?? `select:${e.id}:optgroup-label:${t}`, Bn = (e) => e.getById(In(e)), X = (e) => e.getById(jn(e)), Z = (e) => e.getById(Mn(e)), Vn = (e) => e.getById(Nn(e)), Hn = (e) => e.getById(Ln(e)), Un = (e, t) => t == null ? null : e.getById(Fn(e, t)), Wn = (e) => e.getById(An(e)), Gn = (e) => e.getById(Y(e)), Kn = { clearTriggerLabel: "Clear value" };
function qn(e, t) {
	let { context: n, prop: r, scope: i, state: a, computed: o, send: s } = e, c = n.get("rendered"), l = De(Kn, r("translations")), u = r("disabled") || n.get("fieldsetDisabled"), d = !!r("invalid"), f = !!r("required"), p = !!r("readOnly"), m = r("composite"), h = r("collection"), g = a.hasTag("open"), _ = a.matches("focused"), v = n.get("highlightedValue"), y = n.get("highlightedItem"), b = o("selectedItems"), x = n.get("currentPlacement"), S = x ? Ne(x) : void 0, C = o("isTypingAhead"), w = o("isInteractive"), T = v ? Fn(i, v) : void 0;
	function E(e) {
		let t = h.getItemDisabled(e.item), r = h.getItemValue(e.item);
		return ge(r, () => `[zag-js] No value found for item ${JSON.stringify(e.item)}`), {
			value: r,
			disabled: !!(u || t),
			highlighted: v === r,
			selected: n.get("value").includes(r)
		};
	}
	let te = Fe({
		...r("positioning"),
		placement: x
	});
	return {
		open: g,
		focused: _,
		empty: n.get("value").length === 0,
		highlightedItem: y,
		highlightedValue: v,
		selectedItems: b,
		hasSelectedItems: o("hasSelectedItems"),
		value: n.get("value"),
		valueAsString: o("valueAsString"),
		collection: h,
		multiple: !!r("multiple"),
		disabled: !!u,
		reposition(e = {}) {
			s({
				type: "POSITIONING.SET",
				options: e
			});
		},
		focus() {
			Z(i)?.focus({ preventScroll: !0 });
		},
		setOpen(e) {
			s({
				type: e ? "OPEN" : "CLOSE",
				replaces: "open"
			});
		},
		selectValue(e) {
			s({
				type: "ITEM.SELECT",
				value: e
			});
		},
		setValue(e) {
			s({
				type: "VALUE.SET",
				value: e
			});
		},
		selectAll() {
			s({
				type: "VALUE.SET",
				value: h.getValues()
			});
		},
		setHighlightValue(e) {
			s({
				type: "HIGHLIGHTED_VALUE.SET",
				value: e
			});
		},
		clearHighlightValue() {
			s({ type: "HIGHLIGHTED_VALUE.CLEAR" });
		},
		clearValue(e) {
			s(e ? {
				type: "ITEM.CLEAR",
				value: e
			} : { type: "VALUE.CLEAR" });
		},
		getItemState: E,
		getRootProps() {
			return t.element({
				...J.root.attrs,
				dir: r("dir"),
				id: An(i),
				"data-invalid": k(d),
				"data-readonly": k(p)
			});
		},
		getLabelProps() {
			return t.label({
				dir: r("dir"),
				id: Y(i),
				...J.label.attrs,
				"data-disabled": k(u),
				"data-invalid": k(d),
				"data-readonly": k(p),
				"data-required": k(f),
				htmlFor: In(i),
				onClick(e) {
					e.defaultPrevented || u || Z(i)?.focus({ preventScroll: !0 });
				}
			});
		},
		getControlProps() {
			return t.element({
				...J.control.attrs,
				dir: r("dir"),
				id: Pn(i),
				"data-state": g ? "open" : "closed",
				"data-focus": k(_),
				"data-disabled": k(u),
				"data-invalid": k(d)
			});
		},
		getValueTextProps() {
			return t.element({
				...J.valueText.attrs,
				dir: r("dir"),
				"data-disabled": k(u),
				"data-invalid": k(d),
				"data-focus": k(_)
			});
		},
		getTriggerProps() {
			return t.button({
				id: Mn(i),
				disabled: u,
				dir: r("dir"),
				type: "button",
				role: "combobox",
				"aria-controls": jn(i),
				"aria-expanded": g,
				"aria-haspopup": "listbox",
				"data-state": g ? "open" : "closed",
				"aria-invalid": d,
				"aria-required": f,
				"aria-labelledby": c.label ? Y(i) : void 0,
				...J.trigger.attrs,
				"data-disabled": k(u),
				"data-invalid": k(d),
				"data-readonly": k(p),
				"data-placement": x,
				"data-side": S,
				"data-placeholder-shown": k(!o("hasSelectedItems")),
				onClick(e) {
					w && (e.defaultPrevented || s({ type: "TRIGGER.CLICK" }));
				},
				onFocus() {
					s({ type: "TRIGGER.FOCUS" });
				},
				onBlur() {
					s({ type: "TRIGGER.BLUR" });
				},
				onKeyDown(e) {
					if (e.defaultPrevented || !w) return;
					let t = {
						ArrowUp() {
							s({ type: "TRIGGER.ARROW_UP" });
						},
						ArrowDown(e) {
							s({ type: e.altKey ? "OPEN" : "TRIGGER.ARROW_DOWN" });
						},
						ArrowLeft() {
							s({ type: "TRIGGER.ARROW_LEFT" });
						},
						ArrowRight() {
							s({ type: "TRIGGER.ARROW_RIGHT" });
						},
						Home() {
							s({ type: "TRIGGER.HOME" });
						},
						End() {
							s({ type: "TRIGGER.END" });
						},
						Enter() {
							s({ type: "TRIGGER.ENTER" });
						},
						Space(e) {
							s(C ? {
								type: "TRIGGER.TYPEAHEAD",
								key: e.key
							} : { type: "TRIGGER.ENTER" });
						}
					}[Ae(e, {
						dir: r("dir"),
						orientation: "vertical"
					})];
					if (t) {
						t(e), e.preventDefault();
						return;
					}
					xt.isValidEvent(e) && (s({
						type: "TRIGGER.TYPEAHEAD",
						key: e.key
					}), e.preventDefault());
				}
			});
		},
		getIndicatorProps() {
			return t.element({
				...J.indicator.attrs,
				dir: r("dir"),
				"aria-hidden": !0,
				"data-state": g ? "open" : "closed",
				"data-disabled": k(u),
				"data-invalid": k(d),
				"data-readonly": k(p)
			});
		},
		getItemProps(e) {
			let n = E(e);
			return t.element({
				id: Fn(i, n.value),
				role: "option",
				...J.item.attrs,
				dir: r("dir"),
				"data-value": n.value,
				"aria-selected": n.selected,
				"data-state": n.selected ? "checked" : "unchecked",
				"data-highlighted": k(n.highlighted),
				"data-disabled": k(n.disabled),
				"aria-disabled": ee(n.disabled),
				onPointerMove(e) {
					n.disabled || e.pointerType !== "mouse" || Ee() === "pointer" && n.value !== v && s({
						type: "ITEM.POINTER_MOVE",
						value: n.value
					});
				},
				onClick(e) {
					e.defaultPrevented || n.disabled || s({
						type: "ITEM.CLICK",
						src: "pointerup",
						value: n.value
					});
				},
				onPointerLeave(t) {
					n.disabled || e.persistFocus || t.pointerType === "mouse" && Ee() === "pointer" && s({ type: "ITEM.POINTER_LEAVE" });
				}
			});
		},
		getItemTextProps(e) {
			let n = E(e);
			return t.element({
				...J.itemText.attrs,
				"data-state": n.selected ? "checked" : "unchecked",
				"data-disabled": k(n.disabled),
				"data-highlighted": k(n.highlighted)
			});
		},
		getItemIndicatorProps(e) {
			let n = E(e);
			return t.element({
				"aria-hidden": !0,
				...J.itemIndicator.attrs,
				"data-state": n.selected ? "checked" : "unchecked",
				hidden: !n.selected
			});
		},
		getItemGroupLabelProps(e) {
			let { htmlFor: n } = e;
			return t.element({
				...J.itemGroupLabel.attrs,
				id: zn(i, n),
				dir: r("dir"),
				role: "presentation"
			});
		},
		getItemGroupProps(e) {
			let { id: n } = e;
			return t.element({
				...J.itemGroup.attrs,
				"data-disabled": k(u),
				id: Rn(i, n),
				"aria-labelledby": zn(i, n),
				role: "group",
				dir: r("dir")
			});
		},
		getClearTriggerProps() {
			return t.button({
				...J.clearTrigger.attrs,
				id: Nn(i),
				type: "button",
				"aria-label": l.clearTriggerLabel,
				"data-invalid": k(d),
				disabled: u,
				hidden: !o("hasSelectedItems"),
				dir: r("dir"),
				onClick(e) {
					e.defaultPrevented || s({ type: "CLEAR.CLICK" });
				}
			});
		},
		getHiddenSelectProps() {
			let e = n.get("value"), a = r("multiple") ? e : e?.[0], o = (e) => {
				lt(Me(e)) || s({
					type: "VALUE.SET",
					value: Jn(e.currentTarget)
				});
			};
			return t.select({
				name: r("name"),
				form: r("form"),
				disabled: u,
				multiple: r("multiple"),
				required: r("required"),
				"aria-hidden": !0,
				id: In(i),
				defaultValue: a,
				style: Ct,
				tabIndex: -1,
				autoComplete: r("autoComplete"),
				onChange: o,
				onInput: o,
				onClick(e) {
					e.preventDefault();
				},
				onFocus() {
					Z(i)?.focus({ preventScroll: !0 });
				},
				"aria-labelledby": c.label ? Y(i) : void 0
			});
		},
		getPositionerProps() {
			return t.element({
				...J.positioner.attrs,
				dir: r("dir"),
				id: Ln(i),
				style: te.floating
			});
		},
		getContentProps() {
			return t.element({
				hidden: !g,
				dir: r("dir"),
				id: jn(i),
				role: m ? "listbox" : "dialog",
				...J.content.attrs,
				"data-state": g ? "open" : "closed",
				"data-placement": x,
				"data-side": S,
				"data-activedescendant": T,
				"aria-activedescendant": m ? T : void 0,
				"aria-multiselectable": r("multiple") && m ? !0 : void 0,
				"aria-labelledby": c.label ? Y(i) : void 0,
				tabIndex: 0,
				onKeyDown(e) {
					if (!w || !ie(e.currentTarget, be(e))) return;
					if (e.key === "Tab" && !Ye(e)) {
						e.preventDefault();
						return;
					}
					let t = {
						ArrowUp() {
							s({ type: "CONTENT.ARROW_UP" });
						},
						ArrowDown() {
							s({ type: "CONTENT.ARROW_DOWN" });
						},
						Home() {
							s({ type: "CONTENT.HOME" });
						},
						End() {
							s({ type: "CONTENT.END" });
						},
						Enter() {
							s({
								type: "ITEM.CLICK",
								src: "keydown.enter"
							});
						},
						Space(e) {
							C ? s({
								type: "CONTENT.TYPEAHEAD",
								key: e.key
							}) : t.Enter?.(e);
						}
					}, n = t[Ae(e)];
					if (n) {
						n(e), e.preventDefault();
						return;
					}
					let r = be(e);
					ae(r) || xt.isValidEvent(e) && (s({
						type: "CONTENT.TYPEAHEAD",
						key: e.key
					}), e.preventDefault());
				}
			});
		},
		getListProps() {
			return t.element({
				...J.list.attrs,
				tabIndex: 0,
				role: m ? void 0 : "listbox",
				"aria-labelledby": Mn(i),
				"aria-activedescendant": m ? void 0 : T,
				"aria-multiselectable": !m && r("multiple") ? !0 : void 0
			});
		}
	};
}
var Jn = (e) => e.multiple ? Array.from(e.selectedOptions, (e) => e.value) : e.value ? [e.value] : [], { and: Q, not: $, or: Yn } = ze(), Xn = he({
	props({ props: e }) {
		return {
			loopFocus: !1,
			closeOnSelect: !e.multiple,
			composite: !0,
			defaultValue: [],
			...e,
			collection: e.collection ?? kn.empty(),
			positioning: {
				placement: "bottom-start",
				gutter: 8,
				...e.positioning
			}
		};
	},
	context({ prop: e, bindable: t, getContext: n }) {
		let r = e("value") ?? e("defaultValue") ?? [], i = e("collection").findMany(r);
		return {
			rendered: t(() => ({ defaultValue: { label: !0 } })),
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				isEqual: ce,
				onChange(t) {
					let r = n(), i = e("collection"), a = K({
						values: t,
						collection: i,
						selectedItemMap: r.get("selectedItemMap")
					}), o = e("value") ?? t, s = o === t ? a : K({
						values: o,
						collection: i,
						selectedItemMap: a.nextSelectedItemMap
					});
					return r.set("selectedItemMap", s.nextSelectedItemMap), e("onValueChange")?.({
						value: t,
						items: a.selectedItems
					});
				}
			})),
			highlightedValue: t(() => ({
				defaultValue: e("defaultHighlightedValue") || null,
				value: e("highlightedValue"),
				onChange(t) {
					e("onHighlightChange")?.({
						highlightedValue: t,
						highlightedItem: e("collection").find(t),
						highlightedIndex: e("collection").indexOf(t)
					});
				}
			})),
			currentPlacement: t(() => ({ defaultValue: void 0 })),
			fieldsetDisabled: t(() => ({ defaultValue: !1 })),
			highlightedItem: t(() => ({ defaultValue: null })),
			selectedItemMap: t(() => ({ defaultValue: fn({
				selectedItems: i,
				collection: e("collection")
			}) }))
		};
	},
	refs() {
		return { typeahead: { ...xt.defaultOptions } };
	},
	computed: {
		hasSelectedItems: ({ context: e }) => e.get("value").length > 0,
		isTypingAhead: ({ refs: e }) => e.get("typeahead").keysSoFar !== "",
		isDisabled: ({ prop: e, context: t }) => !!e("disabled") || !!t.get("fieldsetDisabled"),
		isInteractive: ({ prop: e }) => !(e("disabled") || e("readOnly")),
		selectedItems: ({ context: e, prop: t }) => un({
			values: e.get("value"),
			collection: t("collection"),
			selectedItemMap: e.get("selectedItemMap")
		}),
		valueAsString: ({ computed: e, prop: t }) => t("collection").stringifyItems(e("selectedItems"))
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "idle";
	},
	entry: ["syncSelectElement"],
	watch({ context: e, prop: t, track: n, action: r }) {
		n([() => e.get("value").toString()], () => {
			r([
				"syncSelectedItems",
				"syncSelectElement",
				"dispatchChangeEvent"
			]);
		}), n([() => t("open")], () => {
			r(["toggleVisibility"]);
		}), n([() => e.get("highlightedValue")], () => {
			r(["syncHighlightedItem"]);
		}), n([() => t("collection").toString()], () => {
			r(["syncCollection"]);
		});
	},
	on: {
		"HIGHLIGHTED_VALUE.SET": { actions: ["setHighlightedItem"] },
		"HIGHLIGHTED_VALUE.CLEAR": { actions: ["clearHighlightedItem"] },
		"ITEM.SELECT": { actions: ["selectItem"] },
		"ITEM.CLEAR": { actions: ["clearItem"] },
		"VALUE.SET": { actions: ["setSelectedItems"] },
		"VALUE.CLEAR": { actions: ["clearSelectedItems"] },
		"CLEAR.CLICK": { actions: ["clearSelectedItems", "focusTriggerEl"] }
	},
	effects: ["trackFormControlState", "trackRenderedElements"],
	states: {
		idle: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": [{
					guard: "isTriggerClickEvent",
					target: "open",
					actions: ["setInitialFocus", "highlightFirstSelectedItem"]
				}, {
					target: "open",
					actions: ["setInitialFocus"]
				}],
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"invokeOnOpen",
						"setInitialFocus",
						"highlightFirstSelectedItem"
					]
				}],
				"TRIGGER.FOCUS": { target: "focused" },
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setInitialFocus", "invokeOnOpen"]
				}]
			}
		},
		focused: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": [
					{
						guard: "isTriggerClickEvent",
						target: "open",
						actions: ["setInitialFocus", "highlightFirstSelectedItem"]
					},
					{
						guard: "isTriggerArrowUpEvent",
						target: "open",
						actions: ["setInitialFocus", "highlightComputedLastItem"]
					},
					{
						guard: Yn("isTriggerArrowDownEvent", "isTriggerEnterEvent"),
						target: "open",
						actions: ["setInitialFocus", "highlightComputedFirstItem"]
					},
					{
						target: "open",
						actions: ["setInitialFocus"]
					}
				],
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setInitialFocus", "invokeOnOpen"]
				}],
				"TRIGGER.BLUR": { target: "idle" },
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightFirstSelectedItem"
					]
				}],
				"TRIGGER.ENTER": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightComputedFirstItem"
					]
				}],
				"TRIGGER.ARROW_UP": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightComputedLastItem"
					]
				}],
				"TRIGGER.ARROW_DOWN": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightComputedFirstItem"
					]
				}],
				"TRIGGER.ARROW_LEFT": [{
					guard: Q($("multiple"), "hasSelectedItems"),
					actions: ["selectPreviousItem"]
				}, {
					guard: $("multiple"),
					actions: ["selectLastItem"]
				}],
				"TRIGGER.ARROW_RIGHT": [{
					guard: Q($("multiple"), "hasSelectedItems"),
					actions: ["selectNextItem"]
				}, {
					guard: $("multiple"),
					actions: ["selectFirstItem"]
				}],
				"TRIGGER.HOME": {
					guard: $("multiple"),
					actions: ["selectFirstItem"]
				},
				"TRIGGER.END": {
					guard: $("multiple"),
					actions: ["selectLastItem"]
				},
				"TRIGGER.TYPEAHEAD": {
					guard: $("multiple"),
					actions: ["selectMatchingItem"]
				}
			}
		},
		open: {
			tags: ["open"],
			effects: [
				"trackDismissableElement",
				"trackFocusVisible",
				"computePlacement",
				"scrollToHighlightedItem"
			],
			on: {
				"CONTROLLED.CLOSE": [{
					guard: "restoreFocus",
					target: "focused",
					actions: ["focusTriggerEl", "clearHighlightedItem"]
				}, {
					target: "idle",
					actions: ["clearHighlightedItem"]
				}],
				CLOSE: [
					{
						guard: "isOpenControlled",
						actions: ["invokeOnClose"]
					},
					{
						guard: "restoreFocus",
						target: "focused",
						actions: [
							"invokeOnClose",
							"focusTriggerEl",
							"clearHighlightedItem"
						]
					},
					{
						target: "idle",
						actions: ["invokeOnClose", "clearHighlightedItem"]
					}
				],
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "focused",
					actions: ["invokeOnClose", "clearHighlightedItem"]
				}],
				"ITEM.CLICK": [
					{
						guard: Q("closeOnSelect", "isOpenControlled"),
						actions: ["selectHighlightedItem", "invokeOnClose"]
					},
					{
						guard: "closeOnSelect",
						target: "focused",
						actions: [
							"selectHighlightedItem",
							"invokeOnClose",
							"focusTriggerEl",
							"clearHighlightedItem"
						]
					},
					{ actions: ["selectHighlightedItem"] }
				],
				"CONTENT.HOME": { actions: ["highlightFirstItem"] },
				"CONTENT.END": { actions: ["highlightLastItem"] },
				"CONTENT.ARROW_DOWN": [
					{
						guard: Q("hasHighlightedItem", "loop", "isLastItemHighlighted"),
						actions: ["highlightFirstItem"]
					},
					{
						guard: "hasHighlightedItem",
						actions: ["highlightNextItem"]
					},
					{ actions: ["highlightFirstItem"] }
				],
				"CONTENT.ARROW_UP": [
					{
						guard: Q("hasHighlightedItem", "loop", "isFirstItemHighlighted"),
						actions: ["highlightLastItem"]
					},
					{
						guard: "hasHighlightedItem",
						actions: ["highlightPreviousItem"]
					},
					{ actions: ["highlightLastItem"] }
				],
				"CONTENT.TYPEAHEAD": { actions: ["highlightMatchingItem"] },
				"ITEM.POINTER_MOVE": { actions: ["highlightItem"] },
				"ITEM.POINTER_LEAVE": { actions: ["clearHighlightedItem"] },
				"POSITIONING.SET": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: {
			loop: ({ prop: e }) => !!e("loopFocus"),
			multiple: ({ prop: e }) => !!e("multiple"),
			hasSelectedItems: ({ computed: e }) => !!e("hasSelectedItems"),
			hasHighlightedItem: ({ context: e }) => e.get("highlightedValue") != null,
			isFirstItemHighlighted: ({ context: e, prop: t }) => e.get("highlightedValue") === t("collection").firstValue,
			isLastItemHighlighted: ({ context: e, prop: t }) => e.get("highlightedValue") === t("collection").lastValue,
			closeOnSelect: ({ prop: e, event: t }) => !!(t.closeOnSelect ?? e("closeOnSelect")),
			restoreFocus: ({ event: e }) => Zn(e),
			isOpenControlled: ({ prop: e }) => e("open") !== void 0,
			isTriggerClickEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.CLICK",
			isTriggerEnterEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.ENTER",
			isTriggerArrowUpEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.ARROW_UP",
			isTriggerArrowDownEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.ARROW_DOWN"
		},
		effects: {
			trackRenderedElements({ context: e, scope: t }) {
				return Ge({
					getContainerEl: () => Wn(t),
					getRootNode: () => t.getRootNode(),
					parts: { label: () => Gn(t) },
					onChange: (t) => e.set("rendered", t)
				});
			},
			trackFocusVisible({ scope: e }) {
				return Pe({ root: e.getRootNode?.() });
			},
			trackFormControlState({ context: e, scope: t }) {
				return st(Bn(t), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						let t = e.initial("value");
						e.set("value", t);
					}
				});
			},
			trackDismissableElement({ scope: e, send: t, prop: n }) {
				let r = () => X(e), i = !0;
				return He(r, {
					type: "listbox",
					defer: !0,
					getRootNode: e.getRootNode,
					layerStyleTargets: [() => Hn(e)],
					exclude: [Z(e), Vn(e)],
					onFocusOutside: n("onFocusOutside"),
					onPointerDownOutside: n("onPointerDownOutside"),
					onInteractOutside(e) {
						n("onInteractOutside")?.(e), i = !(e.detail.focusable || e.detail.contextmenu);
					},
					onDismiss(e) {
						t({
							type: "CLOSE",
							src: "interact-outside",
							restoreFocus: i,
							focusVisible: e?.type === "keydown"
						});
					}
				});
			},
			computePlacement({ context: e, prop: t, scope: n }) {
				let r = t("positioning");
				return e.set("currentPlacement", r.placement), ke(() => Z(n), () => Hn(n), {
					defer: !0,
					...r,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			scrollToHighlightedItem({ context: e, prop: t, scope: n }) {
				let r = (r) => {
					let i = e.get("highlightedValue");
					if (i == null || Ee() === "pointer") return;
					let a = X(n), o = t("scrollToIndexFn");
					if (o) {
						let e = t("collection").indexOf(i);
						o?.({
							index: e,
							immediate: r,
							getElement: () => Un(n, i)
						});
						return;
					}
					dt(Un(n, i), { rootEl: a });
				}, i = A(() => {
					$n({
						prop: t,
						scope: n
					}), je("virtual"), r(!0);
				}), a = qe(() => X(n), {
					defer: !0,
					attributes: ["data-activedescendant"],
					callback() {
						r(!1);
					}
				});
				return () => {
					i(), a();
				};
			}
		},
		actions: {
			reposition({ context: e, prop: t, scope: n, event: r }) {
				ke(Z(n), () => Hn(n), {
					...t("positioning"),
					...r.options,
					defer: !0,
					listeners: !1,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			toggleVisibility({ send: e, prop: t, event: n }) {
				e({
					type: t("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: n
				});
			},
			highlightPreviousItem({ context: e, prop: t }) {
				let n = e.get("highlightedValue");
				if (n == null) return;
				let r = t("collection").getPreviousValue(n, 1, t("loopFocus"));
				r != null && e.set("highlightedValue", r);
			},
			highlightNextItem({ context: e, prop: t }) {
				let n = e.get("highlightedValue");
				if (n == null) return;
				let r = t("collection").getNextValue(n, 1, t("loopFocus"));
				r != null && e.set("highlightedValue", r);
			},
			highlightFirstItem({ context: e, prop: t }) {
				let n = t("collection").firstValue;
				e.set("highlightedValue", n);
			},
			highlightLastItem({ context: e, prop: t }) {
				let n = t("collection").lastValue;
				e.set("highlightedValue", n);
			},
			setInitialFocus({ scope: e }) {
				A(() => {
					let t = Ue({ root: X(e) });
					t && t.focus({ preventScroll: !0 });
				});
			},
			focusTriggerEl({ event: e, scope: t }) {
				if (!Zn(e)) return;
				let n = Qn(e);
				A(() => {
					Z(t)?.focus(n);
				});
			},
			selectHighlightedItem({ context: e, prop: t, event: n }) {
				let r = n.value ?? e.get("highlightedValue");
				r == null || !t("collection").has(r) || (t("onSelect")?.({ value: r }), r = t("deselectable") && !t("multiple") && e.get("value").includes(r) ? null : r, e.set("value", (e) => r == null ? [] : t("multiple") ? le(e, r) : [r]));
			},
			highlightComputedFirstItem({ context: e, prop: t, computed: n }) {
				let r = t("collection"), i = n("hasSelectedItems") ? r.sort(e.get("value"))[0] : r.firstValue;
				e.set("highlightedValue", i);
			},
			highlightComputedLastItem({ context: e, prop: t, computed: n }) {
				let r = t("collection"), i = n("hasSelectedItems") ? r.sort(e.get("value"))[0] : r.lastValue;
				e.set("highlightedValue", i);
			},
			highlightFirstSelectedItem({ context: e, prop: t, computed: n }) {
				if (!n("hasSelectedItems")) return;
				let r = t("collection").sort(e.get("value"))[0];
				e.set("highlightedValue", r);
			},
			highlightItem({ context: e, event: t }) {
				e.set("highlightedValue", t.value);
			},
			highlightMatchingItem({ context: e, prop: t, event: n, refs: r }) {
				let i = t("collection").search(n.key, {
					state: r.get("typeahead"),
					currentValue: e.get("highlightedValue")
				});
				i != null && e.set("highlightedValue", i);
			},
			setHighlightedItem({ context: e, event: t }) {
				e.set("highlightedValue", t.value);
			},
			clearHighlightedItem({ context: e }) {
				e.set("highlightedValue", null);
			},
			selectItem({ context: e, prop: t, event: n }) {
				t("onSelect")?.({ value: n.value });
				let r = t("deselectable") && !t("multiple") && e.get("value").includes(n.value) ? null : n.value;
				e.set("value", (e) => r == null ? [] : t("multiple") ? le(e, r) : [r]);
			},
			clearItem({ context: e, event: t }) {
				e.set("value", (e) => e.filter((e) => e !== t.value));
			},
			setSelectedItems({ context: e, event: t }) {
				e.set("value", t.value);
			},
			clearSelectedItems({ context: e }) {
				e.set("value", []);
			},
			selectPreviousItem({ context: e, prop: t }) {
				let [n] = e.get("value"), r = t("collection").getPreviousValue(n);
				r && e.set("value", [r]);
			},
			selectNextItem({ context: e, prop: t }) {
				let [n] = e.get("value"), r = t("collection").getNextValue(n);
				r && e.set("value", [r]);
			},
			selectFirstItem({ context: e, prop: t }) {
				let n = t("collection").firstValue;
				n && e.set("value", [n]);
			},
			selectLastItem({ context: e, prop: t }) {
				let n = t("collection").lastValue;
				n && e.set("value", [n]);
			},
			selectMatchingItem({ context: e, prop: t, event: n, refs: r }) {
				let i = t("collection").search(n.key, {
					state: r.get("typeahead"),
					currentValue: e.get("value")[0]
				});
				i != null && e.set("value", [i]);
			},
			invokeOnOpen({ prop: e, context: t }) {
				e("onOpenChange")?.({
					open: !0,
					value: t.get("value")
				});
			},
			invokeOnClose({ prop: e, context: t }) {
				e("onOpenChange")?.({
					open: !1,
					value: t.get("value")
				});
			},
			syncSelectElement({ context: e, prop: t, scope: n }) {
				let r = Bn(n);
				if (r) {
					if (e.get("value").length === 0 && !t("multiple")) {
						r.selectedIndex = -1;
						return;
					}
					for (let t of r.options) t.selected = e.get("value").includes(t.value);
				}
			},
			syncCollection({ context: e, prop: t }) {
				let n = t("collection"), r = n.find(e.get("highlightedValue"));
				r && e.set("highlightedItem", r);
				let i = K({
					values: e.get("value"),
					collection: n,
					selectedItemMap: e.get("selectedItemMap")
				});
				e.set("selectedItemMap", i.nextSelectedItemMap);
			},
			syncSelectedItems({ context: e, prop: t }) {
				let n = K({
					values: e.get("value"),
					collection: t("collection"),
					selectedItemMap: e.get("selectedItemMap")
				});
				e.set("selectedItemMap", n.nextSelectedItemMap);
			},
			syncHighlightedItem({ context: e, prop: t }) {
				let n = t("collection"), r = e.get("highlightedValue"), i = r ? n.find(r) : null;
				e.set("highlightedItem", i);
			},
			dispatchChangeEvent({ scope: e }) {
				queueMicrotask(() => {
					let t = Bn(e);
					if (!t) return;
					let n = new (e.getWin()).Event("change", {
						bubbles: !0,
						composed: !0
					});
					t.dispatchEvent(P(n));
				});
			}
		}
	}
});
function Zn(e) {
	let t = e.restoreFocus ?? e.previousEvent?.restoreFocus;
	return t == null || !!t;
}
function Qn(e) {
	return e.focusVisible ?? e.previousEvent?.focusVisible ? {
		preventScroll: !0,
		focusVisible: !0
	} : { preventScroll: !0 };
}
function $n({ prop: e, scope: t }) {
	let n = e("scrollToIndexFn");
	if (n) {
		let r = e("collection").firstValue;
		n({
			index: 0,
			immediate: !0,
			getElement: () => Un(t, r)
		});
	} else X(t)?.scrollTo(0, 0);
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/select/use-select.js
var er = (e, n) => {
	let r = t(), i = oe(se), a = Ie(Oe), o = B(), s = y(() => {
		let t = d(e);
		return {
			id: r,
			ids: {
				label: o?.value.ids.label,
				hiddenSelect: o?.value.ids.control
			},
			disabled: o?.value.disabled,
			readOnly: o?.value.readOnly,
			invalid: o?.value.invalid,
			required: o?.value.required,
			dir: a.value.dir,
			value: t.modelValue,
			getRootNode: i?.value.getRootNode,
			...Se(t),
			onValueChange: (e) => {
				n?.("valueChange", e), n?.("update:modelValue", e.value), t.onValueChange?.(e);
			},
			onHighlightChange: (e) => {
				n?.("highlightChange", e), n?.("update:highlightedValue", e.highlightedValue), t.onHighlightChange?.(e);
			},
			onOpenChange: (e) => {
				n?.("openChange", e), n?.("update:open", e.open), t.onOpenChange?.(e);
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
			onSelect(e) {
				n?.("select", e), t.onSelect?.(e);
			}
		};
	}), c = Be(Xn, s);
	return y(() => qn(c, xe));
}, tr = /* @__PURE__ */ n({
	__name: "select-root",
	props: /*@__PURE__*/ c({
		autoComplete: {},
		closeOnSelect: { type: Boolean },
		collection: {},
		composite: { type: Boolean },
		defaultHighlightedValue: {},
		defaultOpen: { type: Boolean },
		defaultValue: {},
		deselectable: { type: Boolean },
		disabled: { type: Boolean },
		form: {},
		highlightedValue: {},
		id: {},
		ids: {},
		invalid: { type: Boolean },
		loopFocus: { type: Boolean },
		modelValue: {},
		multiple: { type: Boolean },
		name: {},
		open: { type: Boolean },
		positioning: {},
		readOnly: { type: Boolean },
		required: { type: Boolean },
		scrollToIndexFn: { type: Function },
		translations: {},
		lazyMount: { type: Boolean },
		unmountOnExit: { type: Boolean },
		asChild: { type: Boolean }
	}, {
		closeOnSelect: void 0,
		composite: void 0,
		defaultOpen: void 0,
		deselectable: void 0,
		disabled: void 0,
		invalid: void 0,
		loopFocus: void 0,
		multiple: void 0,
		open: void 0,
		readOnly: void 0,
		required: void 0
	}),
	emits: [
		"enterComplete",
		"exitComplete",
		"focusOutside",
		"highlightChange",
		"interactOutside",
		"openChange",
		"pointerDownOutside",
		"select",
		"valueChange",
		"update:modelValue",
		"update:open",
		"update:highlightedValue"
	],
	setup(t, { emit: n }) {
		let r = t, o = n, s = er(r, o), c = Te(y(() => ({
			present: s.value.open,
			lazyMount: r.lazyMount,
			unmountOnExit: r.unmountOnExit
		})), o);
		return mn(s), we(c), ye(y(() => ({
			lazyMount: r.lazyMount,
			unmountOnExit: r.unmountOnExit
		}))), j(), (n, r) => (i(), g(x(M).div, e(x(s).getRootProps(), { "as-child": t.asChild }), {
			default: a(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), nr = /* @__PURE__ */ n({
	__name: "select-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = q(), r = B();
		return j(), (o, s) => (i(), g(x(M).button, e({ "aria-describedby": x(r)?.ariaDescribedby }, x(n).getTriggerProps(), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["aria-describedby", "as-child"]));
	}
}), rr = /* @__PURE__ */ n({
	__name: "select-value-text",
	props: {
		placeholder: {},
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, r = q(), s = o();
		return j(), (o, c) => (i(), g(x(M).span, e(x(r).getValueTextProps(), { "as-child": t.asChild }), {
			default: a(() => [l(o.$slots, "default", {}, () => [f(C(s.default?.() || x(r).valueAsString || n.placeholder), 1)])]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ir = /* @__PURE__ */ n({
	__name: "AppSelect",
	props: {
		modelValue: {},
		options: {},
		placeholder: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		size: { default: "md" },
		id: { default: void 0 },
		describedBy: { default: void 0 },
		ariaLabel: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(t, { emit: n }) {
		let o = t, c = n, l = r(Ze, void 0), u = y(() => pn({
			items: [...o.options],
			itemToString: (e) => e.label,
			itemToValue: (e) => e.value,
			isItemDisabled: (e) => e.disabled === !0
		})), d = y(() => o.modelValue !== void 0 && o.modelValue !== "" ? [o.modelValue] : []);
		function p(e) {
			let t = e[0];
			t !== void 0 && c("update:modelValue", t);
		}
		let _ = y(() => Je({
			id: o.id,
			"aria-describedby": o.describedBy,
			"aria-label": o.ariaLabel
		}));
		return (n, r) => (i(), g(x(tr), {
			collection: u.value,
			"model-value": d.value,
			disabled: t.disabled,
			positioning: {
				sameWidth: !0,
				gutter: 6
			},
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:modelValue": p
		}, {
			default: a(() => [
				T(x(gn), null, {
					default: a(() => [T(x(nr), e(_.value, { class: ["iw-select-trigger", t.size === "sm" && "iw-select-trigger--sm"] }), {
						default: a(() => [T(x(rr), {
							class: "iw-select-value",
							placeholder: t.placeholder
						}, null, 8, ["placeholder"]), T(x(bn), { class: "iw-select-indicator" }, {
							default: a(() => [T(S, {
								icon: x(wt),
								size: 15
							}, null, 8, ["icon"])]),
							_: 1
						})]),
						_: 1
					}, 16, ["class"])]),
					_: 1
				}),
				(i(), g(h, {
					to: x(l),
					disabled: !x(l)
				}, [T(x(On), { class: "iw-select-positioner" }, {
					default: a(() => [T(x(hn), { class: "iw-select-content" }, {
						default: a(() => [(i(!0), w(m, null, s(u.value.items, (e) => (i(), g(x(Dn), {
							key: e.value,
							item: e,
							class: "iw-select-item"
						}, {
							default: a(() => [T(x(En), { class: "iw-select-item-text" }, {
								default: a(() => [f(C(e.label), 1)]),
								_: 2
							}, 1024), T(x(Tn), { class: "iw-select-item-indicator" }, {
								default: a(() => [T(S, {
									icon: x(Xe),
									size: 14
								}, null, 8, ["icon"])]),
								_: 1
							})]),
							_: 2
						}, 1032, ["item"]))), 128))]),
						_: 1
					})]),
					_: 1
				})], 8, ["to", "disabled"])),
				T(x(yn))
			]),
			_: 1
		}, 8, [
			"collection",
			"model-value",
			"disabled"
		]));
	}
}), ar = {
	key: 0,
	class: "w-full max-w-[420px] flex flex-col gap-3",
	"aria-hidden": "true"
}, or = { class: "flex flex-col gap-1.5 items-center" }, sr = {
	key: 0,
	class: "iw-card-title"
}, cr = {
	key: 1,
	class: "iw-hint"
}, lr = {
	key: 0,
	class: "mt-2"
}, ur = {
	key: 2,
	class: "flex flex-col gap-2 items-center",
	role: "alert"
}, dr = { class: "iw-field-error" }, fr = {
	key: 0,
	class: "mt-1"
}, pr = /* @__PURE__ */ n({
	__name: "StateSurface",
	props: {
		status: {},
		minHeight: { default: "160px" },
		emptyTitle: { default: "" },
		emptyMessage: { default: "" },
		errorMessage: { default: "" }
	},
	setup(e) {
		return (t, n) => (i(), w("div", {
			class: p(e.status === "ready" ? "min-w-0" : "iw-state-surface"),
			style: v({ minHeight: e.minHeight })
		}, [e.status === "loading" ? (i(), w("div", ar, [l(t.$slots, "skeleton", {}, () => [
			n[0] ||= _("div", {
				class: "iw-skeleton-block",
				style: { width: "70%" }
			}, null, -1),
			n[1] ||= _("div", {
				class: "iw-skeleton-block",
				style: { width: "100%" }
			}, null, -1),
			n[2] ||= _("div", {
				class: "iw-skeleton-block",
				style: { width: "85%" }
			}, null, -1)
		])])) : e.status === "empty" ? (i(), w(m, { key: 1 }, [_("div", or, [e.emptyTitle ? (i(), w("p", sr, C(e.emptyTitle), 1)) : u("", !0), e.emptyMessage ? (i(), w("p", cr, C(e.emptyMessage), 1)) : u("", !0)]), t.$slots.action ? (i(), w("div", lr, [l(t.$slots, "action")])) : u("", !0)], 64)) : e.status === "error" ? (i(), w("div", ur, [_("p", dr, C(e.errorMessage), 1), t.$slots.action ? (i(), w("div", fr, [l(t.$slots, "action")])) : u("", !0)])) : l(t.$slots, "default", {}, void 0, void 0, 3)], 6));
	}
});
//#endregion
export { et as _, Zt as a, kt as c, Et as d, wt as f, tt as g, nt as h, tn as i, Ot as l, rt as m, ir as n, Xt as o, Ct as p, B as r, At as s, pr as t, Dt as u, st as v };
