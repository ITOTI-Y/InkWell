import { C as e, M as t, N as n, P as r, T as i, U as a, at as o, d as s, j as c, m as l, n as u, nt as d, p as f, tt as p, u as m, w as h } from "./AppIcon-Vn82Dy5J.js";
import { E as g, b as _, c as v, d as y, i as b, o as x, s as S, u as C, v as w } from "./use-environment-context-CgnDpNEm.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/computed-style.mjs
var T = /* @__PURE__ */ new WeakMap();
function E(e) {
	return T.has(e) || T.set(e, C(e).getComputedStyle(e)), T.get(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/platform.mjs
var D = () => typeof document < "u";
function O() {
	return navigator.userAgentData?.platform ?? navigator.platform;
}
function k() {
	let e = navigator.userAgentData;
	return e && Array.isArray(e.brands) ? e.brands.map(({ brand: e, version: t }) => `${e}/${t}`).join(" ") : navigator.userAgent;
}
var ee = (e) => D() && e.test(O()), te = (e) => D() && e.test(k()), ne = (e) => D() && e.test(navigator.vendor), re = /^iPhone/i, ie = /^iPad/i, ae = /^Mac/i, oe = /apple/i, se = /Android/i, ce = () => D() && !!navigator.maxTouchPoints, le = () => ee(re), ue = () => ee(ie) || pe() && navigator.maxTouchPoints > 1, de = () => le() || ue(), fe = () => pe() || de(), pe = () => ee(ae), me = () => fe() && ne(oe), he = () => te(se);
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/event.mjs
function ge(e) {
	return e.composedPath?.() ?? e.nativeEvent?.composedPath?.();
}
function A(e) {
	return ge(e)?.[0] ?? e.target;
}
function _e(e) {
	let t = e.currentTarget;
	if (!t || !t.matches("a[href], button[type='submit'], input[type='submit']")) return !1;
	let n = e.button === 1, r = be(e);
	return n || r;
}
function ve(e) {
	let t = e.currentTarget;
	if (!t) return !1;
	let n = t.localName;
	return e.altKey ? n === "a" || n === "button" && t.type === "submit" || n === "input" && t.type === "submit" : !1;
}
function ye(e) {
	return ke(e).isComposing || e.keyCode === 229;
}
function be(e) {
	return pe() ? e.metaKey : e.ctrlKey;
}
function xe(e) {
	return e.pointerType === "" && e.isTrusted ? !0 : he() && e.pointerType ? e.type === "click" && e.buttons === 1 : e.detail === 0 && !e.pointerType;
}
var Se = (e) => e.button === 0, Ce = (e) => e.button === 2 || pe() && e.ctrlKey && e.button === 0, we = (e) => e.ctrlKey || e.altKey || e.metaKey, Te = (e) => "touches" in e && e.touches.length > 0, Ee = {
	Up: "ArrowUp",
	Down: "ArrowDown",
	Esc: "Escape",
	" ": "Space",
	",": "Comma",
	Left: "ArrowLeft",
	Right: "ArrowRight"
}, De = {
	ArrowLeft: "ArrowRight",
	ArrowRight: "ArrowLeft"
};
function Oe(e, t = {}) {
	let { dir: n = "ltr", orientation: r = "horizontal" } = t, i = e.key;
	return i = Ee[i] ?? i, n === "rtl" && r === "horizontal" && i in De && (i = De[i]), i;
}
function ke(e) {
	return e.nativeEvent ?? e;
}
var Ae = /* @__PURE__ */ new Set(["PageUp", "PageDown"]), je = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
]);
function Me(e, t) {
	let { step: n, largeStep: r, smallStep: i } = t, a = je.has(e.key);
	return i != null && e.altKey && a ? i : Ae.has(e.key) || e.shiftKey && a ? r : n;
}
function Ne(e, t = "client") {
	let n = Te(e) ? e.touches[0] || e.changedTouches[0] : e;
	return {
		x: n[`${t}X`],
		y: n[`${t}Y`]
	};
}
var Pe = (e, t, n, r) => {
	let i = typeof e == "function" ? e() : e;
	return i?.addEventListener(t, n, r), () => {
		i?.removeEventListener(t, n, r);
	};
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/typeof.mjs
function Fe(e) {
	"@babel/helpers - typeof";
	return Fe = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Fe(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPrimitive.mjs
function Ie(e, t) {
	if (Fe(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (Fe(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPropertyKey.mjs
function Le(e) {
	var t = Ie(e, "string");
	return Fe(t) == "symbol" ? t : t + "";
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/defineProperty.mjs
function Re(e, t, n) {
	return (t = Le(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/raf.mjs
var ze = class e {
	constructor() {
		Re(this, "id", null), Re(this, "fn_cleanup", void 0), Re(this, "cleanup", () => {
			this.cancel();
		});
	}
	static create() {
		return new e();
	}
	request(e) {
		this.cancel(), this.id = globalThis.requestAnimationFrame(() => {
			this.id = null, this.fn_cleanup = e?.();
		});
	}
	cancel() {
		this.id !== null && (globalThis.cancelAnimationFrame(this.id), this.id = null), this.fn_cleanup?.(), this.fn_cleanup = void 0;
	}
	isActive() {
		return this.id !== null;
	}
};
function Be(e) {
	let t = ze.create();
	return t.request(e), t.cleanup;
}
function Ve(e) {
	let t = /* @__PURE__ */ new Set();
	function n(e) {
		let n = globalThis.requestAnimationFrame(e);
		t.add(() => globalThis.cancelAnimationFrame(n));
	}
	return n(() => n(e)), function() {
		t.forEach((e) => e());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/overflow.mjs
function He(e) {
	let t = v(e);
	return _(t) ? S(t).body : w(t) && Ke(t) ? t : He(t);
}
function Ue(e, t = []) {
	let n = He(e), r = n === e.ownerDocument.body, i = C(n);
	return r ? t.concat(i, i.visualViewport || [], Ke(n) ? n : []) : t.concat(n, Ue(n, []));
}
var We = /auto|scroll|overlay|hidden|clip/, Ge = /* @__PURE__ */ new Set(["inline", "contents"]);
function Ke(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = C(e).getComputedStyle(e);
	return We.test(t + r + n) && !Ge.has(i);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/query.mjs
function qe(e, t) {
	return Array.from(e?.querySelectorAll(t) ?? []);
}
var Je = (e) => e.id;
function Ye(e, t, n = Je) {
	return e.find((e) => n(e) === t);
}
function Xe(e, t, n = Je) {
	let r = Ye(e, t, n);
	return r ? e.indexOf(r) : -1;
}
function Ze(e, t, n = !0) {
	let r = Xe(e, t);
	return r = n ? (r + 1) % e.length : Math.min(r + 1, e.length - 1), e[r];
}
function Qe(e, t, n = !0) {
	let r = Xe(e, t);
	return r === -1 ? n ? e[e.length - 1] : null : (r = n ? (r - 1 + e.length) % e.length : Math.max(0, r - 1), e[r]);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/set.mjs
function $e(e, t, n) {
	let r = e.getAttribute(t), i = r != null;
	return r === n ? g : (e.setAttribute(t, n), () => {
		i ? e.setAttribute(t, r) : e.removeAttribute(t);
	});
}
function et(e, t) {
	if (!e) return g;
	let n = Object.keys(t).reduce((t, n) => (t[n] = e.style.getPropertyValue(n), t), {});
	return nt(n, t) ? g : (Object.assign(e.style, t), () => {
		Object.assign(e.style, n), e.style.length === 0 && e.removeAttribute("style");
	});
}
function tt(e, t, n) {
	if (!e) return g;
	let r = e.style.getPropertyValue(t);
	return r === n ? g : (e.style.setProperty(t, n), () => {
		e.style.setProperty(t, r), e.style.length === 0 && e.removeAttribute("style");
	});
}
function nt(e, t) {
	return Object.keys(e).every((n) => e[n] === t[n]);
}
//#endregion
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/loader-circle.js
var rt = u("loader-circle", [["path", {
	d: "M21 12a9 9 0 1 1-6.219-8.56",
	key: "13zald"
}]]);
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+utils@1.49.2/node_modules/@zag-js/utils/dist/array.mjs
function it(e) {
	return e == null ? [] : Array.isArray(e) ? e : [e];
}
var at = (e) => e[0], ot = (e) => e[e.length - 1], st = (e, t) => e.indexOf(t) !== -1, ct = (e, ...t) => e.concat(t), lt = (e, ...t) => e.filter((e) => !t.includes(e)), ut = (e, t) => st(e, t) ? lt(e, t) : ct(e, t), dt = (e) => e?.constructor.name === "Array", ft = (e, t) => {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (!pt(e[n], t[n])) return !1;
	return !0;
}, pt = (e, t) => {
	if (Object.is(e, t)) return !0;
	if (e == null && t != null || e != null && t == null) return !1;
	if (typeof e?.isEqual == "function" && typeof t?.isEqual == "function") return e.isEqual(t);
	if (typeof e == "function" && typeof t == "function") return e.toString() === t.toString();
	if (dt(e) && dt(t)) return ft(Array.from(e), Array.from(t));
	if (typeof e != "object" || typeof t != "object") return !1;
	let n = Object.keys(t ?? Object.create(null)), r = n.length;
	if (Object.keys(e).length !== r) return !1;
	for (let t = 0; t < r; t++) if (!Reflect.has(e, n[t])) return !1;
	for (let i = 0; i < r; i++) {
		let r = n[i];
		if (!pt(e[r], t[r])) return !1;
	}
	return !0;
}, mt = (e) => Array.isArray(e), ht = (e) => typeof e == "object" && !!e, gt = (e) => ht(e) && !mt(e), _t = (e) => typeof e == "string", vt = (e) => typeof e == "function", yt = (e) => e == null, bt = (e, t) => Object.prototype.hasOwnProperty.call(e, t), xt = (e) => Object.prototype.toString.call(e), St = Function.prototype.toString, Ct = St.call(Object), wt = (e) => {
	if (!ht(e) || xt(e) != "[object Object]" || Dt(e)) return !1;
	let t = Object.getPrototypeOf(e);
	if (t === null) return !0;
	let n = bt(t, "constructor") && t.constructor;
	return typeof n == "function" && n instanceof n && St.call(n) == Ct;
}, Tt = (e) => typeof e == "object" && !!e && "$$typeof" in e && "props" in e, Et = (e) => typeof e == "object" && !!e && "__v_isVNode" in e, Dt = (e) => Tt(e) || Et(e), Ot = () => {}, kt = (...e) => (...t) => {
	e.forEach(function(e) {
		e?.(...t);
	});
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+utils@1.49.2/node_modules/@zag-js/utils/dist/object.mjs
function At(e) {
	if (!wt(e) || e === void 0) return e;
	let t = Reflect.ownKeys(e).filter((e) => typeof e == "string"), n = {};
	for (let r of t) {
		let t = e[r];
		t !== void 0 && (n[r] = At(t));
	}
	return n;
}
function jt(e, t) {
	let n = {};
	for (let r of t) {
		let t = e[r];
		t !== void 0 && (n[r] = t);
	}
	return n;
}
function Mt(e, t) {
	if (!t) return e;
	let n = { ...e }, r = t;
	for (let e in r) {
		let t = r[e];
		t !== void 0 && (n[e] = t);
	}
	return n;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+utils@1.49.2/node_modules/@zag-js/utils/dist/warning.mjs
function Nt(...e) {
	e.length === 1 ? e[0] : e[1], e.length !== 2 || e[0];
}
function Pt(...e) {
	e.length === 1 ? e[0] : e[1], e.length !== 2 || e[0];
}
function Ft(e, t) {
	if (e == null) throw Error(t());
}
function It(e, t, n) {
	let r = [];
	for (let n of t) e[n] ?? r.push(n);
	if (r.length > 0) throw Error(`[zag-js${n ? ` > ${n}` : ""}] missing required props: ${r.join(", ")}`);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+core@1.49.2/node_modules/@zag-js/core/dist/merge-props.mjs
var Lt = (...e) => e.map((e) => e?.trim?.()).filter(Boolean).join(" "), Rt = (...e) => Array.from(new Set(Lt(...e).split(/\s+/).filter(Boolean))).join(" "), zt = /((?:--)?(?:\w+-?)+)\s*:\s*([\s\S]*)/, Bt = (e) => {
	let t = {}, n = (e) => {
		let n = zt.exec(e);
		n && (t[n[1]] = n[2]);
	}, r = 0, i = 0, a = "", o = !1;
	for (let t = 0; t < e.length; t++) {
		let s = e[t];
		o ? s === "*" && e[t + 1] === "/" && (o = !1, t++) : a ? (s === "\\" && t++, s === a && (a = "")) : s === "\\" ? t++ : s === "/" && e[t + 1] === "*" ? (o = !0, t++) : s === "\"" || s === "'" ? a = s : s === "(" ? i++ : s === ")" && i ? i-- : s === ";" && !i && (n(e.slice(r, t)), r = t + 1);
	}
	return n(e.slice(r)), t;
}, Vt = (e, t) => {
	if (_t(e)) {
		if (_t(t)) return `${e};${t}`;
		e = Bt(e);
	} else _t(t) && (t = Bt(t));
	return Object.assign({}, e ?? {}, t ?? {});
};
function Ht(...e) {
	let t = {};
	for (let n of e) {
		if (!n) continue;
		for (let e in t) {
			if (e.startsWith("on") && typeof t[e] == "function" && typeof n[e] == "function") {
				t[e] = kt(n[e], t[e]);
				continue;
			}
			if (e === "className" || e === "class") {
				t[e] = Lt(t[e], n[e]);
				continue;
			}
			if (e === "style") {
				t[e] = Vt(t[e], n[e]);
				continue;
			}
			if (e === "data-ownedby") {
				t[e] = Rt(t[e], n[e]);
				continue;
			}
			t[e] = n[e] === void 0 ? t[e] : n[e];
		}
		for (let e in n) t[e] === void 0 && (t[e] = n[e]);
		let e = Object.getOwnPropertySymbols(n);
		for (let r of e) t[r] = n[r];
	}
	return t;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+core@1.49.2/node_modules/@zag-js/core/dist/state.mjs
var j = ".", Ut = "#", Wt = /* @__PURE__ */ new WeakMap(), Gt = /* @__PURE__ */ new WeakMap();
function Kt(e) {
	return e.join(j);
}
function qt(e) {
	return e.includes(j);
}
function Jt(e) {
	return e.startsWith(Ut);
}
function Yt(e) {
	return e.startsWith(j);
}
function Xt(e) {
	return Jt(e) ? e.slice(1) : e;
}
function Zt(e, t) {
	return e ? `${e}${j}${t}` : t;
}
function Qt(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = (e, i) => {
		t.set(e, i);
		let a = i.id;
		a && (n.has(a) && Pt(`[zag-js] Duplicate state id: "${a}"`), n.set(a, e));
		let o = i.states;
		if (o) {
			Ft(i.initial, () => `[zag-js] Compound state "${e}" has child states but no "initial" property`), i.initial in o || Pt(`[zag-js] Compound state "${e}" has initial "${String(i.initial)}" which is not a child state`);
			for (let [t, n] of Object.entries(o)) {
				if (!n) continue;
				let i = Zt(e, t);
				r(i, n);
			}
		}
	};
	for (let [t, n] of Object.entries(e.states)) n && r(t, n);
	return {
		index: t,
		idIndex: n
	};
}
function $t(e) {
	let t = Wt.get(e);
	if (t) return t;
	let { index: n, idIndex: r } = Qt(e);
	return Wt.set(e, n), Gt.set(e, r), n;
}
function en(e, t) {
	return $t(e), Gt.get(e)?.get(t);
}
function tn(e) {
	return e ? String(e).split(j).filter(Boolean) : [];
}
function nn(e, t) {
	if (!t) return [];
	let n = $t(e), r = tn(t), i = [], a = [];
	for (let e of r) {
		a.push(e);
		let t = Kt(a), r = n.get(t);
		if (!r) break;
		i.push({
			path: t,
			state: r
		});
	}
	return i;
}
function rn(e, t) {
	let n = $t(e), r = tn(t);
	if (!r.length) return t;
	let i = [];
	for (let e of r) {
		i.push(e);
		let r = Kt(i);
		if (!n.has(r)) return t;
	}
	let a = Kt(i), o = n.get(a);
	for (; o?.initial;) {
		let e = `${a}${j}${o.initial}`, t = n.get(e);
		if (!t) break;
		a = e, o = t;
	}
	return a;
}
function an(e, t) {
	return $t(e).has(t);
}
function on(e, t, n) {
	let r = String(t);
	if (Jt(r)) {
		let t = Xt(r), n = en(e, t);
		return Ft(n, () => `[zag-js] Unknown state id: "${t}"`), rn(e, n);
	}
	if (Yt(r) && n) return rn(e, Zt(n, r.slice(1)));
	if (!qt(r) && n) {
		let t = tn(n);
		for (let n = t.length - 1; n >= 1; n--) {
			let i = Zt(t.slice(0, n).join(j), r);
			if (an(e, i)) return rn(e, i);
		}
		if (an(e, r)) return rn(e, r);
	}
	return rn(e, r);
}
function sn(e, t, n) {
	let r = nn(e, t);
	for (let e = r.length - 1; e >= 0; e--) {
		let t = r[e]?.state.on?.[n];
		if (t) return {
			transitions: t,
			source: r[e]?.path
		};
	}
	return {
		transitions: e.on?.[n],
		source: void 0
	};
}
function cn(e, t, n, r) {
	let i = t ? nn(e, t) : [], a = nn(e, n), o = 0;
	for (; o < i.length && o < a.length && i[o]?.path === a[o]?.path;) o += 1;
	let s = i.slice(o).reverse(), c = a.slice(o), l = i[i.length - 1]?.path === a[a.length - 1]?.path;
	return r && l && (s = i.slice().reverse(), c = a), {
		exiting: s,
		entering: c
	};
}
function ln(e, t) {
	return e ? e === t || e.startsWith(`${t}${j}`) : !1;
}
function un(e, t, n) {
	return nn(e, t).some((e) => e.state.tags?.includes(n));
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+core@1.49.2/node_modules/@zag-js/core/dist/create-machine.mjs
function dn() {
	return {
		and: (...e) => function(t) {
			return e.every((e) => t.guard(e));
		},
		or: (...e) => function(t) {
			return e.some((e) => t.guard(e));
		},
		not: (e) => function(t) {
			return !t.guard(e);
		}
	};
}
function fn(e) {
	return $t(e), e;
}
function pn() {
	return {
		guards: dn(),
		createMachine: (e) => fn(e),
		choose: (e) => function({ choose: t }) {
			return t(e)?.actions;
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+core@1.49.2/node_modules/@zag-js/core/dist/types.mjs
var mn = /* @__PURE__ */ function(e) {
	return e.NotStarted = "Not Started", e.Started = "Started", e.Stopped = "Stopped", e;
}({}), hn = "__init__";
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+core@1.49.2/node_modules/@zag-js/core/dist/scope.mjs
function gn(e) {
	let t = () => e.getRootNode?.() ?? document, n = () => S(t()), r = () => n().defaultView ?? window, i = () => x(t()), a = (e) => t().getElementById(e);
	return {
		...e,
		getRootNode: t,
		getDoc: n,
		getWin: r,
		getActiveElement: i,
		isActiveElement: y,
		getById: a
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+types@1.49.2/node_modules/@zag-js/types/dist/prop-types.mjs
function _n(e) {
	return new Proxy({}, { get(t, n) {
		return n === "style" ? (t) => e({ style: t }).style : e;
	} });
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+vue@1.49.2_vue@3.5.40_typescript@6.0.3_/node_modules/@zag-js/vue/dist/normalize-props.mjs
function vn(e) {
	return e.charAt(0).toUpperCase() + e.substr(1).toLowerCase();
}
var yn = {
	htmlFor: "for",
	className: "class",
	onDoubleClick: "onDblclick",
	onChange: "onInput",
	onFocus: "onFocusin",
	onBlur: "onFocusout",
	defaultValue: "value",
	defaultChecked: "checked"
}, bn = "viewBox,className,preserveAspectRatio,fillRule,clipPath,clipRule,strokeWidth,strokeLinecap,strokeLinejoin,strokeDasharray,strokeDashoffset,strokeMiterlimit".split(",");
function xn(e) {
	return e in yn ? yn[e] : e.startsWith("on") ? `on${vn(e.substr(2))}` : bn.includes(e) ? e : e.toLowerCase();
}
var Sn = _n((e) => {
	let t = {};
	for (let n in e) {
		let r = e[n];
		n === "children" ? typeof r == "string" && (t.innerHTML = r) : n === "style" && r && typeof r == "object" ? t.style = At(r) : t[xn(n)] = e[n];
	}
	return t;
});
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+vue@1.49.2_vue@3.5.40_typescript@6.0.3_/node_modules/@zag-js/vue/dist/bindable.mjs
function Cn(e) {
	let t = e().value ?? e().defaultValue, n = e().isEqual ?? Object.is, r = d(t), i = l(() => e().value !== void 0);
	return {
		initial: t,
		ref: d(i.value ? e().value : r.value),
		get() {
			return i.value ? e().value : r.value;
		},
		set(t) {
			let a = i.value ? e().value : r.value, o = vt(t) ? t(a) : t;
			e().debug && console.log(`[bindable > ${e().debug}] setValue`, {
				next: o,
				prev: a
			}), i.value || (r.value = o), n(o, a) || e().onChange?.(o, a);
		},
		invoke(t, n) {
			e().onChange?.(t, n);
		},
		hash(t) {
			return e().hash?.(t) ?? String(t);
		}
	};
}
Cn.cleanup = (e) => {
	r(() => e());
}, Cn.ref = (e) => {
	let t = e;
	return {
		get: () => t,
		set: (e) => {
			t = e;
		}
	};
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+vue@1.49.2_vue@3.5.40_typescript@6.0.3_/node_modules/@zag-js/vue/dist/refs.mjs
function wn(e) {
	let t = { current: e };
	return {
		get(e) {
			return t.current[e];
		},
		set(e, n) {
			t.current[e] = n;
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+vue@1.49.2_vue@3.5.40_typescript@6.0.3_/node_modules/@zag-js/vue/dist/track.mjs
var Tn = (e, t) => {
	a(() => [...e.map((e) => e())], (e, n) => {
		let r = !1;
		for (let t = 0; t < e.length; t++) if (!pt(n[t], o(e[t]))) {
			r = !0;
			break;
		}
		r && t();
	});
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+vue@1.49.2_vue@3.5.40_typescript@6.0.3_/node_modules/@zag-js/vue/dist/machine.mjs
function En(e, r = {}) {
	let i, a = l((e) => {
		let { id: t, ids: n, getRootNode: a } = o(r);
		return e && i && i.id === t && i.getRootNode === a && pt(i.ids, n) ? e : (i = {
			id: t,
			ids: n,
			getRootNode: a
		}, gn(i));
	}), s = (...t) => {
		e.debug && console.log(...t);
	}, c = Dn(l(() => e.props?.({
		props: At(o(r)),
		get scope() {
			return a.value;
		}
	}) ?? o(r))), u = e.context?.({
		prop: c,
		bindable: Cn,
		get scope() {
			return a.value;
		},
		flush: On,
		getContext() {
			return d;
		},
		getComputed() {
			return w;
		},
		getRefs() {
			return v;
		},
		getEvent() {
			return g();
		}
	}), d = {
		get(e) {
			return u[e]?.get();
		},
		set(e, t) {
			u[e]?.set(t);
		},
		initial(e) {
			return u[e]?.initial;
		},
		hash(e) {
			let t = u[e]?.get();
			return u[e]?.hash(t);
		}
	}, f = /* @__PURE__ */ new Map(), p = null, m = { current: null }, h = { current: { type: "" } }, g = () => ({
		...h.current,
		current() {
			return h.current;
		},
		previous() {
			return m.current;
		}
	}), _ = () => ({
		...T,
		matches(...e) {
			let t = T.get();
			return e.some((e) => ln(t, e));
		},
		hasTag(t) {
			return un(e, T.get(), t);
		}
	}), v = wn(e.refs?.({
		prop: c,
		context: d
	}) ?? {}), y = () => ({
		state: _(),
		context: d,
		event: g(),
		prop: c,
		send: O,
		action: b,
		guard: x,
		track: Tn,
		refs: v,
		computed: w,
		flush: On,
		get scope() {
			return a.value;
		},
		choose: C
	}), b = (t) => {
		let n = vt(t) ? t(y()) : t;
		if (!n) return;
		let r = n.map((t) => {
			let n = e.implementations?.actions?.[t];
			return n || Nt(`[zag-js] No implementation found for action "${JSON.stringify(t)}"`), n;
		});
		for (let e of r) e?.(y());
	}, x = (t) => {
		if (vt(t)) return t(y());
		let n = e.implementations?.guards?.[t];
		return n || Nt(`[zag-js] No implementation found for guard "${JSON.stringify(t)}"`), n?.(y());
	}, S = (t) => {
		let n = vt(t) ? t(y()) : t;
		if (!n) return;
		let r = n.map((t) => {
			let n = e.implementations?.effects?.[t];
			return n || Nt(`[zag-js] No implementation found for effect "${JSON.stringify(t)}"`), n;
		}), i = [];
		for (let e of r) {
			let t = e?.(y());
			t && i.push(t);
		}
		return () => i.forEach((e) => e?.());
	}, C = (e) => it(e).find((e) => {
		let t = !e.guard;
		return _t(e.guard) ? t = !!x(e.guard) : vt(e.guard) && (t = e.guard(y())), t;
	}), w = (t) => (Ft(e.computed, () => "[zag-js] No computed object found on machine"), (0, e.computed[t])({
		context: d,
		event: g(),
		prop: c,
		refs: v,
		get scope() {
			return a.value;
		},
		computed: w
	})), T = Cn(() => ({
		defaultValue: on(e, e.initialState({ prop: c })),
		onChange(t, n) {
			let { exiting: r, entering: i } = cn(e, n, t, p?.reenter);
			if (r.forEach((e) => {
				f.get(e.path)?.(), f.delete(e.path);
			}), r.forEach((e) => {
				b(e.state?.exit);
			}), b(p?.actions), i.forEach((e) => {
				let t = S(e.state?.effects);
				if (t) {
					let n = f.get(e.path);
					f.set(e.path, n ? kt(n, t) : t);
				}
			}), n === "__init__") {
				b(e.entry);
				let t = S(e.effects);
				if (t) {
					let e = f.get(hn);
					f.set(hn, e ? kt(e, t) : t);
				}
			}
			i.forEach((e) => {
				b(e.state?.entry);
			});
		}
	})), E = mn.NotStarted, D = [];
	n(() => {
		let e = E === mn.Started;
		E = mn.Started, s(e ? "rehydrating..." : "initializing..."), T.invoke(T.initial, hn);
		let t = D;
		D = [];
		for (let e of t) O(e);
	}), t(() => {
		E = mn.Stopped, D = [], s("unmounting...");
		let t = f.values();
		for (let e of t) e?.();
		f = /* @__PURE__ */ new Map(), b(e.exit);
	});
	let O = (t) => {
		if (E !== mn.Started) {
			D.push(t);
			return;
		}
		m.current = h.current, h.current = t;
		let n = T.get(), { transitions: r, source: i } = sn(e, n, t.type), a = C(r);
		if (!a) return;
		p = a;
		let o = on(e, a.target ?? n, i);
		s("transition", t.type, a.target || n, `(${a.actions})`), o === n ? a.reenter ? T.invoke(n, n) : b(a.actions) : T.set(o);
	};
	return e.watch?.(y()), {
		state: _(),
		send: O,
		context: d,
		prop: c,
		get scope() {
			return a.value;
		},
		refs: v,
		computed: w,
		event: g(),
		getStatus: () => E
	};
}
function Dn(e) {
	return function(t) {
		return e.value[t];
	};
}
var On = (e) => {
	c().then(() => {
		e();
	});
}, [kn, An] = b("RenderStrategyProps");
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/utils/unref-element.js
function jn(e) {
	let t = o(e);
	return t?.$el ?? t;
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/utils/use-forward-expose.js
var Mn = (e) => Object.prototype.hasOwnProperty.call(e, "nodeName") && typeof e.nodeName == "string";
function Nn() {
	let e = h(), t = p(), n = l(() => ["#text", "#comment"].includes(t.value?.$el.nodeName) ? t.value?.$el.nextElementSibling : jn(t)), r = Object.assign({}, e.exposed), i = {};
	for (let t in e.props) Object.defineProperty(i, t, {
		enumerable: !0,
		configurable: !0,
		get: () => e.props[t]
	});
	if (Object.keys(r).length > 0) for (let e in r) Object.defineProperty(i, e, {
		enumerable: !0,
		configurable: !0,
		get: () => r[e]
	});
	Object.defineProperty(i, "$el", {
		enumerable: !0,
		configurable: !0,
		get: () => e.vnode.el
	}), e.exposed = i;
	function a(n) {
		t.value = n, n && (Object.defineProperty(i, "$el", {
			enumerable: !0,
			configurable: !0,
			get: () => Mn(n) ? n : n.$el
		}), e.exposed = i);
	}
	return {
		forwardRef: a,
		currentRef: t,
		currentElement: n
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+presence@1.49.2/node_modules/@zag-js/presence/dist/presence.connect.mjs
function Pn(e, t) {
	let { state: n, send: r, context: i } = e, a = n.matches("mounted", "unmountSuspended");
	return {
		skip: !i.get("initial"),
		present: a,
		setNode(e) {
			e && r({
				type: "NODE.SET",
				node: e
			});
		},
		unmount() {
			r({ type: "UNMOUNT" });
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+presence@1.49.2/node_modules/@zag-js/presence/dist/presence.machine.mjs
var Fn = fn({
	props({ props: e }) {
		return {
			...e,
			present: !!e.present
		};
	},
	initialState({ prop: e }) {
		return e("present") ? "mounted" : "unmounted";
	},
	refs() {
		return {
			node: null,
			styles: null
		};
	},
	context({ bindable: e }) {
		return {
			unmountAnimationName: e(() => ({ defaultValue: null })),
			prevAnimationName: e(() => ({ defaultValue: null })),
			present: e(() => ({ defaultValue: !1 })),
			initial: e(() => ({
				sync: !0,
				defaultValue: !1
			}))
		};
	},
	exit: ["cleanupNode"],
	watch({ track: e, prop: t, send: n }) {
		e([() => t("present")], () => {
			n({ type: "PRESENCE.CHANGED" });
		});
	},
	on: {
		"NODE.SET": { actions: ["setupNode"] },
		"PRESENCE.CHANGED": { actions: ["setInitial", "syncPresence"] }
	},
	states: {
		mounted: {
			effects: ["trackEnterAnimation"],
			on: {
				UNMOUNT: {
					target: "unmounted",
					actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
				},
				"UNMOUNT.SUSPEND": { target: "unmountSuspended" }
			}
		},
		unmountSuspended: {
			effects: ["trackExitAnimation"],
			on: {
				MOUNT: {
					target: "mounted",
					actions: ["setPrevAnimationName"]
				},
				UNMOUNT: {
					target: "unmounted",
					actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
				}
			}
		},
		unmounted: { on: { MOUNT: {
			target: "mounted",
			actions: ["setPrevAnimationName"]
		} } }
	},
	implementations: {
		actions: {
			setInitial: ({ context: e }) => {
				e.get("initial") || queueMicrotask(() => {
					e.set("initial", !0);
				});
			},
			invokeOnExitComplete: ({ prop: e, refs: t }) => {
				e("onExitComplete")?.();
				let n = t.get("node");
				if (!n) return;
				let r = new (C(n)).CustomEvent("exitcomplete", { bubbles: !1 });
				n.dispatchEvent(r);
			},
			setupNode: ({ refs: e, event: t }) => {
				e.get("node") !== t.node && (e.set("node", t.node), e.set("styles", E(t.node)));
			},
			cleanupNode: ({ refs: e }) => {
				e.set("node", null), e.set("styles", null);
			},
			syncPresence: ({ context: e, refs: t, send: n, prop: r }) => {
				let i = r("present");
				if (i) return n({
					type: "MOUNT",
					src: "presence.changed"
				});
				let a = t.get("node");
				if (!i && a?.ownerDocument.visibilityState === "hidden") return n({
					type: "UNMOUNT",
					src: "visibilitychange"
				});
				Be(() => {
					if (r("present")) return;
					let i = In(t.get("styles"));
					e.set("unmountAnimationName", i), i === "none" || i === e.get("prevAnimationName") || t.get("styles")?.display === "none" || t.get("styles")?.animationDuration === "0s" || !Rn(t.get("node"), i) ? n({
						type: "UNMOUNT",
						src: "presence.changed"
					}) : n({ type: "UNMOUNT.SUSPEND" });
				});
			},
			setPrevAnimationName: ({ context: e, refs: t }) => {
				Be(() => {
					e.set("prevAnimationName", In(t.get("styles")));
				});
			},
			clearPrevAnimationName: ({ context: e }) => {
				e.set("prevAnimationName", null);
			}
		},
		effects: {
			trackEnterAnimation: ({ context: e, refs: t, prop: n }) => {
				if (!n("onEnterComplete") || !e.get("initial")) return;
				let r, i = () => {
					r = Be(() => {
						let e = t.get("node");
						if (!e || !e.isConnected) {
							i();
							return;
						}
						let r = E(e);
						if (In(r) === "none" || r.display === "none" || r.animationDuration === "0s") {
							n("onEnterComplete")?.();
							return;
						}
						let a = (t) => {
							A(t) !== e || !n("present") || (e.removeEventListener("animationend", a), n("onEnterComplete")?.());
						};
						return e.addEventListener("animationend", a), () => {
							e.removeEventListener("animationend", a);
						};
					});
				};
				return i(), () => r?.();
			},
			trackExitAnimation: ({ context: e, refs: t, send: n, prop: r }) => {
				let i = t.get("node");
				if (!i) return;
				let a = (n) => {
					(n.composedPath?.()?.[0] ?? n.target) === i && e.set("prevAnimationName", In(t.get("styles")));
				}, o = (a) => {
					let o = In(t.get("styles"));
					A(a) === i && o === e.get("unmountAnimationName") && !r("present") && n({
						type: "UNMOUNT",
						src: "animationend"
					});
				}, s = (e) => {
					A(e) === i && !r("present") && !Ln(i) && n({
						type: "UNMOUNT",
						src: "animationcancel"
					});
				};
				i.addEventListener("animationstart", a), i.addEventListener("animationcancel", s), i.addEventListener("animationend", o);
				let c = et(i, { animationFillMode: "forwards" });
				return () => {
					i.removeEventListener("animationstart", a), i.removeEventListener("animationcancel", s), i.removeEventListener("animationend", o), Ve(() => c());
				};
			}
		}
	}
});
function In(e) {
	return e?.animationName || "none";
}
function Ln(e) {
	return typeof e.getAnimations == "function" && e.getAnimations().some((e) => "animationName" in e && e.playState === "running");
}
function Rn(e, t) {
	if (!e || typeof e.getAnimations != "function") return !0;
	let n = t.split(",").map((e) => e.trim());
	return e.getAnimations().some((e) => {
		let t = e.animationName;
		return e.playState === "running" && (t == null || n.includes(t));
	});
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/presence/use-presence.js
var zn = (e, t) => {
	let n = p(!1), r = p(null), i = En(Fn, l(() => ({
		present: o(e).present,
		onEnterComplete: () => t?.("enterComplete"),
		onExitComplete: () => t?.("exitComplete")
	}))), s = l(() => Pn(i, Sn));
	return a(() => s.value.present, () => {
		s.value.present && (n.value = !0);
	}), a(r, () => {
		if (r.value) {
			let e = r.value.$el ? r.value.$el : r.value;
			e && s.value.setNode(e);
		} else i.refs.set("node", null), i.refs.set("styles", null);
	}), l(() => {
		let t = o(e);
		return {
			present: s.value.present,
			unmounted: !s.value.present && !n.value && t.lazyMount || t?.unmountOnExit && !s.value?.present && n.value,
			presenceProps: {
				ref: r,
				hidden: !s.value.present,
				"data-state": s.value.skip && t.skipAnimationOnMount ? void 0 : t?.present ? "open" : "closed"
			}
		};
	});
}, Bn = e({
	name: "Dynamic",
	inheritAttrs: !1,
	setup(e, { attrs: t, slots: n }) {
		return () => {
			if (!n.default) return null;
			let e = Vn(n.default()), r = e.findIndex((e) => e.type !== m);
			if (r === -1) return e;
			let i = e[r];
			if (Object.keys(t).length > 0) {
				delete i.props?.ref;
				let n = Ht(t, i.props ?? {}), a = f({
					...i,
					props: {}
				}, n);
				return e.length === 1 ? a : (e[r] = a, e);
			}
			return e;
		};
	}
});
function Vn(e) {
	return e ? e.flatMap((e) => e.type === s ? Vn(e.children) : [e]) : [];
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/factory.js
var Hn = "br, hr, img, input, area, textarea".split(", "), Un = (e) => typeof e == "string" && Hn.includes(e), Wn = (t) => e({
	name: "Polymorphic",
	inheritAttrs: !1,
	props: { asChild: {
		type: Boolean,
		default: !1
	} },
	setup(e, { attrs: n, slots: r }) {
		return e.asChild ? () => i(Bn, n, r) : () => i(t, n, Un(t) ? void 0 : r.default?.());
	}
});
function Gn() {
	let e = /* @__PURE__ */ new Map();
	return new Proxy(Wn, {
		apply(e, t, n) {
			return Wn(n[0]);
		},
		get(t, n) {
			return e.has(n) || e.set(n, Wn(n)), e.get(n);
		}
	});
}
var Kn = Gn(), [qn, Jn] = b("PresenceContext"), Yn = (e, t = []) => ({
	parts: (...n) => {
		if (Xn(t)) return Yn(e, n);
		throw Error("createAnatomy().parts(...) should only be called once. Did you mean to use .extendWith(...) ?");
	},
	extendWith: (...n) => Yn(e, [...t, ...n]),
	omit: (...n) => Yn(e, t.filter((e) => !n.includes(e))),
	rename: (e) => Yn(e, t),
	keys: () => t,
	build: () => [...new Set(t)].reduce((t, n) => Object.assign(t, { [n]: {
		selector: [`&[data-scope="${M(e)}"][data-part="${M(n)}"]`, `& [data-scope="${M(e)}"][data-part="${M(n)}"]`].join(", "),
		attrs: {
			"data-scope": M(e),
			"data-part": M(n)
		}
	} }), {})
}), M = (e) => e.replace(/([A-Z])([A-Z])/g, "$1-$2").replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase(), Xn = (e) => e.length === 0, Zn = l(() => ({
	dir: "ltr",
	locale: "en-US"
})), [Qn, $n] = b("LocaleContext"), er = /^aria[A-Z]/, tr = (e) => `aria-${e.slice(4).toLowerCase()}`, nr = (e) => {
	let t = {};
	for (let [n, r] of Object.entries(e)) if (r !== void 0) {
		let e = er.test(n) ? tr(n) : n;
		t[e] = r;
	}
	return t;
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-visible@1.49.2/node_modules/@zag-js/focus-visible/dist/index.mjs
function rr(e) {
	return !(e.metaKey || !pe() && e.altKey || e.ctrlKey || e.key === "Control" || e.key === "Shift" || e.key === "Meta");
}
var ir = /* @__PURE__ */ new Set([
	"checkbox",
	"radio",
	"range",
	"color",
	"file",
	"image",
	"button",
	"submit",
	"reset"
]), ar = [
	"a[href]",
	"audio[controls]",
	"button",
	"details",
	"embed",
	"iframe",
	"img[controls]",
	"img[usemap]",
	"input",
	"select",
	"textarea",
	"video[controls]"
].join(",");
function or(e, t, n) {
	let r = n ? A(n) : null, i = S(r), a = C(r), o = x(i);
	return e = e || o instanceof a.HTMLInputElement && !ir.has(o?.type) || o instanceof a.HTMLTextAreaElement || o instanceof a.HTMLElement && o.isContentEditable, !(e && t === "keyboard" && n instanceof a.KeyboardEvent && !Reflect.has(dr, n.key));
}
var N = null, sr = /* @__PURE__ */ new Set(), cr = /* @__PURE__ */ new Map(), P = !1, F = null, lr = !1, ur = null, dr = {
	Tab: !0,
	Escape: !0
};
function fr(e, t) {
	for (let n of sr) n(e, t);
}
function pr(e) {
	F = null, P = !0, rr(e) && (N = "keyboard", fr("keyboard", e));
}
function I(e) {
	(e.type === "pointermove" || e.type === "mousemove") && e.isTrusted && ur?.x === e.clientX && ur?.y === e.clientY || (ur = {
		x: e.clientX,
		y: e.clientY
	}, N = "pointer", (e.type === "mousedown" || e.type === "pointerdown") && (F = null, P = !0, fr("pointer", e)));
}
function mr(e) {
	if (xe(e)) {
		F = null, P = !0, N = "virtual";
		return;
	}
	F = null;
	let t = A(e), n = t?.closest("label"), r = n?.control;
	if (!n || !r || r.matches(":disabled")) return;
	let i = t?.closest(ar);
	i && n.contains(i) && i !== r || r !== x(n.ownerDocument) && (F = r);
}
function hr(e) {
	let t = A(e), n = t === F;
	t === C(t) || t === S(t) || !e.isTrusted || (!P && !n && !lr && (N = "virtual", fr("virtual", e)), P = !1, F = null, lr = !1);
}
function gr() {
	P = !1, F = null, lr = !0;
}
function _r(e) {
	try {
		return e.focus;
	} catch {
		return;
	}
}
function vr(e) {
	let t = e.HTMLElement.prototype;
	try {
		let n = _r(t), r = n ? void 0 : Object.getOwnPropertyDescriptor(t, "focus"), i = r?.get;
		if (!n && !i) return { focus: void 0 };
		function a() {
			P = !0, (n ?? i.call(this)).apply(this, arguments);
		}
		return Object.defineProperty(e.HTMLElement.prototype, "focus", {
			configurable: !0,
			writable: !0,
			value: a
		}), {
			focus: n,
			descriptor: r
		};
	} catch {
		return { focus: void 0 };
	}
}
function yr(e) {
	if (typeof window > "u" || cr.get(C(e))) return;
	let t = C(e), n = S(e), r = vr(t);
	n.addEventListener("keydown", pr, !0), n.addEventListener("keyup", pr, !0), n.addEventListener("click", mr, !0), t.addEventListener("focus", hr, !0), t.addEventListener("blur", gr, !1), t.PointerEvent === void 0 ? (n.addEventListener("mousedown", I, !0), n.addEventListener("mousemove", I, !0), n.addEventListener("mouseup", I, !0)) : (n.addEventListener("pointerdown", I, !0), n.addEventListener("pointermove", I, !0), n.addEventListener("pointerup", I, !0)), t.addEventListener("beforeunload", () => {
		br(e);
	}, { once: !0 }), cr.set(t, r);
}
var br = (e, t) => {
	let n = C(e), r = S(e);
	t && r.removeEventListener("DOMContentLoaded", t);
	let i = cr.get(n);
	if (i) {
		if (i.focus || i.descriptor) try {
			Object.defineProperty(n.HTMLElement.prototype, "focus", i.descriptor ?? {
				configurable: !0,
				writable: !0,
				value: i.focus
			});
		} catch {}
		r.removeEventListener("keydown", pr, !0), r.removeEventListener("keyup", pr, !0), r.removeEventListener("click", mr, !0), n.removeEventListener("focus", hr, !0), n.removeEventListener("blur", gr, !1), n.PointerEvent === void 0 ? (r.removeEventListener("mousedown", I, !0), r.removeEventListener("mousemove", I, !0), r.removeEventListener("mouseup", I, !0)) : (r.removeEventListener("pointerdown", I, !0), r.removeEventListener("pointermove", I, !0), r.removeEventListener("pointerup", I, !0)), cr.delete(n);
	}
};
function xr() {
	return N;
}
function Sr(e) {
	N = e, fr(e, null);
}
function Cr() {
	return N === "keyboard" || N === "virtual";
}
function wr(e = {}) {
	let { isTextInput: t, autoFocus: n, onChange: r, root: i } = e;
	yr(i), r?.({
		isFocusVisible: n || Cr(),
		modality: N
	});
	let a = (e, n) => {
		or(!!t, e, n) && r?.({
			isFocusVisible: Cr(),
			modality: e
		});
	};
	return sr.add(a), () => {
		sr.delete(a);
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var Tr = [
	"top",
	"right",
	"bottom",
	"left"
], L = Math.min, R = Math.max, Er = Math.round, Dr = Math.floor, z = (e) => ({
	x: e,
	y: e
}), Or = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function kr(e, t, n) {
	return R(e, L(t, n));
}
function B(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function V(e) {
	return e.split("-")[0];
}
function H(e) {
	return e.split("-")[1];
}
function Ar(e) {
	return e === "x" ? "y" : "x";
}
function jr(e) {
	return e === "y" ? "height" : "width";
}
function U(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function Mr(e) {
	return Ar(U(e));
}
function Nr(e, t, n) {
	n === void 0 && (n = !1);
	let r = H(e), i = Mr(e), a = jr(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = Hr(o)), [o, Hr(o)];
}
function Pr(e) {
	let t = Hr(e);
	return [
		Fr(e),
		t,
		Fr(t)
	];
}
function Fr(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var Ir = ["left", "right"], Lr = ["right", "left"], Rr = ["top", "bottom"], zr = ["bottom", "top"];
function Br(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? Lr : Ir : t ? Ir : Lr;
		case "left":
		case "right": return t ? Rr : zr;
		default: return [];
	}
}
function Vr(e, t, n, r) {
	let i = H(e), a = Br(V(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Fr)))), a;
}
function Hr(e) {
	let t = V(e);
	return Or[t] + e.slice(t.length);
}
function Ur(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function Wr(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : Ur(e);
}
function Gr(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@floating-ui+core@1.8.0/node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function Kr(e, t, n) {
	let { reference: r, floating: i } = e, a = U(t), o = Mr(t), s = jr(o), c = V(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = H(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function qr(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = B(t, e), p = Wr(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = Gr(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = Gr(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
var Jr = 50, Yr = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: qr
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = Kr(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < Jr && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = Kr(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, Xr = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = B(e, t) || {};
		if (l == null) return {};
		let d = Wr(u), f = {
			x: n,
			y: r
		}, p = Mr(i), m = jr(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), C = S ? S[y] : 0;
		(!C || !await (o.isElement == null ? void 0 : o.isElement(S))) && (C = s.floating[y] || a.floating[m]);
		let w = b / 2 - x / 2, T = C / 2 - h[m] / 2 - 1, E = L(d[_], T), D = L(d[v], T), O = C - h[m] - D, k = C / 2 - h[m] / 2 + w, ee = kr(E, k, O), te = !c.arrow && H(i) != null && k !== ee && a.reference[m] / 2 - (k < E ? E : D) - h[m] / 2 < 0, ne = te ? k < E ? k - E : k - O : 0;
		return {
			[p]: f[p] + ne,
			data: {
				[p]: ee,
				centerOffset: k - ee - ne,
				...te && { alignmentOffset: ne }
			},
			reset: te
		};
	}
}), Zr = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n;
			let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = B(e, t);
			if ((n = i.arrow) != null && n.alignmentOffset) return {};
			let g = V(r), _ = U(o), v = V(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [Hr(o)] : Pr(o)), x = p !== "none";
			!d && x && b.push(...Vr(o, m, p, y));
			let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
			if (l && w.push(C[g]), u) {
				let e = Nr(r, a, y);
				w.push(C[e[0]], C[e[1]]);
			}
			if (T = [...T, {
				placement: r,
				overflows: w
			}], !w.every((e) => e <= 0)) {
				let e = (i.flip?.index || 0) + 1, t = S[e];
				if (t && (u !== "alignment" || _ === U(t) || T.every((e) => U(e.placement) !== _ || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: T
					},
					reset: { placement: t }
				};
				let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (f) {
					case "bestFit": {
						let e = T.filter((e) => {
							if (x) {
								let t = U(e.placement);
								return t === _ || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = o;
				}
				if (r !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
};
function Qr(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function $r(e) {
	return Tr.some((t) => e[t] >= 0);
}
var ei = function(e) {
	return e === void 0 && (e = {}), {
		name: "hide",
		options: e,
		async fn(t) {
			let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = B(e, t);
			switch (i) {
				case "referenceHidden": {
					let e = Qr(await r.detectOverflow(t, {
						...a,
						elementContext: "reference"
					}), n.reference);
					return { data: {
						referenceHiddenOffsets: e,
						referenceHidden: $r(e)
					} };
				}
				case "escaped": {
					let e = Qr(await r.detectOverflow(t, {
						...a,
						altBoundary: !0
					}), n.floating);
					return { data: {
						escapedOffsets: e,
						escaped: $r(e)
					} };
				}
				default: return {};
			}
		}
	};
}, ti = /*#__PURE__*/ new Set(["left", "top"]);
async function ni(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = V(n), s = H(n), c = U(n) === "y", l = ti.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = B(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var ri = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await ni(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, ii = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = B(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = U(i), p = Ar(f), m = u[p], h = u[f], g = (e, t) => kr(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
			o && (m = g(p, m)), s && (h = g(f, h));
			let _ = c.fn({
				...t,
				[p]: m,
				[f]: h
			});
			return {
				..._,
				data: {
					x: _.x - n,
					y: _.y - r,
					enabled: {
						[p]: o,
						[f]: s
					}
				}
			};
		}
	};
}, ai = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = B(e, t), u = {
				x: n,
				y: r
			}, d = U(i), f = Ar(d), p = u[f], m = u[d], h = B(s, t), g = typeof h == "number" ? {
				mainAxis: h,
				crossAxis: 0
			} : {
				mainAxis: h.mainAxis ?? 0,
				crossAxis: h.crossAxis ?? 0
			};
			if (c) {
				let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
				p < t ? p = t : p > n && (p = n);
			}
			if (l) {
				let e = f === "y" ? "width" : "height", t = ti.has(V(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, oi = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = B(e, t), c = await i.detectOverflow(t, s), l = V(n), u = H(n), d = U(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = L(p - c[m], g), y = L(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * R(c.left, c.right) : S = p - 2 * R(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
//#endregion
//#region ../../node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function si() {
	return typeof window < "u";
}
function W(e) {
	return ci(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function G(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function K(e) {
	return ((ci(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function ci(e) {
	return si() ? e instanceof Node || e instanceof G(e).Node : !1;
}
function q(e) {
	return si() ? e instanceof Element || e instanceof G(e).Element : !1;
}
function J(e) {
	return si() ? e instanceof HTMLElement || e instanceof G(e).HTMLElement : !1;
}
function li(e) {
	return !si() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof G(e).ShadowRoot;
}
function ui(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = X(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function di(e) {
	return /^(table|td|th)$/.test(W(e));
}
function fi(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var pi = /transform|translate|scale|rotate|perspective|filter/, mi = /paint|layout|strict|content/, Y = (e) => !!e && e !== "none", hi;
function gi(e) {
	let t = q(e) ? X(e) : e;
	return Y(t.transform) || Y(t.translate) || Y(t.scale) || Y(t.rotate) || Y(t.perspective) || !vi() && (Y(t.backdropFilter) || Y(t.filter)) || pi.test(t.willChange || "") || mi.test(t.contain || "");
}
function _i(e) {
	let t = Z(e);
	for (; J(t) && !yi(t);) {
		if (gi(t)) return t;
		if (fi(t)) return null;
		t = Z(t);
	}
	return null;
}
function vi() {
	return hi ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), hi;
}
function yi(e) {
	return /^(html|body|#document)$/.test(W(e));
}
function X(e) {
	return G(e).getComputedStyle(e);
}
function bi(e) {
	return q(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function Z(e) {
	if (W(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || li(e) && e.host || K(e);
	return li(t) ? t.host : t;
}
function xi(e) {
	let t = Z(e);
	return yi(t) ? (e.ownerDocument || e).body : J(t) && ui(t) ? t : xi(t);
}
function Si(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = xi(e), i = r === e.ownerDocument?.body, a = G(r);
	if (i) {
		let e = Ci(a);
		return t.concat(a, a.visualViewport || [], ui(r) ? r : [], e && n ? Si(e) : []);
	}
	return t.concat(r, Si(r, [], n));
}
function Ci(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
//#endregion
//#region ../../node_modules/.pnpm/@floating-ui+dom@1.8.0/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function wi(e) {
	let t = X(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = J(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Er(n) !== a || Er(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function Ti(e) {
	return q(e) ? e : e.contextElement;
}
function Ei(e) {
	let t = Ti(e);
	if (!J(t)) return z(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = wi(t), o = (a ? Er(n.width) : n.width) / r, s = (a ? Er(n.height) : n.height) / i;
	return (!o || !Number.isFinite(o)) && (o = 1), (!s || !Number.isFinite(s)) && (s = 1), {
		x: o,
		y: s
	};
}
var Di = /*#__PURE__*/ z(0);
function Oi(e) {
	let t = G(e);
	return !vi() || !t.visualViewport ? Di : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function ki(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === G(e);
}
function Q(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = Ti(e), o = z(1);
	t && (r ? q(r) && (o = Ei(r)) : o = Ei(e));
	let s = ki(a, n, r) ? Oi(a) : z(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = G(a), t = q(r) ? G(r) : r, n = e, i = Ci(n);
		for (; i && t !== n;) {
			let e = Ei(i), t = i.getBoundingClientRect(), r = X(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = G(i), i = Ci(n);
		}
	}
	return Gr({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Ai(e, t) {
	let n = bi(e).scrollLeft;
	return t ? t.left + n : Q(K(e)).left + n;
}
function ji(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Ai(e, n),
		y: n.top + t.scrollTop
	};
}
function Mi(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = K(r), s = t ? fi(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = z(1), u = z(0), d = J(r);
	if ((d || !a) && ((W(r) !== "body" || ui(o)) && (c = bi(r)), d)) {
		let e = Q(r);
		l = Ei(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? ji(o, c) : z(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function Ni(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function Pi(e) {
	let t = bi(e), n = e.ownerDocument.body, r = R(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = R(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Ai(e), o = -t.scrollTop;
	return X(n).direction === "rtl" && (a += R(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var Fi = 25;
function Ii(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = G(e), a = K(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !vi() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if (Ai(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= Fi && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function Li(e, t) {
	let n = Q(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Ei(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function Ri(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = Ii(e, n, t);
	else if (t === "document") r = Pi(K(e));
	else if (q(t)) r = Li(t, n);
	else {
		let n = Oi(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return Gr(r);
}
function zi(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Si(e, [], !1).filter((e) => q(e) && W(e) !== "body"), i = null, a = X(e).position === "fixed", o = a ? Z(e) : e;
	for (; q(o) && !yi(o);) {
		let e = X(o), t = gi(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = Z(o);
	}
	return t.set(e, r), r;
}
function Bi(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? fi(t) ? [] : zi(t, this._c) : [].concat(n), r], o = Ri(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = Ri(t, a[e], i);
		s = R(n.top, s), c = L(n.right, c), l = L(n.bottom, l), u = R(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function Vi(e) {
	let { width: t, height: n } = wi(e);
	return {
		width: t,
		height: n
	};
}
function Hi(e, t, n) {
	let r = J(t), i = K(t), a = n === "fixed", o = Q(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = z(0);
	if ((r || !a) && ((W(t) !== "body" || ui(i)) && (s = bi(t)), r)) {
		let e = Q(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = Ai(i));
	let l = i && !r && !a ? ji(i, s) : z(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function Ui(e) {
	return X(e).position === "static";
}
function Wi(e, t) {
	if (!J(e) || X(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return K(e) === n && (n = n.ownerDocument.body), n;
}
function Gi(e, t) {
	let n = G(e);
	if (fi(e)) return n;
	if (!J(e)) {
		let t = Z(e);
		for (; t && !yi(t);) {
			if (q(t) && !Ui(t)) return t;
			t = Z(t);
		}
		return n;
	}
	let r = Wi(e, t);
	for (; r && di(r) && Ui(r);) r = Wi(r, t);
	return r && yi(r) && Ui(r) && !gi(r) ? n : r || _i(e) || n;
}
var Ki = async function(e) {
	let t = this.getOffsetParent || Gi, n = this.getDimensions, r = await n(e.floating);
	return {
		reference: Hi(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: r.width,
			height: r.height
		}
	};
};
function qi(e) {
	return X(e).direction === "rtl";
}
var Ji = {
	convertOffsetParentRelativeRectToViewportRelativeRect: Mi,
	getDocumentElement: K,
	getClippingRect: Bi,
	getOffsetParent: Gi,
	getElementRects: Ki,
	getClientRects: Ni,
	getDimensions: Vi,
	getScale: Ei,
	isElement: q,
	isRTL: qi
};
function Yi(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function Xi(e, t, n) {
	let r = null, i, a = K(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Dr(d), h = Dr(a.clientWidth - (u + f)), g = Dr(a.clientHeight - (d + p)), _ = Dr(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: R(0, L(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!Yi(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!y) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			y = !1;
		}
		try {
			r = new IntersectionObserver(b, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(b, v);
		}
		r.observe(e);
	}
	let c = G(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function Zi(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = Ti(e), u = i || a ? [...l ? Si(l) : [], ...t ? Si(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? Xi(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? Q(e) : null;
	c && g();
	function g() {
		let t = Q(e);
		h && !Yi(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var Qi = ri, $i = ii, ea = Zr, ta = oi, na = ei, ra = Xr, ia = ai, aa = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...Ji,
		...i.platform,
		_c: r
	};
	return Yr(e, t, {
		...i,
		platform: a
	});
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+popper@1.49.2/node_modules/@zag-js/popper/dist/get-anchor.mjs
function oa(e = 0, t = 0, n = 0, r = 0) {
	if (typeof DOMRect == "function") return new DOMRect(e, t, n, r);
	let i = {
		x: e,
		y: t,
		width: n,
		height: r,
		top: t,
		right: e + n,
		bottom: t + r,
		left: e
	};
	return {
		...i,
		toJSON: () => i
	};
}
function sa(e) {
	if (!e) return oa();
	let { x: t, y: n, width: r, height: i } = e;
	return oa(t, n, r, i);
}
function ca(e, t) {
	return {
		contextElement: w(e) ? e : e?.contextElement,
		getBoundingClientRect: () => {
			let n = e, r = t?.(n);
			return r || !n ? sa(r) : n.getBoundingClientRect();
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+popper@1.49.2/node_modules/@zag-js/popper/dist/middleware.mjs
var la = (e) => ({
	variable: e,
	reference: `var(${e})`
}), $ = {
	arrowSize: la("--arrow-size"),
	arrowSizeHalf: la("--arrow-size-half"),
	arrowBg: la("--arrow-background"),
	transformOrigin: la("--transform-origin"),
	arrowOffset: la("--arrow-offset")
}, ua = (e) => e === "top" || e === "bottom" ? "y" : "x";
function da(e, t) {
	return {
		name: "transformOrigin",
		fn(n) {
			let { elements: r, middlewareData: i, placement: a, rects: o, y: s } = n, c = a.split("-")[0], l = ua(c), u = i.arrow?.x || 0, d = i.arrow?.y || 0, f = t?.clientWidth || 0, p = t?.clientHeight || 0, m = u + f / 2, h = d + p / 2, g = Math.abs(i.shift?.y || 0), _ = o.reference.height / 2, v = p / 2, y = e.offset?.mainAxis ?? e.gutter, b = typeof y == "number" ? y + v : y ?? v, x = g > b, S = {
				top: `${m}px calc(100% + ${b}px)`,
				bottom: `${m}px ${-b}px`,
				left: `calc(100% + ${b}px) ${h}px`,
				right: `${-b}px ${h}px`
			}[c], C = `${m}px ${o.reference.y + _ - s}px`, w = !!e.overlap && l === "y" && x;
			return r.floating.style.setProperty($.transformOrigin.variable, w ? C : S), { data: { transformOrigin: w ? C : S } };
		}
	};
}
var fa = {
	name: "rects",
	fn({ rects: e }) {
		return { data: e };
	}
}, pa = (e) => {
	if (e) return {
		name: "shiftArrow",
		fn({ placement: t, middlewareData: n }) {
			if (!n.arrow) return {};
			let { x: r, y: i } = n.arrow, a = t.split("-")[0];
			return Object.assign(e.style, {
				left: r == null ? "" : `${r}px`,
				top: i == null ? "" : `${i}px`,
				[a]: `calc(100% + ${$.arrowOffset.reference})`
			}), {};
		}
	};
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+popper@1.49.2/node_modules/@zag-js/popper/dist/placement.mjs
function ma(e) {
	let [t, n] = e.split("-");
	return {
		side: t,
		align: n,
		hasAlign: n != null
	};
}
function ha(e) {
	return e.split("-")[0];
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+popper@1.49.2/node_modules/@zag-js/popper/dist/get-placement.mjs
var ga = {
	strategy: "absolute",
	placement: "bottom",
	listeners: !0,
	restoreStyles: !1,
	applyStyles: !0,
	gutter: 8,
	flip: !0,
	slide: !0,
	overlap: !1,
	sameWidth: !1,
	fitViewport: !1,
	overflowPadding: 8,
	arrowPadding: 4
};
function _a(e, t) {
	let n = e.devicePixelRatio || 1;
	return Math.round(t * n) / n;
}
function va(e, t) {
	return e != null && Math.abs(e - t) < .5;
}
function ya(e) {
	return typeof e == "function" ? e() : e === "clipping-ancestors" ? "clippingAncestors" : e;
}
function ba(e, t, n) {
	return ra({
		element: e || t.createElement("div"),
		padding: n.arrowPadding
	});
}
function xa(e, t) {
	if (!yt(t.offset ?? t.gutter)) return Qi(({ placement: n }) => {
		let r = (e?.clientHeight || 0) / 2, i = t.offset?.mainAxis ?? t.gutter, a = typeof i == "number" ? i + r : i ?? r, { hasAlign: o } = ma(n), s = o ? void 0 : t.shift;
		return At({
			crossAxis: t.offset?.crossAxis ?? s,
			mainAxis: a,
			alignmentAxis: t.shift
		});
	});
}
function Sa(e) {
	if (e.flip) return ea(() => {
		let t = ya(e.boundary);
		return {
			...t ? { boundary: t } : void 0,
			padding: e.overflowPadding,
			fallbackPlacements: e.flip === !0 ? void 0 : e.flip
		};
	});
}
function Ca(e) {
	if (!(!e.slide && !e.overlap)) return $i(() => {
		let t = ya(e.boundary);
		return {
			...t ? { boundary: t } : void 0,
			mainAxis: e.slide,
			crossAxis: e.overlap,
			padding: e.overflowPadding,
			limiter: ia()
		};
	});
}
function wa(e) {
	if (e.sizeMiddleware === !1 && !e.sameWidth && !e.fitViewport) return;
	let t, n, r, i;
	return ta(() => {
		let a = ya(e.boundary);
		return {
			padding: e.overflowPadding,
			...a ? { boundary: a } : void 0,
			apply({ elements: e, rects: a, availableHeight: o, availableWidth: s }) {
				let c = e.floating, l = Math.round(a.reference.width), u = Math.round(a.reference.height);
				s = Math.floor(s), o = Math.floor(o), va(t, l) || (c.style.setProperty("--reference-width", `${l}px`), t = l), va(n, u) || (c.style.setProperty("--reference-height", `${u}px`), n = u), va(r, s) || (c.style.setProperty("--available-width", `${s}px`), r = s), va(i, o) || (c.style.setProperty("--available-height", `${o}px`), i = o);
			}
		};
	});
}
function Ta(e) {
	if (e.hideWhenDetached) return na(() => ({
		strategy: "referenceHidden",
		boundary: ya(e.boundary) ?? "clippingAncestors"
	}));
}
function Ea(e) {
	return e ? e === !0 ? {
		ancestorResize: !0,
		ancestorScroll: !0,
		elementResize: !0,
		layoutShift: !0
	} : e : {};
}
var Da = [
	"transform",
	"visibility",
	"pointer-events",
	"--x",
	"--y",
	"--z-index",
	"z-index",
	"--reference-width",
	"--reference-height",
	"--available-width",
	"--available-height",
	"--transform-origin"
], Oa = [
	"top",
	"right",
	"bottom",
	"left"
], ka = /* @__PURE__ */ new WeakSet();
function Aa(e, t) {
	let n = e.style.getPropertyValue("z-index"), r = ka.has(e), i = r && n === "var(--z-index)";
	r && !i && ka.delete(e);
	let a = E(t).zIndex;
	if (a === "auto") {
		i && (e.style.removeProperty("z-index"), ka.delete(e));
		return;
	}
	n && !i || (e.style.setProperty("--z-index", a), e.style.setProperty("z-index", "var(--z-index)"), ka.add(e));
}
function ja(e, t) {
	if (!e) return Ot;
	let n = new Map(t.map((t) => [t, e.style.getPropertyValue(t)]));
	return () => {
		n.forEach((t, n) => {
			t ? e.style.setProperty(n, t) : e.style.removeProperty(n);
		}), e.style.length === 0 && e.removeAttribute("style");
	};
}
function Ma(e) {
	return e == null ? null : w(e) ? e : typeof e == "object" && e && "contextElement" in e && e.contextElement ? e.contextElement : e;
}
function Na(e, t, n = {}) {
	let r = () => (typeof t == "function" ? t() : t) ?? null, i = () => {
		let t = typeof e == "function" ? e() : e;
		return n.getAnchorElement?.() ?? t;
	}, a = () => {
		let e = i();
		return !e && !n.getAnchorRect ? null : ca(e, n.getAnchorRect);
	}, o = Object.assign({}, ga, n), s = [], c = null, l, u;
	function d(e) {
		if (l?.(), u?.(), c = e, o.restoreStyles) {
			let t = ja(e, Da);
			l = () => {
				t(), ka.delete(e);
			};
		} else l = void 0;
		let t = e.querySelector("[data-part=arrow]");
		u = o.restoreStyles ? ja(t, Oa) : void 0, s = [
			xa(t, o),
			Sa(o),
			Ca(o),
			ba(t, e.ownerDocument, o),
			pa(t),
			da({
				gutter: o.gutter,
				offset: o.offset,
				overlap: o.overlap
			}, t),
			wa(o),
			Ta(o),
			fa
		];
	}
	let { placement: f, strategy: p, onComplete: m, onPositioned: h } = o, g, _, v = !1, y, b, x = Ot, S = Ea(o.listeners);
	function w() {
		if (!o.listeners) return;
		let e = i(), t = a(), n = r();
		!t || !n || (Ma(e) !== Ma(y) || n !== b) && (x(), y = e, b = n, x = Zi(t, n, E, S));
	}
	async function T() {
		w();
		let e = r();
		if (!e) return;
		e !== c && (d(e), v = !1);
		let t = a();
		if (!t) return;
		let n = await aa(t, e, {
			placement: f,
			middleware: s,
			strategy: p
		}), i = C(e), l = _a(i, n.x), u = _a(i, n.y);
		if (m?.({
			...n,
			x: l,
			y: u
		}), o.applyStyles !== !1 && (va(g, l) || (e.style.setProperty("--x", `${l}px`), g = l), va(_, u) || (e.style.setProperty("--y", `${u}px`), _ = u), o.hideWhenDetached && (n.middlewareData.hide?.referenceHidden ? (e.style.setProperty("visibility", "hidden"), e.style.setProperty("pointer-events", "none")) : (e.style.removeProperty("visibility"), e.style.removeProperty("pointer-events"))), !v)) {
			let t = e.firstElementChild;
			t && (Aa(e, t), v = !0);
		}
	}
	async function E() {
		n.updatePosition ? (await n.updatePosition({
			updatePosition: T,
			floatingElement: r()
		}), h?.({ placed: !0 })) : await T();
	}
	return E(), () => {
		x(), u?.(), l?.(), h?.({ placed: !1 });
	};
}
function Pa(e, t, n = {}) {
	let { defer: r, ...i } = n, a = r ? Be : (e) => e(), o = [];
	return o.push(a(() => {
		o.push(Na(e, t, i));
	})), () => {
		o.forEach((e) => e?.());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+popper@1.49.2/node_modules/@zag-js/popper/dist/get-styles.mjs
var Fa = {
	bottom: "rotate(45deg)",
	left: "rotate(135deg)",
	top: "rotate(225deg)",
	right: "rotate(315deg)"
};
function Ia(e = {}) {
	let { placement: t, sameWidth: n, fitViewport: r, strategy: i = "absolute", applyStyles: a = !0 } = e;
	return {
		arrow: {
			position: "absolute",
			width: $.arrowSize.reference,
			height: $.arrowSize.reference,
			[$.arrowSizeHalf.variable]: `calc(${$.arrowSize.reference} / 2)`,
			[$.arrowOffset.variable]: `calc(${$.arrowSizeHalf.reference} * -1)`
		},
		arrowTip: {
			transform: t ? Fa[t.split("-")[0]] : void 0,
			background: $.arrowBg.reference,
			top: "0",
			left: "0",
			width: "100%",
			height: "100%",
			position: "absolute",
			zIndex: "inherit"
		},
		floating: {
			position: i,
			isolation: "isolate",
			minWidth: n ? void 0 : "max-content",
			width: n ? "var(--reference-width)" : void 0,
			maxWidth: r ? "var(--available-width)" : void 0,
			maxHeight: r ? "var(--available-height)" : void 0,
			pointerEvents: t ? void 0 : "none",
			top: "0px",
			left: "0px",
			transform: t ? "translate3d(var(--x, 0), var(--y, -100vh), 0)" : "translate3d(0, -100vh, 0)",
			zIndex: a === !1 ? "var(--z-index)" : void 0
		}
	};
}
//#endregion
export { Ve as $, jt as A, $e as B, pn as C, Nt as D, It as E, pt as F, Ye as G, tt as H, ut as I, qe as J, Ze as K, at as L, bt as M, vt as N, At as O, gt as P, ze as Q, ot as R, fn as S, Ft as T, Je as U, et as V, Xe as W, Ue as X, He as Y, Ke as Z, kn as _, Cr as a, A as at, Sn as b, nr as c, Ce as ct, Yn as d, we as dt, Be as et, qn as f, _e as ft, Nn as g, E as gt, zn as h, ce as ht, xr as i, Me as it, kt as j, Mt as k, Zn as l, ve as lt, Kn as m, me as mt, Pa as n, Oe as nt, Sr as o, ke as ot, Jn as p, de as pt, Qe as q, ha as r, Ne as rt, wr as s, ye as st, Ia as t, Pe as tt, $n as u, Se as ut, An as v, Ht as w, dn as x, En as y, rt as z };
