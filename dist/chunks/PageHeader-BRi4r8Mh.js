import { B as e, C as t, F as n, H as r, R as i, _ as a, b as o, ct as s, dt as c, h as l, lt as u, m as d, n as f, v as p } from "./AppIcon-C7UkzpEV.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/search.js
var m = f("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]), h = { class: "iw-field" }, g = ["for"], _ = {
	key: 0,
	class: "iw-required",
	"aria-hidden": "true"
}, v = ["id"], y = ["id"], b = /* @__PURE__ */ t({
	__name: "FieldGroup",
	props: {
		label: {},
		hint: { default: void 0 },
		error: { default: null },
		required: {
			type: Boolean,
			default: !1
		}
	},
	setup(t) {
		let r = t, u = e(), f = e(), m = e(), b = d(() => {
			if (r.error) return m;
			if (r.hint) return f;
		});
		return (e, r) => (n(), p("div", h, [
			l("label", {
				for: s(u),
				class: "iw-label"
			}, [o(c(t.label) + " ", 1), t.required ? (n(), p("span", _, "*")) : a("", !0)], 8, g),
			i(e.$slots, "default", {
				fieldId: s(u),
				describedBy: b.value,
				invalid: !!t.error
			}),
			t.error ? (n(), p("p", {
				key: 0,
				id: s(m),
				class: "iw-field-error",
				role: "alert"
			}, c(t.error), 9, v)) : t.hint ? (n(), p("p", {
				key: 1,
				id: s(f),
				class: "iw-hint"
			}, c(t.hint), 9, y)) : a("", !0)
		]));
	}
}), x = { class: "iw-page-head" }, S = { class: "iw-page-head-main" }, C = { class: "iw-page-title-row" }, w = { class: "iw-page-title" }, T = {
	key: 0,
	class: "iw-page-desc"
}, E = {
	key: 0,
	class: "iw-page-actions"
}, D = /* @__PURE__ */ t({
	__name: "PageHeader",
	props: {
		title: {},
		subtitle: { default: void 0 },
		badge: { default: void 0 },
		badgeVariant: { default: "default" }
	},
	setup(e) {
		let t = e, o = r(), f = d(() => {
			if (t.badgeVariant === "accent") return "iw-badge--accent";
			if (t.badgeVariant === "success") return "iw-badge--success";
			if (t.badgeVariant === "warning") return "iw-badge--warning";
			if (t.badgeVariant === "error") return "iw-badge--error";
		});
		return (t, r) => (n(), p("header", x, [l("div", S, [l("div", C, [
			l("h1", w, c(e.title), 1),
			e.badge ? (n(), p("span", {
				key: 0,
				class: u(["iw-badge iw-badge--pill", f.value])
			}, c(e.badge), 3)) : a("", !0),
			i(t.$slots, "badges")
		]), e.subtitle ? (n(), p("p", T, c(e.subtitle), 1)) : a("", !0)]), s(o).actions ? (n(), p("div", E, [i(t.$slots, "actions")])) : a("", !0)]));
	}
});
//#endregion
export { b as n, m as r, D as t };
