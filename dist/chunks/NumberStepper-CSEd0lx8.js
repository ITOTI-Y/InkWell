import { A as e, B as t, C as n, F as r, G as i, O as a, R as o, at as s, g as c, m as l, st as u, t as d, x as f } from "./AppIcon-Vn82Dy5J.js";
import { C as p, S as m, i as h, r as g, t as _, u as v, w as y } from "./use-environment-context-CgnDpNEm.js";
import { C as ee, Q as te, b as ne, c as re, d as ie, dt as b, et as x, g as S, it as ae, j as oe, k as C, l as se, m as w, mt as T, rt as ce, st as le, tt as E, u as ue, ut as D, y as de } from "./get-styles-CUARyw1E.js";
import { s as fe, t as O } from "./_prop_utils-BCRpl_dh.js";
import { _ as pe, r as me, v as he } from "./StateSurface-DsMHm2jR.js";
import { d as ge, f as _e, m as k, n as A, p as ve, r as ye, u as be, v as xe } from "./number-CXG91GRh.js";
import { i as Se, r as Ce } from "./AppInput-GMT-ORRY.js";
import { n as j } from "./AppCheckbox-oGuedGMS.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/caret.mjs
function M(e) {
	if (e) try {
		if (e.ownerDocument.activeElement !== e) return;
		let t = e.value.length;
		e.setSelectionRange(t, t);
	} catch {}
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/pointer-lock.mjs
function we(e, t) {
	let n = e.body, r = "pointerLockElement" in e || "mozPointerLockElement" in e, i = () => !!e.pointerLockElement;
	function a() {
		t?.(i());
	}
	function o(n) {
		i() && t?.(!1), console.error("PointerLock error occurred:", n), e.exitPointerLock();
	}
	if (!r) return;
	try {
		n.requestPointerLock();
	} catch {}
	let s = [E(e, "pointerlockchange", a, !1), E(e, "pointerlockerror", o, !1)];
	return () => {
		s.forEach((e) => e()), e.exitPointerLock();
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/number-input/use-number-input-context.js
var [Te, N] = h("NumberInputContext"), Ee = /* @__PURE__ */ n({
	__name: "number-input-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = N();
		return S(), (a, s) => (r(), c(u(w).div, e(u(n).getControlProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), De = /* @__PURE__ */ n({
	__name: "number-input-decrement-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = N();
		return S(), (a, s) => (r(), c(u(w).button, e(u(n).getDecrementTriggerProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Oe = /* @__PURE__ */ n({
	__name: "number-input-increment-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = N();
		return S(), (a, s) => (r(), c(u(w).button, e(u(n).getIncrementTriggerProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ke = /* @__PURE__ */ n({
	__name: "number-input-input",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = N(), a = me();
		return S(), (s, l) => (r(), c(u(w).input, e({ "aria-describedby": u(a)?.ariaDescribedby }, u(n).getInputProps(), { "as-child": t.asChild }), {
			default: i(() => [o(s.$slots, "default")]),
			_: 3
		}, 16, ["aria-describedby", "as-child"]));
	}
}), P = ie("numberInput").parts("root", "label", "input", "control", "valueText", "incrementTrigger", "decrementTrigger", "scrubber").build();
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/cursor.mjs
function F(e, t) {
	if (!(!e || !t.isActiveElement(e))) try {
		let { selectionStart: t, selectionEnd: n, value: r } = e;
		return t == null || n == null ? void 0 : {
			start: t,
			end: n,
			value: r
		};
	} catch {
		return;
	}
}
function Ae(e, t, n) {
	if (!(!e || !n.isActiveElement(e))) {
		if (!t) {
			let t = e.value.length;
			e.setSelectionRange(t, t);
			return;
		}
		try {
			let n = e.value, { start: r, end: i, value: a } = t;
			if (n === a) {
				e.setSelectionRange(r, i);
				return;
			}
			let o = je(a, n, r), s = r === i ? o : je(a, n, i), c = Math.max(0, Math.min(o, n.length)), l = Math.max(c, Math.min(s, n.length));
			e.setSelectionRange(c, l);
		} catch {
			let t = e.value.length;
			e.setSelectionRange(t, t);
		}
	}
}
function je(e, t, n) {
	let r = e.slice(0, n), i = e.slice(n), a = 0, o = Math.min(r.length, t.length);
	for (let e = 0; e < o && r[e] === t[e]; e++) a = e + 1;
	let s = 0, c = Math.min(i.length, t.length - a);
	for (let e = 0; e < c; e++) {
		let n = i.length - 1 - e, r = t.length - 1 - e;
		if (i[n] === t[r]) s = e + 1;
		else break;
	}
	if (r.length > 0 && a >= r.length) return a;
	if (s >= i.length) return t.length - s;
	if (a > 0) return a;
	if (s > 0) return t.length - s;
	if (n === 0 && a === 0 && s === 0) return t.length;
	if (e.length > 0) {
		let r = n / e.length;
		return Math.round(r * t.length);
	}
	return t.length;
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/number-input.dom.mjs
var Me = (e) => e.ids?.root ?? `number-input:${e.id}`, I = (e) => e.ids?.input ?? `number-input:${e.id}:input`, Ne = (e) => e.ids?.incrementTrigger ?? `number-input:${e.id}:inc`, L = (e) => e.ids?.decrementTrigger ?? `number-input:${e.id}:dec`, Pe = (e) => e.ids?.scrubber ?? `number-input:${e.id}:scrubber`, R = (e) => `number-input:${e.id}:cursor`, Fe = (e) => e.ids?.label ?? `number-input:${e.id}:label`, z = (e) => e.getById(I(e)), Ie = (e) => e.getById(Ne(e)), Le = (e) => e.getById(L(e)), B = (e) => e.getDoc().getElementById(R(e)), Re = (e, t) => {
	let n = null;
	return t === "increment" && (n = Ie(e)), t === "decrement" && (n = Le(e)), n;
}, ze = (e, t) => {
	if (!T()) return He(e, t), () => {
		B(e)?.remove();
	};
}, Be = (e) => {
	let t = e.getDoc(), n = t.documentElement, r = t.body;
	return r.style.pointerEvents = "none", n.style.userSelect = "none", n.style.cursor = "ew-resize", () => {
		r.style.pointerEvents = "", n.style.userSelect = "", n.style.cursor = "", n.style.length || n.removeAttribute("style"), r.style.length || r.removeAttribute("style");
	};
}, Ve = (e, t) => {
	let { point: n, isRtl: r, event: i } = t, a = e.getWin(), o = k(i.movementX, a.devicePixelRatio), s = k(i.movementY, a.devicePixelRatio), c = o > 0 ? "increment" : o < 0 ? "decrement" : null;
	r && c && (c = c === "increment" ? "decrement" : "increment");
	let l = {
		x: n.x + o,
		y: n.y + s
	}, u = a.innerWidth, d = k(7.5, a.devicePixelRatio);
	return l.x = xe(l.x + d, u) - d, {
		hint: c,
		point: l
	};
}, He = (e, t) => {
	let n = e.getDoc(), r = n.createElement("div");
	r.className = "scrubber--cursor", r.id = R(e), Object.assign(r.style, {
		width: "15px",
		height: "15px",
		position: "fixed",
		pointerEvents: "none",
		left: "0px",
		top: "0px",
		zIndex: m,
		transform: t ? `translate3d(${t.x}px, ${t.y}px, 0px)` : void 0,
		willChange: "transform"
	}), r.innerHTML = "\n      <svg width=\"46\" height=\"15\" style=\"left: -15.5px; position: absolute; top: 0; filter: drop-shadow(rgba(0, 0, 0, 0.4) 0px 1px 1.1px);\">\n        <g transform=\"translate(2 3)\">\n          <path fill-rule=\"evenodd\" d=\"M 15 4.5L 15 2L 11.5 5.5L 15 9L 15 6.5L 31 6.5L 31 9L 34.5 5.5L 31 2L 31 4.5Z\" style=\"stroke-width: 2px; stroke: white;\"></path>\n          <path fill-rule=\"evenodd\" d=\"M 15 4.5L 15 2L 11.5 5.5L 15 9L 15 6.5L 31 6.5L 31 9L 34.5 5.5L 31 2L 31 4.5Z\"></path>\n        </g>\n      </svg>", n.body.appendChild(r);
}, V = {
	incrementLabel: "increment value",
	decrementLabel: "decrease value"
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/number-input.connect.mjs
function Ue(e, t) {
	let { state: n, send: r, prop: i, scope: a, computed: o } = e, s = n.hasTag("focus"), c = o("isDisabled"), l = !!i("readOnly"), u = !!i("required"), d = n.matches("scrubbing"), f = o("isValueEmpty"), m = i("invalid") === void 0 ? o("isOutOfRange") : !!i("invalid"), h = c || !o("canIncrement") || l, g = c || !o("canDecrement") || l, _ = C(V, i("translations"));
	return {
		focused: s,
		invalid: m,
		empty: f,
		value: o("formattedValue"),
		valueAsNumber: o("valueAsNumber"),
		setValue(e) {
			r({
				type: "VALUE.SET",
				value: e
			});
		},
		clearValue() {
			r({ type: "VALUE.CLEAR" });
		},
		increment() {
			r({ type: "VALUE.INCREMENT" });
		},
		decrement() {
			r({ type: "VALUE.DECREMENT" });
		},
		setToMax() {
			r({
				type: "VALUE.SET",
				value: i("max")
			});
		},
		setToMin() {
			r({
				type: "VALUE.SET",
				value: i("min")
			});
		},
		focus() {
			z(a)?.focus();
		},
		getRootProps() {
			return t.element({
				id: Me(a),
				...P.root.attrs,
				dir: i("dir"),
				"data-disabled": y(c),
				"data-focus": y(s),
				"data-invalid": y(m),
				"data-scrubbing": y(d)
			});
		},
		getLabelProps() {
			return t.label({
				...P.label.attrs,
				dir: i("dir"),
				"data-disabled": y(c),
				"data-focus": y(s),
				"data-invalid": y(m),
				"data-required": y(u),
				"data-scrubbing": y(d),
				id: Fe(a),
				htmlFor: I(a),
				onClick() {
					x(() => {
						M(z(a));
					});
				}
			});
		},
		getControlProps() {
			return t.element({
				...P.control.attrs,
				dir: i("dir"),
				role: "group",
				"aria-disabled": c,
				"data-focus": y(s),
				"data-disabled": y(c),
				"data-invalid": y(m),
				"data-scrubbing": y(d),
				"aria-invalid": p(m)
			});
		},
		getValueTextProps() {
			return t.element({
				...P.valueText.attrs,
				dir: i("dir"),
				"data-disabled": y(c),
				"data-invalid": y(m),
				"data-focus": y(s),
				"data-scrubbing": y(d)
			});
		},
		getInputProps() {
			return t.input({
				...P.input.attrs,
				dir: i("dir"),
				name: i("name"),
				form: i("form"),
				id: I(a),
				role: "spinbutton",
				defaultValue: o("formattedValue"),
				pattern: i("formatOptions") ? void 0 : i("pattern"),
				inputMode: i("inputMode"),
				"aria-invalid": p(m),
				"data-invalid": y(m),
				disabled: c,
				"data-disabled": y(c),
				readOnly: l,
				required: i("required"),
				autoComplete: "off",
				autoCorrect: "off",
				spellCheck: "false",
				type: "text",
				"aria-roledescription": "numberfield",
				"aria-valuemin": i("min"),
				"aria-valuemax": i("max"),
				"aria-valuenow": Number.isNaN(o("valueAsNumber")) ? void 0 : o("valueAsNumber"),
				"aria-valuetext": o("valueText"),
				"data-scrubbing": y(d),
				onFocus() {
					r({ type: "INPUT.FOCUS" });
				},
				onBlur() {
					r({ type: "INPUT.BLUR" });
				},
				onInput(e) {
					let t = F(e.currentTarget, a);
					r({
						type: "INPUT.CHANGE",
						target: e.currentTarget,
						hint: "set",
						selection: t
					});
				},
				onBeforeInput(e) {
					try {
						let { selectionStart: t, selectionEnd: n, value: r } = e.currentTarget, i = r.slice(0, t) + (e.data ?? "") + r.slice(n);
						o("parser").isValidPartialNumber(i) || e.preventDefault();
					} catch {}
				},
				onKeyDown(e) {
					if (e.defaultPrevented || l || le(e)) return;
					let t = ae(e, {
						step: i("step"),
						largeStep: i("largeStep"),
						smallStep: i("smallStep")
					});
					(0, {
						ArrowUp() {
							r({
								type: "INPUT.ARROW_UP",
								step: t
							}), e.preventDefault();
						},
						ArrowDown() {
							r({
								type: "INPUT.ARROW_DOWN",
								step: t
							}), e.preventDefault();
						},
						Home() {
							b(e) || (r({ type: "INPUT.HOME" }), e.preventDefault());
						},
						End() {
							b(e) || (r({ type: "INPUT.END" }), e.preventDefault());
						},
						Enter(e) {
							let t = F(e.currentTarget, a);
							r({
								type: "INPUT.ENTER",
								selection: t
							});
						}
					}[e.key])?.(e);
				}
			});
		},
		getDecrementTriggerProps() {
			return t.button({
				...P.decrementTrigger.attrs,
				dir: i("dir"),
				id: L(a),
				disabled: g,
				"data-disabled": y(g),
				"aria-label": _.decrementLabel,
				type: "button",
				tabIndex: -1,
				"aria-controls": I(a),
				"data-scrubbing": y(d),
				onPointerDown(e) {
					g || D(e) && (r({
						type: "TRIGGER.PRESS_DOWN",
						hint: "decrement",
						pointerType: e.pointerType
					}), e.pointerType === "mouse" && e.preventDefault(), e.pointerType === "touch" && e.currentTarget?.focus({ preventScroll: !0 }));
				},
				onPointerUp(e) {
					r({
						type: "TRIGGER.PRESS_UP",
						hint: "decrement",
						pointerType: e.pointerType
					});
				},
				onPointerLeave() {
					g || r({
						type: "TRIGGER.PRESS_UP",
						hint: "decrement"
					});
				}
			});
		},
		getIncrementTriggerProps() {
			return t.button({
				...P.incrementTrigger.attrs,
				dir: i("dir"),
				id: Ne(a),
				disabled: h,
				"data-disabled": y(h),
				"aria-label": _.incrementLabel,
				type: "button",
				tabIndex: -1,
				"aria-controls": I(a),
				"data-scrubbing": y(d),
				onPointerDown(e) {
					h || !D(e) || (r({
						type: "TRIGGER.PRESS_DOWN",
						hint: "increment",
						pointerType: e.pointerType
					}), e.pointerType === "mouse" && e.preventDefault(), e.pointerType === "touch" && e.currentTarget?.focus({ preventScroll: !0 }));
				},
				onPointerUp(e) {
					r({
						type: "TRIGGER.PRESS_UP",
						hint: "increment",
						pointerType: e.pointerType
					});
				},
				onPointerLeave(e) {
					r({
						type: "TRIGGER.PRESS_UP",
						hint: "increment",
						pointerType: e.pointerType
					});
				}
			});
		},
		getScrubberProps() {
			return t.element({
				...P.scrubber.attrs,
				dir: i("dir"),
				"data-disabled": y(c),
				id: Pe(a),
				role: "presentation",
				"data-scrubbing": y(d),
				onMouseDown(e) {
					if (c || !D(e)) return;
					let t = ce(e), n = v(e.currentTarget).devicePixelRatio;
					t.x -= k(7.5, n), t.y -= k(7.5, n), r({
						type: "SCRUBBER.PRESS_DOWN",
						point: t
					}), e.preventDefault(), x(() => {
						M(z(a));
					});
				},
				style: { cursor: c ? void 0 : "ew-resize" }
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@internationalized+number@3.6.10/node_modules/@internationalized/number/dist/private/NumberFormatter.mjs
var H = /* @__PURE__ */ new Map(), We = class {
	constructor(e, t = {}) {
		this.numberFormatter = Ge(e, t);
	}
	format(e) {
		return this.numberFormatter.format(e);
	}
	formatToParts(e) {
		return this.numberFormatter.formatToParts(e);
	}
	formatRange(e, t) {
		if (typeof this.numberFormatter.formatRange == "function") return this.numberFormatter.formatRange(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		return `${this.format(e)} \u{2013} ${this.format(t)}`;
	}
	formatRangeToParts(e, t) {
		if (typeof this.numberFormatter.formatRangeToParts == "function") return this.numberFormatter.formatRangeToParts(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		let n = this.numberFormatter.formatToParts(e), r = this.numberFormatter.formatToParts(t);
		return [
			...n.map((e) => ({
				...e,
				source: "startRange"
			})),
			{
				type: "literal",
				value: " – ",
				source: "shared"
			},
			...r.map((e) => ({
				...e,
				source: "endRange"
			}))
		];
	}
	resolvedOptions() {
		return this.numberFormatter.resolvedOptions();
	}
};
function Ge(e, t = {}) {
	let { numberingSystem: n } = t;
	n && e.includes("-nu-") && (e.includes("-u-") || (e += "-u-"), e += `-nu-${n}`);
	let r = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : "");
	if (H.has(r)) return H.get(r);
	let i = new Intl.NumberFormat(e, t);
	return H.set(r, i), i;
}
//#endregion
//#region ../../node_modules/.pnpm/@internationalized+number@3.6.10/node_modules/@internationalized/number/dist/private/NumberParser.mjs
var Ke = /* @__PURE__ */ RegExp("^.*\\(.*\\).*$"), qe = [
	"latn",
	"arab",
	"hanidec",
	"deva",
	"beng",
	"fullwide"
], U = class {
	constructor(e, t = {}) {
		this.locale = e, this.options = t;
	}
	parse(e) {
		return G(this.locale, this.options, e).parse(e);
	}
	isValidPartialNumber(e, t, n) {
		return G(this.locale, this.options, e).isValidPartialNumber(e, t, n);
	}
	getNumberingSystem(e) {
		let t = G(this.locale, this.options, e), n = t.sanitize(e);
		return n.search(t.symbols.numeral) === -1 && (!t.symbols.decimal || !n.includes(t.symbols.decimal)) ? K(this.locale, this.options).options.numberingSystem : t.options.numberingSystem;
	}
}, W = /* @__PURE__ */ new Map();
function G(e, t, n) {
	let r = K(e, t);
	if (!e.includes("-nu-") && !r.isValidPartialNumber(n)) {
		for (let i of qe) if (i !== r.options.numberingSystem) {
			let r = K(e + (e.includes("-u-") ? "-nu-" : "-u-nu-") + i, t);
			if (r.isValidPartialNumber(n)) return r;
		}
	}
	return r;
}
function K(e, t) {
	let n = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : ""), r = W.get(n);
	return r || (r = new Je(e, t), W.set(n, r)), r;
}
var Je = class {
	constructor(e, t = {}) {
		this.locale = e, t.roundingIncrement !== 1 && t.roundingIncrement != null && (t.maximumFractionDigits == null && t.minimumFractionDigits == null ? (t.maximumFractionDigits = 0, t.minimumFractionDigits = 0) : t.maximumFractionDigits == null ? t.maximumFractionDigits = t.minimumFractionDigits : t.minimumFractionDigits ??= t.maximumFractionDigits), this.formatter = new Intl.NumberFormat(e, t), this.options = this.formatter.resolvedOptions(), this.symbols = Ye(e, this.formatter, this.options, t), this.options.style === "percent" && ((this.options.minimumFractionDigits ?? 0) > 18 || (this.options.maximumFractionDigits ?? 0) > 18) && console.warn("NumberParser cannot handle percentages with greater than 18 decimal places, please reduce the number in your options.");
	}
	parse(e) {
		let t = this.formatter.resolvedOptions().useGrouping, n = this.sanitize(e);
		if (!t && this.symbols.group && n.includes(this.symbols.group) || (this.symbols.group && (n = n.replaceAll(this.symbols.group, "")), this.symbols.decimal !== "." && n.includes("."))) return NaN;
		if (this.symbols.decimal && (n = n.replace(this.symbols.decimal, ".")), this.symbols.minusSign && (n = n.replace(this.symbols.minusSign, "-")), n = n.replace(this.symbols.numeral, this.symbols.index), this.options.style === "percent") {
			let e = n.indexOf("-");
			n = n.replace("-", ""), n = n.replace("+", "");
			let t = n.indexOf(".");
			t === -1 && (t = n.length), n = n.replace(".", ""), n = t - 2 == 0 ? `0.${n}` : t - 2 == -1 ? `0.0${n}` : t - 2 == -2 ? "0.00" : `${n.slice(0, t - 2)}.${n.slice(t - 2)}`, e > -1 && (n = `-${n}`);
		}
		let r = n ? +n : NaN;
		if (isNaN(r)) return NaN;
		if (this.options.style === "percent") {
			let e = {
				...this.options,
				style: "decimal",
				minimumFractionDigits: Math.min((this.options.minimumFractionDigits ?? 0) + 2, 20),
				maximumFractionDigits: Math.min((this.options.maximumFractionDigits ?? 0) + 2, 20)
			};
			return new U(this.locale, e).parse(new We(this.locale, e).format(r));
		}
		return this.options.currencySign === "accounting" && Ke.test(e) && (r = -1 * r), r;
	}
	sanitize(e) {
		let t = this.formatter.resolvedOptions().useGrouping;
		return this.symbols.noNumeralUnits.length > 0 && this.symbols.noNumeralUnits.find((t) => t.unit === e) ? this.symbols.noNumeralUnits.find((t) => t.unit === e).value.toString() : (e = e.replace(this.symbols.literals, ""), this.symbols.minusSign && (e = e.replace("-", this.symbols.minusSign)), this.options.numberingSystem === "arab" && this.symbols.decimal === "٫" && (e = Y(e, ",", this.symbols.decimal), e = Y(e, "،", this.symbols.decimal), this.symbols.group && t && (e = Y(e, ".", this.symbols.group))), this.symbols.group === "’" && e.includes("'") && t && (e = Y(e, "'", this.symbols.group)), this.symbols.group === "'" && e.includes("’") && t && (e = Y(e, "’", this.symbols.group)), this.options.locale === "fr-FR" && this.symbols.group && t && (e = Y(e, " ", this.symbols.group), e = Y(e, /\u00A0/g, this.symbols.group)), e);
	}
	isValidPartialNumber(e, t = -Infinity, n = Infinity) {
		let r = this.formatter.resolvedOptions().useGrouping;
		return e = this.sanitize(e), this.symbols.minusSign && e.startsWith(this.symbols.minusSign) && t < 0 ? e = e.slice(this.symbols.minusSign.length) : this.symbols.plusSign && e.startsWith(this.symbols.plusSign) && n > 0 && (e = e.slice(this.symbols.plusSign.length)), this.symbols.decimal && e.indexOf(this.symbols.decimal) > -1 && this.options.maximumFractionDigits === 0 ? !1 : (this.symbols.group && r && (e = Y(e, this.symbols.group, "")), e = e.replace(this.symbols.numeral, ""), this.symbols.decimal && (e = e.replace(this.symbols.decimal, "")), e.length === 0);
	}
}, q = /* @__PURE__ */ new Set([
	"decimal",
	"fraction",
	"integer",
	"minusSign",
	"plusSign",
	"group"
]), J = [
	0,
	4,
	2,
	1,
	11,
	20,
	3,
	7,
	100,
	21,
	.1,
	1.1
];
function Ye(e, t, n, r) {
	let i = new Intl.NumberFormat(e, {
		...n,
		minimumSignificantDigits: 1,
		maximumSignificantDigits: 21,
		roundingIncrement: 1,
		roundingPriority: "auto",
		roundingMode: "halfExpand",
		useGrouping: !0
	}), a = i.formatToParts(-10000.111), o = i.formatToParts(10000.111), s = J.map((e) => i.formatToParts(e)), c = s.map((e, t) => {
		let n = e.find((e) => e.type === "unit");
		return n && !e.some((e) => e.type === "integer" || e.type === "fraction") ? {
			unit: n.value,
			value: J[t]
		} : null;
	}).filter((e) => !!e), l = a.find((e) => e.type === "minusSign")?.value ?? "-", u = o.find((e) => e.type === "plusSign")?.value;
	!u && (r?.signDisplay === "exceptZero" || r?.signDisplay === "always") && (u = "+");
	let d = new Intl.NumberFormat(e, {
		...n,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).formatToParts(.001).find((e) => e.type === "decimal")?.value, f = a.find((e) => e.type === "group")?.value, p = a.filter((e) => !q.has(e.type)).map((e) => X(e.value)), m = s.flatMap((e) => e.filter((e) => !q.has(e.type)).map((e) => X(e.value))), h = [.../* @__PURE__ */ new Set([...p, ...m])].sort((e, t) => t.length - e.length), g = h.length === 0 ? /* @__PURE__ */ RegExp("\\p{White_Space}|\\p{Cf}", "gu") : RegExp(`${h.join("|")}|\\p{White_Space}|\\p{Cf}`, "gu"), _ = [...new Intl.NumberFormat(n.locale, { useGrouping: !1 }).format(9876543210)].reverse(), v = new Map(_.map((e, t) => [e, t])), y = RegExp(`[${_.join("")}]`, "g");
	return {
		minusSign: l,
		plusSign: u,
		decimal: d,
		group: f,
		literals: g,
		numeral: y,
		numerals: _,
		index: (e) => String(v.get(e)),
		noNumeralUnits: c
	};
}
function Y(e, t, n) {
	return e.replaceAll ? e.replaceAll(t, n) : e.split(t).join(n);
}
function X(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/number-input.utils.mjs
var Xe = (e, t = {}) => new Intl.NumberFormat(e, t), Ze = (e, t = {}) => new U(e, t), Z = (e, t) => {
	let { prop: n, computed: r } = t;
	return n("formatOptions") ? e === "" ? NaN : r("parser").parse(e) : parseFloat(e);
}, Q = (e, t) => {
	let { prop: n, computed: r } = t;
	return Number.isNaN(e) ? "" : n("formatOptions") ? r("formatter").format(e) : e.toString();
}, Qe = (e, t) => {
	let n = e !== void 0 && !Number.isNaN(e) ? e : 1;
	return t?.style === "percent" && (e === void 0 || Number.isNaN(e)) && (n = .01), n;
}, { choose: $e, guards: et, createMachine: tt } = ee(), { not: $, and: nt } = et, rt = tt({
	props({ props: e }) {
		let t = Qe(e.step, e.formatOptions);
		return {
			dir: "ltr",
			locale: "en-US",
			focusInputOnChange: !0,
			clampValueOnBlur: !e.allowOverflow,
			allowOverflow: !1,
			inputMode: "decimal",
			pattern: "-?[0-9]*(.[0-9]+)?",
			defaultValue: "",
			step: t,
			min: -(2 ** 53 - 1),
			max: 2 ** 53 - 1,
			spinOnPress: !0,
			...e,
			largeStep: e.largeStep ?? 10 * t,
			smallStep: e.smallStep ?? t / 10
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t, getComputed: n }) {
		return {
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				onChange(t) {
					let r = Z(t, {
						computed: n(),
						prop: e
					});
					e("onValueChange")?.({
						value: t,
						valueAsNumber: r
					});
				}
			})),
			hint: t(() => ({ defaultValue: null })),
			scrubberCursorPoint: t(() => ({
				defaultValue: null,
				hash(e) {
					return e ? `x:${e.x}, y:${e.y}` : "";
				}
			})),
			fieldsetDisabled: t(() => ({ defaultValue: !1 }))
		};
	},
	refs() {
		return { syncFrame: te.create() };
	},
	computed: {
		isRtl: ({ prop: e }) => e("dir") === "rtl",
		valueAsNumber: ({ context: e, computed: t, prop: n }) => Z(e.get("value"), {
			computed: t,
			prop: n
		}),
		formattedValue: ({ computed: e, prop: t }) => Q(e("valueAsNumber"), {
			computed: e,
			prop: t
		}),
		isAtMin: ({ computed: e, prop: t }) => _e(e("valueAsNumber"), t("min")),
		isAtMax: ({ computed: e, prop: t }) => ge(e("valueAsNumber"), t("max")),
		isOutOfRange: ({ computed: e, prop: t }) => !ve(e("valueAsNumber"), t("min"), t("max")),
		isValueEmpty: ({ context: e }) => e.get("value") === "",
		isDisabled: ({ prop: e, context: t }) => !!e("disabled") || t.get("fieldsetDisabled"),
		canIncrement: ({ prop: e, computed: t }) => e("allowOverflow") || !t("isAtMax"),
		canDecrement: ({ prop: e, computed: t }) => e("allowOverflow") || !t("isAtMin"),
		valueText: ({ prop: e, context: t }) => C(V, e("translations")).valueText?.(t.get("value")),
		formatter: j(({ prop: e }) => [e("locale"), e("formatOptions")], ([e, t]) => Xe(e, t)),
		parser: j(({ prop: e }) => [e("locale"), e("formatOptions")], ([e, t]) => Ze(e, t))
	},
	watch({ track: e, action: t, context: n, computed: r, prop: i }) {
		e([
			() => n.get("value"),
			() => i("locale"),
			() => JSON.stringify(i("formatOptions"))
		], () => {
			t(["syncInputElement"]);
		}), e([() => r("isOutOfRange")], () => {
			t(["invokeOnInvalid"]);
		}), e([() => n.hash("scrubberCursorPoint")], () => {
			t(["setVirtualCursorPosition"]);
		});
	},
	effects: ["trackFormControl"],
	exit: ["cancelSyncFrame"],
	on: {
		"VALUE.SET": { actions: ["setRawValue"] },
		"VALUE.CLEAR": { actions: ["clearValue"] },
		"VALUE.INCREMENT": { actions: ["increment"] },
		"VALUE.DECREMENT": { actions: ["decrement"] }
	},
	states: {
		idle: { on: {
			"TRIGGER.PRESS_DOWN": [{
				guard: "isTouchPointer",
				target: "before:spin",
				actions: ["setHint"]
			}, {
				target: "before:spin",
				actions: [
					"focusInput",
					"invokeOnFocus",
					"setHint"
				]
			}],
			"SCRUBBER.PRESS_DOWN": {
				target: "scrubbing",
				actions: [
					"focusInput",
					"invokeOnFocus",
					"setHint",
					"setCursorPoint"
				]
			},
			"INPUT.FOCUS": {
				target: "focused",
				actions: ["focusInput", "invokeOnFocus"]
			}
		} },
		focused: {
			tags: ["focus"],
			effects: ["attachWheelListener"],
			on: {
				"TRIGGER.PRESS_DOWN": [{
					guard: "isTouchPointer",
					target: "before:spin",
					actions: ["setHint"]
				}, {
					target: "before:spin",
					actions: ["focusInput", "setHint"]
				}],
				"SCRUBBER.PRESS_DOWN": {
					target: "scrubbing",
					actions: [
						"focusInput",
						"setHint",
						"setCursorPoint"
					]
				},
				"INPUT.ARROW_UP": { actions: ["increment"] },
				"INPUT.ARROW_DOWN": { actions: ["decrement"] },
				"INPUT.HOME": { actions: ["decrementToMin"] },
				"INPUT.END": { actions: ["incrementToMax"] },
				"INPUT.CHANGE": { actions: ["setValue", "setHint"] },
				"INPUT.BLUR": [
					{
						guard: nt("clampValueOnBlur", $("isValueEmpty"), $("isInRange")),
						target: "idle",
						actions: [
							"setClampedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnValueCommit"
						]
					},
					{
						guard: $("isInRange"),
						target: "idle",
						actions: [
							"setFormattedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnInvalid",
							"invokeOnValueCommit"
						]
					},
					{
						target: "idle",
						actions: [
							"setFormattedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnValueCommit"
						]
					}
				],
				"INPUT.ENTER": { actions: [
					"setFormattedValue",
					"clearHint",
					"invokeOnBlur",
					"invokeOnValueCommit"
				] }
			}
		},
		"before:spin": {
			tags: ["focus"],
			effects: ["trackButtonDisabled", "waitForChangeDelay"],
			entry: $e([{
				guard: "isIncrementHint",
				actions: ["increment"]
			}, {
				guard: "isDecrementHint",
				actions: ["decrement"]
			}]),
			on: {
				CHANGE_DELAY: {
					target: "spinning",
					guard: nt("isInRange", "spinOnPress")
				},
				"TRIGGER.PRESS_UP": [{
					guard: "isTouchPointer",
					target: "focused",
					actions: ["clearHint"]
				}, {
					target: "focused",
					actions: ["focusInput", "clearHint"]
				}]
			}
		},
		spinning: {
			tags: ["focus"],
			effects: ["trackButtonDisabled", "spinValue"],
			on: {
				SPIN: [{
					guard: "isIncrementHint",
					actions: ["increment"]
				}, {
					guard: "isDecrementHint",
					actions: ["decrement"]
				}],
				"TRIGGER.PRESS_UP": {
					target: "focused",
					actions: ["focusInput", "clearHint"]
				}
			}
		},
		scrubbing: {
			tags: ["focus"],
			effects: [
				"activatePointerLock",
				"trackMousemove",
				"setupVirtualCursor",
				"preventTextSelection"
			],
			on: {
				"SCRUBBER.POINTER_UP": {
					target: "focused",
					actions: ["focusInput", "clearCursorPoint"]
				},
				"SCRUBBER.POINTER_MOVE": [{
					guard: "isIncrementHint",
					actions: ["increment", "setCursorPoint"]
				}, {
					guard: "isDecrementHint",
					actions: ["decrement", "setCursorPoint"]
				}]
			}
		}
	},
	implementations: {
		guards: {
			clampValueOnBlur: ({ prop: e }) => e("clampValueOnBlur"),
			spinOnPress: ({ prop: e }) => !!e("spinOnPress"),
			isInRange: ({ computed: e }) => !e("isOutOfRange"),
			isValueEmpty: ({ computed: e }) => e("isValueEmpty"),
			isDecrementHint: ({ context: e, event: t }) => (t.hint ?? e.get("hint")) === "decrement",
			isIncrementHint: ({ context: e, event: t }) => (t.hint ?? e.get("hint")) === "increment",
			isTouchPointer: ({ event: e }) => e.pointerType === "touch"
		},
		effects: {
			waitForChangeDelay({ send: e }) {
				let t = setTimeout(() => {
					e({ type: "CHANGE_DELAY" });
				}, 300);
				return () => clearTimeout(t);
			},
			spinValue({ send: e }) {
				let t = setInterval(() => {
					e({ type: "SPIN" });
				}, 50);
				return () => clearInterval(t);
			},
			trackFormControl({ context: e, scope: t }) {
				let n = z(t);
				return he(n, {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						e.set("value", e.initial("value"));
					}
				});
			},
			setupVirtualCursor({ context: e, scope: t }) {
				return ze(t, e.get("scrubberCursorPoint"));
			},
			preventTextSelection({ scope: e }) {
				return Be(e);
			},
			trackButtonDisabled({ context: e, scope: t, send: n }) {
				let r = Re(t, e.get("hint"));
				return fe(r, {
					attributes: ["disabled"],
					callback() {
						n({
							type: "TRIGGER.PRESS_UP",
							src: "attr"
						});
					}
				});
			},
			attachWheelListener({ scope: e, send: t, prop: n }) {
				let r = z(e);
				if (!r || !e.isActiveElement(r) || !n("allowMouseWheel")) return;
				function i(e) {
					e.preventDefault();
					let n = Math.sign(e.deltaY) * -1;
					n === 1 ? t({ type: "VALUE.INCREMENT" }) : n === -1 && t({ type: "VALUE.DECREMENT" });
				}
				return E(r, "wheel", i, { passive: !1 });
			},
			activatePointerLock({ scope: e }) {
				if (!T()) return we(e.getDoc());
			},
			trackMousemove({ scope: e, send: t, context: n, computed: r }) {
				let i = e.getDoc();
				function a(i) {
					let a = Ve(e, {
						point: n.get("scrubberCursorPoint"),
						isRtl: r("isRtl"),
						event: i
					});
					a.hint && t({
						type: "SCRUBBER.POINTER_MOVE",
						hint: a.hint,
						point: a.point
					});
				}
				function o() {
					t({ type: "SCRUBBER.POINTER_UP" });
				}
				return oe(E(i, "mousemove", a, !1), E(i, "mouseup", o, !1));
			}
		},
		actions: {
			focusInput({ scope: e, prop: t }) {
				if (!t("focusInputOnChange")) return;
				let n = z(e);
				e.isActiveElement(n) || x(() => n?.focus({ preventScroll: !0 }));
			},
			increment({ context: e, event: t, prop: n, computed: r }) {
				let i = be(r("valueAsNumber"), t.step ?? n("step"));
				n("allowOverflow") || (i = A(i, n("min"), n("max"))), e.set("value", Q(i, {
					computed: r,
					prop: n
				}));
			},
			decrement({ context: e, event: t, prop: n, computed: r }) {
				let i = ye(r("valueAsNumber"), t.step ?? n("step"));
				n("allowOverflow") || (i = A(i, n("min"), n("max"))), e.set("value", Q(i, {
					computed: r,
					prop: n
				}));
			},
			setClampedValue({ context: e, prop: t, computed: n }) {
				let r = A(n("valueAsNumber"), t("min"), t("max"));
				e.set("value", Q(r, {
					computed: n,
					prop: t
				}));
			},
			setRawValue({ context: e, event: t, prop: n, computed: r }) {
				let i = typeof t.value == "number" ? t.value : Z(t.value, {
					computed: r,
					prop: n
				});
				n("allowOverflow") || (i = A(i, n("min"), n("max"))), e.set("value", Q(i, {
					computed: r,
					prop: n
				}));
			},
			setValue({ context: e, event: t }) {
				let n = t.target?.value ?? t.value;
				e.set("value", n);
			},
			clearValue({ context: e }) {
				e.set("value", "");
			},
			incrementToMax({ context: e, prop: t, computed: n }) {
				let r = Q(t("max"), {
					computed: n,
					prop: t
				});
				e.set("value", r);
			},
			decrementToMin({ context: e, prop: t, computed: n }) {
				let r = Q(t("min"), {
					computed: n,
					prop: t
				});
				e.set("value", r);
			},
			setHint({ context: e, event: t }) {
				e.set("hint", t.hint);
			},
			clearHint({ context: e }) {
				e.set("hint", null);
			},
			invokeOnFocus({ computed: e, prop: t }) {
				t("onFocusChange")?.({
					focused: !0,
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			invokeOnBlur({ computed: e, prop: t }) {
				t("onFocusChange")?.({
					focused: !1,
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			invokeOnInvalid({ computed: e, prop: t, event: n }) {
				if (n.type === "INPUT.CHANGE") return;
				let r = e("valueAsNumber") > t("max") ? "rangeOverflow" : "rangeUnderflow";
				t("onValueInvalid")?.({
					reason: r,
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			invokeOnValueCommit({ computed: e, prop: t }) {
				t("onValueCommit")?.({
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			syncInputElement({ context: e, event: t, computed: n, scope: r, refs: i }) {
				let a = t.type.endsWith("CHANGE") ? e.get("value") : n("formattedValue"), o = z(r), s = t.selection ?? F(o, r), c = o?.value;
				i.get("syncFrame").request(() => {
					o && o.value !== c || (pe(o, a), Ae(o, s, r));
				});
			},
			cancelSyncFrame({ refs: e }) {
				e.get("syncFrame").cancel();
			},
			setFormattedValue({ context: e, computed: t, action: n }) {
				e.set("value", t("formattedValue")), n(["syncInputElement"]);
			},
			setCursorPoint({ context: e, event: t }) {
				e.set("scrubberCursorPoint", t.point);
			},
			clearCursorPoint({ context: e }) {
				e.set("scrubberCursorPoint", null);
			},
			setVirtualCursorPosition({ context: e, scope: t }) {
				let n = B(t), r = e.get("scrubberCursorPoint");
				!n || !r || (n.style.transform = `translate3d(${r.x}px, ${r.y}px, 0px)`);
			}
		}
	}
}), it = (e = {}, n) => {
	let r = t(), i = g(_), a = ue(se), o = me(), c = l(() => {
		let t = s(e);
		return {
			id: r,
			ids: {
				label: o?.value.ids.label,
				input: o?.value.ids.control
			},
			disabled: o?.value.disabled,
			readOnly: o?.value.readOnly,
			required: o?.value.required,
			invalid: o?.value.invalid,
			dir: a.value.dir,
			locale: a.value.locale,
			value: t.modelValue,
			getRootNode: i?.value.getRootNode,
			...re(t),
			onValueChange: (e) => {
				n?.("valueChange", e), n?.("update:modelValue", e.value), t.onValueChange?.(e);
			},
			onFocusChange: (e) => {
				n?.("focusChange", e), t.onFocusChange?.(e);
			},
			onValueInvalid: (e) => {
				n?.("valueInvalid", e), t.onValueInvalid?.(e);
			}
		};
	}), u = de(rt, c);
	return l(() => Ue(u, ne));
}, at = /* @__PURE__ */ n({
	__name: "number-input-root",
	props: /*@__PURE__*/ a({
		allowMouseWheel: { type: Boolean },
		allowOverflow: { type: Boolean },
		clampValueOnBlur: { type: Boolean },
		defaultValue: {},
		disabled: { type: Boolean },
		focusInputOnChange: { type: Boolean },
		form: {},
		formatOptions: {},
		id: {},
		ids: {},
		inputMode: {},
		invalid: { type: Boolean },
		largeStep: {},
		locale: {},
		max: {},
		min: {},
		modelValue: {},
		name: {},
		pattern: {},
		readOnly: { type: Boolean },
		required: { type: Boolean },
		smallStep: {},
		spinOnPress: { type: Boolean },
		step: {},
		translations: {},
		asChild: { type: Boolean }
	}, {
		allowMouseWheel: void 0,
		allowOverflow: void 0,
		clampValueOnBlur: void 0,
		disabled: void 0,
		focusInputOnChange: void 0,
		invalid: void 0,
		readOnly: void 0,
		required: void 0,
		spinOnPress: void 0
	}),
	emits: [
		"focusChange",
		"valueChange",
		"valueInvalid",
		"update:modelValue"
	],
	setup(t, { emit: n }) {
		let a = it(t, n);
		return Te(a), S(), (n, s) => (r(), c(u(w).div, e(u(a).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ot = /* @__PURE__ */ n({
	__name: "NumberStepper",
	props: {
		modelValue: {},
		label: {},
		incrementLabel: {},
		decrementLabel: {},
		min: { default: void 0 },
		max: { default: void 0 },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: !1
		},
		id: { default: void 0 },
		describedBy: { default: void 0 }
	},
	emits: ["update:modelValue"],
	setup(t, { emit: n }) {
		let a = t, o = n, s = l(() => a.modelValue === void 0 || !Number.isFinite(a.modelValue) ? "" : String(a.modelValue));
		function p(e) {
			Number.isFinite(e.valueAsNumber) && o("update:modelValue", e.valueAsNumber);
		}
		let m = l(() => O({
			min: a.min,
			max: a.max
		})), h = l(() => O({
			id: a.id,
			"aria-label": a.label,
			"aria-describedby": a.describedBy
		}));
		return (n, a) => (r(), c(u(at), e(m.value, {
			"model-value": s.value,
			step: t.step,
			disabled: t.disabled,
			"allow-overflow": !1,
			onValueChange: p
		}), {
			default: i(() => [f(u(Ee), { class: "iw-stepper" }, {
				default: i(() => [
					f(u(De), {
						class: "iw-stepper-btn",
						"aria-label": t.decrementLabel
					}, {
						default: i(() => [f(d, {
							icon: u(Se),
							size: 14
						}, null, 8, ["icon"])]),
						_: 1
					}, 8, ["aria-label"]),
					f(u(ke), e(h.value, { class: "iw-stepper-input iw-num tc-tabular-nums" }), null, 16),
					f(u(Oe), {
						class: "iw-stepper-btn",
						"aria-label": t.incrementLabel
					}, {
						default: i(() => [f(d, {
							icon: u(Ce),
							size: 14
						}, null, 8, ["icon"])]),
						_: 1
					}, 8, ["aria-label"])
				]),
				_: 1
			})]),
			_: 1
		}, 16, [
			"model-value",
			"step",
			"disabled"
		]));
	}
});
//#endregion
export { ot as t };
