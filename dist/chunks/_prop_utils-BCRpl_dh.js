import { E as e, a as t, d as n, g as r, h as i, l as a, m as o, o as s, p as c, s as l, u, v as d, x as f, y as p } from "./use-environment-context-CgnDpNEm.js";
import { $ as m, D as h, H as g, Q as ee, V as _, Y as te, Z as v, at as y, ct as ne, et as b, gt as x, ht as re, j as ie, pt as S, tt as C } from "./get-styles-CUARyw1E.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/controller.mjs
var w = /* @__PURE__ */ new Set([
	"menu",
	"listbox",
	"dialog",
	"grid",
	"tree",
	"region",
	"application"
]), T = (e) => w.has(e), E = (e) => e.getAttribute("aria-controls")?.split(" ") || [];
function ae(e, t) {
	let n = /* @__PURE__ */ new Set(), r = a(e), i = (e) => {
		let a = e.querySelectorAll("[aria-controls]");
		for (let e of a) {
			if (e.getAttribute("aria-expanded") !== "true") continue;
			let a = E(e);
			for (let e of a) {
				if (!e || n.has(e)) continue;
				n.add(e);
				let a = r.getElementById(e);
				if (a) {
					let e = a.getAttribute("role"), n = a.getAttribute("aria-modal") === "true";
					if (e && T(e) && !n && (a === t || a.contains(t) || i(a))) return !0;
				}
			}
		}
		return !1;
	};
	return i(e);
}
function D(e, t) {
	let n = a(e), r = /* @__PURE__ */ new Set(), i = (e) => {
		let a = e.querySelectorAll("[aria-controls]");
		for (let e of a) {
			if (e.getAttribute("aria-expanded") !== "true") continue;
			let a = E(e);
			for (let e of a) {
				if (!e || r.has(e)) continue;
				r.add(e);
				let a = n.getElementById(e);
				if (a) {
					let e = a.getAttribute("role"), n = a.getAttribute("aria-modal") === "true";
					e && w.has(e) && !n && (t(a), i(a));
				}
			}
		}
	};
	i(e);
}
function O(e) {
	let t = /* @__PURE__ */ new Set();
	return D(e, (n) => {
		e.contains(n) || t.add(n);
	}), Array.from(t);
}
function oe(e) {
	let t = e.getAttribute("role");
	return !!(t && w.has(t));
}
function se(e) {
	return e.hasAttribute("aria-controls") && e.getAttribute("aria-expanded") === "true";
}
function ce(e) {
	return se(e) ? !0 : !!e.querySelector?.("[aria-controls][aria-expanded=\"true\"]");
}
function le(e) {
	if (!e.id) return !1;
	let t = a(e), n = CSS.escape(e.id), r = `[aria-controls~="${n}"][aria-expanded="true"], [aria-controls="${n}"][aria-expanded="true"]`;
	return !!(t.querySelector(r) && oe(e));
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/tabbable.mjs
var ue = (e) => d(e) && e.tagName === "IFRAME", de = /^(audio|video|details)$/;
function fe(e) {
	let t = e.getAttribute("tabindex");
	return t ? parseInt(t, 10) : NaN;
}
var pe = (e) => !Number.isNaN(fe(e)), me = (e) => fe(e) < 0;
function he(e) {
	return p(e) && e.type === "radio";
}
function ge(e) {
	if (!he(e) || !e.name || e.checked) return !0;
	let t = `input[type="radio"][name="${CSS.escape(e.name)}"]`, n = e.form ?? e.ownerDocument, r = Array.from(n.querySelectorAll(t)).filter((t) => t.form === e.form && M(t)), i = r.find((e) => e.checked);
	return i ? i === e : r[0] === e;
}
function _e(e, t) {
	if (!t) return null;
	if (t === !0) return e.shadowRoot || null;
	let n = t(e);
	return (n === !0 ? e.shadowRoot : n) || null;
}
function k(e, t, n) {
	let r = [...e], i = [...e], a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
	e.forEach((e, t) => o.set(e, t));
	let s = 0;
	for (; s < i.length;) {
		let e = i[s++];
		if (!e || a.has(e)) continue;
		a.add(e);
		let c = _e(e, t);
		if (c) {
			let t = Array.from(c.querySelectorAll(A)).filter(n), a = o.get(e);
			if (a !== void 0) {
				let e = a + 1;
				r.splice(e, 0, ...t), t.forEach((t, n) => {
					o.set(t, e + n);
				});
				for (let n = e + t.length; n < r.length; n++) o.set(r[n], n);
			} else {
				let e = r.length;
				r.push(...t), t.forEach((t, n) => {
					o.set(t, e + n);
				});
			}
			i.push(...t);
		}
	}
	return r;
}
var A = "input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), details > summary:first-of-type", j = (e, t = {}) => {
	if (!e) return [];
	let { includeContainer: n = !1, getShadowRoot: r } = t, i = Array.from(e.querySelectorAll(A));
	(n == 1 || n == "if-empty" && i.length === 0) && d(e) && M(e) && i.unshift(e);
	let a = [];
	for (let e of i) if (M(e)) {
		if (ue(e) && e.contentDocument) {
			let t = e.contentDocument.body;
			a.push(...j(t, { getShadowRoot: r }));
			continue;
		}
		a.push(e);
	}
	return r ? k(a, r, M) : a;
};
function M(e) {
	return !d(e) || e.closest("[inert]") ? !1 : e.matches(A) && r(e);
}
function N(e, t = {}) {
	if (!e) return [];
	let { includeContainer: n, getShadowRoot: r } = t, i = Array.from(e.querySelectorAll(A));
	n && P(e) && i.unshift(e);
	let a = [];
	for (let e of i) if (P(e)) {
		if (ue(e) && e.contentDocument) {
			let t = e.contentDocument.body;
			a.push(...N(t, { getShadowRoot: r }));
			continue;
		}
		a.push(e);
	}
	if (r) {
		let e = k(a, r, P);
		return !e.length && n ? i : e;
	}
	return !a.length && n ? i : a;
}
function P(e) {
	return d(e) && e.tabIndex > 0 ? !0 : !M(e) || me(e) ? !1 : ge(e);
}
function ve(e, t = {}) {
	let n = N(e, t);
	return [n[0] || null, n[n.length - 1] || null];
}
function F(e) {
	return e.tabIndex < 0 && (de.test(e.localName) || o(e)) && !pe(e) ? 0 : e.tabIndex;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/initial-focus.mjs
function ye(e) {
	let { root: t, getInitialEl: n, filter: r, enabled: i = !0 } = e;
	if (!i) return !1;
	let a = typeof n == "function" ? n() : n;
	return a !== !1 && (a ||= t?.matches("[data-autofocus],[autofocus]") ? t : t?.querySelector("[data-autofocus],[autofocus]"), a ||= N(t).filter((e) => !r || r(e)).find((e) => !e.hasAttribute("data-no-autofocus")), a || t || void 0);
}
function be(e) {
	let t = e.currentTarget;
	if (!t) return !1;
	let [r, i] = ve(t);
	return !(n(r) && e.shiftKey || n(i) && !e.shiftKey || !r && !i);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/mutation-observer.mjs
var I = /* @__PURE__ */ new WeakMap();
function xe(e) {
	let t = {
		childList: !!e.childList,
		subtree: !!e.subtree,
		attributes: e.attributes ?? (e.attributeOldValue !== void 0 || e.attributeFilter !== void 0),
		characterData: e.characterData ?? e.characterDataOldValue !== void 0,
		attributeOldValue: !!e.attributeOldValue,
		characterDataOldValue: !!e.characterDataOldValue
	};
	return e.attributeFilter !== void 0 && (t.attributeFilter = [...new Set(e.attributeFilter)].sort()), t;
}
function L(t) {
	let n = xe(t), r = JSON.stringify(n);
	return { observe(t, i) {
		let a = u(t);
		if (typeof a.MutationObserver != "function") return e;
		let o = I.get(t) ?? /* @__PURE__ */ new Map(), s = o.get(r);
		if (!s) {
			let e = /* @__PURE__ */ new Set(), i = new a.MutationObserver((t) => {
				for (let n of [...e]) if (e.has(n)) try {
					n(t);
				} catch (e) {
					a.queueMicrotask(() => {
						throw e;
					});
				}
			});
			i.observe(t, n), s = {
				observer: i,
				listeners: e
			}, o.set(r, s), I.set(t, o);
		}
		let c = (e) => i(e);
		return s.listeners.add(c), () => {
			!s.listeners.delete(c) || s.listeners.size > 0 || (s.observer.disconnect(), o.delete(r), o.size === 0 && I.delete(t));
		};
	} };
}
function Se(e, t) {
	if (!e) return;
	let { attributes: n, callback: r } = t, i = new (e.ownerDocument.defaultView || window).MutationObserver((e) => {
		for (let t of e) t.type === "attributes" && t.attributeName && n.includes(t.attributeName) && r(t);
	});
	return i.observe(e, {
		attributes: !0,
		attributeFilter: n
	}), () => i.disconnect();
}
function Ce(e, t) {
	let { defer: n } = t, r = n ? b : (e) => e(), i = [];
	return i.push(r(() => {
		let n = typeof e == "function" ? e() : e;
		i.push(Se(n, t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
function we(e, t) {
	let { callback: n } = t;
	if (!e) return;
	let r = new (e.ownerDocument.defaultView || window).MutationObserver(n);
	return r.observe(e, {
		childList: !0,
		subtree: !0
	}), () => r.disconnect();
}
function Te(e, t) {
	let { defer: n } = t, r = n ? b : (e) => e(), i = [];
	return i.push(r(() => {
		let n = typeof e == "function" ? e() : e;
		i.push(we(n, t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/rendered-parts.mjs
var Ee = /* @__PURE__ */ L({
	childList: !0,
	subtree: !0
});
function De(e) {
	let { getContainerEl: t, getRootNode: n, parts: r, onChange: i } = e, a = Object.keys(r), o, s = () => {
		let e = {};
		for (let t of a) e[t] = !!r[t]();
		o && a.every((t) => o[t] === e[t]) || (o = e, i(e));
	}, c, l = () => {
		let e = t();
		return e ? (c?.(), s(), c = Ee.observe(e, s), !0) : !1;
	}, u = b(() => {
		if (l()) return;
		s();
		let e = n?.();
		e && (c = Ee.observe(e, l));
	});
	return () => {
		u(), c?.();
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/wait-for.mjs
function Oe(e, t, n) {
	let { signal: r } = t;
	return [new Promise((t, i) => {
		let a = setTimeout(() => {
			i(/* @__PURE__ */ Error(`Timeout of ${n}ms exceeded`));
		}, n);
		r.addEventListener("abort", () => {
			clearTimeout(a), i(new DOMException("Promise aborted", "AbortError"));
		}), e.then((e) => {
			r.aborted || (clearTimeout(a), t(e));
		}).catch((e) => {
			r.aborted || (clearTimeout(a), i(e));
		});
	}), () => t.abort()];
}
function ke(e, t) {
	let { timeout: n, rootNode: r } = t, i = u(r), a = l(r), o = new i.AbortController(), s, c = Oe(new Promise((t) => {
		let n = e();
		if (n) {
			t(n);
			return;
		}
		s = new i.MutationObserver(() => {
			let n = e();
			n && n.isConnected && (s?.disconnect(), t(n));
		}), s.observe(a.body, {
			childList: !0,
			subtree: !0
		});
	}), o, n), d = () => s?.disconnect();
	return c[0].then(d, d), c;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/when-node.mjs
var Ae = /* @__PURE__ */ L({
	childList: !0,
	subtree: !0
});
function je(t, n, r = {}) {
	let { defer: i, onMissing: a, getRootNode: o } = r, s = () => typeof t == "function" ? t() : t, c = [], l = (e) => {
		if (!e) return a?.();
		c.push(n(e));
	};
	if (!i) l(s());
	else {
		let t = !1;
		c.push(() => {
			t = !0;
		}), queueMicrotask(() => {
			if (t) return;
			let n = s();
			if (n) {
				l(n);
				return;
			}
			let r = !1, i = (e) => {
				t || r || (r = !0, u(), d(), l(e));
			}, a = o?.(), u = a ? Ae.observe(a, () => {
				let e = s();
				e && i(e);
			}) : e, d = b(() => i(s()));
			c.push(u, d);
		});
	}
	return () => {
		c.forEach((e) => e?.());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+aria-hidden@1.49.2/node_modules/@zag-js/aria-hidden/dist/walk-tree-outside.mjs
var R = /* @__PURE__ */ new WeakMap(), z = /* @__PURE__ */ new WeakMap(), B = {}, V = 0, H = (e) => e && (e.host || H(e.parentNode)), Me = (e, t) => t.map((t) => {
	if (e.contains(t)) return t;
	let n = H(t);
	return n && e.contains(n) ? n : (console.error("[zag-js > ariaHidden] target", t, "in not contained inside", e, ". Doing nothing"), null);
}).filter((e) => !!e), Ne = /* @__PURE__ */ new Set([
	"script",
	"output",
	"status",
	"next-route-announcer"
]), Pe = (e) => Ne.has(e.localName) || e.role === "status" || e.hasAttribute("aria-live") ? !0 : e.matches("[data-live-announcer]"), Fe = (e, t) => {
	var n;
	let { parentNode: r, markerName: i, attribute: a, followControlledElements: o = !0 } = t, s = a === "aria-hidden" ? "true" : "", c = e.filter((e) => r.contains(e));
	if (!c.length) return () => {};
	(n = B)[i] || (n[i] = /* @__PURE__ */ new WeakMap());
	let l = B[i], u = [], f = /* @__PURE__ */ new Set(), p = new Set(c), m = (e) => {
		!e || f.has(e) || (f.add(e), m(e.parentNode));
	};
	c.forEach((e) => {
		m(e), o && d(e) && D(e, (e) => {
			m(e), p.add(e);
		});
	});
	let h = (e) => {
		!e || p.has(e) || Array.prototype.forEach.call(e.children, (e) => {
			if (f.has(e)) h(e);
			else try {
				if (Pe(e)) return;
				let t = a === "aria-hidden" ? e.getAttribute(a) === "true" : e.hasAttribute(a), n = (R.get(e) || 0) + 1, r = (l.get(e) || 0) + 1;
				R.set(e, n), l.set(e, r), u.push(e), n === 1 && t && z.set(e, !0), r === 1 && e.setAttribute(i, ""), t || e.setAttribute(a, s);
			} catch (t) {
				console.error("[zag-js > ariaHidden] cannot operate on ", e, t);
			}
		});
	};
	return h(r), f.clear(), V++, () => {
		u.forEach((e) => {
			let t = R.get(e) - 1, n = l.get(e) - 1;
			R.set(e, t), l.set(e, n), t || (z.has(e) || e.removeAttribute(a), z.delete(e)), n || e.removeAttribute(i);
		}), V--, V || (R = /* @__PURE__ */ new WeakMap(), z = /* @__PURE__ */ new WeakMap(), B = {});
	};
};
function Ie() {
	let e = [];
	return {
		add(t) {
			e[e.length - 1]?.pause(), e.push(t), t.resume();
		},
		remove(t) {
			let n = e.indexOf(t);
			if (n === -1) return;
			let r = n === e.length - 1;
			e.splice(n, 1), r && (t.pause(), e[e.length - 1]?.resume());
		}
	};
}
var U = /* @__PURE__ */ new WeakMap(), Le = (e) => {
	let t = U.get(e);
	return t || (t = Ie(), U.set(e, t)), t;
}, Re = (e, t) => {
	let { parentNode: n, attribute: r, followControlledElements: a = !0 } = t, o = Me(n, Array.isArray(e) ? e : [e]);
	if (!o.length) return () => {};
	let s = r === "aria-hidden" ? "[aria-hidden=\"true\"]" : "[inert]", c, l, d = () => {
		let e = c;
		c = Fe(o, t), e?.();
	}, f = () => {
		c?.(), c = void 0;
	}, p = {
		pause() {
			l?.disconnect(), l = void 0, f();
		},
		resume() {
			d(), a && (l = new (u(n)).MutationObserver((e) => {
				e.some(({ target: e }) => i(e) && !e.closest(s)) && d();
			}), l.observe(n, {
				attributes: !0,
				attributeFilter: ["aria-expanded"],
				subtree: !0
			}));
		}
	}, m = Le(n.ownerDocument);
	return m.add(p), () => m.remove(p);
}, ze = (e) => (Array.isArray(e) ? e[0] : e).ownerDocument.body, Be = (e, t = ze(e), n = "data-aria-hidden", r = !0) => {
	if (t) return Re(e, {
		parentNode: t,
		markerName: n,
		attribute: "aria-hidden",
		followControlledElements: r
	});
}, Ve = (e) => {
	let t = requestAnimationFrame(() => e());
	return () => cancelAnimationFrame(t);
};
function He(e, t = {}) {
	let { defer: n = !0 } = t, r = n ? Ve : (e) => e(), i = [];
	return i.push(r(() => {
		let t = (typeof e == "function" ? e() : e).filter(Boolean);
		t.length !== 0 && i.push(Be(t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+interact-outside@1.49.2/node_modules/@zag-js/interact-outside/dist/frame-utils.mjs
function Ue(e) {
	let t = {
		each(t) {
			for (let n = 0; n < e.frames?.length; n += 1) {
				let r = e.frames[n];
				r && t(r);
			}
		},
		addEventListener(e, n, r) {
			return t.each((t) => {
				try {
					t.document.addEventListener(e, n, r);
				} catch {}
			}), () => {
				try {
					t.removeEventListener(e, n, r);
				} catch {}
			};
		},
		removeEventListener(e, n, r) {
			t.each((t) => {
				try {
					t.document.removeEventListener(e, n, r);
				} catch {}
			});
		}
	};
	return t;
}
function We(e) {
	let t = e.frameElement == null ? null : e.parent.document;
	return {
		addEventListener: (e, n, r) => {
			try {
				t?.addEventListener(e, n, r);
			} catch {}
			return () => {
				try {
					t?.removeEventListener(e, n, r);
				} catch {}
			};
		},
		removeEventListener: (e, n, r) => {
			try {
				t?.removeEventListener(e, n, r);
			} catch {}
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+interact-outside@1.49.2/node_modules/@zag-js/interact-outside/dist/index.mjs
var W = "pointerdown.outside", Ge = "focus.outside";
function Ke(e) {
	for (let t of e) if (d(t) && M(t)) return !0;
	return !1;
}
var qe = (e) => "clientY" in e;
function Je(e, t) {
	if (!qe(t) || !e) return !1;
	let n = e.getBoundingClientRect();
	return n.width === 0 || n.height === 0 ? !1 : n.top <= t.clientY && t.clientY <= n.top + n.height && n.left <= t.clientX && t.clientX <= n.left + n.width;
}
function Ye(e, t) {
	return e.y <= t.y && t.y <= e.y + e.height && e.x <= t.x && t.x <= e.x + e.width;
}
function Xe(e, t) {
	if (!t || !qe(e)) return !1;
	let n = t.scrollHeight > t.clientHeight, r = n && e.clientX > t.offsetLeft + t.clientWidth, i = t.scrollWidth > t.clientWidth, a = i && e.clientY > t.offsetTop + t.clientHeight;
	return Ye({
		x: t.offsetLeft,
		y: t.offsetTop,
		width: t.clientWidth + (n ? 16 : 0),
		height: t.clientHeight + (i ? 16 : 0)
	}, {
		x: e.clientX,
		y: e.clientY
	}) ? r || a : !1;
}
function Ze(e, n) {
	let { exclude: r, onFocusOutside: i, onPointerDownOutside: a, onInteractOutside: o, defer: s, followControlledElements: c = !0 } = n;
	if (!e) return;
	let p = l(e), m = u(e), h = Ue(m), g = We(m);
	function _(n, i) {
		if (!d(i) || !i.isConnected || t(e, i) || Je(e, n) || c && ae(e, i)) return !1;
		let a = p.querySelector(`[aria-controls="${e.id}"]`);
		return a && Xe(n, te(a)) || Xe(n, te(e)) ? !1 : !r?.(i);
	}
	let v = /* @__PURE__ */ new Set(), x = f(e?.getRootNode()), S = !1;
	function w(t) {
		S = !0;
		let n = () => {
			S = !1;
		};
		p.addEventListener("pointerup", n, { once: !0 }), m.addEventListener("pointerup", n, { once: !0 });
		function r(n) {
			let r = s && !re() ? b : (e) => e(), i = n ?? t, c = i?.composedPath?.() ?? [i?.target];
			r(() => {
				let n = x ? c[0] : y(t);
				if (!(!e || !_(t, n))) {
					if (a || o) {
						let t = ie(a, o);
						e.addEventListener(W, t, { once: !0 });
					}
					$e(e, W, {
						bubbles: !1,
						cancelable: !0,
						detail: {
							originalEvent: i,
							contextmenu: ne(i),
							focusable: Ke(c),
							target: n
						}
					});
				}
			});
		}
		t.pointerType === "touch" ? (v.forEach((e) => e()), v.add(C(p, "click", r, { once: !0 })), v.add(g.addEventListener("click", r, { once: !0 })), v.add(h.addEventListener("click", r, { once: !0 }))) : r();
	}
	let T = /* @__PURE__ */ new Set(), E = setTimeout(() => {
		T.add(C(p, "pointerdown", w, !0)), T.add(g.addEventListener("pointerdown", w, !0)), T.add(h.addEventListener("pointerdown", w, !0));
	}, 0), D = ee.create();
	function O(t) {
		S || (s ? (e) => D.request(e) : (e) => e())(() => {
			let n = t?.composedPath?.() ?? [t?.target], r = x ? n[0] : y(t);
			if (!(!e || !_(t, r))) {
				if (i || o) {
					let t = ie(i, o);
					e.addEventListener(Ge, t, { once: !0 });
				}
				$e(e, Ge, {
					bubbles: !1,
					cancelable: !0,
					detail: {
						originalEvent: t,
						contextmenu: !1,
						focusable: M(r),
						target: r
					}
				});
			}
		});
	}
	return re() || (T.add(C(p, "focusin", O, !0)), T.add(g.addEventListener("focusin", O, !0)), T.add(h.addEventListener("focusin", O, !0))), () => {
		clearTimeout(E), D.cancel(), v.forEach((e) => e()), T.forEach((e) => e());
	};
}
function Qe(e, t) {
	let { defer: n } = t, r = n ? b : (e) => e(), i = [];
	return i.push(r(() => {
		let n = typeof e == "function" ? e() : e;
		i.push(Ze(n, t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
function $e(e, t, n) {
	let r = new (e.ownerDocument.defaultView || window).CustomEvent(t, n);
	return e.dispatchEvent(r);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dismissable@1.49.2/node_modules/@zag-js/dismissable/dist/escape-keydown.mjs
function et(e, t) {
	return C(l(e), "keydown", (e) => {
		e.key === "Escape" && (e.isComposing || t?.(e));
	}, { capture: !0 });
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dismissable@1.49.2/node_modules/@zag-js/dismissable/dist/layer-stack.mjs
var tt = "layer:request-dismiss", G = {
	layers: [],
	branches: [],
	recentlyRemoved: /* @__PURE__ */ new Set(),
	count() {
		return this.layers.length;
	},
	pointerBlockingLayers() {
		return this.layers.filter((e) => e.pointerBlocking);
	},
	topMostPointerBlockingLayer() {
		return [...this.pointerBlockingLayers()].slice(-1)[0];
	},
	hasPointerBlockingLayer() {
		return this.pointerBlockingLayers().length > 0;
	},
	isBelowPointerBlockingLayer(e) {
		return this.indexOf(e) < (this.topMostPointerBlockingLayer() ? this.indexOf(this.topMostPointerBlockingLayer()?.node) : -1);
	},
	isTopMost(e) {
		return this.layers[this.count() - 1]?.node === e;
	},
	getNestedLayers(e) {
		let t = /* @__PURE__ */ new Set([e]);
		return this.layers.slice(this.indexOf(e) + 1).filter((e) => !e.parent || !t.has(e.parent) ? !1 : (t.add(e.node), !0));
	},
	getLayersByType(e) {
		return this.layers.filter((t) => t.type === e);
	},
	getNestedLayersByType(e, t) {
		return this.indexOf(e) === -1 ? [] : this.getNestedLayers(e).filter((e) => e.type === t);
	},
	getParentLayerOfType(e, t) {
		let n = this.layers[this.indexOf(e)]?.parent;
		for (; n;) {
			let e = this.layers[this.indexOf(n)];
			if (e?.type === t) return e;
			n = e?.parent;
		}
	},
	countNestedLayersOfType(e, t) {
		return this.getNestedLayersByType(e, t).length;
	},
	isInNestedLayer(e, n) {
		return !!(this.getNestedLayers(e).some((e) => t(e.node, n)) || this.recentlyRemoved.size > 0);
	},
	isInBranch(e) {
		return Array.from(this.branches).some((n) => t(n, e));
	},
	add(e) {
		let t = this.indexOf(e.node);
		t === -1 ? (e.parent = this.getParentNode(e), this.layers.push(e)) : (e.parent = this.layers[t].parent, this.layers[t] = e), this.syncLayers();
	},
	getParentNode(e) {
		let n = e.origins?.filter((e) => e?.isConnected);
		return n?.length ? [...this.layers].reverse().find(({ node: e }) => n.some((n) => t(e, n)))?.node : this.layers[this.count() - 1]?.node;
	},
	addBranch(e) {
		this.branches.push(e);
	},
	remove(e) {
		let t = this.indexOf(e);
		if (t < 0) return;
		let n = this.layers[t];
		n.styleTargets?.forEach((e) => {
			let t = e();
			t && rt(t);
		}), this.recentlyRemoved.add(e), m(() => this.recentlyRemoved.delete(e)), t < this.count() - 1 && this.getNestedLayers(e).forEach((t) => G.dismiss(t.node, e)), this.layers.forEach((t) => {
			t.parent === e && (t.parent = n.parent);
		}), this.layers.splice(t, 1), this.syncLayers();
	},
	removeBranch(e) {
		let t = this.branches.indexOf(e);
		t >= 0 && this.branches.splice(t, 1);
	},
	syncLayers() {
		this.layers.forEach((e, t) => {
			nt(e, t, e.node), e.styleTargets?.forEach((n) => {
				let r = n();
				if (!r || r === e.node) return;
				nt(e, t, r);
				let { zIndex: i } = x(e.node);
				r.style.setProperty("--z-index", i);
			});
		});
	},
	indexOf(e) {
		return this.layers.findIndex((t) => t.node === e);
	},
	dismiss(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = this.layers[n];
		at(e, tt, (e) => {
			r.requestDismiss?.(e), e.defaultPrevented || r?.dismiss();
		}), it(e, tt, {
			originalLayer: e,
			targetLayer: t,
			originalIndex: n,
			targetIndex: t ? this.indexOf(t) : -1
		}), this.syncLayers();
	},
	clear() {
		this.remove(this.layers[0].node);
	}
};
function nt(e, t, n) {
	n.style.setProperty("--layer-index", `${t}`), n.removeAttribute("data-nested"), n.removeAttribute("data-has-nested"), G.getParentLayerOfType(e.node, e.type) && n.setAttribute("data-nested", e.type);
	let r = G.countNestedLayersOfType(e.node, e.type);
	r > 0 && n.setAttribute("data-has-nested", e.type), n.style.setProperty("--nested-layer-count", `${r}`);
}
function rt(e) {
	e.style.removeProperty("--layer-index"), e.style.removeProperty("--nested-layer-count"), e.removeAttribute("data-nested"), e.removeAttribute("data-has-nested");
}
function it(e, t, n) {
	let r = new (e.ownerDocument.defaultView || window).CustomEvent(t, {
		cancelable: !0,
		bubbles: !0,
		detail: n
	});
	return e.dispatchEvent(r);
}
function at(e, t, n) {
	e.addEventListener(t, n, { once: !0 });
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dismissable@1.49.2/node_modules/@zag-js/dismissable/dist/pointer-event-outside.mjs
var K = /* @__PURE__ */ new WeakMap(), q = /* @__PURE__ */ new WeakMap();
function ot(e) {
	return G.isBelowPointerBlockingLayer(e) ? "none" : "auto";
}
function st(e) {
	let t = ot(e);
	e.style.pointerEvents !== t && (e.style.pointerEvents = t);
}
function ct(e) {
	if (q.has(e)) return;
	let t = u(e);
	if (t.MutationObserver === void 0) return;
	let n = new t.MutationObserver(() => {
		q.has(e) && st(e);
	});
	n.observe(e, {
		attributes: !0,
		attributeFilter: ["style"]
	}), q.set(e, n);
}
function lt() {
	G.layers.forEach(({ node: e }) => {
		st(e), ct(e);
	});
}
function ut(e) {
	let t = q.get(e);
	t && (t.disconnect(), q.delete(e)), e.style.pointerEvents = "";
}
function dt(e, t) {
	let n = l(e), r = [];
	return G.hasPointerBlockingLayer() && !n.body.hasAttribute("data-inert") && (K.set(n.body, n.body.style.pointerEvents), queueMicrotask(() => {
		let e = n.body;
		e && (e.style.pointerEvents = "none", e.setAttribute("data-inert", ""));
	})), t?.forEach((e) => {
		let [t, n] = ke(() => {
			let t = e();
			return d(t) ? t : null;
		}, { timeout: 1e3 });
		t.then((e) => r.push(_(e, { pointerEvents: "auto" }))), r.push(n);
	}), () => {
		G.hasPointerBlockingLayer() || (queueMicrotask(() => {
			let e = n.body;
			if (!e) return;
			let t = K.get(e);
			t !== void 0 && (e.style.pointerEvents = t, K.delete(e)), e.removeAttribute("data-inert"), e.style.length === 0 && e.removeAttribute("style");
		}), r.forEach((e) => e()));
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dismissable@1.49.2/node_modules/@zag-js/dismissable/dist/dismissable-layer.mjs
function ft(e, n) {
	let { onDismiss: r, onRequestDismiss: i, pointerBlocking: a, exclude: o, debug: s, type: c = "dialog", layerStyleTargets: l } = n, u = () => {
		let e = typeof o == "function" ? o() : o;
		return Array.isArray(e) ? e : [e];
	}, f = u().filter(Boolean), p = {
		dismiss: r,
		origins: f.length ? [e, ...f] : void 0,
		node: e,
		type: c,
		pointerBlocking: a,
		requestDismiss: i,
		styleTargets: l
	};
	G.add(p), lt();
	function m(t) {
		let i = y(t.detail.originalEvent);
		G.isBelowPointerBlockingLayer(e) || G.isInBranch(i) || (n.onPointerDownOutside?.(t), n.onInteractOutside?.(t), !t.defaultPrevented && (s && console.log("onPointerDownOutside:", t.detail.originalEvent), r?.(t)));
	}
	function h(e) {
		let t = y(e.detail.originalEvent);
		G.isInBranch(t) || (n.onFocusOutside?.(e), n.onInteractOutside?.(e), !e.defaultPrevented && (s && console.log("onFocusOutside:", e.detail.originalEvent), r?.(e)));
	}
	function g(t) {
		G.isTopMost(e) && (n.onEscapeKeyDown?.(t), !t.defaultPrevented && r && (t.preventDefault(), r(t)));
	}
	function ee(r) {
		let i = u(), a = n.persistentElements?.map((e) => e()).filter(d);
		return a && i.push(...a), i.some((e) => t(e, r)) || G.isInNestedLayer(e, r);
	}
	let _ = [
		a ? dt(e, n.persistentElements) : void 0,
		et(e, g),
		Qe(e, {
			exclude: ee,
			onFocusOutside: h,
			onPointerDownOutside: m,
			defer: n.defer
		})
	];
	return () => {
		G.remove(e), lt(), ut(e), _.forEach((e) => e?.());
	};
}
function pt(e, t) {
	let { warnOnMissingNode: n = !0 } = t;
	return je(e, (e) => ft(e, t), {
		defer: t.defer,
		getRootNode: t.getRootNode,
		onMissing: n ? () => h("[@zag-js/dismissable] node is `null` or `undefined`") : void 0
	});
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-trap@1.49.2/node_modules/@zag-js/focus-trap/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/typeof.mjs
function J(e) {
	"@babel/helpers - typeof";
	return J = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, J(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-trap@1.49.2/node_modules/@zag-js/focus-trap/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPrimitive.mjs
function mt(e, t) {
	if (J(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (J(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-trap@1.49.2/node_modules/@zag-js/focus-trap/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/toPropertyKey.mjs
function ht(e) {
	var t = mt(e, "string");
	return J(t) == "symbol" ? t : t + "";
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-trap@1.49.2/node_modules/@zag-js/focus-trap/dist/_virtual/_@oxc-project_runtime@0.161.0/helpers/esm/defineProperty.mjs
function Y(e, t, n) {
	return (t = ht(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-trap@1.49.2/node_modules/@zag-js/focus-trap/dist/focus-trap.mjs
var gt = {
	activateTrap(e, t) {
		if (e.length > 0) {
			let n = e[e.length - 1];
			n !== t && n.pause();
		}
		let n = e.indexOf(t);
		n === -1 || e.splice(n, 1), e.push(t);
	},
	deactivateTrap(e, t) {
		let n = e.indexOf(t);
		n !== -1 && e.splice(n, 1), e.length > 0 && e[e.length - 1].unpause();
	}
}, _t = [], vt = class {
	addPortalContainer(e) {
		let t = e.parentElement;
		t && !this.portalContainers.has(t) && (this.portalContainers.add(t), this.state.active && !this.state.paused && this.observePortalContainer(t));
	}
	observePortalContainer(e) {
		this._mutationObserver?.observe(e, {
			subtree: !0,
			childList: !0,
			attributes: !0,
			attributeFilter: ["aria-controls", "aria-expanded"]
		});
	}
	updatePortalContainers() {
		this.config.followControlledElements && this.state.containers.forEach((e) => {
			O(e).forEach((e) => {
				this.addPortalContainer(e);
			});
		});
	}
	get active() {
		return this.state.active;
	}
	get paused() {
		return this.state.paused;
	}
	constructor(e, t) {
		Y(this, "trapStack", void 0), Y(this, "config", void 0), Y(this, "doc", void 0), Y(this, "state", {
			containers: [],
			containerGroups: [],
			tabbableGroups: [],
			nodeFocusedBeforeActivation: null,
			mostRecentlyFocusedNode: null,
			active: !1,
			paused: !1,
			delayInitialFocusTimer: void 0,
			recentNavEvent: void 0
		}), Y(this, "lastInteractionType", "keyboard"), Y(this, "portalContainers", /* @__PURE__ */ new Set()), Y(this, "listenerCleanups", []), Y(this, "handleFocus", (e) => {
			let t = y(e), n = this.findContainerIndex(t, e) >= 0;
			if (n || c(t)) n && (this.state.mostRecentlyFocusedNode = t);
			else {
				e.stopImmediatePropagation();
				let t, n = !0;
				if (this.state.mostRecentlyFocusedNode) if (F(this.state.mostRecentlyFocusedNode) > 0) {
					let e = this.findContainerIndex(this.state.mostRecentlyFocusedNode), { tabbableNodes: r } = this.state.containerGroups[e];
					if (r.length > 0) {
						let e = r.findIndex((e) => e === this.state.mostRecentlyFocusedNode);
						e >= 0 && (this.config.isKeyForward(this.state.recentNavEvent) ? e + 1 < r.length && (t = r[e + 1], n = !1) : e - 1 >= 0 && (t = r[e - 1], n = !1));
					}
				} else this.state.containerGroups.some((e) => e.tabbableNodes.some((e) => F(e) > 0)) || (n = !1);
				else n = !1;
				n && (t = this.findNextNavNode({
					target: this.state.mostRecentlyFocusedNode,
					isBackward: this.config.isKeyBackward(this.state.recentNavEvent)
				})), t ? this.tryFocus(t) : this.tryFocus(this.state.mostRecentlyFocusedNode || this.getInitialFocusNode());
			}
			this.state.recentNavEvent = void 0;
		}), Y(this, "handlePointerDown", (e) => {
			this.lastInteractionType = "pointer";
			let t = y(e);
			if (!(this.findContainerIndex(t, e) >= 0)) {
				if (Q(this.config.clickOutsideDeactivates, e)) {
					this.deactivate({ returnFocus: this.config.returnFocusOnDeactivate });
					return;
				}
				Q(this.config.allowOutsideClick, e) || e.preventDefault();
			}
		}), Y(this, "handleClick", (e) => {
			let t = y(e);
			this.findContainerIndex(t, e) >= 0 || Q(this.config.clickOutsideDeactivates, e) || Q(this.config.allowOutsideClick, e) || (e.preventDefault(), e.stopImmediatePropagation());
		}), Y(this, "handleTabKey", (e) => {
			if (this.lastInteractionType = "keyboard", this.config.isKeyForward(e) || this.config.isKeyBackward(e)) {
				this.state.recentNavEvent = e;
				let t = this.config.isKeyBackward(e), n = this.findNextNavNode({
					event: e,
					isBackward: t
				});
				if (!n) return;
				Z(e) && e.preventDefault(), this.tryFocus(n);
			}
		}), Y(this, "handleEscapeKey", (e) => {
			xt(e) && Q(this.config.escapeDeactivates, e) !== !1 && (e.preventDefault(), this.deactivate());
		}), Y(this, "_mutationObserver", void 0), Y(this, "setupMutationObserver", () => {
			let e = this.doc.defaultView || window;
			this._mutationObserver = new e.MutationObserver((e) => {
				e.some((e) => Array.from(e.removedNodes).some((e) => e === this.state.mostRecentlyFocusedNode)) && this.tryFocus(this.getInitialFocusNode()), e.some((e) => e.type === "attributes" && (e.attributeName === "aria-controls" || e.attributeName === "aria-expanded") || e.type === "childList" && e.addedNodes.length > 0 && Array.from(e.addedNodes).some((e) => {
					if (e.nodeType !== Node.ELEMENT_NODE) return !1;
					let t = e;
					return ce(t) ? !0 : t.id && !this.state.containers.some((e) => e.contains(t)) ? le(t) : !1;
				})) && this.state.active && !this.state.paused && (this.updateTabbableNodes(), this.updatePortalContainers());
			});
		}), Y(this, "updateObservedNodes", () => {
			this._mutationObserver?.disconnect(), this.state.active && !this.state.paused && (this.state.containers.map((e) => {
				this._mutationObserver?.observe(e, {
					subtree: !0,
					childList: !0,
					attributes: !0,
					attributeFilter: ["aria-controls", "aria-expanded"]
				});
			}), this.portalContainers.forEach((e) => {
				this.observePortalContainer(e);
			}));
		}), Y(this, "getInitialFocusNode", () => {
			let e = this.getNodeForOption("initialFocus", { hasFallback: !0 });
			if (e === !1) return !1;
			if (e === void 0 || e && !M(e)) {
				let t = s(this.doc);
				if (t && this.findContainerIndex(t) >= 0) e = t;
				else {
					let t = this.state.tabbableGroups[0];
					e = t && t.firstTabbableNode || this.getNodeForOption("fallbackFocus");
				}
			} else e === null && (e = this.getNodeForOption("fallbackFocus"));
			if (!e || (e.isConnected || (e = this.getNodeForOption("fallbackFocus")), !e || !e.isConnected)) throw Error("Your focus-trap needs to have at least one focusable element");
			return e;
		}), Y(this, "tryFocus", (e, t) => {
			if (e !== !1 && e !== s(this.doc)) {
				if (!e || !e.focus) {
					this.tryFocus(this.getInitialFocusNode());
					return;
				}
				e.focus({
					preventScroll: !!this.config.preventScroll,
					...t
				}), this.state.mostRecentlyFocusedNode = e, Ct(e) && e.select();
			}
		}), Y(this, "deactivate", (e) => {
			if (!this.state.active) return this;
			let t = {
				onDeactivate: this.config.onDeactivate,
				onPostDeactivate: this.config.onPostDeactivate,
				checkCanReturnFocus: this.config.checkCanReturnFocus,
				...e
			};
			clearTimeout(this.state.delayInitialFocusTimer), this.state.delayInitialFocusTimer = void 0, this.removeListeners(), this.state.active = !1, this.state.paused = !1, this.updateObservedNodes(), gt.deactivateTrap(this.trapStack, this), this.portalContainers.clear();
			let n = this.getOption(t, "onDeactivate"), r = this.getOption(t, "onPostDeactivate"), i = this.getOption(t, "checkCanReturnFocus"), a = this.getOption(t, "returnFocus", "returnFocusOnDeactivate");
			n?.();
			let o = () => {
				St(() => {
					if (a && this.isSafeToOverrideFocus()) {
						let e = this.getReturnFocusNode(this.state.nodeFocusedBeforeActivation), t = this.lastInteractionType === "keyboard" ? { focusVisible: !0 } : void 0;
						this.tryFocus(e, t);
					}
					r?.();
				});
			};
			return a && i ? (i(this.getReturnFocusNode(this.state.nodeFocusedBeforeActivation)).then(o, o), this) : (o(), this);
		}), Y(this, "pause", (e) => {
			if (this.state.paused || !this.state.active) return this;
			let t = this.getOption(e, "onPause"), n = this.getOption(e, "onPostPause");
			return this.state.paused = !0, t?.(), this.removeListeners(), this.updateObservedNodes(), n?.(), this;
		}), Y(this, "unpause", (e) => {
			if (!this.state.paused || !this.state.active) return this;
			let t = this.getOption(e, "onUnpause"), n = this.getOption(e, "onPostUnpause");
			this.state.paused = !1, t?.();
			try {
				this.updateTabbableNodes();
			} catch {}
			this.attachListeners();
			try {
				this.commitInitialFocus();
			} catch {}
			return this.updateObservedNodes(), n?.(), this;
		}), Y(this, "updateContainerElements", (e) => (this.state.containers = Array.isArray(e) ? e.filter(Boolean) : [e].filter(Boolean), this.state.active && this.updateTabbableNodes(), this.updateObservedNodes(), this)), Y(this, "getReturnFocusNode", (e) => {
			let t = this.getNodeForOption("setReturnFocus", { params: [e] });
			return t || t !== !1 && e;
		}), Y(this, "getOption", (e, t, n) => e && e[t] !== void 0 ? e[t] : this.config[n || t]), Y(this, "getNodeForOption", (e, { hasFallback: t = !1, params: n = [] } = {}) => {
			let r = this.config[e];
			if (typeof r == "function" && (r = r(...n)), r === !0 && (r = void 0), !r) {
				if (r === void 0 || r === !1) return r;
				throw Error(`\`${e}\` was specified but was not a node, or did not return a node`);
			}
			let i = r;
			if (typeof r == "string") {
				try {
					i = this.doc.querySelector(r);
				} catch (t) {
					throw Error(`\`${e}\` appears to be an invalid selector; error="${t.message}"`);
				}
				if (!i && !t) throw Error(`\`${e}\` as selector refers to no known node`);
			}
			return i;
		}), Y(this, "findNextNavNode", (e) => {
			let { event: t, isBackward: n = !1 } = e, r = e.target || y(t);
			this.updateTabbableNodes();
			let i = null;
			if (this.state.tabbableGroups.length > 0) {
				let e = this.findContainerIndex(r, t), a = e >= 0 ? this.state.containerGroups[e] : void 0;
				if (e < 0) i = n ? this.state.tabbableGroups[this.state.tabbableGroups.length - 1].lastTabbableNode : this.state.tabbableGroups[0].firstTabbableNode;
				else if (n) {
					let n = this.state.tabbableGroups.findIndex(({ firstTabbableNode: e }) => r === e);
					if (n < 0 && (a?.container === r || M(r) && !P(r) && !a?.nextTabbableNode(r, !1)) && (n = e), n >= 0) {
						let e = n === 0 ? this.state.tabbableGroups.length - 1 : n - 1, t = this.state.tabbableGroups[e];
						i = F(r) >= 0 ? t.lastTabbableNode : t.lastDomTabbableNode;
					} else Z(t) || (i = a?.nextTabbableNode(r, !1));
				} else {
					let n = this.state.tabbableGroups.findIndex(({ lastTabbableNode: e }) => r === e);
					if (n < 0 && (a?.container === r || M(r) && !P(r) && !a?.nextTabbableNode(r)) && (n = e), n >= 0) {
						let e = n === this.state.tabbableGroups.length - 1 ? 0 : n + 1, t = this.state.tabbableGroups[e];
						i = F(r) >= 0 ? t.firstTabbableNode : t.firstDomTabbableNode;
					} else Z(t) || (i = a?.nextTabbableNode(r));
				}
			} else i = this.getNodeForOption("fallbackFocus");
			return i;
		}), this.trapStack = t.trapStack || _t;
		let n = {
			returnFocusOnDeactivate: !0,
			escapeDeactivates: !0,
			delayInitialFocus: !0,
			followControlledElements: !0,
			isKeyForward: yt,
			isKeyBackward: bt,
			...t
		};
		this.doc = n.document || l(Array.isArray(e) ? e[0] : e), this.config = n, this.updateContainerElements(e), this.setupMutationObserver();
	}
	findContainerIndex(e, t) {
		let n = typeof t?.composedPath == "function" ? t.composedPath() : void 0;
		return this.state.containerGroups.findIndex(({ container: r, tabbableNodes: i }) => r.contains(e) || n?.includes(r) || i.find((t) => t === e) || this.isControlledElement(r, e) || this.isPersistentElement(e, t));
	}
	isControlledElement(e, t) {
		return this.config.followControlledElements ? ae(e, t) : !1;
	}
	isPersistentElement(e, n) {
		let r = this.config.persistentElements;
		if (!r || r.length === 0) return !1;
		let i = typeof n?.composedPath == "function" ? n.composedPath() : void 0;
		return r.some((n) => {
			let r = n();
			return t(r, e) || r != null && i?.includes(r);
		});
	}
	updateTabbableNodes() {
		if (this.state.containerGroups = this.state.containers.map((e) => {
			let t = N(e, { getShadowRoot: this.config.getShadowRoot }), n = j(e, { getShadowRoot: this.config.getShadowRoot }), r = t[0], i = t[t.length - 1], a = r, o = i, s = !1;
			for (let e = 0; e < t.length; e++) if (F(t[e]) > 0) {
				s = !0;
				break;
			}
			function c(e, r = !0) {
				let i = t.indexOf(e);
				if (i >= 0) return t[i + (r ? 1 : -1)];
				let a = n.indexOf(e);
				if (!(a < 0)) {
					if (r) {
						for (let e = a + 1; e < n.length; e++) if (P(n[e])) return n[e];
					} else for (let e = a - 1; e >= 0; e--) if (P(n[e])) return n[e];
				}
			}
			return {
				container: e,
				tabbableNodes: t,
				focusableNodes: n,
				posTabIndexesFound: s,
				firstTabbableNode: r,
				lastTabbableNode: i,
				firstDomTabbableNode: a,
				lastDomTabbableNode: o,
				nextTabbableNode: c
			};
		}), this.state.tabbableGroups = this.state.containerGroups.filter((e) => e.tabbableNodes.length > 0), this.state.tabbableGroups.length <= 0 && !this.getNodeForOption("fallbackFocus")) throw Error("Your focus-trap must have at least one container with at least one tabbable node in it at all times");
		if (this.state.containerGroups.find((e) => e.posTabIndexesFound) && this.state.containerGroups.length > 1) throw Error("At least one node with a positive tabindex was found in one of your focus-trap's multiple containers. Positive tabindexes are only supported in single-container focus-traps.");
	}
	attachListeners() {
		if (this.state.active) return gt.activateTrap(this.trapStack, this), this.listenerCleanups.push(C(this.doc, "focusin", this.handleFocus, !0), C(this.doc, "mousedown", this.handlePointerDown, {
			capture: !0,
			passive: !1
		}), C(this.doc, "touchstart", this.handlePointerDown, {
			capture: !0,
			passive: !1
		}), C(this.doc, "click", this.handleClick, {
			capture: !0,
			passive: !1
		}), C(this.doc, "keydown", this.handleTabKey, {
			capture: !0,
			passive: !1
		}), C(this.doc, "keydown", this.handleEscapeKey)), this;
	}
	commitInitialFocus() {
		return this.state.delayInitialFocusTimer = this.config.delayInitialFocus ? St(() => {
			this.tryFocus(this.getInitialFocusNode());
		}) : this.tryFocus(this.getInitialFocusNode()), this;
	}
	addListeners() {
		if (this.state.active) return this.attachListeners(), this.commitInitialFocus(), this;
	}
	removeListeners() {
		if (this.state.active) return this.listenerCleanups.forEach((e) => e()), this.listenerCleanups = [], this;
	}
	containsElement(e) {
		return this.state.containers.some((n) => t(n, e));
	}
	isSafeToOverrideFocus() {
		let e = s(this.doc);
		return !e || e === this.doc.body || this.containsElement(e) ? !0 : this.trapStack.some((t) => t !== this && t.containsElement(e));
	}
	activate(e) {
		if (this.state.active) return this;
		let t = this.getOption(e, "onActivate"), n = this.getOption(e, "onPostActivate"), r = this.getOption(e, "checkCanFocusTrap");
		r || this.updateTabbableNodes(), this.state.active = !0, this.state.paused = !1, this.state.nodeFocusedBeforeActivation = s(this.doc), t?.();
		let i = () => {
			r && this.updateTabbableNodes(), this.addListeners(), this.updateObservedNodes(), n?.();
		};
		return r ? (r(this.state.containers.concat()).then(i, i), this) : (i(), this);
	}
}, X = (e) => e?.type === "keydown", Z = (e) => X(e) && e?.key === "Tab", yt = (e) => X(e) && e.key === "Tab" && !e?.shiftKey, bt = (e) => X(e) && e.key === "Tab" && e?.shiftKey, Q = (e, ...t) => typeof e == "function" ? e(...t) : e, xt = (e) => !e.isComposing && e.key === "Escape", St = (e) => setTimeout(e, 0), Ct = (e) => e.localName === "input" && "select" in e && typeof e.select == "function";
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+focus-trap@1.49.2/node_modules/@zag-js/focus-trap/dist/index.mjs
function wt(e, t = {}) {
	let { getRootNode: n, ...i } = t, a = Array.isArray(e) ? e : [e], o = (e) => typeof e == "function" ? e() : e, s, c = () => {
		if (s) return;
		let e = a.map(o).filter((e) => e != null);
		if (e.length === 0) return;
		let t = e[0];
		s = new vt(e, {
			escapeDeactivates: !1,
			allowOutsideClick: !0,
			preventScroll: !0,
			returnFocusOnDeactivate: !0,
			delayInitialFocus: !1,
			fallbackFocus: t,
			...i,
			document: l(t)
		});
		try {
			s.activate();
		} catch {}
	}, u = b(c), d = je(() => o(a[0]), (e) => {
		r(e) && c();
	}, {
		defer: !0,
		getRootNode: n
	});
	return function() {
		s?.deactivate(), u(), d();
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+remove-scroll@1.49.2/node_modules/@zag-js/remove-scroll/dist/index.mjs
var Tt = "data-scroll-lock", $ = /* @__PURE__ */ new WeakMap();
function Et(e) {
	let t = e.getBoundingClientRect().left;
	return Math.round(t) + e.scrollLeft ? "paddingLeft" : "paddingRight";
}
function Dt(e) {
	let t = x(e)?.scrollbarGutter;
	return t === "stable" || t?.startsWith("stable ") === !0;
}
function Ot(e) {
	let { documentElement: t, body: n } = e;
	return v(t) ? t : n;
}
function kt(e) {
	let t = e.defaultView ?? window, { documentElement: n, body: r } = e, i = Ot(e), a = Dt(n) || Dt(r), o = t.innerWidth - n.clientWidth;
	r.setAttribute(Tt, "");
	let s = () => g(n, "--scrollbar-width", `${o}px`), c = Et(n), l = [s(), S() ? (() => {
		let { scrollX: e, scrollY: n, visualViewport: i } = t, s = i?.offsetLeft ?? 0, l = i?.offsetTop ?? 0, u = {
			position: "fixed",
			overflow: "hidden",
			top: `${-(n - Math.floor(l))}px`,
			left: `${-(e - Math.floor(s))}px`,
			right: "0"
		};
		!a && o > 0 && (u[c] = `${o}px`);
		let d = _(r, u);
		return () => {
			d?.(), t.scrollTo({
				left: e,
				top: n,
				behavior: "instant"
			});
		};
	})() : (() => {
		let e = { overflow: "hidden" };
		return !a && o > 0 && (e[c] = `${o}px`), _(i, e);
	})()];
	return () => {
		l.forEach((e) => e?.()), r.removeAttribute(Tt);
	};
}
function At(e) {
	let t = e ?? document, n = $.get(t);
	n || (n = {
		count: 0,
		cleanup: kt(t)
	}, $.set(t, n)), n.count++;
	let r = n, i = !1;
	return () => {
		i || (i = !0, r.count--, r.count === 0 && (r.cleanup(), $.delete(t)));
	};
}
//#endregion
//#region src/ui/components/_prop_utils.ts
function jt(e) {
	let t = {};
	for (let n of Object.keys(e)) {
		let r = e[n];
		r !== void 0 && (t[n] = r);
	}
	return t;
}
//#endregion
export { He as a, Te as c, j as d, ve as f, pt as i, ye as l, At as n, De as o, N as p, wt as r, Ce as s, jt as t, be as u };
