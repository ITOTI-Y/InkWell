import { A as e, B as t, C as n, F as r, K as i, L as a, M as o, N as s, O as c, R as l, W as u, _ as d, b as f, ct as p, d as m, dt as h, g, h as _, lt as v, m as y, nt as b, ot as x, t as ee, v as S, x as C } from "./AppIcon-C7UkzpEV.js";
import { E as w, T, a as E, i as te, n as ne, o as re, p as D, w as ie } from "./error_label-CYPxmRox.js";
import { $ as ae, A as oe, C as se, F as ce, G as le, J as ue, K as de, L as fe, Q as pe, R as me, S as he, _ as ge, at as _e, b as ve, c as ye, d as be, dt as xe, et as O, ft as Se, g as k, it as Ce, j as we, l as Te, lt as Ee, m as A, mt as De, nt as Oe, pt as ke, q as Ae, rt as j, st as je, tt as M, u as Me, ut as Ne, y as Pe } from "./get-styles-D_VDS0kT.js";
import { d as Fe, t as Ie } from "./_prop_utils-B3TEguok.js";
import { g as Le, v as Re, y as ze } from "./StateSurface-BDGAQJ9z.js";
import { _ as N, a as Be, c as Ve, g as He, h as P, i as Ue, l as F, n as I, o as We, p as Ge, s as L, t as Ke, y as R } from "./number-C8m2tUjj.js";
import { n as qe } from "./AppCheckbox-DQFo_WVD.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/text-selection.mjs
var z = "default", B = "", V = /* @__PURE__ */ new WeakMap();
function Je(e = {}) {
	let { target: t, doc: n } = e, r = n ?? document, i = r.documentElement;
	return ke() ? (z === "default" && (B = i.style.webkitUserSelect, i.style.webkitUserSelect = "none"), z = "disabled") : t && (V.set(t, t.style.userSelect), t.style.userSelect = "none"), () => Ye({
		target: t,
		doc: r
	});
}
function Ye(e = {}) {
	let { target: t, doc: n } = e, r = (n ?? document).documentElement;
	if (ke()) {
		if (z !== "disabled") return;
		z = "restoring", setTimeout(() => {
			ae(() => {
				z === "restoring" && (r.style.webkitUserSelect === "none" && (r.style.webkitUserSelect = B || ""), B = "", z = "default");
			});
		}, 300);
	} else if (t && V.has(t)) {
		let e = V.get(t);
		t.style.userSelect === "none" && (t.style.userSelect = e ?? ""), t.getAttribute("style") === "" && t.removeAttribute("style"), V.delete(t);
	}
}
function Xe(e = {}) {
	let { defer: t, target: n, ...r } = e, i = t ? O : (e) => e(), a = [];
	return a.push(i(() => {
		let e = typeof n == "function" ? n() : n;
		a.push(Je({
			...r,
			target: e
		}));
	})), () => {
		a.forEach((e) => e?.());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/pointer-move.mjs
function Ze(e, t) {
	let { onPointerMove: n, onPointerUp: r } = t, i = (e) => {
		let t = j(e);
		if (!(Math.sqrt(t.x ** 2 + t.y ** 2) < (e.pointerType === "touch" ? 10 : 5))) {
			if (e.pointerType === "mouse" && e.buttons === 0) {
				a(e);
				return;
			}
			n({
				point: t,
				event: e
			});
		}
	}, a = (e) => {
		let t = j(e);
		r({
			point: t,
			event: e
		});
	}, o = [
		M(e, "pointermove", i, !1),
		M(e, "pointerup", a, !1),
		M(e, "pointercancel", a, !1),
		M(e, "contextmenu", a, !1),
		Xe({ doc: e })
	];
	return () => {
		o.forEach((e) => e());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/slider/use-slider-context.js
var [Qe, H] = E("SliderContext"), $e = /* @__PURE__ */ n({
	__name: "slider-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = H();
		return k(), (a, o) => (r(), g(p(A).div, e(p(n).getControlProps(), { "as-child": t.asChild }), {
			default: i(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), [et, tt] = E("SliderThumbPropsContext"), nt = /* @__PURE__ */ n({
	__name: "slider-hidden-input",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = H(), a = tt();
		return k(), (o, s) => (r(), g(p(A).input, e(p(n).getHiddenInputProps(p(a)), { "as-child": t.asChild }), {
			default: i(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), rt = /* @__PURE__ */ n({
	__name: "slider-label",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = H();
		return k(), (a, o) => (r(), g(p(A).label, e(p(n).getLabelProps(), { "as-child": t.asChild }), {
			default: i(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), it = /* @__PURE__ */ n({
	__name: "slider-range",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = H();
		return k(), (a, o) => (r(), g(p(A).div, e(p(n).getRangeProps(), { "as-child": t.asChild }), {
			default: i(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), U = be("slider").parts("root", "label", "thumb", "valueText", "track", "range", "control", "markerGroup", "marker", "draggingIndicator").build(), at = (e) => e.ids?.root ?? `slider:${e.id}`, ot = (e, t) => e.ids?.thumb?.(t) ?? `slider:${e.id}:thumb:${t}`, W = (e, t) => e.ids?.hiddenInput?.(t) ?? `slider:${e.id}:input:${t}`, st = (e) => e.ids?.control ?? `slider:${e.id}:control`, ct = (e) => e.ids?.track ?? `slider:${e.id}:track`, lt = (e) => e.ids?.range ?? `slider:${e.id}:range`, ut = (e) => e.ids?.label ?? `slider:${e.id}:label`, dt = (e) => e.ids?.valueText ?? `slider:${e.id}:value-text`, ft = (e, t) => e.ids?.marker?.(t) ?? `slider:${e.id}:marker:${t}`, pt = (e) => e.getById(at(e)), mt = (e, t) => e.getById(ot(e, t)), ht = (e) => ue(vt(e), "[role=slider]"), gt = (e) => ht(e)[0], _t = (e, t) => e.getById(W(e, t)), vt = (e) => e.getById(st(e)), yt = (e, t, n) => t === "contain" ? (n === "vertical" ? e?.height ?? 0 : e?.width ?? 0) / 2 : 0, bt = (e, t) => {
	let { context: n, prop: r, scope: i, refs: a } = e, o = vt(i);
	if (!o) return;
	let s = a.get("thumbDragOffset"), c = xt({
		x: t.x - (s?.x ?? 0),
		y: t.y - (s?.y ?? 0)
	}, o, yt(n.get("thumbSize"), r("thumbAlignment"), r("orientation"))).getPercentValue({
		orientation: r("orientation"),
		dir: r("dir"),
		inverted: { y: !0 }
	});
	return Be(c, r("min"), r("max"), r("step"));
};
function xt(e, t, n) {
	let { left: r, top: i, width: a, height: o } = t.getBoundingClientRect(), s = a - n * 2, c = o - n * 2, l = r + n, u = i + n, d = {
		x: e.x - l,
		y: e.y - u
	}, f = {
		x: s > 0 ? Ke(d.x / s) : 0,
		y: c > 0 ? Ke(d.y / c) : 0
	};
	function p(e = {}) {
		let { dir: t = "ltr", orientation: n = "horizontal", inverted: r } = e, i = typeof r == "object" ? r.x : r, a = typeof r == "object" ? r.y : r;
		return n === "horizontal" ? t === "rtl" || i ? 1 - f.x : f.x : a ? 1 - f.y : f.y;
	}
	return {
		offset: d,
		percent: f,
		getPercentValue: p
	};
}
var St = (e, t) => {
	t.forEach((t, n) => {
		let r = _t(e, n);
		r && Le(r, { value: t });
	});
}, Ct = (e) => ({
	left: e?.offsetLeft ?? 0,
	top: e?.offsetTop ?? 0,
	width: e?.offsetWidth ?? 0,
	height: e?.offsetHeight ?? 0
});
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+slider@1.49.2/node_modules/@zag-js/slider/dist/slider.style.mjs
function wt(e) {
	let { prop: t, computed: n } = e, r = n("valuePercent"), i = r[0], a = r[r.length - 1];
	return r.length === 1 ? t("origin") === "center" ? {
		start: Math.min(50, i),
		end: Math.max(50, i)
	} : t("origin") === "end" ? {
		start: i,
		end: 100
	} : {
		start: 0,
		end: i
	} : {
		start: i,
		end: a
	};
}
function Tt(e) {
	let { computed: t } = e, n = t("isVertical"), r = t("isRtl");
	return n ? {
		position: "absolute",
		bottom: "var(--slider-range-start)",
		top: "var(--slider-range-end)"
	} : {
		position: "absolute",
		[r ? "right" : "left"]: "var(--slider-range-start)",
		[r ? "left" : "right"]: "var(--slider-range-end)"
	};
}
function Et(e, t) {
	let { context: n, prop: r } = e, { height: i = 0 } = n.get("thumbSize") ?? {}, a = F([r("min"), r("max")], [-i / 2, i / 2]);
	return parseFloat(a(t).toFixed(2));
}
function Dt(e, t) {
	let { computed: n, context: r, prop: i } = e, { width: a = 0 } = r.get("thumbSize") ?? {};
	if (n("isRtl")) {
		let e = F([i("max"), i("min")], [-a / 2, a / 2]);
		return -1 * parseFloat(e(t).toFixed(2));
	}
	let o = F([i("min"), i("max")], [-a / 2, a / 2]);
	return parseFloat(o(t).toFixed(2));
}
function Ot(e, t, n) {
	let { computed: r, prop: i } = e;
	return i("thumbAlignment") === "center" ? `${t}%` : `calc(${t}% - ${r("isVertical") ? Et(e, n) : Dt(e, n)}px)`;
}
function kt(e, t) {
	let { prop: n } = e;
	return Ot(e, L(t, n("min"), n("max")) * 100, t);
}
function At(e) {
	let { computed: t, prop: n } = e, r = "visible";
	return n("thumbAlignment") === "contain" && !t("hasMeasuredThumbSize") && (r = "hidden"), r;
}
function jt(e, t) {
	let { computed: n, context: r } = e, i = n("isVertical") ? "bottom" : "insetInlineStart", a = r.get("focusedIndex");
	return {
		visibility: At(e),
		position: "absolute",
		transform: "var(--slider-thumb-transform)",
		[i]: `var(--slider-thumb-offset-${t})`,
		zIndex: a === t ? 1 : void 0
	};
}
function Mt() {
	return {
		touchAction: "none",
		userSelect: "none",
		WebkitUserSelect: "none",
		position: "relative"
	};
}
function Nt(e) {
	let { context: t, computed: n } = e, r = n("isVertical"), i = n("isRtl"), a = wt(e), o = t.get("thumbSize");
	return {
		...t.get("value").reduce((t, n, r) => {
			let i = kt(e, n);
			return {
				...t,
				[`--slider-thumb-offset-${r}`]: i
			};
		}, {}),
		"--slider-thumb-width": N(o?.width),
		"--slider-thumb-height": N(o?.height),
		"--slider-thumb-transform": r ? "translateY(50%)" : i ? "translateX(50%)" : "translateX(-50%)",
		"--slider-range-start": `${a.start}%`,
		"--slider-range-end": `${100 - a.end}%`
	};
}
function Pt(e, t) {
	let { computed: n } = e, r = n("isHorizontal"), i = n("isRtl");
	return {
		visibility: At(e),
		position: "absolute",
		pointerEvents: "none",
		[r ? "insetInlineStart" : "bottom"]: kt(e, t),
		translate: "var(--translate-x) var(--translate-y)",
		"--translate-x": r ? i ? "50%" : "-50%" : "0%",
		"--translate-y": r ? "0%" : "50%"
	};
}
function Ft() {
	return {
		userSelect: "none",
		WebkitUserSelect: "none",
		pointerEvents: "none",
		position: "relative"
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+slider@1.49.2/node_modules/@zag-js/slider/dist/slider.utils.mjs
function It(e) {
	let { index: t, values: n, min: r, max: i, gap: a } = e, o = n[t - 1], s = n[t + 1];
	return {
		min: o == null ? r : o + a,
		max: s == null ? i : s - a
	};
}
function G(e) {
	return Math.round(e * 1e10) / 1e10;
}
function Lt(e) {
	let { index: t, value: n, values: r } = e, i = It(e), a = r.slice();
	return a[t] = G(I(n, i.min, i.max)), {
		values: a,
		index: t,
		swapped: !1
	};
}
function Rt(e) {
	let { index: t, value: n, values: r, min: i, max: a, gap: o } = e, s = r.slice(), c = i + t * o, l = a - (r.length - 1 - t) * o;
	s[t] = G(I(n, c, l));
	for (let e = t + 1; e < r.length; e++) {
		let t = s[e - 1] + o;
		s[e] < t && (s[e] = G(t));
	}
	for (let e = t - 1; e >= 0; e--) {
		let t = s[e + 1] - o;
		s[e] > t && (s[e] = G(t));
	}
	return {
		values: s,
		index: t,
		swapped: !1
	};
}
function zt(e, t) {
	let { index: n, value: r, values: i, gap: a } = e, o = i[n - 1], s = i[n + 1], c = s != null && r >= s && r > t, l = o != null && r <= o && r < t;
	if (!c && !l) return Lt(e);
	let u = c ? n + 1 : n - 1, d = i.slice(), f = It({
		...e,
		index: u
	});
	return d[u] = G(I(r, f.min, f.max)), d[n] = i[u], c && d[n] > d[u] - a ? d[n] = G(d[u] - a) : l && d[n] < d[u] + a && (d[n] = G(d[u] + a)), {
		values: d,
		index: u,
		swapped: !0
	};
}
function Bt(e, t, n, r, i, a, o, s, c) {
	if (r.length === 1) return {
		values: [G(I(n, i, a))],
		index: 0,
		swapped: !1
	};
	let l = {
		behavior: e,
		index: t,
		value: n,
		values: r,
		min: i,
		max: a,
		gap: o * s
	};
	switch (e) {
		case "push": return Rt(l);
		case "swap": return zt(l, c ?? r[t]);
		default: return Lt(l);
	}
}
function Vt(e, t) {
	return t.map((t, n) => Ht(e, t, n));
}
function K(e, t) {
	let { context: n, prop: r } = e, i = r("step") * r("minStepsBetweenThumbs");
	return Ve(n.get("value"), r("min"), r("max"), i)[t];
}
function Ht(e, t, n) {
	let { prop: r } = e, i = K(e, n), a = He(t, r("min"), r("max"), r("step"));
	return I(a, i.min, i.max);
}
function Ut(e, t, n) {
	let { context: r, prop: i } = e, a = t ?? r.get("focusedIndex"), o = K(e, a), s = We(a, {
		...o,
		step: n ?? i("step"),
		values: r.get("value")
	});
	return s[a] = I(s[a], o.min, o.max), s;
}
function Wt(e, t, n) {
	let { context: r, prop: i } = e, a = t ?? r.get("focusedIndex"), o = K(e, a), s = Ue(a, {
		...o,
		step: n ?? i("step"),
		values: r.get("value")
	});
	return s[a] = I(s[a], o.min, o.max), s;
}
function Gt(e, t) {
	let { context: n } = e, r = n.get("value"), i = 0, a = Math.abs(r[0] - t);
	for (let e = 1; e < r.length; e++) {
		let n = Math.abs(r[e] - t);
		n <= a && (i = e, a = n);
	}
	return Kt(e, i);
}
function Kt(e, t) {
	let { context: n, prop: r } = e, i = n.get("value"), a = r("max");
	if (i[t] === a) {
		let e = t;
		for (; e > 0 && i[e - 1] === a;) --e;
		return e;
	}
	return t;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+slider@1.49.2/node_modules/@zag-js/slider/dist/slider.connect.mjs
function qt(e, t) {
	let { state: n, send: r, context: i, prop: a, computed: o, scope: s } = e, c = a("aria-label"), l = a("aria-labelledby"), u = i.get("value"), d = i.get("focusedIndex"), f = n.matches("focus"), p = n.matches("dragging"), m = o("isDisabled"), h = a("invalid"), g = o("isInteractive"), _ = a("orientation") === "horizontal", v = a("orientation") === "vertical";
	function y(e) {
		return L(e, a("min"), a("max"));
	}
	function b(e) {
		return Be(e, a("min"), a("max"), a("step"));
	}
	return {
		value: u,
		dragging: p,
		focused: f,
		setValue(e) {
			r({
				type: "SET_VALUE",
				value: e
			});
		},
		getThumbValue(e) {
			return u[e];
		},
		setThumbValue(e, t) {
			r({
				type: "SET_VALUE",
				index: e,
				value: t
			});
		},
		getValuePercent: y,
		getPercentValue: b,
		getThumbPercent(e) {
			return y(u[e]);
		},
		setThumbPercent(e, t) {
			let n = b(t);
			r({
				type: "SET_VALUE",
				index: e,
				value: n
			});
		},
		getThumbMin(t) {
			return K(e, t).min;
		},
		getThumbMax(t) {
			return K(e, t).max;
		},
		increment(e) {
			r({
				type: "INCREMENT",
				index: e
			});
		},
		decrement(e) {
			r({
				type: "DECREMENT",
				index: e
			});
		},
		focus() {
			g && r({
				type: "FOCUS",
				index: 0
			});
		},
		getLabelProps() {
			return t.label({
				...U.label.attrs,
				dir: a("dir"),
				"data-disabled": T(m),
				"data-orientation": a("orientation"),
				"data-invalid": T(h),
				"data-dragging": T(p),
				"data-focus": T(f),
				id: ut(s),
				htmlFor: W(s, 0),
				onClick(e) {
					g && (e.preventDefault(), gt(s)?.focus({ focusVisible: !1 }));
				},
				style: {
					userSelect: "none",
					WebkitUserSelect: "none"
				}
			});
		},
		getRootProps() {
			return t.element({
				...U.root.attrs,
				"data-disabled": T(m),
				"data-orientation": a("orientation"),
				"data-dragging": T(p),
				"data-invalid": T(h),
				"data-focus": T(f),
				id: at(s),
				dir: a("dir"),
				style: Nt(e)
			});
		},
		getValueTextProps() {
			return t.element({
				...U.valueText.attrs,
				dir: a("dir"),
				"data-disabled": T(m),
				"data-orientation": a("orientation"),
				"data-invalid": T(h),
				"data-focus": T(f),
				id: dt(s)
			});
		},
		getTrackProps() {
			return t.element({
				...U.track.attrs,
				dir: a("dir"),
				id: ct(s),
				"data-disabled": T(m),
				"data-invalid": T(h),
				"data-dragging": T(p),
				"data-orientation": a("orientation"),
				"data-focus": T(f),
				style: { position: "relative" }
			});
		},
		getThumbProps(n) {
			let { index: i = 0, name: o } = n, h = u[i], y = K(e, i), b = a("getAriaValueText")?.({
				value: h,
				index: i
			}), x = Array.isArray(c) ? c[i] : c, ee = Array.isArray(l) ? l[i] : l;
			return t.element({
				...U.thumb.attrs,
				dir: a("dir"),
				"data-index": i,
				"data-name": o,
				id: ot(s, i),
				"data-disabled": T(m),
				"data-orientation": a("orientation"),
				"data-focus": T(f && d === i),
				"data-dragging": T(p && d === i),
				draggable: !1,
				"aria-disabled": ie(m),
				"aria-label": x,
				"aria-labelledby": ee ?? ut(s),
				"aria-orientation": a("orientation"),
				"aria-valuemax": y.max,
				"aria-valuemin": y.min,
				"aria-valuenow": u[i],
				"aria-valuetext": b,
				role: "slider",
				tabIndex: m ? void 0 : 0,
				style: jt(e, i),
				onPointerDown(e) {
					if (!g || !Ne(e)) return;
					let t = e.currentTarget.getBoundingClientRect(), n = {
						x: t.left + t.width / 2,
						y: t.top + t.height / 2
					}, a = {
						x: e.clientX - n.x,
						y: e.clientY - n.y
					};
					r({
						type: "THUMB_POINTER_DOWN",
						index: i,
						offset: a
					}), e.stopPropagation();
				},
				onBlur() {
					g && r({ type: "BLUR" });
				},
				onFocus() {
					g && r({
						type: "FOCUS",
						index: i
					});
				},
				onKeyDown(e) {
					if (e.defaultPrevented || !g) return;
					let t = Ce(e, {
						step: a("step"),
						largeStep: a("largeStep")
					}), n = {
						ArrowUp() {
							_ || r({
								type: "ARROW_INC",
								step: t,
								src: "ArrowUp"
							});
						},
						ArrowDown() {
							_ || r({
								type: "ARROW_DEC",
								step: t,
								src: "ArrowDown"
							});
						},
						ArrowLeft() {
							v || r({
								type: "ARROW_DEC",
								step: t,
								src: "ArrowLeft"
							});
						},
						ArrowRight() {
							v || r({
								type: "ARROW_INC",
								step: t,
								src: "ArrowRight"
							});
						},
						PageUp() {
							r({
								type: "ARROW_INC",
								step: t,
								src: "PageUp"
							});
						},
						PageDown() {
							r({
								type: "ARROW_DEC",
								step: t,
								src: "PageDown"
							});
						},
						Home() {
							r({ type: "HOME" });
						},
						End() {
							r({ type: "END" });
						}
					}[Oe(e, {
						dir: a("dir"),
						orientation: a("orientation")
					})];
					n && (n(e), e.preventDefault(), e.stopPropagation());
				}
			});
		},
		getHiddenInputProps(e) {
			let { index: n = 0, name: r } = e;
			return t.input({
				name: r ?? (a("name") ? a("name") + (u.length > 1 ? "[]" : "") : void 0),
				form: a("form"),
				type: "text",
				hidden: !0,
				defaultValue: u[n],
				id: W(s, n)
			});
		},
		getRangeProps() {
			return t.element({
				id: lt(s),
				...U.range.attrs,
				dir: a("dir"),
				"data-dragging": T(p),
				"data-focus": T(f),
				"data-invalid": T(h),
				"data-disabled": T(m),
				"data-orientation": a("orientation"),
				style: Tt(e)
			});
		},
		getControlProps() {
			return t.element({
				...U.control.attrs,
				dir: a("dir"),
				id: st(s),
				"data-dragging": T(p),
				"data-disabled": T(m),
				"data-orientation": a("orientation"),
				"data-invalid": T(h),
				"data-focus": T(f),
				style: Mt(),
				onPointerDown(e) {
					if (!g || !Ne(e) || xe(e)) return;
					let t = j(e);
					r({
						type: "POINTER_DOWN",
						point: t
					}), e.preventDefault(), e.stopPropagation();
				}
			});
		},
		getMarkerGroupProps() {
			return t.element({
				...U.markerGroup.attrs,
				role: "presentation",
				dir: a("dir"),
				"aria-hidden": !0,
				"data-orientation": a("orientation"),
				style: Ft()
			});
		},
		getMarkerProps(n) {
			let r = Pt(e, n.value), i;
			i = n.value < fe(u) ? "under-value" : n.value > me(u) ? "over-value" : "at-value";
			let { start: o, end: c } = wt(e), l = y(n.value) * 100, d = l >= o && l <= c;
			return t.element({
				...U.marker.attrs,
				id: ft(s, n.value),
				role: "presentation",
				dir: a("dir"),
				"data-orientation": a("orientation"),
				"data-value": n.value,
				"data-disabled": T(m),
				"data-state": i,
				"data-in-range": T(d),
				style: r
			});
		},
		getDraggingIndicatorProps(n) {
			let { index: r = 0 } = n, i = r === d && p;
			return t.element({
				...U.draggingIndicator.attrs,
				role: "presentation",
				dir: a("dir"),
				hidden: !i,
				"data-orientation": a("orientation"),
				"data-state": i ? "open" : "closed",
				style: jt(e, r)
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+slider@1.49.2/node_modules/@zag-js/slider/dist/slider.machine.mjs
var Jt = (e, t) => e?.width === t?.width && e?.height === t?.height, q = (e, t, n, r, i) => {
	let a = e.map((e) => I(e, t, n));
	return Ve(a, t, n, i * r).map((e) => {
		let i = He(e.value, e.min, e.max, r), a = I(i, e.min, e.max);
		if (!Ge(a, t, n)) throw Error("[zag-js/slider] The configured `min`, `max`, `step` or `minStepsBetweenThumbs` values are invalid");
		return a;
	});
}, Yt = he({
	props({ props: e }) {
		let t = e.min ?? 0, n = e.max ?? 100, r = e.step ?? 1, i = e.defaultValue ?? [t], a = e.minStepsBetweenThumbs ?? 0;
		return {
			dir: "ltr",
			thumbAlignment: "contain",
			origin: "start",
			orientation: "horizontal",
			thumbCollisionBehavior: "none",
			minStepsBetweenThumbs: a,
			...e,
			largeStep: e.largeStep ?? 10 * r,
			defaultValue: q(i, t, n, r, a),
			value: e.value ? q(e.value, t, n, r, a) : void 0,
			max: n,
			step: r,
			min: t
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t, getContext: n }) {
		return {
			thumbSize: t(() => ({ defaultValue: e("thumbSize") || null })),
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				isEqual: ce,
				hash(e) {
					return e.join(",");
				},
				onChange(t) {
					e("onValueChange")?.({ value: t });
				}
			})),
			focusedIndex: t(() => ({
				defaultValue: -1,
				onChange(t) {
					let r = n();
					e("onFocusChange")?.({
						focusedIndex: t,
						value: r.get("value")
					});
				}
			})),
			fieldsetDisabled: t(() => ({ defaultValue: !1 }))
		};
	},
	refs() {
		return {
			thumbDragOffset: null,
			thumbDragStartValue: null
		};
	},
	computed: {
		isHorizontal: ({ prop: e }) => e("orientation") === "horizontal",
		isVertical: ({ prop: e }) => e("orientation") === "vertical",
		isRtl: ({ prop: e }) => e("orientation") === "horizontal" && e("dir") === "rtl",
		isDisabled: ({ context: e, prop: t }) => !!t("disabled") || e.get("fieldsetDisabled"),
		isInteractive: ({ prop: e, computed: t }) => !(e("readOnly") || t("isDisabled")),
		hasMeasuredThumbSize: ({ context: e }) => e.get("thumbSize") != null,
		valuePercent: qe(({ context: e, prop: t }) => [
			e.get("value"),
			t("min"),
			t("max")
		], ([e, t, n]) => e.map((e) => 100 * L(e, t, n)))
	},
	watch({ track: e, action: t, context: n, computed: r, prop: i, send: a }) {
		e([() => i("min"), () => i("max")], () => {
			t(["constrainValueToBounds"]);
		}), e([() => n.hash("value")], () => {
			t(["syncInputElements", "dispatchChangeEvent"]);
		}), e([() => r("isDisabled")], () => {
			r("isDisabled") && a({ type: "POINTER_CANCEL" });
		});
	},
	effects: ["trackFormControlState", "trackThumbSize"],
	on: {
		SET_VALUE: [{
			guard: "hasIndex",
			actions: ["setValueAtIndex", "invokeOnChangeEnd"]
		}, { actions: ["setValue", "invokeOnChangeEnd"] }],
		INCREMENT: { actions: ["incrementThumbAtIndex", "invokeOnChangeEnd"] },
		DECREMENT: { actions: ["decrementThumbAtIndex", "invokeOnChangeEnd"] }
	},
	states: {
		idle: { on: {
			POINTER_DOWN: {
				target: "dragging",
				actions: [
					"setClosestThumbIndex",
					"setThumbDragStartValue",
					"setPointerValue",
					"focusActiveThumb"
				]
			},
			FOCUS: {
				target: "focus",
				actions: ["setFocusedIndex"]
			},
			THUMB_POINTER_DOWN: {
				target: "dragging",
				actions: [
					"setFocusedIndex",
					"setThumbDragOffset",
					"setThumbDragStartValue",
					"focusActiveThumb"
				]
			}
		} },
		focus: {
			entry: ["focusActiveThumb"],
			on: {
				POINTER_DOWN: {
					target: "dragging",
					actions: [
						"setClosestThumbIndex",
						"setThumbDragStartValue",
						"setPointerValue",
						"focusActiveThumb"
					]
				},
				THUMB_POINTER_DOWN: {
					target: "dragging",
					actions: [
						"setFocusedIndex",
						"setThumbDragOffset",
						"setThumbDragStartValue",
						"focusActiveThumb"
					]
				},
				ARROW_DEC: { actions: ["decrementThumbAtIndex", "invokeOnChangeEnd"] },
				ARROW_INC: { actions: ["incrementThumbAtIndex", "invokeOnChangeEnd"] },
				HOME: { actions: ["setFocusedThumbToMin", "invokeOnChangeEnd"] },
				END: { actions: ["setFocusedThumbToMax", "invokeOnChangeEnd"] },
				BLUR: {
					target: "idle",
					actions: ["clearFocusedIndex"]
				}
			}
		},
		dragging: {
			entry: ["focusActiveThumb"],
			effects: ["trackPointerMove"],
			on: {
				POINTER_UP: {
					target: "focus",
					actions: [
						"invokeOnChangeEnd",
						"clearThumbDragOffset",
						"clearThumbDragStartValue"
					]
				},
				POINTER_MOVE: { actions: ["setPointerValue"] },
				POINTER_CANCEL: {
					target: "idle",
					actions: [
						"clearFocusedIndex",
						"clearThumbDragOffset",
						"clearThumbDragStartValue"
					]
				}
			}
		}
	},
	implementations: {
		guards: { hasIndex: ({ event: e }) => e.index != null },
		effects: {
			trackFormControlState({ context: e, scope: t }) {
				return ze(pt(t), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						e.set("value", e.initial("value"));
					}
				});
			},
			trackPointerMove({ scope: e, send: t }) {
				return Ze(e.getDoc(), {
					onPointerMove(e) {
						t({
							type: "POINTER_MOVE",
							point: e.point
						});
					},
					onPointerUp() {
						t({ type: "POINTER_UP" });
					}
				});
			},
			trackThumbSize({ context: e, scope: t, prop: n }) {
				if (n("thumbAlignment") !== "contain" || n("thumbSize")) return;
				let r = (t) => {
					let n = Ct(t), r = oe(n, ["width", "height"]);
					Jt(e.get("thumbSize"), r) || e.set("thumbSize", r);
				}, i = ht(t);
				i.forEach(r);
				let a = i.map((e) => R.observe(e, () => r(e)));
				return we(...a);
			}
		},
		actions: {
			constrainValueToBounds({ context: e, prop: t }) {
				let n = e.get("value"), r = t("min"), i = t("max");
				n.every((e) => Ge(e, r, i)) || e.set("value", q(n, r, i, t("step"), t("minStepsBetweenThumbs")));
			},
			dispatchChangeEvent({ context: e, scope: t }) {
				St(t, e.get("value"));
			},
			syncInputElements({ context: e, scope: t }) {
				e.get("value").forEach((e, n) => {
					let r = _t(t, n);
					Re(r, e.toString());
				});
			},
			invokeOnChangeEnd({ prop: e, context: t }) {
				queueMicrotask(() => {
					e("onValueChangeEnd")?.({ value: t.get("value") });
				});
			},
			setClosestThumbIndex(e) {
				let { context: t, event: n } = e, r = bt(e, n.point);
				if (r == null) return;
				let i = Gt(e, r);
				t.set("focusedIndex", i);
			},
			setFocusedIndex(e) {
				let { context: t, event: n } = e, r = Kt(e, n.index);
				t.set("focusedIndex", r);
			},
			clearFocusedIndex({ context: e }) {
				e.set("focusedIndex", -1);
			},
			setThumbDragOffset(e) {
				let { refs: t, event: n } = e;
				t.set("thumbDragOffset", n.offset ?? null);
			},
			clearThumbDragOffset({ refs: e }) {
				e.set("thumbDragOffset", null);
			},
			setThumbDragStartValue({ refs: e, context: t }) {
				e.set("thumbDragStartValue", t.get("value").slice());
			},
			clearThumbDragStartValue({ refs: e }) {
				e.set("thumbDragStartValue", null);
			},
			setPointerValue(e) {
				queueMicrotask(() => {
					let { context: t, event: n, prop: r, refs: i } = e, a = bt(e, n.point);
					if (a == null) return;
					let o = t.get("focusedIndex"), s = i.get("thumbDragStartValue"), c = Bt(r("thumbCollisionBehavior"), o, a, t.get("value"), r("min"), r("max"), r("step"), r("minStepsBetweenThumbs"), s?.[o]);
					c.swapped && t.set("focusedIndex", c.index), t.set("value", c.values);
				});
			},
			focusActiveThumb({ scope: e, context: t }) {
				O(() => {
					mt(e, t.get("focusedIndex"))?.focus({
						preventScroll: !0,
						focusVisible: !1
					});
				});
			},
			decrementThumbAtIndex(e) {
				let { context: t, event: n } = e, r = Ut(e, n.index, n.step);
				t.set("value", r);
			},
			incrementThumbAtIndex(e) {
				let { context: t, event: n } = e, r = Wt(e, n.index, n.step);
				t.set("value", r);
			},
			setFocusedThumbToMin(e) {
				let { context: t } = e, n = t.get("focusedIndex"), { min: r } = K(e, n);
				t.set("value", (e) => P(e, n, r));
			},
			setFocusedThumbToMax(e) {
				let { context: t } = e, n = t.get("focusedIndex"), { max: r } = K(e, n);
				t.set("value", (e) => P(e, n, r));
			},
			setValueAtIndex(e) {
				let { context: t, event: n } = e, r = Ht(e, n.value, n.index);
				t.set("value", (e) => P(e, n.index, r));
			},
			setValue(e) {
				let { context: t, event: n } = e, r = Vt(e, n.value);
				t.set("value", r);
			}
		}
	}
}), Xt = (e = {}, n) => {
	let r = t(), i = te(ne), a = Me(Te), o = y(() => {
		let t = x(e);
		return {
			id: r,
			dir: a.value.dir,
			value: t.modelValue,
			getRootNode: i?.value.getRootNode,
			...ye(t),
			onFocusChange: (e) => {
				n?.("focusChange", e), t.onFocusChange?.(e);
			},
			onValueChangeEnd: (e) => {
				n?.("valueChangeEnd", e), t.onValueChangeEnd?.(e);
			},
			onValueChange: (e) => {
				n?.("valueChange", e), n?.("update:modelValue", e.value), t.onValueChange?.(e);
			}
		};
	}), s = Pe(Yt, o);
	return y(() => qt(s, ve));
}, Zt = /* @__PURE__ */ n({
	__name: "slider-root",
	props: /*@__PURE__*/ c({
		"aria-label": {},
		"aria-labelledby": {},
		defaultValue: {},
		dir: {},
		disabled: { type: Boolean },
		form: {},
		getAriaValueText: { type: Function },
		getRootNode: { type: Function },
		id: {},
		ids: {},
		invalid: { type: Boolean },
		largeStep: {},
		max: {},
		min: {},
		minStepsBetweenThumbs: {},
		modelValue: {},
		name: {},
		orientation: {},
		origin: {},
		readOnly: { type: Boolean },
		step: {},
		thumbAlignment: {},
		thumbCollisionBehavior: {},
		thumbSize: {},
		asChild: { type: Boolean }
	}, {
		disabled: void 0,
		invalid: void 0,
		readOnly: void 0
	}),
	emits: [
		"focusChange",
		"valueChange",
		"valueChangeEnd",
		"update:modelValue"
	],
	setup(t, { emit: n }) {
		let a = Xt(t, n);
		return Qe(a), k(), (n, o) => (r(), g(p(A).div, e(p(a).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Qt = /* @__PURE__ */ n({
	__name: "slider-thumb",
	props: {
		index: {},
		name: {},
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, a = H();
		return et(n), k(), (o, s) => (r(), g(p(A).div, e(p(a).getThumbProps(n), { "as-child": t.asChild }), {
			default: i(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), $t = /* @__PURE__ */ n({
	__name: "slider-track",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = H();
		return k(), (a, o) => (r(), g(p(A).div, e(p(n).getTrackProps(), { "as-child": t.asChild }), {
			default: i(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), en = {
	key: 0,
	class: "iw-slider-head"
}, tn = { key: 1 }, nn = {
	key: 2,
	class: "iw-slider-val",
	"data-testid": "slider-readout"
}, rn = /* @__PURE__ */ n({
	__name: "AppSlider",
	props: {
		modelValue: {},
		min: { default: 0 },
		max: { default: 100 },
		step: { default: 1 },
		label: { default: void 0 },
		unit: { default: "" },
		decimals: { default: void 0 },
		showReadout: {
			type: Boolean,
			default: !0
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		ariaLabel: { default: void 0 }
	},
	emits: ["update:modelValue", "changeEnd"],
	setup(t, { emit: n }) {
		let a = t, o = n, s = y(() => `${a.decimals === void 0 ? String(a.modelValue) : a.modelValue.toFixed(a.decimals)}${a.unit}`);
		function c(e) {
			let t = e[0];
			t !== void 0 && Number.isFinite(t) && o("update:modelValue", t);
		}
		function l(e) {
			let t = e.value[0];
			t !== void 0 && Number.isFinite(t) && o("changeEnd", t);
		}
		let u = y(() => Ie({ "aria-label": a.ariaLabel ? [a.ariaLabel] : void 0 }));
		return (n, a) => (r(), g(p(Zt), e(u.value, {
			class: "iw-slider-wrap",
			"model-value": [t.modelValue],
			min: t.min,
			max: t.max,
			step: t.step,
			disabled: t.disabled,
			"onUpdate:modelValue": c,
			onValueChangeEnd: l
		}), {
			default: i(() => [t.label || t.showReadout ? (r(), S("div", en, [t.label ? (r(), g(p(rt), {
				key: 0,
				class: "iw-label"
			}, {
				default: i(() => [f(h(t.label), 1)]),
				_: 1
			})) : (r(), S("span", tn)), t.showReadout ? (r(), S("span", nn, h(s.value), 1)) : d("", !0)])) : d("", !0), C(p($e), { class: "iw-slider-control" }, {
				default: i(() => [C(p($t), { class: "iw-slider-track" }, {
					default: i(() => [C(p(it), { class: "iw-slider-range" })]),
					_: 1
				}), C(p(Qt), {
					index: 0,
					class: "iw-slider-thumb"
				}, {
					default: i(() => [C(p(nt))]),
					_: 1
				})]),
				_: 1
			})]),
			_: 1
		}, 16, [
			"model-value",
			"min",
			"max",
			"step",
			"disabled"
		]));
	}
}), [an, on] = E("TabsContext"), sn = /* @__PURE__ */ n({
	__name: "tab-list",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = on();
		return k(), (a, o) => (r(), g(p(A).div, e(p(n).getListProps(), { "as-child": t.asChild }), {
			default: i(() => [l(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), cn = /* @__PURE__ */ n({
	__name: "tab-trigger",
	props: {
		value: {},
		disabled: { type: Boolean },
		asChild: { type: Boolean }
	},
	setup(t) {
		let n = t, a = on();
		return k(), (o, s) => (r(), g(p(A).button, e(p(a).getTriggerProps(n), { "as-child": t.asChild }), {
			default: i(() => [l(o.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), J = be("tabs").parts("root", "list", "trigger", "content", "indicator").build(), ln = (e) => e.ids?.root ?? `tabs:${e.id}`, Y = (e) => e.ids?.list ?? `tabs:${e.id}:list`, X = (e, t) => e.ids?.content?.(t) ?? `tabs:${e.id}:content-${t}`, Z = (e, t) => e.ids?.trigger?.(t) ?? `tabs:${e.id}:trigger-${t}`, un = (e) => e.ids?.indicator ?? `tabs:${e.id}:indicator`, dn = (e) => e.getById(Y(e)), fn = (e, t) => e.getById(X(e, t)), Q = (e, t) => t == null ? null : e.getById(Z(e, t)), pn = (e) => e.getById(un(e)), $ = (e) => {
	let t = `[role=tab]${w(Y(e))}:not([disabled])`;
	return ue(dn(e), t);
}, mn = (e) => fe($(e)), hn = (e) => me($(e)), gn = (e, t) => de($(e), Z(e, t.value), t.loopFocus), _n = (e, t) => Ae($(e), Z(e, t.value), t.loopFocus), vn = (e) => ({
	x: e?.offsetLeft ?? 0,
	y: e?.offsetTop ?? 0,
	width: e?.offsetWidth ?? 0,
	height: e?.offsetHeight ?? 0
}), yn = (e, t) => vn(le($(e), Z(e, t)));
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+tabs@1.49.2/node_modules/@zag-js/tabs/dist/tabs.connect.mjs
function bn(e, t) {
	let { state: n, send: r, context: i, prop: a, scope: o } = e, s = a("translations"), c = n.matches("focused"), l = a("orientation") === "vertical", u = a("orientation") === "horizontal", d = a("composite");
	function f(e, t) {
		r({
			type: e,
			key: t,
			src: "keyboard"
		});
	}
	function p(e) {
		return {
			selected: i.get("value") === e.value,
			focused: i.get("focusedValue") === e.value,
			disabled: !!e.disabled
		};
	}
	return {
		value: i.get("value"),
		focusedValue: i.get("focusedValue"),
		setValue(e) {
			r({
				type: "SET_VALUE",
				value: e
			});
		},
		clearValue() {
			r({ type: "CLEAR_VALUE" });
		},
		setIndicatorRect(e) {
			let t = Z(o, e);
			r({
				type: "SET_INDICATOR_RECT",
				id: t
			});
		},
		syncTabIndex() {
			r({ type: "SYNC_TAB_INDEX" });
		},
		selectNext(e) {
			r({
				type: "TAB_FOCUS",
				value: e,
				src: "selectNext"
			}), r({
				type: "ARROW_NEXT",
				src: "selectNext"
			});
		},
		selectPrev(e) {
			r({
				type: "TAB_FOCUS",
				value: e,
				src: "selectPrev"
			}), r({
				type: "ARROW_PREV",
				src: "selectPrev"
			});
		},
		focus() {
			let e = i.get("value");
			e && Q(o, e)?.focus();
		},
		getRootProps() {
			return t.element({
				...J.root.attrs,
				id: ln(o),
				"data-orientation": a("orientation"),
				"data-focus": T(c),
				dir: a("dir")
			});
		},
		getListProps() {
			return t.element({
				...J.list.attrs,
				id: Y(o),
				role: "tablist",
				dir: a("dir"),
				"data-focus": T(c),
				"aria-orientation": a("orientation"),
				"data-orientation": a("orientation"),
				"aria-label": s?.listLabel,
				onKeyDown(e) {
					if (e.defaultPrevented || je(e) || !re(e.currentTarget, _e(e))) return;
					let t = {
						ArrowDown() {
							u || f("ARROW_NEXT", "ArrowDown");
						},
						ArrowUp() {
							u || f("ARROW_PREV", "ArrowUp");
						},
						ArrowLeft() {
							l || f("ARROW_PREV", "ArrowLeft");
						},
						ArrowRight() {
							l || f("ARROW_NEXT", "ArrowRight");
						},
						Home() {
							f("HOME");
						},
						End() {
							f("END");
						}
					}[Oe(e, {
						dir: a("dir"),
						orientation: a("orientation")
					})];
					if (t) {
						e.preventDefault(), t(e);
						return;
					}
				}
			});
		},
		getTriggerState: p,
		getTriggerProps(e) {
			let { value: n, disabled: s } = e, c = p(e);
			return t.button({
				...J.trigger.attrs,
				role: "tab",
				type: "button",
				disabled: s,
				dir: a("dir"),
				"data-orientation": a("orientation"),
				"data-disabled": T(s),
				"aria-disabled": s,
				"data-value": n,
				"aria-selected": c.selected,
				"data-selected": T(c.selected),
				"data-focus": T(c.focused),
				"aria-controls": c.selected ? X(o, n) : void 0,
				"data-ownedby": Y(o),
				"data-ssr": T(i.get("ssr")),
				id: Z(o, n),
				tabIndex: c.selected && d ? 0 : -1,
				onFocus() {
					r({
						type: "TAB_FOCUS",
						value: n
					});
				},
				onBlur(e) {
					e.relatedTarget?.getAttribute("role") !== "tab" && r({ type: "TAB_BLUR" });
				},
				onClick(e) {
					if (e.defaultPrevented || Ee(e) || Se(e) || e.shiftKey && D(e.currentTarget) || s) return;
					De() && e.currentTarget.focus();
					let t = e.currentTarget;
					a("navigate") != null && D(t) && e.preventDefault(), r({
						type: "TAB_CLICK",
						value: n
					});
				}
			});
		},
		getContentProps(e) {
			let { value: n } = e, r = i.get("value") === n;
			return t.element({
				...J.content.attrs,
				dir: a("dir"),
				id: X(o, n),
				tabIndex: d ? 0 : -1,
				"aria-labelledby": Z(o, n),
				role: "tabpanel",
				"data-ownedby": Y(o),
				"data-selected": T(r),
				"data-orientation": a("orientation"),
				hidden: !r
			});
		},
		getIndicatorProps() {
			let e = i.get("indicatorRect"), n = i.get("animateIndicator");
			return t.element({
				id: un(o),
				...J.indicator.attrs,
				dir: a("dir"),
				"data-orientation": a("orientation"),
				hidden: xn(e),
				onTransitionEnd(e) {
					_e(e) === e.currentTarget && r({ type: "INDICATOR_TRANSITION_END" });
				},
				style: {
					"--transition-property": "left, right, top, bottom, width, height",
					"--left": N(e?.x),
					"--top": N(e?.y),
					"--width": N(e?.width),
					"--height": N(e?.height),
					position: "absolute",
					willChange: n ? "var(--transition-property)" : "auto",
					transitionProperty: n ? "var(--transition-property)" : "none",
					transitionDuration: n ? "var(--transition-duration, 150ms)" : "0ms",
					transitionTimingFunction: "var(--transition-timing-function)",
					[u ? "left" : "top"]: u ? "var(--left)" : "var(--top)"
				}
			});
		}
	};
}
var xn = (e) => e == null || e.width === 0 && e.height === 0 && e.x === 0 && e.y === 0, { createMachine: Sn } = se(), Cn = Sn({
	props({ props: e }) {
		return {
			dir: "ltr",
			orientation: "horizontal",
			activationMode: "automatic",
			loopFocus: !0,
			composite: !0,
			defaultValue: null,
			...e
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t }) {
		return {
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				onChange(t) {
					e("onValueChange")?.({ value: t });
				}
			})),
			focusedValue: t(() => ({
				defaultValue: e("value") || e("defaultValue"),
				sync: !0,
				onChange(t) {
					e("onFocusChange")?.({ focusedValue: t });
				}
			})),
			ssr: t(() => ({ defaultValue: !0 })),
			indicatorRect: t(() => ({ defaultValue: null })),
			animateIndicator: t(() => ({ defaultValue: !1 }))
		};
	},
	refs() {
		return {
			indicatorCleanup: null,
			prevValue: null,
			focusFrame: pe.create()
		};
	},
	watch({ context: e, prop: t, track: n, action: r }) {
		n([() => e.get("value")], () => {
			r([
				"syncIndicatorAnimation",
				"syncIndicatorRect",
				"syncTabIndex"
			]);
		}), n([() => t("dir"), () => t("orientation")], () => {
			r(["syncIndicatorRect"]);
		});
	},
	on: {
		SET_VALUE: { actions: ["setValue"] },
		CLEAR_VALUE: { actions: ["clearValue"] },
		SET_INDICATOR_RECT: { actions: ["setIndicatorRect"] },
		SYNC_TAB_INDEX: { actions: ["syncTabIndex"] },
		INDICATOR_TRANSITION_END: { actions: ["clearIndicatorAnimation"] }
	},
	entry: [
		"syncPrevValue",
		"syncIndicatorRect",
		"syncTabIndex",
		"syncSsr"
	],
	exit: ["cleanupObserver", "cancelFocusFrame"],
	states: {
		idle: { on: {
			TAB_FOCUS: {
				target: "focused",
				actions: ["setFocusedValue"]
			},
			TAB_CLICK: {
				target: "focused",
				actions: [
					"setFocusedValue",
					"setValue",
					"requestNavigation"
				]
			}
		} },
		focused: {
			exit: ["cancelFocusFrame"],
			on: {
				TAB_CLICK: { actions: [
					"setFocusedValue",
					"setValue",
					"requestNavigation"
				] },
				ARROW_PREV: [{
					guard: "selectOnFocus",
					actions: ["focusPrevTab", "selectFocusedTab"]
				}, { actions: ["focusPrevTab"] }],
				ARROW_NEXT: [{
					guard: "selectOnFocus",
					actions: ["focusNextTab", "selectFocusedTab"]
				}, { actions: ["focusNextTab"] }],
				HOME: [{
					guard: "selectOnFocus",
					actions: ["focusFirstTab", "selectFocusedTab"]
				}, { actions: ["focusFirstTab"] }],
				END: [{
					guard: "selectOnFocus",
					actions: ["focusLastTab", "selectFocusedTab"]
				}, { actions: ["focusLastTab"] }],
				TAB_FOCUS: { actions: ["setFocusedValue"] },
				TAB_BLUR: {
					target: "idle",
					actions: ["clearFocusedValue"]
				}
			}
		}
	},
	implementations: {
		guards: { selectOnFocus: ({ prop: e }) => e("activationMode") === "automatic" },
		actions: {
			selectFocusedTab({ context: e, prop: t, event: n, scope: r }) {
				O(() => {
					let i = e.get("focusedValue");
					if (!i) return;
					let a = t("deselectable") && e.get("value") === i ? null : i;
					if (e.get("value") !== a) {
						if (n.src === "keyboard") {
							let e = Q(r, i);
							if (D(e) && t("navigate") !== null) {
								e.click();
								return;
							}
						}
						e.set("value", a);
					}
				});
			},
			setFocusedValue({ context: e, event: t, flush: n }) {
				t.value != null && n(() => {
					e.set("focusedValue", t.value);
				});
			},
			clearFocusedValue({ context: e }) {
				e.set("focusedValue", null);
			},
			setValue({ context: e, event: t, prop: n }) {
				let r = n("deselectable") && e.get("value") === e.get("focusedValue");
				e.set("value", r ? null : t.value);
			},
			clearValue({ context: e }) {
				e.set("value", null);
			},
			focusFirstTab({ scope: e, refs: t }) {
				t.get("focusFrame").request(() => {
					mn(e)?.focus();
				});
			},
			focusLastTab({ scope: e, refs: t }) {
				t.get("focusFrame").request(() => {
					hn(e)?.focus();
				});
			},
			focusNextTab({ context: e, prop: t, scope: n, event: r, refs: i }) {
				let a = r.value ?? e.get("focusedValue");
				if (!a) return;
				let o = gn(n, {
					value: a,
					loopFocus: t("loopFocus")
				});
				i.get("focusFrame").request(() => {
					t("composite") ? o?.focus() : o?.dataset.value != null && e.set("focusedValue", o.dataset.value);
				});
			},
			focusPrevTab({ context: e, prop: t, scope: n, event: r, refs: i }) {
				let a = r.value ?? e.get("focusedValue");
				if (!a) return;
				let o = _n(n, {
					value: a,
					loopFocus: t("loopFocus")
				});
				i.get("focusFrame").request(() => {
					t("composite") ? o?.focus() : o?.dataset.value != null && e.set("focusedValue", o.dataset.value);
				});
			},
			syncTabIndex({ context: e, scope: t }) {
				O(() => {
					let n = e.get("value");
					if (!n) return;
					let r = fn(t, n);
					r && (Fe(r).length > 0 ? r.removeAttribute("tabindex") : r.setAttribute("tabindex", "0"));
				});
			},
			cancelFocusFrame({ refs: e }) {
				e.get("focusFrame").cancel();
			},
			cleanupObserver({ refs: e }) {
				let t = e.get("indicatorCleanup");
				t && t();
			},
			setIndicatorRect({ context: e, event: t, scope: n }) {
				let r = t.id ?? e.get("value");
				pn(n) && r && Q(n, r) && e.set("indicatorRect", yn(n, r));
			},
			syncSsr({ context: e }) {
				e.set("ssr", !1);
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
			syncIndicatorRect({ context: e, refs: t, scope: n }) {
				let r = t.get("indicatorCleanup");
				if (r && r(), !pn(n)) return;
				let i = () => {
					let t = Q(n, e.get("value"));
					if (!t) return;
					let r = vn(t);
					e.set("indicatorRect", (e) => ce(e, r) ? e : r);
				};
				i();
				let a = $(n), o = dn(n), s = we(...a.map((e) => R.observe(e, i)), ...o ? [R.observe(o, i)] : []);
				t.set("indicatorCleanup", s);
			},
			requestNavigation({ event: e, prop: t, scope: n }) {
				let r = t("navigate");
				if (!r || e.value == null) return;
				let i = Q(n, e.value);
				D(i) && r({
					value: e.value,
					node: i,
					href: i.href
				});
			}
		}
	}
}), wn = (e = {}, n) => {
	let r = t(), i = te(ne), a = Me(Te), o = y(() => {
		let t = x(e);
		return {
			id: r,
			dir: a.value.dir,
			value: t.modelValue,
			getRootNode: i?.value.getRootNode,
			...ye(t),
			onFocusChange: (e) => {
				n?.("focusChange", e), t.onFocusChange?.(e);
			},
			onValueChange: (e) => {
				n?.("valueChange", e), n?.("update:modelValue", e.value), t.onValueChange?.(e);
			}
		};
	}), s = Pe(Cn, o);
	return y(() => bn(s, ve));
}, Tn = /* @__PURE__ */ n({
	__name: "tabs-root",
	props: /*@__PURE__*/ c({
		activationMode: {},
		composite: { type: Boolean },
		defaultValue: {},
		deselectable: { type: Boolean },
		id: {},
		ids: {},
		loopFocus: { type: Boolean },
		modelValue: {},
		navigate: { type: Function },
		orientation: {},
		translations: {},
		lazyMount: { type: Boolean },
		unmountOnExit: { type: Boolean },
		asChild: { type: Boolean }
	}, {
		composite: void 0,
		deselectable: void 0,
		loopFocus: void 0
	}),
	emits: [
		"focusChange",
		"valueChange",
		"update:modelValue"
	],
	setup(t, { emit: n }) {
		let a = t, o = wn(a, n);
		return an(o), ge(y(() => ({
			lazyMount: a.lazyMount,
			unmountOnExit: a.unmountOnExit
		}))), k(), (n, a) => (r(), g(p(A).div, e(p(o).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [l(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), En = {
	key: 1,
	class: "iw-tab-count"
}, Dn = /* @__PURE__ */ n({
	__name: "AppTabs",
	props: {
		modelValue: {},
		items: {},
		ariaLabel: { default: void 0 },
		bar: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, c = t, f = b(null), y = b(!0), x = null, w = null;
		function T() {
			if (!w) {
				y.value = !0;
				return;
			}
			y.value = w.scrollLeft + w.clientWidth >= w.scrollWidth - 4;
		}
		function E(e) {
			c("update:modelValue", e);
		}
		return s(() => {
			w = f.value?.querySelector(".iw-subtabs") ?? null, w && (w.addEventListener("scroll", T, { passive: !0 }), typeof ResizeObserver < "u" && (x = new ResizeObserver(T), x.observe(w)), T());
		}), u(() => n.items.length, () => {
			T();
		}), o(() => {
			w?.removeEventListener("scroll", T), x?.disconnect();
		}), (t, n) => (r(), g(p(Tn), {
			"model-value": e.modelValue,
			class: "flex flex-col min-w-0",
			"onUpdate:modelValue": E
		}, {
			default: i(() => [_("div", {
				ref_key: "wrap_el",
				ref: f,
				class: v(["iw-subtabs-wrap", [e.bar && "iw-subtabs-wrap--bar", y.value && "is-end"]])
			}, [C(p(sn), {
				class: "iw-subtabs",
				"aria-label": e.ariaLabel
			}, {
				default: i(() => [(r(!0), S(m, null, a(e.items, (e) => (r(), g(p(cn), {
					key: e.value,
					value: e.value,
					disabled: e.disabled,
					class: "iw-tab"
				}, {
					default: i(() => [
						e.icon ? (r(), g(ee, {
							key: 0,
							icon: e.icon,
							size: 15
						}, null, 8, ["icon"])) : d("", !0),
						_("span", null, h(e.label), 1),
						e.count === void 0 ? d("", !0) : (r(), S("span", En, h(e.count), 1))
					]),
					_: 2
				}, 1032, ["value", "disabled"]))), 128))]),
				_: 1
			}, 8, ["aria-label"])], 2), l(t.$slots, "default")]),
			_: 3
		}, 8, ["model-value"]));
	}
});
//#endregion
export { rn as n, Dn as t };
