import { C as e, F as t, H as n, L as r, R as i, _ as a, c as o, ct as s, d as c, dt as l, g as u, h as d, i as f, l as p, lt as m, m as h, n as g, t as _, v, x as y } from "./AppIcon-C7UkzpEV.js";
import { r as b, t as x } from "./AppInput-2_uuhLvA.js";
import { t as S } from "./AppCheckbox-B0IU9Pi1.js";
import { r as C } from "./PageHeader-BRi4r8Mh.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/arrow-down.js
var w = g("arrow-down", [["path", {
	d: "M12 5v14",
	key: "s699le"
}], ["path", {
	d: "m19 12-7 7-7-7",
	key: "1idqje"
}]]), T = g("arrow-up", [["path", {
	d: "m5 12 7-7 7 7",
	key: "hav0vg"
}], ["path", {
	d: "M12 19V5",
	key: "x0mq9r"
}]]), E = g("book-open", [["path", {
	d: "M12 7v14",
	key: "1akyts"
}], ["path", {
	d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
	key: "ruj8y"
}]]), D = { class: "iw-rail-head" }, O = { class: "iw-rail-title-row" }, k = { class: "iw-rail-label" }, A = { class: "iw-row" }, j = { class: "iw-badge iw-badge--pill iw-num" }, M = {
	key: 1,
	class: "flex flex-col gap-2"
}, N = {
	key: 2,
	class: "iw-toolbar rounded-[10px] bg-[var(--iw-accent-soft)] px-2.5 py-2"
}, P = ["aria-label"], F = {
	key: 0,
	class: "iw-empty py-6 px-3 text-[12.5px]"
}, I = {
	key: 0,
	class: "iw-rail-group-title"
}, L = [
	"aria-selected",
	"onClick",
	"onKeydown"
], R = {
	key: 0,
	class: "iw-rail-thumb"
}, z = ["src", "alt"], B = { class: "iw-rail-item-main" }, V = { class: "iw-rail-item-title" }, H = {
	key: 0,
	class: "iw-rail-item-sub"
}, U = ["title"], W = { class: "truncate" }, G = [
	"aria-label",
	"disabled",
	"onClick"
], K = [
	"aria-label",
	"disabled",
	"onClick"
], q = {
	key: 0,
	class: "iw-rail-foot"
}, J = /* @__PURE__ */ e({
	__name: "CrudRail",
	props: {
		title: {},
		items: {},
		selectedId: { default: null },
		checkedIds: { default: () => [] },
		selectable: {
			type: Boolean,
			default: !1
		},
		searchable: {
			type: Boolean,
			default: !0
		},
		searchQuery: { default: "" },
		searchPlaceholder: { default: void 0 },
		newLabel: { default: void 0 },
		reorderable: {
			type: Boolean,
			default: !1
		},
		emptyText: { default: void 0 }
	},
	emits: [
		"update:searchQuery",
		"select",
		"create",
		"toggle-check",
		"move"
	],
	setup(e, { emit: g }) {
		let E = e, J = g, Y = n(), { t: X } = f(), Z = h(() => new Set(E.checkedIds)), Q = h(() => E.checkedIds.length > 0), $ = h(() => {
			if (!E.items.some((e) => e.group !== void 0 && e.group !== "")) return [{
				group: null,
				items: E.items
			}];
			let e = /* @__PURE__ */ new Map();
			for (let t of E.items) {
				let n = t.group ?? "";
				e.set(n, [...e.get(n) ?? [], t]);
			}
			return [...e.entries()].map(([e, t]) => ({
				group: e === "" ? null : e,
				items: t
			}));
		});
		function ee(e, t) {
			!E.reorderable || !e.altKey || (e.key === "ArrowUp" && t.canMoveUp !== !1 ? (e.preventDefault(), J("move", t.id, "up")) : e.key === "ArrowDown" && t.canMoveDown !== !1 && (e.preventDefault(), J("move", t.id, "down")));
		}
		return (n, f) => (t(), v(c, null, [
			d("div", D, [
				d("div", O, [d("span", k, l(e.title), 1), d("div", A, [d("span", j, l(e.items.length), 1), e.newLabel ? (t(), v("button", {
					key: 0,
					type: "button",
					class: "iw-btn iw-btn--soft iw-btn--xs",
					onClick: f[0] ||= (e) => J("create")
				}, [y(_, {
					icon: s(b),
					size: 14
				}, null, 8, ["icon"]), d("span", null, l(e.newLabel), 1)])) : a("", !0)])]),
				e.searchable ? (t(), u(x, {
					key: 0,
					"model-value": e.searchQuery,
					type: "search",
					size: "sm",
					"leading-icon": s(C),
					placeholder: e.searchPlaceholder ?? s(X)("common.actions.search"),
					"aria-label": e.searchPlaceholder ?? s(X)("common.actions.search"),
					"onUpdate:modelValue": f[1] ||= (e) => J("update:searchQuery", e)
				}, null, 8, [
					"model-value",
					"leading-icon",
					"placeholder",
					"aria-label"
				])) : a("", !0),
				s(Y).filters ? (t(), v("div", M, [i(n.$slots, "filters")])) : a("", !0),
				Q.value && s(Y)["batch-actions"] ? (t(), v("div", N, [i(n.$slots, "batch-actions", { count: e.checkedIds.length })])) : a("", !0)
			]),
			d("div", {
				class: "iw-rail-body",
				role: "listbox",
				"aria-label": e.title
			}, [e.items.length === 0 ? (t(), v("div", F, [d("span", null, l(e.searchQuery.trim() === "" ? e.emptyText ?? s(X)("status.empty") : s(X)("common.labels.no_match")), 1)])) : a("", !0), (t(!0), v(c, null, r($.value, (u) => (t(), v(c, { key: u.group ?? "__ungrouped__" }, [u.group ? (t(), v("div", I, l(u.group), 1)) : a("", !0), (t(!0), v(c, null, r(u.items, (r, c) => (t(), v("div", {
				key: r.id,
				class: m(["iw-rail-item", e.selectedId === r.id && "is-active"]),
				role: "option",
				"aria-selected": e.selectedId === r.id,
				tabindex: "0",
				onClick: (e) => J("select", r.id),
				onKeydown: [o(p((e) => J("select", r.id), ["self"]), ["enter"]), (e) => ee(e, r)]
			}, [
				e.selectable ? (t(), v("div", {
					key: 0,
					class: "shrink-0",
					onClick: f[2] ||= p(() => {}, ["stop"])
				}, [y(S, {
					"model-value": Z.value.has(r.id),
					label: r.title,
					"label-hidden": "",
					"onUpdate:modelValue": (e) => J("toggle-check", r.id, e)
				}, null, 8, [
					"model-value",
					"label",
					"onUpdate:modelValue"
				])])) : a("", !0),
				i(n.$slots, "item-leading", { item: r }, () => [r.thumbnail ? (t(), v("div", R, [d("img", {
					src: r.thumbnail,
					alt: r.title
				}, null, 8, z)])) : a("", !0)]),
				d("div", B, [d("span", V, l(r.title), 1), r.subtitle ? (t(), v("span", H, l(r.subtitle), 1)) : a("", !0)]),
				i(n.$slots, "item-trailing", { item: r }, () => [r.badge ? (t(), v("span", {
					key: 0,
					class: "iw-badge iw-badge--pill max-w-[30%]",
					title: r.badge
				}, [d("span", W, l(r.badge), 1)], 8, U)) : a("", !0)]),
				e.reorderable ? (t(), v("div", {
					key: 1,
					class: "flex items-center gap-0.5 shrink-0",
					onClick: f[3] ||= p(() => {}, ["stop"])
				}, [d("button", {
					type: "button",
					class: "iw-icon-btn iw-icon-btn--sm",
					"aria-label": s(X)("common.actions.move_up"),
					disabled: r.canMoveUp === !1 || c === 0,
					onClick: (e) => J("move", r.id, "up")
				}, [y(_, {
					icon: s(T),
					size: 13
				}, null, 8, ["icon"])], 8, G), d("button", {
					type: "button",
					class: "iw-icon-btn iw-icon-btn--sm",
					"aria-label": s(X)("common.actions.move_down"),
					disabled: r.canMoveDown === !1 || c === u.items.length - 1,
					onClick: (e) => J("move", r.id, "down")
				}, [y(_, {
					icon: s(w),
					size: 13
				}, null, 8, ["icon"])], 8, K)])) : a("", !0)
			], 42, L))), 128))], 64))), 128))], 8, P),
			s(Y).footer ? (t(), v("div", q, [i(n.$slots, "footer")])) : a("", !0)
		], 64));
	}
});
//#endregion
export { w as i, E as n, T as r, J as t };
