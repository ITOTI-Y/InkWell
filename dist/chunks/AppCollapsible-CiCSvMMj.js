import { A as e, B as t, C as n, F as r, G as i, O as a, R as o, U as s, _ as c, at as l, g as u, h as d, m as f, st as p, t as m, tt as h, ut as g, v as _, x as v } from "./AppIcon-Vn82Dy5J.js";
import { i as y, r as b, t as x, w as S } from "./use-environment-context-CgnDpNEm.js";
import { $ as C, B as w, S as T, V as E, at as D, b as O, c as k, d as ee, et as A, g as j, gt as M, l as N, m as P, u as F, y as I } from "./get-styles-CUARyw1E.js";
import { c as L, p as R, t as z } from "./_prop_utils-BCRpl_dh.js";
import { f as B } from "./StateSurface-DsMHm2jR.js";
import { _ as V } from "./number-CXG91GRh.js";
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/collapsible/use-collapsible-context.js
var [H, U] = y("CollapsibleContext"), W = /* @__PURE__ */ n({
	__name: "collapsible-content",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = U();
		return j(), (a, s) => p(n).unmounted ? c("", !0) : (r(), u(p(P).div, e({ key: 0 }, p(n).getContentProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), G = ee("collapsible").parts("root", "trigger", "content", "indicator").build(), te = (e) => e.ids?.root ?? `collapsible:${e.id}`, K = (e) => e.ids?.content ?? `collapsible:${e.id}:content`, q = (e) => e.ids?.trigger ?? `collapsible:${e.id}:trigger`, J = (e) => e.getById(K(e));
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collapsible@1.49.2/node_modules/@zag-js/collapsible/dist/collapsible.connect.mjs
function Y(e, t) {
	let { state: n, send: r, context: i, scope: a, prop: o } = e, s = n.matches("open") || n.matches("closing"), c = n.matches("open"), l = n.matches("closed"), { width: u, height: d } = i.get("size"), f = !!o("disabled"), p = o("collapsedHeight"), m = o("collapsedWidth"), h = p != null, g = m != null, _ = h || g, v = !i.get("initial") && c;
	return {
		disabled: f,
		visible: s,
		open: c,
		measureSize() {
			r({ type: "size.measure" });
		},
		setOpen(e) {
			r({
				type: e ? "open" : "close",
				replaces: "open"
			});
		},
		getRootProps() {
			return t.element({
				...G.root.attrs,
				"data-state": c ? "open" : "closed",
				dir: o("dir"),
				id: te(a)
			});
		},
		getContentProps() {
			return t.element({
				...G.content.attrs,
				id: K(a),
				"data-collapsible": "",
				"data-state": v ? void 0 : c ? "open" : "closed",
				"data-disabled": S(f),
				"data-has-collapsed-size": S(_),
				hidden: !s && !_,
				dir: o("dir"),
				style: {
					"--height": V(d),
					"--width": V(u),
					"--collapsed-height": V(p),
					"--collapsed-width": V(m),
					...l && h && {
						overflow: "hidden",
						minHeight: V(p),
						maxHeight: V(p)
					},
					...l && g && {
						overflow: "hidden",
						minWidth: V(m),
						maxWidth: V(m)
					}
				}
			});
		},
		getTriggerProps() {
			return t.button({
				...G.trigger.attrs,
				id: q(a),
				dir: o("dir"),
				type: "button",
				"data-state": c ? "open" : "closed",
				"data-disabled": S(f),
				disabled: f,
				"aria-controls": K(a),
				"aria-expanded": s || !1,
				onClick(e) {
					e.defaultPrevented || f || r({ type: c ? "close" : "open" });
				}
			});
		},
		getIndicatorProps() {
			return t.element({
				...G.indicator.attrs,
				dir: o("dir"),
				"data-state": c ? "open" : "closed",
				"data-disabled": S(f)
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+collapsible@1.49.2/node_modules/@zag-js/collapsible/dist/collapsible.machine.mjs
var X = T({
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "closed";
	},
	context({ bindable: e }) {
		return {
			size: e(() => ({
				defaultValue: {
					height: 0,
					width: 0
				},
				sync: !0
			})),
			initial: e(() => ({ defaultValue: !1 }))
		};
	},
	refs() {
		return {
			cleanup: void 0,
			stylesRef: void 0
		};
	},
	watch({ track: e, prop: t, action: n }) {
		e([() => t("open")], () => {
			n([
				"setInitial",
				"computeSize",
				"toggleVisibility"
			]);
		});
	},
	exit: ["cleanupNode"],
	states: {
		closed: {
			effects: ["trackTabbableElements"],
			on: {
				"controlled.open": { target: "open" },
				open: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitial",
						"computeSize",
						"invokeOnOpen"
					]
				}]
			}
		},
		closing: {
			effects: ["trackExitAnimation"],
			on: {
				"controlled.close": { target: "closed" },
				"controlled.open": { target: "open" },
				open: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setInitial", "invokeOnOpen"]
				}],
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnExitComplete"]
				}, {
					target: "closed",
					actions: [
						"setInitial",
						"computeSize",
						"invokeOnExitComplete"
					]
				}],
				"animation.end": {
					target: "closed",
					actions: ["invokeOnExitComplete", "clearInitial"]
				}
			}
		},
		open: {
			effects: ["trackEnterAnimation"],
			on: {
				"controlled.close": { target: "closing" },
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closing",
					actions: [
						"setInitial",
						"computeSize",
						"invokeOnClose"
					]
				}],
				"size.measure": { actions: ["measureSize"] },
				"animation.end": { actions: ["clearInitial"] }
			}
		}
	},
	implementations: {
		guards: { isOpenControlled: ({ prop: e }) => e("open") != null },
		effects: {
			trackEnterAnimation: ({ send: e, scope: t }) => {
				let n, r = A(() => {
					let r = J(t);
					if (!r) return;
					let i = M(r).animationName;
					if (!i || i === "none") {
						e({ type: "animation.end" });
						return;
					}
					let a = (t) => {
						D(t) === r && e({ type: "animation.end" });
					};
					r.addEventListener("animationend", a), n = () => {
						r.removeEventListener("animationend", a);
					};
				});
				return () => {
					r(), n?.();
				};
			},
			trackExitAnimation: ({ send: e, scope: t }) => {
				let n, r = A(() => {
					let r = J(t);
					if (!r) return;
					let i = M(r).animationName;
					if (!i || i === "none") {
						e({ type: "animation.end" });
						return;
					}
					let a = (t) => {
						D(t) === r && e({ type: "animation.end" });
					};
					r.addEventListener("animationend", a);
					let o = E(r, { animationFillMode: "forwards" });
					n = () => {
						r.removeEventListener("animationend", a), C(() => o());
					};
				});
				return () => {
					r(), n?.();
				};
			},
			trackTabbableElements: ({ scope: e, prop: t }) => {
				if (!t("collapsedHeight") && !t("collapsedWidth")) return;
				let n = J(e);
				if (!n) return;
				let r = () => {
					let e = R(n).map((e) => w(e, "inert", ""));
					return () => {
						e.forEach((e) => e());
					};
				}, i = r(), a = L(n, { callback() {
					i(), i = r();
				} });
				return () => {
					i(), a();
				};
			}
		},
		actions: {
			setInitial: ({ context: e, flush: t }) => {
				t(() => {
					e.set("initial", !0);
				});
			},
			clearInitial: ({ context: e }) => {
				e.set("initial", !1);
			},
			cleanupNode: ({ refs: e }) => {
				e.get("cleanup")?.(), e.set("stylesRef", null);
			},
			measureSize: ({ context: e, scope: t }) => {
				let n = J(t);
				if (!n) return;
				let { height: r, width: i } = n.getBoundingClientRect();
				e.set("size", {
					height: r,
					width: i
				});
			},
			computeSize: ({ refs: e, scope: t, context: n }) => {
				e.get("cleanup")?.();
				let r = A(() => {
					let e = J(t);
					if (!e) return;
					let r = e.hidden;
					e.style.animationName = "none", e.style.animationDuration = "0s", e.hidden = !1;
					let i = e.getBoundingClientRect();
					n.set("size", {
						height: i.height,
						width: i.width
					}), n.get("initial") && (e.style.animationName = "", e.style.animationDuration = ""), e.hidden = r;
				});
				e.set("cleanup", r);
			},
			invokeOnOpen: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !0 });
			},
			invokeOnClose: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !1 });
			},
			invokeOnExitComplete: ({ prop: e }) => {
				e("onExitComplete")?.();
			},
			toggleVisibility: ({ prop: e, send: t }) => {
				t({ type: e("open") ? "controlled.open" : "controlled.close" });
			}
		}
	}
}), Z = (e = {}, n) => {
	let r = t(), i = b(x), a = F(N), o = f(() => {
		let t = l(e);
		return {
			id: r,
			dir: a.value.dir,
			getRootNode: i?.value.getRootNode,
			...k(t),
			onExitComplete: () => {
				n?.("exitComplete"), t.onExitComplete?.();
			},
			onOpenChange: (e) => {
				n?.("openChange", e), n?.("update:open", e.open), t.onOpenChange?.(e);
			}
		};
	}), c = I(X, o), u = f(() => Y(c, O)), d = h(!1);
	return s(() => u.value.visible, () => {
		u.value.visible && (d.value = !0);
	}), f(() => {
		let t = l(e);
		return {
			...u.value,
			unmounted: !u.value.visible && !d.value && t.lazyMount || t.unmountOnExit && !u.value.visible && d.value
		};
	});
}, Q = /* @__PURE__ */ n({
	__name: "collapsible-root",
	props: /*@__PURE__*/ a({
		collapsedHeight: {},
		collapsedWidth: {},
		defaultOpen: { type: Boolean },
		disabled: { type: Boolean },
		id: {},
		ids: {},
		lazyMount: { type: Boolean },
		open: { type: Boolean },
		unmountOnExit: { type: Boolean },
		asChild: { type: Boolean }
	}, {
		defaultOpen: void 0,
		disabled: void 0,
		lazyMount: void 0,
		open: void 0,
		unmountOnExit: void 0
	}),
	emits: [
		"exitComplete",
		"openChange",
		"update:open"
	],
	setup(t, { emit: n }) {
		let a = Z(t, n);
		return H(a), j(), (n, s) => (r(), u(p(P).div, e(p(a).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ne = /* @__PURE__ */ n({
	__name: "collapsible-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = U();
		return j(), (a, s) => (r(), u(p(P).button, e(p(n).getTriggerProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), re = /* @__PURE__ */ n({
	__name: "collapsible-indicator",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = U();
		return j(), (a, s) => (r(), u(p(P).div, e(p(n).getIndicatorProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ie = { class: "iw-field-meta" }, ae = { class: "iw-row" }, oe = { class: "iw-card-title" }, $ = {
	key: 0,
	class: "iw-badge iw-badge--accent iw-badge--pill"
}, se = {
	key: 0,
	class: "iw-card-sub"
}, ce = { class: "iw-row" }, le = { class: "iw-collapsible-inner" }, ue = { class: "iw-collapsible-content" }, de = /* @__PURE__ */ n({
	__name: "AppCollapsible",
	props: {
		open: {
			type: Boolean,
			default: void 0
		},
		defaultOpen: {
			type: Boolean,
			default: !1
		},
		title: {},
		subtitle: { default: void 0 },
		badge: { default: void 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open"],
	setup(t, { emit: n }) {
		let a = t, s = n, l = f(() => z({ open: a.open }));
		function h(e) {
			s("update:open", e);
		}
		return (n, a) => (r(), u(p(Q), e(l.value, {
			"default-open": t.defaultOpen,
			disabled: t.disabled,
			class: "iw-collapsible",
			"onUpdate:open": h
		}), {
			default: i(() => [v(p(ne), { class: "iw-collapsible-trigger" }, {
				default: i(() => [d("div", ie, [d("div", ae, [d("span", oe, g(t.title), 1), t.badge ? (r(), _("span", $, g(t.badge), 1)) : c("", !0)]), t.subtitle ? (r(), _("span", se, g(t.subtitle), 1)) : c("", !0)]), d("div", ce, [o(n.$slots, "header-extra"), v(p(re), { class: "iw-collapsible-chevron" }, {
					default: i(() => [v(m, {
						icon: p(B),
						size: 18
					}, null, 8, ["icon"])]),
					_: 1
				})])]),
				_: 3
			}), v(p(W), { class: "iw-collapsible-panel" }, {
				default: i(() => [d("div", le, [d("div", ue, [o(n.$slots, "default")])])]),
				_: 3
			})]),
			_: 3
		}, 16, ["default-open", "disabled"]));
	}
});
//#endregion
export { de as t };
