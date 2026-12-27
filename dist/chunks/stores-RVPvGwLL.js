import { f as e, h as t, i as n, l as r, o as i, p as a, r as o, s, t as c, u as l, v as u } from "./schemas-CTGEefgG.js";
import { r as d } from "./business_repositories-B-9WYNEv.js";
import { n as f, r as p } from "./settings-CIR2i8D0.js";
import { $ as m, D as h, E as g, J as _, Q as v, W as y, X as b, Y as x, Z as S, at as C, et as w, it as T, j as E, m as D, n as O, nt as k, rt as A, st as j, tt as M } from "./AppIcon-C7UkzpEV.js";
import { n as N, t as P } from "./failure-S2VrEOWI.js";
import { o as F, s as ee } from "./analysis-CbEMhTxi.js";
import { t as I } from "./model_json-B2EVqBvs.js";
import { r as te } from "./creation_planning-C6g_bYhA.js";
import { c as ne, l as re } from "./default_prompt_templates-TiUvwNYz.js";
//#region ../../node_modules/.pnpm/pinia@4.1.1_@vue+devtools-api@8.2.1_typescript@6.0.3_vue@3.5.40_typescript@6.0.3_/node_modules/pinia/dist/pinia.js
var ie = typeof window < "u", L, R = (e) => L = e, ae = () => g() && h(z) || L, z = Symbol();
function oe(e) {
	return e && typeof e == "object" && Object.prototype.toString.call(e) === "[object Object]" && typeof e.toJSON != "function";
}
var B = typeof window == "object" && window.window === window ? window : typeof self == "object" && self.self === self ? self : typeof global == "object" && global.global === global ? global : typeof globalThis == "object" ? globalThis : { HTMLElement: null };
function se(e, { autoBom: t = !1 } = {}) {
	return t && /^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type) ? new Blob(["﻿", e], { type: e.type }) : e;
}
function ce(e, t, n) {
	let r = new XMLHttpRequest();
	r.open("GET", e), r.responseType = "blob", r.onload = function() {
		fe(r.response, t, n);
	}, r.onerror = function() {
		console.error("could not download file");
	}, r.send();
}
function le(e) {
	let t = new XMLHttpRequest();
	t.open("HEAD", e, !1);
	try {
		t.send();
	} catch {}
	return t.status >= 200 && t.status <= 299;
}
function ue(e) {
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
var V = typeof navigator == "object" ? navigator : { userAgent: "" }, de = /Macintosh/.test(V.userAgent) && /AppleWebKit/.test(V.userAgent) && !/Safari/.test(V.userAgent), fe = ie ? typeof HTMLAnchorElement < "u" && "download" in HTMLAnchorElement.prototype && !de ? pe : "msSaveOrOpenBlob" in V ? me : he : () => {};
function pe(e, t = "download", n) {
	let r = document.createElement("a");
	r.download = t, r.rel = "noopener", typeof e == "string" ? (r.href = e, r.origin === location.origin ? ue(r) : le(r.href) ? ce(e, t, n) : (r.target = "_blank", ue(r))) : (r.href = URL.createObjectURL(e), setTimeout(function() {
		URL.revokeObjectURL(r.href);
	}, 4e4), setTimeout(function() {
		ue(r);
	}, 0));
}
function me(e, t = "download", n) {
	if (typeof e == "string") if (le(e)) ce(e, t, n);
	else {
		let t = document.createElement("a");
		t.href = e, t.target = "_blank", setTimeout(function() {
			ue(t);
		});
	}
	else navigator.msSaveOrOpenBlob(se(e, n), t);
}
function he(e, t, n, r) {
	if (r ||= open("", "_blank"), r && (r.document.title = r.document.body.innerText = "downloading..."), typeof e == "string") return ce(e, t, n);
	let i = e.type === "application/octet-stream", a = /constructor/i.test(String(B.HTMLElement)) || "safari" in B, o = /CriOS\/[\d]+/.test(navigator.userAgent);
	if ((o || i && a || de) && typeof FileReader < "u") {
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
var { assign: ge } = Object;
function _e() {
	let e = _(!0), t = e.run(() => k({})), n = [], r = [], i = m({
		install(e) {
			R(i), i._a = e, e.provide(z, i), e.config.globalProperties.$pinia = i, r.forEach((e) => n.push(e)), r = [];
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
var ve = () => {};
function ye(e, t, n, r = ve) {
	e.add(t);
	let i = () => {
		e.delete(t) && r();
	};
	return !n && x() && w(i), i;
}
function H(e, ...t) {
	e.forEach((e) => {
		e(...t);
	});
}
var be = (e) => e(), xe = Symbol(), Se = Symbol();
function Ce(e, t) {
	e instanceof Map && t instanceof Map ? t.forEach((t, n) => e.set(n, t)) : e instanceof Set && t instanceof Set && t.forEach(e.add, e);
	for (let n in t) {
		if (!Object.hasOwn(t, n)) continue;
		let r = t[n], i = e[n];
		if (oe(i) && oe(r) && Object.hasOwn(e, n) && !S(r) && !b(r)) {
			e[n] = Ce(i, r);
			let t = T(e)[n];
			S(t) && v(t) && j(t);
		} else e[n] = r;
	}
	return e;
}
var we = Symbol();
function Te(e) {
	return !e || typeof e != "object" || !Object.hasOwn(e, we);
}
var { assign: U } = Object;
function Ee(e) {
	return !!(S(e) && e.effect);
}
function De(e, t, n, r) {
	let { state: i, actions: a, getters: o } = t, s = n.state.value[e], c;
	function l() {
		return s || 
		/* istanbul ignore if */
		(n.state.value[e] = i ? i() : {}), U(C(n.state.value[e]), a, Object.keys(o || {}).reduce((t, r) => (t[r] = m(D(() => {
			R(n);
			let t = n._s.get(e);
			return o[r].call(t, t);
		})), t), {}));
	}
	return c = Oe(e, l, t, n, r, !0), c;
}
function Oe(e, t, n = {}, r, i, a) {
	let o, s = U({ actions: {} }, n), c = { deep: !0 }, l, u, d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p, m = r.state.value[e];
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
		}) : (Ce(r.state.value[e], t), n = {
			type: "patch object",
			payload: t,
			storeId: e,
			events: p
		});
		let i = h = Symbol();
		E().then(() => {
			h === i && (l = !0);
		}), u = !0, H(d, n, r.state.value[e]);
	}
	let v = a ? function() {
		let { state: e } = n, t = e ? e() : {};
		this.$patch((e) => {
			U(e, t);
		});
	} : ve;
	function x() {
		o.stop(), d.clear(), f.clear(), r._s.delete(e);
	}
	let C = (t, n = "") => {
		if (xe in t) return t[Se] = n, t;
		let i = function() {
			R(r);
			let n = Array.from(arguments), a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
			function s(e) {
				a.add(e);
			}
			function c(e) {
				o.add(e);
			}
			H(f, {
				args: n,
				name: i[Se],
				store: D,
				after: s,
				onError: c
			});
			let l;
			try {
				l = t.apply(this && this.$id === e ? this : D, n);
			} catch (e) {
				throw H(o, e), e;
			}
			return l instanceof Promise ? l.then((e) => (H(a, e), e)).catch((e) => (H(o, e), Promise.reject(e))) : (H(a, l), l);
		};
		return i[xe] = !0, i[Se] = n, i;
	}, w = {
		_p: r,
		$id: e,
		$onAction: ye.bind(null, f),
		$patch: g,
		$reset: v,
		$subscribe(t, n = {}) {
			if (d.has(t)) return ve;
			let i = ye(d, t, n.detached, () => a()), a = o.run(() => y(() => r.state.value[e], (r) => {
				(n.flush === "sync" ? u : l) && t({
					storeId: e,
					type: "direct",
					events: p
				}, r);
			}, U({}, c, n)));
			return i;
		},
		$dispose: x
	}, D = M(w);
	r._s.set(e, D);
	let O = (r._a && r._a.runWithContext || be)(() => r._e.run(() => (o = _()).run(() => t({ action: C }))));
	for (let t in O) {
		let n = O[t];
		S(n) && !Ee(n) || b(n) ? a || (m && Te(n) && (S(n) ? n.value = m[t] : (n instanceof Set || n instanceof Map ? n.clear() : Array.isArray(n) && (n.length = 0), Ce(n, m[t]))), r.state.value[e][t] = n) : typeof n == "function" && (O[t] = C(n, t), s.actions[t] = n);
	}
	return U(D, O), U(T(D), O), Object.defineProperty(D, "$state", {
		get: () => r.state.value[e],
		set: (e) => {
			g((t) => {
				U(t, e);
			});
		}
	}), r._p.forEach((e) => {
		let t = o.run(() => e({
			store: D,
			app: r._a,
			pinia: r,
			options: s
		}));
		U(D, t);
	}), m && a && n.hydrate && n.hydrate(D.$state, m), l = !0, u = !0, D;
}
function W(e, t, n) {
	let r, i = typeof t == "function";
	r = i ? n : t;
	function a(n, a) {
		let o = g();
		return n ||= o ? h(z, null) : null, n && R(n), n = L, n._s.has(e) || (i ? Oe(e, t, r, n) : De(e, r, n)), n._s.get(e);
	}
	return a.$id = e, a;
}
//#endregion
//#region src/modules/world_info/slim_store.ts
var ke = "world_info_slims", Ae = "tavern_canvas.world_info_slims.v1", je = /\{\{\s*(?:random|roll|pick)\b/iu;
function Me(e) {
	return !je.test(e);
}
function Ne(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n += 1) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return `${t.toString(16)}-${String(e.length)}`;
}
function Pe(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return {};
	let t = {};
	for (let [n, r] of Object.entries(e)) {
		if (typeof r != "object" || !r || Array.isArray(r)) continue;
		let e = {};
		for (let [t, n] of Object.entries(r)) typeof n == "object" && n && typeof n.hash == "string" && typeof n.slim == "string" && (e[t] = {
			hash: n.hash,
			slim: n.slim
		});
		Object.keys(e).length > 0 && (t[n] = e);
	}
	return t;
}
function Fe(e) {
	try {
		return Pe(JSON.parse(e ?? "{}"));
	} catch {
		return {};
	}
}
function Ie(e) {
	let t = null, n = {}, r = () => {
		let r = e.getItem(Ae);
		return r !== t && (t = r, n = Fe(r)), n;
	}, i = (r) => {
		t = JSON.stringify(r), n = r, e.setItem(Ae, t);
	};
	return {
		lookup(e, t, n) {
			let i = r()[e]?.[String(t)];
			return i !== void 0 && i.hash === n ? i.slim : null;
		},
		get(e, t) {
			return r()[e]?.[String(t)] ?? null;
		},
		save(e, t) {
			let n = r(), a = { ...n[e] };
			for (let e of t) a[String(e.uid)] = {
				hash: e.hash,
				slim: e.slim
			};
			i({
				...n,
				[e]: a
			});
		},
		remove(e, t) {
			let n = r(), a = n[e]?.[String(t)];
			if (a === void 0) return null;
			let { [String(t)]: o, ...s } = n[e] ?? {};
			return i({
				...n,
				[e]: s
			}), a;
		},
		matching(e, t) {
			let n = r()[e], i = /* @__PURE__ */ new Map();
			for (let [e, r] of t) {
				let t = n?.[String(e)];
				t !== void 0 && t.hash === r && i.set(e, t.slim);
			}
			return i;
		},
		snapshot() {
			return structuredClone(r());
		}
	};
}
function Le(e, t, n) {
	let r = new d(e), i = {}, a = Promise.resolve();
	function o(e) {
		let n = structuredClone(e), i = t();
		a = a.catch(() => void 0).then(async () => {
			await r.upsert(i, ke, n);
		});
	}
	async function s() {
		let e = t(), a = await r.get(e, ke);
		if (a !== null) {
			i = Pe(a.payload);
			return;
		}
		if (n != null) {
			let t = n.getItem(Ae);
			if (t !== null) {
				let n = Fe(t);
				i = n, Object.keys(n).length > 0 && await r.upsert(e, ke, structuredClone(n));
			}
		}
	}
	return {
		lookup(e, t, n) {
			let r = i[e]?.[String(t)];
			return r !== void 0 && r.hash === n ? r.slim : null;
		},
		get(e, t) {
			return i[e]?.[String(t)] ?? null;
		},
		save(e, t) {
			let n = { ...i[e] };
			for (let e of t) n[String(e.uid)] = {
				hash: e.hash,
				slim: e.slim
			};
			i = {
				...i,
				[e]: n
			}, o(i);
		},
		remove(e, t) {
			let n = i[e]?.[String(t)];
			if (n === void 0) return null;
			let { [String(t)]: r, ...a } = i[e] ?? {};
			if (Object.keys(a).length === 0) {
				let { [e]: t, ...n } = i;
				i = n;
			} else i = {
				...i,
				[e]: a
			};
			return o(i), n;
		},
		matching(e, t) {
			let n = i[e], r = /* @__PURE__ */ new Map();
			for (let [e, i] of t) {
				let t = n?.[String(e)];
				t !== void 0 && t.hash === i && r.set(e, t.slim);
			}
			return r;
		},
		snapshot() {
			return structuredClone(i);
		},
		async flush() {
			await a;
		},
		hydrate: s
	};
}
//#endregion
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/x.js
var Re = O("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]), ze = "capability_not_implemented";
function G() {
	let e = /* @__PURE__ */ Error("This capability is not available in the current host");
	return Object.defineProperty(e, "code", { value: ze }), Promise.reject(e);
}
function K() {
	return () => {};
}
var Be = {
	character: [],
	outfit: [],
	lora: [],
	vibe: [],
	workflow: [],
	prompt_tag: [],
	creation: [],
	opening: []
}, Ve = {
	capability_matrix: {},
	helper_version: null,
	storage_usage_bytes: null,
	storage_quota_bytes: null
}, He = {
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
		strip: p,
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
		custom_prompt_templates: { ...f }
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
function Ue() {
	return {
		generation: {
			load: () => Promise.resolve([]),
			subscribe: K,
			submit: G,
			cancel: G,
			retry: G,
			dismiss: G
		},
		profiles: {
			load: () => Promise.resolve([]),
			subscribe: K,
			save: G,
			duplicate: G,
			remove: G,
			test_connection: G,
			load_novelai_account: G,
			list_provider_models: G,
			inspect_comfyui: G,
			list_comfyui_workflows: G,
			read_comfyui_workflow: G,
			set_credential: G,
			clear_credential: G,
			save_novelai_defaults: G,
			save_sd_webui_defaults: G,
			save_openai_defaults: G,
			save_google_defaults: G,
			save_prompt_tags: G
		},
		novelai: {
			get_account: G,
			load: () => Promise.resolve([]),
			refresh_models: G,
			estimate_cost: G
		},
		prompt_presets: {
			load: () => Promise.resolve([]),
			subscribe: K,
			load_draft: G,
			save_draft: G,
			duplicate: G,
			remove: G,
			bulk_remove: G,
			test_regex: G
		},
		assets: {
			load: () => Promise.resolve(Be),
			load_category: () => Promise.resolve([]),
			subscribe: K,
			save: G,
			duplicate: G,
			remove: G,
			bulk_remove: G,
			reorder: G
		},
		gallery: {
			load: () => Promise.resolve([]),
			subscribe: K,
			read_bytes: G,
			read_thumbnail: G,
			pin: G,
			detach_from_message: G,
			delete_record: G,
			reveal_source: G,
			bulk_delete: G,
			import_image: G,
			update_metadata: G
		},
		vocabulary: {
			load: () => Promise.resolve([]),
			installed: G,
			search: G,
			lookup: () => Promise.resolve(null),
			prepare: G,
			next_page: G,
			install: G,
			cancel_install: () => {},
			list_custom_tags: () => Promise.resolve([]),
			upsert_custom_tag: G,
			delete_custom_tag: G,
			sync_community_source: G,
			import_csv_or_jsonl: G
		},
		diagnostics: {
			load: () => Promise.resolve(Ve),
			refresh: () => Promise.resolve(Ve),
			subscribe: K,
			load_timeline: () => Promise.resolve([]),
			export_support_bundle: G
		},
		settings: {
			load: () => Promise.resolve({
				settings: He,
				browser_secret_vault: {
					state: "unavailable",
					secret_count: 0
				}
			}),
			subscribe: K,
			update: G,
			set_analysis_key: G,
			list_worldbooks: G,
			clear_analysis_key: G,
			set_deepl_key: G,
			clear_deepl_key: G,
			initialize_browser_secret_vault: G,
			unlock_browser_secret_vault: G,
			lock_browser_secret_vault: G,
			reset_browser_secret_vault: G,
			set_vocabulary_token: G,
			clear_vocabulary_token: G,
			import_vocabulary_package: G,
			cancel_vocabulary_import: () => {},
			export_archive: G,
			import_archive: G
		}
	};
}
//#endregion
//#region src/ui/contracts/view_models.ts
var We = { status: "idle" }, Ge = [
	"atelier",
	"mist",
	"sage"
];
function Ke(e) {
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
var qe = "capability_load_failed", Je = "command_failed", Ye = /^[a-z][a-z0-9_]*$/u;
function Xe(e, t) {
	if (e instanceof Error) {
		let t = e.code;
		if (typeof t == "string" && Ye.test(t)) return { code: t };
	}
	return { code: t };
}
function q(e, t, n) {
	let r = n(t), i = e.findIndex((e) => n(e) === r);
	if (i === -1) return [...e, t];
	let a = [...e];
	return a[i] = t, a;
}
var Ze = /* @__PURE__ */ new Set([
	"queued",
	"preparing",
	"submitting",
	"running",
	"failed"
]);
function Qe(e) {
	return e === "failed" ? "error" : "pending";
}
function $e(e) {
	return e === "running" ? "status.running" : e === "failed" ? "status.failed" : "status.pending";
}
function et(e) {
	return {
		id: e.job_id,
		label_code: $e(e.state),
		status: Qe(e.state),
		progress: e.state !== "failed" && e.image_count > 0 ? e.completed_image_ids.length / e.image_count : null,
		error: e.state === "failed" ? e.error?.code ?? null : null
	};
}
function tt(e) {
	return e.filter((e) => Ze.has(e.state)).map(et);
}
function nt(e, t, n) {
	return e().status === "pending" ? Promise.resolve() : (t({ status: "pending" }), n().then((e) => {
		t({
			status: "success",
			result: e
		});
	}, (e) => {
		t({
			status: "error",
			failure: Xe(e, Je)
		});
	}));
}
var rt = {
	deleted_title: (e) => e.label === null ? `Deleted ${String(e.count)} items` : `Deleted “${e.label}”`,
	undo_label: () => "Undo",
	failed_title: () => "Delete failed and was undone",
	failure_reason: N
}, J = W("toast", () => {
	let e = k([]), t = k([]), n = k(null), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = rt, o = 0, s = D(() => {
		let t = Math.max(0, 3 - e.value.filter((e) => e.action !== void 0).length), n = e.value.filter((e) => e.action === void 0), r = new Set(t === 0 ? [] : n.slice(-t));
		return e.value.filter((e) => e.action !== void 0 || r.has(e));
	});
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
		let n = t.action === void 0 ? e.value.find((e) => e.action === void 0 && e.title === t.title && e.description === t.description) : void 0, i = t.id ?? n?.id ?? `toast-${String(o)}-${String(Date.now())}`, a = t.duration_ms ?? 4e3;
		l(i);
		let s = {
			id: i,
			title: t.title,
			...t.description === void 0 ? {} : { description: t.description },
			tone: t.tone ?? "info",
			duration_ms: a,
			...t.action === void 0 ? {} : { action: t.action },
			created_at: Date.now()
		};
		if (e.value = [...e.value.filter((e) => e.id !== i), s], a > 0) {
			let e = setTimeout(() => {
				u(i);
			}, a);
			r.set(i, e);
		}
		return i;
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
				let t = a.failure_reason(e);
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
}), Y = W("diagnostics", () => {
	let e = k(null), t = k([]), n = k(We), r = k(!1), i = k(null);
	function a(t) {
		e.value = t;
	}
	function o(n) {
		if (n.type === "snapshot_updated") {
			e.value = n.snapshot;
			return;
		}
		t.value = [...t.value, n.entry];
	}
	async function s() {
		let t = Q(), n = await t.capabilities.diagnostics.load();
		return t.stopped || (e.value = n), n;
	}
	async function c() {
		let t = Q();
		r.value = !0, i.value = null;
		try {
			let n = await t.capabilities.diagnostics.refresh();
			return t.stopped || (e.value = n), n;
		} catch (t) {
			return i.value = N(t), e.value;
		} finally {
			r.value = !1;
		}
	}
	async function l() {
		let e = Q(), n = await e.capabilities.diagnostics.load_timeline();
		return e.stopped || (t.value = n), n;
	}
	function u() {
		let e = Q();
		return nt(() => n.value, (e) => {
			n.value = e;
		}, () => e.capabilities.diagnostics.export_support_bundle());
	}
	return {
		snapshot: e,
		timeline: t,
		support_bundle_command: n,
		refreshing: r,
		refresh_error: i,
		set_snapshot: a,
		apply_event: o,
		load: s,
		refresh: c,
		load_timeline: l,
		export_support_bundle: u
	};
});
//#endregion
//#region src/ui/stores/use_vocabulary_store.ts
function it(e) {
	return [...e].sort((e, t) => e.tag < t.tag ? -1 : 1);
}
var at = W("vocabulary", () => {
	let e = k(null), t = k(!1), n = k([]), r = k(We), i = k(null), a = k(null), o = k(null), s = k(!1), c = k(null), l = k([]), u = /* @__PURE__ */ new Set(), d = k(""), f = k(void 0), p = k([]), m = k(null), h = k(!1), g = 0;
	async function _() {
		let n = Q();
		t.value = !0;
		try {
			let t = await n.capabilities.vocabulary.installed();
			return n.stopped || (e.value = t), t;
		} finally {
			t.value = !1;
		}
	}
	function v() {
		return Q().capabilities.vocabulary.prepare();
	}
	function y() {
		let e = Q();
		return e.load_slice("vocabulary", () => e.capabilities.vocabulary.load(), (e) => {
			n.value = e;
		});
	}
	async function b(e, t) {
		let n = Q();
		g += 1;
		let r = g;
		d.value = e, f.value = t, h.value = !0;
		try {
			let i = await n.capabilities.vocabulary.search(e, t);
			return !n.stopped && r === g && (p.value = i.results, m.value = i.next_cursor), i;
		} finally {
			r === g && (h.value = !1);
		}
	}
	async function x(e) {
		let t = e ?? m.value;
		if (t === null) return null;
		let n = Q(), r = g;
		h.value = !0;
		try {
			let e = await n.capabilities.vocabulary.next_page(t);
			return !n.stopped && r === g && (p.value = [...p.value, ...e.results], m.value = e.next_cursor), e;
		} finally {
			r === g && (h.value = !1);
		}
	}
	function S(e) {
		return Q().capabilities.vocabulary.lookup(e);
	}
	function C(e, t) {
		let n = Q();
		return nt(() => r.value, (e) => {
			r.value = e;
		}, async () => {
			i.value = e.package_id, a.value = null;
			try {
				await n.capabilities.vocabulary.install(e, (e) => {
					a.value = e, t?.(e);
				}), await _(), Y().refresh();
			} finally {
				i.value = null, a.value = null;
			}
		});
	}
	function w() {
		Q().capabilities.vocabulary.cancel_install();
	}
	async function T(e, t, n) {
		if (s.value || r.value.status === "pending") throw new P("vocabulary_import_busy", "Another vocabulary is being imported");
		s.value = !0, c.value = e, o.value = null;
		try {
			let e = await t((e) => {
				o.value = e, n?.(e);
			});
			return await _(), Y().refresh(), e;
		} finally {
			c.value = null, s.value = !1;
		}
	}
	function E(e, t) {
		let { vocabulary: n } = Q().capabilities;
		return T(e[0]?.id ?? null, (t) => n.sync_community_source(e, t), t);
	}
	function D(e, t, n) {
		let { vocabulary: r } = Q().capabilities;
		return T(null, (n) => r.import_csv_or_jsonl(e, t, n), n);
	}
	function O(e, t) {
		let { settings: n } = Q().capabilities;
		return T(null, (t) => n.import_vocabulary_package(e, t), t);
	}
	function A() {
		Q().capabilities.settings.cancel_vocabulary_import();
	}
	async function j() {
		let e = Q(), t = await e.capabilities.vocabulary.list_custom_tags();
		return e.stopped || (l.value = t.filter((e) => !u.has(e.tag))), t;
	}
	async function M(e) {
		let t = Q(), n = await t.capabilities.vocabulary.upsert_custom_tag(e);
		return u.delete(n.tag), t.stopped || (l.value = it(q(l.value, n, (e) => e.tag))), n;
	}
	async function N(e) {
		let t = Q();
		await t.capabilities.vocabulary.delete_custom_tag(e), t.stopped || (l.value = l.value.filter((t) => t.tag !== e));
	}
	function F(e) {
		let t = Q(), n = l.value.filter((t) => e.includes(t.tag));
		if (n.length !== 0) {
			for (let { tag: e } of n) u.add(e);
			l.value = l.value.filter((e) => !u.has(e.tag)), J().defer_deletion({
				subject: {
					label: n.length === 1 ? n[0]?.tag ?? null : null,
					count: n.length
				},
				commit: async () => {
					for (let { tag: e } of n) u.has(e) && (await t.capabilities.vocabulary.delete_custom_tag(e), u.delete(e));
				},
				restore: () => {
					let e = n.filter((e) => u.delete(e.tag));
					l.value = it([...l.value, ...e]);
				}
			});
		}
	}
	return {
		installed: e,
		installed_loading: t,
		catalog: n,
		install_command: r,
		installing_package_id: i,
		install_progress: a,
		import_progress: o,
		importing: s,
		syncing_source_id: c,
		custom_tags: l,
		search_query: d,
		search_category: f,
		search_results: p,
		next_cursor: m,
		searching: h,
		load_installed: _,
		prepare: v,
		load_catalog: y,
		search: b,
		load_more: x,
		lookup: S,
		install_package: C,
		cancel_install: w,
		sync_community_source: E,
		import_csv_or_jsonl: D,
		import_local_package: O,
		cancel_import: A,
		load_custom_tags: j,
		upsert_custom_tag: M,
		delete_custom_tag: N,
		remove_custom_tags: F
	};
});
//#endregion
//#region src/ui/stores/use_assets_store.ts
function ot() {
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
function st(e, t) {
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
var X = W("assets", () => {
	let e = k("character"), t = k("character"), n = k(ot()), r = k([]), i = k(null), a = k(null), o = k(null), s = k(0), c = k(null), l = k(We), u = k(!1), d = /* @__PURE__ */ new Set(), f = Promise.resolve(), p = /* @__PURE__ */ new Set(), m = D(() => {
		let e = at();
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
	function h(e) {
		return d.size === 0 ? e : e.filter((e) => !d.has(e.id));
	}
	function g(e) {
		return p.size === 0 ? e : e.filter((e) => !p.has(e.id));
	}
	function _(n) {
		e.value = n, n !== "prompt_preset" && n !== "vocabulary" && (t.value = n);
	}
	function v(n) {
		t.value = n, n !== "creation" && n !== "opening" && (e.value = n);
	}
	function y(e) {
		let t = {};
		for (let n of Object.keys(e)) t[n] = h(e[n]);
		n.value = t;
	}
	function b(e, t) {
		n.value = {
			...n.value,
			[e]: h(t)
		};
	}
	function x(e) {
		if (e.type === "asset_upserted") {
			if (d.has(e.asset.id)) return;
			let t = e.asset.category;
			n.value = {
				...n.value,
				[t]: q(n.value[t], e.asset, (e) => e.id)
			};
		} else {
			let t = e.category;
			n.value = {
				...n.value,
				[t]: n.value[t].filter((t) => t.id !== e.asset_id)
			};
		}
	}
	function S(e) {
		r.value = g(e);
	}
	function C(e) {
		if (e.type === "preset_upserted") {
			if (p.has(e.preset.id)) return;
			r.value = q(r.value, e.preset, (e) => e.id);
		} else r.value = r.value.filter((t) => t.id !== e.preset_id);
	}
	async function w() {
		let e = Q(), t = await e.capabilities.assets.load();
		return e.stopped || y(t), t;
	}
	async function T(e) {
		let t = Q(), n = t.capabilities.assets, r = n.load_category === void 0 ? (await n.load())[e] : await n.load_category(e);
		return t.stopped || b(e, r), r;
	}
	async function E(e, t) {
		let r = Q(), i = await r.capabilities.assets.save(e, t);
		return r.stopped || (n.value = {
			...n.value,
			[e]: q(n.value[e], i, (e) => e.id)
		}), i;
	}
	async function O(e, t, r) {
		let i = Q(), a = await i.capabilities.assets.duplicate(e, t, r);
		return i.stopped || (n.value = {
			...n.value,
			[e]: q(n.value[e], a, (e) => e.id)
		}), a;
	}
	function A(e, t, r, i) {
		let a = Q(), o = J(), s = n.value[e], c = s.findIndex((e) => e.id === t), l = s[c];
		return d.add(t), n.value = {
			...n.value,
			[e]: s.filter((e) => e.id !== t)
		}, o.defer_deletion({
			subject: {
				label: l?.display_name ?? null,
				count: 1
			},
			...r,
			commit: async () => {
				await a.capabilities.assets.remove(e, t), d.delete(t);
			},
			restore: () => {
				d.delete(t);
				let r = n.value[e];
				if (l === void 0 || r.some((e) => e.id === t)) return;
				let a = [...r];
				a.splice(Math.min(c, a.length), 0, l), n.value = {
					...n.value,
					[e]: a
				}, i?.();
			}
		}), Promise.resolve();
	}
	function j(e, t, r) {
		if (t.length === 0) return Promise.resolve();
		if (t.length === 1 && t[0] !== void 0) return A(e, t[0], r);
		let i = Q(), a = J(), o = new Set(t), s = n.value[e];
		for (let e of o) d.add(e);
		return n.value = {
			...n.value,
			[e]: s.filter((e) => !o.has(e.id))
		}, a.defer_deletion({
			subject: {
				label: null,
				count: o.size
			},
			...r,
			commit: async () => {
				await i.capabilities.assets.bulk_remove(e, [...o]);
				for (let e of o) d.delete(e);
			},
			restore: () => {
				for (let e of o) d.delete(e);
				let t = new Set(n.value[e].map((e) => e.id)), r = s.filter((e) => o.has(e.id) && !t.has(e.id));
				if (r.length === 0) return;
				let i = new Map(s.map((e, t) => [e.id, t])), a = [...n.value[e], ...r].sort((e, t) => (i.get(e.id) ?? 2 ** 53 - 1) - (i.get(t.id) ?? 2 ** 53 - 1));
				n.value = {
					...n.value,
					[e]: a
				};
			}
		}), Promise.resolve();
	}
	async function M(e, t) {
		let r = Q(), i = st(n.value[e], t);
		n.value = {
			...n.value,
			[e]: i
		};
		let a = f.then(() => r.capabilities.assets.reorder(e, i.map((e) => e.id)));
		f = a.catch(() => void 0);
		try {
			await a;
		} catch (t) {
			throw await T(e).catch(() => void 0), t;
		}
	}
	async function P(e, t) {
		let n = Q().capabilities.assets;
		return n.store_blob === void 0 ? null : n.store_blob(e, t);
	}
	async function F(e) {
		let t = Q().capabilities.assets;
		return t.read_blob === void 0 ? null : t.read_blob(e);
	}
	async function ee() {
		let e = Q(), t = await e.capabilities.prompt_presets.load();
		return e.stopped || S(t), t;
	}
	function I(e, t = e) {
		a.value = e, o.value = t, s.value += 1, c.value = null, l.value.status !== "pending" && (l.value = We);
	}
	async function te(e) {
		let t = Q();
		i.value = e;
		try {
			let n = await t.capabilities.prompt_presets.load_draft(e);
			return t.stopped || i.value !== e ? null : (I(n), n);
		} catch (t) {
			return i.value === e && (I(null), c.value = N(t)), null;
		}
	}
	function ne() {
		i.value = null, I({
			id: null,
			display_name: "",
			group: null,
			fixed_positive_prompt: "",
			fixed_negative_prompt: "",
			replacement_rules: [],
			regex_rules: []
		});
	}
	function re(e) {
		a.value !== null && (a.value = {
			...a.value,
			...e
		});
	}
	function ie(e) {
		let t = Q();
		return nt(() => l.value, (e) => {
			l.value = e;
		}, async () => {
			let n = s.value, c = JSON.stringify(e), l = {
				...e,
				display_name: e.display_name.trim()
			}, u = await t.capabilities.prompt_presets.save_draft(l);
			p.has(u.id) || (r.value = q(r.value, u, (e) => e.id));
			let d = a.value;
			if (d !== null && s.value === n) {
				let t = {
					...l,
					id: u.id
				};
				o.value = t, a.value = JSON.stringify(d) === c ? t : {
					...d,
					id: u.id
				}, i.value === e.id && (i.value = u.id);
			}
			return u;
		});
	}
	async function L(e, t) {
		let n = Q();
		u.value = !0;
		try {
			let i = await n.capabilities.prompt_presets.duplicate(e, t);
			return n.stopped || (r.value = q(r.value, i, (e) => e.id)), i;
		} finally {
			u.value = !1;
		}
	}
	function R(e, t) {
		return ae([e], t);
	}
	function ae(e, t) {
		let n = new Set(e.filter((e) => !p.has(e)));
		if (n.size === 0) return Promise.resolve();
		let s = Q(), c = J(), l = r.value, u = n.size === 1 ? l.find((e) => n.has(e.id))?.display_name ?? null : null;
		for (let e of n) p.add(e);
		r.value = l.filter((e) => !n.has(e.id)), i.value !== null && n.has(i.value) && (i.value = null);
		let d = a.value?.id ?? null, f = a.value !== null && d !== null && n.has(d) ? {
			draft: a.value,
			baseline: o.value
		} : null;
		return f !== null && I(null), c.defer_deletion({
			subject: {
				label: u,
				count: n.size
			},
			...t,
			commit: async () => {
				let [e, ...t] = n;
				e !== void 0 && t.length === 0 ? await s.capabilities.prompt_presets.remove(e) : await s.capabilities.prompt_presets.bulk_remove([...n]);
				for (let e of n) p.delete(e);
			},
			restore: () => {
				for (let e of n) p.delete(e);
				let e = new Set(r.value.map((e) => e.id)), t = l.filter((t) => n.has(t.id) && !e.has(t.id));
				if (t.length > 0) {
					let e = new Map(l.map((e, t) => [e.id, t]));
					r.value = [...r.value, ...t].sort((t, n) => (e.get(t.id) ?? 2 ** 53 - 1) - (e.get(n.id) ?? 2 ** 53 - 1));
				}
				f !== null && a.value === null && i.value === null && (i.value = d, I(f.draft, f.baseline));
			}
		}), Promise.resolve();
	}
	function z(e, t) {
		return Q().capabilities.prompt_presets.test_regex(e, t);
	}
	return {
		active_tab: e,
		active_category: t,
		records: n,
		prompt_presets: r,
		selected_preset_id: i,
		preset_draft: a,
		preset_baseline: o,
		preset_session: s,
		preset_load_error: c,
		preset_save_command: l,
		duplicating_preset: u,
		category_counts: m,
		set_active_tab: _,
		set_active_category: v,
		set_records: y,
		set_category_records: b,
		apply_asset_event: x,
		set_prompt_presets: S,
		apply_preset_event: C,
		load: w,
		load_category: T,
		save: E,
		duplicate: O,
		remove: A,
		bulk_remove: j,
		reorder: M,
		store_blob: P,
		read_blob: F,
		load_prompt_presets: ee,
		select_prompt_preset: te,
		start_new_prompt_preset: ne,
		update_prompt_draft: re,
		save_prompt_preset: ie,
		duplicate_prompt_preset: L,
		remove_prompt_preset: R,
		bulk_remove_prompt_presets: ae,
		test_prompt_regex: z
	};
}), ct = W("providers", () => {
	let e = k([]), t = k(null), n = k([]), r = k({}), i = k(/* @__PURE__ */ new Set()), a = k(/* @__PURE__ */ new Set()), o = D(() => e.value.filter((e) => !a.value.has(e.id))), s = D(() => {
		let n = Z().settings;
		return n === null ? t.value ?? e.value[0]?.id ?? null : n.active_provider_profile_id;
	}), c = D(() => e.value.find((e) => e.id === s.value) ?? null);
	function l(n) {
		e.value = n, t.value === null && n[0] !== void 0 && (t.value = n[0].id);
	}
	function u(t) {
		e.value = q(e.value, t, (e) => e.id);
	}
	function d(t) {
		t.type === "profile_upserted" ? u(t.profile) : e.value = e.value.filter((e) => e.id !== t.profile_id);
	}
	async function f() {
		let e = Q(), t = await e.capabilities.profiles.load();
		return e.stopped || l(t), t;
	}
	async function p(e) {
		t.value = e, await Z().update({ active_provider_profile_id: e });
	}
	async function m(e) {
		let t = Q(), n = await t.capabilities.profiles.save(e);
		return t.stopped || u(n), c.value === null && await p(n.id), n;
	}
	async function h(e, t) {
		let n = Q(), r = await n.capabilities.profiles.duplicate(e, t);
		return n.stopped || u(r), r;
	}
	function g(e, t) {
		let n = new Set(a.value);
		t ? n.add(e) : n.delete(e), a.value = n;
	}
	async function _(t) {
		let n = Q();
		await n.capabilities.profiles.remove(t), n.stopped || (e.value = e.value.filter((e) => e.id !== t)), g(t, !1), s.value === t && await p(o.value.find((e) => e.id !== t)?.id ?? null);
	}
	function v(e) {
		return Q().capabilities.profiles.test_connection(e);
	}
	async function y(e) {
		let t = Q(), n = new Set(i.value);
		n.add(e), i.value = n;
		try {
			let n = await t.capabilities.profiles.list_provider_models(e);
			return t.stopped || (r.value = {
				...r.value,
				[e]: n
			}), n;
		} finally {
			let t = new Set(i.value);
			t.delete(e), i.value = t;
		}
	}
	function b(e) {
		return Q().capabilities.profiles.inspect_comfyui(e);
	}
	function x(e) {
		return Q().capabilities.profiles.list_comfyui_workflows(e);
	}
	function S(e, t) {
		return Q().capabilities.profiles.read_comfyui_workflow(e, t);
	}
	async function C(e, t) {
		let n = Q(), r = await n.capabilities.profiles.set_credential(e, t);
		return n.stopped || u(r), r;
	}
	async function w(e) {
		let t = Q(), n = await t.capabilities.profiles.clear_credential(e);
		return t.stopped || u(n), n;
	}
	async function T(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_novelai_defaults(e, t);
		return n.stopped || u(r), r;
	}
	async function E(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_sd_webui_defaults(e, t);
		return n.stopped || u(r), r;
	}
	async function O(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_openai_defaults(e, t);
		return n.stopped || u(r), r;
	}
	async function A(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_google_defaults(e, t);
		return n.stopped || u(r), r;
	}
	async function j(e, t) {
		let n = Q(), r = await n.capabilities.profiles.save_prompt_tags(e, t);
		return n.stopped || u(r), r;
	}
	function M(e) {
		let { novelai: t, profiles: n } = Q().capabilities;
		return e === s.value ? t.get_account() : n.load_novelai_account(e);
	}
	async function N() {
		let e = Q(), t = await e.capabilities.novelai.load();
		return e.stopped || (n.value = t), t;
	}
	async function P() {
		let e = Q(), t = await e.capabilities.novelai.refresh_models();
		return e.stopped || (n.value = t), t;
	}
	return {
		profiles: e,
		visible_profiles: o,
		active_profile_id: s,
		active_profile: c,
		novelai_models: n,
		provider_model_catalogs: r,
		loading_models: i,
		set_profiles: l,
		apply_event: d,
		load: f,
		set_active: p,
		save: m,
		duplicate: h,
		set_pending_removal: g,
		remove: _,
		test_connection: v,
		list_provider_models: y,
		inspect_comfyui: b,
		list_comfyui_workflows: x,
		read_comfyui_workflow: S,
		set_credential: C,
		clear_credential: w,
		save_novelai_defaults: T,
		save_sd_webui_defaults: E,
		save_openai_defaults: O,
		save_google_defaults: A,
		save_prompt_tags: j,
		load_novelai_account: M,
		load_novelai_models: N,
		refresh_novelai_models: P
	};
}), Z = W("settings", () => {
	let e = k(null), t = k({
		state: "unavailable",
		secret_count: 0
	}), n = k(We), r = k("saved"), i = k(null), a = k([]), o = k(!1), s = Promise.resolve(null);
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
		return c(i), ct().set_profiles(a), i.settings;
	}
	function f(t) {
		let a = s.then(async () => {
			if (e.value === null) return null;
			let a = typeof t == "function" ? t(e.value) : t;
			r.value = "saving", i.value = null, n.value = { status: "pending" };
			try {
				let e = await d(a);
				return r.value = "saved", n.value = {
					status: "success",
					result: e
				}, e;
			} catch (e) {
				let t = { code: N(e) };
				return r.value = "error", i.value = t, n.value = {
					status: "error",
					failure: t
				}, null;
			}
		});
		return s = a, a;
	}
	function p(e) {
		return f((t) => ({ ui: {
			...t.ui,
			...e
		} }));
	}
	function m(e) {
		return f((t) => ({ illustration: {
			...t.illustration,
			...e
		} }));
	}
	function h(e) {
		return f((t) => ({ translation: {
			...t.translation,
			...e
		} }));
	}
	function g(e) {
		return f((t) => ({ world_info_overrides: {
			...t.world_info_overrides,
			...e
		} }));
	}
	function _(e) {
		return f((t) => ({ vocabulary_remote: {
			...t.vocabulary_remote,
			...e
		} }));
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
		let n = Q(), r = await n.capabilities.settings.reset_browser_secret_vault();
		n.stopped || (t.value = r, ct().set_profiles(await n.capabilities.profiles.load()), e.value?.vocabulary_remote.token_saved === !0 && await _({ token_saved: !1 }));
	}
	function D(e) {
		return Q().capabilities.settings.set_vocabulary_token(e);
	}
	function O() {
		return Q().capabilities.settings.clear_vocabulary_token();
	}
	function A(e, t) {
		return Q().capabilities.settings.import_vocabulary_package(e, t);
	}
	function j() {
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
	async function P(e) {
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
		import_vocabulary_package: A,
		cancel_vocabulary_import: j,
		export_archive: M,
		import_archive: P
	};
}), lt = {
	width: 1240,
	height: 820,
	maximized: !1
}, ut = 2560, dt = 1600;
function ft(e, t, n) {
	return Math.min(n, Math.max(t, Math.round(e)));
}
function pt(e) {
	return {
		width: ft(e.width, 640, ut),
		height: ft(e.height, 480, dt),
		maximized: e.maximized
	};
}
var mt = W("shell", () => {
	let e = k(!1), t = k("settings"), n = k("illustration"), r = k(null), i = k("light"), a = k(null), o = k(null), s = k(null), c = k(null), l = k(null), u = k({ ...lt }), d = k(!1), f = k(364), p = k(null), m = k(/* @__PURE__ */ new Set()), h = k(/* @__PURE__ */ new Map()), g = k([]), _ = D(() => {
		let e = Z();
		return a.value ?? e.settings?.ui.color_mode ?? "system";
	}), v = D(() => _.value === "system" ? i.value : _.value), b = D(() => {
		let e = Z();
		return o.value ?? e.settings?.ui.mood ?? "atelier";
	}), x = D(() => {
		let e = Z();
		return s.value ?? e.settings?.ui.radius ?? "soft";
	}), S = D(() => {
		let e = Z();
		return c.value ?? e.settings?.ui.density ?? "comfortable";
	}), C = D(() => {
		let e = Z();
		return l.value ?? e.settings?.ui.rail ?? "floating";
	});
	y(() => Z().settings?.ui, () => {
		M();
	}, { flush: "sync" });
	let w = D(() => !d.value), T = D(() => tt(g.value));
	function E() {
		e.value = !0;
	}
	function O() {
		e.value = !1;
	}
	function A() {
		e.value = !e.value;
	}
	function j(e) {
		i.value = e;
	}
	function M() {
		a.value = null, o.value = null, s.value = null, c.value = null, l.value = null;
	}
	function N(e) {
		let t = e.ui;
		M(), f.value = ft(t.inspector_width, 240, 720), t.window_bounds !== null && (u.value = pt(t.window_bounds));
	}
	function P(e) {
		let t = Z(), n = t.settings?.ui;
		n !== void 0 && t.update({ ui: {
			...n,
			...e
		} });
	}
	function F(e) {
		a.value = e, P({ color_mode: e });
	}
	function ee() {
		F(v.value === "dark" ? "light" : "dark");
	}
	function I(e) {
		o.value = e, P({ mood: e });
	}
	function te() {
		I(Ge[(Ge.indexOf(b.value) + 1) % Ge.length] ?? "atelier");
	}
	function ne(e) {
		s.value = e, P({ radius: e });
	}
	function re(e) {
		c.value = e, P({ density: e });
	}
	function ie(e) {
		l.value = e, P({ rail: e });
	}
	function L(e) {
		t.value = e;
	}
	function R(e) {
		let i = Ke(e);
		t.value = i.route, i.route === "settings" ? (n.value = i.settings_section, r.value = i.settings_anchor) : i.library_category !== null && X().set_active_tab(i.library_category);
	}
	function ae() {
		r.value = null;
	}
	function z(e, t = !0) {
		let n = pt(e);
		u.value = n, t && P({ window_bounds: n });
	}
	function oe() {
		z({
			...u.value,
			maximized: !u.value.maximized
		}, !0);
	}
	let B = null;
	function se(e, t = !0) {
		let n = ft(e, 240, 720);
		f.value = n, t && (B !== null && clearTimeout(B), B = setTimeout(() => {
			B = null, P({ inspector_width: n });
		}, 300));
	}
	function ce(e, t = !1) {
		d.value = !e, t && P({ inspector_collapsed: e });
	}
	function le(e) {
		e !== void 0 && (p.value = e), d.value = !0;
	}
	function ue() {
		d.value = !1;
	}
	function V(e) {
		p.value = e, d.value = e !== null;
	}
	function de(e, t) {
		let n = new Set(m.value);
		t ? n.add(e) : n.delete(e), m.value = n;
	}
	function fe(e, t) {
		let n = new Map(h.value);
		t === null ? n.delete(e) : n.set(e, t), h.value = n;
	}
	function pe(e) {
		g.value = e;
	}
	function me(e) {
		g.value = e.type === "job_updated" ? q(g.value, e.job, (e) => e.job_id) : g.value.filter((t) => t.job_id !== e.job_id);
	}
	async function he() {
		let e = Q(), t = g.value.filter((e) => e.state === "failed");
		await e.capabilities.generation.dismiss(t.map((e) => e.job_id));
	}
	async function ge(e) {
		let t = await Q().capabilities.generation.cancel(e);
		return me({
			type: "job_updated",
			job: t
		}), t;
	}
	async function _e(e) {
		let t = await Q().capabilities.generation.retry(e);
		return me({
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
		mood: b,
		radius: x,
		density: S,
		rail: C,
		window_bounds: u,
		inspector_open: d,
		inspector_collapsed: w,
		inspector_width: f,
		inspector_selection: p,
		loading: m,
		failures: h,
		jobs: g,
		tasks: T,
		open_studio: E,
		close_studio: O,
		toggle_studio: A,
		set_system_color_mode: j,
		hydrate_from_settings: N,
		set_color_mode: F,
		toggle_color_mode: ee,
		set_mood: I,
		cycle_mood: te,
		set_radius: ne,
		set_density: re,
		set_rail: ie,
		set_route: L,
		set_settings_section: R,
		clear_settings_anchor: ae,
		set_window_bounds: z,
		toggle_maximized: oe,
		set_inspector_width: se,
		set_inspector_collapsed: ce,
		open_inspector: le,
		close_inspector: ue,
		select_inspector_record: V,
		set_loading: de,
		set_failure: fe,
		set_jobs: pe,
		apply_generation_event: me,
		dismiss_failed_tasks: he,
		cancel_job: ge,
		retry_job: _e
	};
}), ht = "imported", gt = 864e5;
function _t(e) {
	return [...e].sort((e, t) => e.created_at === t.created_at ? 0 : e.created_at < t.created_at ? 1 : -1);
}
function vt(e) {
	switch (e) {
		case "all": return null;
		case "today": return new Date((/* @__PURE__ */ new Date()).setHours(0, 0, 0, 0)).toISOString();
		case "week": return (/* @__PURE__ */ new Date(Date.now() - 7 * gt)).toISOString();
		case "month": return (/* @__PURE__ */ new Date(Date.now() - 30 * gt)).toISOString();
	}
}
function yt(e) {
	return e.detached_from_message || e.quarantined && !e.corrupted;
}
function bt(e, t) {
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
var xt = W("gallery", () => {
	let e = k([]), t = k(null), n = k(null), r = k(/* @__PURE__ */ new Set()), i = k(/* @__PURE__ */ new Set()), a = k(""), o = k("all"), s = k("all"), c = k("all"), l = /* @__PURE__ */ new Set(), u = D(() => e.value.find((e) => e.id === t.value) ?? null), d = D(() => e.value.find((e) => e.id === n.value) ?? null), f = D(() => [...new Set(e.value.map((e) => e.provider_id ?? "imported"))]), p = D(() => {
		let t = vt(s.value);
		return e.value.filter((e) => o.value !== "all" && (e.provider_id ?? "imported") !== o.value || c.value === "pinned" && !e.pinned || c.value === "detached" && !yt(e) || c.value === "corrupted" && !e.corrupted || t !== null && e.created_at < t ? !1 : bt(e, a.value));
	});
	function m(t) {
		e.value = _t(t.filter((e) => !l.has(e.id)));
	}
	function h(t) {
		l.has(t.id) || (e.value = _t(q(e.value, t, (e) => e.id)));
	}
	function g(r) {
		if (r.type === "record_upserted") h(r.record);
		else if (e.value = e.value.filter((e) => e.id !== r.record_id), t.value === r.record_id && (t.value = null), n.value === r.record_id && (n.value = null), i.value.has(r.record_id)) {
			let e = new Set(i.value);
			e.delete(r.record_id), i.value = e;
		}
	}
	async function _() {
		let e = Q(), t = await e.capabilities.gallery.load();
		return e.stopped || m(t), t;
	}
	function v(e, n = !0) {
		t.value = e, n && mt().select_inspector_record(e === null ? null : {
			kind: "gallery_record",
			record_id: e
		});
	}
	function y(e) {
		n.value = e;
	}
	function b() {
		n.value = null;
	}
	async function x(e, t) {
		if (!r.value.has(e)) {
			r.value = /* @__PURE__ */ new Set([...r.value, e]);
			try {
				await t();
			} finally {
				r.value = new Set([...r.value].filter((t) => t !== e));
			}
		}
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
	function T() {
		i.value = /* @__PURE__ */ new Set();
	}
	function E() {
		a.value = "", o.value = "all", s.value = "all", c.value = "all";
	}
	function O(e) {
		return Q().capabilities.gallery.read_bytes(e);
	}
	function A(e) {
		return Q().capabilities.gallery.read_thumbnail(e);
	}
	function j(e) {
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
	async function P(e) {
		for (let t of e) await N(t);
	}
	async function F(e) {
		let t = Q(), n = await t.capabilities.gallery.import_image(e);
		return t.stopped || (h(n), Y().refresh()), n;
	}
	async function ee(e, t) {
		let n = Q(), r = await n.capabilities.gallery.update_metadata(e, t);
		return n.stopped || h(r), r;
	}
	async function I(t, n) {
		let r = n.trim();
		if (r === "") return null;
		let i = e.value.find((e) => e.id === t);
		return i === void 0 ? null : i.tags.includes(r) ? i : ee(t, { tags: [...i.tags, r] });
	}
	async function te(t, n) {
		let r = e.value.find((e) => e.id === t);
		return r === void 0 ? null : ee(t, { tags: r.tags.filter((e) => e !== n) });
	}
	async function ne(e, t) {
		let n = t.trim();
		if (n !== "") for (let t of e) await I(t, n);
	}
	function re(r, a, o) {
		if (r.length === 0) return Promise.resolve();
		let s = J(), c = mt(), u = new Set(r), d = e.value;
		for (let e of u) l.add(e);
		if (e.value = d.filter((e) => !u.has(e.id)), t.value !== null && u.has(t.value) && (t.value = null, c.select_inspector_record(null)), n.value !== null && u.has(n.value) && (n.value = null), i.value.size > 0) {
			let e = new Set(i.value);
			for (let t of u) e.delete(t);
			i.value = e;
		}
		let f = () => {
			for (let e of u) l.delete(e);
		}, p = !1;
		return s.defer_deletion({
			subject: {
				label: null,
				count: u.size
			},
			...o,
			commit: async () => {
				try {
					await a();
				} catch (e) {
					throw f(), await _(), p = !0, e;
				}
				f(), Y().refresh();
			},
			restore: () => {
				if (p) return;
				f();
				let t = new Set(e.value.map((e) => e.id)), n = d.filter((e) => u.has(e.id) && !t.has(e.id));
				e.value = _t([...e.value, ...n]);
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
		redrawing_ids: r,
		checked_ids: i,
		search_query: a,
		provider_filter: o,
		time_filter: s,
		status_filter: c,
		available_providers: f,
		filtered_records: p,
		set_records: m,
		apply_event: g,
		load: _,
		select_record: v,
		open_preview: y,
		close_preview: b,
		while_redrawing: x,
		toggle_checked: S,
		set_checked: C,
		toggle_select_all_visible: w,
		clear_checked: T,
		reset_filters: E,
		read_bytes: O,
		read_thumbnail: A,
		reveal_source: j,
		pin: M,
		detach_from_message: N,
		bulk_detach: P,
		import_image: F,
		update_metadata: ee,
		add_tag: I,
		remove_tag: te,
		bulk_add_tag: ne,
		delete_record: ie,
		bulk_delete: L
	};
}), Q = W("studio_runtime", () => {
	let e = A(m(Ue())), t = k(!1), n = k(!1), r = [];
	function i(t) {
		e.value = m(t);
	}
	function a(e, t, r, i = !1) {
		let a = mt();
		return i || a.set_loading(e, !0), t().then((t) => {
			n.value || (r(t), a.set_failure(e, null));
		}).catch((t) => {
			n.value || a.set_failure(e, Xe(t, qe));
		}).finally(() => {
			i || a.set_loading(e, !1);
		});
	}
	function o(t = {}) {
		let n = t.silent ?? !1, r = e.value, i = mt(), o = ct(), s = X(), c = xt();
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
		let c = e.value, l = mt(), u = ct(), d = X(), f = xt(), p = Y(), m = Z();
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
		let e = J().flush_pending_deletions();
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
}), St = l({
	name: t(),
	prompt: t(),
	negative_prompt: t(),
	center: l({
		x: r().min(0).max(1),
		y: r().min(0).max(1)
	}).optional()
}), Ct = l({
	id: t().min(1),
	enabled: n(),
	scene: t(),
	excerpt: t(),
	characters: o(t()),
	size: l({
		width: r().int().positive(),
		height: r().int().positive()
	}),
	positive_prompt: t(),
	negative_prompt: t(),
	character_prompts: o(St),
	image_ids: o(t()),
	active_image_id: t().nullable(),
	last_error: t().nullable()
}), wt = l({
	display_name: t(),
	kind: c([
		"story",
		"prompt",
		"strip"
	]),
	created_at: t(),
	story: t().default(""),
	worldbooks: o(t()).default([]),
	chat_id: t().nullable().default(null),
	from_message: r().int().nullable().default(null),
	to_message: r().int().nullable().default(null),
	style: c(["strip", "default"]).default("strip"),
	scenes: o(Ct)
});
function Tt(e) {
	let t = wt.safeParse(e.payload);
	return t.success ? {
		...t.data,
		id: e.id
	} : null;
}
function Et(e) {
	let { id: t, ...n } = e;
	return wt.parse(JSON.parse(JSON.stringify(n)));
}
//#endregion
//#region src/ui/stores/use_creation_store.ts
var Dt = 600, Ot = W("creation", () => {
	let e = M(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = M(/* @__PURE__ */ new Set()), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = k(null), s = k(!1), c = k(null), l = M(/* @__PURE__ */ new Map()), u = k("story"), d = k({
		text: "",
		worldbooks: []
	}), f = k({
		positive: "",
		negative: "",
		size: {
			width: 832,
			height: 1216
		},
		count: 1
	}), m = M(/* @__PURE__ */ new Map()), h = M(/* @__PURE__ */ new Map()), g = D(() => {
		let t = X().records.creation.map((t) => e.get(t.id) ?? Tt(t)).filter((e) => e !== null);
		for (let n of e.values()) t.some((e) => e.id === n.id) || t.push(n);
		return t.sort((e, t) => t.created_at.localeCompare(e.created_at));
	}), _ = D(() => g.value.find((e) => e.id === o.value) ?? null), v = D(() => r.size);
	function y() {
		return Z().settings?.illustration.strip ?? p;
	}
	function b(t) {
		let n = e.get(t);
		if (n !== void 0) return n;
		let r = X().records.creation.find((e) => e.id === t);
		return r === void 0 ? null : Tt(r);
	}
	function x(e) {
		c.value !== null && c.value.target.id === o.value && (c.value = null), o.value = e;
	}
	function S(t) {
		let n = a.get(t);
		n !== void 0 && (clearTimeout(n), a.delete(t));
		let r = X(), o = (i.get(t) ?? Promise.resolve(!0)).then(async () => {
			let n = e.get(t);
			if (n !== void 0) {
				let e = Et(n);
				await r.save("creation", {
					id: t,
					category: "creation",
					record_key: t,
					display_name: e.display_name,
					payload: e
				});
			}
			return l.delete(t), !0;
		}).catch((e) => (l.set(t, N(e)), !1));
		return i.set(t, o), o.then((n) => {
			n && i.get(t) === o && (i.delete(t), a.has(t) || e.delete(t));
		}), o;
	}
	function C(t) {
		return e.set(t.id, t), S(t.id);
	}
	async function w(e, t) {
		let n = b(e);
		if (n === null) return null;
		let r = Et(n), i = {
			...r,
			id: crypto.randomUUID(),
			display_name: t,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			scenes: r.scenes.map((e) => ({
				...e,
				id: crypto.randomUUID()
			}))
		};
		return {
			id: i.id,
			saved: await C(i)
		};
	}
	function T(n, r, i = { debounce: !1 }) {
		let o = t.get(n);
		if (o !== void 0) {
			r(o);
			return;
		}
		let s = b(n);
		if (s === null) return;
		if (e.has(n) || e.set(n, s), r(e.get(n) ?? s), !i.debounce) {
			S(n);
			return;
		}
		let c = a.get(n);
		c !== void 0 && clearTimeout(c), a.set(n, setTimeout(() => {
			S(n);
		}, Dt));
	}
	async function E(n, r) {
		a.has(n) && S(n), await i.get(n);
		let s = b(n);
		if (s === null) return;
		t.set(n, s), e.delete(n), i.delete(n), l.delete(n), o.value === n && (o.value = null);
		let c = () => {
			t.delete(n), C(s), r?.();
		}, u = X();
		if (u.records.creation.some((e) => e.id === n)) {
			await u.remove("creation", n, void 0, c);
			return;
		}
		J().defer_deletion({
			subject: {
				label: s.display_name,
				count: 1
			},
			commit: () => Promise.resolve(),
			restore: c
		});
	}
	function O(e, t, r) {
		let i = b(e)?.scenes ?? [], a = i.findIndex((e) => e.id === t), o = i[a];
		o !== void 0 && (n.set(t, o), T(e, (e) => {
			e.scenes = e.scenes.filter((e) => e.id !== t);
		}), J().defer_deletion({
			subject: {
				label: r,
				count: 1
			},
			commit: () => (n.delete(t), Promise.resolve()),
			restore: () => {
				n.delete(t), T(e, (e) => {
					e.scenes.splice(Math.min(a, e.scenes.length), 0, o);
				});
			}
		}));
	}
	async function A(e, t) {
		if (s.value) return null;
		s.value = !0, c.value = null;
		try {
			return await t();
		} catch (t) {
			return c.value = {
				target: e,
				code: N(t)
			}, null;
		} finally {
			s.value = !1;
		}
	}
	async function j(e, t, i) {
		let a = i.filter((e) => !r.has(e));
		for (let e of a) r.add(e);
		for (let i of a) {
			let a = b(t), o = a?.scenes.find((e) => e.id === i);
			if (a === null || o === void 0) {
				r.delete(i);
				continue;
			}
			let s = a.kind === "strip" ? {
				settings: y(),
				style: a.style
			} : null, c = null, l = null;
			try {
				c = await e.generate(te(o, s));
			} catch (e) {
				l = N(e);
			}
			r.delete(i), T(t, (e) => {
				let t = e.scenes.find((e) => e.id === i) ?? n.get(i);
				t !== void 0 && (c !== null && (t.image_ids.push(c), t.active_image_id = c), t.last_error = l);
			});
		}
	}
	async function P() {
		let e = /* @__PURE__ */ new Set([...a.keys(), ...l.keys()]);
		await Promise.all([...e].map((e) => S(e))), await Promise.all(i.values());
	}
	return {
		list: g,
		selected_id: o,
		selected: _,
		pending_scenes: r,
		pending: r,
		active_queue_count: v,
		planning: s,
		plan_error: c,
		save_errors: l,
		mode: u,
		new_story: d,
		new_prompt: f,
		story_edits: m,
		prompt_edits: h,
		get: b,
		select: x,
		add: C,
		duplicate: w,
		edit: T,
		remove: E,
		remove_scene: O,
		plan: A,
		generate: j,
		flush_all: P
	};
}), kt = l({
	id: t().min(1),
	name: t().max(40),
	instruction: t().max(2e3),
	max_rounds: r().int().min(0).max(3),
	output: c(["entries", "message"])
}), At = l({
	label: t().trim().min(1).max(80),
	detail: t().max(240)
}), jt = l({
	text: t().trim().min(1).max(240),
	why: t().max(240),
	multiple: n(),
	options: o(At).min(2).max(5)
}), Mt = l({
	question: jt,
	selected: o(t()),
	other: t()
}), Nt = l({
	id: t().min(1),
	title: t().trim().min(1).max(120),
	constant: n(),
	keys: o(t().trim().min(1)),
	content: t().max(8e3)
}), Pt = l({
	speaker: t().trim().min(1).max(80),
	text: t().min(1).max(2e4)
}), Ft = l({
	status: c([
		"pending",
		"asking",
		"done",
		"stale"
	]),
	answers: o(Mt),
	question: jt.nullable(),
	entries: o(Nt),
	message: Pt.nullable()
}), It = i("kind", [
	l({ kind: s("analysis") }),
	l({ kind: s("current") }),
	l({
		kind: s("proxy_preset"),
		proxy_preset: t().min(1)
	})
]), Lt = l({
	entry_id: t().min(1),
	uid: r().int(),
	name: t(),
	constant: n(),
	keys: o(t()),
	content: t()
}), Rt = l({
	name: t(),
	description: t(),
	personality: t(),
	scenario: t(),
	first_message: t()
}), zt = l({
	kind: s("draft"),
	display_name: t(),
	created_at: t(),
	description: t().max(4e3),
	template_name: t(),
	steps: o(kt).min(1).max(12),
	states: o(Ft),
	current: r().int().min(0),
	started: n(),
	connection: It,
	preset_name: t().min(1),
	worldbooks: o(t()).max(20),
	card: Rt.nullable().default(null),
	use_greeting: n().default(!1),
	written: a(t(), o(Lt)).default({})
}), Bt = l({
	kind: s("template"),
	display_name: t().max(60),
	created_at: t(),
	steps: o(kt).min(1).max(12)
}), Vt = "builtin-default", Ht = [
	"genre",
	"world",
	"cast",
	"rules",
	"opening"
];
function Ut(e, t) {
	let n = {
		genre: 2,
		world: 3,
		cast: 3,
		rules: 2,
		opening: 1
	};
	return {
		id: Vt,
		builtin: !0,
		kind: "template",
		display_name: t,
		created_at: "1970-01-01T00:00:00.000Z",
		steps: Ht.map((t) => ({
			id: t,
			...e(t),
			max_rounds: n[t],
			output: t === "opening" ? "message" : "entries"
		}))
	};
}
function Wt() {
	return {
		status: "pending",
		answers: [],
		question: null,
		entries: [],
		message: null
	};
}
function Gt(e) {
	return e.entries.length > 0 || e.message !== null;
}
function Kt(e, t) {
	e.states.forEach((e, n) => {
		n > t && (e.status === "done" || e.status === "stale") && (e.status = "stale");
	});
}
function qt(e, t) {
	e.description = t, Kt(e, -1);
}
function Jt(e) {
	for (let t of e.states) t.status === "asking" && t.question === null && (t.status = Gt(t) ? "stale" : "pending");
}
function Yt(e) {
	let t = zt.safeParse(e.payload);
	if (!t.success) return null;
	let n = t.data;
	for (; n.states.length < n.steps.length;) n.states.push(Wt());
	return n.states.length = n.steps.length, Jt(n), {
		...n,
		current: Math.min(n.current, n.steps.length - 1),
		id: e.id
	};
}
function Xt(e) {
	let t = Bt.safeParse(e.payload);
	return t.success ? {
		...t.data,
		id: e.id,
		builtin: !1
	} : null;
}
function Zt(e) {
	return JSON.parse(JSON.stringify(e));
}
//#endregion
//#region src/modules/opening/opening_requests.ts
var $ = { type: "string" }, Qt = {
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
}, $t = {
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
}, en = {
	name: "tavern_canvas_opening_entries",
	value: {
		type: "object",
		properties: { entries: {
			type: "array",
			items: $t
		} },
		required: ["entries"],
		additionalProperties: !1
	}
}, tn = {
	name: "tavern_canvas_opening_entry",
	value: {
		type: "object",
		properties: { entry: $t },
		required: ["entry"],
		additionalProperties: !1
	}
}, nn = {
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
}, rn = [
	"[Inkwell opening builder]",
	"You help the user build the opening of a roleplay story one step at a time: its world, characters, rules and first scene.",
	"Write every value in the language of the user's description.",
	"The user's own character is {{user}}. Refer to them only as {{user}} and never decide their appearance, personality or past.",
	"Keep everything consistent with what is settled below and with any world info you were given."
];
function an(e) {
	let t = [...e.selected, ...e.other.trim() === "" ? [] : [e.other.trim()]];
	return `- Q: ${e.question.text}\n  A: ${t.length === 0 ? "(left to you)" : t.join("; ")}`;
}
function on(e) {
	let t = e.constant ? "always active" : `keys: ${e.keys.join(", ")}`;
	return `- ${e.title} (${t}): ${e.content}`;
}
function sn(e, t) {
	let n = [];
	return e.steps.slice(0, t).forEach((t, r) => {
		let i = e.states[r];
		i === void 0 || i.status !== "done" && i.status !== "stale" || (n.push(`## ${t.name}`), n.push(...i.entries.map(on)), i.message !== null && n.push(`- Opening message by ${i.message.speaker}: ${i.message.text}`));
	}), n.length === 0 ? ["(nothing yet)"] : n;
}
function cn(e) {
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
function ln(e, t) {
	let n = e.steps[t], r = e.states[t];
	if (n === void 0 || r === void 0) throw RangeError(`The draft has no step ${String(t)}`);
	return [
		...rn,
		"",
		"The user's description:",
		e.description.trim(),
		...cn(e),
		"",
		"Settled so far:",
		...sn(e, t),
		"",
		`Current step: ${n.name}`,
		`What this step settles: ${n.instruction}`,
		"",
		"Answers given in this step:",
		...r.answers.length === 0 ? ["(none)"] : r.answers.map(an)
	];
}
function un(e) {
	let { card: t } = e;
	return [
		e.description,
		...t === null ? [] : [t.description, t.scenario],
		...t !== null && e.use_greeting ? [t.first_message] : [],
		...e.states.flatMap((e) => [...e.answers.flatMap((e) => [...e.selected, e.other]), ...e.entries.map((e) => `${e.title} ${e.content}`)])
	].join("\n");
}
function dn(e, t, n, r) {
	for (let r of I(e, t)) {
		let e;
		try {
			e = JSON.parse(r);
		} catch {
			continue;
		}
		let t = n.safeParse(e);
		if (t.success) return t.data;
	}
	throw new F(`The reply contains no ${r} JSON object`, e);
}
var fn = e((e) => typeof e == "object" && e && "options" in e && Array.isArray(e.options) ? {
	...e,
	options: e.options.slice(0, 5)
} : e, jt), pn = l({
	title: t().trim().min(1).max(120),
	constant: n(),
	keys: o(t()).transform((e) => [...new Set(e.map((e) => e.trim()).filter((e) => e !== ""))].slice(0, 12)),
	content: t().trim().min(1).max(8e3)
}), mn = 30;
function hn(e) {
	return {
		id: crypto.randomUUID(),
		...e,
		keys: e.constant ? [] : e.keys
	};
}
function gn(e, t) {
	let n = e.slice(0, mn).flatMap((e) => {
		let t = pn.safeParse(e);
		return t.success ? [hn(t.data)] : [];
	});
	if (n.length === 0) throw new F("The reply contains no valid entry", t);
	return {
		entries: n,
		dropped: e.length - n.length
	};
}
function _n(e, t) {
	return e.filter((e) => e.name === t).flatMap((e) => {
		try {
			return [JSON.parse(e.arguments)];
		} catch {
			return [null];
		}
	});
}
var vn = [
	"- One entry per distinct thing: the world overview, each faction, each place, each character, each group of rules.",
	"- title: '<kind>｜<name>', both in the language of the description, for example a faction, a place or a character.",
	"- constant: true only for what must always be in context: the world overview, hard rules of the world, narration and style requirements, content boundaries. Otherwise false.",
	"- keys: when constant is false, 1 to 5 words or names that appear in the story whenever this entry matters; [] when constant is true.",
	"- content: self-contained prose a storyteller can rely on, without referring to other entries by number."
], yn = [
	"The opening message is the first message of the roleplay, sent by the character who meets {{user}} first.",
	"- speaker: that character's name.",
	"- text: the whole message, following the narration person, style and length settled above, ending at a moment {{user}} can answer. Do not speak or act for {{user}}."
], bn = ["Ask only about a choice that changes what this step writes and that the description and the answers leave open. Never ask about anything already settled.", "A question has the question text, a one-sentence reason it matters (why), and 3 or 4 options, each a short label with a one-sentence detail. Set multiple to true only when several options can hold at once. Do not add an 'other' option; the user can always type their own."], xn = "ask_question", Sn = "add_entry", Cn = l({ entries: o(u()).min(1) });
function wn(e, t) {
	let n = [
		...ln(e, t),
		"",
		"Now write this step's result as world book entries.",
		...vn
	], r = (e) => gn(dn(e, "entries", Cn, "entries").entries, e);
	return {
		user_input: [...n, "Reply with only a JSON object of the form {\"entries\": [...]}."].join("\n"),
		json_schema: en,
		parse: r,
		tools: {
			tools: [{
				name: Sn,
				description: "Add one world book entry.",
				parameters: $t
			}],
			choice: "required",
			user_input: [...n, `Call ${Sn} once for each entry, all in this reply.`].join("\n"),
			parse: (e, t) => {
				let n = _n(e, Sn);
				return n.length === 0 ? r(t) : gn(n, t);
			}
		}
	};
}
var Tn = {
	name: "tavern_canvas_opening_question",
	value: {
		type: "object",
		properties: { question: Qt },
		required: ["question"],
		additionalProperties: !1
	}
}, En = l({ question: u() });
function Dn(e, t) {
	let n = fn.safeParse(e);
	if (!n.success) throw new F("The reply contains no well-formed question", t);
	return n.data;
}
function On(e) {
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
function kn(e, t, n, r) {
	let i = e.states[t], a = i?.message == null ? (i?.entries ?? []).map(on) : [`${i.message.speaker}: ${i.message.text}`], o = [
		...ln(e, t),
		"",
		"This step's current result:",
		...a.length === 0 ? ["(none yet)"] : a,
		"",
		a.length === 0 ? "The user wants to be asked one more question before the step is written." : "The user has read this result and wants to be asked one more question before the step is written again.",
		n.trim() === "" ? "Ask about the open choice whose answer would change the result the most: something the description and the answers left to you, or a decision in the result the user may want to make differently." : `The user wants the question to be about: ${n.trim()}. Ask about the choice within that which would change the result the most.`,
		...On(r),
		...bn
	], s = (e) => Dn(dn(e, "question", En, "question").question, e);
	return {
		user_input: [...o, "Reply with only a JSON object of the form {\"question\": {...}}."].join("\n"),
		json_schema: Tn,
		parse: s,
		tools: {
			tools: [{
				name: xn,
				description: "Ask the user one question with options.",
				parameters: Qt
			}],
			choice: { name: xn },
			user_input: [...o, `Call ${xn} once.`].join("\n"),
			parse: (e, t) => {
				let [n] = _n(e, xn);
				return n === void 0 ? s(t) : Dn(n, t);
			}
		}
	};
}
var An = "step_ready", jn = {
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
}, Mn = {
	name: "tavern_canvas_opening_next",
	value: {
		type: "object",
		properties: {
			aspects: jn,
			question: { anyOf: [Qt, { type: "null" }] }
		},
		required: ["aspects", "question"],
		additionalProperties: !1
	}
}, Nn = o(l({
	aspect: t().trim().min(1),
	settled: n()
})).min(1), Pn = l({
	aspects: u(),
	question: u()
});
function Fn(e, t, n) {
	let r = Nn.safeParse(e);
	if (!r.success) throw new F("The reply lists no aspects of the step", n);
	if (t != null) return Dn(t, n);
	if (r.data.some((e) => !e.settled)) throw new F("The reply leaves an aspect open without asking about it", n);
	return null;
}
function In(e, t, n) {
	let r = [
		...ln(e, t),
		"",
		"Before this step is written, check what it still needs from the user.",
		"First list 2 to 6 aspects this step must settle, taken from what this step settles, each a few words in the language of the description.",
		"An aspect is settled only when the user's description, a settled earlier step or an answer in this step states it. An aspect you would have to choose yourself is not settled.",
		`If any aspect is not settled, ask one question about the most important one; at most ${String(n)} more questions may be asked in this step. Only when every aspect is settled, ask nothing.`,
		...bn
	], i = (e) => {
		let t = dn(e, "aspects", Pn, "question");
		return Fn(t.aspects, t.question, e);
	};
	return {
		user_input: [...r, "Reply with only a JSON object of the form {\"aspects\": [{\"aspect\": \"...\", \"settled\": true or false}, ...], \"question\": {...} or null}."].join("\n"),
		json_schema: Mn,
		parse: i,
		tools: {
			tools: [{
				name: xn,
				description: "List the step's aspects and ask the user about the most important open one.",
				parameters: {
					type: "object",
					properties: {
						aspects: jn,
						question: Qt
					},
					required: ["aspects", "question"],
					additionalProperties: !1
				}
			}, {
				name: An,
				description: "List the step's aspects when every one is settled.",
				parameters: {
					type: "object",
					properties: { aspects: jn },
					required: ["aspects"],
					additionalProperties: !1
				}
			}],
			choice: "required",
			user_input: [...r, `Call ${xn} once to ask, or ${An} once when every aspect is settled.`].join("\n"),
			parse: (e, t) => {
				let [n] = _n(e, xn), [r] = _n(e, An), a = Pn.partial().safeParse(n ?? r);
				return a.success ? Fn(a.data.aspects, n === void 0 ? null : a.data.question, t) : i(t);
			}
		}
	};
}
function Ln(e, t, n) {
	return {
		user_input: [
			...ln(e, t),
			"",
			"Entries this step already has:",
			...(e.states[t]?.entries ?? []).map(on),
			"",
			`Rewrite only this entry, keeping its subject and fitting everything above: ${on(n)}`,
			...vn.slice(1),
			"Reply with only a JSON object of the form {\"entry\": {...}}."
		].join("\n"),
		json_schema: tn,
		parse: (e) => ({
			...hn(dn(e, "entry", l({ entry: pn }), "entry").entry),
			id: n.id
		})
	};
}
function Rn(e, t) {
	return {
		user_input: [
			...ln(e, t),
			"",
			"Now write the opening message.",
			...yn,
			"Reply with only a JSON object of the form {\"speaker\": \"...\", \"text\": \"...\"}."
		].join("\n"),
		json_schema: nn,
		parse: (e) => dn(e, "text", Pt, "opening message")
	};
}
var zn = .75, Bn = "submit_slim";
function Vn(e) {
	let t = e?.slim_concurrency ?? 4;
	return Math.max(1, Math.min(8, Math.floor(t)));
}
function Hn(e, t = 300) {
	return e.content.trim().length >= t && Me(e.content);
}
function Un(e) {
	let t = e.content.toLowerCase();
	return e.keys.filter((e) => !/^\/.*\/[a-z]*$/u.test(e) && t.includes(e.toLowerCase()));
}
function Wn(e, t, n = zn) {
	let r = t.trim();
	if (r === "" || r.length > e.content.trim().length * n) return !1;
	let i = r.toLowerCase();
	return Un(e).every((e) => i.includes(e.toLowerCase()));
}
var Gn = [
	"Condense the world book note below.",
	"- Keep every proper noun, number, rule, relationship and ability exactly as written, and keep each listed key word verbatim.",
	"- Keep the note's language. Keep {{char}}, {{user}} and other {{...}} macros exactly as they appear.",
	"- Drop rhetoric, repetition, flavour text and sample dialogue; write short `name: fact; fact` lines.",
	"- The condensed note must be at most 60% of the original length."
], Kn = {
	type: "object",
	properties: { slim: { type: "string" } },
	required: ["slim"],
	additionalProperties: !1
};
function qn(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		throw new F("The reply is not JSON", e);
	}
	let n = typeof t == "object" && t ? t.slim : void 0;
	if (typeof n != "string") throw new F("The reply has no condensed text", e);
	return n;
}
function Jn(e, t, n = {}) {
	let r = t.trim(), i = Math.round(Math.min(.95, Math.max(.2, n.slim_max_ratio ?? .75)) * 100), a = [
		...n.slim_max_ratio === void 0 ? Gn : [...Gn.slice(0, -1), `- The condensed note must be at most ${String(i)}% of the original length.`],
		...r === "" ? [] : [
			"",
			"The user's requirements for the condensed note; where they conflict with the rules above, follow the user:",
			r
		],
		"",
		`Title: ${e.name}`,
		`Keys: ${e.keys.length === 0 ? "(always active)" : e.keys.join(", ")}`,
		"",
		e.content.trim()
	];
	return {
		preamble: [{
			role: "system",
			content: re(n.custom_slim_template, ne)
		}],
		request: {
			user_input: [
				...a,
				"",
				"Reply with only a JSON object {\"slim\":\"...\"}."
			].join("\n"),
			json_schema: {
				name: "tavern_canvas_world_info_slim",
				value: Kn
			},
			parse: qn,
			tools: {
				tools: [{
					name: Bn,
					description: "Submit the condensed note.",
					parameters: Kn
				}],
				choice: { name: Bn },
				user_input: [
					...a,
					"",
					`Call ${Bn} with the condensed note.`
				].join("\n"),
				parse: (e, t) => {
					let n = e.find((e) => e.name === Bn);
					return qn(n === void 0 ? t : n.arguments);
				}
			}
		}
	};
}
//#endregion
//#region src/ui/stores/use_opening_store.ts
var Yn = 600;
function Xn(e) {
	if (e.kind === "draft") {
		let { id: t, ...n } = e;
		return zt.parse(Zt(n));
	}
	let { id: t, builtin: n, ...r } = e;
	return Bt.parse(Zt(r));
}
function Zn(e, t, n) {
	return e.map((e) => e === t ? n : e);
}
function Qn() {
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
var $n = W("opening", () => {
	let e = k("build"), t = k(null), n = M(/* @__PURE__ */ new Map()), r = M(/* @__PURE__ */ new Map()), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set(), s = M(/* @__PURE__ */ new Map()), c = M(/* @__PURE__ */ new Map()), l = M(/* @__PURE__ */ new Map()), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = A(Qn()), m = k(0), h = k(!1), g = A({
		books: [],
		presets: ["in_use"],
		proxies: [],
		chat_book: null
	}), _ = k(null), v = A(null), b = k(null), x = null, S = A(/* @__PURE__ */ new Set()), C = A([]), w = A(null), T = A(null), E = (e, t) => `${e.id}:${String(t)}`;
	function O(e) {
		return o.has(e.id) ? null : r.get(e.id) ?? (e.payload.kind === "template" ? Xt(e) : Yt(e));
	}
	let j = D(() => {
		let e = X().records.opening.map(O).filter((e) => e !== null);
		for (let t of r.values()) e.some((e) => e.id === t.id) || e.push(t);
		return e.sort((e, t) => t.created_at.localeCompare(e.created_at));
	}), F = D(() => j.value.filter((e) => e.kind === "draft")), I = D(() => j.value.filter((e) => e.kind === "template")), te = D(() => s.size > 0);
	function ne(e) {
		if (o.has(e)) return null;
		let t = r.get(e);
		if (t !== void 0) return t;
		let n = X().records.opening.find((t) => t.id === e), i = n === void 0 ? null : O(n);
		return i === null ? null : (r.set(e, i), r.get(e) ?? null);
	}
	function re(e) {
		let t = ne(e);
		return t?.kind === "draft" ? t : null;
	}
	function ie(e) {
		let t = ne(e);
		return t?.kind === "template" ? t : null;
	}
	function L(e) {
		let t = a.get(e);
		t !== void 0 && (clearTimeout(t), a.delete(e));
		let s = X(), c = (i.get(e) ?? Promise.resolve()).then(async () => {
			let t = r.get(e);
			t === void 0 || o.has(e) || await s.save("opening", {
				id: e,
				category: "opening",
				record_key: e,
				display_name: t.display_name,
				payload: Xn(t)
			});
		}).then(() => {
			n.delete(e);
		}, (t) => {
			n.set(e, N(t));
		}).then(() => {
			i.get(e) === c && i.delete(e);
		});
		return i.set(e, c), c;
	}
	y(() => X().records.opening, (e) => {
		for (let t of e) {
			let e = r.get(t.id);
			if (e === void 0 || a.has(t.id) || i.has(t.id) || s.has(t.id) || n.has(t.id)) continue;
			let o = (e.kind === "draft" ? zt : Bt).safeParse(t.payload);
			o.success && JSON.stringify(o.data) !== JSON.stringify(Xn(e)) && r.delete(t.id);
		}
	});
	function R(e) {
		return n.get(e) ?? null;
	}
	async function ae(e) {
		r.set(e.id, e), await L(e.id);
	}
	function z(e, t, n = { debounce: !1 }) {
		let r = ne(e.id);
		if (r === null) return;
		if (t(r), !n.debounce) {
			L(e.id);
			return;
		}
		let i = a.get(e.id);
		i !== void 0 && clearTimeout(i), a.set(e.id, setTimeout(() => {
			L(e.id);
		}, Yn));
	}
	async function oe(e) {
		u.get(e)?.abort(), a.has(e) && await L(e), o.add(e), await i.get(e), r.delete(e), i.delete(e), n.delete(e), t.value === e && (t.value = null);
		try {
			await X().remove("opening", e);
		} finally {
			o.delete(e);
		}
	}
	function B(e) {
		e != null && (p.value = e, m.value += 1, h.value = !0);
	}
	async function se(e) {
		if (e?.slims !== void 0 && e.slims !== null) {
			B(e.slims);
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
	function ce(e, t) {
		return m.value, p.value.get(e, t);
	}
	function le(e, t, n) {
		return m.value, p.value.lookup(e, t, n);
	}
	function ue(e, t) {
		return m.value, p.value.matching(e, t);
	}
	async function V(e, t) {
		p.value.save(e, t), m.value += 1;
		let n = Q().capabilities.settings;
		n.save_world_info_slims !== void 0 && await n.save_world_info_slims(e, t);
	}
	async function de(e, t) {
		let n = p.value.remove(e, t);
		m.value += 1;
		let r = Q().capabilities.settings;
		return r.remove_world_info_slim !== void 0 && await r.remove_world_info_slim(e, t), n;
	}
	async function fe(e, t, n, r, i) {
		if (w.value !== null) return;
		let a = {
			book: t,
			controller: new AbortController()
		}, { signal: o } = a.controller, s = () => o.aborted;
		w.value = a, T.value = null;
		let c = [...n], l = 0, u = 0, d = null, f = async () => {
			for (let t = c.shift(); t !== void 0; t = c.shift()) {
				if (s()) return;
				try {
					let { preamble: n, request: s } = Jn(t, r, i), c = await e.request_lean(s, n, o);
					Wn(t, c, i.slim_max_ratio ?? .75) ? await V(a.book, [{
						uid: t.uid,
						hash: Ne(t.content),
						slim: c.trim()
					}]) : l += 1;
				} catch (e) {
					if (s()) return;
					u += 1, d = N(e);
				}
			}
		};
		try {
			await Promise.all(Array.from({ length: Vn(i) }, f));
		} finally {
			w.value = null;
		}
		s() || (T.value = {
			book: a.book,
			rejected: l,
			failed: u,
			failure: d
		});
	}
	function pe() {
		w.value?.controller.abort();
	}
	let me = D(() => {
		let { books: e, chat_book: t, ...n } = g.value;
		return {
			...n,
			books: e.filter((e) => !S.value.has(e)),
			chat_book: t !== null && S.value.has(t) ? null : t
		};
	});
	function he(e) {
		try {
			g.value = {
				books: e.list_worldbooks(),
				presets: e.preset_names(),
				proxies: e.proxy_preset_names(),
				chat_book: e.chat_worldbook()
			}, _.value = null;
		} catch (e) {
			_.value = N(e);
		}
	}
	function ge(e, t) {
		let n = new Set(C.value.filter((t) => t.book === e).map((e) => e.uid));
		return t.filter((e) => !n.has(e.uid));
	}
	function _e(e) {
		return v.value?.name === e ? ge(e, v.value.entries) : null;
	}
	async function ve(e, t) {
		let n = { name: t };
		x = n, b.value = null;
		try {
			let r = await e.read_entries(t);
			x === n && (v.value = {
				name: t,
				entries: r
			});
		} catch (e) {
			x === n && (b.value = N(e));
		}
	}
	async function ye(e, t, n, r) {
		let i = (await e.read_entries(t)).find((e) => e.uid === n);
		if (i === void 0) throw new P("entry_missing", `World book ${t} has no entry ${String(n)}`);
		await e.save_entries(t, {
			upsert: [{
				...i,
				...r
			}],
			remove: []
		});
	}
	function H(e, t) {
		if (S.value.has(t)) return;
		let n = () => {
			S.value = new Set([...S.value].filter((e) => e !== t));
		};
		S.value = /* @__PURE__ */ new Set([...S.value, t]), J().defer_deletion({
			subject: {
				label: t,
				count: 1
			},
			commit: async () => {
				try {
					await e.delete_worldbook(t);
				} finally {
					he(e);
				}
				n();
			},
			restore: n
		});
	}
	function be(e, t, n) {
		if (C.value.some((e) => e.book === t && e.uid === n.uid)) return;
		let r = {
			book: t,
			uid: n.uid
		}, i = () => {
			C.value = C.value.filter((e) => e !== r);
		};
		C.value = [...C.value, r], J().defer_deletion({
			subject: {
				label: n.name,
				count: 1
			},
			commit: async () => {
				await e.save_entries(r.book, {
					upsert: [],
					remove: [n.uid]
				});
				let t = v.value;
				t?.name === r.book && (v.value = {
					name: t.name,
					entries: t.entries.filter((e) => e.uid !== n.uid)
				}), x?.name === r.book && await ve(e, r.book), i();
			},
			restore: i
		});
	}
	async function xe(e, t, n) {
		let r = await e.read_entries(t);
		await e.rename_worldbook(t, n);
		for (let e of C.value) e.book === t && (e.book = n);
		C.value = [...C.value], w.value?.book === t && (w.value.book = n);
		for (let e of F.value) (e.worldbooks.includes(t) || e.written[t] !== void 0) && z(e, (e) => {
			e.worldbooks = Zn(e.worldbooks, t, n);
			let { [t]: r, ...i } = e.written;
			e.written = r === void 0 ? i : {
				...i,
				[n]: r
			};
		});
		try {
			return await Se(t, n, r), null;
		} catch (e) {
			return N(e);
		}
	}
	async function Se(e, t, n) {
		let r = n.flatMap(({ uid: t }) => {
			let n = ce(e, t);
			return n === null ? [] : [{
				uid: t,
				...n
			}];
		});
		r.length > 0 && await V(t, r);
		let i = Z(), a = i.settings?.world_info_overrides;
		if (a !== void 0 && (a.slim_books.includes(e) || a.no_recursion_books.includes(e)) && await i.update_world_info_overrides({
			slim_books: Zn(a.slim_books, e, t),
			no_recursion_books: Zn(a.no_recursion_books, e, t)
		}) === null) throw new P("command_failed", "The world book's switches were not saved");
	}
	function Ce(e, t, n) {
		l.set(e.id, n.kind === "entries" ? n.dropped : 0), z(e, (e) => {
			let r = e.states[t];
			r !== void 0 && (r.question = null, r.status = "done", n.kind === "entries" ? r.entries = n.entries : r.message = n.message), Kt(e, t);
		});
	}
	function we(e) {
		return {
			connection: e.connection,
			preset_name: e.preset_name,
			worldbooks: e.worldbooks,
			text: un(e)
		};
	}
	async function Te(e, t, n) {
		if (s.has(e.id)) return "failed";
		let r = new AbortController();
		u.set(e.id, r), s.set(e.id, t), c.delete(e.id);
		try {
			return await n(r.signal), "done";
		} catch (t) {
			return t instanceof ee && t.reason === "cancelled" ? "cancelled" : (c.set(e.id, t), "failed");
		} finally {
			s.delete(e.id), u.delete(e.id);
		}
	}
	function U(e, t) {
		let n = e.states[t];
		n !== void 0 && n.status !== "asking" && d.set(E(e, t), {
			status: n.status,
			answers: Zt(n.answers)
		});
	}
	function Ee(e, t) {
		let n = d.get(E(e, t));
		z(e, (e) => {
			let r = e.states[t];
			if (r?.status === "asking" && r.question === null) {
				if (!Gt(r)) {
					r.status = "pending";
					return;
				}
				r.status = n !== void 0 && JSON.stringify(n.answers) === JSON.stringify(r.answers) ? n.status : "stale";
			}
		});
	}
	function De(e, t, n) {
		z(e, (e) => {
			e.current = t;
			let r = e.states[t];
			r !== void 0 && (r.question = n, r.status = "asking");
		});
	}
	async function Oe(e, t, n) {
		let r = t.steps[n];
		if (r === void 0 || s.has(t.id)) return "failed";
		let i = await Te(t, {
			kind: "generate",
			step: n
		}, async (i) => {
			r.output === "message" ? Ce(t, n, {
				kind: "message",
				message: await e.request(Rn(t, n), we(t), i)
			}) : Ce(t, n, {
				kind: "entries",
				...await e.request(wn(t, n), we(t), i)
			});
		});
		return f.delete(E(t, n)), i !== "done" && Ee(t, n), i;
	}
	async function W(e, t, n) {
		let r = t.steps[n], i = t.states[n];
		if (r === void 0 || i === void 0 || s.has(t.id)) return;
		U(t, n), z(t, (e) => {
			e.current = n;
			let t = e.states[n];
			t !== void 0 && (t.status = "asking");
		});
		let a = r.max_rounds - i.answers.length;
		if (a > 0) {
			let r = { value: !1 };
			if (await Te(t, {
				kind: "question",
				step: n
			}, async (i) => {
				let o = await e.request(In(t, n, a), we(t), i);
				o !== null && (r.value = !0, De(t, n, o));
			}) !== "done") {
				Ee(t, n);
				return;
			}
			if (r.value) return;
		}
		await Oe(e, t, n);
	}
	async function ke(e, t, n, r) {
		await Te(t, {
			kind: "question",
			step: n
		}, async (i) => {
			De(t, n, await e.request(kn(t, n, r, f.get(E(t, n)) ?? []), we(t), i));
		});
	}
	function Ae(e) {
		return s.get(e) ?? null;
	}
	function je(e) {
		return c.get(e) ?? null;
	}
	function Me(e) {
		return l.get(e) ?? 0;
	}
	async function Pe(e, t, n, r) {
		s.has(t.id) || (U(t, n), f.delete(E(t, n)), await ke(e, t, n, r));
	}
	async function Fe(e, t, n) {
		let r = t.current, i = t.states[r]?.question;
		if (i == null || s.has(t.id)) return;
		let a = f.get(E(t, r)) ?? [];
		f.set(E(t, r), [...a, {
			question: i,
			feedback: n.trim()
		}]), await ke(e, t, r, "");
	}
	function Ie(e) {
		let t = e.current, n = d.get(E(e, t));
		z(e, (e) => {
			let r = e.states[t];
			if (r !== void 0) {
				if (r.question = null, !Gt(r)) {
					r.status = "pending";
					return;
				}
				r.status = n?.status ?? "done", n !== void 0 && (r.answers = Zt([...n.answers]));
			}
		}), f.delete(E(e, t));
	}
	function Le(e) {
		u.get(e.id)?.abort();
	}
	async function Re(e, t, n) {
		await Oe(e, t, n);
	}
	async function ze(e, t, n, r) {
		let i = t.current, a = t.states[i]?.question;
		a == null || s.has(t.id) || (f.delete(E(t, i)), z(t, (e) => {
			let t = e.states[i];
			t !== void 0 && (t.answers.push({
				question: a,
				selected: [...n],
				other: r.trim()
			}), t.question = null);
		}), await W(e, t, i));
	}
	async function G(e, t) {
		s.has(t.id) || (f.delete(E(t, t.current)), z(t, (e) => {
			let t = e.states[e.current];
			t !== void 0 && (t.question = null);
		}), await Oe(e, t, t.current));
	}
	function K(e, t, n) {
		s.has(e.id) || (U(e, t), z(e, (e) => {
			let r = e.states[t], i = r?.answers[n];
			r !== void 0 && i !== void 0 && (r.answers = r.answers.slice(0, n), r.question = i.question, r.status = "asking", e.current = t);
		}));
	}
	async function Be(e, t) {
		let n = t.current + 1, r = t.states[n];
		r === void 0 || s.has(t.id) || (z(t, (e) => {
			e.current = n;
		}), r.status === "pending" && await W(e, t, n));
	}
	async function Ve(e, t) {
		for (let n = 0; n < t.steps.length; n += 1) if (t.states[n]?.status === "stale" && await Oe(e, t, n) !== "done") return;
	}
	async function He(e, t, n, r) {
		await Te(t, {
			kind: "rewrite",
			step: n,
			entry_id: r.id
		}, async (i) => {
			let a = await e.request(Ln(t, n, r), we(t), i);
			z(t, (e) => {
				let t = e.states[n]?.entries, i = t?.findIndex((e) => e.id === r.id) ?? -1;
				t !== void 0 && i >= 0 && (t[i] = a);
			});
		});
	}
	async function Ue() {
		let e = [...a.keys()];
		await Promise.all(e.map((e) => L(e))), await Promise.all(i.values());
	}
	return {
		active_section: e,
		selected_draft_id: t,
		save_error: R,
		drafts: F,
		templates: I,
		has_active_request: te,
		slim_version: m,
		slim_loaded: h,
		draft: re,
		template: ie,
		add: ae,
		edit: z,
		remove: oe,
		bind_slim_store: B,
		hydrate_slims: se,
		get_slim: ce,
		lookup_slim: le,
		matching_slims: ue,
		save_slims: V,
		remove_slim: de,
		condensing: w,
		condense_result: T,
		condense: fe,
		stop_condensing: pe,
		lists: me,
		lists_error: _,
		refresh_lists: he,
		without_deleted: ge,
		book_entries: _e,
		book_error: b,
		load_book: ve,
		change_entry: ye,
		delete_book: H,
		delete_entry: be,
		rename_book: xe,
		busy: Ae,
		error: je,
		dropped: Me,
		run_step: W,
		ask_more: Pe,
		refine_question: Fe,
		cancel_question: Ie,
		cancel: Le,
		generate: Re,
		answer: ze,
		skip: G,
		reask: K,
		next: Be,
		regenerate_stale: Ve,
		rewrite_entry: He,
		flush_all: Ue
	};
});
//#endregion
export { Ie as A, at as C, Re as D, Ue as E, _e as M, ae as N, Ne as O, R as P, X as S, J as T, dt as _, Jn as a, Z as b, qt as c, Jt as d, Ot as f, lt as g, xt as h, Hn as i, Me as j, Le as k, Wt as l, ht as m, zn as n, Vt as o, Q as p, Wn as r, Ut as s, $n as t, Zt as u, ut as v, Y as w, ct as x, mt as y };
