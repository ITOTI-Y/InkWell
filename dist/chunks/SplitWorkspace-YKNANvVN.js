import { C as e, F as t, H as n, R as r, _ as i, ct as a, h as o, i as s, m as c, st as l, t as u, ut as d, v as f, x as p } from "./AppIcon-Vn82Dy5J.js";
import { t as m } from "./chevron-left-CdYC6Jv-.js";
//#region src/ui/components/layout/SplitWorkspace.vue?vue&type=script&setup=true&lang.ts
var h = ["aria-label"], g = { class: "iw-split-detail flex flex-1 flex-col min-w-0 min-h-0 overflow-hidden" }, _ = {
	key: 0,
	class: "iw-drawer-bar"
}, v = {
	key: 0,
	class: "iw-label truncate flex-1 text-center"
}, y = { class: "iw-row" }, b = {
	key: 0,
	class: "iw-sticky-dock"
}, x = /* @__PURE__ */ e({
	__name: "SplitWorkspace",
	props: {
		mode: { default: "drawer" },
		railWidth: { default: "default" },
		detailOpen: {
			type: Boolean,
			default: !1
		},
		detailTitle: { default: void 0 },
		backLabel: { default: void 0 },
		flushMain: {
			type: Boolean,
			default: !1
		},
		railAriaLabel: { default: void 0 }
	},
	emits: ["update:detailOpen", "back"],
	setup(e, { emit: x }) {
		let S = e, C = x, w = n(), { t: T } = s(), E = c(() => [
			"iw-split",
			S.mode === "drawer" ? "iw-split--drawer" : "iw-split--nav-tabs",
			S.railWidth === "compact" && "iw-split--compact-rail",
			S.railWidth === "wide" && "iw-split--wide-rail",
			S.detailOpen && "is-detail-open"
		]);
		function D() {
			C("update:detailOpen", !1), C("back");
		}
		return (n, s) => (t(), f("div", { class: a(E.value) }, [l(w).rail ? (t(), f("aside", {
			key: 0,
			class: "iw-rail",
			"aria-label": e.railAriaLabel
		}, [r(n.$slots, "rail")], 8, h)) : i("", !0), o("div", g, [o("div", { class: a(["iw-main", e.flushMain && "iw-main--flush"]) }, [e.mode === "drawer" ? (t(), f("div", _, [
			o("button", {
				type: "button",
				class: "iw-btn iw-btn--ghost iw-btn--sm",
				onClick: D
			}, [p(u, {
				icon: l(m),
				size: 16
			}, null, 8, ["icon"]), o("span", null, d(e.backLabel ?? l(T)("common.actions.back")), 1)]),
			e.detailTitle ? (t(), f("span", v, d(e.detailTitle), 1)) : i("", !0),
			o("div", y, [r(n.$slots, "drawer-actions")])
		])) : i("", !0), r(n.$slots, "default")], 2), l(w).dock ? (t(), f("div", b, [r(n.$slots, "dock")])) : i("", !0)])], 2));
	}
});
//#endregion
export { x as t };
