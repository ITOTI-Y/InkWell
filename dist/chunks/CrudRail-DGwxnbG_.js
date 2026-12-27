import { C as e, F as t, H as n, L as r, R as i, _ as a, c as o, ct as s, d as c, g as l, h as u, i as d, l as f, m as p, n as m, st as h, t as g, ut as _, v, x as y } from "./AppIcon-Vn82Dy5J.js";
import { r as b, t as x } from "./AppInput-GMT-ORRY.js";
import { t as S } from "./AppCheckbox-oGuedGMS.js";
import { r as C } from "./PageHeader-Biszs1vO.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/arrow-down.js
var w = m("arrow-down", [["path", {
	d: "M12 5v14",
	key: "s699le"
}], ["path", {
	d: "m19 12-7 7-7-7",
	key: "1idqje"
}]]), T = m("arrow-up", [["path", {
	d: "m5 12 7-7 7 7",
	key: "hav0vg"
}], ["path", {
	d: "M12 19V5",
	key: "x0mq9r"
}]]), E = m("book-open", [["path", {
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
		emptyText: { default: void 0 },
		moveUpLabel: { default: "Move up" },
		moveDownLabel: { default: "Move down" }
	},
	emits: [
		"update:searchQuery",
		"select",
		"create",
		"toggle-check",
		"move"
	],
	setup(e, { emit: m }) {
		let E = e, J = m, Y = n(), { t: X } = d(), Z = p(() => new Set(E.checkedIds)), Q = p(() => E.checkedIds.length > 0), $ = p(() => {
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
		return (n, d) => (t(), v(c, null, [
			u("div", D, [
				u("div", O, [u("span", k, _(e.title), 1), u("div", A, [u("span", j, _(e.items.length), 1), e.newLabel ? (t(), v("button", {
					key: 0,
					type: "button",
					class: "iw-btn iw-btn--soft iw-btn--xs",
					onClick: d[0] ||= (e) => J("create")
				}, [y(g, {
					icon: h(b),
					size: 14
				}, null, 8, ["icon"]), u("span", null, _(e.newLabel), 1)])) : a("", !0)])]),
				e.searchable ? (t(), l(x, {
					key: 0,
					"model-value": e.searchQuery,
					type: "search",
					size: "sm",
					"leading-icon": h(C),
					placeholder: e.searchPlaceholder ?? h(X)("common.actions.search"),
					"aria-label": e.searchPlaceholder ?? h(X)("common.actions.search"),
					"onUpdate:modelValue": d[1] ||= (e) => J("update:searchQuery", e)
				}, null, 8, [
					"model-value",
					"leading-icon",
					"placeholder",
					"aria-label"
				])) : a("", !0),
				h(Y).filters ? (t(), v("div", M, [i(n.$slots, "filters")])) : a("", !0),
				Q.value && h(Y)["batch-actions"] ? (t(), v("div", N, [i(n.$slots, "batch-actions", { count: e.checkedIds.length })])) : a("", !0)
			]),
			u("div", {
				class: "iw-rail-body",
				role: "listbox",
				"aria-label": e.title
			}, [e.items.length === 0 ? (t(), v("div", F, [u("span", null, _(e.emptyText ?? h(X)("status.empty")), 1)])) : a("", !0), (t(!0), v(c, null, r($.value, (l) => (t(), v(c, { key: l.group ?? "__ungrouped__" }, [l.group ? (t(), v("div", I, _(l.group), 1)) : a("", !0), (t(!0), v(c, null, r(l.items, (r, c) => (t(), v("div", {
				key: r.id,
				class: s(["iw-rail-item", e.selectedId === r.id && "is-active"]),
				role: "option",
				"aria-selected": e.selectedId === r.id,
				tabindex: "0",
				onClick: (e) => J("select", r.id),
				onKeydown: [o(f((e) => J("select", r.id), ["self"]), ["enter"]), (e) => ee(e, r)]
			}, [
				e.selectable ? (t(), v("div", {
					key: 0,
					class: "shrink-0",
					onClick: d[2] ||= f(() => {}, ["stop"])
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
				i(n.$slots, "item-leading", { item: r }, () => [r.thumbnail ? (t(), v("div", R, [u("img", {
					src: r.thumbnail,
					alt: r.title
				}, null, 8, z)])) : a("", !0)]),
				u("div", B, [u("span", V, _(r.title), 1), r.subtitle ? (t(), v("span", H, _(r.subtitle), 1)) : a("", !0)]),
				i(n.$slots, "item-trailing", { item: r }, () => [r.badge ? (t(), v("span", {
					key: 0,
					class: "iw-badge iw-badge--pill max-w-[30%]",
					title: r.badge
				}, [u("span", W, _(r.badge), 1)], 8, U)) : a("", !0)]),
				e.reorderable ? (t(), v("div", {
					key: 1,
					class: "flex items-center gap-0.5 shrink-0",
					onClick: d[3] ||= f(() => {}, ["stop"])
				}, [u("button", {
					type: "button",
					class: "iw-icon-btn iw-icon-btn--sm",
					"aria-label": e.moveUpLabel,
					disabled: r.canMoveUp === !1 || c === 0,
					onClick: (e) => J("move", r.id, "up")
				}, [y(g, {
					icon: h(T),
					size: 13
				}, null, 8, ["icon"])], 8, G), u("button", {
					type: "button",
					class: "iw-icon-btn iw-icon-btn--sm",
					"aria-label": e.moveDownLabel,
					disabled: r.canMoveDown === !1 || c === l.items.length - 1,
					onClick: (e) => J("move", r.id, "down")
				}, [y(g, {
					icon: h(w),
					size: 13
				}, null, 8, ["icon"])], 8, K)])) : a("", !0)
			], 42, L))), 128))], 64))), 128))], 8, P),
			h(Y).footer ? (t(), v("div", q, [i(n.$slots, "footer")])) : a("", !0)
		], 64));
	}
});
//#endregion
export { w as i, E as n, T as r, J as t };
