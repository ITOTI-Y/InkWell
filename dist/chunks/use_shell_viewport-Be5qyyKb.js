import { $ as e, C as t, D as n, F as r, L as i, M as a, U as o, _ as s, ct as c, d as l, f as u, g as d, h as f, m as p, st as m, t as h, tt as g, ut as _, v, x as y } from "./AppIcon-Vn82Dy5J.js";
import { x as b } from "./stores-MKWzS2ev.js";
import { r as x } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/components/ToastHost.vue?vue&type=script&setup=true&lang.ts
var S = ["aria-label"], C = ["role", "aria-label"], w = { class: "iw-toast-body" }, T = { class: "iw-toast-title" }, E = {
	key: 0,
	class: "iw-toast-desc"
}, D = ["onClick"], O = ["aria-label", "onClick"], k = 5e3, A = /* @__PURE__ */ t({
	__name: "ToastHost",
	props: {
		toasts: {},
		viewportLabel: { default: "Notifications" },
		announceLabel: { default: "Notification" },
		closeLabel: { default: "Close" },
		maxVisible: { default: 3 }
	},
	emits: ["dismiss"],
	setup(e, { emit: t }) {
		let g = e, A = t, j = n(x, void 0), M = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Set(), P = p(() => g.toasts.slice(-g.maxVisible));
		function F(e) {
			let t = M.get(e);
			t !== void 0 && (clearTimeout(t), M.delete(e));
		}
		function I(e) {
			F(e), N.delete(e), A("dismiss", e);
		}
		function L(e) {
			!e.action || N.has(e.id) || (N.add(e.id), F(e.id), e.action.run(), A("dismiss", e.id));
		}
		o(() => g.toasts, (e) => {
			let t = new Set(e.map((e) => e.id));
			for (let e of [...M.keys()]) t.has(e) || (F(e), N.delete(e));
			for (let t of e) {
				if (M.has(t.id)) continue;
				let e = t.duration ?? k;
				e > 0 && M.set(t.id, setTimeout(() => {
					I(t.id);
				}, e));
			}
		}, {
			immediate: !0,
			deep: !1
		}), a(() => {
			for (let e of [...M.keys()]) F(e);
		});
		function R(e) {
			if (e === "success") return "iw-toast--success";
			if (e === "warning") return "iw-toast--warning";
			if (e === "error") return "iw-toast--error";
		}
		return (t, n) => (r(), d(u, {
			to: m(j),
			disabled: !m(j)
		}, [f("section", {
			class: "iw-toast-stack",
			role: "region",
			"aria-label": e.viewportLabel,
			"aria-live": "polite",
			"aria-atomic": "false"
		}, [(r(!0), v(l, null, i(P.value, (t) => (r(), v("div", {
			key: t.id,
			class: c(["iw-toast", R(t.variant)]),
			role: t.variant === "error" ? "alert" : "status",
			"aria-label": e.announceLabel
		}, [
			n[0] ||= f("span", {
				class: "iw-toast-dot",
				"aria-hidden": "true"
			}, null, -1),
			f("div", w, [f("div", T, _(t.title), 1), t.description ? (r(), v("div", E, _(t.description), 1)) : s("", !0)]),
			t.action ? (r(), v("button", {
				key: 0,
				type: "button",
				class: "iw-btn iw-btn--soft iw-btn--xs",
				onClick: (e) => L(t)
			}, _(t.action.label), 9, D)) : s("", !0),
			f("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": e.closeLabel,
				onClick: (e) => I(t.id)
			}, [y(h, {
				icon: m(b),
				size: 14
			}, null, 8, ["icon"])], 8, O)
		], 10, C))), 128))], 8, S)], 8, ["to", "disabled"]));
	}
}), j = "(min-width: 821px)";
function M() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia(j).matches;
}
function N(t) {
	if (t !== void 0) return p(() => t);
	let n = g(M());
	if (typeof window < "u" && typeof window.matchMedia == "function") {
		let t = window.matchMedia(j), r = (e) => {
			n.value = e.matches;
		};
		t.addEventListener("change", r), e(() => {
			t.removeEventListener("change", r);
		});
	}
	return p(() => n.value ? "desktop" : "mobile");
}
//#endregion
export { A as n, N as t };
