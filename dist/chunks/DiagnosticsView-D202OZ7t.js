import { $ as e, C as t, F as n, G as r, L as i, N as a, R as o, U as s, _ as c, ct as l, d as u, g as d, h as f, i as p, lt as m, m as h, n as g, nt as _, ot as v, st as y, t as b, tt as x, ut as S, v as C, x as w } from "./AppIcon-Vn82Dy5J.js";
import { C as T, v as ee, x as E, y as te } from "./stores-MKWzS2ev.js";
import { n as D } from "./create_i18n-CCmd4c10.js";
import { i as ne, n as O, t as k } from "./StateSurface-DsMHm2jR.js";
import { n as A, r as re, t as j } from "./AppButton-Be9aoYMm.js";
import { n as M, t as N } from "./download-B1lMN9oS.js";
import { n as ie, r as ae } from "./provider_labels-DetTfI3p.js";
import { t as oe } from "./slot_error_label-BtAyGzCo.js";
import { n as se, t as P } from "./SectionCard-DmlMEKg9.js";
//#region src/host/host_adapter.ts
var ce = [
	"main_generation_events",
	"preset_generation",
	"message_swipe_metadata",
	"tavern_regex",
	"tavern_helper"
], le = g("activity", [["path", {
	d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
	key: "169zse"
}]]), ue = g("eye", [["path", {
	d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
	key: "1nclc0"
}], ["circle", {
	cx: "12",
	cy: "12",
	r: "3",
	key: "1v7zrd"
}]]), F = ce;
function I(e, t) {
	switch (t) {
		case "main_generation_events": return e("diagnostics.capability_matrix.capabilities.main_generation_events");
		case "preset_generation": return e("diagnostics.capability_matrix.capabilities.preset_generation");
		case "message_swipe_metadata": return e("diagnostics.capability_matrix.capabilities.message_swipe_metadata");
		case "tavern_regex": return e("diagnostics.capability_matrix.capabilities.tavern_regex");
		case "tavern_helper": return e("diagnostics.capability_matrix.capabilities.tavern_helper");
	}
}
//#endregion
//#region src/ui/views/diagnostics/CapabilityMatrix.vue?vue&type=script&setup=true&lang.ts
var L = { class: "flex items-center justify-between gap-3 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] px-3.5 py-2.5" }, R = { class: "iw-hint" }, z = { class: "iw-mono tc-tabular-nums text-[12.5px] font-semibold text-[var(--iw-text)]" }, B = { class: "flex flex-col divide-y divide-[var(--iw-hairline)]" }, V = ["data-capability-id"], H = { class: "text-[13px] text-[var(--iw-text)]" }, U = ["data-available"], de = /* @__PURE__ */ t({
	__name: "CapabilityMatrix",
	props: {
		matrix: {},
		helperVersion: { default: null },
		refreshing: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["refresh"],
	setup(e, { emit: t }) {
		let a = t, { t: o } = p();
		return (t, s) => (n(), d(P, {
			title: y(o)("diagnostics.capability_matrix.title"),
			subtitle: y(o)("diagnostics.versions.title"),
			"data-testid": "capability-matrix"
		}, {
			"header-action": r(() => [w(j, {
				label: y(o)("diagnostics.capability_matrix.refresh_action"),
				icon: y(A),
				variant: "ghost",
				size: "xs",
				pending: e.refreshing,
				"data-testid": "diagnostics-recheck",
				onClick: s[0] ||= (e) => a("refresh")
			}, null, 8, [
				"label",
				"icon",
				"pending"
			])]),
			default: r(() => [f("div", L, [f("span", R, S(y(o)("diagnostics.versions.helper_label")), 1), f("span", z, S(e.helperVersion ?? y(o)("status.unknown")), 1)]), f("div", B, [(n(!0), C(u, null, i(y(F), (t) => (n(), C("div", {
				key: t,
				class: "flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0",
				"data-capability-id": t
			}, [f("span", H, S(y(I)(y(o), t)), 1), f("span", {
				class: l(["iw-badge iw-badge--pill", e.matrix[t]?.available ? "iw-badge--success" : "iw-badge--error"]),
				"data-available": e.matrix[t]?.available === !0
			}, [w(b, {
				icon: e.matrix[t]?.available ? y(re) : y(E),
				size: 13
			}, null, 8, ["icon"]), f("span", null, S(e.matrix[t]?.available ? y(o)("diagnostics.capability_matrix.available") : y(o)("diagnostics.capability_matrix.unavailable")), 1)], 10, U)], 8, V))), 128))])]),
			_: 1
		}, 8, ["title", "subtitle"]));
	}
}), fe = { class: "iw-row" }, pe = { class: "flex flex-col gap-3 rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5" }, me = { class: "flex items-center justify-between gap-3" }, he = { class: "iw-label text-[13px]" }, ge = { class: "iw-mono tc-tabular-nums text-[13px] font-semibold text-[var(--iw-text)]" }, _e = {
	key: 0,
	class: "iw-meter"
}, ve = { class: "iw-meter-track" }, ye = { class: "flex items-center justify-between gap-3" }, be = { class: "iw-hint" }, xe = {
	key: 0,
	class: "iw-mono tc-tabular-nums text-[12.5px] text-[var(--iw-text-secondary)]",
	"data-testid": "storage-quota-value"
}, Se = {
	key: 1,
	class: "iw-badge iw-badge--warning",
	"data-testid": "storage-quota-unavailable"
}, Ce = {
	key: 0,
	class: "flex items-start gap-2.5 rounded-lg bg-[var(--iw-warning-soft)] px-3.5 py-2.5 text-[13px] text-[var(--iw-text)]",
	role: "alert",
	"data-testid": "storage-quota-high-pressure"
}, we = .9, Te = /* @__PURE__ */ t({
	__name: "StorageUsage",
	props: {
		usageBytes: {},
		quotaBytes: {},
		refreshing: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["refresh"],
	setup(e, { emit: t }) {
		let i = e, a = t, { t: o, locale: s } = p(), u = h(() => i.usageBytes === null || i.quotaBytes === null || i.quotaBytes <= 0 ? null : Math.min(1, Math.max(0, i.usageBytes / i.quotaBytes))), g = h(() => u.value === null ? null : (u.value * 100).toFixed(1)), _ = h(() => u.value !== null && u.value >= we);
		function v(e) {
			return D(e, s.value);
		}
		return (t, i) => (n(), d(P, {
			title: y(o)("diagnostics.storage_usage.title"),
			"data-testid": "storage-usage"
		}, {
			"header-action": r(() => [f("div", fe, [g.value === null ? c("", !0) : (n(), C("span", {
				key: 0,
				class: l(["iw-badge iw-badge--pill iw-mono", _.value ? "iw-badge--warning" : "iw-badge--success"])
			}, S(y(o)("diagnostics.storage_usage.used_percent", { percent: g.value })), 3)), w(j, {
				label: y(o)("diagnostics.storage_usage.refresh_action"),
				icon: y(A),
				variant: "ghost",
				size: "xs",
				pending: e.refreshing,
				"data-testid": "storage-usage-refresh",
				onClick: i[0] ||= (e) => a("refresh")
			}, null, 8, [
				"label",
				"icon",
				"pending"
			])])]),
			default: r(() => [f("div", pe, [
				f("div", me, [f("span", he, S(y(o)("diagnostics.storage_usage.estimate_label")), 1), f("span", ge, S(e.usageBytes === null ? y(o)("status.unknown") : v(e.usageBytes)), 1)]),
				u.value === null ? c("", !0) : (n(), C("div", _e, [f("div", ve, [f("div", {
					class: l(["iw-meter-fill", _.value ? "iw-meter-fill--warning" : "iw-meter-fill--success"]),
					style: m({ width: `${Math.max(1, u.value * 100).toFixed(1)}%` })
				}, null, 6)])])),
				f("div", ye, [f("span", be, S(y(o)("diagnostics.storage_usage.quota_label")), 1), e.quotaBytes === null ? (n(), C("span", Se, S(y(o)("diagnostics.storage_usage.quota_unavailable")), 1)) : (n(), C("span", xe, S(v(e.quotaBytes)), 1))])
			]), _.value ? (n(), C("div", Ce, [w(b, {
				icon: y(ae),
				size: 15,
				class: "mt-0.5 shrink-0 text-[var(--iw-warning)]"
			}, null, 8, ["icon"]), f("span", null, S(y(o)("diagnostics.storage_usage.quota_high_pressure")), 1)])) : c("", !0)]),
			_: 1
		}, 8, ["title"]));
	}
});
//#endregion
//#region ../../node_modules/.pnpm/@tanstack+virtual-core@3.17.7/node_modules/@tanstack/virtual-core/dist/esm/lazy-measurements.js
function Ee(e, t, n) {
	let r = Array(e);
	return new Proxy(r, { get(r, i, a) {
		if (typeof i == "string") {
			let a = i.charCodeAt(0);
			if (a >= 48 && a <= 57) {
				let a = +i;
				if (Number.isInteger(a) && a >= 0 && a < e) {
					let e = r[a];
					if (!e) {
						let i = t[a * 2];
						e = r[a] = {
							index: a,
							key: n(a),
							start: i,
							size: t[a * 2 + 1],
							end: i + t[a * 2 + 1],
							lane: 0
						};
					}
					return e;
				}
			}
			if (i === "length") return e;
		}
		return Reflect.get(r, i, a);
	} });
}
//#endregion
//#region ../../node_modules/.pnpm/@tanstack+virtual-core@3.17.7/node_modules/@tanstack/virtual-core/dist/esm/utils.js
function W(e, t, n) {
	let r = n.initialDeps ?? [], i, a = !0;
	function o() {
		let o = e();
		return o.length !== r.length || o.some((e, t) => r[t] !== e) ? (r = o, i = t(...o), n?.onChange && !(a && n.skipInitialOnChange) && n.onChange(i), a = !1, i) : i;
	}
	return o.updateDeps = (e) => {
		r = e;
	}, o;
}
function G(e, t) {
	if (e === void 0) throw Error(`Unexpected undefined${t ? `: ${t}` : ""}`);
	return e;
}
var De = (e, t) => Math.abs(e - t) < 1.01, Oe = (e, t, n) => {
	let r;
	return function(...i) {
		e.clearTimeout(r), r = e.setTimeout(() => t.apply(this, i), n);
	};
}, K, q = () => {
	if (K !== void 0) return K;
	if (typeof navigator > "u") return K = !1;
	if (/iP(hone|od|ad)/.test(navigator.userAgent)) return K = !0;
	let e = navigator.maxTouchPoints;
	return K = navigator.platform === "MacIntel" && e !== void 0 && e > 0;
}, J = (e) => {
	let { offsetWidth: t, offsetHeight: n } = e;
	return {
		width: t,
		height: n
	};
}, ke = (e) => e, Ae = (e) => {
	let t = Math.max(e.startIndex - e.overscan, 0), n = Math.min(e.endIndex + e.overscan, e.count - 1) - t + 1, r = Array(n);
	for (let e = 0; e < n; e++) r[e] = t + e;
	return r;
}, je = (e, t) => {
	let n = e.scrollElement;
	if (!n) return;
	let r = e.targetWindow;
	if (!r) return;
	let i = (e) => {
		let { width: n, height: r } = e;
		t({
			width: Math.round(n),
			height: Math.round(r)
		});
	};
	if (i(J(n)), !r.ResizeObserver) return () => {};
	let a = new r.ResizeObserver((t) => {
		let r = () => {
			let e = t[0];
			if (e?.borderBoxSize) {
				let t = e.borderBoxSize[0];
				if (t) {
					i({
						width: t.inlineSize,
						height: t.blockSize
					});
					return;
				}
			}
			i(J(n));
		};
		e.options.useAnimationFrameWithResizeObserver ? requestAnimationFrame(r) : r();
	});
	return a.observe(n, { box: "border-box" }), () => {
		a.unobserve(n);
	};
}, Y = { passive: !0 }, Me = typeof window > "u" || "onscrollend" in window, Ne = (e, t, n) => {
	let r = e.scrollElement;
	if (!r) return;
	let i = e.targetWindow;
	if (!i) return;
	let a = e.options.useScrollendEvent && Me, o = 0, s = a ? null : Oe(i, () => t(o, !1), e.options.isScrollingResetDelay), c = (e) => () => {
		o = n(r), s?.(), t(o, e);
	}, l = c(!0), u = c(!1);
	return r.addEventListener("scroll", l, Y), a && r.addEventListener("scrollend", u, Y), () => {
		r.removeEventListener("scroll", l), a && r.removeEventListener("scrollend", u);
	};
}, Pe = (e, t) => Ne(e, t, (t) => {
	let { horizontal: n, isRtl: r } = e.options;
	return n ? t.scrollLeft * (r && -1 || 1) : t.scrollTop;
}), Fe = (e, t, n) => {
	if (n.options.useCachedMeasurements) {
		let t = n.indexFromElement(e), r = n.options.getItemKey(t);
		return n.itemSizeCache.get(r) ?? n.options.estimateSize(t);
	}
	if (t?.borderBoxSize) {
		let e = t.borderBoxSize[0];
		if (e) return Math.round(e[n.options.horizontal ? "inlineSize" : "blockSize"]);
	}
	if (!t) {
		let t = n.indexFromElement(e), r = n.options.getItemKey(t), i = n.itemSizeCache.get(r);
		if (i !== void 0) return i;
	}
	return e[n.options.horizontal ? "offsetWidth" : "offsetHeight"];
}, Ie = (e, { adjustments: t = 0, behavior: n }, r) => {
	var i, a;
	(a = (i = r.scrollElement)?.scrollTo) == null || a.call(i, {
		[r.options.horizontal ? "left" : "top"]: e + t,
		behavior: n
	});
}, Le = class {
	constructor(e) {
		this.unsubs = [], this.scrollElement = null, this.targetWindow = null, this.isScrolling = !1, this.scrollState = null, this.measurementsCache = [], this._flatMeasurements = null, this.itemSizeCache = /* @__PURE__ */ new Map(), this.itemSizeCacheVersion = 0, this.laneAssignments = /* @__PURE__ */ new Map(), this.pendingMin = null, this.prevLanes = void 0, this.lanesChangedFlag = !1, this.lanesSettling = !1, this.pendingScrollAnchor = null, this.scrollRect = null, this.scrollOffset = null, this.scrollDirection = null, this.scrollAdjustments = 0, this._iosDeferredAdjustment = 0, this._iosTouching = !1, this._iosJustTouchEnded = !1, this._iosTouchEndTimerId = null, this._intendedScrollOffset = null, this.elementsCache = /* @__PURE__ */ new Map(), this.now = () => {
			var e;
			return ((e = this.targetWindow?.performance)?.now)?.call(e) ?? Date.now();
		}, this.observer = /* @__PURE__ */ (() => {
			let e = null, t = () => e || (!this.targetWindow || !this.targetWindow.ResizeObserver ? null : e = new this.targetWindow.ResizeObserver((e) => {
				e.forEach((e) => {
					let t = () => {
						let t = e.target, n = this.indexFromElement(t);
						if (!t.isConnected) {
							this.observer.unobserve(t);
							for (let [e, n] of this.elementsCache) if (n === t) {
								this.elementsCache.delete(e);
								break;
							}
							return;
						}
						this.shouldMeasureDuringScroll(n) && this.resizeItem(n, this.options.measureElement(t, e, this));
					};
					this.options.useAnimationFrameWithResizeObserver ? requestAnimationFrame(t) : t();
				});
			}));
			return {
				disconnect: () => {
					var n;
					(n = t()) == null || n.disconnect(), e = null;
				},
				observe: (e) => t()?.observe(e, { box: "border-box" }),
				unobserve: (e) => t()?.unobserve(e)
			};
		})(), this.range = null, this.setOptions = (e) => {
			let t = {
				debug: !1,
				initialOffset: 0,
				overscan: 1,
				paddingStart: 0,
				paddingEnd: 0,
				scrollPaddingStart: 0,
				scrollPaddingEnd: 0,
				horizontal: !1,
				getItemKey: ke,
				rangeExtractor: Ae,
				onChange: () => {},
				measureElement: Fe,
				initialRect: {
					width: 0,
					height: 0
				},
				scrollMargin: 0,
				gap: 0,
				indexAttribute: "data-index",
				initialMeasurementsCache: [],
				lanes: 1,
				anchorTo: "start",
				followOnAppend: !1,
				scrollEndThreshold: 1,
				isScrollingResetDelay: 150,
				enabled: !0,
				isRtl: !1,
				useScrollendEvent: !1,
				useAnimationFrameWithResizeObserver: !1,
				laneAssignmentMode: "estimate",
				useCachedMeasurements: !1
			};
			for (let n in e) {
				let r = e[n];
				r !== void 0 && (t[n] = r);
			}
			let n = this.options, r = null, i = null, a = !1;
			if (n !== void 0 && n.enabled && t.enabled && t.anchorTo === "end" && this.scrollElement !== null) {
				let e = n.count, o = t.count, s = this.getMeasurements(), c = e > 0 ? s[0]?.key ?? n.getItemKey(0) : null, l = e > 0 ? s[e - 1]?.key ?? n.getItemKey(e - 1) : null;
				if (o !== e || e > 0 && o > 0 && (t.getItemKey(0) !== c || t.getItemKey(o - 1) !== l)) {
					a = !0;
					let c = e > 0 ? this.getVirtualItemForOffset(this.getScrollOffset()) ?? s[0] : null;
					c && (r = [c.key, this.getScrollOffset() - c.start]);
					let u = t.followOnAppend === !0 ? "auto" : t.followOnAppend || null;
					u && o > e && this.isAtEnd(n.scrollEndThreshold) && (e === 0 || t.getItemKey(o - 1) !== l) && (i = u);
				}
			}
			this.options = t, a && (this.pendingMin = 0, this.itemSizeCacheVersion++);
			let o = !1, s = 0;
			if (r && this.scrollOffset !== null) {
				let [e, t] = r, n = this.getMeasurements(), { count: i, getItemKey: a } = this.options, c = 0;
				for (; c < i && a(c) !== e;) c++;
				if (c < i) {
					let e = n[c];
					if (e) {
						let n = Math.max(0, e.start + t);
						n !== this.scrollOffset && (s = n - this.scrollOffset, this.scrollOffset = n, o = !0);
					}
				}
			}
			(o || i) && (this.pendingScrollAnchor = [
				o ? r[0] : null,
				o ? r[1] : 0,
				i,
				s
			]);
		}, this.notify = (e) => {
			var t, n;
			(n = (t = this.options).onChange) == null || n.call(t, this, e);
		}, this.maybeNotify = W(() => (this.calculateRange(), [
			this.isScrolling,
			this.range ? this.range.startIndex : null,
			this.range ? this.range.endIndex : null
		]), (e) => {
			this.notify(e);
		}, {
			key: !1,
			debug: () => this.options.debug,
			initialDeps: [
				this.isScrolling,
				this.range ? this.range.startIndex : null,
				this.range ? this.range.endIndex : null
			]
		}), this.cleanup = () => {
			this.unsubs.filter(Boolean).forEach((e) => e()), this.unsubs = [], this.observer.disconnect(), this.rafId != null && this.targetWindow && (this.targetWindow.cancelAnimationFrame(this.rafId), this.rafId = null), this.scrollState = null, this._iosDeferredAdjustment = 0, this._iosTouching = !1, this._iosJustTouchEnded = !1, this.scrollElement = null, this.targetWindow = null;
		}, this._didMount = () => () => {
			this.cleanup();
		}, this._willUpdate = () => {
			let e = this.options.enabled ? this.options.getScrollElement() : null;
			if (this.scrollElement !== e) {
				if (this.cleanup(), !e) {
					this.maybeNotify();
					return;
				}
				if (this.scrollElement = e, this.targetWindow = this.scrollElement && "ownerDocument" in this.scrollElement ? this.scrollElement.ownerDocument.defaultView : this.scrollElement?.window ?? null, this.elementsCache.forEach((e) => {
					this.observer.observe(e);
				}), this.unsubs.push(this.options.observeElementRect(this, (e) => {
					this.scrollRect = e, this.maybeNotify();
				})), this.unsubs.push(this.options.observeElementOffset(this, (e, t) => {
					if (t && this._intendedScrollOffset === null && e === this.scrollOffset) return;
					this._intendedScrollOffset !== null && Math.abs(e - this._intendedScrollOffset) < 1.5 && (e = this._intendedScrollOffset), this._intendedScrollOffset = null, this.scrollAdjustments = 0;
					let n = this.getScrollOffset();
					this.scrollDirection = t ? n === e ? this.scrollDirection : n < e ? "forward" : "backward" : null, this.scrollOffset = e, this.isScrolling = t, this._flushIosDeferredIfReady(), this.scrollState && this.scheduleScrollReconcile(), this.maybeNotify();
				})), "addEventListener" in this.scrollElement) {
					let e = this.scrollElement, t = () => {
						this._iosTouching = !0, this._iosJustTouchEnded = !1, this._iosTouchEndTimerId !== null && this.targetWindow != null && (this.targetWindow.clearTimeout(this._iosTouchEndTimerId), this._iosTouchEndTimerId = null);
					}, n = () => {
						this._iosTouching = !1, !(!q() || this.targetWindow == null) && (this._iosJustTouchEnded = !0, this._iosTouchEndTimerId = this.targetWindow.setTimeout(() => {
							this._iosJustTouchEnded = !1, this._iosTouchEndTimerId = null, this._flushIosDeferredIfReady();
						}, 150));
					};
					e.addEventListener("touchstart", t, Y), e.addEventListener("touchend", n, Y), this.unsubs.push(() => {
						e.removeEventListener("touchstart", t), e.removeEventListener("touchend", n), this._iosTouchEndTimerId !== null && this.targetWindow != null && (this.targetWindow.clearTimeout(this._iosTouchEndTimerId), this._iosTouchEndTimerId = null);
					});
				}
				this._scrollToOffset(this.getScrollOffset(), {
					adjustments: void 0,
					behavior: void 0
				});
			}
			let t = this.pendingScrollAnchor;
			if (this.pendingScrollAnchor = null, t && this.scrollElement && this.options.enabled) {
				let [e, n, r, i] = t;
				e !== null && !r && (q() && (this.isScrolling || this._iosTouching || this._iosJustTouchEnded) ? i !== 0 && (this._iosDeferredAdjustment += i) : this._scrollToOffset(this.getScrollOffset(), {
					adjustments: void 0,
					behavior: void 0
				})), r && this.scrollToEnd({ behavior: r });
			}
		}, this._flushIosDeferredIfReady = () => {
			if (this._iosDeferredAdjustment === 0 || this.isScrolling || this._iosTouching || this._iosJustTouchEnded) return;
			let e = this.getScrollOffset(), t = this.getMaxScrollOffset();
			if (e < 0 || e > t) return;
			if (this._iosDeferredAdjustment < 0 && e >= t - 1) {
				this._iosDeferredAdjustment = 0;
				return;
			}
			let n = this._iosDeferredAdjustment;
			this._iosDeferredAdjustment = 0, this._scrollToOffset(e, {
				adjustments: this.scrollAdjustments += n,
				behavior: void 0
			});
		}, this.rafId = null, this.getSize = () => this.options.enabled ? (this.scrollRect = this.scrollRect ?? this.options.initialRect, this.scrollRect[this.options.horizontal ? "width" : "height"]) : (this.scrollRect = null, 0), this.getScrollOffset = () => this.options.enabled ? (this.scrollOffset = this.scrollOffset ?? (typeof this.options.initialOffset == "function" ? this.options.initialOffset() : this.options.initialOffset), this.scrollOffset) : (this.scrollOffset = null, 0), this.getMeasurementOptions = W(() => [
			this.options.count,
			this.options.paddingStart,
			this.options.scrollMargin,
			this.options.getItemKey,
			this.options.enabled,
			this.options.lanes,
			this.options.laneAssignmentMode,
			this.options.gap
		], (e, t, n, r, i, a, o, s) => (this.prevLanes !== void 0 && this.prevLanes !== a && (this.lanesChangedFlag = !0), this.prevLanes = a, this.pendingMin = null, {
			count: e,
			paddingStart: t,
			scrollMargin: n,
			getItemKey: r,
			enabled: i,
			lanes: a,
			laneAssignmentMode: o,
			gap: s
		}), { key: !1 }), this.getMeasurements = W(() => [this.getMeasurementOptions(), this.itemSizeCacheVersion], ({ count: e, paddingStart: t, scrollMargin: n, getItemKey: r, enabled: i, lanes: a, laneAssignmentMode: o, gap: s }, c) => {
			let l = this.itemSizeCache;
			if (!i) return this.measurementsCache = [], this.itemSizeCache.clear(), this.laneAssignments.clear(), [];
			if (this.laneAssignments.size > e) for (let t of this.laneAssignments.keys()) t >= e && this.laneAssignments.delete(t);
			this.lanesChangedFlag && (this.lanesChangedFlag = !1, this.lanesSettling = !0, this.measurementsCache = [], this.itemSizeCache.clear(), this.laneAssignments.clear(), this.pendingMin = null), this.measurementsCache.length === 0 && !this.lanesSettling && (this.measurementsCache = this.options.initialMeasurementsCache, this.measurementsCache.forEach((e) => {
				this.itemSizeCache.set(e.key, e.size);
			}));
			let u = this.lanesSettling ? 0 : this.pendingMin ?? 0;
			if (this.pendingMin = null, this.lanesSettling && this.measurementsCache.length === e && (this.lanesSettling = !1), a === 1) {
				let i = e * 2, a = this._flatMeasurements;
				if (!a || a.length < i) {
					let e = new Float64Array(i);
					a && u > 0 && e.set(a.subarray(0, u * 2)), a = e, this._flatMeasurements = a;
				}
				let o;
				if (u === 0) o = t + n;
				else {
					let e = u - 1;
					o = a[e * 2] + a[e * 2 + 1] + s;
				}
				for (let t = u; t < e; t++) {
					let e = r(t), n = l.get(e), i = typeof n == "number" ? n : this.options.estimateSize(t);
					a[t * 2] = o, a[t * 2 + 1] = i, o += i + s;
				}
				let c = Ee(e, a, r);
				return this.measurementsCache = c, c;
			}
			let d = this.measurementsCache.slice(0, u), f = Array(a).fill(void 0), p = new Float64Array(a), m = 0;
			for (let e = 0; e < u; e++) {
				let t = d[e];
				t && (f[t.lane] === void 0 && m++, f[t.lane] = e, p[t.lane] = t.end);
			}
			for (let i = u; i < e; i++) {
				let e = r(i), c = this.laneAssignments.get(i), u, h, g = o === "estimate" || l.has(e);
				if (c !== void 0 && this.options.lanes > 1) {
					u = c;
					let e = f[u], r = e === void 0 ? void 0 : d[e];
					h = r ? r.end + s : t + n;
				} else if (m === a) {
					let e = 0, t = p[0], n = f[0];
					for (let r = 1; r < a; r++) {
						let i = p[r];
						(i < t || i === t && f[r] < n) && (e = r, t = i, n = f[r]);
					}
					u = e, h = t + s, g && this.laneAssignments.set(i, u);
				} else u = i % this.options.lanes, h = t + n, g && this.laneAssignments.set(i, u);
				let _ = l.get(e), v = typeof _ == "number" ? _ : this.options.estimateSize(i), y = h + v;
				d[i] = {
					index: i,
					start: h,
					size: v,
					end: y,
					key: e,
					lane: u
				}, f[u] === void 0 && m++, f[u] = i, p[u] = y;
			}
			return this.measurementsCache = d, d;
		}, {
			key: !1,
			debug: () => this.options.debug
		}), this.calculateRange = W(() => [
			this.getMeasurements(),
			this.getSize(),
			this.getScrollOffset(),
			this.options.lanes
		], (e, t, n, r) => e.length === 0 || t === 0 ? (this.range = null, null) : (this.range = ze(e, t, n, r, r === 1 && this._flatMeasurements != null ? this._flatMeasurements : null), this.range), {
			key: !1,
			debug: () => this.options.debug
		}), this.getVirtualIndexes = W(() => {
			let e = null, t = null, n = this.calculateRange();
			return n && (e = n.startIndex, t = n.endIndex), this.maybeNotify.updateDeps([
				this.isScrolling,
				e,
				t
			]), [
				this.options.rangeExtractor,
				this.options.overscan,
				this.options.count,
				e,
				t
			];
		}, (e, t, n, r, i) => r === null || i === null ? [] : e({
			startIndex: r,
			endIndex: i,
			overscan: t,
			count: n
		}), {
			key: !1,
			debug: () => this.options.debug
		}), this.indexFromElement = (e) => {
			let t = this.options.indexAttribute, n = e.getAttribute(t);
			return n ? parseInt(n, 10) : (console.warn(`Missing attribute name '${t}={index}' on measured element.`), -1);
		}, this.shouldMeasureDuringScroll = (e) => {
			if (!this.scrollState || this.scrollState.behavior !== "smooth") return !0;
			let t = this.scrollState.index ?? this.getVirtualItemForOffset(this.scrollState.lastTargetOffset)?.index;
			if (t !== void 0 && this.range) {
				let n = Math.max(this.options.overscan, Math.ceil((this.range.endIndex - this.range.startIndex) / 2)), r = Math.max(0, t - n), i = Math.min(this.options.count - 1, t + n);
				return e >= r && e <= i;
			}
			return !0;
		}, this.measureElement = (e) => {
			if (!e) {
				this.elementsCache.forEach((e, t) => {
					e.isConnected || (this.observer.unobserve(e), this.elementsCache.delete(t));
				});
				return;
			}
			let t = this.indexFromElement(e), n = this.options.getItemKey(t), r = this.elementsCache.get(n);
			r !== e && (r && this.observer.unobserve(r), this.observer.observe(e), this.elementsCache.set(n, e)), (!this.isScrolling || this.scrollState) && this.shouldMeasureDuringScroll(t) && this.resizeItem(t, this.options.measureElement(e, void 0, this));
		}, this.resizeItem = (e, t) => {
			if (e < 0 || e >= this.options.count) return;
			let n, r, i, a = this._flatMeasurements;
			if (this.options.lanes === 1 && a !== null) i = this.options.getItemKey(e), r = a[e * 2], n = a[e * 2 + 1];
			else {
				let t = this.measurementsCache[e];
				if (!t) return;
				i = t.key, r = t.start, n = t.size;
			}
			let o = this.itemSizeCache.get(i) ?? n, s = t - o;
			if (s !== 0) {
				let a = this.options.anchorTo === "end" && this.scrollState?.behavior !== "smooth" && this.getVirtualDistanceFromEnd() <= this.options.scrollEndThreshold, c = a ? this.getTotalSize() : 0, l = this.getScrollOffset() + this.scrollAdjustments, u = this.itemSizeCache.has(i) ? r + o <= l && this.scrollDirection !== "backward" : r < l, d = this.scrollState?.behavior !== "smooth" && (this.shouldAdjustScrollPositionOnItemSizeChange === void 0 ? u : this.shouldAdjustScrollPositionOnItemSizeChange(this.measurementsCache[e] ?? {
					index: e,
					key: i,
					start: r,
					size: n,
					end: r + n,
					lane: 0
				}, s, this));
				(this.pendingMin === null || e < this.pendingMin) && (this.pendingMin = e), this.itemSizeCache.set(i, t), this.itemSizeCacheVersion++;
				let f = !1;
				a ? f = this.applyScrollAdjustment(this.getTotalSize() - c) : d && (f = this.applyScrollAdjustment(s)), this.notify(f);
			}
		}, this.getVirtualItems = W(() => [this.getVirtualIndexes(), this.getMeasurements()], (e, t) => {
			let n = [];
			for (let r = 0, i = e.length; r < i; r++) {
				let i = t[e[r]];
				n.push(i);
			}
			return n;
		}, {
			key: !1,
			debug: () => this.options.debug
		}), this.getVirtualItemForOffset = (e) => {
			let t = this.getMeasurements();
			if (t.length === 0) return;
			let n = this._flatMeasurements, r = this.options.lanes === 1 && n != null;
			return G(t[X(0, t.length - 1, r ? (e) => n[e * 2] : (e) => G(t[e]).start, e)]);
		}, this.getMaxScrollOffset = () => {
			if (!this.scrollElement) return 0;
			if ("scrollHeight" in this.scrollElement) return this.options.horizontal ? this.scrollElement.scrollWidth - this.scrollElement.clientWidth : this.scrollElement.scrollHeight - this.scrollElement.clientHeight;
			{
				let e = this.scrollElement.document.documentElement;
				return this.options.horizontal ? e.scrollWidth - this.scrollElement.innerWidth : e.scrollHeight - this.scrollElement.innerHeight;
			}
		}, this.getVirtualDistanceFromEnd = () => Math.max(this.getTotalSize() - this.getSize() - this.getScrollOffset(), 0), this.getDistanceFromEnd = () => Math.max(this.getMaxScrollOffset() - this.getScrollOffset(), 0), this.isAtEnd = (e = this.options.scrollEndThreshold) => this.getDistanceFromEnd() <= e, this.getOffsetForAlignment = (e, t, n = 0) => {
			if (!this.scrollElement) return 0;
			let r = this.getSize(), i = this.getScrollOffset();
			t === "auto" && (t = e >= i + r ? "end" : "start"), t === "center" ? e += (n - r) / 2 : t === "end" && (e -= r);
			let a = this.getMaxScrollOffset();
			return Math.max(Math.min(a, e), 0);
		}, this.getOffsetForIndex = (e, t = "auto") => {
			e = Math.max(0, Math.min(e, this.options.count - 1));
			let n = this.getSize(), r = this.getScrollOffset(), i = this.measurementsCache[e];
			if (!i) return;
			if (t === "auto") if (i.end >= r + n - this.options.scrollPaddingEnd) t = "end";
			else if (i.start <= r + this.options.scrollPaddingStart) t = "start";
			else return [r, t];
			if (t === "end" && e === this.options.count - 1) return [this.getMaxScrollOffset(), t];
			let a = t === "end" ? i.end + this.options.scrollPaddingEnd : i.start - this.options.scrollPaddingStart;
			return [this.getOffsetForAlignment(a, t, i.size), t];
		}, this.scrollToOffset = (e, { align: t = "start", behavior: n = "auto" } = {}) => {
			this._iosDeferredAdjustment = 0;
			let r = this.getOffsetForAlignment(e, t), i = this.now();
			this.scrollState = {
				index: null,
				align: t,
				behavior: n,
				startedAt: i,
				lastTargetOffset: r,
				stableFrames: 0
			}, this._scrollToOffset(r, {
				adjustments: void 0,
				behavior: n
			}), this.scheduleScrollReconcile();
		}, this.scrollToIndex = (e, { align: t = "auto", behavior: n = "auto" } = {}) => {
			this._iosDeferredAdjustment = 0, e = Math.max(0, Math.min(e, this.options.count - 1));
			let r = this.getOffsetForIndex(e, t);
			if (!r) return;
			let [i, a] = r, o = this.now();
			this.scrollState = {
				index: e,
				align: a,
				behavior: n,
				startedAt: o,
				lastTargetOffset: i,
				stableFrames: 0
			}, this._scrollToOffset(i, {
				adjustments: void 0,
				behavior: n
			}), this.scheduleScrollReconcile();
		}, this.scrollBy = (e, { behavior: t = "auto" } = {}) => {
			let n = this.getScrollOffset() + e, r = this.now();
			this.scrollState = {
				index: null,
				align: "start",
				behavior: t,
				startedAt: r,
				lastTargetOffset: n,
				stableFrames: 0
			}, this._scrollToOffset(n, {
				adjustments: void 0,
				behavior: t
			}), this.scheduleScrollReconcile();
		}, this.scrollToEnd = ({ behavior: e = "auto" } = {}) => {
			if (this.options.count > 0) {
				this.scrollToIndex(this.options.count - 1, {
					align: "end",
					behavior: e
				});
				return;
			}
			this.scrollToOffset(Math.max(this.getTotalSize() - this.getSize(), 0), { behavior: e });
		}, this.getTotalSize = () => {
			let e = this.getMeasurements(), t;
			if (e.length === 0) t = this.options.paddingStart;
			else if (this.options.lanes === 1) {
				let n = e.length - 1, r = this._flatMeasurements;
				t = r == null ? e[n]?.end ?? 0 : r[n * 2] + r[n * 2 + 1];
			} else {
				let n = Array(this.options.lanes).fill(null), r = e.length - 1;
				for (; r >= 0 && n.some((e) => e === null);) {
					let t = e[r];
					n[t.lane] === null && (n[t.lane] = t.end), r--;
				}
				t = Math.max(...n.filter((e) => e !== null));
			}
			return Math.max(t - this.options.scrollMargin + this.options.paddingEnd, 0);
		}, this.takeSnapshot = () => {
			let e = [];
			if (this.itemSizeCache.size === 0) return e;
			let t = this.getMeasurements();
			for (let n of t) n && this.itemSizeCache.has(n.key) && e.push({
				index: n.index,
				key: n.key,
				start: n.start,
				size: n.size,
				end: n.end,
				lane: n.lane
			});
			return e;
		}, this._scrollToOffset = (e, { adjustments: t, behavior: n }) => {
			this._intendedScrollOffset = e + (t ?? 0), this.options.scrollToFn(e, {
				behavior: n,
				adjustments: t
			}, this);
		}, this.measure = () => {
			this.pendingMin = null, this.itemSizeCache.clear(), this.laneAssignments.clear(), this.itemSizeCacheVersion++, this.notify(!1);
		}, this.setOptions(e);
	}
	applyScrollAdjustment(e, t) {
		return e === 0 ? !1 : q() && (this.isScrolling || this._iosTouching || this._iosJustTouchEnded) ? (this._iosDeferredAdjustment += e, !1) : (this._scrollToOffset(this.getScrollOffset(), {
			adjustments: this.scrollAdjustments += e,
			behavior: t
		}), this.scrollOffset !== null && (this.scrollOffset += this.scrollAdjustments, this.scrollOffset < 0 && (this.scrollOffset = 0), this.scrollAdjustments = 0), !0);
	}
	scheduleScrollReconcile() {
		if (!this.targetWindow) {
			this.scrollState = null;
			return;
		}
		this.rafId ??= this.targetWindow.requestAnimationFrame(() => {
			this.rafId = null, this.reconcileScroll();
		});
	}
	reconcileScroll() {
		if (!this.scrollState || !this.scrollElement) return;
		if (this.now() - this.scrollState.startedAt > 5e3) {
			this.scrollState = null;
			return;
		}
		let e = this.scrollState.index == null ? void 0 : this.getOffsetForIndex(this.scrollState.index, this.scrollState.align), t = e ? e[0] : this.scrollState.lastTargetOffset, n = t !== this.scrollState.lastTargetOffset;
		if (!n && De(t, this.getScrollOffset())) {
			if (this.scrollState.stableFrames++, this.scrollState.stableFrames >= 1) {
				this.getScrollOffset() !== t && this._scrollToOffset(t, {
					adjustments: void 0,
					behavior: "auto"
				}), this.scrollState = null;
				return;
			}
		} else if (this.scrollState.stableFrames = 0, n) {
			let e = this.getSize() || 600, n = Math.abs(t - this.getScrollOffset()), r = this.scrollState.behavior === "smooth" && n > e;
			this.scrollState.lastTargetOffset = t, r || (this.scrollState.behavior = "auto"), this._scrollToOffset(t, {
				adjustments: void 0,
				behavior: r ? "smooth" : "auto"
			});
		}
		this.scheduleScrollReconcile();
	}
}, X = (e, t, n, r) => {
	for (; e <= t;) {
		let i = (e + t) / 2 | 0, a = n(i);
		if (a < r) e = i + 1;
		else if (a > r) t = i - 1;
		else return i;
	}
	return e > 0 ? e - 1 : 0;
};
function Re(e, t, n) {
	let r = 0;
	for (; r <= t;) {
		let i = (r + t) / 2 | 0, a = e[i * 2];
		if (a < n) r = i + 1;
		else if (a > n) t = i - 1;
		else return i;
	}
	return r > 0 ? r - 1 : 0;
}
function ze(e, t, n, r, i) {
	let a = e.length - 1;
	if (e.length <= r) return {
		startIndex: 0,
		endIndex: a
	};
	if (r === 1 && i !== null) {
		let e = Re(i, a, n), r = e, o = n + t;
		for (; r < a && i[r * 2] + i[r * 2 + 1] < o;) r++;
		return {
			startIndex: e,
			endIndex: r
		};
	}
	let o = X(0, a, (t) => e[t].start, n), s = o;
	if (r === 1) for (; s < a && e[s].end < n + t;) s++;
	else if (r > 1) {
		let i = Array(r).fill(0);
		for (; s < a && i.some((e) => e < n + t);) {
			let t = e[s];
			i[t.lane] = t.end, s++;
		}
		let c = Array(r).fill(n + t);
		for (; o >= 0 && c.some((e) => e >= n);) {
			let t = e[o];
			c[t.lane] = t.start, o--;
		}
		o = Math.max(0, o - o % r), s = Math.min(a, s + (r - 1 - s % r));
	}
	return {
		startIndex: o,
		endIndex: s
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@tanstack+vue-virtual@3.13.35_vue@3.5.40_typescript@6.0.3_/node_modules/@tanstack/vue-virtual/dist/esm/index.js
function Be(t) {
	let n = new Le(y(t)), r = _(n), i = n._didMount();
	return s(() => y(t).getScrollElement(), (e) => {
		e && n._willUpdate();
	}, { immediate: !0 }), s(() => y(t), (e) => {
		n.setOptions({
			...e,
			onChange: (t, n) => {
				var i;
				v(r), (i = e.onChange) == null || i.call(e, t, n);
			}
		}), n._willUpdate(), v(r);
	}, { immediate: !0 }), e(i), r;
}
function Ve(e) {
	return Be(h(() => ({
		observeElementRect: je,
		observeElementOffset: Pe,
		scrollToFn: Ie,
		...y(e)
	})));
}
//#endregion
//#region src/ui/components/VirtualList.vue?vue&type=script&setup=true&lang.ts
var He = ["aria-label"], Ue = /* @__PURE__ */ t({
	__name: "VirtualList",
	props: {
		items: {},
		itemSize: {},
		height: {},
		overscan: { default: 6 },
		getKey: {
			type: Function,
			default: void 0
		},
		ariaLabel: { default: void 0 }
	},
	setup(e) {
		let t = e, r = x(null), a = Ve(h(() => ({
			count: t.items.length,
			getScrollElement: () => r.value,
			estimateSize: () => t.itemSize,
			overscan: t.overscan,
			getItemKey: (e) => {
				let n = t.items[e];
				return t.getKey && n !== void 0 ? t.getKey(n, e) : e;
			}
		}))), s = h(() => a.value.getVirtualItems()), c = h(() => a.value.getTotalSize());
		return (t, a) => (n(), C("div", {
			ref_key: "scroll_parent",
			ref: r,
			class: "iw-virtual-list",
			style: m({ height: e.height }),
			role: "list",
			"aria-label": e.ariaLabel
		}, [f("div", {
			class: "iw-virtual-sizer",
			style: m({ height: `${c.value}px` })
		}, [(n(!0), C(u, null, i(s.value, (r) => (n(), C("div", {
			key: String(r.key),
			role: "listitem",
			class: "iw-virtual-item",
			style: m({
				height: `${r.size}px`,
				transform: `translateY(${r.start}px)`
			})
		}, [o(t.$slots, "default", {
			item: e.items[r.index],
			index: r.index
		})], 4))), 128))], 4)], 12, He));
	}
});
//#endregion
//#region src/ui/views/diagnostics/timeline_labels.ts
function We(e, t) {
	switch (t) {
		case "generation.queued": return e("diagnostics.task_timeline.events.queued");
		case "generation.preparing": return e("diagnostics.task_timeline.events.preparing");
		case "generation.submitting": return e("diagnostics.task_timeline.events.submitting");
		case "generation.running": return e("diagnostics.task_timeline.events.running");
		case "generation.completed": return e("diagnostics.task_timeline.events.completed");
		case "generation.failed": return e("diagnostics.task_timeline.events.failed");
		case "generation.cancelled": return e("diagnostics.task_timeline.events.cancelled");
		case "generation.attached": return e("diagnostics.task_timeline.events.attached");
		case "generation.orphaned": return e("diagnostics.task_timeline.events.orphaned");
		case "analysis.tools.ok": return e("diagnostics.task_timeline.events.tools_ok");
		case "analysis.tools.fallback": return e("diagnostics.task_timeline.events.tools_fallback");
		case "analysis.tools.failed": return e("diagnostics.task_timeline.events.tools_failed");
		case "analysis.json_schema.ok": return e("diagnostics.task_timeline.events.json_ok");
		case "analysis.json_schema.failed": return e("diagnostics.task_timeline.events.json_failed");
		default: return t;
	}
}
function Ge(e, t) {
	let n = We(e, t.event_code);
	return t.error_code === null ? n : `${n}${e("diagnostics.task_timeline.error_separator")}${oe(e, t.error_code)}`;
}
function Z(e, t) {
	switch (t) {
		case "generation": return e("diagnostics.task_timeline.modules.generation");
		case "analysis": return e("diagnostics.task_timeline.modules.analysis");
		default: return t;
	}
}
//#endregion
//#region src/ui/views/diagnostics/TaskTimeline.vue?vue&type=script&setup=true&lang.ts
var Ke = {
	key: 0,
	class: "iw-badge iw-badge--pill iw-num tc-tabular-nums"
}, qe = {
	key: 0,
	class: "iw-toolbar"
}, Je = { class: "max-w-full overflow-x-auto" }, Ye = { class: "min-w-[150px]" }, Xe = { class: "flex flex-col overflow-hidden rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)]" }, Ze = {
	key: 0,
	class: "grid grid-cols-[minmax(68px,0.75fr)_minmax(140px,2fr)_minmax(90px,1fr)_minmax(110px,1.2fr)] max-[820px]:grid-cols-[62px_minmax(0,1fr)_auto] max-[820px]:gap-2 items-center gap-3 border-b border-[var(--iw-hairline)] bg-[var(--iw-raised)] px-3 py-2 text-[12px] font-semibold text-[var(--iw-text-muted)]",
	"data-testid": "timeline-header"
}, Qe = { class: "truncate" }, $e = { class: "truncate" }, et = { class: "truncate max-[820px]:hidden" }, tt = { class: "truncate" }, nt = {
	key: 0,
	class: "grid h-11 grid-cols-[minmax(68px,0.75fr)_minmax(140px,2fr)_minmax(90px,1fr)_minmax(110px,1.2fr)] max-[820px]:grid-cols-[62px_minmax(0,1fr)_auto] max-[820px]:gap-2 items-center gap-3 border-b border-[var(--iw-hairline)] px-3 text-[12.5px]",
	"data-testid": "timeline-row"
}, rt = { class: "iw-mono tc-tabular-nums truncate text-[var(--iw-text-muted)]" }, it = ["title"], at = { class: "truncate max-[820px]:hidden text-[var(--iw-text-secondary)]" }, ot = { class: "truncate text-[var(--iw-text-secondary)]" }, st = 44, ct = "320px", Q = "all", lt = /* @__PURE__ */ t({
	__name: "TaskTimeline",
	props: { entries: {} },
	setup(e) {
		let t = e, { t: i, d: a } = p(), o = x("all"), s = x(Q), u = h(() => [
			{
				value: "all",
				label: i("diagnostics.task_timeline.filter_all")
			},
			{
				value: "success",
				label: i("diagnostics.task_timeline.filter_success")
			},
			{
				value: "error",
				label: i("diagnostics.task_timeline.filter_error")
			}
		]), m = h(() => {
			let e = [...new Set(t.entries.map((e) => e.module_id))].sort((e, t) => e.localeCompare(t));
			return [{
				value: Q,
				label: i("diagnostics.task_timeline.module_all")
			}, ...e.map((e) => ({
				value: e,
				label: Z(i, e)
			}))];
		}), g = h(() => t.entries.filter((e) => !(o.value === "error" && e.error_code === null || o.value === "success" && e.error_code !== null || s.value !== Q && e.module_id !== s.value))), _ = h(() => g.value.length === 0 ? "empty" : "ready");
		function v(e) {
			(e === "all" || e === "success" || e === "error") && (o.value = e);
		}
		function b(e) {
			return e.error_code === null ? e.event_code : `${e.event_code} · ${i("diagnostics.task_timeline.error_code_label")}: ${e.error_code}`;
		}
		function T(e) {
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : a(t, "short_time");
		}
		return (t, a) => (n(), d(P, {
			title: y(i)("diagnostics.task_timeline.title"),
			"data-testid": "task-timeline"
		}, {
			"header-action": r(() => [e.entries.length > 0 ? (n(), C("span", Ke, S(y(i)("diagnostics.task_timeline.count_label", g.value.length)), 1)) : c("", !0)]),
			default: r(() => [e.entries.length > 0 ? (n(), C("div", qe, [f("div", Je, [w(se, {
				"model-value": o.value,
				options: u.value,
				label: y(i)("diagnostics.task_timeline.title"),
				"onUpdate:modelValue": v
			}, null, 8, [
				"model-value",
				"options",
				"label"
			])]), f("div", Ye, [w(O, {
				modelValue: s.value,
				"onUpdate:modelValue": a[0] ||= (e) => s.value = e,
				options: m.value,
				placeholder: y(i)("diagnostics.task_timeline.module_all"),
				"aria-label": y(i)("diagnostics.task_timeline.module_filter_label"),
				size: "sm"
			}, null, 8, [
				"modelValue",
				"options",
				"placeholder",
				"aria-label"
			])])])) : c("", !0), w(k, {
				status: _.value,
				"empty-message": y(i)("diagnostics.task_timeline.empty_description"),
				"min-height": "80px"
			}, {
				default: r(() => [f("div", Xe, [g.value.length > 0 ? (n(), C("div", Ze, [
					f("span", Qe, S(y(i)("diagnostics.task_timeline.time_label")), 1),
					f("span", $e, S(y(i)("diagnostics.task_timeline.event_label")), 1),
					f("span", et, S(y(i)("diagnostics.task_timeline.module_label")), 1),
					f("span", tt, S(y(i)("diagnostics.task_timeline.provider_label")), 1)
				])) : c("", !0), w(Ue, {
					items: g.value,
					"item-size": st,
					height: ct,
					"aria-label": y(i)("diagnostics.task_timeline.title"),
					"get-key": (e) => e.event_id
				}, {
					default: r(({ item: e }) => [e ? (n(), C("div", nt, [
						f("span", rt, S(T(e.occurred_at)), 1),
						f("span", {
							class: l(["line-clamp-2 leading-4", e.error_code ? "text-[var(--iw-error)]" : "text-[var(--iw-text)]"]),
							title: b(e)
						}, S(y(Ge)(y(i), e)), 11, it),
						f("span", at, S(y(Z)(y(i), e.module_id)), 1),
						f("span", ot, S(e.provider_id ? y(ie)(y(i), e.provider_id) : ""), 1)
					])) : c("", !0)]),
					_: 1
				}, 8, [
					"items",
					"aria-label",
					"get-key"
				])])]),
				_: 1
			}, 8, ["status", "empty-message"])]),
			_: 1
		}, 8, ["title"]));
	}
}), ut = {
	class: "iw-stack",
	"data-testid": "diagnostics-view"
}, dt = { class: "iw-grid-2" }, ft = { class: "iw-badge iw-badge--success iw-badge--pill" }, $ = { class: "iw-toolbar" }, pt = {
	key: 0,
	class: "text-[13px] text-[var(--iw-success)]",
	"data-testid": "support-bundle-summary"
}, mt = {
	key: 1,
	class: "text-[13px] text-[var(--iw-error)]",
	role: "alert"
}, ht = {
	key: 2,
	class: "iw-mono m-0 max-h-[260px] overflow-auto whitespace-pre rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5 text-[12px] leading-relaxed text-[var(--iw-text-secondary)]",
	"data-testid": "support-bundle-preview"
}, gt = { class: "iw-mono m-0 max-h-[380px] overflow-auto whitespace-pre rounded-lg border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5 text-[12px] leading-relaxed text-[var(--iw-text-secondary)]" }, _t = { class: "iw-badge iw-badge--success iw-badge--pill" }, vt = { class: "iw-row" }, yt = /* @__PURE__ */ t({
	__name: "DiagnosticsView",
	props: {
		state: {},
		controller: {},
		embedded: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let t = e, { t: i } = p(), o = T(), s = o === void 0 ? null : ee(o), l = o === void 0 ? null : te(o), u = x(!1), m = x(!1), g = h(() => t.state.diagnostics.snapshot), _ = h(() => t.state.diagnostics.support_bundle_command), v = h(() => _.value.status === "pending"), b = h(() => m.value || (s?.refreshing ?? !1)), E = h(() => _.value.status === "success" ? JSON.stringify(_.value.result, null, 2) : "");
		a(() => {
			t.controller.load_diagnostics_timeline();
		});
		async function D() {
			if (!m.value) {
				m.value = !0;
				try {
					s !== null && await s.refresh(), await t.controller.load_diagnostics_timeline();
				} finally {
					m.value = !1;
				}
			}
		}
		function O() {
			t.controller.export_support_bundle();
		}
		async function k() {
			if (!(E.value === "" || typeof navigator > "u")) try {
				await navigator.clipboard.writeText(E.value), l?.success(i("diagnostics.support_bundle.copied_toast"));
			} catch {
				l?.error(i("errors.unexpected"));
			}
		}
		function A() {
			if (E.value === "") return;
			let e = new Blob([E.value], { type: "application/json" }), t = URL.createObjectURL(e), n = document.createElement("a");
			n.href = t, n.download = "tavern-canvas-support-bundle.json", n.click(), URL.revokeObjectURL(t);
		}
		return (t, a) => (n(), C("div", ut, [
			f("div", dt, [w(de, {
				matrix: g.value?.capability_matrix ?? {},
				"helper-version": g.value?.helper_version ?? null,
				refreshing: b.value,
				onRefresh: a[0] ||= (e) => void D()
			}, null, 8, [
				"matrix",
				"helper-version",
				"refreshing"
			]), w(Te, {
				"usage-bytes": g.value?.storage_usage_bytes ?? null,
				"quota-bytes": g.value?.storage_quota_bytes ?? null,
				refreshing: b.value,
				onRefresh: a[1] ||= (e) => void D()
			}, null, 8, [
				"usage-bytes",
				"quota-bytes",
				"refreshing"
			])]),
			w(P, {
				title: y(i)("diagnostics.support_bundle.title"),
				subtitle: y(i)("diagnostics.support_bundle.description"),
				"data-testid": "support-bundle"
			}, {
				"header-action": r(() => [f("span", ft, S(y(i)("diagnostics.support_bundle.redacted_badge")), 1)]),
				default: r(() => [
					f("div", $, [
						w(j, {
							label: y(i)("diagnostics.support_bundle.export_action"),
							icon: y(le),
							variant: "primary",
							size: "sm",
							pending: v.value,
							onClick: O
						}, null, 8, [
							"label",
							"icon",
							"pending"
						]),
						_.value.status === "success" ? (n(), d(j, {
							key: 0,
							label: y(i)("common.actions.download"),
							icon: y(N),
							variant: "secondary",
							size: "sm",
							onClick: A
						}, null, 8, ["label", "icon"])) : c("", !0),
						_.value.status === "success" ? (n(), d(j, {
							key: 1,
							label: y(i)("diagnostics.support_bundle.copy_action"),
							icon: y(M),
							variant: "soft",
							size: "sm",
							onClick: a[2] ||= (e) => void k()
						}, null, 8, ["label", "icon"])) : c("", !0),
						_.value.status === "success" ? (n(), d(j, {
							key: 2,
							label: y(i)("diagnostics.support_bundle.preview_action"),
							icon: y(ue),
							variant: "ghost",
							size: "sm",
							onClick: a[3] ||= (e) => u.value = !0
						}, null, 8, ["label", "icon"])) : c("", !0)
					]),
					_.value.status === "success" ? (n(), C("p", pt, S(y(i)("diagnostics.support_bundle.exported_toast")) + " · " + S(_.value.result.error_codes.length) + " · " + S(_.value.result.timeline.length), 1)) : _.value.status === "error" ? (n(), C("p", mt, S(y(i)("errors.unexpected")), 1)) : c("", !0),
					_.value.status === "success" ? (n(), C("pre", ht, S(E.value), 1)) : c("", !0)
				]),
				_: 1
			}, 8, ["title", "subtitle"]),
			w(lt, { entries: e.state.diagnostics.timeline }, null, 8, ["entries"]),
			w(ne, {
				open: u.value && _.value.status === "success",
				title: y(i)("diagnostics.support_bundle.title"),
				description: y(i)("diagnostics.support_bundle.description"),
				"close-label": y(i)("common.actions.close"),
				size: "lg",
				"onUpdate:open": a[5] ||= (e) => u.value = e
			}, {
				footer: r(() => [f("span", _t, S(y(i)("diagnostics.support_bundle.redacted_badge")), 1), f("div", vt, [w(j, {
					label: y(i)("diagnostics.support_bundle.copy_action"),
					icon: y(M),
					variant: "soft",
					size: "sm",
					onClick: a[4] ||= (e) => void k()
				}, null, 8, ["label", "icon"]), w(j, {
					label: y(i)("common.actions.download"),
					icon: y(N),
					variant: "primary",
					size: "sm",
					onClick: A
				}, null, 8, ["label", "icon"])])]),
				default: r(() => [f("pre", gt, S(E.value), 1)]),
				_: 1
			}, 8, [
				"open",
				"title",
				"description",
				"close-label"
			])
		]));
	}
});
//#endregion
export { yt as default };
