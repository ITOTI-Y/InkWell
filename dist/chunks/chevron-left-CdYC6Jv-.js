import { n as e } from "./AppIcon-Vn82Dy5J.js";
import { D as t, E as n, a as r, d as i, u as a } from "./use-environment-context-CgnDpNEm.js";
import { at as o, rt as s, tt as c } from "./get-styles-CUARyw1E.js";
//#region ../../node_modules/.pnpm/@zag-js+dom-query@1.49.2/node_modules/@zag-js/dom-query/dist/press.mjs
function l(e) {
	let { pointerNode: l, keyboardNode: u = l, onPress: d, onPressStart: f, onPressEnd: p, isValidKey: m = (e) => e.key === "Enter" } = e;
	if (!l) return n;
	let h = a(l), g = n, _ = n, v = n, y = (e) => ({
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
		let n = c(h, "pointerup", (e) => {
			let t = o(e);
			r(l, t) ? d?.(y(e)) : p?.(y(e));
		}, {
			passive: !d,
			once: !0
		}), a = c(h, "pointercancel", x, {
			passive: !p,
			once: !0
		});
		_ = t(n, a), i(u) && e.pointerType === "mouse" && e.preventDefault(), b(e);
	}, { passive: !f }), C = c(u, "focus", w);
	g = t(S, C);
	function w() {
		let e = (e) => {
			m(e) && (_(), _ = c(u, "keyup", (e) => {
				if (!m(e)) return;
				let t = new h.PointerEvent("pointerup"), n = y(t);
				d?.(n), p?.(n);
			}), b(new h.PointerEvent("pointerdown")));
		}, n = () => {
			x(new h.PointerEvent("pointercancel"));
		}, r = c(u, "keydown", e), i = c(u, "blur", n);
		v = t(r, i);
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
