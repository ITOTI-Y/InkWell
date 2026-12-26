import { A as e, B as t, C as n, D as r, F as i, G as a, O as o, R as s, _ as c, at as l, b as u, f as d, g as f, m as p, n as m, st as h, ut as g, x as _ } from "./AppIcon-Vn82Dy5J.js";
import { T as v, i as y, r as b, t as x, w as S } from "./use-environment-context-CgnDpNEm.js";
import { E as C, J as w, N as ee, S as te, X as ne, _ as re, a as ie, b as ae, c as oe, d as se, f as T, g as E, h as D, l as O, m as k, n as A, p as j, r as M, s as N, st as P, t as F, tt as I, u as L, ut as R, w as z, x as B, y as V } from "./get-styles-CUARyw1E.js";
import { r as H } from "./portal_keys-BL5sF4dO.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/trash-2.js
var U = m("trash-2", [
	["path", {
		d: "M10 11v6",
		key: "nco0om"
	}],
	["path", {
		d: "M14 11v6",
		key: "outv1u"
	}],
	["path", {
		d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
		key: "miytrc"
	}],
	["path", {
		d: "M3 6h18",
		key: "d0wm0j"
	}],
	["path", {
		d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
		key: "e791ji"
	}]
]);
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+utils@1.49.2/node_modules/@zag-js/utils/dist/store.mjs
function W(e, t = Object.is) {
	let n = { ...e }, r = /* @__PURE__ */ new Set(), i = (e) => (r.add(e), () => r.delete(e)), a = () => {
		r.forEach((e) => e());
	};
	return {
		subscribe: i,
		get: (e) => n[e],
		set: (e, r) => {
			t(n[e], r) || (n[e] = r, a());
		},
		update: (e) => {
			let r = !1;
			for (let i in e) {
				let a = e[i];
				a !== void 0 && !t(n[i], a) && (n[i] = a, r = !0);
			}
			r && a();
		},
		snapshot: () => ({ ...n })
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/tooltip/use-tooltip-context.js
var [ce, G] = y("TooltipContext"), le = /* @__PURE__ */ n({
	__name: "tooltip-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = G(), r = j(), o = p(() => z(n.value.getContentProps(), r.value.presenceProps));
		return E(), (n, l) => h(r).unmounted ? c("", !0) : (i(), f(h(k).div, e({ key: 0 }, o.value, { "as-child": t.asChild }), {
			default: a(() => [s(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ue = /* @__PURE__ */ n({
	__name: "tooltip-positioner",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = G(), r = j();
		return E(), (o, l) => h(r).unmounted ? c("", !0) : (i(), f(h(k).div, e({ key: 0 }, h(n).getPositionerProps(), { "as-child": t.asChild }), {
			default: a(() => [s(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), K = se("tooltip").parts("trigger", "arrow", "arrowTip", "positioner", "content").build(), q = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `tooltip:${e.id}:trigger:${t}` : `tooltip:${e.id}:trigger` : ee(n) ? n(t) : n;
}, de = (e) => e.ids?.content ?? `tooltip:${e.id}:content`, fe = (e) => e.ids?.arrow ?? `tooltip:${e.id}:arrow`, J = (e) => e.ids?.positioner ?? `tooltip:${e.id}:popper`, pe = (e) => e.getById(q(e)), Y = (e) => e.getById(J(e)), me = (e) => w(e.getRootNode(), `[data-scope="tooltip"][data-part="trigger"]${v(e.id)}`), X = (e, t) => t == null ? pe(e) ?? me(e)[0] : e.getById(q(e, t)), Z = W({
	id: null,
	prevId: null,
	instant: !1
});
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+tooltip@1.49.2/node_modules/@zag-js/tooltip/dist/tooltip.connect.mjs
function he(e, t) {
	let { state: n, context: r, send: i, scope: a, prop: o, event: s } = e, c = o("id"), l = n.matches("open", "closing"), u = r.get("triggerValue"), d = r.get("currentPlacement"), f = d ? M(d) : void 0, p = de(a), m = o("disabled"), h = F({
		...o("positioning"),
		placement: d
	});
	return {
		open: l,
		setOpen(e) {
			i({
				type: e ? "open" : "close",
				replaces: "open"
			});
		},
		triggerValue: u,
		setTriggerValue(e) {
			i({
				type: "triggerValue.set",
				value: e ?? void 0
			});
		},
		reposition(e = {}) {
			i({
				type: "positioning.set",
				options: e
			});
		},
		getTriggerProps(e = {}) {
			let { value: n } = e, r = n != null && u === n, s = q(a, n);
			return t.button({
				...K.trigger.attrs,
				id: s,
				"data-ownedby": a.id,
				"data-value": n,
				"data-current": S(r),
				dir: o("dir"),
				"data-expanded": S(l),
				"data-state": l ? "open" : "closed",
				"aria-describedby": l ? p : void 0,
				onClick(e) {
					e.defaultPrevented || m || o("closeOnClick") && i({
						type: l && n != null && !r ? "triggerValue.set" : "close",
						src: "trigger.click",
						value: n,
						triggerId: s
					});
				},
				onFocus(e) {
					e.defaultPrevented || m || ie() && i({
						type: l && n != null && !r ? "triggerValue.set" : "open",
						src: "trigger.focus",
						value: n,
						triggerId: s
					});
				},
				onBlur(e) {
					e.defaultPrevented || m || c === Z.get("id") && ((e.relatedTarget ?? a.getDoc().activeElement)?.closest(v(a.id)) ?? i({
						type: "close",
						src: "trigger.blur",
						value: n,
						triggerId: s
					}));
				},
				onPointerDown(e) {
					e.defaultPrevented || m || R(e) && o("closeOnPointerDown") && c === Z.get("id") && i({
						type: "close",
						src: "trigger.pointerdown",
						value: n,
						triggerId: s
					});
				},
				onPointerMove(e) {
					e.defaultPrevented || m || e.pointerType !== "touch" && i({
						type: l && n != null && !r ? "triggerValue.set" : "pointer.move",
						value: n,
						triggerId: s
					});
				},
				onPointerOver(e) {
					e.defaultPrevented || m || e.pointerType !== "touch" && i({
						type: "pointer.move",
						value: n,
						triggerId: s
					});
				},
				onPointerLeave() {
					i({ type: "pointer.leave" });
				},
				onPointerCancel() {
					i({ type: "pointer.leave" });
				}
			});
		},
		getArrowProps() {
			return t.element({
				id: fe(a),
				...K.arrow.attrs,
				dir: o("dir"),
				style: h.arrow
			});
		},
		getArrowTipProps() {
			return t.element({
				...K.arrowTip.attrs,
				dir: o("dir"),
				style: h.arrowTip
			});
		},
		getPositionerProps() {
			return t.element({
				id: J(a),
				...K.positioner.attrs,
				dir: o("dir"),
				style: h.floating
			});
		},
		getContentProps() {
			let e = Z.get("id") === c, n = Z.get("prevId") === c, r = Z.get("instant") && (l && e || n);
			return t.element({
				...K.content.attrs,
				dir: o("dir"),
				hidden: !l,
				"data-state": l ? "open" : "closed",
				"data-instant": S(r),
				role: "tooltip",
				id: p,
				"aria-label": o("aria-label"),
				"data-placement": d,
				"data-side": f,
				onPointerEnter() {
					i({ type: "content.pointer.move" });
				},
				onPointerLeave() {
					i({ type: "content.pointer.leave" });
				},
				style: { pointerEvents: o("interactive") ? "auto" : "none" }
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+tooltip@1.49.2/node_modules/@zag-js/tooltip/dist/tooltip.machine.mjs
var { and: ge, not: Q } = B(), $ = te({
	initialState: ({ prop: e }) => e("open") || e("defaultOpen") ? "open" : "closed",
	props({ props: e }) {
		C(e, ["id"]);
		let t = e.closeOnClick ?? !0, n = e.closeOnPointerDown ?? t;
		return {
			openDelay: 400,
			closeDelay: 150,
			closeOnEscape: !0,
			interactive: !1,
			closeOnScroll: !0,
			disabled: !1,
			...e,
			closeOnPointerDown: n,
			closeOnClick: t,
			positioning: {
				placement: "bottom",
				...e.positioning
			}
		};
	},
	effects: ["trackFocusVisible", "trackStore"],
	exit: ["clearGlobalId"],
	context: ({ bindable: e, prop: t, scope: n }) => ({
		currentPlacement: e(() => ({ defaultValue: void 0 })),
		hasPointerMoveOpened: e(() => ({ defaultValue: null })),
		triggerValue: e(() => ({
			defaultValue: t("defaultTriggerValue") ?? null,
			value: t("triggerValue"),
			onChange(e) {
				let r = t("onTriggerValueChange");
				r && r({
					value: e,
					triggerElement: X(n, e)
				});
			}
		}))
	}),
	watch({ track: e, action: t, prop: n }) {
		e([() => n("disabled")], () => {
			t(["closeIfDisabled"]);
		}), e([() => n("open")], () => {
			t(["toggleVisibility"]);
		}), e([() => n("triggerValue")], () => {
			t(["repositionImmediate"]);
		});
	},
	on: { "triggerValue.set": { actions: ["setTriggerValue", "repositionImmediate"] } },
	states: {
		closed: {
			entry: ["clearGlobalId"],
			on: {
				"controlled.open": { target: "open" },
				open: [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}],
				"pointer.leave": { actions: ["clearPointerMoveOpened"] },
				"pointer.move": [{
					guard: ge("noVisibleTooltip", Q("hasPointerMoveOpened")),
					target: "opening",
					actions: ["setTriggerValue"]
				}, {
					guard: Q("hasPointerMoveOpened"),
					target: "open",
					actions: [
						"setPointerMoveOpened",
						"invokeOnOpen",
						"setTriggerValue"
					]
				}]
			}
		},
		opening: {
			effects: [
				"trackScroll",
				"trackPointerlockChange",
				"waitForOpenDelay"
			],
			on: {
				"after.openDelay": [{
					guard: "isOpenControlled",
					actions: ["setPointerMoveOpened", "invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setPointerMoveOpened", "invokeOnOpen"]
				}],
				"controlled.open": { target: "open" },
				"controlled.close": { target: "closed" },
				open: [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}],
				"pointer.leave": [
					{
						guard: "isDisabled",
						actions: ["clearPointerMoveOpened"]
					},
					{
						guard: "isOpenControlled",
						actions: [
							"clearPointerMoveOpened",
							"invokeOnClose",
							"toggleVisibility"
						]
					},
					{
						target: "closed",
						actions: ["clearPointerMoveOpened", "invokeOnClose"]
					}
				],
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "toggleVisibility"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}]
			}
		},
		open: {
			effects: [
				"trackEscapeKey",
				"trackScroll",
				"trackPointerlockChange",
				"trackPositioning"
			],
			entry: ["setGlobalId"],
			on: {
				"controlled.close": { target: "closed" },
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"pointer.leave": [
					{
						guard: "isDisabled",
						actions: ["clearPointerMoveOpened"]
					},
					{
						guard: "isVisible",
						target: "closing",
						actions: ["clearPointerMoveOpened"]
					},
					{
						guard: "isOpenControlled",
						actions: ["clearPointerMoveOpened", "invokeOnClose"]
					},
					{
						target: "closed",
						actions: ["clearPointerMoveOpened", "invokeOnClose"]
					}
				],
				"content.pointer.leave": {
					guard: "isInteractive",
					target: "closing"
				},
				"positioning.set": { actions: ["reposition"] },
				"triggerValue.set": {
					target: "closing",
					actions: ["setTriggerValue", "immediateReopen"]
				}
			}
		},
		closing: {
			effects: ["trackPositioning", "waitForCloseDelay"],
			on: {
				"after.closeDelay": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"controlled.close": { target: "closed" },
				"controlled.open": { target: "open" },
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"pointer.move": [{
					guard: "isOpenControlled",
					actions: [
						"setPointerMoveOpened",
						"setTriggerValue",
						"invokeOnOpen",
						"toggleVisibility"
					]
				}, {
					target: "open",
					actions: [
						"setPointerMoveOpened",
						"setTriggerValue",
						"invokeOnOpen"
					]
				}],
				"triggerValue.set": {
					target: "open",
					actions: ["setTriggerValue", "repositionImmediate"]
				},
				reopen: { target: "open" },
				"content.pointer.move": {
					guard: "isInteractive",
					target: "open"
				},
				"positioning.set": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: {
			noVisibleTooltip: () => Z.get("id") === null,
			isVisible: ({ prop: e }) => e("id") === Z.get("id"),
			isInteractive: ({ prop: e }) => !!e("interactive"),
			hasPointerMoveOpened: ({ context: e }) => !!e.get("hasPointerMoveOpened"),
			isOpenControlled: ({ prop: e }) => e("open") !== void 0,
			isDisabled: ({ prop: e }) => !!e("disabled")
		},
		actions: {
			setGlobalId: ({ prop: e }) => {
				let t = Z.get("id"), n = t !== null && t !== e("id");
				Z.update({
					id: e("id"),
					prevId: n ? t : null,
					instant: n
				});
			},
			clearGlobalId: ({ prop: e }) => {
				e("id") === Z.get("id") && Z.update({
					id: null,
					prevId: null,
					instant: !1
				});
			},
			invokeOnOpen: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !0 });
			},
			invokeOnClose: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !1 });
			},
			closeIfDisabled: ({ prop: e, send: t }) => {
				e("disabled") && t({
					type: "close",
					src: "disabled.change"
				});
			},
			reposition: ({ context: e, event: t, prop: n, scope: r }) => {
				t.type === "positioning.set" && A(() => X(r, e.get("triggerValue")), () => Y(r), {
					...n("positioning"),
					...t.options,
					listeners: !1,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			repositionImmediate: ({ context: e, event: t, prop: n, scope: r }) => {
				let i = t.value ?? e.get("triggerValue");
				return A(() => X(r, i), () => Y(r), {
					...n("positioning"),
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			toggleVisibility: ({ prop: e, event: t, send: n }) => {
				queueMicrotask(() => {
					n({
						type: e("open") ? "controlled.open" : "controlled.close",
						previousEvent: t
					});
				});
			},
			setPointerMoveOpened: ({ context: e, event: t }) => {
				let n = t.triggerId ?? t.previousEvent?.triggerId;
				e.set("hasPointerMoveOpened", n ?? null);
			},
			clearPointerMoveOpened: ({ context: e }) => {
				e.set("hasPointerMoveOpened", null);
			},
			setTriggerValue: ({ context: e, event: t }) => {
				t.value !== void 0 && e.set("triggerValue", t.value);
			},
			immediateReopen: ({ send: e }) => {
				queueMicrotask(() => {
					e({ type: "reopen" });
				});
			}
		},
		effects: {
			trackFocusVisible: ({ scope: e }) => N({ root: e.getRootNode?.() }),
			trackPositioning: ({ context: e, prop: t, scope: n }) => (e.get("currentPlacement") || e.set("currentPlacement", t("positioning").placement), A(() => X(n, e.get("triggerValue")), () => Y(n), {
				...t("positioning"),
				defer: !0,
				onComplete(t) {
					e.set("currentPlacement", t.placement);
				}
			})),
			trackPointerlockChange: ({ send: e, scope: t }) => {
				let n = t.getDoc();
				return I(n, "pointerlockchange", () => e({
					type: "close",
					src: "pointerlock:change"
				}), !1);
			},
			trackScroll: ({ send: e, prop: t, scope: n, context: r }) => {
				if (!t("closeOnScroll")) return;
				let i = X(n, r.get("triggerValue"));
				if (!i) return;
				let a = ne(i).map((t) => I(t, "scroll", () => {
					e({
						type: "close",
						src: "scroll"
					});
				}, {
					passive: !0,
					capture: !0
				}));
				return () => {
					a.forEach((e) => e?.());
				};
			},
			trackStore: ({ prop: e, send: t }) => {
				let n, r = !1;
				return queueMicrotask(() => {
					r || (n = Z.subscribe(() => {
						Z.get("id") !== e("id") && t({
							type: "close",
							src: "id.change"
						});
					}));
				}), () => {
					r = !0, n?.();
				};
			},
			trackEscapeKey: ({ send: e, prop: t }) => t("closeOnEscape") ? I(document, "keydown", (t) => {
				P(t) || t.key === "Escape" && (t.stopPropagation(), e({
					type: "close",
					src: "keydown.escape"
				}));
			}, !0) : void 0,
			waitForOpenDelay: ({ send: e, prop: t, event: n }) => {
				let r = setTimeout(() => {
					e({
						type: "after.openDelay",
						previousEvent: n
					});
				}, t("openDelay"));
				return () => clearTimeout(r);
			},
			waitForCloseDelay: ({ send: e, prop: t, event: n }) => {
				let r = setTimeout(() => {
					e({
						type: "after.closeDelay",
						previousEvent: n
					});
				}, t("closeDelay"));
				return () => clearTimeout(r);
			}
		}
	}
}), _e = (e = {}, n) => {
	let r = t(), i = b(x), a = L(O), o = p(() => {
		let t = l(e);
		return {
			id: r,
			dir: a.value.dir,
			getRootNode: i?.value.getRootNode,
			...oe(t),
			onOpenChange: (e) => {
				n?.("openChange", e), n?.("update:open", e.open), t.onOpenChange?.(e);
			},
			onTriggerValueChange: (e) => {
				n?.("triggerValueChange", e), n?.("update:triggerValue", e.value), t.onTriggerValueChange?.(e);
			}
		};
	}), s = V($, o);
	return p(() => he(s, ae));
}, ve = /* @__PURE__ */ n({
	__name: "tooltip-root",
	props: /*@__PURE__*/ o({
		"aria-label": {},
		closeDelay: {},
		closeOnClick: { type: Boolean },
		closeOnEscape: { type: Boolean },
		closeOnPointerDown: { type: Boolean },
		closeOnScroll: { type: Boolean },
		defaultOpen: { type: Boolean },
		disabled: { type: Boolean },
		id: {},
		ids: {},
		interactive: { type: Boolean },
		open: { type: Boolean },
		openDelay: {},
		positioning: {},
		triggerValue: {},
		defaultTriggerValue: {},
		lazyMount: { type: Boolean },
		unmountOnExit: { type: Boolean }
	}, {
		closeOnClick: void 0,
		closeOnEscape: void 0,
		closeOnPointerDown: void 0,
		closeOnScroll: void 0,
		defaultOpen: void 0,
		disabled: void 0,
		interactive: void 0,
		open: void 0
	}),
	emits: [
		"enterComplete",
		"exitComplete",
		"openChange",
		"triggerValueChange",
		"update:open",
		"update:triggerValue"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = _e(n, r), a = D(p(() => ({
			present: i.value.open,
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		})), r);
		return ce(i), T(a), re(p(() => ({
			lazyMount: n.lazyMount,
			unmountOnExit: n.unmountOnExit
		}))), E(), (e, t) => s(e.$slots, "default");
	}
}), ye = /* @__PURE__ */ n({
	__name: "tooltip-trigger",
	props: {
		value: {},
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, r = G();
		return E(), (o, c) => (i(), f(h(k).button, e(h(r).getTriggerProps(n), { "as-child": t.asChild }), {
			default: a(() => [s(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), be = /* @__PURE__ */ n({
	__name: "AppTooltip",
	props: {
		content: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		side: { default: "top" },
		delayDuration: { default: 300 }
	},
	setup(e) {
		let t = r(H, void 0);
		return (n, r) => (i(), f(h(ve), {
			"open-delay": e.delayDuration,
			"close-delay": 100,
			disabled: e.disabled,
			positioning: {
				placement: e.side,
				gutter: 6
			},
			"lazy-mount": "",
			"unmount-on-exit": ""
		}, {
			default: a(() => [_(h(ye), { "as-child": "" }, {
				default: a(() => [s(n.$slots, "default")]),
				_: 3
			}), (i(), f(d, {
				to: h(t),
				disabled: !h(t)
			}, [_(h(ue), { class: "iw-tooltip-positioner" }, {
				default: a(() => [_(h(le), { class: "iw-tooltip-content" }, {
					default: a(() => [u(g(e.content), 1)]),
					_: 1
				})]),
				_: 1
			})], 8, ["to", "disabled"]))]),
			_: 3
		}, 8, [
			"open-delay",
			"disabled",
			"positioning"
		]));
	}
});
//#endregion
export { U as n, be as t };
