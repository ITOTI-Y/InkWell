import { A as e, C as t, D as n, F as r, I as i, K as a, L as o, R as s, S as c, W as l, _ as u, ct as d, d as f, dt as p, f as m, g as h, h as g, i as _, lt as v, m as y, n as b, nt as x, t as S, v as C, x as w } from "./AppIcon-C7UkzpEV.js";
import { D as T, N as E, T as D, y as O } from "./stores-Dyfnc8BE.js";
import { t as k } from "./error_label-CYPxmRox.js";
import { z as A } from "./get-styles-D_VDS0kT.js";
import { t as j } from "./_prop_utils-B3TEguok.js";
import { i as M, n as N, r as P, t as F } from "./popover-trigger2.vue-BfmDK_mV.js";
import { n as I, t as L } from "./route_nav-w5OiJmKu.js";
import { t as R } from "./maximize-2-Crf4NhGb.js";
import { n as z, t as B } from "./AppTooltip-DC7LdgfF.js";
import { c as ee, n as te, o as ne, r as V } from "./portal_keys-BL5sF4dO.js";
import { n as H, t as U } from "./use_shell_viewport-BWyS37r9.js";
import { n as W } from "./discard_guard-DBENvOmh.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/feather.js
var G = b("feather", [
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
]), K = b("minimize-2", [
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
]), q = b("moon", [["path", {
	d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
	key: "kfwtm"
}]]), J = b("panel-right-close", [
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
]), Y = b("panel-right-open", [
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
]), X = b("sun", [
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
		let t = c(() => import("./GalleryView-CWzEyIPT.js")), n = c(() => import("./SettingsView-UamYf0wS.js")), i = c(() => import("./AssetsView-DI8cK723.js")), a = c(() => import("./CreateView-RhqUVN_N.js")), o = c(() => import("./OpeningView-iSPCLsCq.js"));
		return (s, c) => e.state.route === "gallery" ? (r(), h(d(t), {
			key: 0,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : e.state.route === "library" ? (r(), h(d(i), {
			key: 1,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : e.state.route === "create" ? (r(), h(d(a), {
			key: 2,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : e.state.route === "opening" ? (r(), h(d(o), {
			key: 3,
			state: e.state,
			controller: e.controller
		}, null, 8, ["state", "controller"])) : (r(), h(d(n), {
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
	setup(t, { emit: i }) {
		let o = t, c = i, l = n(V, void 0), u = y(() => o.align === "center" ? o.side : `${o.side}-${o.align}`), f = y(() => j({ open: o.open }));
		function p(e) {
			c("update:open", e);
		}
		return (n, i) => (r(), h(d(N), e(f.value, {
			modal: t.modal,
			"auto-focus": t.autoFocus,
			"close-on-interact-outside": t.closeOnInteractOutside,
			positioning: {
				placement: u.value,
				gutter: t.offset
			},
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": p
		}), {
			default: a(() => [w(d(F), { "as-child": "" }, {
				default: a(() => [s(n.$slots, "trigger")]),
				_: 3
			}), (r(), h(m, {
				to: d(l),
				disabled: !d(l)
			}, [w(d(P), { class: "iw-popover-positioner" }, {
				default: a(() => [w(d(M), {
					class: v(["iw-popover-content", t.contentClass]),
					"data-testid": t.contentTestId
				}, {
					default: a(() => [s(n.$slots, "default")]),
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
}), re = {
	class: "iw-stack iw-stack--xs min-w-[260px] max-w-[340px]",
	"data-testid": "task-list"
}, ie = { class: "iw-row iw-row--between" }, ae = { class: "iw-num text-xs font-semibold text-iw-text-muted" }, oe = ["aria-label", "title"], se = { class: "iw-stack iw-stack--xs max-h-[260px] overflow-y-auto" }, ce = ["data-status"], le = { class: "min-w-0 flex-1 truncate" }, ue = {
	key: 0,
	class: "iw-num shrink-0 text-iw-text-muted"
}, de = /* @__PURE__ */ t({
	__name: "TaskStrip",
	props: { tasks: {} },
	emits: ["clear-failed"],
	setup(e, { emit: t }) {
		let n = e, i = t, { t: a, n: s } = _(), c = {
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
		function m(e) {
			let t = l(e.label_code);
			return e.error === null ? t : t + a("nav.task_strip_error", { reason: k(a, e.error) });
		}
		function h(e) {
			return e === "error" ? "bg-iw-error" : e === "success" ? "bg-iw-success" : "bg-iw-accent";
		}
		let b = y(() => n.tasks.some((e) => e.status === "error"));
		return (e, t) => (r(), C("div", re, [g("div", ie, [g("span", ae, p(d(a)("nav.task_strip_count", n.tasks.length)), 1), b.value ? (r(), C("button", {
			key: 0,
			type: "button",
			class: "iw-icon-btn iw-icon-btn--sm iw-icon-btn--danger",
			"aria-label": d(a)("nav.task_strip_clear_failed"),
			title: d(a)("nav.task_strip_clear_failed"),
			"data-testid": "task-strip-clear-failed",
			onClick: t[0] ||= (e) => i("clear-failed")
		}, [w(S, {
			icon: d(z),
			size: 15
		}, null, 8, ["icon"])], 8, oe)) : u("", !0)]), g("div", se, [(r(!0), C(f, null, o(n.tasks, (e) => (r(), C("div", {
			key: e.id,
			class: "flex items-center gap-2 rounded-[10px] bg-iw-sunken px-3 py-2 text-xs text-iw-text"
		}, [
			g("span", {
				class: v(["inline-block h-2 w-2 shrink-0 rounded-full", h(e.status)]),
				"data-status": e.status
			}, null, 10, ce),
			g("span", le, p(m(e)), 1),
			e.progress === null ? u("", !0) : (r(), C("span", ue, p(d(s)(e.progress, "percent")), 1))
		]))), 128))])]));
	}
}), fe = {
	class: "iw-topbar",
	"data-window-drag-handle": ""
}, pe = { class: "iw-brand" }, me = {
	class: "iw-brand-mark",
	"aria-hidden": "true"
}, he = { class: "truncate" }, ge = ["aria-label"], _e = ["aria-current", "onClick"], ve = { class: "iw-topbar-actions" }, ye = ["aria-label"], be = { class: "iw-num truncate max-w-[120px]" }, xe = ["aria-label"], Se = { key: 0 }, Ce = ["aria-label"], we = ["aria-label", "aria-pressed"], Te = ["aria-label", "aria-pressed"], $ = ["aria-label"], Ee = /* @__PURE__ */ t({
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
		let n = e, i = t, { t: s } = _(), c = y(() => L.map((e) => ({
			...e,
			label: I(s, e.route)
		}))), l = y(() => n.tasks.some((e) => e.status === "pending")), m = y(() => n.inspectorCollapsed ? Y : J), b = y(() => n.inspectorCollapsed ? s("nav.inspector_expand") : s("nav.inspector_collapse")), x = y(() => {
			switch (n.mood) {
				case "atelier": return s("nav.mood_atelier");
				case "mist": return s("nav.mood_mist");
				case "sage": return s("nav.mood_sage");
			}
		}), E = y(() => n.colorMode === "dark" ? X : q), D = y(() => n.maximized ? K : R), O = y(() => n.maximized ? s("nav.window_restore") : s("nav.window_maximize"));
		function k() {
			i("set-inspector-collapsed", !n.inspectorCollapsed);
		}
		return (t, _) => (r(), C("header", fe, [
			g("span", pe, [g("span", me, [w(S, {
				icon: d(G),
				size: 15
			}, null, 8, ["icon"])]), g("span", he, p(d(s)("app.name")), 1)]),
			e.showTabs ? (r(), C("nav", {
				key: 0,
				class: "iw-nav",
				"aria-label": d(s)("app.name"),
				"data-testid": "studio-tabs"
			}, [(r(!0), C(f, null, o(c.value, (e) => (r(), C("button", {
				key: e.route,
				type: "button",
				class: v(["iw-nav-tab", e.route === n.route && "is-active"]),
				"aria-current": e.route === n.route ? "page" : void 0,
				onClick: (t) => i("select-route", e.route)
			}, [w(S, {
				icon: e.icon,
				size: 16
			}, null, 8, ["icon"]), g("span", null, p(e.label), 1)], 10, _e))), 128))], 8, ge)) : u("", !0),
			g("div", ve, [
				n.tasks.length > 0 ? (r(), h(Q, {
					key: 0,
					side: "bottom",
					align: "end",
					offset: 8
				}, {
					trigger: a(() => [g("button", {
						type: "button",
						class: "iw-btn iw-btn--soft iw-btn--sm",
						"data-testid": "task-pill",
						"aria-label": d(s)("nav.task_strip_count", n.tasks.length)
					}, [w(S, {
						icon: d(A),
						size: 15,
						class: v(l.value ? "animate-spin" : void 0)
					}, null, 8, ["icon", "class"]), g("span", be, p(d(s)("nav.task_strip_count", n.tasks.length)), 1)], 8, ye)]),
					default: a(() => [w(de, {
						tasks: n.tasks,
						onClearFailed: _[0] ||= (e) => i("clear-failed-tasks")
					}, null, 8, ["tasks"])]),
					_: 1
				})) : u("", !0),
				w(B, {
					content: d(s)("nav.cycle_mood"),
					side: "bottom"
				}, {
					default: a(() => [g("button", {
						type: "button",
						class: "iw-mood-btn",
						"data-testid": "mood-cycle",
						"aria-label": d(s)("nav.cycle_mood"),
						onClick: _[1] ||= (e) => i("cycle-mood")
					}, [_[5] ||= g("span", {
						class: "iw-mood-dot",
						"aria-hidden": "true"
					}, null, -1), e.showTabs ? (r(), C("span", Se, p(x.value), 1)) : u("", !0)], 8, xe)]),
					_: 1
				}, 8, ["content"]),
				w(B, {
					content: d(s)("nav.toggle_theme"),
					side: "bottom"
				}, {
					default: a(() => [g("button", {
						type: "button",
						class: "iw-icon-btn",
						"data-testid": "theme-toggle",
						"aria-label": d(s)("nav.toggle_theme"),
						onClick: _[2] ||= (e) => i("toggle-theme")
					}, [w(S, {
						icon: E.value,
						size: 16
					}, null, 8, ["icon"])], 8, Ce)]),
					_: 1
				}, 8, ["content"]),
				e.inspectorAvailable ? (r(), h(B, {
					key: 1,
					content: b.value,
					side: "bottom"
				}, {
					default: a(() => [g("button", {
						type: "button",
						class: "iw-icon-btn",
						"data-testid": "inspector-toggle",
						"aria-label": b.value,
						"aria-pressed": !e.inspectorCollapsed,
						onClick: k
					}, [w(S, {
						icon: m.value,
						size: 16
					}, null, 8, ["icon"])], 8, we)]),
					_: 1
				}, 8, ["content"])) : u("", !0),
				e.showTabs ? (r(), h(B, {
					key: 2,
					content: O.value,
					side: "bottom"
				}, {
					default: a(() => [g("button", {
						type: "button",
						class: "iw-icon-btn",
						"data-testid": "window-maximize",
						"aria-label": O.value,
						"aria-pressed": n.maximized,
						onClick: _[3] ||= (e) => i("toggle-maximize")
					}, [w(S, {
						icon: D.value,
						size: 15
					}, null, 8, ["icon"])], 8, Te)]),
					_: 1
				}, 8, ["content"])) : u("", !0),
				w(B, {
					content: d(s)("common.actions.close"),
					side: "bottom"
				}, {
					default: a(() => [g("button", {
						type: "button",
						class: "iw-icon-btn iw-icon-btn--danger",
						"data-testid": "studio-close",
						"aria-label": d(s)("common.actions.close"),
						onClick: _[4] ||= (e) => i("close")
					}, [w(S, {
						icon: d(T),
						size: 16
					}, null, 8, ["icon"])], 8, $)]),
					_: 1
				}, 8, ["content"])
			])
		]));
	}
}), De = ["data-viewport", "data-inspector-collapsed"], Oe = { class: "flex min-h-0 flex-1 overflow-hidden" }, ke = {
	class: "iw-workspace",
	"data-testid": "workspace"
}, Ae = {
	key: 0,
	class: "iw-card iw-card--tinted mx-4 mt-3 flex-row items-center justify-between gap-3 py-3",
	"data-testid": "partial-banner"
}, je = { class: "min-w-0 flex-1" }, Me = { class: "text-sm font-semibold text-iw-text" }, Ne = { class: "iw-hint" }, Pe = ["aria-label"], Fe = /* @__PURE__ */ t({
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
		let a = c(() => import("./ContextInspector-d9sxnzF5.js")), o = c(() => import("./InspectorSheet-rNMeRwSu.js")), s = c(() => import("./MobileBottomNav-CooIFbYY.js")), f = e, m = t, { t: v } = _(), b = U(f.viewport), S = E(), T = S === void 0 ? null : O(S), k = S === void 0 ? null : D(S), A = n(ee, !1);
		i(ne, !0);
		let j = null;
		i(W, (e) => (j = e, () => {
			j === e && (j = null);
		}));
		function M(e) {
			j === null ? e() : j(e);
		}
		let N = /* @__PURE__ */ new Set(["vocabulary"]), P = y(() => [...f.state.loading].some((e) => !N.has(e))), F = y(() => f.state.failures.size > 0), I = x(!f.state.inspector.collapsed);
		l(() => f.state.inspector.collapsed, (e) => {
			I.value = !e;
		});
		let L = y(() => f.state.route === "gallery"), R = y(() => !L.value || f.state.inspector.collapsed), z = y(() => b.value === "mobile" ? !I.value : R.value);
		function B(e) {
			b.value === "mobile" && (I.value = !e), m("set-inspector-collapsed", e);
		}
		function V(e) {
			e !== f.state.route && M(() => {
				m("select-route", e);
			});
		}
		i(te, (e, t) => {
			f.controller.defer_deletion(e, t);
		});
		function G(e) {
			return e.label === null ? v("app.deletion.deleted_count", { n: e.count }) : v("app.deletion.deleted_named", { name: e.label });
		}
		let K = x(/* @__PURE__ */ new Set()), q = y(() => {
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
			})), t = new Set(e.map((e) => e.id)), n = [...f.state.pending_deletions.filter((e) => !K.value.has(e.id) && !t.has(e.id)).map((e) => ({
				id: e.id,
				title: G(e),
				duration: 0,
				action: {
					label: v("app.deletion.undo"),
					run: () => {
						f.controller.undo_deletion(e.id);
					}
				}
			})), ...f.state.deletion_failure === null || t.has("deletion-failure") ? [] : [{
				id: "deletion-failure",
				title: v("app.deletion.failed"),
				description: f.state.deletion_failure.message,
				variant: "error",
				duration: 0
			}]];
			return [...e, ...n];
		});
		function J(e) {
			if (k?.dismiss(e), e === "deletion-failure") {
				f.controller.dismiss_deletion_failure();
				return;
			}
			K.value = /* @__PURE__ */ new Set([...K.value, e]);
		}
		let Y = y(() => T?.mood ?? "atelier"), X = y(() => T?.color_mode ?? f.state.color_mode), Q = y(() => T?.window_bounds.maximized ?? !1);
		return (e, t) => (r(), C("div", {
			class: "iw-window",
			"data-viewport": d(b),
			"data-inspector-collapsed": d(b) === "desktop" ? R.value : null
		}, [
			w(Ee, {
				route: f.state.route,
				tasks: f.state.tasks,
				"show-tabs": d(b) === "desktop",
				"inspector-collapsed": z.value,
				"inspector-available": L.value,
				mood: Y.value,
				"color-mode": X.value,
				maximized: Q.value,
				onSelectRoute: V,
				onSetInspectorCollapsed: B,
				onClearFailedTasks: t[0] ||= () => void f.controller.dismiss_failed_tasks(),
				onCycleMood: t[1] ||= () => d(T)?.cycle_mood(),
				onToggleTheme: t[2] ||= () => d(T)?.toggle_color_mode(),
				onToggleMaximize: t[3] ||= () => d(T)?.toggle_maximized(),
				onClose: t[4] ||= (e) => M(() => m("close"))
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
			g("div", Oe, [g("main", ke, [F.value ? (r(), C("div", Ae, [g("div", je, [g("p", Me, p(d(v)("app.partial_init.banner_title")), 1), g("p", Ne, p(d(v)("app.partial_init.banner_description")), 1)]), g("button", {
				type: "button",
				class: "iw-btn iw-btn--soft iw-btn--sm shrink-0",
				"data-testid": "partial-banner-diagnostics",
				onClick: t[5] ||= (e) => M(() => f.controller.set_settings_section("diagnostics"))
			}, p(d(v)("settings.nav.diagnostics")), 1)])) : u("", !0), P.value ? (r(), C("div", {
				key: 1,
				class: "iw-stack p-6",
				"data-testid": "workspace-skeleton",
				role: "status",
				"aria-label": d(v)("status.loading")
			}, [...t[9] ||= [
				g("div", { class: "iw-skeleton-block h-7 w-1/3" }, null, -1),
				g("div", { class: "iw-skeleton-block h-4 w-4/5" }, null, -1),
				g("div", { class: "iw-skeleton-block h-4 w-3/5" }, null, -1)
			]], 8, Pe)) : (r(), h(Z, {
				key: 2,
				state: f.state,
				controller: f.controller
			}, null, 8, ["state", "controller"]))]), d(b) === "desktop" && L.value && !f.state.inspector.collapsed ? (r(), h(d(a), {
				key: 0,
				width: f.state.inspector.width,
				selection: f.state.inspector.selected_record,
				onResize: t[6] ||= (e) => m("resize-inspector", e),
				onClose: t[7] ||= (e) => B(!0)
			}, null, 8, ["width", "selection"])) : u("", !0)]),
			d(b) === "mobile" ? (r(), h(d(s), {
				key: 0,
				route: f.state.route,
				onSelect: V
			}, null, 8, ["route"])) : u("", !0),
			d(b) === "mobile" && L.value ? (r(), h(d(o), {
				key: 1,
				open: I.value,
				selection: f.state.inspector.selected_record,
				"onUpdate:open": t[8] ||= (e) => B(!e)
			}, null, 8, ["open", "selection"])) : u("", !0),
			d(A) ? u("", !0) : (r(), h(H, {
				key: 2,
				toasts: q.value,
				"viewport-label": d(v)("common.notifications.viewport_label"),
				"announce-label": d(v)("common.notifications.announce_label"),
				"close-label": d(v)("common.actions.close"),
				onDismiss: J
			}, null, 8, [
				"toasts",
				"viewport-label",
				"announce-label",
				"close-label"
			]))
		], 8, De));
	}
});
//#endregion
export { Fe as default };
