import { A as e, B as t, C as n, F as r, K as i, O as a, R as o, W as s, ct as c, g as l, m as u, nt as d, ot as f, t as p, x as m } from "./AppIcon-C7UkzpEV.js";
import { C as h, T as g, a as _, d as v, i as y, n as b, w as x } from "./error_label-CYPxmRox.js";
import { C as S, Q as ee, b as te, c as ne, d as re, dt as C, et as w, g as T, it as ie, j as ae, k as E, l as oe, m as D, mt as se, rt as ce, st as le, tt as O, u as ue, ut as k, y as de } from "./get-styles-D_VDS0kT.js";
import { s as fe, t as A } from "./_prop_utils-B3TEguok.js";
import { r as j, v as pe, y as me } from "./StateSurface-BBic8gqj.js";
import { d as he, f as ge, m as M, n as N, p as _e, r as ve, u as ye, v as be } from "./number-C8m2tUjj.js";
import { i as xe, r as Se } from "./AppInput-2_uuhLvA.js";
import { n as P } from "./AppCheckbox-afvCZqa-.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/caret.mjs
function F(e) {
	if (e) try {
		if (e.ownerDocument.activeElement !== e) return;
		let t = e.value.length;
		e.setSelectionRange(t, t);
	} catch {}
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/pointer-lock.mjs
function Ce(e, t) {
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
	let s = [O(e, "pointerlockchange", a, !1), O(e, "pointerlockerror", o, !1)];
	return () => {
		s.forEach((e) => e()), e.exitPointerLock();
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/components/number-input/use-number-input-context.js
var [we, I] = _("NumberInputContext"), Te = /* @__PURE__ */ n({
	__name: "number-input-control",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I();
		return T(), (a, s) => (r(), l(c(D).div, e(c(n).getControlProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Ee = /* @__PURE__ */ n({
	__name: "number-input-decrement-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I();
		return T(), (a, s) => (r(), l(c(D).button, e(c(n).getDecrementTriggerProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), De = /* @__PURE__ */ n({
	__name: "number-input-increment-trigger",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I();
		return T(), (a, s) => (r(), l(c(D).button, e(c(n).getIncrementTriggerProps(), { "as-child": t.asChild }), {
			default: i(() => [o(a.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), Oe = /* @__PURE__ */ n({
	__name: "number-input-input",
	props: { asChild: { type: Boolean } },
	setup(t) {
		let n = I(), a = j();
		return T(), (s, u) => (r(), l(c(D).input, e({ "aria-describedby": c(a)?.ariaDescribedby }, c(n).getInputProps(), { "as-child": t.asChild }), {
			default: i(() => [o(s.$slots, "default")]),
			_: 3
		}, 16, ["aria-describedby", "as-child"]));
	}
}), L = re("numberInput").parts("root", "label", "input", "control", "valueText", "incrementTrigger", "decrementTrigger", "scrubber").build();
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/cursor.mjs
function R(e, t) {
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
function ke(e, t, n) {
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
			let o = z(a, n, r), s = r === i ? o : z(a, n, i), c = Math.max(0, Math.min(o, n.length)), l = Math.max(c, Math.min(s, n.length));
			e.setSelectionRange(c, l);
		} catch {
			let t = e.value.length;
			e.setSelectionRange(t, t);
		}
	}
}
function z(e, t, n) {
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
var Ae = (e) => e.ids?.root ?? `number-input:${e.id}`, B = (e) => e.ids?.input ?? `number-input:${e.id}:input`, V = (e) => e.ids?.incrementTrigger ?? `number-input:${e.id}:inc`, H = (e) => e.ids?.decrementTrigger ?? `number-input:${e.id}:dec`, je = (e) => e.ids?.scrubber ?? `number-input:${e.id}:scrubber`, U = (e) => `number-input:${e.id}:cursor`, Me = (e) => e.ids?.label ?? `number-input:${e.id}:label`, W = (e) => e.getById(B(e)), Ne = (e) => e.getById(V(e)), Pe = (e) => e.getById(H(e)), Fe = (e) => e.getDoc().getElementById(U(e)), Ie = (e, t) => {
	let n = null;
	return t === "increment" && (n = Ne(e)), t === "decrement" && (n = Pe(e)), n;
}, Le = (e, t) => {
	if (!se()) return Be(e, t), () => {
		Fe(e)?.remove();
	};
}, Re = (e) => {
	let t = e.getDoc(), n = t.documentElement, r = t.body;
	return r.style.pointerEvents = "none", n.style.userSelect = "none", n.style.cursor = "ew-resize", () => {
		r.style.pointerEvents = "", n.style.userSelect = "", n.style.cursor = "", n.style.length || n.removeAttribute("style"), r.style.length || r.removeAttribute("style");
	};
}, ze = (e, t) => {
	let { point: n, isRtl: r, event: i } = t, a = e.getWin(), o = M(i.movementX, a.devicePixelRatio), s = M(i.movementY, a.devicePixelRatio), c = o > 0 ? "increment" : o < 0 ? "decrement" : null;
	r && c && (c = c === "increment" ? "decrement" : "increment");
	let l = {
		x: n.x + o,
		y: n.y + s
	}, u = a.innerWidth, d = M(7.5, a.devicePixelRatio);
	return l.x = be(l.x + d, u) - d, {
		hint: c,
		point: l
	};
}, Be = (e, t) => {
	let n = e.getDoc(), r = n.createElement("div");
	r.className = "scrubber--cursor", r.id = U(e), Object.assign(r.style, {
		width: "15px",
		height: "15px",
		position: "fixed",
		pointerEvents: "none",
		left: "0px",
		top: "0px",
		zIndex: h,
		transform: t ? `translate3d(${t.x}px, ${t.y}px, 0px)` : void 0,
		willChange: "transform"
	}), r.innerHTML = "\n      <svg width=\"46\" height=\"15\" style=\"left: -15.5px; position: absolute; top: 0; filter: drop-shadow(rgba(0, 0, 0, 0.4) 0px 1px 1.1px);\">\n        <g transform=\"translate(2 3)\">\n          <path fill-rule=\"evenodd\" d=\"M 15 4.5L 15 2L 11.5 5.5L 15 9L 15 6.5L 31 6.5L 31 9L 34.5 5.5L 31 2L 31 4.5Z\" style=\"stroke-width: 2px; stroke: white;\"></path>\n          <path fill-rule=\"evenodd\" d=\"M 15 4.5L 15 2L 11.5 5.5L 15 9L 15 6.5L 31 6.5L 31 9L 34.5 5.5L 31 2L 31 4.5Z\"></path>\n        </g>\n      </svg>", n.body.appendChild(r);
}, Ve = {
	incrementLabel: "increment value",
	decrementLabel: "decrease value"
};
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/number-input.connect.mjs
function He(e, t) {
	let { state: n, send: r, prop: i, scope: a, computed: o } = e, s = n.hasTag("focus"), c = o("isDisabled"), l = !!i("readOnly"), u = !!i("required"), d = n.matches("scrubbing"), f = o("isValueEmpty"), p = i("invalid") === void 0 ? o("isOutOfRange") : !!i("invalid"), m = c || !o("canIncrement") || l, h = c || !o("canDecrement") || l, _ = E(Ve, i("translations"));
	return {
		focused: s,
		invalid: p,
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
			W(a)?.focus();
		},
		getRootProps() {
			return t.element({
				id: Ae(a),
				...L.root.attrs,
				dir: i("dir"),
				"data-disabled": g(c),
				"data-focus": g(s),
				"data-invalid": g(p),
				"data-scrubbing": g(d)
			});
		},
		getLabelProps() {
			return t.label({
				...L.label.attrs,
				dir: i("dir"),
				"data-disabled": g(c),
				"data-focus": g(s),
				"data-invalid": g(p),
				"data-required": g(u),
				"data-scrubbing": g(d),
				id: Me(a),
				htmlFor: B(a),
				onClick() {
					w(() => {
						F(W(a));
					});
				}
			});
		},
		getControlProps() {
			return t.element({
				...L.control.attrs,
				dir: i("dir"),
				role: "group",
				"aria-disabled": c,
				"data-focus": g(s),
				"data-disabled": g(c),
				"data-invalid": g(p),
				"data-scrubbing": g(d),
				"aria-invalid": x(p)
			});
		},
		getValueTextProps() {
			return t.element({
				...L.valueText.attrs,
				dir: i("dir"),
				"data-disabled": g(c),
				"data-invalid": g(p),
				"data-focus": g(s),
				"data-scrubbing": g(d)
			});
		},
		getInputProps() {
			return t.input({
				...L.input.attrs,
				dir: i("dir"),
				name: i("name"),
				form: i("form"),
				id: B(a),
				role: "spinbutton",
				defaultValue: o("formattedValue"),
				pattern: i("formatOptions") ? void 0 : i("pattern"),
				inputMode: i("inputMode"),
				"aria-invalid": x(p),
				"data-invalid": g(p),
				disabled: c,
				"data-disabled": g(c),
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
				"data-scrubbing": g(d),
				onFocus() {
					r({ type: "INPUT.FOCUS" });
				},
				onBlur() {
					r({ type: "INPUT.BLUR" });
				},
				onInput(e) {
					let t = R(e.currentTarget, a);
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
					let t = ie(e, {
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
							C(e) || (r({ type: "INPUT.HOME" }), e.preventDefault());
						},
						End() {
							C(e) || (r({ type: "INPUT.END" }), e.preventDefault());
						},
						Enter(e) {
							let t = R(e.currentTarget, a);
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
				...L.decrementTrigger.attrs,
				dir: i("dir"),
				id: H(a),
				disabled: h,
				"data-disabled": g(h),
				"aria-label": _.decrementLabel,
				type: "button",
				tabIndex: -1,
				"aria-controls": B(a),
				"data-scrubbing": g(d),
				onPointerDown(e) {
					h || k(e) && (r({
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
					h || r({
						type: "TRIGGER.PRESS_UP",
						hint: "decrement"
					});
				}
			});
		},
		getIncrementTriggerProps() {
			return t.button({
				...L.incrementTrigger.attrs,
				dir: i("dir"),
				id: V(a),
				disabled: m,
				"data-disabled": g(m),
				"aria-label": _.incrementLabel,
				type: "button",
				tabIndex: -1,
				"aria-controls": B(a),
				"data-scrubbing": g(d),
				onPointerDown(e) {
					m || !k(e) || (r({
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
				...L.scrubber.attrs,
				dir: i("dir"),
				"data-disabled": g(c),
				id: je(a),
				role: "presentation",
				"data-scrubbing": g(d),
				onMouseDown(e) {
					if (c || !k(e)) return;
					let t = ce(e), n = v(e.currentTarget).devicePixelRatio;
					t.x -= M(7.5, n), t.y -= M(7.5, n), r({
						type: "SCRUBBER.PRESS_DOWN",
						point: t
					}), e.preventDefault(), w(() => {
						F(W(a));
					});
				},
				style: { cursor: c ? void 0 : "ew-resize" }
			});
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@internationalized+number@3.6.10/node_modules/@internationalized/number/dist/private/NumberFormatter.mjs
var G = /* @__PURE__ */ new Map(), Ue = class {
	constructor(e, t = {}) {
		this.numberFormatter = We(e, t);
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
function We(e, t = {}) {
	let { numberingSystem: n } = t;
	n && e.includes("-nu-") && (e.includes("-u-") || (e += "-u-"), e += `-nu-${n}`);
	let r = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : "");
	if (G.has(r)) return G.get(r);
	let i = new Intl.NumberFormat(e, t);
	return G.set(r, i), i;
}
//#endregion
//#region ../../node_modules/.pnpm/@internationalized+number@3.6.10/node_modules/@internationalized/number/dist/private/NumberParser.mjs
var Ge = /* @__PURE__ */ RegExp("^.*\\(.*\\).*$"), Ke = [
	"latn",
	"arab",
	"hanidec",
	"deva",
	"beng",
	"fullwide"
], qe = class {
	constructor(e, t = {}) {
		this.locale = e, this.options = t;
	}
	parse(e) {
		return K(this.locale, this.options, e).parse(e);
	}
	isValidPartialNumber(e, t, n) {
		return K(this.locale, this.options, e).isValidPartialNumber(e, t, n);
	}
	getNumberingSystem(e) {
		let t = K(this.locale, this.options, e), n = t.sanitize(e);
		return n.search(t.symbols.numeral) === -1 && (!t.symbols.decimal || !n.includes(t.symbols.decimal)) ? q(this.locale, this.options).options.numberingSystem : t.options.numberingSystem;
	}
}, Je = /* @__PURE__ */ new Map();
function K(e, t, n) {
	let r = q(e, t);
	if (!e.includes("-nu-") && !r.isValidPartialNumber(n)) {
		for (let i of Ke) if (i !== r.options.numberingSystem) {
			let r = q(e + (e.includes("-u-") ? "-nu-" : "-u-nu-") + i, t);
			if (r.isValidPartialNumber(n)) return r;
		}
	}
	return r;
}
function q(e, t) {
	let n = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : ""), r = Je.get(n);
	return r || (r = new Ye(e, t), Je.set(n, r)), r;
}
var Ye = class {
	constructor(e, t = {}) {
		this.locale = e, t.roundingIncrement !== 1 && t.roundingIncrement != null && (t.maximumFractionDigits == null && t.minimumFractionDigits == null ? (t.maximumFractionDigits = 0, t.minimumFractionDigits = 0) : t.maximumFractionDigits == null ? t.maximumFractionDigits = t.minimumFractionDigits : t.minimumFractionDigits ??= t.maximumFractionDigits), this.formatter = new Intl.NumberFormat(e, t), this.options = this.formatter.resolvedOptions(), this.symbols = Qe(e, this.formatter, this.options, t), this.options.style === "percent" && ((this.options.minimumFractionDigits ?? 0) > 18 || (this.options.maximumFractionDigits ?? 0) > 18) && console.warn("NumberParser cannot handle percentages with greater than 18 decimal places, please reduce the number in your options.");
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
			return new qe(this.locale, e).parse(new Ue(this.locale, e).format(r));
		}
		return this.options.currencySign === "accounting" && Ge.test(e) && (r = -1 * r), r;
	}
	sanitize(e) {
		let t = this.formatter.resolvedOptions().useGrouping;
		return this.symbols.noNumeralUnits.length > 0 && this.symbols.noNumeralUnits.find((t) => t.unit === e) ? this.symbols.noNumeralUnits.find((t) => t.unit === e).value.toString() : (e = e.replace(this.symbols.literals, ""), this.symbols.minusSign && (e = e.replace("-", this.symbols.minusSign)), this.options.numberingSystem === "arab" && this.symbols.decimal === "٫" && (e = J(e, ",", this.symbols.decimal), e = J(e, "،", this.symbols.decimal), this.symbols.group && t && (e = J(e, ".", this.symbols.group))), this.symbols.group === "’" && e.includes("'") && t && (e = J(e, "'", this.symbols.group)), this.symbols.group === "'" && e.includes("’") && t && (e = J(e, "’", this.symbols.group)), this.options.locale === "fr-FR" && this.symbols.group && t && (e = J(e, " ", this.symbols.group), e = J(e, /\u00A0/g, this.symbols.group)), e);
	}
	isValidPartialNumber(e, t = -Infinity, n = Infinity) {
		let r = this.formatter.resolvedOptions().useGrouping;
		return e = this.sanitize(e), this.symbols.minusSign && e.startsWith(this.symbols.minusSign) && t < 0 ? e = e.slice(this.symbols.minusSign.length) : this.symbols.plusSign && e.startsWith(this.symbols.plusSign) && n > 0 && (e = e.slice(this.symbols.plusSign.length)), this.symbols.decimal && e.indexOf(this.symbols.decimal) > -1 && this.options.maximumFractionDigits === 0 ? !1 : (this.symbols.group && r && (e = J(e, this.symbols.group, "")), e = e.replace(this.symbols.numeral, ""), this.symbols.decimal && (e = e.replace(this.symbols.decimal, "")), e.length === 0);
	}
}, Xe = /* @__PURE__ */ new Set([
	"decimal",
	"fraction",
	"integer",
	"minusSign",
	"plusSign",
	"group"
]), Ze = [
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
function Qe(e, t, n, r) {
	let i = new Intl.NumberFormat(e, {
		...n,
		minimumSignificantDigits: 1,
		maximumSignificantDigits: 21,
		roundingIncrement: 1,
		roundingPriority: "auto",
		roundingMode: "halfExpand",
		useGrouping: !0
	}), a = i.formatToParts(-10000.111), o = i.formatToParts(10000.111), s = Ze.map((e) => i.formatToParts(e)), c = s.map((e, t) => {
		let n = e.find((e) => e.type === "unit");
		return n && !e.some((e) => e.type === "integer" || e.type === "fraction") ? {
			unit: n.value,
			value: Ze[t]
		} : null;
	}).filter((e) => !!e), l = a.find((e) => e.type === "minusSign")?.value ?? "-", u = o.find((e) => e.type === "plusSign")?.value;
	!u && (r?.signDisplay === "exceptZero" || r?.signDisplay === "always") && (u = "+");
	let d = new Intl.NumberFormat(e, {
		...n,
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).formatToParts(.001).find((e) => e.type === "decimal")?.value, f = a.find((e) => e.type === "group")?.value, p = a.filter((e) => !Xe.has(e.type)).map((e) => Y(e.value)), m = s.flatMap((e) => e.filter((e) => !Xe.has(e.type)).map((e) => Y(e.value))), h = [.../* @__PURE__ */ new Set([...p, ...m])].sort((e, t) => t.length - e.length), g = h.length === 0 ? /* @__PURE__ */ RegExp("\\p{White_Space}|\\p{Cf}", "gu") : RegExp(`${h.join("|")}|\\p{White_Space}|\\p{Cf}`, "gu"), _ = [...new Intl.NumberFormat(n.locale, { useGrouping: !1 }).format(9876543210)].reverse(), v = new Map(_.map((e, t) => [e, t])), y = RegExp(`[${_.join("")}]`, "g");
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
function J(e, t, n) {
	return e.replaceAll ? e.replaceAll(t, n) : e.split(t).join(n);
}
function Y(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
//#endregion
//#region ../../node_modules/.pnpm/@zag-js+number-input@1.49.2/node_modules/@zag-js/number-input/dist/number-input.utils.mjs
var $e = (e, t = {}) => new Intl.NumberFormat(e, t), et = (e, t = {}) => new qe(e, t), X = (e, t) => {
	let { prop: n, computed: r } = t;
	return n("formatOptions") ? e === "" ? NaN : r("parser").parse(e) : parseFloat(e);
}, Z = (e, t) => {
	let { prop: n, computed: r } = t;
	return Number.isNaN(e) ? "" : n("formatOptions") ? r("formatter").format(e) : e.toString();
}, tt = (e, t) => {
	let n = e !== void 0 && !Number.isNaN(e) ? e : 1;
	return t?.style === "percent" && (e === void 0 || Number.isNaN(e)) && (n = .01), n;
}, { choose: nt, guards: rt, createMachine: it } = S(), { not: Q, and: $ } = rt, at = it({
	props({ props: e }) {
		let t = tt(e.step, e.formatOptions);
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
					let r = X(t, {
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
		return { syncFrame: ee.create() };
	},
	computed: {
		isRtl: ({ prop: e }) => e("dir") === "rtl",
		valueAsNumber: ({ context: e, computed: t, prop: n }) => X(e.get("value"), {
			computed: t,
			prop: n
		}),
		formattedValue: ({ computed: e, prop: t }) => Z(e("valueAsNumber"), {
			computed: e,
			prop: t
		}),
		isAtMin: ({ computed: e, prop: t }) => ge(e("valueAsNumber"), t("min")),
		isAtMax: ({ computed: e, prop: t }) => he(e("valueAsNumber"), t("max")),
		isOutOfRange: ({ computed: e, prop: t }) => !_e(e("valueAsNumber"), t("min"), t("max")),
		isValueEmpty: ({ context: e }) => e.get("value") === "",
		isDisabled: ({ prop: e, context: t }) => !!e("disabled") || t.get("fieldsetDisabled"),
		canIncrement: ({ prop: e, computed: t }) => e("allowOverflow") || !t("isAtMax"),
		canDecrement: ({ prop: e, computed: t }) => e("allowOverflow") || !t("isAtMin"),
		valueText: ({ prop: e, context: t }) => E(Ve, e("translations")).valueText?.(t.get("value")),
		formatter: P(({ prop: e }) => [e("locale"), e("formatOptions")], ([e, t]) => $e(e, t)),
		parser: P(({ prop: e }) => [e("locale"), e("formatOptions")], ([e, t]) => et(e, t))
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
						guard: $("clampValueOnBlur", Q("isValueEmpty"), Q("isInRange")),
						target: "idle",
						actions: [
							"setClampedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnValueCommit"
						]
					},
					{
						guard: Q("isInRange"),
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
			entry: nt([{
				guard: "isIncrementHint",
				actions: ["increment"]
			}, {
				guard: "isDecrementHint",
				actions: ["decrement"]
			}]),
			on: {
				CHANGE_DELAY: {
					target: "spinning",
					guard: $("isInRange", "spinOnPress")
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
				let n = W(t);
				return me(n, {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						e.set("value", e.initial("value"));
					}
				});
			},
			setupVirtualCursor({ context: e, scope: t }) {
				return Le(t, e.get("scrubberCursorPoint"));
			},
			preventTextSelection({ scope: e }) {
				return Re(e);
			},
			trackButtonDisabled({ context: e, scope: t, send: n }) {
				let r = Ie(t, e.get("hint"));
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
				let r = W(e);
				if (!r || !e.isActiveElement(r) || !n("allowMouseWheel")) return;
				function i(e) {
					e.preventDefault();
					let n = Math.sign(e.deltaY) * -1;
					n === 1 ? t({ type: "VALUE.INCREMENT" }) : n === -1 && t({ type: "VALUE.DECREMENT" });
				}
				return O(r, "wheel", i, { passive: !1 });
			},
			activatePointerLock({ scope: e }) {
				if (!se()) return Ce(e.getDoc());
			},
			trackMousemove({ scope: e, send: t, context: n, computed: r }) {
				let i = e.getDoc();
				function a(i) {
					let a = ze(e, {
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
				return ae(O(i, "mousemove", a, !1), O(i, "mouseup", o, !1));
			}
		},
		actions: {
			focusInput({ scope: e, prop: t }) {
				if (!t("focusInputOnChange")) return;
				let n = W(e);
				e.isActiveElement(n) || w(() => n?.focus({ preventScroll: !0 }));
			},
			increment({ context: e, event: t, prop: n, computed: r }) {
				let i = ye(r("valueAsNumber"), t.step ?? n("step"));
				n("allowOverflow") || (i = N(i, n("min"), n("max"))), e.set("value", Z(i, {
					computed: r,
					prop: n
				}));
			},
			decrement({ context: e, event: t, prop: n, computed: r }) {
				let i = ve(r("valueAsNumber"), t.step ?? n("step"));
				n("allowOverflow") || (i = N(i, n("min"), n("max"))), e.set("value", Z(i, {
					computed: r,
					prop: n
				}));
			},
			setClampedValue({ context: e, prop: t, computed: n }) {
				let r = N(n("valueAsNumber"), t("min"), t("max"));
				e.set("value", Z(r, {
					computed: n,
					prop: t
				}));
			},
			setRawValue({ context: e, event: t, prop: n, computed: r }) {
				let i = typeof t.value == "number" ? t.value : X(t.value, {
					computed: r,
					prop: n
				});
				n("allowOverflow") || (i = N(i, n("min"), n("max"))), e.set("value", Z(i, {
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
				let r = Z(t("max"), {
					computed: n,
					prop: t
				});
				e.set("value", r);
			},
			decrementToMin({ context: e, prop: t, computed: n }) {
				let r = Z(t("min"), {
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
				let a = t.type.endsWith("CHANGE") ? e.get("value") : n("formattedValue"), o = W(r), s = t.selection ?? R(o, r), c = o?.value;
				i.get("syncFrame").request(() => {
					o && o.value !== c || (pe(o, a), ke(o, s, r));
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
				let n = Fe(t), r = e.get("scrubberCursorPoint");
				!n || !r || (n.style.transform = `translate3d(${r.x}px, ${r.y}px, 0px)`);
			}
		}
	}
}), ot = (e = {}, n) => {
	let r = t(), i = y(b), a = ue(oe), o = j(), s = u(() => {
		let t = f(e);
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
			...ne(t),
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
	}), c = de(at, s);
	return u(() => He(c, te));
}, st = /* @__PURE__ */ n({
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
		let a = ot(t, n);
		return we(a), T(), (n, s) => (r(), l(c(D).div, e(c(a).getRootProps(), { "as-child": t.asChild }), {
			default: i(() => [o(n.$slots, "default")]),
			_: 3
		}, 16, ["as-child"]));
	}
}), ct = /* @__PURE__ */ n({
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
		let a = t, o = n, f = d(null), h = !1, g = u(() => f.value ?? (a.modelValue === void 0 || !Number.isFinite(a.modelValue) ? "" : String(a.modelValue)));
		s(() => a.modelValue, (e) => {
			f.value !== null && Number(f.value) !== e && (f.value = null);
		});
		function _() {
			h = !0;
		}
		function v(e) {
			return Number.isFinite(e) && e >= (a.min ?? -Infinity) && e <= (a.max ?? Infinity);
		}
		function y(e) {
			f.value = h ? e.value : null, v(e.valueAsNumber) && e.valueAsNumber !== a.modelValue && o("update:modelValue", e.valueAsNumber);
		}
		function b(e) {
			e.focused || (h = !1, f.value = null);
		}
		let x = u(() => A({
			ids: a.id === void 0 ? void 0 : { input: a.id },
			min: a.min,
			max: a.max
		})), S = u(() => A({
			"aria-label": a.label,
			"aria-describedby": a.describedBy
		}));
		return (n, a) => (r(), l(c(st), e(x.value, {
			"model-value": g.value,
			step: t.step,
			disabled: t.disabled,
			"allow-overflow": !1,
			onValueChange: y,
			onFocusChange: b
		}), {
			default: i(() => [m(c(Te), { class: "iw-stepper" }, {
				default: i(() => [
					m(c(Ee), {
						class: "iw-stepper-btn",
						"aria-label": t.decrementLabel
					}, {
						default: i(() => [m(p, {
							icon: c(xe),
							size: 14
						}, null, 8, ["icon"])]),
						_: 1
					}, 8, ["aria-label"]),
					m(c(Oe), e(S.value, {
						class: "iw-stepper-input iw-num tc-tabular-nums",
						onInputCapture: _
					}), null, 16),
					m(c(De), {
						class: "iw-stepper-btn",
						"aria-label": t.incrementLabel
					}, {
						default: i(() => [m(p, {
							icon: c(Se),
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
export { ct as t };
