import { A as e, C as t, D as n, F as r, G as i, I as a, L as o, R as s, S as c, U as l, _ as u, ct as d, d as f, f as p, g as m, h, i as g, m as _, n as v, st as y, t as b, tt as x, ut as S, v as C, x as w } from "./AppIcon-Vn82Dy5J.js";
import { C as T, p as E, x as D, y as O } from "./stores-MKWzS2ev.js";
import { z as k } from "./get-styles-CUARyw1E.js";
import { t as A } from "./_prop_utils-BCRpl_dh.js";
import { i as j, n as M, r as N, t as P } from "./popover-trigger2.vue-CBSVhjKM.js";
import { n as F, t as I } from "./route_nav-C8TQgyM7.js";
import { t as L } from "./maximize-2-16sHeUYX.js";
import { n as R, t as z } from "./AppTooltip-D8hNZnVR.js";
import { c as ee, n as B, o as te, r as V } from "./portal_keys-BL5sF4dO.js";
import { n as H, t as U } from "./use_shell_viewport-Be5qyyKb.js";
import { t as W } from "./slot_error_label-BtAyGzCo.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/feather.js
var G = v("feather", [
	["path", {
		d: "M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z",
		key: "18jl4k"
	}],
	["path", {
		d: "M16 8 2 22",
		key: "vp34q"
	}],
	["path", {
		d: "M17.5 15H9",
		key: "1oz8nu"
	}]
]), K = v("minimize-2", [
	["path", {
		d: "m14 10 7-7",
		key: "oa77jy"
	}],
	["path", {
		d: "M20 10h-6V4",
		key: "mjg0md"
	}],
	["path", {
		d: "m3 21 7-7",
		key: "tjx5ai"
	}],
	["path", {
		d: "M4 14h6v6",
		key: "rmj7iw"
	}]
]), q = v("moon", [["path", {
	d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
	key: "kfwtm"
}]]), J = v("panel-right-close", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M15 3v18",
		key: "14nvp0"
	}],
	["path", {
		d: "m8 9 3 3-3 3",
		key: "12hl5m"
	}]
]), Y = v("panel-right-open", [
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}],
	["path", {
		d: "M15 3v18",
		key: "14nvp0"
	}],
	["path", {
		d: "m10 15-3-3 3-3",
		key: "1pgupc"
	}]
]), X = v("sun", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "4",
		key: "4exip2"
	}],
	["path", {
		d: "M12 2v2",
		key: "tus03m"
	}],
	["path", {
		d: "M12 20v2",
		key: "1lh1kg"
	}],
	["path", {
		d: "m4.93 4.93 1.41 1.41",
		key: "149t6j"
	}],
	["path", {
		d: "m17.66 17.66 1.41 1.41",
		key: "ptbguv"
	}],
	["path", {
		d: "M2 12h2",
		key: "1t8f8n"
	}],
	["path", {
		d: "M20 12h2",
		key: "1q8mjw"
	}],
	["path", {
		d: "m6.34 17.66-1.41 1.41",
		key: "1m8zz5"
	}],
	["path", {
		d: "m19.07 4.93-1.41 1.41",
		key: "1shlcs"
	}]
]), Z = /* @__PURE__ */ t({
	__name: "StudioWorkspace",
	props: {
		state: {},
		controller: {}
	},
	setup(e) {
		let t = c(() => import("./GalleryView-DTMuHCqM.js")), n = c(() => import("./SettingsView-BiwsEh1O.js")), i = c(() => import("./AssetsView-wO3DAMQQ.js")), a = c(() => import("./CreateView-Qaw1_-di.js")), o = c(() => import("./OpeningView-DhbpgtRl.js"));
		return (s, c) => e.state.route === "gallery" ? (r(), m(y(t), {
			key: 0,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : e.state.route === "library" ? (r(), m(y(i), {
			key: 1,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : e.state.route === "create" ? (r(), m(y(a), {
			key: 2,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : e.state.route === "opening" ? (r(), m(y(o), {
			key: 3,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : (r(), m(y(n), {
			key: 4,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"]));
	}
}), Q = /* @__PURE__ */ t({
	__name: "AppPopover",
	props: {
		open: {
			type: Boolean,
			default: void 0
		},
		side: { default: "bottom" },
		align: { default: "end" },
		offset: { default: 6 },
		modal: {
			type: Boolean,
			default: !1
		},
		autoFocus: {
			type: Boolean,
			default: !0
		},
		closeOnInteractOutside: {
			type: Boolean,
			default: !0
		},
		contentClass: { default: void 0 },
		contentTestId: { default: void 0 }
	},
	emits: ["update:open"],
	setup(t, { emit: a }) {
		let o = t, c = a, l = n(V, void 0), u = _(() => o.align === "center" ? o.side : `${o.side}-${o.align}`), f = _(() => A({ open: o.open }));
		function h(e) {
			c("update:open", e);
		}
		return (n, a) => (r(), m(y(M), e(f.value, {
			modal: t.modal,
			"auto-focus": t.autoFocus,
			"close-on-interact-outside": t.closeOnInteractOutside,
			positioning: {
				placement: u.value,
				gutter: t.offset
			},
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": h
		}), {
			default: i(() => [w(y(P), { "as-child": "" }, {
				default: i(() => [s(n.$slots, "trigger")]),
				_: 3
			}), (r(), m(p, {
				to: y(l),
				disabled: !y(l)
			}, [w(y(N), { class: "iw-popover-positioner" }, {
				default: i(() => [w(y(j), {
					class: d(["iw-popover-content", t.contentClass]),
					"data-testid": t.contentTestId
				}, {
					default: i(() => [s(n.$slots, "default")]),
					_: 3
				}, 8, ["class", "data-testid"])]),
				_: 3
			})], 8, ["to", "disabled"]))]),
			_: 3
		}, 16, [
			"modal",
			"auto-focus",
			"close-on-interact-outside",
			"positioning"
		]));
	}
}), ne = {
	class: "iw-stack iw-stack--xs min-w-[260px] max-w-[340px]",
	"data-testid": "task-list"
}, re = { class: "iw-row iw-row--between" }, ie = { class: "iw-num text-xs font-semibold text-iw-text-muted" }, ae = ["aria-label", "title"], oe = { class: "iw-stack iw-stack--xs max-h-[260px] overflow-y-auto" }, se = ["data-status"], ce = { class: "min-w-0 flex-1 truncate" }, le = {
	key: 0,
	class: "iw-num shrink-0 text-iw-text-muted"
}, ue = /* @__PURE__ */ t({
	__name: "TaskStrip",
	props: { tasks: {} },
	emits: ["clear-failed"],
	setup(e, { emit: t }) {
		let n = e, i = t, { t: a, n: s } = g(), c = {
			"status.loading": () => a("status.loading"),
			"status.empty": () => a("status.empty"),
			"status.partial": () => a("status.partial"),
			"status.error": () => a("status.error"),
			"status.disabled": () => a("status.disabled"),
			"status.success": () => a("status.success"),
			"status.pending": () => a("status.pending"),
			"status.running": () => a("status.running"),
			"status.cancelled": () => a("status.cancelled"),
			"status.completed": () => a("status.completed"),
			"status.failed": () => a("status.failed"),
			"status.retrying": () => a("status.retrying"),
			"status.online": () => a("status.online"),
			"status.offline": () => a("status.offline"),
			"status.connected": () => a("status.connected"),
			"status.blocked": () => a("status.blocked"),
			"status.unknown": () => a("status.unknown")
		};
		function l(e) {
			return c[e]?.() ?? e;
		}
		function p(e) {
			let t = l(e.label_code);
			return e.error === null ? t : t + a("nav.task_strip_error", { reason: W(a, e.error) });
		}
		function m(e) {
			return e === "error" ? "bg-iw-error" : e === "success" ? "bg-iw-success" : "bg-iw-accent";
		}
		let v = _(() => n.tasks.some((e) => e.status === "error"));
		return (e, t) => (r(), C("div", ne, [h("div", re, [h("span", ie, S(y(a)("nav.task_strip_count", n.tasks.length)), 1), v.value ? (r(), C("button", {
			key: 0,
			type: "button",
			class: "iw-icon-btn iw-icon-btn--sm iw-icon-btn--danger",
			"aria-label": y(a)("nav.task_strip_clear_failed"),
			title: y(a)("nav.task_strip_clear_failed"),
			"data-testid": "task-strip-clear-failed",
			onClick: t[0] ||= (e) => i("clear-failed")
		}, [w(b, {
			icon: y(R),
			size: 15
		}, null, 8, ["icon"])], 8, ae)) : u("", !0)]), h("div", oe, [(r(!0), C(f, null, o(n.tasks, (e) => (r(), C("div", {
			key: e.id,
			class: "flex items-center gap-2 rounded-[10px] bg-iw-sunken px-3 py-2 text-xs text-iw-text"
		}, [
			h("span", {
				class: d(["inline-block h-2 w-2 shrink-0 rounded-full", m(e.status)]),
				"data-status": e.status
			}, null, 10, se),
			h("span", ce, S(p(e)), 1),
			e.progress === null ? u("", !0) : (r(), C("span", le, S(y(s)(e.progress, "percent")), 1))
		]))), 128))])]));
	}
}), de = {
	class: "iw-topbar",
	"data-window-drag-handle": ""
}, fe = { class: "iw-brand" }, pe = {
	class: "iw-brand-mark",
	"aria-hidden": "true"
}, me = { class: "truncate" }, he = ["aria-label"], ge = ["aria-current", "onClick"], _e = { class: "iw-topbar-actions" }, ve = ["aria-label"], ye = { class: "iw-num truncate max-w-[120px]" }, be = ["aria-label"], xe = { key: 0 }, Se = ["aria-label"], Ce = ["aria-label", "aria-pressed"], we = ["aria-label", "aria-pressed"], $ = ["aria-label"], Te = /* @__PURE__ */ t({
	__name: "TopCommandBar",
	props: {
		route: {},
		tasks: {},
		showTabs: { type: Boolean },
		inspectorCollapsed: { type: Boolean },
		inspectorAvailable: { type: Boolean },
		mood: { default: "atelier" },
		colorMode: { default: "dark" },
		maximized: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"select-route",
		"set-inspector-collapsed",
		"clear-failed-tasks",
		"cycle-mood",
		"toggle-theme",
		"toggle-maximize",
		"close"
	],
	setup(e, { emit: t }) {
		let n = e, a = t, { t: s } = g(), c = _(() => I.map((e) => ({
			...e,
			label: F(s, e.route)
		}))), l = _(() => n.tasks.some((e) => e.status === "pending")), p = _(() => n.inspectorCollapsed ? Y : J), v = _(() => n.inspectorCollapsed ? s("nav.inspector_expand") : s("nav.inspector_collapse")), x = _(() => {
			switch (n.mood) {
				case "atelier": return s("nav.mood_atelier");
				case "mist": return s("nav.mood_mist");
				case "sage": return s("nav.mood_sage");
			}
		}), T = _(() => n.colorMode === "dark" ? X : q), E = _(() => n.maximized ? K : L), O = _(() => n.maximized ? s("nav.window_restore") : s("nav.window_maximize"));
		function A() {
			a("set-inspector-collapsed", !n.inspectorCollapsed);
		}
		return (t, g) => (r(), C("header", de, [
			h("span", fe, [h("span", pe, [w(b, {
				icon: y(G),
				size: 15
			}, null, 8, ["icon"])]), h("span", me, S(y(s)("app.name")), 1)]),
			e.showTabs ? (r(), C("nav", {
				key: 0,
				class: "iw-nav",
				"aria-label": y(s)("app.name"),
				"data-testid": "studio-tabs"
			}, [(r(!0), C(f, null, o(c.value, (e) => (r(), C("button", {
				key: e.route,
				type: "button",
				class: d(["iw-nav-tab", e.route === n.route && "is-active"]),
				"aria-current": e.route === n.route ? "page" : void 0,
				onClick: (t) => a("select-route", e.route)
			}, [w(b, {
				icon: e.icon,
				size: 16
			}, null, 8, ["icon"]), h("span", null, S(e.label), 1)], 10, ge))), 128))], 8, he)) : u("", !0),
			h("div", _e, [
				n.tasks.length > 0 ? (r(), m(Q, {
					key: 0,
					side: "bottom",
					align: "end",
					offset: 8
				}, {
					trigger: i(() => [h("button", {
						type: "button",
						class: "iw-btn iw-btn--soft iw-btn--sm",
						"data-testid": "task-pill",
						"aria-label": y(s)("nav.task_strip_count", n.tasks.length)
					}, [w(b, {
						icon: y(k),
						size: 15,
						class: d(l.value ? "animate-spin" : void 0)
					}, null, 8, ["icon", "class"]), h("span", ye, S(y(s)("nav.task_strip_count", n.tasks.length)), 1)], 8, ve)]),
					default: i(() => [w(ue, {
						tasks: n.tasks,
						onClearFailed: g[0] ||= (e) => a("clear-failed-tasks")
					}, null, 8, ["tasks"])]),
					_: 1
				})) : u("", !0),
				w(z, {
					content: y(s)("nav.cycle_mood"),
					side: "bottom"
				}, {
					default: i(() => [h("button", {
						type: "button",
						class: "iw-mood-btn",
						"data-testid": "mood-cycle",
						"aria-label": y(s)("nav.cycle_mood"),
						onClick: g[1] ||= (e) => a("cycle-mood")
					}, [g[5] ||= h("span", {
						class: "iw-mood-dot",
						"aria-hidden": "true"
					}, null, -1), e.showTabs ? (r(), C("span", xe, S(x.value), 1)) : u("", !0)], 8, be)]),
					_: 1
				}, 8, ["content"]),
				w(z, {
					content: y(s)("nav.toggle_theme"),
					side: "bottom"
				}, {
					default: i(() => [h("button", {
						type: "button",
						class: "iw-icon-btn",
						"data-testid": "theme-toggle",
						"aria-label": y(s)("nav.toggle_theme"),
						onClick: g[2] ||= (e) => a("toggle-theme")
					}, [w(b, {
						icon: T.value,
						size: 16
					}, null, 8, ["icon"])], 8, Se)]),
					_: 1
				}, 8, ["content"]),
				e.inspectorAvailable ? (r(), m(z, {
					key: 1,
					content: v.value,
					side: "bottom"
				}, {
					default: i(() => [h("button", {
						type: "button",
						class: "iw-icon-btn",
						"data-testid": "inspector-toggle",
						"aria-label": v.value,
						"aria-pressed": !e.inspectorCollapsed,
						onClick: A
					}, [w(b, {
						icon: p.value,
						size: 16
					}, null, 8, ["icon"])], 8, Ce)]),
					_: 1
				}, 8, ["content"])) : u("", !0),
				e.showTabs ? (r(), m(z, {
					key: 2,
					content: O.value,
					side: "bottom"
				}, {
					default: i(() => [h("button", {
						type: "button",
						class: "iw-icon-btn",
						"data-testid": "window-maximize",
						"aria-label": O.value,
						"aria-pressed": n.maximized,
						onClick: g[3] ||= (e) => a("toggle-maximize")
					}, [w(b, {
						icon: E.value,
						size: 15
					}, null, 8, ["icon"])], 8, we)]),
					_: 1
				}, 8, ["content"])) : u("", !0),
				w(z, {
					content: y(s)("common.actions.close"),
					side: "bottom"
				}, {
					default: i(() => [h("button", {
						type: "button",
						class: "iw-icon-btn iw-icon-btn--danger",
						"data-testid": "studio-close",
						"aria-label": y(s)("common.actions.close"),
						onClick: g[4] ||= (e) => a("close")
					}, [w(b, {
						icon: y(D),
						size: 16
					}, null, 8, ["icon"])], 8, $)]),
					_: 1
				}, 8, ["content"])
			])
		]));
	}
}), Ee = ["data-viewport", "data-inspector-collapsed"], De = { class: "flex min-h-0 flex-1 overflow-hidden" }, Oe = {
	class: "iw-workspace",
	"data-testid": "workspace"
}, ke = {
	key: 0,
	class: "iw-card iw-card--tinted mx-4 mt-3 flex-row items-center justify-between gap-3 py-3",
	"data-testid": "partial-banner"
}, Ae = { class: "min-w-0 flex-1" }, je = { class: "text-sm font-semibold text-iw-text" }, Me = { class: "iw-hint" }, Ne = ["aria-label"], Pe = /* @__PURE__ */ t({
	__name: "StudioShell",
	props: {
		state: {},
		controller: {},
		viewport: {}
	},
	emits: [
		"select-route",
		"set-inspector-collapsed",
		"resize-inspector",
		"close"
	],
	setup(e, { emit: t }) {
		let i = c(() => import("./ContextInspector-B7xDB9RJ.js")), o = c(() => import("./InspectorSheet-DHzHyTuN.js")), s = c(() => import("./MobileBottomNav-Cf3ndguc.js")), d = e, f = t, { t: p } = g(), v = U(d.viewport), b = T(), D = b === void 0 ? null : E(b), k = b === void 0 ? null : O(b), A = n(ee, !1);
		a(te, !0);
		let j = /* @__PURE__ */ new Set(["vocabulary"]), M = _(() => [...d.state.loading].some((e) => !j.has(e))), N = _(() => d.state.failures.size > 0), P = x(!d.state.inspector.collapsed);
		l(() => d.state.inspector.collapsed, (e) => {
			P.value = !e;
		});
		let F = _(() => d.state.route === "gallery"), I = _(() => !F.value || d.state.inspector.collapsed), L = _(() => v.value === "mobile" ? !P.value : I.value);
		function R(e) {
			v.value === "mobile" && (P.value = !e), f("set-inspector-collapsed", e);
		}
		function z(e) {
			f("select-route", e);
		}
		a(B, (e, t) => {
			d.controller.defer_deletion(e, t);
		});
		function V(e) {
			return e.label === null ? p("app.deletion.deleted_count", { n: e.count }) : p("app.deletion.deleted_named", { name: e.label });
		}
		let W = x(/* @__PURE__ */ new Set()), G = _(() => {
			let e = (k?.visible_toasts ?? []).map((e) => ({
				id: e.id,
				title: e.title,
				description: e.description,
				variant: e.tone,
				duration: 0,
				...e.action === void 0 ? {} : { action: {
					label: e.action.label,
					run: () => {
						e.action?.on_click();
					}
				} }
			})), t = new Set(e.map((e) => e.id)), n = [...d.state.pending_deletions.filter((e) => !W.value.has(e.id) && !t.has(e.id)).map((e) => ({
				id: e.id,
				title: V(e),
				duration: 0,
				action: {
					label: p("app.deletion.undo"),
					run: () => {
						d.controller.undo_deletion(e.id);
					}
				}
			})), ...d.state.deletion_failure === null || t.has("deletion-failure") ? [] : [{
				id: "deletion-failure",
				title: p("app.deletion.failed"),
				description: d.state.deletion_failure.message,
				variant: "error",
				duration: 0
			}]];
			return [...e, ...n];
		});
		function K(e) {
			if (k?.dismiss(e), e === "deletion-failure") {
				d.controller.dismiss_deletion_failure();
				return;
			}
			W.value = /* @__PURE__ */ new Set([...W.value, e]);
		}
		let q = _(() => D?.mood ?? "atelier"), J = _(() => D?.color_mode ?? d.state.color_mode), Y = _(() => D?.window_bounds.maximized ?? !1);
		return (e, t) => (r(), C("div", {
			class: "iw-window",
			"data-viewport": y(v),
			"data-inspector-collapsed": y(v) === "desktop" ? I.value : null
		}, [
			w(Te, {
				route: d.state.route,
				tasks: d.state.tasks,
				"show-tabs": y(v) === "desktop",
				"inspector-collapsed": L.value,
				"inspector-available": F.value,
				mood: q.value,
				"color-mode": J.value,
				maximized: Y.value,
				onSelectRoute: z,
				onSetInspectorCollapsed: R,
				onClearFailedTasks: t[0] ||= () => void d.controller.dismiss_failed_tasks(),
				onCycleMood: t[1] ||= () => y(D)?.cycle_mood(),
				onToggleTheme: t[2] ||= () => y(D)?.toggle_color_mode(),
				onToggleMaximize: t[3] ||= () => y(D)?.toggle_maximized(),
				onClose: t[4] ||= (e) => f("close")
			}, null, 8, [
				"route",
				"tasks",
				"show-tabs",
				"inspector-collapsed",
				"inspector-available",
				"mood",
				"color-mode",
				"maximized"
			]),
			h("div", De, [h("main", Oe, [N.value ? (r(), C("div", ke, [h("div", Ae, [h("p", je, S(y(p)("app.partial_init.banner_title")), 1), h("p", Me, S(y(p)("app.partial_init.banner_description")), 1)]), h("button", {
				type: "button",
				class: "iw-btn iw-btn--soft iw-btn--sm shrink-0",
				"data-testid": "partial-banner-diagnostics",
				onClick: t[5] ||= (e) => d.controller.set_settings_section("diagnostics")
			}, S(y(p)("settings.nav.diagnostics")), 1)])) : u("", !0), M.value ? (r(), C("div", {
				key: 1,
				class: "iw-stack p-6",
				"data-testid": "workspace-skeleton",
				role: "status",
				"aria-label": y(p)("status.loading")
			}, [...t[9] ||= [
				h("div", { class: "iw-skeleton-block h-7 w-1/3" }, null, -1),
				h("div", { class: "iw-skeleton-block h-4 w-4/5" }, null, -1),
				h("div", { class: "iw-skeleton-block h-4 w-3/5" }, null, -1)
			]], 8, Ne)) : (r(), m(Z, {
				key: 2,
				state: d.state,
				controller: d.controller
			}, null, 8, ["state", "controller"]))]), y(v) === "desktop" && F.value && !d.state.inspector.collapsed ? (r(), m(y(i), {
				key: 0,
				width: d.state.inspector.width,
				selection: d.state.inspector.selected_record,
				onResize: t[6] ||= (e) => f("resize-inspector", e),
				onClose: t[7] ||= (e) => R(!0)
			}, null, 8, ["width", "selection"])) : u("", !0)]),
			y(v) === "mobile" ? (r(), m(y(s), {
				key: 0,
				route: d.state.route,
				onSelect: z
			}, null, 8, ["route"])) : u("", !0),
			y(v) === "mobile" && F.value ? (r(), m(y(o), {
				key: 1,
				open: P.value,
				selection: d.state.inspector.selected_record,
				"onUpdate:open": t[8] ||= (e) => R(!e)
			}, null, 8, ["open", "selection"])) : u("", !0),
			y(A) ? u("", !0) : (r(), m(H, {
				key: 2,
				toasts: G.value,
				"viewport-label": y(p)("common.notifications.viewport_label"),
				"announce-label": y(p)("common.notifications.announce_label"),
				"close-label": y(p)("common.actions.close"),
				onDismiss: K
			}, null, 8, [
				"toasts",
				"viewport-label",
				"announce-label",
				"close-label"
			]))
		], 8, Ee));
	}
});
//#endregion
export { Pe as default };
