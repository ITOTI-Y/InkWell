import { A as e, B as t, C as n, D as r, F as i, H as a, K as o, L as s, O as c, R as l, _ as u, b as d, ct as f, d as p, dt as m, f as h, g, h as _, lt as v, m as y, n as b, ot as x, t as S, ut as C, v as w, x as T } from "./AppIcon-C7UkzpEV.js";
import { D as E } from "./stores-BU_oCCS7.js";
import { E as ee, T as D, a as O, d as k, h as te, i as ne, k as re, n as ie, o as ae, v as oe, w as se } from "./error_label-CYPxmRox.js";
import { F as ce, I as le, J as ue, M as de, N as fe, O as pe, P as me, S as he, T as ge, U as _e, W as ve, _ as ye, at as be, b as xe, c as Se, d as Ce, et as A, f as we, g as j, h as Te, i as Ee, k as De, l as Oe, m as M, n as ke, nt as Ae, o as je, ot as Me, p as N, r as Ne, s as Pe, t as Fe, u as Ie, v as Le, w as Re, x as ze, y as Be } from "./get-styles-D_VDS0kT.js";
import { a as Ve, i as He, l as Ue, n as We, o as Ge, r as Ke, s as qe, t as Je, u as Ye } from "./_prop_utils-B3TEguok.js";
import { r as Xe } from "./portal_keys-BL5sF4dO.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/form.mjs
function Ze(e, t) {
	let { type: n = "HTMLInputElement", property: r = "value" } = t, i = k(e)[n].prototype;
	return Object.getOwnPropertyDescriptor(i, r) ?? {};
}
function Qe(e) {
	if (e.localName === "input") return "HTMLInputElement";
	if (e.localName === "textarea") return "HTMLTextAreaElement";
	if (e.localName === "select") return "HTMLSelectElement";
}
function $e(e, t, n = "value") {
	if (!e) return;
	let r = Qe(e);
	r && Ze(e, {
		type: r,
		property: n
	}).set?.call(e, t), e.setAttribute(n, t);
}
function et(e, t) {
	e && (Ze(e, {
		type: "HTMLInputElement",
		property: "checked"
	}).set?.call(e, t), t ? e.setAttribute("checked", "") : e.removeAttribute("checked"));
}
function tt(e, t) {
	let { value: n, bubbles: r = !0 } = t;
	if (!e) return;
	let i = k(e);
	if (!(e instanceof i.HTMLInputElement)) return;
	$e(e, `${n}`);
	let a = new i.Event("input", { bubbles: r });
	e.dispatchEvent(lt(a));
}
function nt(e, t) {
	let { checked: n, bubbles: r = !0 } = t;
	if (!e) return;
	let i = k(e);
	if (!(e instanceof i.HTMLInputElement)) return;
	et(e, n);
	let a = new i.Event("click", { bubbles: r });
	e.dispatchEvent(lt(a));
}
function rt(e) {
	return e.matches("textarea, input, select, button");
}
function it(e, t) {
	if (!e) return;
	let n = rt(e) ? e.form : e.closest("form"), r = (e) => {
		e.defaultPrevented || t();
	};
	return n?.addEventListener("reset", r, { passive: !0 }), () => n?.removeEventListener("reset", r);
}
function at(e, t) {
	let n = e?.closest("fieldset");
	if (!n) return;
	t(n.disabled);
	let r = new (k(n)).MutationObserver(() => t(n.disabled));
	return r.observe(n, {
		attributes: !0,
		attributeFilter: ["disabled"]
	}), () => r.disconnect();
}
function ot(e, t) {
	if (!e) return;
	let { onFieldsetDisabledChange: n, onFormReset: r } = t, i = [it(e, r), at(e, n)];
	return () => i.forEach((e) => e?.());
}
var st = Symbol.for("zag.changeEvent");
function ct(e) {
	return Object.prototype.hasOwnProperty.call(e, st);
}
function lt(e) {
	return ct(e) || Object.defineProperty(e, st, { value: !0 }), e;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/scroll.mjs
function ut(e, t) {
	let { rootEl: n } = t || {};
	if (!e || !n || !n.contains(e)) return null;
	let r = k(n), i = n.getBoundingClientRect(), a = e.getBoundingClientRect(), o = r.getComputedStyle(n), s = r.getComputedStyle(e), c = n.offsetWidth ? i.width / n.offsetWidth : 1, l = n.offsetHeight ? i.height / n.offsetHeight : 1, { clientTop: u, clientLeft: d, clientWidth: f, clientHeight: p } = n, m = ft(u + F(o.scrollPaddingTop, p), u + p - F(o.scrollPaddingBottom, p), (a.top - i.top) / l - P(s.scrollMarginTop), (a.bottom - i.top) / l + P(s.scrollMarginBottom)), h = ft(d + F(o.scrollPaddingLeft, f), d + f - F(o.scrollPaddingRight, f), (a.left - i.left) / c - P(s.scrollMarginLeft), (a.right - i.left) / c + P(s.scrollMarginRight));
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
var pt = (e) => !!k(e).matchMedia?.("(prefers-reduced-motion: reduce)").matches, P = (e) => {
	let t = Number.parseFloat(e);
	return Number.isNaN(t) ? 0 : t;
}, F = (e, t) => {
	let n = P(e);
	return e.trim().endsWith("%") ? n * t / 100 : n;
}, mt, ht = () => mt ??= new Intl.Collator(void 0, {
	usage: "search",
	sensitivity: "base"
}), gt = (e) => e.normalize("NFC").trim(), _t = (e) => gt(e.dataset?.valuetext ?? e.textContent ?? ""), vt = (e, t) => {
	let n = t.normalize("NFC");
	return ht().compare(e.slice(0, n.length), n) === 0;
};
function yt(e, t, n, r = _e) {
	let i = n ? ve(e, n, r) : -1, a = n ? re(e, i) : e;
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
}, wt = b("check", [["path", {
	d: "M20 6 9 17l-5-5",
	key: "1gmf2c"
}]]), Tt = b("chevron-down", [["path", {
	d: "m6 9 6 6 6-6",
	key: "qrunsl"
}]]), [Et, I] = O("DialogContext"), Dt = /* @__PURE__ */ n({
	__name: "dialog-backdrop",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I(), r = Le(), a = Te(y(() => ({
			...r.value,
			present: n.value.open
		}))), s = y(() => Re(n.value.getBackdropProps(), a.value.presenceProps));
		return j(), (n, r) => f(a).unmounted ? u("", !0) : (i(), g(f(M).div, e({ key: 0 }, s.value, { "as-child": t.asChild }), {
			default: o(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Ot = /* @__PURE__ */ n({
	__name: "dialog-close-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I();
		return j(), (r, a) => (i(), g(f(M).button, e(f(n).getCloseTriggerProps(), { "as-child": t.asChild }), {
			default: o(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), kt = /* @__PURE__ */ n({
	__name: "dialog-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I(), r = N(), a = y(() => Re(n.value.getContentProps(), r.value.presenceProps));
		return j(), (n, s) => f(r).unmounted ? u("", !0) : (i(), g(f(M).div, e({ key: 0 }, a.value, { "as-child": t.asChild }), {
			default: o(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), At = /* @__PURE__ */ n({
	__name: "dialog-description",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I();
		return j(), (r, a) => (i(), g(f(M).div, e(f(n).getDescriptionProps(), { "as-child": t.asChild }), {
			default: o(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), jt = /* @__PURE__ */ n({
	__name: "dialog-positioner",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I(), r = N();
		return j(), (a, s) => f(r).unmounted ? u("", !0) : (i(), g(f(M).div, e({ key: 0 }, f(n).getPositionerProps(), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), L = Ce("dialog").parts("trigger", "backdrop", "positioner", "content", "title", "description", "closeTrigger").build(), Mt = (e) => e.ids?.positioner ?? `dialog:${e.id}:positioner`, Nt = (e) => e.ids?.backdrop ?? `dialog:${e.id}:backdrop`, Pt = (e) => e.ids?.content ?? `dialog:${e.id}:content`, Ft = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `dialog:${e.id}:trigger:${t}` : `dialog:${e.id}:trigger` : fe(n) ? n(t) : n;
}, It = (e) => e.ids?.title ?? `dialog:${e.id}:title`, Lt = (e) => e.ids?.description ?? `dialog:${e.id}:description`, Rt = (e) => e.ids?.closeTrigger ?? `dialog:${e.id}:close`, R = (e) => e.getById(Pt(e)), zt = (e) => e.getById(Mt(e)), Bt = (e) => e.getById(Nt(e)), Vt = (e) => e.getById(Ft(e)), Ht = (e) => e.getById(It(e)), Ut = (e) => e.getById(Lt(e)), Wt = (e) => e.getById(Rt(e)), Gt = (e) => ue(e.getRootNode(), `[data-scope="dialog"][data-part="trigger"]${ee(e.id)}`), Kt = (e, t) => t == null ? Vt(e) ?? Gt(e)[0] : e.getById(Ft(e, t)), qt = (e, t) => {
	let n = t.finalFocusEl?.();
	if (n) return n;
	if (t.triggerValue) {
		let n = Kt(e, t.triggerValue);
		if (n) return n;
	}
	return Gt(e)[0] ?? null;
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dialog@1.49.2/node_modules/@zag-js/dialog/dist/dialog.connect.mjs
function Jt(e, t) {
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
				...L.trigger.attrs,
				dir: a("dir"),
				id: Ft(o, n),
				"data-ownedby": o.id,
				"data-value": n,
				"aria-haspopup": "dialog",
				type: "button",
				"aria-expanded": n == null ? c : c && i,
				"data-state": c ? "open" : "closed",
				"aria-controls": Pt(o),
				"data-current": D(i),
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
				...L.backdrop.attrs,
				dir: a("dir"),
				hidden: !c,
				id: Nt(o),
				"data-state": c ? "open" : "closed"
			});
		},
		getPositionerProps() {
			return t.element({
				...L.positioner.attrs,
				dir: a("dir"),
				id: Mt(o),
				style: pe({ pointerEvents: !c || !a("modal") ? "none" : void 0 })
			});
		},
		getContentProps() {
			let e = i.get("rendered");
			return t.element({
				...L.content.attrs,
				dir: a("dir"),
				role: a("role"),
				hidden: !c,
				id: Pt(o),
				tabIndex: -1,
				"data-state": c ? "open" : "closed",
				"aria-modal": a("modal"),
				"aria-label": s || void 0,
				"aria-labelledby": s || !e.title ? void 0 : It(o),
				"aria-describedby": e.description ? Lt(o) : void 0,
				style: pe({ pointerEvents: a("modal") ? void 0 : "auto" })
			});
		},
		getTitleProps() {
			return t.element({
				...L.title.attrs,
				dir: a("dir"),
				id: It(o)
			});
		},
		getDescriptionProps() {
			return t.element({
				...L.description.attrs,
				dir: a("dir"),
				id: Lt(o)
			});
		},
		getCloseTriggerProps() {
			return t.button({
				...L.closeTrigger.attrs,
				dir: a("dir"),
				id: Rt(o),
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
var Yt = he({
	props({ props: e, scope: t }) {
		let n = e.role === "alertdialog", r = n ? () => Wt(t) : void 0, i = typeof e.modal != "boolean" || e.modal;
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
						triggerElement: Kt(n, e)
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
					getContainerEl: () => R(t),
					getRootNode: () => t.getRootNode(),
					parts: {
						title: () => Ht(t),
						description: () => Ut(t)
					},
					onChange: (t) => e.set("rendered", t)
				});
			},
			trackDismissableElement({ scope: e, send: t, prop: n }) {
				let r = () => R(e), i = !0;
				return He(r, {
					type: "dialog",
					defer: !0,
					getRootNode: e.getRootNode,
					pointerBlocking: n("modal"),
					layerStyleTargets: [() => Bt(e), () => zt(e)],
					exclude: [Vt(e), ...Gt(e)].filter(Boolean),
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
				return t("trapFocus") ? Ke(() => R(e), {
					preventScroll: !0,
					returnFocusOnDeactivate: !!t("restoreFocus"),
					initialFocus: () => Ue({
						root: R(e),
						getInitialEl: t("initialFocusEl")
					}),
					setReturnFocus: (r) => qt(e, {
						finalFocusEl: t("finalFocusEl"),
						triggerValue: n.get("triggerValue")
					}) ?? r,
					getShadowRoot: !0,
					getRootNode: e.getRootNode
				}) : void 0;
			},
			hideContentBelow({ scope: e, prop: t }) {
				return t("modal") ? Ve(() => [R(e)], { defer: !0 }) : void 0;
			}
		},
		actions: {
			setReturnFocusEl({ refs: e, scope: t }) {
				A(() => e.set("returnFocusEl", t.getActiveElement()));
			},
			setFinalFocus({ event: e, prop: t, refs: n, scope: r, context: i }) {
				if (t("trapFocus") || !t("restoreFocus") || (e.restoreFocus ?? e.previousEvent?.restoreFocus) === !1) return;
				let a = R(r), o = qt(r, {
					finalFocusEl: t("finalFocusEl"),
					triggerValue: i.get("triggerValue")
				}) ?? n.get("returnFocusEl");
				A(() => {
					oe(r.getActiveElement(), [a]) || o?.focus({ preventScroll: !0 });
				});
			},
			setInitialFocus({ prop: e, scope: t }) {
				e("trapFocus") || A(() => {
					let n = Ue({
						root: R(t),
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
}), Xt = (e = {}, n) => {
	let r = t(), i = ne(ie), a = Ie(Oe), o = y(() => {
		let t = x(e);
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
	}), s = Be(Yt, o);
	return y(() => Jt(s, xe));
}, Zt = /* @__PURE__ */ n({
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
		let n = e, r = t, i = Xt(n, r), a = Te(y(() => ({
			present: i.value.open,
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		})), r);
		return Et(i), we(a), ye(y(() => ({
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		}))), j(), (e, t) => l(e.$slots, "default");
	}
}), Qt = /* @__PURE__ */ n({
	__name: "dialog-title",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I();
		return j(), (r, a) => (i(), g(f(M).h2, e(f(n).getTitleProps(), { "as-child": t.asChild }), {
			default: o(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), $t = { class: "iw-dialog-head" }, en = { class: "iw-dialog-body" }, tn = {
	key: 1,
	class: "iw-dialog-foot"
}, nn = /* @__PURE__ */ n({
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
		let n = e, s = t, c = a(), p = r(Xe, void 0), b = y(() => {
			if (n.wide || n.size === "lg") return "iw-dialog--lg";
			if (n.size === "sm") return "iw-dialog--sm";
		});
		function x(e) {
			let t = e.detail?.originalEvent ?? e;
			return (typeof t.composedPath == "function" ? t.composedPath() : []).some((e) => {
				if (!(e instanceof HTMLElement)) return !1;
				let t = e.dataset.scope;
				return t === "popover" || t === "select" || t === "combobox" || t === "menu" || e.classList.contains("iw-toast-stack") || e.dataset.testid === "prompt-tag-list";
			});
		}
		function C(e) {
			x(e) && e.preventDefault();
		}
		function ee(e) {
			s("update:open", e);
		}
		return (t, n) => (i(), g(f(Zt), {
			open: e.open,
			"close-on-interact-outside": e.closeOnInteractOutside,
			"close-on-escape": e.closeOnEscape,
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": ee,
			onPointerDownOutside: C,
			onInteractOutside: C
		}, {
			default: o(() => [(i(), g(h, {
				to: f(p),
				disabled: !f(p)
			}, [T(f(Dt), { class: "iw-dialog-backdrop" }), T(f(jt), { class: "iw-dialog-positioner" }, {
				default: o(() => [T(f(kt), {
					class: v(["iw-dialog", b.value]),
					"data-wide": e.wide || e.size === "lg" ? "" : void 0
				}, {
					default: o(() => [
						n[0] ||= _("span", {
							class: "iw-sheet-handle",
							"aria-hidden": "true"
						}, null, -1),
						_("header", $t, [T(f(Qt), { class: "iw-dialog-title" }, {
							default: o(() => [d(m(e.title), 1)]),
							_: 1
						}), T(f(Ot), {
							class: "iw-icon-btn iw-icon-btn--sm",
							"aria-label": e.closeLabel
						}, {
							default: o(() => [T(S, {
								icon: f(E),
								size: 18
							}, null, 8, ["icon"])]),
							_: 1
						}, 8, ["aria-label"])]),
						e.description ? (i(), g(f(At), {
							key: 0,
							class: "iw-dialog-desc"
						}, {
							default: o(() => [d(m(e.description), 1)]),
							_: 1
						})) : u("", !0),
						_("div", en, [l(t.$slots, "default")]),
						f(c).footer ? (i(), w("footer", tn, [l(t.$slots, "footer")])) : u("", !0)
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
}), [rn, z] = O("FieldContext");
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/typeof.mjs
function B(e) {
	"@babel/helpers - typeof";
	return B = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, B(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPrimitive.mjs
function an(e, t) {
	if (B(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (B(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPropertyKey.mjs
function on(e) {
	var t = an(e, "string");
	return B(t) == "symbol" ? t : t + "";
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/defineProperty.mjs
function V(e, t, n) {
	return (t = on(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collection@1.49.2/node_modules/@zag-js/collection/dist/list-collection.mjs
var sn, H = {
	itemToValue(e) {
		return typeof e == "string" ? e : me(e) && de(e, "value") ? e.value : "";
	},
	itemToString(e) {
		return typeof e == "string" ? e : me(e) && de(e, "label") ? e.label : H.itemToValue(e);
	},
	isItemDisabled(e) {
		return me(e) && de(e, "disabled") ? !!e.disabled : !1;
	}
}, cn = 2;
sn = Symbol.iterator;
var ln = class e {
	constructor(e) {
		this.options = e, V(this, "items", void 0), V(this, "indexMap", null), V(this, "orderedItems", null), V(this, "cacheSource", null), V(this, "scannedCount", 0), V(this, "copy", (e) => this.createCollection(e ?? [...this.items])), V(this, "isEqual", (e) => ce(this.items, e.items)), V(this, "setItems", (e) => this.copy(e)), V(this, "getValues", (e = this.items) => {
			let t = [];
			for (let n of e) {
				let e = this.getItemValue(n);
				e != null && t.push(e);
			}
			return t;
		}), V(this, "find", (e) => {
			if (e == null) return null;
			let t = this.indexOf(e);
			return t === -1 ? null : this.at(t);
		}), V(this, "findMany", (e) => {
			let t = [];
			for (let n of e) {
				let e = this.find(n);
				e != null && t.push(e);
			}
			return t;
		}), V(this, "at", (e) => this.isGrouped() ? this.getOrderedItems()[e] ?? null : this.items[e] ?? null), V(this, "sortFn", (e, t) => {
			let n = this.indexOf(e), r = this.indexOf(t);
			return (n ?? 0) - (r ?? 0);
		}), V(this, "sort", (e) => [...e].sort(this.sortFn.bind(this))), V(this, "getItemValue", (e) => e == null ? null : this.options.itemToValue?.(e) ?? H.itemToValue(e)), V(this, "getItemDisabled", (e) => e == null ? !1 : this.options.isItemDisabled?.(e) ?? H.isItemDisabled(e)), V(this, "stringifyItem", (e) => e == null ? null : this.options.itemToString?.(e) ?? H.itemToString(e)), V(this, "stringify", (e) => e == null ? null : this.stringifyItem(this.find(e))), V(this, "stringifyItems", (e, t = ", ") => {
			let n = [];
			for (let t of e) {
				let e = this.stringifyItem(t);
				e != null && n.push(e);
			}
			return n.join(t);
		}), V(this, "stringifyMany", (e, t) => this.stringifyItems(this.findMany(e), t)), V(this, "has", (e) => this.indexOf(e) !== -1), V(this, "hasItem", (e) => e != null && this.has(this.getItemValue(e))), V(this, "group", () => {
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
		}), V(this, "getNextValue", (e, t = 1, n = !1) => {
			let r = this.indexOf(e);
			if (r === -1) return null;
			for (r = n ? Math.min(r + t, this.size - 1) : r + t; r <= this.size && this.getItemDisabled(this.at(r));) r++;
			return this.getItemValue(this.at(r));
		}), V(this, "getPreviousValue", (e, t = 1, n = !1) => {
			let r = this.indexOf(e);
			if (r === -1) return null;
			for (r = n ? Math.max(r - t, 0) : r - t; r >= 0 && this.getItemDisabled(this.at(r));) r--;
			return this.getItemValue(this.at(r));
		}), V(this, "indexOf", (e) => {
			if (e == null) return -1;
			if (this.syncCache(), !this.indexMap && !this.isGrouped() && this.scannedCount < this.items.length * cn) {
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
		}), V(this, "getByText", (e, t) => {
			let n = t == null ? -1 : this.indexOf(t), r = e.length === 1, i = this.getOrderedItems();
			for (let a = 0; a < i.length; a++) {
				let o = i[(n + a + 1) % i.length];
				if (!(r && this.getItemValue(o) === t) && !this.getItemDisabled(o) && un(this.stringifyItem(o), e)) return o;
			}
		}), V(this, "search", (e, t) => {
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
		}), V(this, "update", (e, t) => {
			let n = this.getItemIndex(e);
			return n === -1 ? this.unchanged() : this.copy([
				...this.items.slice(0, n),
				t,
				...this.items.slice(n + 1)
			]);
		}), V(this, "upsert", (e, t, n = "append") => {
			let r = this.getItemIndex(e);
			return r === -1 ? (n === "append" ? this.append : this.prepend)(t) : this.copy([
				...this.items.slice(0, r),
				t,
				...this.items.slice(r + 1)
			]);
		}), V(this, "insert", (e, ...t) => this.copy(U(this.items, e, ...t))), V(this, "insertBefore", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) if (this.items.length === 0) n = 0;
			else return this.unchanged();
			return this.copy(U(this.items, n, ...t));
		}), V(this, "insertAfter", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) if (this.items.length === 0) n = 0;
			else return this.unchanged();
			return this.copy(U(this.items, n + 1, ...t));
		}), V(this, "prepend", (...e) => this.copy(U(this.items, 0, ...e))), V(this, "append", (...e) => this.copy(U(this.items, this.items.length, ...e))), V(this, "filter", (e) => {
			let t = this.items.filter((t, n) => e(this.stringifyItem(t), n, t));
			return this.copy(t);
		}), V(this, "remove", (...e) => {
			let t = e.map((e) => typeof e == "string" ? e : this.getItemValue(e));
			return this.copy(this.items.filter((e) => {
				let n = this.getItemValue(e);
				return n != null && !t.includes(n);
			}));
		}), V(this, "move", (e, t) => {
			let n = this.getItemIndex(e);
			return n === -1 ? this.unchanged() : this.copy(W(this.items, [n], t));
		}), V(this, "moveBefore", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) return this.unchanged();
			let r = t.map((e) => this.getItemIndex(e)).sort((e, t) => e - t);
			return this.copy(W(this.items, r, n));
		}), V(this, "moveAfter", (e, ...t) => {
			let n = this.getItemIndex(e);
			if (n === -1) return this.unchanged();
			let r = t.map((e) => this.getItemIndex(e)).sort((e, t) => e - t);
			return this.copy(W(this.items, r, n + 1));
		}), V(this, "reorder", (e, t) => this.copy(W(this.items, [e], t))), V(this, "compareValue", (e, t) => {
			let n = this.indexOf(e), r = this.indexOf(t);
			return n < r ? -1 : +(n > r);
		}), V(this, "range", (e, t) => {
			let n = [], r = e;
			for (; r != null;) {
				if (this.find(r) && n.push(r), r === t) return n;
				r = this.getNextValue(r);
			}
			return [];
		}), V(this, "getValueRange", (e, t) => e && t ? this.compareValue(e, t) <= 0 ? this.range(e, t) : this.range(t, e) : []), V(this, "toString", () => {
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
		}), V(this, "toJSON", () => ({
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
	*[sn]() {
		yield* this.items;
	}
}, un = (e, t) => !!e?.toLowerCase().startsWith(t.toLowerCase());
function U(e, t, ...n) {
	return [
		...e.slice(0, t),
		...n,
		...e.slice(t)
	];
}
function W(e, t, n) {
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
function dn({ values: e, collection: t, selectedItemMap: n }) {
	let r = [];
	for (let i of e) {
		let e = t.find(i) ?? n.get(i);
		e != null && r.push(e);
	}
	return r;
}
function fn({ selectedItemMap: e, values: t, selectedItems: n, collection: r }) {
	let i = new Map(e);
	for (let e of n) {
		let t = r.getItemValue(e);
		t != null && i.set(t, e);
	}
	let a = new Set(t);
	for (let e of i.keys()) a.has(e) || i.delete(e);
	return i;
}
function G({ values: e, collection: t, selectedItemMap: n }) {
	let r = dn({
		values: e,
		collection: t,
		selectedItemMap: n
	});
	return {
		selectedItems: r,
		nextSelectedItemMap: fn({
			selectedItemMap: n,
			values: e,
			selectedItems: r,
			collection: t
		})
	};
}
function pn({ selectedItems: e, collection: t }) {
	return fn({
		selectedItemMap: /* @__PURE__ */ new Map(),
		values: e.map((e) => t.getItemValue(e)).filter(Boolean),
		selectedItems: e,
		collection: t
	});
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/collection/list-collection.js
var mn = (e) => new ln(e), [hn, K] = O("SelectContext"), gn = /* @__PURE__ */ n({
	__name: "select-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K(), r = N(), a = y(() => Re(n.value.getContentProps(), r.value.presenceProps));
		return j(), (n, s) => f(r).unmounted ? u("", !0) : (i(), g(f(M).div, e({ key: 0 }, a.value, { "as-child": t.asChild }), {
			default: o(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), _n = /* @__PURE__ */ n({
	__name: "select-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K();
		return j(), (r, a) => (i(), g(f(M).div, e(f(n).getControlProps(), { "as-child": t.asChild }), {
			default: o(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), vn = {
	key: 0,
	value: ""
}, yn = ["value", "disabled"], bn = /* @__PURE__ */ n({
	__name: "select-hidden-select",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K(), r = z();
		return j(), (t, a) => (i(), g(f(M).select, e({ "aria-describedby": f(r)?.ariaDescribedby }, f(n).getHiddenSelectProps()), {
			default: o(() => [f(n).value.length === 0 ? (i(), w("option", vn)) : u("", !0), (i(!0), w(p, null, s(f(n).collection.items, (e) => (i(), w("option", {
				key: e.value,
				value: f(n).collection.getItemValue(e),
				disabled: f(n).collection.getItemDisabled(e)
			}, m(f(n).collection.stringifyItem(e)) + " > ", 9, yn))), 128))]),
			_: 1
		}, 16, ["aria-describedby"]));
	}
}), xn = /* @__PURE__ */ n({
	__name: "select-indicator",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K();
		return j(), (r, a) => (i(), g(f(M).div, e(f(n).getIndicatorProps(), { "as-child": t.asChild }), {
			default: o(() => [l(r.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), [Sn, Cn] = O("SelectItemContext"), [wn, Tn] = O("SelectItemPropsContext"), En = /* @__PURE__ */ n({
	__name: "select-item-indicator",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K(), r = Tn();
		return j(), (a, s) => (i(), g(f(M).div, e(f(n).getItemIndicatorProps(f(r)), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Dn = /* @__PURE__ */ n({
	__name: "select-item-text",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K(), r = Tn();
		return j(), (a, s) => (i(), g(f(M).span, e(f(n).getItemTextProps(f(r)), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), On = /* @__PURE__ */ n({
	__name: "select-item",
	props: {
		item: {},
		persistFocus: { type: Boolean },
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, r = K();
		return wn(n), Sn(y(() => r.value.getItemState(n))), j(), (a, s) => (i(), g(f(M).div, e(f(r).getItemProps(n), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), kn = /* @__PURE__ */ n({
	__name: "select-positioner",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K(), r = N();
		return j(), (a, s) => f(r).unmounted ? u("", !0) : (i(), g(f(M).div, e({ key: 0 }, f(n).getPositionerProps(), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), q = Ce("select").parts("label", "positioner", "trigger", "indicator", "clearTrigger", "item", "itemText", "itemIndicator", "itemGroup", "itemGroupLabel", "list", "content", "root", "control", "valueText").build(), An = (e) => new ln(e);
An.empty = () => new ln({ items: [] });
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+select@1.49.2/node_modules/@zag-js/select/dist/select.dom.mjs
var jn = (e) => e.ids?.root ?? `select:${e.id}`, Mn = (e) => e.ids?.content ?? `select:${e.id}:content`, Nn = (e) => e.ids?.trigger ?? `select:${e.id}:trigger`, Pn = (e) => e.ids?.clearTrigger ?? `select:${e.id}:clear-trigger`, J = (e) => e.ids?.label ?? `select:${e.id}:label`, Fn = (e) => e.ids?.control ?? `select:${e.id}:control`, Y = (e, t) => e.ids?.item?.(t) ?? `select:${e.id}:option:${t}`, In = (e) => e.ids?.hiddenSelect ?? `select:${e.id}:select`, Ln = (e) => e.ids?.positioner ?? `select:${e.id}:positioner`, Rn = (e, t) => e.ids?.itemGroup?.(t) ?? `select:${e.id}:optgroup:${t}`, zn = (e, t) => e.ids?.itemGroupLabel?.(t) ?? `select:${e.id}:optgroup-label:${t}`, Bn = (e) => e.getById(In(e)), X = (e) => e.getById(Mn(e)), Z = (e) => e.getById(Nn(e)), Vn = (e) => e.getById(Pn(e)), Hn = (e) => e.getById(Ln(e)), Un = (e, t) => t == null ? null : e.getById(Y(e, t)), Wn = (e) => e.getById(jn(e)), Gn = (e) => e.getById(J(e)), Kn = { clearTriggerLabel: "Clear value" };
function qn(e, t) {
	let { context: n, prop: r, scope: i, state: a, computed: o, send: s } = e, c = n.get("rendered"), l = De(Kn, r("translations")), u = r("disabled") || n.get("fieldsetDisabled"), d = !!r("invalid"), f = !!r("required"), p = !!r("readOnly"), m = r("composite"), h = r("collection"), g = a.hasTag("open"), _ = a.matches("focused"), v = n.get("highlightedValue"), y = n.get("highlightedItem"), b = o("selectedItems"), x = n.get("currentPlacement"), S = x ? Ne(x) : void 0, C = o("isTypingAhead"), w = o("isInteractive"), T = v ? Y(i, v) : void 0;
	function E(e) {
		let t = h.getItemDisabled(e.item), r = h.getItemValue(e.item);
		return ge(r, () => `[zag-js] No value found for item ${JSON.stringify(e.item)}`), {
			value: r,
			disabled: !!(u || t),
			highlighted: v === r,
			selected: n.get("value").includes(r)
		};
	}
	let ee = Fe({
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
				...q.root.attrs,
				dir: r("dir"),
				id: jn(i),
				"data-invalid": D(d),
				"data-readonly": D(p)
			});
		},
		getLabelProps() {
			return t.label({
				dir: r("dir"),
				id: J(i),
				...q.label.attrs,
				"data-disabled": D(u),
				"data-invalid": D(d),
				"data-readonly": D(p),
				"data-required": D(f),
				htmlFor: In(i),
				onClick(e) {
					e.defaultPrevented || u || Z(i)?.focus({ preventScroll: !0 });
				}
			});
		},
		getControlProps() {
			return t.element({
				...q.control.attrs,
				dir: r("dir"),
				id: Fn(i),
				"data-state": g ? "open" : "closed",
				"data-focus": D(_),
				"data-disabled": D(u),
				"data-invalid": D(d)
			});
		},
		getValueTextProps() {
			return t.element({
				...q.valueText.attrs,
				dir: r("dir"),
				"data-disabled": D(u),
				"data-invalid": D(d),
				"data-focus": D(_)
			});
		},
		getTriggerProps() {
			return t.button({
				id: Nn(i),
				disabled: u,
				dir: r("dir"),
				type: "button",
				role: "combobox",
				"aria-controls": Mn(i),
				"aria-expanded": g,
				"aria-haspopup": "listbox",
				"data-state": g ? "open" : "closed",
				"aria-invalid": d,
				"aria-required": f,
				"aria-labelledby": c.label ? J(i) : void 0,
				...q.trigger.attrs,
				"data-disabled": D(u),
				"data-invalid": D(d),
				"data-readonly": D(p),
				"data-placement": x,
				"data-side": S,
				"data-placeholder-shown": D(!o("hasSelectedItems")),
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
				...q.indicator.attrs,
				dir: r("dir"),
				"aria-hidden": !0,
				"data-state": g ? "open" : "closed",
				"data-disabled": D(u),
				"data-invalid": D(d),
				"data-readonly": D(p)
			});
		},
		getItemProps(e) {
			let n = E(e);
			return t.element({
				id: Y(i, n.value),
				role: "option",
				...q.item.attrs,
				dir: r("dir"),
				"data-value": n.value,
				"aria-selected": n.selected,
				"data-state": n.selected ? "checked" : "unchecked",
				"data-highlighted": D(n.highlighted),
				"data-disabled": D(n.disabled),
				"aria-disabled": se(n.disabled),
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
				...q.itemText.attrs,
				"data-state": n.selected ? "checked" : "unchecked",
				"data-disabled": D(n.disabled),
				"data-highlighted": D(n.highlighted)
			});
		},
		getItemIndicatorProps(e) {
			let n = E(e);
			return t.element({
				"aria-hidden": !0,
				...q.itemIndicator.attrs,
				"data-state": n.selected ? "checked" : "unchecked",
				hidden: !n.selected
			});
		},
		getItemGroupLabelProps(e) {
			let { htmlFor: n } = e;
			return t.element({
				...q.itemGroupLabel.attrs,
				id: zn(i, n),
				dir: r("dir"),
				role: "presentation"
			});
		},
		getItemGroupProps(e) {
			let { id: n } = e;
			return t.element({
				...q.itemGroup.attrs,
				"data-disabled": D(u),
				id: Rn(i, n),
				"aria-labelledby": zn(i, n),
				role: "group",
				dir: r("dir")
			});
		},
		getClearTriggerProps() {
			return t.button({
				...q.clearTrigger.attrs,
				id: Pn(i),
				type: "button",
				"aria-label": l.clearTriggerLabel,
				"data-invalid": D(d),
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
				ct(Me(e)) || s({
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
				"aria-labelledby": c.label ? J(i) : void 0
			});
		},
		getPositionerProps() {
			return t.element({
				...q.positioner.attrs,
				dir: r("dir"),
				id: Ln(i),
				style: ee.floating
			});
		},
		getContentProps() {
			return t.element({
				hidden: !g,
				dir: r("dir"),
				id: Mn(i),
				role: m ? "listbox" : "dialog",
				...q.content.attrs,
				"data-state": g ? "open" : "closed",
				"data-placement": x,
				"data-side": S,
				"data-activedescendant": T,
				"aria-activedescendant": m ? T : void 0,
				"aria-multiselectable": r("multiple") && m ? !0 : void 0,
				"aria-labelledby": c.label ? J(i) : void 0,
				tabIndex: 0,
				onKeyDown(e) {
					if (!w || !ae(e.currentTarget, be(e))) return;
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
					te(r) || xt.isValidEvent(e) && (s({
						type: "CONTENT.TYPEAHEAD",
						key: e.key
					}), e.preventDefault());
				}
			});
		},
		getListProps() {
			return t.element({
				...q.list.attrs,
				tabIndex: 0,
				role: m ? void 0 : "listbox",
				"aria-labelledby": Nn(i),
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
			collection: e.collection ?? An.empty(),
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
					let r = n(), i = e("collection"), a = G({
						values: t,
						collection: i,
						selectedItemMap: r.get("selectedItemMap")
					}), o = e("value") ?? t, s = o === t ? a : G({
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
			selectedItemMap: t(() => ({ defaultValue: pn({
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
		selectedItems: ({ context: e, prop: t }) => dn({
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
				return ot(Bn(t), {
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
				let i = G({
					values: e.get("value"),
					collection: n,
					selectedItemMap: e.get("selectedItemMap")
				});
				e.set("selectedItemMap", i.nextSelectedItemMap);
			},
			syncSelectedItems({ context: e, prop: t }) {
				let n = G({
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
					t.dispatchEvent(lt(n));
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
	let r = t(), i = ne(ie), a = Ie(Oe), o = z(), s = y(() => {
		let t = x(e);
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
		let r = t, a = n, s = er(r, a), c = Te(y(() => ({
			present: s.value.open,
			lazyMount: r.lazyMount,
			unmountOnExit: r.unmountOnExit
		})), a);
		return hn(s), we(c), ye(y(() => ({
			lazyMount: r.lazyMount,
			unmountOnExit: r.unmountOnExit
		}))), j(), (n, r) => (i(), g(f(M).div, e(f(s).getRootProps(), { "as-child": t.asChild }), {
			default: o(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), nr = /* @__PURE__ */ n({
	__name: "select-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = K(), r = z();
		return j(), (a, s) => (i(), g(f(M).button, e({ "aria-describedby": f(r)?.ariaDescribedby }, f(n).getTriggerProps(), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default")]),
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
		let n = t, r = K(), s = a();
		return j(), (a, c) => (i(), g(f(M).span, e(f(r).getValueTextProps(), { "as-child": t.asChild }), {
			default: o(() => [l(a.$slots, "default", {}, () => [d(m(s.default?.() || f(r).valueAsString || n.placeholder), 1)])]),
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
		let a = t, c = n, l = r(Xe, void 0), u = y(() => mn({
			items: [...a.options],
			itemToString: (e) => e.label,
			itemToValue: (e) => e.value,
			isItemDisabled: (e) => e.disabled === !0
		})), _ = y(() => a.modelValue !== void 0 && a.modelValue !== "" ? [a.modelValue] : []);
		function v(e) {
			let t = e[0];
			t !== void 0 && c("update:modelValue", t);
		}
		let b = y(() => Je({ ids: a.id === void 0 ? void 0 : { trigger: a.id } })), x = y(() => Je({
			"aria-describedby": a.describedBy,
			"aria-label": a.ariaLabel
		}));
		return (n, r) => (i(), g(f(tr), e(b.value, {
			collection: u.value,
			"model-value": _.value,
			disabled: t.disabled,
			positioning: {
				sameWidth: !0,
				gutter: 6
			},
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:modelValue": v
		}), {
			default: o(() => [
				T(f(_n), null, {
					default: o(() => [T(f(nr), e(x.value, { class: ["iw-select-trigger", t.size === "sm" && "iw-select-trigger--sm"] }), {
						default: o(() => [T(f(rr), {
							class: "iw-select-value",
							placeholder: t.placeholder
						}, null, 8, ["placeholder"]), T(f(xn), { class: "iw-select-indicator" }, {
							default: o(() => [T(S, {
								icon: f(Tt),
								size: 15
							}, null, 8, ["icon"])]),
							_: 1
						})]),
						_: 1
					}, 16, ["class"])]),
					_: 1
				}),
				(i(), g(h, {
					to: f(l),
					disabled: !f(l)
				}, [T(f(kn), { class: "iw-select-positioner" }, {
					default: o(() => [T(f(gn), { class: "iw-select-content" }, {
						default: o(() => [(i(!0), w(p, null, s(u.value.items, (e) => (i(), g(f(On), {
							key: e.value,
							item: e,
							class: "iw-select-item"
						}, {
							default: o(() => [T(f(Dn), { class: "iw-select-item-text" }, {
								default: o(() => [d(m(e.label), 1)]),
								_: 2
							}, 1024), T(f(En), { class: "iw-select-item-indicator" }, {
								default: o(() => [T(S, {
									icon: f(wt),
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
				T(f(bn))
			]),
			_: 1
		}, 16, [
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
			class: v(e.status === "ready" ? "min-w-0" : "iw-state-surface"),
			style: C({ minHeight: e.minHeight })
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
		])])) : e.status === "empty" ? (i(), w(p, { key: 1 }, [_("div", or, [e.emptyTitle ? (i(), w("p", sr, m(e.emptyTitle), 1)) : u("", !0), e.emptyMessage ? (i(), w("p", cr, m(e.emptyMessage), 1)) : u("", !0)]), t.$slots.action ? (i(), w("div", lr, [l(t.$slots, "action")])) : u("", !0)], 64)) : e.status === "error" ? (i(), w("div", ur, [_("p", dr, m(e.errorMessage), 1), t.$slots.action ? (i(), w("div", fr, [l(t.$slots, "action")])) : u("", !0)])) : l(t.$slots, "default", {}, void 0, void 0, 3)], 6));
	}
});
//#endregion
export { et as _, Qt as a, At as c, Dt as d, Tt as f, tt as g, nt as h, nn as i, kt as l, Ct as m, ir as n, Zt as o, wt as p, z as r, jt as s, pr as t, Ot as u, $e as v, ot as y };
