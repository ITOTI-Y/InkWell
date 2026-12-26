import { E as e, u as t } from "./use-environment-context-CgnDpNEm.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/resize-observer.mjs
function n(n) {
	let r = /* @__PURE__ */ new WeakMap(), i, a = /* @__PURE__ */ new WeakMap(), o = (e) => i || (i = new e.ResizeObserver((e) => {
		for (let t of e) {
			a.set(t.target, t);
			let e = r.get(t.target);
			if (e) for (let n of e) n(t);
		}
	}), i);
	return {
		observe: (i, a) => {
			let s = t(i);
			if (typeof s.ResizeObserver != "function") return e;
			let c = r.get(i) || /* @__PURE__ */ new Set();
			return c.add(a), r.set(i, c), o(s).observe(i, n), () => {
				let e = r.get(i);
				e && (e.delete(a), e.size === 0 && (r.delete(i), o(s).unobserve(i)));
			};
		},
		unobserve: (e) => {
			r.delete(e), i?.unobserve(e);
		}
	};
}
var r = /* @__PURE__ */ n({ box: "border-box" }), { floor: i, abs: a, round: o, min: s, max: c, pow: l, sign: u } = Math, d = (e) => Number.isNaN(e), f = (e) => d(e) ? 0 : e, p = (e, t) => (e % t + t) % t, m = (e, t, n) => e === 0 ? n : t[e - 1], h = (e, t, n) => e === t.length - 1 ? n : t[e + 1], g = (e, t) => f(e) >= t, _ = (e, t) => f(e) <= t, v = (e, t, n) => {
	let r = f(e);
	return (t == null || r >= t) && (n == null || r <= n);
}, y = (e, t, n) => o((f(e) - t) / n) * n + t, b = (e, t, n) => s(c(f(e), t), n), x = (e) => b(e, 0, 1), S = (e, t, n) => (f(e) - t) / (n - t), C = (e, t, n, r) => b(y(e * (n - t) + t, t, r), t, n), w = (e, t) => {
	let n = e, r = t.toString(), i = r.indexOf("."), a = i >= 0 ? r.length - i : 0;
	if (a > 0) {
		let e = l(10, a);
		n = o(n * e) / e;
	}
	return n;
}, T = (e, t) => typeof t == "number" ? i(e * t + .5) / t : o(e), E = (e, t, n, r) => {
	let s = t == null ? 0 : Number(t), c = Number(n), f = (e - s) % r, p = a(f) * 2 >= r ? e + u(f) * (r - a(f)) : e - f;
	if (p = w(p, r), !d(s) && p < s) p = s;
	else if (!d(c) && p > c) {
		let e = l(10, Math.max(N(s), N(c), N(r))), t = i((o(c * e) - o(s * e)) / o(r * e)), n = s + t * r;
		p = t <= 0 || n < s ? c : n;
	}
	return w(p, r);
}, D = (e, t, n) => e[t] === n ? e : [
	...e.slice(0, t),
	n,
	...e.slice(t + 1)
];
function O(e, t) {
	let n = m(e, t.values, t.min), r = h(e, t.values, t.max), i = t.values.slice();
	return function(a) {
		let o = E(a, n, r, t.step);
		return i = D(i, e, a), i[e] = o, i;
	};
}
function k(e, t) {
	let n = t.values[e] + t.step;
	return O(e, t)(n);
}
function A(e, t) {
	let n = t.values[e] - t.step;
	return O(e, t)(n);
}
var j = (e, t, n, r) => e.map((i, a) => ({
	min: a === 0 ? t : e[a - 1] + r,
	max: a === e.length - 1 ? n : e[a + 1] - r,
	value: i
})), M = (e, t) => {
	let [n, r] = e, [i, a] = t;
	return (e) => n === r || i === a ? i : i + (a - i) / (r - n) * (e - n);
}, N = (e) => {
	if (!Number.isFinite(e)) return 0;
	let t = 1, n = 0;
	for (; Math.round(e * t) / t !== e;) t *= 10, n += 1;
	return n;
}, P = (e, t, n) => {
	let r = t === "+" ? e + n : e - n;
	if (e % 1 != 0 || n % 1 != 0) {
		let i = 10 ** Math.max(N(e), N(n));
		e = Math.round(e * i), n = Math.round(n * i), r = t === "+" ? e + n : e - n, r /= i;
	}
	return r;
}, F = (e, t) => P(f(e), "+", t), I = (e, t) => P(f(e), "-", t), L = (e) => typeof e == "number" ? `${e}px` : e;
//#endregion
export { L as _, C as a, j as c, g as d, _ as f, E as g, D as h, k as i, M as l, T as m, b as n, A as o, v as p, I as r, S as s, x as t, F as u, p as v, r as y };
