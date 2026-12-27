import { C as e, F as t, L as n, ct as r, d as i, dt as a, h as o, i as s, lt as c, m as l, t as u, v as d, x as f } from "./AppIcon-C7UkzpEV.js";
import { n as p, t as m } from "./route_nav-w5OiJmKu.js";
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
		let b = e, x = y, { t: S } = s(), C = l(() => m.map((e) => ({
			...e,
			label: p(S, e.route)
		})));
		return (e, s) => (t(), d("nav", {
			class: "iw-mobile-nav",
			"data-testid": "studio-bottom-nav",
			"aria-label": r(S)("app.name")
		}, [(t(!0), d(i, null, n(C.value, (e) => (t(), d("button", {
			key: e.route,
			type: "button",
			class: c(["iw-mobile-nav-item", e.route === b.route && "is-active"]),
			"data-selected": e.route === b.route,
			"aria-current": e.route === b.route ? "page" : void 0,
			onClick: (t) => x("select", e.route)
		}, [o("span", _, [f(u, {
			icon: e.icon,
			size: 19
		}, null, 8, ["icon"])]), o("span", v, a(e.label), 1)], 10, g))), 128))], 8, h));
	}
});
//#endregion
export { y as default };
