import { C as e, F as t, L as n, ct as r, d as i, h as a, i as o, m as s, st as c, t as l, ut as u, v as d, x as f } from "./AppIcon-Vn82Dy5J.js";
import { n as p, t as m } from "./route_nav-C8TQgyM7.js";
//#region src/ui/shell/MobileBottomNav.vue?vue&type=script&setup=true&lang.ts
var h = ["aria-label"], g = [
	"data-selected",
	"aria-current",
	"onClick"
], _ = {
	class: "iw-mobile-nav-pill",
	"aria-hidden": "true"
}, v = { class: "max-w-full truncate" }, y = /* @__PURE__ */ e({
	__name: "MobileBottomNav",
	props: { route: {} },
	emits: ["select"],
	setup(e, { emit: y }) {
		let b = e, x = y, { t: S } = o(), C = s(() => m.map((e) => ({
			...e,
			label: p(S, e.route)
		})));
		return (e, o) => (t(), d("nav", {
			class: "iw-mobile-nav",
			"data-testid": "studio-bottom-nav",
			"aria-label": c(S)("app.name")
		}, [(t(!0), d(i, null, n(C.value, (e) => (t(), d("button", {
			key: e.route,
			type: "button",
			class: r(["iw-mobile-nav-item", e.route === b.route && "is-active"]),
			"data-selected": e.route === b.route,
			"aria-current": e.route === b.route ? "page" : void 0,
			onClick: (t) => x("select", e.route)
		}, [a("span", _, [f(l, {
			icon: e.icon,
			size: 19
		}, null, 8, ["icon"])]), a("span", v, u(e.label), 1)], 10, g))), 128))], 8, h));
	}
});
//#endregion
export { y as default };
