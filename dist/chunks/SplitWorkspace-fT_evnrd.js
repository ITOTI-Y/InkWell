import { C as e, F as t, H as n, R as r, _ as i, ct as a, dt as o, h as s, i as c, lt as l, m as u, nt as d, t as f, v as p, x as m } from "./AppIcon-C7UkzpEV.js";
import { t as h } from "./chevron-left-qfeHRLcb.js";
//#region src/ui/components/layout/SplitWorkspace.vue?vue&type=script&setup=true&lang.ts
var g = ["aria-label"], _ = { class: "truncate" }, v = { class: "iw-split-detail" }, y = {
	key: 0,
	class: "iw-drawer-bar"
}, b = {
	key: 0,
	class: "iw-label truncate flex-1 text-center"
}, x = { class: "iw-row" }, S = {
	key: 0,
	class: "iw-sticky-dock"
}, C = /* @__PURE__ */ e({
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
	setup(e, { emit: C }) {
		let w = e, T = C, E = n(), D = d(!1), { t: O } = c(), k = u(() => [
			"iw-split",
			w.mode === "drawer" ? "iw-split--drawer" : "iw-split--nav-tabs",
			w.railWidth === "compact" && "iw-split--compact-rail",
			w.railWidth === "wide" && "iw-split--wide-rail",
			w.detailOpen && "is-detail-open"
		]);
		function A() {
			D.value = !0, T("update:detailOpen", !1), T("back");
		}
		return (n, c) => (t(), p("div", { class: l(k.value) }, [a(E).rail ? (t(), p("aside", {
			key: 0,
			class: "iw-rail",
			"aria-label": e.railAriaLabel
		}, [e.mode === "drawer" && D.value && e.detailTitle ? (t(), p("button", {
			key: 0,
			type: "button",
			class: "iw-btn iw-btn--soft min-[821px]:hidden shrink-0 m-2",
			onClick: c[0] ||= (e) => T("update:detailOpen", !0)
		}, [s("span", _, o(a(O)("common.actions.resume_detail", { title: e.detailTitle })), 1)])) : i("", !0), r(n.$slots, "rail")], 8, g)) : i("", !0), s("div", v, [s("div", { class: l(["iw-main", e.flushMain && "iw-main--flush"]) }, [e.mode === "drawer" ? (t(), p("div", y, [
			s("button", {
				type: "button",
				class: "iw-btn iw-btn--ghost iw-btn--sm",
				onClick: A
			}, [m(f, {
				icon: a(h),
				size: 16
			}, null, 8, ["icon"]), s("span", null, o(e.backLabel ?? a(O)("common.actions.back")), 1)]),
			e.detailTitle ? (t(), p("span", b, o(e.detailTitle), 1)) : i("", !0),
			s("div", x, [r(n.$slots, "drawer-actions")])
		])) : i("", !0), r(n.$slots, "default")], 2), a(E).dock ? (t(), p("div", S, [r(n.$slots, "dock")])) : i("", !0)])], 2));
	}
});
//#endregion
export { C as t };
