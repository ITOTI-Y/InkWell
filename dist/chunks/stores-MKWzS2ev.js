import { _ as e, a as t, c as n, d as r, f as i, l as a, m as o, n as s, o as c, r as l, t as u } from "./schemas-CDu7rfPW.js";
import { n as d, r as f } from "./settings-BWADi-uM.js";
import { $ as p, D as m, E as h, J as g, Q as _, U as v, X as y, Y as b, Z as x, et as S, it as C, j as w, m as T, n as E, nt as D, ot as O, q as k, rt as A, tt as j } from "./AppIcon-Vn82Dy5J.js";
import { o as M, s as N } from "./analysis-3KrVsohf.js";
import { t as ee } from "./model_json-B2EVqBvs.js";
import { r as te } from "./creation_planning-DRK06N-L.js";
//#region ../../node_modules/.pnpm/pinia@4.1.1_@vue+devtools-api@8.2.1_typescript@6.0.3_vue@3.5.40_typescript@6.0.3_/node_modules/pinia/dist/pinia.js
var P = typeof window < "u", F, I = (e) => F = e, ne = () => h() && m(re) || F, re = Symbol();
function ie(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var L = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function R(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function ae(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		oe(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function z(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function B(e) {
	try {
		e.dispatchEvent(new MouseEvent("click"));
	} catch {
		let t = new MouseEvent("click", {
			bubbles: !0,
			cancelable: !0,
			view: window,
			detail: 0,
			screenX: 80,
			screenY: 20,
			clientX: 80,
			clientY: 20,
			ctrlKey: !1,
			altKey: !1,
			shiftKey: !1,
			metaKey: !1,
			button: 0,
			relatedTarget: null
		});
		e.dispatchEvent(t);
	}
}
var V = typeof navigator == "object" ? navigator : { userAgent: "" }, H = /Macintosh/.test(V.userAgent) && /AppleWebKit/.test(V.userAgent) && !/Safari/.test(V.userAgent), oe = P ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !H ? se : "msSaveOrOpenBlob" in V ? ce : le : () => {};
function se(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? B(r) : z(r.href) ? ae(e, t, n) : (r.target = "_blank", B(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		B(r);
	}, 0));
}
function ce(e, t = "download", n) {
	if (typeof e == "string") if (z(e)) ae(e, t, n);
	else {
		let t = document.createElement("a");
		t.href = e, t.target = "_blank", setTimeout(function() {
			B(t);
		});
	}
	else navigator.msSaveOrOpenBlob(R(e, n), t);
}
function le(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return ae(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(L.HTMLElement)) || "safari" in L, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || H) && typeof FileReader < "u") {
		let t = new FileReader();
		t.onloadend = function() {
			let e = t.result;
			if (typeof e != "string") throw r = null, Error("Wrong reader.result type");
			e = o ? e : e.replace(/^data:[^;]*;/, "data:attachment/file;"), r ? r.location.href = e : location.assign(e), r = null;
		}, t.readAsDataURL(e);
	} else {
		let t = URL.createObjectURL(e);
		r ? r.location.assign(t) : location.href = t, r = null, setTimeout(function() {
			URL.revokeObjectURL(t);
		}, 4e4);
	}
}
var { assign: ue } = Object;
function de() {
	let e = k(!0), t = e.run(() => j({})), n = [], r = [], i = _({
		install(e) {
			I(i), i._a = e, e.provide(re, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
		},
		use(e) {
			return this._a ? n.push(e) : r.push(e), this;
		},
		_p: n,
		_a: null,
		_e: e,
		_s: /* @__PURE__ */ new Map(),
		state: t
	});
	return i;
}
var fe = () => {};
function pe(e, t, n, r = fe) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && g() && p(i), i;
}
function U(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var me = (e) => e(), he = Symbol(), ge = Symbol();
function _e(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (ie(i) && ie(r) && Object.hasOwn(e, n) && !y(r) && !b(r)) {
			e[n] = _e(i, r);
			let t = A(e)[n];
			y(t) && x(t) && O(t);
		} else e[n] = r;
	}
	return e;
}
var ve = Symbol();
function ye(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, ve);
}
var { assign: W } = Object;
function be(e) {
	return !!(y(e) && e.effect);
}
function xe(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), W(C(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = _(T(() => {
			I(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = Se(e, l, t, n, r, !0), c;
}
function Se(e, t, n = {}, r, i, a) {
	let o, s = W({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
	!a && !m && 
	/* istanbul ignore if */
	(r.state.value[e] = {});
	let h;
	function g(t) {
		let n;
		l = u = !1, typeof t == "function" ? (t(r.state.value[e]), n = {
			type: "patch function",
			storeId: e,
			events: p
		}) : (_e(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		w().then(() => {
			h === i && (l = !0);
		}), u = !0, U(d, n, r.state.value[e]);
	}
	let _ = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			W(e, t);
		});
	} : fe;
	function x() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let C = (t, n = "") => {
		if (he in t) return t[ge] = n, t;
		let i = function() {
			I(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			U(f, {
				args: n,
				name: i[ge],
				store: E,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : E, n);
			} catch (e) {
				throw U(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (U(a, e), e)).catch((e) => (U(o, e), Promise.reject(e))) : (U(a, l), l);
		};
		return i[he] = !0, i[ge] = n, i;
	}, T = {
		_p: r,
		$id: e,
		$onAction: pe.bind(null, f),
		$patch: g,
		$reset: _,
		$subscribe(t, n = {}) {
			if (d.has(t)) return fe;
			let i = pe(d, t, n.detached, () => a()), a = o.run(() => v(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, W({}, c, n)));
			return i;
		},
		$dispose: x
	}, E = S(T);
	r._s.set(e, E);
	let D = (r._a && r._a.runWithContext || me)(() => r._e.run(() => (o = k()).run(() => t({ action: C }))));
	for (let t in D) {
		let n = D[t];
		y(n) && !be(n) || b(n) ? a || (m && ye(n) && (y(n) ? n.value = m[t] : (n instanceof Set || n instanceof Map ? n.clear() : Array.isArray(n) && (n.length = 0), _e(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (D[t] = C(n, t), s.actions[t] = n);
	}
	return W(E, D), W(A(E), D), Object.defineProperty(E, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				W(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: E,
			app: r._a,
			pinia: r,
			options: s
		}));
		W(E, t);
	}), m && a && n.hydrate && n.hydrate(E.$state, m), l = !0, u = !0, E;
}
function G(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = h();
		return n ||= o ? m(re, null) : null, n && I(n), n = F, n._s.has(e) || (i ? Se(e, t, r, n) : xe(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
//#endregion
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/x.js
var Ce = E("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]), we = "capability_not_implemented";
function K() {
	let e = /* @__PURE__ */ Error("This capability is not available in the current host");
	return Object.defineProperty(e, "code", { value: we }), Promise.reject(e);
}
function q() {
	return () => {};
}
var Te = {
	character: [],
	outfit: [],
	lora: [],
	vibe: [],
	workflow: [],
	prompt_tag: [],
	creation: [],
	opening: []
}, Ee = {
	capability_matrix: {},
	helper_version: null,
	storage_usage_bytes: null,
	storage_quota_bytes: null
}, De = {
	schema_version: 1,
	active_namespace: "default",
	locale: "auto",
	credential_storage_mode: "host",
	active_provider_profile_id: null,
	global_concurrency: 1,
	auto_generation_enabled: !1,
	vocabulary_remote: {
		catalog_url: "",
		token_saved: !1,
		sources: []
	},
	illustration: {
		preset_source: "builtin",
		preset_name: "in_use",
		connection: { kind: "current" },
		max_chat_history: 4,
		max_images_per_message: 2,
		prompt_preset_id: null,
		world_info: { mode: "chat" },
		wardrobe_model: null,
		analysis_guidance: "",
		wardrobe_guidance: "",
		strip: f,
		size_sets: [],
		size_set_id: null,
		size_set_by_chat: {},
		structured_output: "auto",
		analysis_reasoning: "preset",
		skip_thought: !0,
		inline_analysis: !1,
		story_max_scenes: 6,
		opening_default_depth: 4,
		analysis_timeout_ms: 18e4,
		analysis_retry_attempts: 3,
		analysis_retry_delay_ms: 2e3,
		reference_vibe_strength: .6,
		reference_img2img_strength: .7,
		reference_composition_prompt: "",
		outfit_preview_composition_prompt: "",
		custom_prompt_templates: { ...d }
	},
	world_info_overrides: {
		no_recursion_books: [],
		slim_books: [],
		slim_guidance: "",
		slim_min_length: 300,
		slim_max_ratio: .75,
		slim_concurrency: 4
	},
	translation: {
		deepl_endpoint: "free",
		glossary: []
	},
	ui: {
		color_mode: "system",
		mood: "atelier",
		radius: "soft",
		density: "comfortable",
		rail: "floating",
		inspector_width: 364,
		inspector_collapsed: !0,
		optional_entry_enabled: !1,
		window_bounds: null
	}
};
function Oe() {
	return {
		generation: {
			load: () => Promise.resolve([]),
			subscribe: q,
			submit: K,
			cancel: K,
			retry: K,
			dismiss: K
		},
		profiles: {
			load: () => Promise.resolve([]),
			subscribe: q,
			save: K,
			duplicate: K,
			remove: K,
			test_connection: K,
			list_provider_models: K,
			inspect_comfyui: K,
			list_comfyui_workflows: K,
			read_comfyui_workflow: K,
			set_credential: K,
			clear_credential: K,
			save_novelai_defaults: K,
			save_sd_webui_defaults: K,
			save_openai_defaults: K,
			save_google_defaults: K,
			save_prompt_tags: K
		},
		novelai: {
			get_account: K,
			load: () => Promise.resolve([]),
			refresh_models: K,
			estimate_cost: K
		},
		prompt_presets: {
			load: () => Promise.resolve([]),
			subscribe: q,
			load_draft: K,
			save_draft: K,
			duplicate: K,
			remove: K,
			bulk_remove: K,
			test_regex: K
		},
		assets: {
			load: () => Promise.resolve(Te),
			load_category: () => Promise.resolve([]),
			subscribe: q,
			save: K,
			duplicate: K,
			remove: K,
			bulk_remove: K,
			reorder: K
		},
		gallery: {
			load: () => Promise.resolve([]),
			subscribe: q,
			read_bytes: K,
			read_thumbnail: K,
			pin: K,
			detach_from_message: K,
			delete_record: K,
			reveal_source: K,
			bulk_delete: K,
			import_image: K,
			update_metadata: K
		},
		vocabulary: {
			load: () => Promise.resolve([]),
			installed: K,
			search: K,
			lookup: () => Promise.resolve(null),
			prepare: K,
			next_page: K,
			install: K,
			cancel_install: () => {},
			list_custom_tags: () => Promise.resolve([]),
			upsert_custom_tag: K,
			delete_custom_tag: K,
			sync_community_source: K,
			import_csv_or_jsonl: K
		},
		diagnostics: {
			load: () => Promise.resolve(Ee),
			refresh: () => Promise.resolve(Ee),
			subscribe: q,
			load_timeline: () => Promise.resolve([]),
			export_support_bundle: K
		},
		settings: {
			load: () => Promise.resolve({
				settings: De,
				browser_secret_vault: {
					state: "unavailable",
					secret_count: 0
				}
			}),
			subscribe: q,
			update: K,
			set_analysis_key: K,
			list_worldbooks: K,
			clear_analysis_key: K,
			set_deepl_key: K,
			clear_deepl_key: K,
			initialize_browser_secret_vault: K,
			unlock_browser_secret_vault: K,
			lock_browser_secret_vault: K,
			reset_browser_secret_vault: K,
			set_vocabulary_token: K,
			clear_vocabulary_token: K,
			import_vocabulary_package: K,
			cancel_vocabulary_import: () => {},
			export_archive: K,
			import_archive: K
		}
	};
}
//#endregion
//#region src/ui/contracts/view_models.ts
var ke = { status: "idle" }, Ae = [
	"atelier",
	"mist",
	"sage"
];
function je(e) {
	return e === "prompts" ? {
		route: "library",
		settings_section: "illustration",
		settings_anchor: null,
		library_category: "prompt_preset"
	} : e === "diagnostics" ? {
		route: "settings",
		settings_section: "general",
		settings_anchor: "diagnostics",
		library_category: null
	} : {
		route: "settings",
		settings_section: e,
		settings_anchor: null,
		library_category: null
	};
}
//#endregion
//#region src/ui/controllers/studio_state.ts
var Me = "capability_load_failed", Ne = "command_failed", Pe = /^[a-z][a-z0-9_]*$/u;
function Fe(e, t) {
	if (e instanceof Error) {
		let t = e.code;
		if (typeof t == "string" && Pe.test(t)) return { code: t };
	}
	return { code: t };
}
function J(e, t, n) {
	let r = n(t), i = e.findIndex((e) => n(e) === r);
	if (i === -1) return [...e, t];
	let a = [...e];
	return a[i] = t, a;
}
var Ie = /* @__PURE__ */ new Set([
	"queued",
	"preparing",
	"submitting",
	"running",
	"failed"
]);
function Le(e) {
	return e === "failed" ? "error" : "pending";
}
function Re(e) {
	return e === "running" ? "status.running" : e === "failed" ? "status.failed" : "status.pending";
}
function ze(e) {
	return {
		id: e.job_id,
		label_code: Re(e.state),
		status: Le(e.state),
		progress: e.state !== "failed" && e.image_count > 0 ? e.completed_image_ids.length / e.image_count : null,
		error: e.state === "failed" ? e.error?.code ?? null : null
	};
}
function Be(e) {
	return e.filter((e) => Ie.has(e.state)).map(ze);
}
function Ve(e, t, n) {
	return e().status === "pending" ? Promise.resolve() : (t({ status: "pending" }), n().then((e) => {
		t({
			status: "success",
			result: e
		});
	}, (e) => {
		t({
			status: "error",
			failure: Fe(e, Ne)
		});
	}));
}
var He = {
	deleted_title: (e) => e.label === null ? `Deleted ${String(e.count)} items` : `Deleted “${e.label}”`,
	undo_label: () => "Undo",
	failed_title: () => "Delete failed and was undone"
}, Ue = G("toast", () => {
	let e = j([]), t = j([]), n = j(null), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = He, o = 0, s = T(() => e.value.slice(-3));
	function c(e) {
		a = e;
	}
	function l(e) {
		let t = r.get(e);
		t !== void 0 && (clearTimeout(t), r.delete(e));
	}
	function u(t) {
		l(t), e.value = e.value.filter((e) => e.id !== t), t === "deletion-failure" && (n.value = null);
	}
	function d(t) {
		o += 1;
		let n = t.id ?? `toast-${String(o)}-${String(Date.now())}`, i = t.duration_ms ?? 4e3;
		l(n);
		let a = {
			id: n,
			title: t.title,
			...t.description === void 0 ? {} : { description: t.description },
			tone: t.tone ?? "info",
			duration_ms: i,
			...t.action === void 0 ? {} : { action: t.action },
			created_at: Date.now()
		};
		if (e.value = [...e.value.filter((e) => e.id !== n), a], i > 0) {
			let e = setTimeout(() => {
				u(n);
			}, i);
			r.set(n, e);
		}
		return n;
	}
	function f(e, t) {
		return d({
			title: e,
			tone: "info",
			...t === void 0 ? {} : { description: t }
		});
	}
	function p(e, t) {
		return d({
			title: e,
			tone: "success",
			...t === void 0 ? {} : { description: t }
		});
	}
	function m(e, t) {
		return d({
			title: e,
			tone: "warning",
			...t === void 0 ? {} : { description: t }
		});
	}
	function h(e, t) {
		return d({
			title: e,
			tone: "error",
			duration_ms: 6e3,
			...t === void 0 ? {} : { description: t }
		});
	}
	function g() {
		for (let e of r.keys()) l(e);
		e.value = [];
	}
	async function _(e) {
		let r = i.get(e);
		if (r !== void 0) {
			clearTimeout(r.timer), i.delete(e), t.value = t.value.filter((t) => t.id !== e), u(e);
			try {
				await r.commit();
			} catch (e) {
				r.restore();
				let t = e instanceof Error ? e.message : String(e);
				n.value = {
					...r.subject,
					message: t
				}, d({
					id: "deletion-failure",
					title: r.failure_title,
					description: t,
					tone: "error",
					duration_ms: 7e3
				});
			}
		}
	}
	function v(e) {
		let n = crypto.randomUUID(), r = e.duration_ms ?? 8e3, o = e.failure_title ?? a.failed_title(), s = setTimeout(() => {
			_(n);
		}, r);
		return i.set(n, {
			subject: e.subject,
			commit: e.commit,
			restore: e.restore,
			failure_title: o,
			timer: s
		}), t.value = [...t.value, {
			id: n,
			...e.subject
		}], d({
			id: n,
			title: e.title ?? a.deleted_title(e.subject),
			tone: "info",
			duration_ms: r,
			action: {
				label: e.undo_label ?? a.undo_label(),
				on_click: () => {
					y(n);
				}
			}
		}), n;
	}
	function y(e) {
		let n = i.get(e);
		n !== void 0 && (clearTimeout(n.timer), i.delete(e), t.value = t.value.filter((t) => t.id !== e), u(e), n.restore());
	}
	function b() {
		n.value = null, u("deletion-failure");
	}
	async function x() {
		let e = [...i.keys()];
		await Promise.all(e.map((e) => _(e)));
	}
	return {
		toasts: e,
		visible_toasts: s,
		pending_deletions: t,
		deletion_failure: n,
		set_deletion_formatter: c,
		push: d,
		info: f,
		success: p,
		warning: m,
		error: h,
		dismiss: u,
		clear: g,
		defer_deletion: v,
		undo_deletion: y,
		dismiss_deletion_failure: b,
		flush_pending_deletions: x
	};
}), Y = G("diagnostics", () => {
	let e = j(null), t = j([]), n = j(ke), r = j(!1);
	function i(t) {
		e.value = t;
	}
	function a(n) {
		if (n.type === "snapshot_updated") {
			e.value = n.snapshot;
			return;
		}
		t.value = [...t.value, n.entry];
	}
	async function o() {
		let t = Q(), n = await t.capabilities.diagnostics.load();
		return t.stopped || (e.value = n), n;
	}
	async function s() {
		let t = Q();
		r.value = !0;
		try {
			let n = await t.capabilities.diagnostics.refresh();
			return t.stopped || (e.value = n), n;
		} catch {
			return e.value;
		} finally {
			r.value = !1;
		}
	}
	async function c() {
		let e = Q(), n = await e.capabilities.diagnostics.load_timeline();
		return e.stopped || (t.value = n), n;
	}
	function l() {
		let e = Q();
		return Ve(() => n.value, (e) => {
			n.value = e;
		}, () => e.capabilities.diagnostics.export_support_bundle());
	}
	return {
		snapshot: e,
		timeline: t,
		support_bundle_command: n,
		refreshing: r,
		set_snapshot: i,
		apply_event: a,
		load: o,
		refresh: s,
		load_timeline: c,
		export_support_bundle: l
	};
}), We = G("vocabulary", () => {
	let e = j(null), t = j(!1), n = j([]), r = j(ke), i = j(null), a = j(null), o = j(!1), s = j(null), c = j([]), l = j(""), u = j(void 0), d = j([]), f = j(null), p = j(!1);
	async function m() {
		let n = Q();
		t.value = !0;
		try {
			let t = await n.capabilities.vocabulary.installed();
			return n.stopped || (e.value = t), t;
		} finally {
			t.value = !1;
		}
	}
	function h() {
		return Q().capabilities.vocabulary.prepare();
	}
	function g() {
		let e = Q();
		return e.load_slice("vocabulary", () => e.capabilities.vocabulary.load(), (e) => {
			n.value = e;
		});
	}
	async function _(e, t) {
		let n = Q();
		l.value = e, u.value = t, p.value = !0;
		try {
			let r = await n.capabilities.vocabulary.search(e, t);
			return n.stopped || (d.value = r.results, f.value = r.next_cursor), r;
		} finally {
			p.value = !1;
		}
	}
	async function v(e) {
		let t = e ?? f.value;
		if (t === null) return null;
		let n = Q();
		p.value = !0;
		try {
			let e = await n.capabilities.vocabulary.next_page(t);
			return n.stopped || (d.value = [...d.value, ...e.results], f.value = e.next_cursor), e;
		} finally {
			p.value = !1;
		}
	}
	function y(e) {
		return Q().capabilities.vocabulary.lookup(e);
	}
	function b(e, t) {
		let n = Q();
		return Ve(() => r.value, (e) => {
			r.value = e;
		}, async () => {
			i.value = null;
			try {
				await n.capabilities.vocabulary.install(e, (e) => {
					i.value = e, t?.(e);
				}), await m(), Y().refresh();
			} finally {
				i.value = null;
			}
		});
	}
	function x() {
		Q().capabilities.vocabulary.cancel_install();
	}
	async function S(e, t) {
		let n = Q();
		s.value = e[0]?.id ?? null, o.value = !0, a.value = null;
		try {
			await n.capabilities.vocabulary.sync_community_source(e, (e) => {
				a.value = e, t?.(e);
			}), await m(), Y().refresh();
		} finally {
			s.value = null, o.value = !1;
		}
	}
	async function C(e, t, n) {
		let r = Q();
		o.value = !0, a.value = null;
		try {
			await r.capabilities.vocabulary.import_csv_or_jsonl(e, t, (e) => {
				a.value = e, n?.(e);
			}), await m(), Y().refresh();
		} finally {
			o.value = !1;
		}
	}
	async function w(e, t) {
		let n = Q();
		o.value = !0, a.value = null;
		try {
			await n.capabilities.settings.import_vocabulary_package(e, (e) => {
				a.value = e, t?.(e);
			}), await m(), Y().refresh();
		} finally {
			o.value = !1;
		}
	}
	function T() {
		Q().capabilities.settings.cancel_vocabulary_import();
	}
	async function E() {
		let e = Q(), t = await e.capabilities.vocabulary.list_custom_tags();
		return e.stopped || (c.value = t), t;
	}
	async function D(e) {
		let t = Q(), n = await t.capabilities.vocabulary.upsert_custom_tag(e);
		return t.stopped || (c.value = J(c.value, n, (e) => e.tag)), n;
	}
	async function O(e) {
		let t = Q();
		await t.capabilities.vocabulary.delete_custom_tag(e), t.stopped || (c.value = c.value.filter((t) => t.tag !== e));
	}
	return {
		installed: e,
		installed_loading: t,
		catalog: n,
		install_command: r,
		install_progress: i,
		import_progress: a,
		importing: o,
		syncing_source_id: s,
		custom_tags: c,
		search_query: l,
		search_category: u,
		search_results: d,
		next_cursor: f,
		searching: p,
		load_installed: m,
		prepare: h,
		load_catalog: g,
		search: _,
		load_more: v,
		lookup: y,
		install_package: b,
		cancel_install: x,
		sync_community_source: S,
		import_csv_or_jsonl: C,
		import_local_package: w,
		cancel_import: T,
		load_custom_tags: E,
		upsert_custom_tag: D,
		delete_custom_tag: O
	};
});
//#endregion
//#region src/ui/stores/use_assets_store.ts
function Ge() {
	return {
		character: [],
		outfit: [],
		lora: [],
		vibe: [],
		workflow: [],
		prompt_tag: [],
		creation: [],
		opening: []
	};
}
function Ke(e, t) {
	let n = new Set(t), r = new Map(e.map((e) => [e.id, e])), i = t.map((e) => r.get(e)).filter((e) => e !== void 0), a = 0, o = [];
	for (let t of e) if (n.has(t.id)) {
		let e = i[a];
		e !== void 0 && (o.push(e), a += 1);
	} else o.push(t);
	for (; a < i.length;) {
		let e = i[a];
		e !== void 0 && o.push(e), a += 1;
	}
	return o;
}
var X = G("assets", () => {
	let e = j("character"), t = j("character"), n = j(Ge()), r = j([]), i = j(null), a = j(null), o = j(ke), s = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), l = T(() => {
		let e = We();
		return {
			character: n.value.character.length,
			outfit: n.value.outfit.length,
			lora: n.value.lora.length,
			vibe: n.value.vibe.length,
			workflow: n.value.workflow.length,
			prompt_preset: r.value.length,
			prompt_tag: n.value.prompt_tag.length,
			vocabulary: e.custom_tags.length
		};
	});
	function u(e) {
		return s.size === 0 ? e : e.filter((e) => !s.has(e.id));
	}
	function d(e) {
		return c.size === 0 ? e : e.filter((e) => !c.has(e.id));
	}
	function f(n) {
		e.value = n, n !== "prompt_preset" && n !== "vocabulary" && (t.value = n);
	}
	function p(n) {
		t.value = n, n !== "creation" && n !== "opening" && (e.value = n);
	}
	function m(e) {
		let t = {};
		for (let n of Object.keys(e)) t[n] = u(e[n]);
		n.value = t;
	}
	function h(e, t) {
		n.value = {
			...n.value,
			[e]: u(t)
		};
	}
	function g(e) {
		if (e.type === "asset_upserted") {
			if (s.has(e.asset.id)) return;
			let t = e.asset.category;
			n.value = {
				...n.value,
				[t]: J(n.value[t], e.asset, (e) => e.id)
			};
		} else {
			let t = e.category;
			n.value = {
				...n.value,
				[t]: n.value[t].filter((t) => t.id !== e.asset_id)
			};
		}
	}
	function _(e) {
		r.value = d(e);
	}
	function v(e) {
		if (e.type === "preset_upserted") {
			if (c.has(e.preset.id)) return;
			r.value = J(r.value, e.preset, (e) => e.id);
		} else r.value = r.value.filter((t) => t.id !== e.preset_id);
	}
	async function y() {
		let e = Q(), t = await e.capabilities.assets.load();
		return e.stopped || m(t), t;
	}
	async function b(e) {
		let t = Q(), n = t.capabilities.assets, r = n.load_category === void 0 ? (await n.load())[e] : await n.load_category(e);
		return t.stopped || h(e, r), r;
	}
	async function x(e, t) {
		let r = Q(), i = await r.capabilities.assets.save(e, t);
		return r.stopped || (n.value = {
			...n.value,
			[e]: J(n.value[e], i, (e) => e.id)
		}), i;
	}
	async function S(e, t, r) {
		let i = Q(), a = await i.capabilities.assets.duplicate(e, t, r);
		return i.stopped || (n.value = {
			...n.value,
			[e]: J(n.value[e], a, (e) => e.id)
		}), a;
	}
	function C(e, t, r) {
		let i = Q(), a = Ue(), o = n.value[e], c = o.findIndex((e) => e.id === t), l = o[c];
		return s.add(t), n.value = {
			...n.value,
			[e]: o.filter((e) => e.id !== t)
		}, a.defer_deletion({
			subject: {
				label: l?.display_name ?? null,
				count: 1
			},
			...r,
			commit: async () => {
				await i.capabilities.assets.remove(e, t), s.delete(t);
			},
			restore: () => {
				s.delete(t);
				let r = n.value[e];
				if (l === void 0 || r.some((e) => e.id === t)) return;
				let i = [...r];
				i.splice(Math.min(c, i.length), 0, l), n.value = {
					...n.value,
					[e]: i
				};
			}
		}), Promise.resolve();
	}
	function w(e, t, r) {
		if (t.length === 0) return Promise.resolve();
		if (t.length === 1 && t[0] !== void 0) return C(e, t[0], r);
		let i = Q(), a = Ue(), o = new Set(t), c = n.value[e];
		for (let e of o) s.add(e);
		return n.value = {
			...n.value,
			[e]: c.filter((e) => !o.has(e.id))
		}, a.defer_deletion({
			subject: {
				label: null,
				count: o.size
			},
			...r,
			commit: async () => {
				await i.capabilities.assets.bulk_remove(e, [...o]);
				for (let e of o) s.delete(e);
			},
			restore: () => {
				for (let e of o) s.delete(e);
				let t = new Set(n.value[e].map((e) => e.id)), r = c.filter((e) => o.has(e.id) && !t.has(e.id));
				if (r.length === 0) return;
				let i = new Map(c.map((e, t) => [e.id, t])), a = [...n.value[e], ...r].sort((e, t) => (i.get(e.id) ?? 2 ** 53 - 1) - (i.get(t.id) ?? 2 ** 53 - 1));
				n.value = {
					...n.value,
					[e]: a
				};
			}
		}), Promise.resolve();
	}
	async function E(e, t) {
		let r = Q(), i = Ke(n.value[e], t), a = i.map((e) => e.id);
		await r.capabilities.assets.reorder(e, a), r.stopped || (n.value = {
			...n.value,
			[e]: i
		});
	}
	async function D(e, t) {
		let n = Q().capabilities.assets;
		return n.store_blob === void 0 ? null : n.store_blob(e, t);
	}
	async function O(e) {
		let t = Q().capabilities.assets;
		return t.read_blob === void 0 ? null : t.read_blob(e);
	}
	async function k() {
		let e = Q(), t = await e.capabilities.prompt_presets.load();
		return e.stopped || _(t), t;
	}
	async function A(e) {
		let t = Q();
		i.value = e;
		let n = await t.capabilities.prompt_presets.load_draft(e);
		return t.stopped ? null : (a.value = n, n);
	}
	function M() {
		i.value = null, a.value = {
			id: null,
			display_name: "",
			group: null,
			fixed_positive_prompt: "",
			fixed_negative_prompt: "",
			replacement_rules: [],
			regex_rules: []
		};
	}
	function N(e) {
		a.value !== null && (a.value = {
			...a.value,
			...e
		});
	}
	function ee(e) {
		let t = Q();
		return Ve(() => o.value, (e) => {
			o.value = e;
		}, async () => {
			let n = await t.capabilities.prompt_presets.save_draft(e);
			return r.value = J(r.value, n, (e) => e.id), a.value = null, n;
		});
	}
	async function te(e, t) {
		let n = Q(), i = await n.capabilities.prompt_presets.duplicate(e, t);
		return n.stopped || (r.value = J(r.value, i, (e) => e.id)), i;
	}
	function P(e, t) {
		return F([e], t);
	}
	function F(e, t) {
		if (e.length === 0) return Promise.resolve();
		let n = Q(), o = Ue(), s = new Set(e), l = r.value, u = s.size === 1 ? l.find((e) => s.has(e.id))?.display_name ?? null : null;
		for (let e of s) c.add(e);
		r.value = l.filter((e) => !s.has(e.id));
		let d = i.value, f = a.value;
		return d !== null && s.has(d) && (i.value = null, a.value = null), o.defer_deletion({
			subject: {
				label: u,
				count: s.size
			},
			...t,
			commit: async () => {
				s.size === 1 && e[0] !== void 0 ? await n.capabilities.prompt_presets.remove(e[0]) : await n.capabilities.prompt_presets.bulk_remove([...s]);
				for (let e of s) c.delete(e);
			},
			restore: () => {
				for (let e of s) c.delete(e);
				let e = new Set(r.value.map((e) => e.id)), t = l.filter((t) => s.has(t.id) && !e.has(t.id));
				if (t.length > 0) {
					let e = new Map(l.map((e, t) => [e.id, t]));
					r.value = [...r.value, ...t].sort((t, n) => (e.get(t.id) ?? 2 ** 53 - 1) - (e.get(n.id) ?? 2 ** 53 - 1));
				}
				d !== null && s.has(d) && (i.value = d, a.value = f);
			}
		}), Promise.resolve();
	}
	function I(e, t) {
		return Q().capabilities.prompt_presets.test_regex(e, t);
	}
	return {
		active_tab: e,
		active_category: t,
		records: n,
		prompt_presets: r,
		selected_preset_id: i,
		preset_draft: a,
		preset_save_command: o,
		category_counts: l,
		set_active_tab: f,
		set_active_category: p,
		set_records: m,
		set_category_records: h,
		apply_asset_event: g,
		set_prompt_presets: _,
		apply_preset_event: v,
		load: y,
		load_category: b,
		save: x,
		duplicate: S,
		remove: C,
		bulk_remove: w,
		reorder: E,
		store_blob: D,
		read_blob: O,
		load_prompt_presets: k,
		select_prompt_preset: A,
		start_new_prompt_preset: M,
		update_prompt_draft: N,
		save_prompt_preset: ee,
		duplicate_prompt_preset: te,
		remove_prompt_preset: P,
		bulk_remove_prompt_presets: F,
		test_prompt_regex: I
	};
}), qe = G("providers", () => {
	let e = j([]), t = j(null), n = j(null), r = j([]), i = j({}), a = j(/* @__PURE__ */ new Set()), o = T(() => {
		let n = Z().settings;
		return n === null ? t.value ?? e.value[0]?.id ?? null : n.active_provider_profile_id;
	}), s = T(() => e.value.find((e) => e.id === o.value) ?? null);
	function c(n) {
		e.value = n, t.value === null && n[0] !== void 0 && (t.value = n[0].id);
	}
	function l(t) {
		e.value = J(e.value, t, (e) => e.id);
	}
	function u(t) {
		t.type === "profile_upserted" ? l(t.profile) : e.value = e.value.filter((e) => e.id !== t.profile_id);
	}
	async function d() {
		let e = Q(), t = await e.capabilities.profiles.load();
		return e.stopped || c(t), t;
	}
	async function f(e) {
		t.value = e, await Z().update({ active_provider_profile_id: e });
	}
	async function p(e) {
		let t = Q(), n = await t.capabilities.profiles.save(e);
		return t.stopped || l(n), s.value === null && await f(n.id), n;
	}
	async function m(e, t) {
		let n = Q(), r = await n.capabilities.profiles.duplicate(e, t);
		return n.stopped || l(r), r;
	}
	async function h(t) {
		let n = Q();
		await n.capabilities.profiles.remove(t);
		let r = e.value.filter((e) => e.id !== t);
		n.stopped || (e.value = r), o.value === t && await f(r[0]?.id ?? null);
	}
	function g(e) {
		return Q().capabilities.profiles.test_connection(e);
	}
	async function _(e) {
		let t = Q(), n = new Set(a.value);
		n.add(e), a.value = n;
		try {
			let n = await t.capabilities.profiles.list_provider_models(e);
			return t.stopped || (i.value = {
				...i.value,
				[e]: n
			}), n;
		} finally {
			let t = new Set(a.value);
			t.delete(e), a.value = t;
		}
	}
	function v(e) {
		return Q().capabilities.profiles.inspect_comfyui(e);
	}
	function y(e) {
		return Q().capabilities.profiles.list_comfyui_workflows(e);
	}
	function b(e, t) {
		return Q().capabilities.profiles.read_comfyui_workflow(e, t);
	}
	async function x(e, t) {
		let n = Q(), r = await n.capabilities.profiles.set_credential(e, t);
		return n.stopped || l(r), r;
	}
	async function S(e) {
		let t = Q(), n = await t.capabilities.profiles.clear_credential(e);
		return t.stopped || l(n), n;
	}
	async function C(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_novelai_defaults(e, t);
		return n.stopped || l(r), r;
	}
	async function w(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_sd_webui_defaults(e, t);
		return n.stopped || l(r), r;
	}
	async function E(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_openai_defaults(e, t);
		return n.stopped || l(r), r;
	}
	async function D(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_google_defaults(e, t);
		return n.stopped || l(r), r;
	}
	async function O(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_prompt_tags(e, t);
		return n.stopped || l(r), r;
	}
	async function k() {
		let e = Q(), t = await e.capabilities.novelai.get_account();
		return e.stopped || (n.value = t), t;
	}
	async function A() {
		let e = Q(), t = await e.capabilities.novelai.load();
		return e.stopped || (r.value = t), t;
	}
	async function M() {
		let e = Q(), t = await e.capabilities.novelai.refresh_models();
		return e.stopped || (r.value = t), t;
	}
	return {
		profiles: e,
		active_profile_id: o,
		active_profile: s,
		novelai_account: n,
		novelai_models: r,
		provider_model_catalogs: i,
		loading_models: a,
		set_profiles: c,
		apply_event: u,
		load: d,
		set_active: f,
		save: p,
		duplicate: m,
		remove: h,
		test_connection: g,
		list_provider_models: _,
		inspect_comfyui: v,
		list_comfyui_workflows: y,
		read_comfyui_workflow: b,
		set_credential: x,
		clear_credential: S,
		save_novelai_defaults: C,
		save_sd_webui_defaults: w,
		save_openai_defaults: E,
		save_google_defaults: D,
		save_prompt_tags: O,
		load_novelai_account: k,
		load_novelai_models: A,
		refresh_novelai_models: M
	};
}), Z = G("settings", () => {
	let e = j(null), t = j({
		state: "unavailable",
		secret_count: 0
	}), n = j(ke), r = j("saved"), i = j(null), a = j([]), o = j(!1), s = Promise.resolve(null);
	function c(n) {
		e.value = n.settings, t.value = n.browser_secret_vault;
	}
	function l(t) {
		e.value = t.settings;
	}
	async function u() {
		let e = await Q().capabilities.settings.load();
		return c(e), e;
	}
	async function d(t) {
		let n = Q(), r = await n.capabilities.settings.update(t);
		if (t.credential_storage_mode === void 0) return e.value = r, r;
		let [i, a] = await Promise.all([n.capabilities.settings.load(), n.capabilities.profiles.load()]);
		return c(i), qe().set_profiles(a), i.settings;
	}
	function f(e) {
		let t = s.then(async () => {
			r.value = "saving", i.value = null, n.value = { status: "pending" };
			try {
				let t = await d(e);
				return r.value = "saved", n.value = {
					status: "success",
					result: t
				}, t;
			} catch (e) {
				let t = Fe(e, Ne);
				return r.value = "error", i.value = t, n.value = {
					status: "error",
					failure: t
				}, null;
			}
		});
		return s = t, t;
	}
	function p(t) {
		return e.value === null ? Promise.resolve(null) : f({ ui: {
			...e.value.ui,
			...t
		} });
	}
	function m(t) {
		return e.value === null ? Promise.resolve(null) : f({ illustration: {
			...e.value.illustration,
			...t
		} });
	}
	function h(t) {
		return e.value === null ? Promise.resolve(null) : f({ translation: {
			...e.value.translation,
			...t
		} });
	}
	function g(t) {
		return e.value === null ? Promise.resolve(null) : f({ world_info_overrides: {
			...e.value.world_info_overrides,
			...t
		} });
	}
	function _(t) {
		return e.value === null ? Promise.resolve(null) : f({ vocabulary_remote: {
			...e.value.vocabulary_remote,
			...t
		} });
	}
	async function v() {
		let e = await Q().capabilities.settings.list_worldbooks();
		return a.value = e, e;
	}
	function y(e) {
		return Q().capabilities.settings.set_analysis_key(e);
	}
	function b() {
		return Q().capabilities.settings.clear_analysis_key();
	}
	function x(e) {
		return Q().capabilities.settings.set_deepl_key(e);
	}
	function S() {
		return Q().capabilities.settings.clear_deepl_key();
	}
	async function C(e) {
		let n = Q(), r = await n.capabilities.settings.initialize_browser_secret_vault(e);
		n.stopped || (t.value = r);
	}
	async function w(e) {
		let n = Q(), r = await n.capabilities.settings.unlock_browser_secret_vault(e);
		n.stopped || (t.value = r);
	}
	async function T() {
		let e = Q(), n = await e.capabilities.settings.lock_browser_secret_vault();
		e.stopped || (t.value = n);
	}
	async function E() {
		let e = Q(), n = await e.capabilities.settings.reset_browser_secret_vault();
		e.stopped || (t.value = n);
	}
	function D(e) {
		return Q().capabilities.settings.set_vocabulary_token(e);
	}
	function O() {
		return Q().capabilities.settings.clear_vocabulary_token();
	}
	function k(e, t) {
		return Q().capabilities.settings.import_vocabulary_package(e, t);
	}
	function A() {
		Q().capabilities.settings.cancel_vocabulary_import();
	}
	async function M() {
		o.value = !0;
		try {
			return await Q().capabilities.settings.export_archive();
		} finally {
			o.value = !1;
		}
	}
	async function N(e) {
		let t = Q();
		o.value = !0;
		try {
			await t.capabilities.settings.import_archive(e), await t.reload_stored_slices({ silent: !0 });
		} finally {
			o.value = !1;
		}
	}
	return {
		settings: e,
		browser_secret_vault: t,
		update_command: n,
		save_status: r,
		save_error: i,
		worldbooks: a,
		archiving: o,
		apply_snapshot: c,
		apply_event: l,
		load: u,
		update: f,
		update_ui: p,
		update_illustration: m,
		update_translation: h,
		update_world_info_overrides: g,
		update_vocabulary_remote: _,
		list_worldbooks: v,
		set_analysis_key: y,
		clear_analysis_key: b,
		set_deepl_key: x,
		clear_deepl_key: S,
		initialize_browser_secret_vault: C,
		unlock_browser_secret_vault: w,
		lock_browser_secret_vault: T,
		reset_browser_secret_vault: E,
		set_vocabulary_token: D,
		clear_vocabulary_token: O,
		import_vocabulary_package: k,
		cancel_vocabulary_import: A,
		export_archive: M,
		import_archive: N
	};
}), Je = {
	width: 1240,
	height: 820,
	maximized: !1
}, Ye = 2560, Xe = 1600;
function Ze(e, t, n) {
	return Math.min(n, Math.max(t, Math.round(e)));
}
function Qe(e) {
	return {
		width: Ze(e.width, 640, Ye),
		height: Ze(e.height, 480, Xe),
		maximized: e.maximized
	};
}
var $e = G("shell", () => {
	let e = j(!1), t = j("settings"), n = j("illustration"), r = j(null), i = j("light"), a = j(null), o = j(null), s = j(null), c = j(null), l = j(null), u = j({ ...Je }), d = j(!1), f = j(364), p = j(null), m = j(/* @__PURE__ */ new Set()), h = j(/* @__PURE__ */ new Map()), g = j([]), _ = T(() => {
		let e = Z();
		return a.value ?? e.settings?.ui.color_mode ?? "system";
	}), v = T(() => _.value === "system" ? i.value : _.value), y = T(() => {
		let e = Z();
		return o.value ?? e.settings?.ui.mood ?? "atelier";
	}), b = T(() => {
		let e = Z();
		return s.value ?? e.settings?.ui.radius ?? "soft";
	}), x = T(() => {
		let e = Z();
		return c.value ?? e.settings?.ui.density ?? "comfortable";
	}), S = T(() => {
		let e = Z();
		return l.value ?? e.settings?.ui.rail ?? "floating";
	}), C = T(() => !d.value), w = T(() => Be(g.value));
	function E() {
		e.value = !0;
	}
	function D() {
		e.value = !1;
	}
	function O() {
		e.value = !e.value;
	}
	function k(e) {
		i.value = e;
	}
	function A(e) {
		let t = e.ui;
		a.value = null, o.value = null, s.value = null, c.value = null, l.value = null, f.value = Ze(t.inspector_width, 240, 720), t.window_bounds !== null && (u.value = Qe(t.window_bounds));
	}
	function M(e) {
		let t = Z(), n = t.settings?.ui;
		n !== void 0 && t.update({ ui: {
			...n,
			...e
		} });
	}
	function N(e) {
		a.value = e, M({ color_mode: e });
	}
	function ee() {
		N(v.value === "dark" ? "light" : "dark");
	}
	function te(e) {
		o.value = e, M({ mood: e });
	}
	function P() {
		te(Ae[(Ae.indexOf(y.value) + 1) % Ae.length] ?? "atelier");
	}
	function F(e) {
		s.value = e, M({ radius: e });
	}
	function I(e) {
		c.value = e, M({ density: e });
	}
	function ne(e) {
		l.value = e, M({ rail: e });
	}
	function re(e) {
		t.value = e;
	}
	function ie(e) {
		let i = je(e);
		t.value = i.route, i.route === "settings" ? (n.value = i.settings_section, r.value = i.settings_anchor) : i.library_category !== null && X().set_active_tab(i.library_category);
	}
	function L() {
		r.value = null;
	}
	function R(e, t = !0) {
		let n = Qe(e);
		u.value = n, t && M({ window_bounds: n });
	}
	function ae() {
		R({
			...u.value,
			maximized: !u.value.maximized
		}, !0);
	}
	let z = null;
	function B(e, t = !0) {
		let n = Ze(e, 240, 720);
		f.value = n, t && (z !== null && clearTimeout(z), z = setTimeout(() => {
			z = null, M({ inspector_width: n });
		}, 300));
	}
	function V(e, t = !1) {
		d.value = !e, t && M({ inspector_collapsed: e });
	}
	function H(e) {
		e !== void 0 && (p.value = e), d.value = !0;
	}
	function oe() {
		d.value = !1;
	}
	function se(e) {
		p.value = e, d.value = e !== null;
	}
	function ce(e, t) {
		let n = new Set(m.value);
		t ? n.add(e) : n.delete(e), m.value = n;
	}
	function le(e, t) {
		let n = new Map(h.value);
		t === null ? n.delete(e) : n.set(e, t), h.value = n;
	}
	function ue(e) {
		g.value = e;
	}
	function de(e) {
		g.value = e.type === "job_updated" ? J(g.value, e.job, (e) => e.job_id) : g.value.filter((t) => t.job_id !== e.job_id);
	}
	async function fe() {
		let e = Q(), t = g.value.filter((e) => e.state === "failed");
		await e.capabilities.generation.dismiss(t.map((e) => e.job_id));
	}
	async function pe(e) {
		let t = await Q().capabilities.generation.cancel(e);
		return de({
			type: "job_updated",
			job: t
		}), t;
	}
	async function U(e) {
		let t = await Q().capabilities.generation.retry(e);
		return de({
			type: "job_updated",
			job: t
		}), t;
	}
	return {
		studio_open: e,
		route: t,
		settings_section: n,
		settings_anchor: r,
		system_color_mode: i,
		color_mode_preference: _,
		color_mode: v,
		mood: y,
		radius: b,
		density: x,
		rail: S,
		window_bounds: u,
		inspector_open: d,
		inspector_collapsed: C,
		inspector_width: f,
		inspector_selection: p,
		loading: m,
		failures: h,
		jobs: g,
		tasks: w,
		open_studio: E,
		close_studio: D,
		toggle_studio: O,
		set_system_color_mode: k,
		hydrate_from_settings: A,
		set_color_mode: N,
		toggle_color_mode: ee,
		set_mood: te,
		cycle_mood: P,
		set_radius: F,
		set_density: I,
		set_rail: ne,
		set_route: re,
		set_settings_section: ie,
		clear_settings_anchor: L,
		set_window_bounds: R,
		toggle_maximized: ae,
		set_inspector_width: B,
		set_inspector_collapsed: V,
		open_inspector: H,
		close_inspector: oe,
		select_inspector_record: se,
		set_loading: ce,
		set_failure: le,
		set_jobs: ue,
		apply_generation_event: de,
		dismiss_failed_tasks: fe,
		cancel_job: pe,
		retry_job: U
	};
}), et = 864e5;
function tt(e) {
	switch (e) {
		case "all": return null;
		case "today": return (/* @__PURE__ */ new Date(Date.now() - et)).toISOString();
		case "week": return (/* @__PURE__ */ new Date(Date.now() - 7 * et)).toISOString();
		case "month": return (/* @__PURE__ */ new Date(Date.now() - 30 * et)).toISOString();
	}
}
function nt(e) {
	return e.detached_from_message || e.quarantined && !e.corrupted;
}
function rt(e, t) {
	let n = t.trim().toLowerCase();
	return n === "" || [
		e.id,
		e.provider_id,
		e.note,
		e.positive_prompt,
		e.negative_prompt,
		e.model_id,
		e.seed,
		e.sampler,
		...e.tags
	].some((e) => typeof e == "string" && e.toLowerCase().includes(n));
}
var it = G("gallery", () => {
	let e = j([]), t = j(null), n = j(null), r = j(null), i = j(/* @__PURE__ */ new Set()), a = j(""), o = j("all"), s = j("all"), c = j("all"), l = /* @__PURE__ */ new Set(), u = T(() => e.value.find((e) => e.id === t.value) ?? null), d = T(() => e.value.find((e) => e.id === n.value) ?? null), f = T(() => [...new Set(e.value.map((e) => e.provider_id))]), p = T(() => {
		let t = tt(s.value);
		return e.value.filter((e) => o.value !== "all" && e.provider_id !== o.value || c.value === "pinned" && !e.pinned || c.value === "detached" && !nt(e) || c.value === "corrupted" && !e.corrupted || t !== null && e.created_at < t ? !1 : rt(e, a.value));
	});
	function m(t) {
		e.value = l.size === 0 ? t : t.filter((e) => !l.has(e.id));
	}
	function h(a) {
		if (a.type === "record_upserted") {
			if (l.has(a.record.id)) return;
			e.value = J(e.value, a.record, (e) => e.id);
		} else if (e.value = e.value.filter((e) => e.id !== a.record_id), t.value === a.record_id && (t.value = null), n.value === a.record_id && (n.value = null), r.value === a.record_id && (r.value = null), i.value.has(a.record_id)) {
			let e = new Set(i.value);
			e.delete(a.record_id), i.value = e;
		}
	}
	async function g() {
		let e = Q(), t = await e.capabilities.gallery.load();
		return e.stopped || m(t), t;
	}
	function _(e, n = !0) {
		t.value = e, n && $e().select_inspector_record(e === null ? null : {
			kind: "gallery_record",
			record_id: e
		});
	}
	function v(e) {
		n.value = e;
	}
	function y() {
		n.value = null;
	}
	function b(e) {
		r.value = e;
	}
	function x() {
		r.value = null;
	}
	function S(e) {
		let t = new Set(i.value);
		t.has(e) ? t.delete(e) : t.add(e), i.value = t;
	}
	function C(e, t) {
		let n = t === "replace" ? /* @__PURE__ */ new Set() : new Set(i.value);
		for (let t of e) n.add(t);
		i.value = n;
	}
	function w() {
		let e = p.value, t = e.length > 0 && e.every((e) => i.value.has(e.id)), n = new Set(i.value);
		for (let r of e) t ? n.delete(r.id) : n.add(r.id);
		i.value = n;
	}
	function E() {
		i.value = /* @__PURE__ */ new Set();
	}
	function D() {
		a.value = "", o.value = "all", s.value = "all", c.value = "all";
	}
	function O(e) {
		return Q().capabilities.gallery.read_bytes(e);
	}
	function k(e) {
		return Q().capabilities.gallery.read_thumbnail(e);
	}
	function A(e) {
		return Q().capabilities.gallery.reveal_source(e);
	}
	async function M(t, n) {
		let r = Q();
		await r.capabilities.gallery.pin(t, n), r.stopped || (e.value = e.value.map((e) => e.id === t ? {
			...e,
			pinned: n
		} : e));
	}
	async function N(t) {
		let n = Q();
		await n.capabilities.gallery.detach_from_message(t), n.stopped || (e.value = e.value.map((e) => e.id === t ? {
			...e,
			detached_from_message: !0,
			quarantined: !0
		} : e));
	}
	async function ee(e) {
		for (let t of e) await N(t);
	}
	async function te(t) {
		let n = Q(), r = await n.capabilities.gallery.import_image(t);
		return n.stopped || (e.value = J(e.value, r, (e) => e.id), Y().refresh()), r;
	}
	async function P(t, n) {
		let r = Q(), i = await r.capabilities.gallery.update_metadata(t, n);
		return r.stopped || (e.value = J(e.value, i, (e) => e.id)), i;
	}
	async function F(t, n) {
		let r = n.trim();
		if (r === "") return null;
		let i = e.value.find((e) => e.id === t);
		return i === void 0 ? null : i.tags.includes(r) ? i : P(t, { tags: [...i.tags, r] });
	}
	async function I(t, n) {
		let r = e.value.find((e) => e.id === t);
		return r === void 0 ? null : P(t, { tags: r.tags.filter((e) => e !== n) });
	}
	async function ne(e, t) {
		let n = t.trim();
		if (n !== "") for (let t of e) await F(t, n);
	}
	function re(a, o, s) {
		if (a.length === 0) return Promise.resolve();
		let c = Ue(), u = $e(), d = new Set(a), f = e.value;
		for (let e of d) l.add(e);
		if (e.value = f.filter((e) => !d.has(e.id)), t.value !== null && d.has(t.value) && (t.value = null, u.select_inspector_record(null)), n.value !== null && d.has(n.value) && (n.value = null), r.value !== null && d.has(r.value) && (r.value = null), i.value.size > 0) {
			let e = new Set(i.value);
			for (let t of d) e.delete(t);
			i.value = e;
		}
		return c.defer_deletion({
			subject: {
				label: null,
				count: d.size
			},
			...s,
			commit: async () => {
				await o();
				for (let e of d) l.delete(e);
				Y().refresh();
			},
			restore: () => {
				for (let e of d) l.delete(e);
				let t = new Set(e.value.map((e) => e.id)), n = f.filter((e) => d.has(e.id) && !t.has(e.id));
				if (n.length === 0) return;
				let r = new Map(f.map((e, t) => [e.id, t]));
				e.value = [...e.value, ...n].sort((e, t) => (r.get(e.id) ?? 2 ** 53 - 1) - (r.get(t.id) ?? 2 ** 53 - 1));
			}
		}), Promise.resolve();
	}
	function ie(e, t) {
		let n = Q();
		return re([e], () => n.capabilities.gallery.delete_record(e), t);
	}
	function L(e, t) {
		let n = Q();
		return re(e, () => n.capabilities.gallery.bulk_delete(e), t);
	}
	return {
		records: e,
		selected_record_id: t,
		selected_record: u,
		preview_record_id: n,
		preview_record: d,
		quick_edit_record_id: r,
		checked_ids: i,
		search_query: a,
		provider_filter: o,
		time_filter: s,
		status_filter: c,
		available_providers: f,
		filtered_records: p,
		set_records: m,
		apply_event: h,
		load: g,
		select_record: _,
		open_preview: v,
		close_preview: y,
		open_quick_edit: b,
		close_quick_edit: x,
		toggle_checked: S,
		set_checked: C,
		toggle_select_all_visible: w,
		clear_checked: E,
		reset_filters: D,
		read_bytes: O,
		read_thumbnail: k,
		reveal_source: A,
		pin: M,
		detach_from_message: N,
		bulk_detach: ee,
		import_image: te,
		update_metadata: P,
		add_tag: F,
		remove_tag: I,
		bulk_add_tag: ne,
		delete_record: ie,
		bulk_delete: L
	};
}), Q = G("studio_runtime", () => {
	let e = D(_(Oe())), t = j(!1), n = j(!1), r = [];
	function i(t) {
		e.value = _(t);
	}
	function a(e, t, r, i = !1) {
		let a = $e();
		return i || a.set_loading(e, !0), t().then((t) => {
			n.value || (r(t), a.set_failure(e, null));
		}).catch((t) => {
			n.value || a.set_failure(e, Fe(t, Me));
		}).finally(() => {
			i || a.set_loading(e, !1);
		});
	}
	function o(t = {}) {
		let n = t.silent ?? !1, r = e.value, i = $e(), o = qe(), s = X(), c = it();
		return [
			a("generation", () => r.generation.load(), (e) => {
				i.set_jobs(e);
			}, n),
			a("profiles", () => r.profiles.load(), (e) => {
				o.set_profiles(e);
			}, n),
			a("prompt_presets", () => r.prompt_presets.load(), (e) => {
				s.set_prompt_presets(e);
			}, n),
			a("assets", () => r.assets.load(), (e) => {
				s.set_records(e);
			}, n),
			a("gallery", () => r.gallery.load(), (e) => {
				c.set_records(e);
			}, n)
		];
	}
	async function s(t = {}) {
		let n = t.silent ?? !0, r = e.value, i = Z(), s = Y();
		await Promise.allSettled([
			...o({ silent: n }),
			a("settings", () => r.settings.load(), (e) => {
				i.apply_snapshot(e);
			}, n),
			a("diagnostics", () => r.diagnostics.refresh(), (e) => {
				s.set_snapshot(e);
			}, n)
		]);
	}
	async function c(s) {
		if (s !== void 0 && i(s), t.value && !n.value) return;
		n.value = !1, t.value = !0;
		let c = e.value, l = $e(), u = qe(), d = X(), f = it(), p = Y(), m = Z();
		r = [
			c.generation.subscribe((e) => {
				n.value || l.apply_generation_event(e);
			}),
			c.profiles.subscribe((e) => {
				n.value || u.apply_event(e);
			}),
			c.prompt_presets.subscribe((e) => {
				n.value || d.apply_preset_event(e);
			}),
			c.assets.subscribe((e) => {
				n.value || d.apply_asset_event(e);
			}),
			c.gallery.subscribe((e) => {
				n.value || f.apply_event(e);
			}),
			c.diagnostics.subscribe((e) => {
				n.value || p.apply_event(e);
			}),
			c.settings.subscribe((e) => {
				n.value || m.apply_event(e);
			})
		], await Promise.allSettled([
			...o({ silent: !1 }),
			a("diagnostics", () => c.diagnostics.load(), (e) => {
				p.set_snapshot(e);
			}),
			a("settings", () => c.settings.load(), (e) => {
				m.apply_snapshot(e), l.hydrate_from_settings(e.settings);
			})
		]);
	}
	async function l() {
		let e = Ue().flush_pending_deletions();
		n.value = !0, t.value = !1;
		let i = [];
		for (let e of [...r].reverse()) try {
			e();
		} catch (e) {
			i.push(e);
		}
		if (r = [], i.length > 0) throw await e.catch(() => void 0), AggregateError(i, "Studio runtime cleanup failed");
		await e;
	}
	return {
		capabilities: e,
		started: t,
		stopped: n,
		bind: i,
		load_slice: a,
		reload_stored_slices: s,
		start: c,
		stop: l
	};
}), at = a({
	name: o(),
	prompt: o(),
	negative_prompt: o(),
	center: a({
		x: n().min(0).max(1),
		y: n().min(0).max(1)
	}).optional()
}), ot = a({
	id: o().min(1),
	enabled: l(),
	scene: o(),
	excerpt: o(),
	characters: s(o()),
	size: a({
		width: n().int().positive(),
		height: n().int().positive()
	}),
	positive_prompt: o(),
	negative_prompt: o(),
	character_prompts: s(at),
	image_ids: s(o()),
	active_image_id: o().nullable(),
	last_error: o().nullable()
}), st = a({
	display_name: o(),
	kind: u([
		"story",
		"prompt",
		"strip"
	]),
	created_at: o(),
	story: o().default(""),
	worldbooks: s(o()).default([]),
	chat_id: o().nullable().default(null),
	from_message: n().int().nullable().default(null),
	to_message: n().int().nullable().default(null),
	style: u(["strip", "default"]).default("strip"),
	scenes: s(ot)
});
function ct(e) {
	let t = st.safeParse(e.payload);
	return t.success ? {
		...t.data,
		id: e.id
	} : null;
}
function lt(e) {
	let { id: t, ...n } = e;
	return st.parse(JSON.parse(JSON.stringify(n)));
}
//#endregion
//#region src/ui/stores/use_creation_store.ts
var ut = 600, dt = G("creation", () => {
	let e = S(/* @__PURE__ */ new Map()), t = S(/* @__PURE__ */ new Set()), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = j(null), a = j(!1), o = j(null), s = T(() => {
		let t = X().records.creation.map((t) => e.get(t.id) ?? ct(t)).filter((e) => e !== null);
		for (let n of e.values()) t.some((e) => e.id === n.id) || t.push(n);
		return t.sort((e, t) => t.created_at.localeCompare(e.created_at));
	}), c = T(() => s.value.find((e) => e.id === i.value) ?? null), l = T(() => t.size);
	function u() {
		return Z().settings?.illustration.strip ?? f;
	}
	function d(t) {
		let n = e.get(t);
		if (n !== void 0) return n;
		let r = X().records.creation.find((e) => e.id === t), i = r === void 0 ? null : ct(r);
		return i === null ? null : (e.set(t, i), e.get(t) ?? null);
	}
	function p(e) {
		i.value = e, o.value = null;
	}
	function m(t) {
		let i = r.get(t);
		i !== void 0 && (clearTimeout(i), r.delete(t));
		let a = X(), s = (n.get(t) ?? Promise.resolve()).then(async () => {
			let n = e.get(t);
			if (n === void 0) return;
			let r = lt(n);
			await a.save("creation", {
				id: t,
				category: "creation",
				record_key: t,
				display_name: r.display_name,
				payload: r
			});
		}).catch((e) => {
			o.value = e instanceof Error ? e.message : String(e);
		});
		return n.set(t, s), s;
	}
	async function h(t) {
		e.set(t.id, t), await m(t.id);
	}
	async function g(e, t) {
		let n = d(e);
		if (n === null) return null;
		let r = {
			...lt(n),
			id: crypto.randomUUID(),
			display_name: t ?? `${n.display_name} Copy`,
			created_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		return await h(r), r;
	}
	function _(e, t, n = { debounce: !1 }) {
		let i = d(e);
		if (i === null) return;
		if (t(i), !n.debounce) {
			m(e);
			return;
		}
		let a = r.get(e);
		a !== void 0 && clearTimeout(a), r.set(e, setTimeout(() => {
			m(e);
		}, ut));
	}
	async function v(t) {
		let a = r.get(t);
		a !== void 0 && (clearTimeout(a), r.delete(t)), await n.get(t), e.delete(t), n.delete(t), i.value === t && (i.value = null), await X().remove("creation", t);
	}
	async function y(e, t, n, r) {
		a.value = !0, o.value = null;
		try {
			return await e.plan_story(t, n, r);
		} catch (e) {
			throw o.value = e instanceof Error ? e.message : String(e), e;
		} finally {
			a.value = !1;
		}
	}
	async function b(e, t, n, r) {
		a.value = !0, o.value = null;
		try {
			return await e.plan_strip(t, n, r);
		} catch (e) {
			throw o.value = e instanceof Error ? e.message : String(e), e;
		} finally {
			a.value = !1;
		}
	}
	async function x(e, n, r) {
		let i = r.filter((e) => !t.has(e));
		for (let e of i) t.add(e);
		for (let r of i) {
			let i = d(n), a = i?.scenes.find((e) => e.id === r);
			if (i === null || a === void 0) {
				t.delete(r);
				continue;
			}
			let o = i.kind === "strip" ? {
				settings: u(),
				style: i.style
			} : null, s = null, c = null;
			try {
				s = await e.generate(te(a, o));
			} catch (e) {
				c = e instanceof Error ? e.message : String(e);
			}
			t.delete(r), _(n, (e) => {
				let t = e.scenes.find((e) => e.id === r);
				t !== void 0 && (s !== null && (t.image_ids.push(s), t.active_image_id = s), t.last_error = c);
			});
		}
	}
	async function C() {
		let e = [...r.keys()];
		await Promise.all(e.map((e) => m(e))), await Promise.all(n.values());
	}
	return {
		list: s,
		selected_id: i,
		selected: c,
		pending_scenes: t,
		pending: t,
		active_queue_count: l,
		planning: a,
		last_error: o,
		get: d,
		select: p,
		add: h,
		duplicate: g,
		edit: _,
		remove: v,
		plan_story: y,
		plan_strip: b,
		generate: x,
		flush_all: C
	};
}), ft = a({
	id: o().min(1),
	name: o().max(40),
	instruction: o().max(2e3),
	max_rounds: n().int().min(0).max(3),
	output: u(["entries", "message"])
}), pt = a({
	label: o().trim().min(1).max(80),
	detail: o().max(240)
}), mt = a({
	text: o().trim().min(1).max(240),
	why: o().max(240),
	multiple: l(),
	options: s(pt).min(2).max(5)
}), ht = a({
	question: mt,
	selected: s(o()),
	other: o()
}), gt = a({
	id: o().min(1),
	title: o().trim().min(1).max(120),
	constant: l(),
	keys: s(o().trim().min(1).max(80)).max(12),
	content: o().max(8e3)
}), _t = a({
	speaker: o().trim().min(1).max(80),
	text: o().min(1).max(2e4)
}), vt = a({
	status: u([
		"pending",
		"asking",
		"done",
		"stale"
	]),
	answers: s(ht),
	question: mt.nullable(),
	entries: s(gt),
	message: _t.nullable()
}), yt = t("kind", [
	a({ kind: c("analysis") }),
	a({ kind: c("current") }),
	a({
		kind: c("proxy_preset"),
		proxy_preset: o().min(1)
	})
]), bt = a({
	entry_id: o().min(1),
	uid: n().int(),
	name: o(),
	constant: l(),
	keys: s(o()),
	content: o()
}), xt = a({
	name: o(),
	description: o(),
	personality: o(),
	scenario: o(),
	first_message: o()
}), St = a({
	kind: c("draft"),
	display_name: o(),
	created_at: o(),
	description: o().max(4e3),
	template_name: o(),
	steps: s(ft).min(1).max(12),
	states: s(vt),
	current: n().int().min(0),
	started: l(),
	connection: yt,
	preset_name: o().min(1),
	worldbooks: s(o()).max(20),
	card: xt.nullable().default(null),
	use_greeting: l().default(!1),
	written: i(o(), s(bt)).default({})
}), Ct = a({
	kind: c("template"),
	display_name: o().max(60),
	created_at: o(),
	steps: s(ft).min(1).max(12)
}), wt = "builtin-default", Tt = [
	"genre",
	"world",
	"cast",
	"rules",
	"opening"
];
function Et(e, t) {
	let n = {
		genre: 2,
		world: 3,
		cast: 3,
		rules: 2,
		opening: 1
	};
	return {
		id: wt,
		builtin: !0,
		kind: "template",
		display_name: t,
		created_at: "1970-01-01T00:00:00.000Z",
		steps: Tt.map((t) => ({
			id: t,
			...e(t),
			max_rounds: n[t],
			output: t === "opening" ? "message" : "entries"
		}))
	};
}
function Dt() {
	return {
		status: "pending",
		answers: [],
		question: null,
		entries: [],
		message: null
	};
}
function Ot(e, t) {
	e.states.forEach((e, n) => {
		n > t && (e.status === "done" || e.status === "stale") && (e.status = "stale");
	});
}
function kt(e, t) {
	e.description = t, Ot(e, -1);
}
function At(e) {
	let t = St.safeParse(e.payload);
	if (!t.success) return null;
	let n = t.data;
	for (; n.states.length < n.steps.length;) n.states.push(Dt());
	return n.states.length = n.steps.length, {
		...n,
		current: Math.min(n.current, n.steps.length - 1),
		id: e.id
	};
}
function jt(e) {
	let t = Ct.safeParse(e.payload);
	return t.success ? {
		...t.data,
		id: e.id,
		builtin: !1
	} : null;
}
function Mt(e) {
	return JSON.parse(JSON.stringify(e));
}
//#endregion
//#region src/modules/opening/opening_requests.ts
var $ = { type: "string" }, Nt = {
	type: "object",
	properties: {
		text: $,
		why: $,
		multiple: { type: "boolean" },
		options: {
			type: "array",
			items: {
				type: "object",
				properties: {
					label: $,
					detail: $
				},
				required: ["label", "detail"],
				additionalProperties: !1
			}
		}
	},
	required: [
		"text",
		"why",
		"multiple",
		"options"
	],
	additionalProperties: !1
}, Pt = {
	type: "object",
	properties: {
		title: $,
		constant: { type: "boolean" },
		keys: {
			type: "array",
			items: $
		},
		content: $
	},
	required: [
		"title",
		"constant",
		"keys",
		"content"
	],
	additionalProperties: !1
}, Ft = {
	name: "tavern_canvas_opening_entries",
	value: {
		type: "object",
		properties: { entries: {
			type: "array",
			items: Pt
		} },
		required: ["entries"],
		additionalProperties: !1
	}
}, It = {
	name: "tavern_canvas_opening_entry",
	value: {
		type: "object",
		properties: { entry: Pt },
		required: ["entry"],
		additionalProperties: !1
	}
}, Lt = {
	name: "tavern_canvas_opening_message",
	value: {
		type: "object",
		properties: {
			speaker: $,
			text: $
		},
		required: ["speaker", "text"],
		additionalProperties: !1
	}
}, Rt = [
	"[Inkwell opening builder]",
	"You help the user build the opening of a roleplay story one step at a time: its world, characters, rules and first scene.",
	"Write every value in the language of the user's description.",
	"The user's own character is {{user}}. Refer to them only as {{user}} and never decide their appearance, personality or past.",
	"Keep everything consistent with what is settled below and with any world info you were given."
];
function zt(e) {
	let t = [...e.selected, ...e.other.trim() === "" ? [] : [e.other.trim()]];
	return `- Q: ${e.question.text}\n  A: ${t.length === 0 ? "(left to you)" : t.join("; ")}`;
}
function Bt(e) {
	let t = e.constant ? "always active" : `keys: ${e.keys.join(", ")}`;
	return `- ${e.title} (${t}): ${e.content}`;
}
function Vt(e, t) {
	let n = [];
	return e.steps.slice(0, t).forEach((t, r) => {
		let i = e.states[r];
		i === void 0 || i.status !== "done" && i.status !== "stale" || (n.push(`## ${t.name}`), n.push(...i.entries.map(Bt)), i.message !== null && n.push(`- Opening message by ${i.message.speaker}: ${i.message.text}`));
	}), n.length === 0 ? ["(nothing yet)"] : n;
}
function Ht(e) {
	let { card: t } = e;
	if (t === null) return [];
	let n = (e, t) => t.trim() === "" ? [] : [`${e}: ${t.trim()}`], r = e.use_greeting && t.first_message.trim() !== "" ? [
		"",
		"The card's first message, which also describes the world:",
		t.first_message.trim()
	] : [];
	return [
		"",
		`Character card of ${t.name} (background; keep everything consistent with it):`,
		...n("Description", t.description),
		...n("Personality", t.personality),
		...n("Scenario", t.scenario),
		...r
	];
}
function Ut(e, t) {
	let n = e.steps[t], r = e.states[t];
	if (n === void 0 || r === void 0) throw RangeError(`The draft has no step ${String(t)}`);
	return [
		...Rt,
		"",
		"The user's description:",
		e.description.trim(),
		...Ht(e),
		"",
		"Settled so far:",
		...Vt(e, t),
		"",
		`Current step: ${n.name}`,
		`What this step settles: ${n.instruction}`,
		"",
		"Answers given in this step:",
		...r.answers.length === 0 ? ["(none)"] : r.answers.map(zt)
	];
}
function Wt(e) {
	let { card: t } = e;
	return [
		e.description,
		...t === null ? [] : [t.description, t.scenario],
		...t !== null && e.use_greeting ? [t.first_message] : [],
		...e.states.flatMap((e) => [...e.answers.flatMap((e) => [...e.selected, e.other]), ...e.entries.map((e) => `${e.title} ${e.content}`)])
	].join("\n");
}
function Gt(e, t, n, r) {
	for (let r of ee(e, t)) {
		let e;
		try {
			e = JSON.parse(r);
		} catch {
			continue;
		}
		let t = n.safeParse(e);
		if (t.success) return t.data;
	}
	throw new M(`The reply contains no ${r} JSON object`, e);
}
var Kt = r((e) => typeof e == "object" && e && "options" in e && Array.isArray(e.options) ? {
	...e,
	options: e.options.slice(0, 5)
} : e, mt), qt = a({
	title: o().trim().min(1).max(120),
	constant: l(),
	keys: s(o()).transform((e) => [...new Set(e.map((e) => e.trim()).filter((e) => e !== ""))].slice(0, 12)),
	content: o().trim().min(1).max(8e3)
}), Jt = 30;
function Yt(e) {
	return {
		id: crypto.randomUUID(),
		...e,
		keys: e.constant ? [] : e.keys
	};
}
function Xt(e, t) {
	let n = e.slice(0, Jt).flatMap((e) => {
		let t = qt.safeParse(e);
		return t.success ? [Yt(t.data)] : [];
	});
	if (n.length === 0) throw new M("The reply contains no valid entry", t);
	return {
		entries: n,
		dropped: e.length - n.length
	};
}
function Zt(e, t) {
	return e.filter((e) => e.name === t).flatMap((e) => {
		try {
			return [JSON.parse(e.arguments)];
		} catch {
			return [null];
		}
	});
}
var Qt = [
	"- One entry per distinct thing: the world overview, each faction, each place, each character, each group of rules.",
	"- title: '<kind>｜<name>', both in the language of the description, for example a faction, a place or a character.",
	"- constant: true only for what must always be in context: the world overview, hard rules of the world, narration and style requirements, content boundaries. Otherwise false.",
	"- keys: when constant is false, 1 to 5 words or names that appear in the story whenever this entry matters; [] when constant is true.",
	"- content: self-contained prose a storyteller can rely on, without referring to other entries by number."
], $t = [
	"The opening message is the first message of the roleplay, sent by the character who meets {{user}} first.",
	"- speaker: that character's name.",
	"- text: the whole message, following the narration person, style and length settled above, ending at a moment {{user}} can answer. Do not speak or act for {{user}}."
], en = ["Ask only about a choice that changes what this step writes and that the description and the answers leave open. Never ask about anything already settled.", "A question has the question text, a one-sentence reason it matters (why), and 3 or 4 options, each a short label with a one-sentence detail. Set multiple to true only when several options can hold at once. Do not add an 'other' option; the user can always type their own."], tn = "ask_question", nn = "add_entry", rn = a({ entries: s(e()).min(1) });
function an(e, t) {
	let n = [
		...Ut(e, t),
		"",
		"Now write this step's result as world book entries.",
		...Qt
	], r = (e) => Xt(Gt(e, "entries", rn, "entries").entries, e);
	return {
		user_input: [...n, "Reply with only a JSON object of the form {\"entries\": [...]}."].join("\n"),
		json_schema: Ft,
		parse: r,
		tools: {
			tools: [{
				name: nn,
				description: "Add one world book entry.",
				parameters: Pt
			}],
			choice: "required",
			user_input: [...n, `Call ${nn} once for each entry, all in this reply.`].join("\n"),
			parse: (e, t) => {
				let n = Zt(e, nn);
				return n.length === 0 ? r(t) : Xt(n, t);
			}
		}
	};
}
var on = {
	name: "tavern_canvas_opening_question",
	value: {
		type: "object",
		properties: { question: Nt },
		required: ["question"],
		additionalProperties: !1
	}
}, sn = a({ question: e() });
function cn(e, t) {
	let n = Kt.safeParse(e);
	if (!n.success) throw new M("The reply contains no well-formed question", t);
	return n.data;
}
function ln(e) {
	return e.length === 0 ? [] : [
		"",
		"The user turned down these questions in this step, oldest first:",
		...e.flatMap((e, t) => [
			`${String(t + 1)}. ${e.question.text}`,
			`   Options: ${e.question.options.map((e) => e.label).join(" / ")}`,
			e.feedback.trim() === "" ? "   The user gave no reason." : `   The user's feedback: ${e.feedback.trim()}`
		]),
		"Ask one new question that follows the latest feedback. Do not repeat a question or option the user turned down."
	];
}
function un(e, t, n, r) {
	let i = e.states[t], a = i?.message == null ? (i?.entries ?? []).map(Bt) : [`${i.message.speaker}: ${i.message.text}`], o = [
		...Ut(e, t),
		"",
		"This step's current result:",
		...a.length === 0 ? ["(none yet)"] : a,
		"",
		a.length === 0 ? "The user wants to be asked one more question before the step is written." : "The user has read this result and wants to be asked one more question before the step is written again.",
		n.trim() === "" ? "Ask about the open choice whose answer would change the result the most: something the description and the answers left to you, or a decision in the result the user may want to make differently." : `The user wants the question to be about: ${n.trim()}. Ask about the choice within that which would change the result the most.`,
		...ln(r),
		...en
	], s = (e) => cn(Gt(e, "question", sn, "question").question, e);
	return {
		user_input: [...o, "Reply with only a JSON object of the form {\"question\": {...}}."].join("\n"),
		json_schema: on,
		parse: s,
		tools: {
			tools: [{
				name: tn,
				description: "Ask the user one question with options.",
				parameters: Nt
			}],
			choice: { name: tn },
			user_input: [...o, `Call ${tn} once.`].join("\n"),
			parse: (e, t) => {
				let [n] = Zt(e, tn);
				return n === void 0 ? s(t) : cn(n, t);
			}
		}
	};
}
var dn = "step_ready", fn = {
	type: "array",
	items: {
		type: "object",
		properties: {
			aspect: $,
			settled: { type: "boolean" }
		},
		required: ["aspect", "settled"],
		additionalProperties: !1
	}
}, pn = {
	name: "tavern_canvas_opening_next",
	value: {
		type: "object",
		properties: {
			aspects: fn,
			question: { anyOf: [Nt, { type: "null" }] }
		},
		required: ["aspects", "question"],
		additionalProperties: !1
	}
}, mn = s(a({
	aspect: o().trim().min(1),
	settled: l()
})).min(1), hn = a({
	aspects: e(),
	question: e()
});
function gn(e, t, n) {
	let r = mn.safeParse(e);
	if (!r.success) throw new M("The reply lists no aspects of the step", n);
	if (t != null) return cn(t, n);
	if (r.data.some((e) => !e.settled)) throw new M("The reply leaves an aspect open without asking about it", n);
	return null;
}
function _n(e, t, n) {
	let r = [
		...Ut(e, t),
		"",
		"Before this step is written, check what it still needs from the user.",
		"First list 2 to 6 aspects this step must settle, taken from what this step settles, each a few words in the language of the description.",
		"An aspect is settled only when the user's description, a settled earlier step or an answer in this step states it. An aspect you would have to choose yourself is not settled.",
		`If any aspect is not settled, ask one question about the most important one; at most ${String(n)} more questions may be asked in this step. Only when every aspect is settled, ask nothing.`,
		...en
	], i = (e) => {
		let t = Gt(e, "aspects", hn, "question");
		return gn(t.aspects, t.question, e);
	};
	return {
		user_input: [...r, "Reply with only a JSON object of the form {\"aspects\": [{\"aspect\": \"...\", \"settled\": true or false}, ...], \"question\": {...} or null}."].join("\n"),
		json_schema: pn,
		parse: i,
		tools: {
			tools: [{
				name: tn,
				description: "List the step's aspects and ask the user about the most important open one.",
				parameters: {
					type: "object",
					properties: {
						aspects: fn,
						question: Nt
					},
					required: ["aspects", "question"],
					additionalProperties: !1
				}
			}, {
				name: dn,
				description: "List the step's aspects when every one is settled.",
				parameters: {
					type: "object",
					properties: { aspects: fn },
					required: ["aspects"],
					additionalProperties: !1
				}
			}],
			choice: "required",
			user_input: [...r, `Call ${tn} once to ask, or ${dn} once when every aspect is settled.`].join("\n"),
			parse: (e, t) => {
				let [n] = Zt(e, tn), [r] = Zt(e, dn), a = hn.partial().safeParse(n ?? r);
				return a.success ? gn(a.data.aspects, n === void 0 ? null : a.data.question, t) : i(t);
			}
		}
	};
}
function vn(e, t, n) {
	return {
		user_input: [
			...Ut(e, t),
			"",
			"Entries this step already has:",
			...(e.states[t]?.entries ?? []).map(Bt),
			"",
			`Rewrite only this entry, keeping its subject and fitting everything above: ${Bt(n)}`,
			...Qt.slice(1),
			"Reply with only a JSON object of the form {\"entry\": {...}}."
		].join("\n"),
		json_schema: It,
		parse: (e) => ({
			...Yt(Gt(e, "entry", a({ entry: qt }), "entry").entry),
			id: n.id
		})
	};
}
function yn(e, t) {
	return {
		user_input: [
			...Ut(e, t),
			"",
			"Now write the opening message.",
			...$t,
			"Reply with only a JSON object of the form {\"speaker\": \"...\", \"text\": \"...\"}."
		].join("\n"),
		json_schema: Lt,
		parse: (e) => Gt(e, "text", _t, "opening message")
	};
}
//#endregion
//#region src/ui/stores/use_opening_store.ts
var bn = 600;
function xn(e) {
	if (e.kind === "draft") {
		let { id: t, ...n } = e;
		return St.parse(Mt(n));
	}
	let { id: t, builtin: n, ...r } = e;
	return Ct.parse(Mt(r));
}
function Sn() {
	let e = /* @__PURE__ */ new Map();
	return {
		lookup(t, n, r) {
			let i = e.get(t)?.get(n);
			return i !== void 0 && i.hash === r ? i.slim : null;
		},
		get(t, n) {
			return e.get(t)?.get(n) ?? null;
		},
		save(t, n) {
			let r = e.get(t) ?? /* @__PURE__ */ new Map();
			for (let e of n) r.set(e.uid, {
				hash: e.hash,
				slim: e.slim
			});
			e.set(t, r);
		},
		remove(t, n) {
			let r = e.get(t), i = r?.get(n) ?? null;
			return r?.delete(n), i;
		},
		matching(t, n) {
			let r = e.get(t), i = /* @__PURE__ */ new Map();
			for (let [e, t] of n) {
				let n = r?.get(e);
				n !== void 0 && n.hash === t && i.set(e, n.slim);
			}
			return i;
		}
	};
}
var Cn = G("opening", () => {
	let e = j("build"), t = j(null), n = j(null), r = S(/* @__PURE__ */ new Map()), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = S(/* @__PURE__ */ new Map()), c = S(/* @__PURE__ */ new Map()), l = S(/* @__PURE__ */ new Map()), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = D(Sn()), m = j(0), h = j(!1), g = (e, t) => `${e.id}:${String(t)}`;
	function _(e) {
		return o.has(e.id) ? null : r.get(e.id) ?? (e.payload.kind === "template" ? jt(e) : At(e));
	}
	let v = T(() => {
		let e = X().records.opening.map(_).filter((e) => e !== null);
		for (let t of r.values()) e.some((e) => e.id === t.id) || e.push(t);
		return e.sort((e, t) => t.created_at.localeCompare(e.created_at));
	}), y = T(() => v.value.filter((e) => e.kind === "draft")), b = T(() => v.value.filter((e) => e.kind === "template")), x = T(() => s.size > 0);
	function C(e) {
		if (o.has(e)) return null;
		let t = r.get(e);
		if (t !== void 0) return t;
		let n = X().records.opening.find((t) => t.id === e), i = n === void 0 ? null : _(n);
		return i === null ? null : (r.set(e, i), r.get(e) ?? null);
	}
	function w(e) {
		let t = C(e);
		return t?.kind === "draft" ? t : null;
	}
	function E(e) {
		let t = C(e);
		return t?.kind === "template" ? t : null;
	}
	function O(e) {
		let t = a.get(e);
		t !== void 0 && (clearTimeout(t), a.delete(e));
		let s = X(), c = (i.get(e) ?? Promise.resolve()).then(async () => {
			let t = r.get(e);
			t === void 0 || o.has(e) || await s.save("opening", {
				id: e,
				category: "opening",
				record_key: e,
				display_name: t.display_name,
				payload: xn(t)
			});
		}).catch((e) => {
			n.value = e instanceof Error ? e.message : String(e);
		});
		return i.set(e, c), c;
	}
	async function k(e) {
		r.set(e.id, e), await O(e.id);
	}
	function A(e, t, n = { debounce: !1 }) {
		let r = C(e.id);
		if (r === null) return;
		if (t(r), !n.debounce) {
			O(e.id);
			return;
		}
		let i = a.get(e.id);
		i !== void 0 && clearTimeout(i), a.set(e.id, setTimeout(() => {
			O(e.id);
		}, bn));
	}
	async function M(e) {
		a.has(e) && await O(e), o.add(e), await i.get(e), r.delete(e), i.delete(e), t.value === e && (t.value = null);
		try {
			await X().remove("opening", e);
		} finally {
			o.delete(e);
		}
	}
	function ee(e) {
		e != null && (p.value = e, m.value += 1, h.value = !0);
	}
	async function te(e) {
		if (e?.slims !== void 0 && e.slims !== null) {
			ee(e.slims);
			return;
		}
		let t = Q().capabilities.settings;
		if (t.load_world_info_slims === void 0) {
			h.value = !0;
			return;
		}
		let n = await t.load_world_info_slims();
		for (let [e, t] of Object.entries(n)) {
			let n = Object.entries(t).map(([e, t]) => ({
				uid: Number.parseInt(e, 10),
				hash: t.hash,
				slim: t.slim
			}));
			n.length > 0 && p.value.save(e, n);
		}
		m.value += 1, h.value = !0;
	}
	function P(e, t) {
		return m.value, p.value.get(e, t);
	}
	function F(e, t, n) {
		return m.value, p.value.lookup(e, t, n);
	}
	function I(e, t) {
		return m.value, p.value.matching(e, t);
	}
	async function ne(e, t) {
		p.value.save(e, t), m.value += 1;
		let n = Q().capabilities.settings;
		n.save_world_info_slims !== void 0 && await n.save_world_info_slims(e, t);
	}
	async function re(e, t) {
		let n = p.value.remove(e, t);
		m.value += 1;
		let r = Q().capabilities.settings;
		return r.remove_world_info_slim !== void 0 && await r.remove_world_info_slim(e, t), n;
	}
	function ie(e, t, n) {
		l.set(e.id, n.kind === "entries" ? n.dropped : 0), A(e, (e) => {
			let r = e.states[t];
			r !== void 0 && (r.question = null, r.status = "done", n.kind === "entries" ? r.entries = n.entries : r.message = n.message), Ot(e, t);
		});
	}
	function L(e) {
		return {
			connection: e.connection,
			preset_name: e.preset_name,
			worldbooks: e.worldbooks,
			text: Wt(e)
		};
	}
	async function R(e, t, n) {
		if (s.has(e.id)) return "failed";
		let r = new AbortController();
		u.set(e.id, r), s.set(e.id, t), c.delete(e.id);
		try {
			return await n(r.signal), "done";
		} catch (t) {
			return t instanceof N && t.reason === "cancelled" ? "cancelled" : (c.set(e.id, t), "failed");
		} finally {
			s.delete(e.id), u.delete(e.id);
		}
	}
	function ae(e, t, n) {
		A(e, (e) => {
			let r = e.states[t];
			r !== void 0 && (r.status = n);
		});
	}
	function z(e, t) {
		let n = e.states[t]?.status;
		n !== void 0 && n !== "asking" && d.set(g(e, t), n);
	}
	function B(e, t) {
		let n = e.states[t], r = (n?.entries.length ?? 0) > 0 || n?.message != null;
		ae(e, t, d.get(g(e, t)) ?? (r ? "done" : "pending"));
	}
	function V(e, t, n) {
		A(e, (e) => {
			e.current = t;
			let r = e.states[t];
			r !== void 0 && (r.question = n, r.status = "asking");
		});
	}
	async function H(e, t, n) {
		let r = t.steps[n];
		if (r === void 0) return "failed";
		let i = await R(t, {
			kind: "generate",
			step: n
		}, async (i) => {
			r.output === "message" ? ie(t, n, {
				kind: "message",
				message: await e.request(yn(t, n), L(t), i)
			}) : ie(t, n, {
				kind: "entries",
				...await e.request(an(t, n), L(t), i)
			});
		});
		return f.delete(g(t, n)), i;
	}
	async function oe(e, t, n) {
		let r = t.steps[n], i = t.states[n];
		if (r === void 0 || i === void 0) return;
		z(t, n), A(t, (e) => {
			e.current = n;
			let t = e.states[n];
			t !== void 0 && (t.status = "asking");
		});
		let a = r.max_rounds - i.answers.length;
		if (a > 0) {
			let r = { value: !1 }, i = await R(t, {
				kind: "question",
				step: n
			}, async (i) => {
				let o = await e.request(_n(t, n, a), L(t), i);
				o !== null && (r.value = !0, V(t, n, o));
			});
			if (i === "cancelled") {
				B(t, n);
				return;
			}
			if (i === "failed" || r.value) return;
		}
		await H(e, t, n);
	}
	async function se(e, t, n, r) {
		await R(t, {
			kind: "question",
			step: n
		}, async (i) => {
			V(t, n, await e.request(un(t, n, r, f.get(g(t, n)) ?? []), L(t), i));
		}) === "cancelled" && t.states[n]?.question == null && B(t, n);
	}
	function ce(e) {
		return s.get(e) ?? null;
	}
	function le(e) {
		return c.get(e) ?? null;
	}
	function ue(e) {
		return l.get(e) ?? 0;
	}
	async function de(e, t, n, r) {
		z(t, n), f.delete(g(t, n)), await se(e, t, n, r);
	}
	async function fe(e, t, n) {
		let r = t.current, i = t.states[r]?.question;
		if (i == null) return;
		let a = f.get(g(t, r)) ?? [];
		f.set(g(t, r), [...a, {
			question: i,
			feedback: n.trim()
		}]), await se(e, t, r, "");
	}
	function pe(e) {
		let t = e.current;
		A(e, (e) => {
			let n = e.states[t];
			n !== void 0 && (n.question = null);
		}), f.delete(g(e, t)), B(e, t);
	}
	function U(e) {
		u.get(e.id)?.abort();
	}
	async function me(e, t, n) {
		await H(e, t, n);
	}
	async function he(e, t, n, r) {
		let i = t.current, a = t.states[i]?.question;
		a != null && (f.delete(g(t, i)), A(t, (e) => {
			let t = e.states[i];
			t !== void 0 && (t.answers.push({
				question: a,
				selected: [...n],
				other: r.trim()
			}), t.question = null);
		}), await oe(e, t, i));
	}
	async function ge(e, t) {
		f.delete(g(t, t.current)), A(t, (e) => {
			let t = e.states[e.current];
			t !== void 0 && (t.question = null);
		}), await H(e, t, t.current);
	}
	function _e(e, t, n) {
		A(e, (e) => {
			let r = e.states[t], i = r?.answers[n];
			r !== void 0 && i !== void 0 && (r.answers = r.answers.slice(0, n), r.question = i.question, r.status = "asking", e.current = t, Ot(e, t));
		});
	}
	async function ve(e, t) {
		let n = t.current + 1, r = t.states[n];
		r !== void 0 && (A(t, (e) => {
			e.current = n;
		}), r.status === "pending" && await oe(e, t, n));
	}
	async function ye(e, t) {
		for (let n = 0; n < t.steps.length; n += 1) if (t.states[n]?.status === "stale" && await H(e, t, n) !== "done") return;
	}
	async function W(e, t, n, r) {
		await R(t, {
			kind: "rewrite",
			step: n,
			entry_id: r.id
		}, async (i) => {
			let a = await e.request(vn(t, n, r), L(t), i);
			A(t, (e) => {
				let t = e.states[n]?.entries, i = t?.findIndex((e) => e.id === r.id) ?? -1;
				t !== void 0 && i >= 0 && (t[i] = a);
			});
		});
	}
	async function be() {
		let e = [...a.keys()];
		await Promise.all(e.map((e) => O(e))), await Promise.all(i.values());
	}
	return {
		active_section: e,
		selected_draft_id: t,
		save_error: n,
		drafts: y,
		templates: b,
		has_active_request: x,
		slim_version: m,
		slim_loaded: h,
		draft: w,
		template: E,
		add: k,
		edit: A,
		remove: M,
		bind_slim_store: ee,
		hydrate_slims: te,
		get_slim: P,
		lookup_slim: F,
		matching_slims: I,
		save_slims: ne,
		remove_slim: re,
		busy: ce,
		error: le,
		dropped: ue,
		run_step: oe,
		ask_more: de,
		refine_question: fe,
		cancel_question: pe,
		cancel: U,
		generate: me,
		answer: he,
		skip: ge,
		reask: _e,
		next: ve,
		regenerate_stale: ye,
		rewrite_entry: W,
		flush_all: be
	};
});
//#endregion
export { ne as C, de as S, We as _, Dt as a, Oe as b, Q as c, Xe as d, Ye as f, X as g, qe as h, kt as i, it as l, Z as m, wt as n, Mt as o, $e as p, Et as r, dt as s, Cn as t, Je as u, Y as v, I as w, Ce as x, Ue as y };
