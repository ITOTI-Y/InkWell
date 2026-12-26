import { C as e, D as t, F as n, G as r, _ as i, b as a, ct as o, d as s, f as c, g as l, h as u, i as d, st as f, t as p, tt as m, ut as h, v as g, x as _ } from "./AppIcon-Vn82Dy5J.js";
import { x as v } from "./stores-BrlPIGJT.js";
import { a as y, d as b, l as x, o as S, s as C, u as w } from "./StateSurface-DD8F4Gih.js";
import { r as T } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/components/ZoomableImage.vue?vue&type=script&setup=true&lang.ts
var E = ["aria-label"], D = ["src", "alt"], O = ["src", "alt"], k = /* @__PURE__ */ e({
	__name: "ZoomableImage",
	props: {
		src: {},
		alt: {},
		imageClass: {}
	},
	setup(e) {
		let { t: k } = d(), A = m(!1), j = t(T, void 0);
		return (t, d) => (n(), g(s, null, [u("button", {
			type: "button",
			class: "iw-zoom-trigger",
			"aria-label": `${f(k)("common.actions.enlarge")}: ${e.alt}`,
			onClick: d[0] ||= (e) => A.value = !0
		}, [u("img", {
			src: e.src,
			alt: e.alt,
			class: o(e.imageClass)
		}, null, 10, D)], 8, E), _(f(S), {
			open: A.value,
			"onUpdate:open": d[3] ||= (e) => A.value = e,
			"lazy-mount": "",
			"unmount-on-exit": ""
		}, {
			default: r(() => [A.value ? (n(), l(c, {
				key: 0,
				to: f(j),
				disabled: !f(j)
			}, [_(f(b), {
				class: "iw-dialog-backdrop",
				onClick: d[1] ||= (e) => A.value = !1
			}), _(f(C), { class: "iw-dialog-positioner" }, {
				default: r(() => [_(f(x), {
					class: "iw-zoom-content",
					onClick: d[2] ||= (e) => A.value = !1
				}, {
					default: r(() => [
						_(f(y), { class: "iw-sr-only" }, {
							default: r(() => [a(h(e.alt), 1)]),
							_: 1
						}),
						u("img", {
							src: e.src,
							alt: e.alt,
							class: "iw-zoom-image"
						}, null, 8, O),
						_(f(w), {
							class: "iw-zoom-close",
							"aria-label": f(k)("common.actions.close")
						}, {
							default: r(() => [_(p, {
								icon: f(v),
								size: 18
							}, null, 8, ["icon"])]),
							_: 1
						}, 8, ["aria-label"])
					]),
					_: 1
				})]),
				_: 1
			})], 8, ["to", "disabled"])) : i("", !0)]),
			_: 1
		}, 8, ["open"])], 64));
	}
});
//#endregion
export { k as t };
