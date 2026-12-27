import { C as e, D as t, F as n, K as r, _ as i, b as a, ct as o, d as s, dt as c, f as l, g as u, h as d, i as f, lt as p, nt as m, t as h, v as g, x as _ } from "./AppIcon-C7UkzpEV.js";
import { D as v } from "./stores-BU_oCCS7.js";
import { a as y, d as b, l as x, o as S, s as C, u as w } from "./StateSurface-BBic8gqj.js";
import { r as T } from "./portal_keys-BL5sF4dO.js";
import { t as E } from "./keep_open_for_toasts-DMlfDI3l.js";
//#region src/ui/components/ZoomableImage.vue?vue&type=script&setup=true&lang.ts
var D = ["aria-label"], O = ["src", "alt"], k = ["src", "alt"], A = /* @__PURE__ */ e({
	__name: "ZoomableImage",
	props: {
		src: {},
		alt: {},
		imageClass: {}
	},
	setup(e) {
		let { t: A } = f(), j = m(!1), M = t(T, void 0);
		return (t, f) => (n(), g(s, null, [d("button", {
			type: "button",
			class: "iw-zoom-trigger",
			"aria-label": `${o(A)("common.actions.enlarge")}: ${e.alt}`,
			onClick: f[0] ||= (e) => j.value = !0
		}, [d("img", {
			src: e.src,
			alt: e.alt,
			class: p(e.imageClass)
		}, null, 10, O)], 8, D), _(o(S), {
			open: j.value,
			"onUpdate:open": f[3] ||= (e) => j.value = e,
			"lazy-mount": "",
			"unmount-on-exit": "",
			onInteractOutside: o(E)
		}, {
			default: r(() => [j.value ? (n(), u(l, {
				key: 0,
				to: o(M),
				disabled: !o(M)
			}, [_(o(b), {
				class: "iw-dialog-backdrop",
				onClick: f[1] ||= (e) => j.value = !1
			}), _(o(C), { class: "iw-dialog-positioner" }, {
				default: r(() => [_(o(x), {
					class: "iw-zoom-content",
					onClick: f[2] ||= (e) => j.value = !1
				}, {
					default: r(() => [
						_(o(y), { class: "iw-sr-only" }, {
							default: r(() => [a(c(e.alt), 1)]),
							_: 1
						}),
						d("img", {
							src: e.src,
							alt: e.alt,
							class: "iw-zoom-image"
						}, null, 8, k),
						_(o(w), {
							class: "iw-zoom-close",
							"aria-label": o(A)("common.actions.close")
						}, {
							default: r(() => [_(h, {
								icon: o(v),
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
		}, 8, ["open", "onInteractOutside"])], 64));
	}
});
//#endregion
export { A as t };
