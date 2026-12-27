import { n as e } from "./AppIcon-C7UkzpEV.js";
import { D as t, O as n, d as r, f as i, o as a } from "./error_label-CYPxmRox.js";
import { at as o, rt as s, tt as c } from "./get-styles-D_VDS0kT.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/press.mjs
function l(e) {
	let { pointerNode: l, keyboardNode: u = l, onPress: d, onPressStart: f, onPressEnd: p, isValidKey: m = (e) => e.key === "Enter" } = e;
	if (!l) return t;
	let h = r(l), g = t, _ = t, v = t, y = (e) => ({
		point: s(e),
		event: e
	});
	function b(e) {
		f?.(y(e));
	}
	function x(e) {
		p?.(y(e));
	}
	let S = c(l, "pointerdown", (e) => {
		_();
		let t = c(h, "pointerup", (e) => {
			let t = o(e);
			a(l, t) ? d?.(y(e)) : p?.(y(e));
		}, {
			passive: !d,
			once: !0
		}), r = c(h, "pointercancel", x, {
			passive: !p,
			once: !0
		});
		_ = n(t, r), i(u) && e.pointerType === "mouse" && e.preventDefault(), b(e);
	}, { passive: !f }), C = c(u, "focus", w);
	g = n(S, C);
	function w() {
		let e = (e) => {
			m(e) && (_(), _ = c(u, "keyup", (e) => {
				if (!m(e)) return;
				let t = new h.PointerEvent("pointerup"), n = y(t);
				d?.(n), p?.(n);
			}), b(new h.PointerEvent("pointerdown")));
		}, t = () => {
			x(new h.PointerEvent("pointercancel"));
		}, r = c(u, "keydown", e), i = c(u, "blur", t);
		v = n(r, i);
	}
	return () => {
		g(), _(), v();
	};
}
//#endregion
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/chevron-left.js
var u = e("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
//#endregion
export { l as n, u as t };
