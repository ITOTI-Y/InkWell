import { C as e, D as t, F as n, L as r, M as i, W as a, _ as o, ct as s, d as c, dt as l, et as u, f as d, g as f, h as p, lt as m, m as h, nt as g, t as _, v, x as y } from "./AppIcon-C7UkzpEV.js";
import { D as b } from "./stores-Dyfnc8BE.js";
import { r as x } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/components/ToastHost.vue?vue&type=script&setup=true&lang.ts
var S = ["aria-label"], C = ["role", "aria-label"], w = { class: "iw-toast-body" }, T = { class: "iw-toast-title" }, E = {
	key: 0,
	class: "iw-toast-desc"
}, D = ["onClick"], O = ["aria-label", "onClick"], k = 5e3, A = /* @__PURE__ */ e({
	__name: "ToastHost",
	props: {
		toasts: {},
		viewportLabel: {},
		announceLabel: {},
		closeLabel: {}
	},
	emits: ["dismiss"],
	setup(e, { emit: u }) {
		let h = e, g = u, A = t(x, void 0), j = /* @__PURE__ */ new Map(), M = /* @__PURE__ */ new Set();
		function N(e) {
			let t = j.get(e);
			t !== void 0 && (clearTimeout(t), j.delete(e));
		}
		function P(e) {
			N(e), M.delete(e), g("dismiss", e);
		}
		function F(e) {
			!e.action || M.has(e.id) || (M.add(e.id), N(e.id), e.action.run(), g("dismiss", e.id));
		}
		a(() => h.toasts, (e) => {
			let t = new Set(e.map((e) => e.id));
			for (let e of [...j.keys()]) t.has(e) || (N(e), M.delete(e));
			for (let t of e) {
				if (j.has(t.id)) continue;
				let e = t.duration ?? k;
				e > 0 && j.set(t.id, setTimeout(() => {
					P(t.id);
				}, e));
			}
		}, {
			immediate: !0,
			deep: !1
		}), i(() => {
			for (let e of [...j.keys()]) N(e);
		});
		function I(e) {
			if (e === "success") return "iw-toast--success";
			if (e === "warning") return "iw-toast--warning";
			if (e === "error") return "iw-toast--error";
		}
		return (t, i) => (n(), f(d, {
			to: s(A),
			disabled: !s(A)
		}, [p("section", {
			class: "iw-toast-stack",
			role: "region",
			"aria-label": e.viewportLabel,
			"aria-live": "polite",
			"aria-atomic": "false"
		}, [(n(!0), v(c, null, r(e.toasts, (t) => (n(), v("div", {
			key: t.id,
			class: m(["iw-toast", I(t.variant)]),
			role: t.variant === "error" ? "alert" : "status",
			"aria-label": e.announceLabel
		}, [
			i[0] ||= p("span", {
				class: "iw-toast-dot",
				"aria-hidden": "true"
			}, null, -1),
			p("div", w, [p("div", T, l(t.title), 1), t.description ? (n(), v("div", E, l(t.description), 1)) : o("", !0)]),
			t.action ? (n(), v("button", {
				key: 0,
				type: "button",
				class: "iw-btn iw-btn--soft iw-btn--xs",
				onClick: (e) => F(t)
			}, l(t.action.label), 9, D)) : o("", !0),
			p("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": e.closeLabel,
				onClick: (e) => P(t.id)
			}, [y(_, {
				icon: s(b),
				size: 14
			}, null, 8, ["icon"])], 8, O)
		], 10, C))), 128))], 8, S)], 8, ["to", "disabled"]));
	}
}), j = "(min-width: 821px)";
function M() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia(j).matches;
}
function N(e) {
	if (e !== void 0) return h(() => e);
	let t = g(M());
	if (typeof window < "u" && typeof window.matchMedia == "function") {
		let e = window.matchMedia(j), n = (e) => {
			t.value = e.matches;
		};
		e.addEventListener("change", n), u(() => {
			e.removeEventListener("change", n);
		});
	}
	return h(() => t.value ? "desktop" : "mobile");
}
//#endregion
export { A as n, N as t };
