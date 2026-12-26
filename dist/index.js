import { n as e, r as t, t as n } from "./chunks/sha2-BGNex9vj.js";
import { c as r, l as i, m as a, n as o, o as s, p as c, r as l, t as u } from "./chunks/schemas-CDu7rfPW.js";
import { i as d, n as f, o as p, r as m } from "./chunks/ids-ChWWY-1b.js";
import { n as h, t as g } from "./chunks/generation-Bx45mQRy.js";
import { _, d as v, h as y, i as b, m as x, t as S, u as C } from "./chunks/library_match-1bCY0OqU.js";
import { i as w, o as T, r as ee, s as te, t as E } from "./chunks/sd_webui-dyVSW20S.js";
import { r as ne } from "./chunks/novelai_models-CXz0Nwhv.js";
import { a as re, i as ie, n as ae } from "./chunks/server_inspection-Chpl-5uk.js";
import { a as oe, i as D, r as se } from "./chunks/provider-DTDQeoOp.js";
import { c as O, n as ce, o as le, r as ue, t as k, u as de } from "./chunks/business_repositories-CuIb9jMH.js";
import { c as fe, d as pe, f as me, i as he, l as ge, n as _e, o as A, r as ve, s as ye, t as be, u as xe } from "./chunks/settings-BWADi-uM.js";
import { d as j } from "./chunks/vocabulary-C-1hD9TU.js";
import { i as Se, n as Ce, t as we } from "./chunks/vocabulary_import-irBHomV9.js";
import { $ as Te, C as Ee, F as M, G as De, I as N, M as Oe, N as ke, Q as Ae, R as je, S as Me, U as P, W as Ne, _ as Pe, a as Fe, ct as Ie, d as Le, g as Re, h as F, i as ze, j as Be, lt as Ve, m as I, nt as He, q as Ue, rt as We, st as L, t as Ge, tt as R, ut as z, v as B, x as Ke } from "./chunks/AppIcon-Vn82Dy5J.js";
import { C as qe, S as Je, _ as Ye, b as Xe, c as Ze, d as Qe, f as $e, g as et, h as tt, l as nt, m as rt, p as it, t as at, v as ot, w as st, y as ct } from "./chunks/stores-BrlPIGJT.js";
import { n as lt, t as ut } from "./chunks/transaction-BsjYwotC.js";
import { a as dt, c as ft, d as pt, i as mt, l as ht, n as gt, o as _t, r as vt, s as yt, t as bt, u as xt } from "./chunks/image_store-DxJMuVLw.js";
import { a as St, i as Ct, n as wt, r as Tt, t as Et } from "./chunks/opening_port-Bv4klJxY.js";
import { t as Dt } from "./chunks/create_i18n-CZ8ad4Np.js";
import { n as Ot, s as kt, u as At } from "./chunks/use-environment-context-CgnDpNEm.js";
import { t as jt } from "./chunks/image-BqLGEfRg.js";
import { a as Mt, c as Nt, i as Pt, r as Ft, s as It, t as Lt } from "./chunks/portal_keys-BL5sF4dO.js";
import { n as Rt, t as zt } from "./chunks/use_shell_viewport-CpvMh-RA.js";
import { t as Bt } from "./chunks/creation_port-CiZWBydV.js";
import { o as Vt, s as Ht } from "./chunks/analysis-3KrVsohf.js";
import { r as Ut } from "./chunks/analysis_prompts-DWXHlpAP.js";
import { a as Wt, c as Gt, d as Kt, i as qt, l as Jt, o as Yt, s as Xt, u as Zt } from "./chunks/creation_planning-DRK06N-L.js";
import { t as Qt } from "./chunks/host_image_icon-CySMeJr8.js";
import { i as $t, l as en } from "./chunks/default_prompt_templates-TiUvwNYz.js";
import { a as tn, i as nn, n as rn, o as an, s as V } from "./chunks/provider_transport-DyCrytpy.js";
import { n as on, r as sn, t as cn } from "./chunks/inline_analysis-ci7VSPI6.js";
import { i as ln, r as un } from "./chunks/browser_secret_vault-OVeK6V5Z.js";
import { d as dn, f as fn, g as pn, s as mn, t as hn } from "./chunks/workflow_mapping-CpOi09jJ.js";
import { n as gn, r as _n } from "./chunks/build_generation_request-Bg6YNG7d.js";
import { t as vn } from "./chunks/novelai_errors-Bve94MgO.js";
//#region ../../packages/core/src/capability_registry.ts
var yn = class {
	#e = /* @__PURE__ */ new Map();
	register(e, t, n) {
		let r = this.#e.get(e);
		if (r !== void 0) throw Error(`Capability "${e}" is already owned by module "${r.owner_module_id}"; module "${t}" cannot register it`);
		this.#e.set(e, {
			owner_module_id: t,
			value: n
		});
	}
	has(e) {
		return this.#e.has(e);
	}
	get(e) {
		return this.#e.get(e)?.value;
	}
	require(e) {
		let t = this.#e.get(e);
		if (t === void 0) throw Error(`Required capability "${e}" is not registered`);
		return t.value;
	}
	remove_by_owner(e) {
		for (let [t, n] of this.#e) n.owner_module_id === e && this.#e.delete(t);
	}
}, bn = class {
	#e = /* @__PURE__ */ new Map();
	subscribe(e, t) {
		let n = this.#e.get(e);
		n === void 0 && (n = /* @__PURE__ */ new Set(), this.#e.set(e, n));
		let r = (e) => t(e);
		return n.add(r), () => {
			n.delete(r), n.size === 0 && this.#e.get(e) === n && this.#e.delete(e);
		};
	}
	async publish(e) {
		let t = this.#e.get(e.event_type);
		if (t === void 0) return [];
		let n = [...t], r = [];
		for (let [t, i] of n.entries()) try {
			await i(e);
		} catch (n) {
			r.push({
				event_id: e.event_id,
				event_type: e.event_type,
				subscriber_index: t,
				error: n
			});
		}
		return r;
	}
}, xn = class {
	#e = /* @__PURE__ */ new Map();
	#t;
	#n = [];
	#r = "idle";
	constructor(e, t = new yn(), n = new bn()) {
		for (let t of e) {
			if (this.#e.has(t.module_id)) throw Error(`Module "${t.module_id}" is registered more than once`);
			this.#e.set(t.module_id, t);
		}
		this.#t = {
			capabilities: t,
			events: n
		};
	}
	get state() {
		return this.#r;
	}
	async start_all() {
		if (this.#r === "started") return;
		if (this.#r !== "idle") throw Error(`Cannot start modules while runtime state is "${this.#r}"`);
		this.#r = "starting";
		let e;
		try {
			let t = this.#i();
			for (let n of t) e = n, await n.start(this.#t), this.#n.push(n), e = void 0;
			this.#r = "started";
		} catch (t) {
			e !== void 0 && this.#t.capabilities.remove_by_owner(e.module_id);
			let n = await this.#a();
			throw this.#r = "failed", n.length > 0 ? AggregateError([t, ...n], "Module startup and rollback failed", { cause: t }) : t;
		}
	}
	async stop_all() {
		if (this.#r === "stopped") return;
		if (this.#r === "idle") {
			this.#r = "stopped";
			return;
		}
		if (this.#r === "failed" && this.#n.length === 0) return;
		if (this.#r !== "started" && this.#r !== "failed") throw Error(`Cannot stop modules while runtime state is "${this.#r}"`);
		let e = this.#r === "failed";
		this.#r = "stopping";
		let t = await this.#a();
		if (this.#r = e || t.length > 0 ? "failed" : "stopped", t.length > 0) throw AggregateError(t, "One or more modules failed to stop");
	}
	#i() {
		let e = [];
		for (let t of this.#e.values()) for (let n of t.requires) this.#e.has(n) || e.push(`${t.module_id} -> ${n}`);
		let t = /* @__PURE__ */ new Map(), n = [], r = [], i = [], a = (e) => {
			let o = t.get(e.module_id);
			if (o !== "visited") {
				if (o === "visiting") {
					let t = n.indexOf(e.module_id);
					r.push([...n.slice(t), e.module_id].join(" -> "));
					return;
				}
				t.set(e.module_id, "visiting"), n.push(e.module_id);
				for (let t of e.requires) {
					let e = this.#e.get(t);
					e !== void 0 && a(e);
				}
				n.pop(), t.set(e.module_id, "visited"), i.push(e);
			}
		};
		for (let e of this.#e.values()) a(e);
		if (e.length > 0 || r.length > 0) {
			let t = [];
			throw e.length > 0 && t.push(`Missing dependencies: ${e.join(", ")}`), r.length > 0 && t.push(`Dependency cycles: ${r.join(", ")}`), Error(`Module preflight failed. ${t.join(". ")}`);
		}
		return i;
	}
	async #a() {
		let e = [];
		for (let t = this.#n.length - 1; t >= 0; --t) {
			let n = this.#n[t];
			if (n !== void 0) try {
				await n.stop();
			} catch (t) {
				e.push(t);
			} finally {
				this.#t.capabilities.remove_by_owner(n.module_id);
			}
		}
		return this.#n.length = 0, e;
	}
}, Sn = "Canonical JSON accepts only JSON data";
function Cn() {
	throw TypeError(Sn);
}
function wn(e) {
	return typeof e == "number" && !Number.isFinite(e) ? Cn() : JSON.stringify(e);
}
function Tn(e, t) {
	if (e === null || typeof e == "boolean" || typeof e == "number" || typeof e == "string") return wn(e);
	if (typeof e != "object") return Cn();
	if (t.has(e)) throw TypeError("Canonical JSON cannot encode cyclic data");
	t.add(e);
	try {
		if (Array.isArray(e)) {
			if (Reflect.ownKeys(e).some((t) => typeof t != "string" || t !== "length" && (!/^\d+$/u.test(t) || Number(t) >= e.length || String(Number(t)) !== t))) return Cn();
			let n = [];
			for (let r = 0; r < e.length; r += 1) {
				if (!Object.prototype.hasOwnProperty.call(e, r)) return Cn();
				n.push(Tn(e[r], t));
			}
			return `[${n.join(",")}]`;
		}
		let n = Object.getPrototypeOf(e);
		if (n !== Object.prototype && n !== null) return Cn();
		let r = Reflect.ownKeys(e);
		if (r.some((e) => typeof e != "string")) return Cn();
		let i = r.toSorted(), a = [];
		for (let n of i) {
			let r = Object.getOwnPropertyDescriptor(e, n);
			if (r === void 0 || !r.enumerable || !("value" in r)) return Cn();
			a.push(`${wn(n)}:${Tn(r.value, t)}`);
		}
		return `{${a.join(",")}}`;
	} finally {
		t.delete(e);
	}
}
function En(e) {
	return Tn(e, /* @__PURE__ */ new WeakSet());
}
//#endregion
//#region ../../packages/core/src/generation/anchors.ts
var Dn = class {
	#e;
	constructor(e) {
		if (e === void 0 || typeof e.getRandomValues != "function") throw Error("Secure random generation is unavailable");
		this.#e = e;
	}
	bytes(e) {
		if (!Number.isInteger(e) || e < 1 || e > 65536) throw RangeError("Secure random byte length must be between 1 and 65536");
		let t = new Uint8Array(e);
		return this.#e.getRandomValues(t), t;
	}
};
function On(r) {
	return e(n(t(r)));
}
function kn(t, n) {
	let r = On(En(t)), i = n.bytes(32);
	if (i.length !== 32) throw Error("Random source must return exactly 32 bytes");
	return {
		source_anchor: r,
		generation_anchor: On(`${r}${e(i)}`)
	};
}
//#endregion
//#region ../../packages/contracts/src/direct_catalog.ts
var An = Object.freeze({}), jn = {
	kind: "bearer",
	header: "authorization"
}, Mn = Object.freeze({
	sd_webui: null,
	comfyui: null,
	novelai: {
		origin: "https://image.novelai.net",
		routes: [
			"/ai/generate-image",
			"/ai/encode-vibe",
			"/ai/upscale",
			"/ai/augment-image",
			"/user/subscription"
		],
		auth: jn,
		required_headers: An
	},
	openai_image: {
		origin: "https://api.openai.com",
		routes: [
			"/v1/images/generations",
			"/v1/images/edits",
			"/v1/models"
		],
		auth: jn,
		required_headers: An
	},
	google_image: {
		origin: "https://generativelanguage.googleapis.com",
		routes: ["/v1beta/interactions", "/v1beta/models"],
		auth: {
			kind: "api_key",
			header: "x-goog-api-key"
		},
		required_headers: An
	}
}), Nn = class extends Error {
	code = "direct_route_rejected";
	constructor() {
		super("The requested destination is not in the provider route catalog"), this.name = "DirectRouteRejectedError";
	}
};
function Pn(e) {
	return Mn[e];
}
function Fn(e, t) {
	if (!e.routes.includes(t)) throw new Nn();
	return `${e.origin}${t}`;
}
//#endregion
//#region ../../packages/contracts/src/message.ts
var In = a().regex(/^[A-Za-z0-9_-]{8,32}$/u), Ln = c({
	x: r().min(0).max(1),
	y: r().min(0).max(1)
}), Rn = c({
	name: a().trim().min(1).max(120),
	prompt: a().trim().min(1).max(4e3),
	negative_prompt: a().max(4e3),
	center: Ln.optional()
}), zn = c({
	slot_id: In,
	paragraph: r().int().min(0),
	anchor: a().max(400),
	scene: a().max(2e3),
	characters: o(a().trim().min(1).max(120)).max(16),
	positive_prompt: a().max(8e3),
	negative_prompt: a().max(8e3),
	character_prompts: o(Rn).max(16),
	size: c({
		width: r().int().min(64).max(2048),
		height: r().int().min(64).max(2048)
	}).optional(),
	image_ids: o(f),
	active_image_id: f.nullable(),
	pending_request_ids: o(d),
	last_error: a().max(500).nullable()
}), Bn = c({
	schema_version: s(2),
	slots: o(zn).max(16)
});
u(["quality", "undesired_content"]);
var Vn = c({
	enabled: l(),
	preset_id: a().trim().min(1).max(200)
}), Hn = c({
	quality: Vn,
	undesired_content: Vn
}), Un = c({
	schema_version: s(1),
	chat_id: a().min(1).max(512),
	active_swipes: o(i({
		message_id: r().int().nonnegative(),
		swipe_id: r().int().nonnegative()
	})),
	messages: o(i({
		message_id: r().int().nonnegative(),
		role: u([
			"user",
			"assistant",
			"system"
		]),
		content_sha256: h,
		swipe_id: r().int().nonnegative().nullable()
	}))
}), Wn = class {
	now() {
		return /* @__PURE__ */ new Date();
	}
};
function Gn(e) {
	let t = e.error === null ? null : Object.freeze({ ...e.error });
	return Object.freeze({
		job_id: e.job_id,
		request_id: e.request_id,
		request_digest: e.request_digest,
		generation_anchor: e.generation_anchor,
		source_anchor: e.source_anchor,
		chat_id: e.chat_id,
		requested_swipe_id: e.requested_swipe_id,
		provider_id: e.provider_id,
		arguments: Object.freeze({ ...e.arguments }),
		state: e.state,
		created_at: e.created_at,
		updated_at: e.updated_at,
		error: t,
		image_ids: Object.freeze([...e.image_ids])
	});
}
//#endregion
//#region ../../packages/core/src/jobs/job_executor.ts
var Kn = class extends Error {
	provider_error;
	constructor(e) {
		super(`Job executor failed: ${e.code}`), this.name = "JobExecutorFailure", this.provider_error = Object.freeze(se.parse(e));
	}
}, qn = {
	queued: ["preparing", "cancelled"],
	preparing: [
		"submitting",
		"failed",
		"cancelled"
	],
	submitting: [
		"running",
		"completed",
		"failed",
		"cancelled"
	],
	running: [
		"completed",
		"failed",
		"cancelled"
	],
	completed: ["attached", "orphaned"],
	failed: [],
	cancelled: [],
	attached: [],
	orphaned: []
}, Jn = class extends Error {
	code = "invalid_generation_job_transition";
	job_id;
	prior_state;
	attempted_state;
	constructor(e, t, n) {
		super(`Job ${e} cannot transition from ${t} to ${n}`), this.name = "GenerationJobTransitionError", this.job_id = e, this.prior_state = t, this.attempted_state = n;
	}
};
function Yn(e, t, n) {
	let r = e.state;
	if (r !== "cancelled" || t !== "cancelled") {
		if (!qn[r].includes(t)) throw new Jn(e.job_id, r, t);
		e.state = t, e.updated_at = n;
	}
}
function Xn(e, t) {
	if (!Number.isInteger(e) || e < 1) throw RangeError(`${t} must be a positive integer`);
	return e;
}
function Zn(e) {
	return Number.isFinite(e) ? Math.min(4, Math.max(1, Math.round(e))) : 4;
}
function Qn(e) {
	let t = h.parse(e.generation_anchor), n = Object.freeze(g.parse(e.arguments));
	if (n.generation_anchor !== t) throw TypeError("Image job arguments must use the job generation anchor");
	if (e.chat_id.trim().length === 0) throw TypeError("Image job chat ID must not be empty");
	if (!Number.isInteger(e.requested_swipe_id) || e.requested_swipe_id < 0) throw RangeError("Image job requested swipe ID must be a non-negative integer");
	return {
		request_id: d.parse(e.request_id),
		generation_anchor: t,
		source_anchor: h.parse(e.source_anchor),
		chat_id: e.chat_id,
		requested_swipe_id: e.requested_swipe_id,
		provider_id: D.parse(e.provider_id),
		arguments: n,
		automatic: e.automatic
	};
}
function $n(r) {
	let i = `${r.generation_anchor}${En(r.arguments)}`;
	return e(n(t(i)));
}
function er(e) {
	return {
		...e,
		arguments: { ...e.arguments },
		error: e.error === null ? null : { ...e.error },
		image_ids: [...e.image_ids]
	};
}
var tr = /* @__PURE__ */ new Set([
	"completed",
	"failed",
	"cancelled"
]);
function nr(e) {
	return e instanceof Kn ? { ...e.provider_error } : {
		code: "provider_unavailable",
		retryable: !1
	};
}
var rr = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a = /* @__PURE__ */ new Map();
	#o = /* @__PURE__ */ new Map();
	#s = /* @__PURE__ */ new Map();
	#c = /* @__PURE__ */ new Map();
	#l = /* @__PURE__ */ new Map();
	#u = /* @__PURE__ */ new Map();
	#d = /* @__PURE__ */ new Map();
	#f = /* @__PURE__ */ new Map();
	#p = /* @__PURE__ */ new Set();
	#m = D.options;
	#h = 0;
	#g = 0;
	#_ = !1;
	#v = null;
	#y = 0;
	constructor(e) {
		this.#e = e.executor, this.#t = e.persistence, this.#n = e.job_id_source, this.#r = e.time_source ?? new Wn(), this.#i = Xn(e.global_concurrency ?? 4, "Global job concurrency");
		for (let t of this.#m) {
			let n = e.provider_concurrency?.[t];
			n !== void 0 && this.#a.set(t, Xn(n, `Concurrency for ${t}`)), this.#o.set(t, e.provider_start_interval_ms?.[t] ?? 0), this.#c.set(t, []), this.#l.set(t, 0);
		}
	}
	get global_concurrency() {
		return this.#i;
	}
	set_global_concurrency(e) {
		let t = Zn(e), n = this.#i;
		this.#i = t, t > n && this.#S();
	}
	enqueue(e) {
		let t = Qn(e), n = $n(t);
		if (t.automatic) {
			let e = this.#d.get(n);
			if (e !== void 0) {
				let t = this.get(e);
				if (t !== null) return Promise.resolve(t);
			}
			let r = this.#f.get(n);
			if (r !== void 0) return r;
			let i = this.#x(t, n);
			this.#f.set(n, i);
			let a = () => {
				this.#f.get(n) === i && this.#f.delete(n);
			};
			return i.then(a, a), i;
		}
		return this.#x(t, n);
	}
	get(e) {
		let t = this.#u.get(e);
		return t === void 0 ? null : Gn(t.job);
	}
	subscribe(e) {
		this.#p.add(e);
		let t = !1;
		return () => {
			t || (t = !0, this.#p.delete(e));
		};
	}
	async cancel(e) {
		let t = this.#u.get(e);
		if (t === void 0) throw Error(`Generation job ${e} does not exist`);
		if (t.job.state === "cancelled") return Gn(t.job);
		t.cancel_requested = !0, t.controller.abort(), t.queued && this.#A(t);
		let n = await this.#k(t, async () => (t.job.state !== "cancelled" && await this.#D(t, "cancelled"), Gn(t.job)));
		return this.#S(), n;
	}
	mark_attached(e) {
		return this.#b(e, "attached");
	}
	mark_orphaned(e) {
		return this.#b(e, "orphaned");
	}
	#b(e, t) {
		let n = this.#u.get(e);
		return n === void 0 ? Promise.reject(/* @__PURE__ */ Error(`Generation job ${e} does not exist`)) : this.#k(n, async () => (n.job.state !== t && await this.#D(n, t), Gn(n.job)));
	}
	async #x(e, t) {
		let n = this.#r.now().toISOString(), r = {
			job_id: m.parse(this.#n.next()),
			request_id: e.request_id,
			request_digest: t,
			generation_anchor: e.generation_anchor,
			source_anchor: e.source_anchor,
			chat_id: e.chat_id,
			requested_swipe_id: e.requested_swipe_id,
			provider_id: e.provider_id,
			arguments: e.arguments,
			state: "queued",
			created_at: n,
			updated_at: n,
			error: null,
			image_ids: []
		}, i = Gn(r);
		await this.#t.save(i);
		let a = {
			job: r,
			controller: new AbortController(),
			operation: Promise.resolve(),
			cancel_requested: !1,
			queued: !0
		};
		return this.#u.set(r.job_id, a), e.automatic && this.#d.set(t, r.job_id), this.#c.get(r.provider_id)?.push(a), this.#j(i), this.#S(), i;
	}
	#S() {
		this.#_ || (this.#_ = !0, queueMicrotask(() => {
			this.#_ = !1, this.#C();
		}));
	}
	#C() {
		for (; this.#h < this.#i;) {
			let e = this.#w();
			if (e === null) return;
			let t = this.#c.get(e)?.shift();
			if (t === void 0) continue;
			t.queued = !1;
			let n = this.#o.get(e) ?? 0;
			n > 0 && this.#s.set(e, Date.now() + n), this.#h += 1, this.#l.set(e, (this.#l.get(e) ?? 0) + 1), this.#E(t).catch(() => {
				this.#O(t);
			}).finally(() => {
				--this.#h, this.#l.set(e, Math.max(0, (this.#l.get(e) ?? 1) - 1)), this.#S();
			});
		}
	}
	#w() {
		let e = Date.now(), t = null;
		for (let n = 0; n < this.#m.length; n += 1) {
			let r = (this.#g + n) % this.#m.length, i = this.#m[r];
			if (i === void 0) continue;
			let a = this.#c.get(i)?.length ?? 0, o = this.#l.get(i) ?? 0, s = this.#a.get(i) ?? this.#i;
			if (a > 0 && o < s) {
				let n = this.#s.get(i) ?? 0;
				if (n > e) {
					t = Math.min(t ?? n, n);
					continue;
				}
				return this.#g = (r + 1) % this.#m.length, i;
			}
		}
		return t !== null && this.#T(t), null;
	}
	#T(e) {
		if (this.#v !== null) {
			if (this.#y <= e) return;
			clearTimeout(this.#v);
		}
		this.#y = e, this.#v = setTimeout(() => {
			this.#v = null, this.#C();
		}, Math.max(0, e - Date.now()));
	}
	async #E(e) {
		if (!await this.#k(e, async () => e.cancel_requested || (await this.#D(e, "preparing"), e.controller.signal.aborted) ? (await this.#D(e, "cancelled"), !1) : (await this.#D(e, "submitting"), !0)) || e.cancel_requested) return;
		let t = {
			signal: e.controller.signal,
			mark_running: async () => {
				await this.#k(e, async () => {
					!e.cancel_requested && e.job.state === "submitting" && await this.#D(e, "running");
				});
			}
		};
		try {
			let n = (await this.#e.execute(Gn(e.job), t)).image_ids.map((e) => f.parse(e));
			if (n.length === 0) throw new Kn({
				code: "malformed_response",
				retryable: !1
			});
			await this.#k(e, async () => {
				if (e.cancel_requested || e.job.state === "cancelled") return;
				let t = er(e.job);
				t.image_ids = n, await this.#D(e, "completed", t);
			});
		} catch (t) {
			await this.#k(e, async () => {
				if (e.cancel_requested || e.job.state === "cancelled") return;
				let n = er(e.job);
				n.error = nr(t), await this.#D(e, "failed", n);
			});
		}
	}
	async #D(e, t, n = er(e.job)) {
		Yn(n, t, this.#r.now().toISOString());
		let r = Gn(n);
		try {
			await this.#t.save(r);
		} catch (e) {
			if (!tr.has(t)) throw e;
		}
		return e.job = n, this.#j(r), r;
	}
	#O(e) {
		if (tr.has(e.job.state)) return;
		let t = er(e.job);
		t.state = "failed", t.updated_at = this.#r.now().toISOString(), t.error = {
			code: "storage_failed",
			retryable: !1
		}, e.job = t;
		let n = Gn(t);
		this.#j(n), this.#t.save(n).catch(() => void 0);
	}
	#k(e, t) {
		let n = e.operation.then(t);
		return e.operation = n.then(() => void 0, () => void 0), n;
	}
	#A(e) {
		let t = this.#c.get(e.job.provider_id);
		if (t === void 0) return;
		let n = t.indexOf(e);
		n >= 0 && t.splice(n, 1), e.queued = !1;
	}
	#j(e) {
		for (let t of this.#p) t(e);
	}
}, ir = "inkwell-illustrations", ar = "__inkwell";
function or(e) {
	return Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : [];
}
function sr(e) {
	let t = or(e.regions).flatMap((e) => typeof e.id == "string" ? [e.id] : []);
	return t.includes("task") ? "task" : t.at(-1) ?? null;
}
function cr(e, t) {
	let n = sr(e), r = e.structures;
	if (n === null || typeof r != "object" || !r || !Array.isArray(e.modules) || !Array.isArray(e.entries)) return null;
	let i = or(e.regions).map((e) => e.id), a = (e) => i.indexOf(e.region), o = or(e.entries), s = o.findIndex((e) => a(e) > i.indexOf(n) || e.region === n && typeof e.order == "number" && e.order > 950), c = {
		id: `${ir}/main`,
		module: ir,
		region: n,
		order: 950,
		content: [{ pieces: [{ text: `{{${t.macro}}}\n\n{{ap::structure::${t.structure_id}}}` }] }]
	};
	return {
		...e,
		structures: {
			...r,
			[t.structure_id]: {
				id: t.structure_id,
				kind: "custom",
				tag: t.field,
				field: t.field,
				shape: "text",
				display: "hidden",
				title: "Inkwell",
				description: "Inkwell's picture suggestions and wardrobe update for the reply, as one JSON object written as a string, in the form the Inkwell illustration request states.",
				formatPrompt: {
					tag: `<${t.field}>the JSON object the Inkwell illustration request states</${t.field}>`,
					field: "Fill `{{field}}` with the JSON object the Inkwell illustration request states."
				}
			}
		},
		modules: [...e.modules, {
			id: ir,
			name: "Inkwell",
			toggle: "always",
			default: !0,
			structures: [t.structure_id],
			vars: [],
			source: "inkwell",
			description: "Picture suggestions and wardrobe update for Inkwell."
		}],
		entries: [
			...o.slice(0, s < 0 ? o.length : s),
			c,
			...o.slice(s < 0 ? o.length : s)
		],
		[ar]: { from_hash: e.hash ?? null }
	};
}
function lr(e) {
	return typeof e == "object" && !!e && "__inkwell" in e;
}
function ur(e) {
	return lr(e) ? e[ar]?.from_hash : void 0;
}
//#endregion
//#region src/host/generation_interceptor.ts
var dr = null;
function fr(e) {
	dr = e;
}
async function pr(e, t, n, r) {
	await dr?.(r ?? "normal");
}
//#endregion
//#region src/host/sillytavern_host.ts
var mr = "tavern_canvas", hr = "tavern_canvas_wardrobe", gr = "advanced_preset";
function _r(e, t) {
	if (typeof e != "object" || !e) return null;
	let n = e[t];
	return typeof n == "string" && n.trim() !== "" ? n.trim() : null;
}
function vr(e) {
	if (typeof e != "object" || !e) return null;
	let t = e, n = t.structures;
	if (t.v !== 1 || typeof n != "object" || !n) return null;
	let r = n.status, i = n.synopsis, a = {
		date: _r(r, "date"),
		time: _r(r, "time") ?? _r(i, "time"),
		location: _r(r, "location") ?? _r(i, "location")
	};
	return a.date === null && a.time === null && a.location === null ? null : a;
}
async function yr(e) {
	let t = "/scripts/extensions/third-party/advanced-preset/dist/presets/";
	try {
		let n = await (await fetch(`${t}index.json`, { cache: "no-cache" })).json(), r = Array.isArray(n) ? n.find((t) => H(t) && t.id === e) : void 0;
		if (!H(r) || typeof r.file != "string") return null;
		let i = await (await fetch(`${t}${r.file}`, { cache: "no-cache" })).json();
		return H(i) && i.id === e ? i : null;
	} catch {
		return null;
	}
}
var br = "js_generation_started", xr = { makersuite: "google_model" };
function Sr(e) {
	return e.bind(globalThis);
}
function Cr(e) {
	return typeof e == "object" && !!e || typeof e == "function";
}
function H(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function U(e, t) {
	try {
		return Reflect.get(e, t);
	} catch {
		return;
	}
}
function wr(e, t) {
	let n = U(e, t);
	if (typeof n == "function") try {
		return Reflect.apply(n, e, []);
	} catch {
		return;
	}
}
function Tr(e, t) {
	let n = U(e, "eventSource"), r = U(e, "eventTypes");
	return !Cr(n) || !Cr(r) ? !1 : typeof U(n, "on") == "function" && typeof U(n, "removeListener") == "function" && t.every((e) => {
		let t = U(r, e);
		return typeof t == "string" && t.length > 0;
	});
}
function Er(e) {
	let t = Cr(e) ? wr(e, "getContext") : void 0;
	if (!Cr(t)) return {
		main_generation_events: !1,
		message_swipe_metadata: !1
	};
	let n = wr(t, "getCurrentLocale");
	return {
		main_generation_events: typeof n == "string" && n.trim().length > 0 && Tr(t, [
			"GENERATION_STARTED",
			"GENERATION_STOPPED",
			"GENERATION_ENDED"
		]),
		message_swipe_metadata: typeof U(t, "getCurrentChatId") == "function" && Array.isArray(U(t, "chat")) && typeof U(t, "saveChat") == "function" && Tr(t, [
			"CHAT_CHANGED",
			"MESSAGE_SWIPED",
			"MESSAGE_UPDATED",
			"MESSAGE_EDITED",
			"CHARACTER_MESSAGE_RENDERED",
			"MORE_MESSAGES_LOADED"
		])
	};
}
function Dr(e, t) {
	if (typeof e != "string" || e.trim().length === 0) throw Error(t);
	return e;
}
function Or(e) {
	if (!H(e) || !Object.values(e).every((e) => typeof e == "string")) throw Error("SillyTavern returned invalid request headers");
	return { ...e };
}
function kr(e) {
	return typeof e == "number" && Number.isInteger(e) && e >= 0 ? e : null;
}
var Ar = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t.bind(globalThis);
	}
	get_locale() {
		return Dr(this.#e().getCurrentLocale(), "SillyTavern returned an invalid locale");
	}
	get_active_chat_id() {
		let e = this.#e().getCurrentChatId();
		return typeof e == "string" && e.trim().length > 0 ? e : null;
	}
	chat_completion_target() {
		let e = this.#e(), t = e.chatCompletionSettings;
		if (e.mainApi !== "openai" || typeof t != "object" || !t) return null;
		let n = t, r = n.chat_completion_source;
		if (typeof r != "string") return null;
		let i = n[xr[r] ?? `${r}_model`];
		return {
			source: r,
			model: typeof i == "string" ? i : ""
		};
	}
	#n(e) {
		let t = this.#e(), n = e.map(([e, n]) => [t.eventTypes[e], n]);
		for (let [e, r] of n) t.eventSource.on(e, r);
		let r = !1;
		return () => {
			if (!r) {
				r = !0;
				for (let [e, r] of n) t.eventSource.removeListener(e, r);
			}
		};
	}
	adjust_request(e, t) {
		let n = this.#e(), r = n.eventTypes.CHAT_COMPLETION_SETTINGS_READY, i = !1, a = (t) => {
			i = t === e;
		}, o = (e) => {
			i && H(e) && (i = !1, t.native && delete e.__ap_gen_id, t.reasoning_effort !== null && (e.reasoning_effort = t.reasoning_effort));
		};
		return n.eventSource.on(br, a), n.eventSource.on(r, o), () => {
			n.eventSource.removeListener(br, a), n.eventSource.removeListener(r, o);
		};
	}
	async sync_inline_structure(e, t) {
		let n = this.#e(), r = globalThis.AdvancedPreset, i = n.extensionSettings?.advancedPreset, a = H(i) && H(i.installed) ? i.installed : null;
		if (r?.activePresetId === void 0 || a === null) return e ? "no_ap" : "off";
		let o = r.activePresetId(), s = !1;
		for (let [t, n] of Object.entries(a)) lr(n) && (!e || t !== o) && (Reflect.deleteProperty(a, t), s = !0);
		let c = await (async () => {
			if (!e) return "off";
			if (typeof o != "string") return "no_preset";
			let n = a[o];
			if (n !== void 0 && !lr(n)) return "own_copy";
			let r = await yr(o);
			if (r === null) return "unsupported";
			if (n !== void 0 && ur(n) === r.hash) return "ready";
			let i = cr(r, t);
			return i === null ? "unsupported" : (a[o] = i, s = !0, "ready");
		})();
		return s && n.saveSettingsDebounced?.(), c;
	}
	read_inline_structure(e, t) {
		let n = this.#r(e, !1)?.[gr];
		if (!H(n) || n.v !== 1 || n.turn !== "story") return null;
		let r = n.structures, i = H(r) ? r[t] : void 0;
		return typeof i == "string" && i.trim() !== "" ? i : null;
	}
	provide_inline_request(e, t) {
		let n = this.#e(), r = "";
		return n.registerMacro?.(e, () => r), fr(async (e) => {
			r = "", r = await t(e);
		}), () => {
			fr(null), n.unregisterMacro?.(e);
		};
	}
	prevent_world_info_recursion(e) {
		let t = this.#e(), n = t.eventTypes.WORLDINFO_ENTRIES_LOADED;
		if (n === void 0) return () => {};
		let r = (t) => {
			let n = e();
			if (!(n.size === 0 || !H(t))) {
				for (let e of Object.values(t)) if (Array.isArray(e)) for (let t of e) H(t) && typeof t.world == "string" && n.has(t.world) && (t.preventRecursion = !0);
			}
		};
		return t.eventSource.on(n, r), () => {
			t.eventSource.removeListener(n, r);
		};
	}
	inject_world_info_slims(e) {
		let t = this.#e(), n = t.eventTypes, r = n.WORLDINFO_ENTRIES_LOADED, i = n.WORLDINFO_SCAN_DONE;
		if (r === void 0 || i === void 0) return () => {};
		let a = /* @__PURE__ */ new Map(), o = (e, t) => `${e}\u0000${String(t)}`, s = (e) => {
			if (a = /* @__PURE__ */ new Map(), H(e)) for (let t of Object.values(e)) for (let e of Array.isArray(t) ? t : []) H(e) && typeof e.world == "string" && typeof e.uid == "number" && typeof e.content == "string" && St(e.content) && a.set(o(e.world, e.uid), wt(e.content));
		}, c = (t) => {
			if (!H(t) || t.isFinal !== !0 || !H(t.activated)) return;
			let n = t.activated.entries;
			if (!(n instanceof Map)) return;
			let r = this.#e().substituteParams ?? ((e) => e);
			for (let t of n.values()) {
				if (!H(t) || typeof t.world != "string" || typeof t.uid != "number") continue;
				let n = a.get(o(t.world, t.uid)), i = n === void 0 ? null : e(t.world, t.uid, n);
				i !== null && (t.content = r(i));
			}
		};
		return t.eventSource.on(r, s), t.eventSource.on(i, c), () => {
			t.eventSource.removeListener(r, s), t.eventSource.removeListener(i, c);
		};
	}
	subscribe_generation(e) {
		return this.#n([
			["GENERATION_STARTED", (t, n, r) => {
				typeof t == "string" && typeof r == "boolean" && e({
					phase: "started",
					generation_type: t,
					dry_run: r
				});
			}],
			["GENERATION_STOPPED", () => {
				e({ phase: "stopped" });
			}],
			["GENERATION_ENDED", (t) => {
				let n = kr(t);
				n !== null && n > 0 && e({
					phase: "ended",
					message_id: n - 1
				});
			}]
		]);
	}
	subscribe_chat_change(e) {
		return this.#n([["CHAT_CHANGED", (t) => {
			typeof t == "string" && t.trim().length > 0 && e({ chat_id: t });
		}]]);
	}
	subscribe_message_rendered(e) {
		let t = (t) => {
			let n = kr(t);
			n !== null && e(n);
		};
		return this.#n([
			["CHARACTER_MESSAGE_RENDERED", t],
			["MESSAGE_UPDATED", t],
			["MESSAGE_EDITED", t],
			["MESSAGE_SWIPED", t]
		]);
	}
	subscribe_chat_rendered(e) {
		let t = () => {
			e();
		};
		return this.#n([["CHAT_CHANGED", t], ["MORE_MESSAGES_LOADED", t]]);
	}
	#r(e, t) {
		let n = this.#e();
		if (n.getCurrentChatId() !== e.chat_id) return null;
		let r = n.chat[e.message_id];
		if (r === void 0) return null;
		if ((r.swipe_id ?? 0) === e.swipe_id) return r.extra === void 0 && t && (r.extra = {}), r.extra ?? null;
		let i = r.swipe_info?.[e.swipe_id];
		return i == null ? null : (i.extra === void 0 && t && (i.extra = {}), i.extra ?? null);
	}
	read_swipe_record(e) {
		return this.#i(e, mr);
	}
	read_swipe_wardrobe(e) {
		return this.#i(e, hr);
	}
	read_story_status(e) {
		return vr(this.#r(e, !1)?.[gr]);
	}
	#i(e, t) {
		let n = this.#r(e, !1)?.[t];
		return n === void 0 ? null : structuredClone(n);
	}
	async translate_deepl(e, t, n) {
		let r = await this.#t("/api/translate/deepl", {
			method: "POST",
			headers: Or(this.#e().getRequestHeaders()),
			body: JSON.stringify({
				text: e,
				lang: t,
				endpoint: n
			})
		});
		if (r.status === 400) throw Error("No DeepL key is stored in SillyTavern; set it in Settings > Translation");
		if (!r.ok) throw Error(`DeepL translation failed with status ${String(r.status)}`);
		return r.text();
	}
	write_swipe_record(e, t) {
		return this.#a(e, mr, t);
	}
	write_swipe_wardrobe(e, t) {
		return this.#a(e, hr, t);
	}
	async #a(e, t, n) {
		let r = this.#r(e, !0);
		if (r === null) throw Error(`Chat ${e.chat_id} message ${String(e.message_id)} swipe ${String(e.swipe_id)} is not available`);
		r[t] = structuredClone(n), await this.#e().saveChat();
	}
}, jr = {
	message_swipe_metadata: ["getChatMessages", "setChatMessages"],
	preset_generation: [
		"generate",
		"generateRaw",
		"stopGenerationById",
		"getWorldbookNames",
		"getWorldbook"
	],
	tavern_regex: [
		"getTavernRegexes",
		"replaceTavernRegexes",
		"retrieveDisplayedMessage"
	]
};
function Mr(e) {
	return typeof e == "object" && !!e || typeof e == "function";
}
function W(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function Nr(e, t) {
	try {
		return Reflect.get(e, t);
	} catch {
		return;
	}
}
function Pr(e, t) {
	return t.every((t) => typeof Nr(e, t) == "function");
}
function Fr(e) {
	let t;
	try {
		t = Reflect.get(e, "getTavernHelperVersion");
	} catch {
		return { state: "threw" };
	}
	if (typeof t != "function") return { state: "missing" };
	let n;
	try {
		n = Reflect.apply(t, e, []);
	} catch {
		return { state: "threw" };
	}
	return typeof n == "string" ? {
		state: "available",
		value: n
	} : { state: "invalid" };
}
function Ir(e) {
	return Mr(e) ? {
		detected: !0,
		version: Fr(e),
		message_swipe_metadata: Pr(e, jr.message_swipe_metadata),
		preset_generation: Pr(e, jr.preset_generation),
		tavern_regex: Pr(e, jr.tavern_regex)
	} : {
		detected: e !== void 0,
		version: e === void 0 ? { state: "missing" } : { state: "invalid" },
		message_swipe_metadata: !1,
		preset_generation: !1,
		tavern_regex: !1
	};
}
function Lr(e) {
	return e === "system" || e === "assistant" || e === "user";
}
function Rr(e) {
	if (!W(e)) throw Error("TavernHelper returned an invalid chat message");
	let { message_id: t, name: n, role: r, is_hidden: i, swipe_id: a, swipes: o } = e;
	if (typeof t != "number" || !Number.isInteger(t) || t < 0 || typeof n != "string" || !Lr(r) || i !== void 0 && typeof i != "boolean" || typeof a != "number" || !Number.isInteger(a) || !Array.isArray(o) || !o.every((e) => typeof e == "string") || a < 0 || a >= o.length) throw Error(`TavernHelper returned an invalid chat message ${String(t)}`);
	return {
		message_id: t,
		name: n,
		role: r,
		is_hidden: i ?? !1,
		swipe_id: a,
		swipes: o
	};
}
function zr(e) {
	return {
		message_id: e.message_id,
		name: e.name,
		role: e.role,
		is_hidden: e.is_hidden,
		active_swipe_id: e.swipe_id,
		swipes: e.swipes.map((e, t) => ({
			swipe_id: t,
			content: e
		}))
	};
}
function Br(e) {
	return Array.isArray(e) ? e.flatMap((e) => {
		let t = W(e) && W(e.function) ? e.function : null;
		return t !== null && typeof t.name == "string" && typeof t.arguments == "string" ? [{
			name: t.name,
			arguments: t.arguments
		}] : [];
	}) : [];
}
function Vr(e) {
	if (typeof e == "string") return {
		content: e,
		reasoning: null,
		tool_calls: []
	};
	if (W(e) && typeof e.content == "string") return {
		content: e.content,
		reasoning: typeof e.reasoning == "string" && e.reasoning.length > 0 ? e.reasoning : null,
		tool_calls: Br(e.tool_calls)
	};
	throw Error("TavernHelper.generate returned neither text nor a detailed result");
}
var Hr = /* @__PURE__ */ new Set([
	"and_any",
	"and_all",
	"not_all",
	"not_any"
]), Ur = /* @__PURE__ */ new Set([
	"constant",
	"selective",
	"vectorized"
]);
function Wr(e) {
	if (!Array.isArray(e)) throw Error("TavernHelper returned invalid world info keys");
	return e.map((e) => {
		if (typeof e == "string") return e;
		if (e instanceof RegExp) return {
			source: e.source,
			flags: e.flags
		};
		throw Error("TavernHelper returned an invalid world info key");
	});
}
function Gr(e) {
	if (!W(e) || !W(e.strategy) || !W(e.position)) throw Error("TavernHelper returned an invalid world info entry");
	let { enabled: t, content: n, strategy: r, position: i } = e, a = r.keys_secondary, o = W(a) ? a.logic ?? "and_any" : void 0;
	if (typeof t != "boolean" || typeof n != "string" || typeof r.type != "string" || !Ur.has(r.type) || !W(a) || typeof o != "string" || !Hr.has(o) || typeof i.order != "number") throw Error("TavernHelper returned an invalid world info entry");
	return {
		enabled: t,
		strategy: r.type,
		keys: Wr(r.keys),
		secondary_logic: o,
		secondary_keys: Wr(a.keys),
		order: i.order,
		content: n
	};
}
function Kr(e) {
	switch (e.kind) {
		case "current": return;
		case "proxy_preset": return e.model === null ? { proxy_preset: e.proxy_preset } : {
			proxy_preset: e.proxy_preset,
			model: e.model
		};
		case "custom": return {
			apiurl: e.api_url,
			key: e.api_key,
			model: e.model,
			source: e.source
		};
	}
}
function qr(e) {
	return {
		id: e.id,
		script_name: e.script_name,
		enabled: !0,
		find_regex: e.find_regex,
		replace_string: e.replace_string,
		trim_strings: [],
		source: {
			user_input: !1,
			ai_output: !0,
			slash_command: !1,
			world_info: !1,
			reasoning: !1
		},
		destination: {
			display: e.destination === "display",
			prompt: e.destination === "prompt"
		},
		run_on_edit: !0,
		min_depth: null,
		max_depth: null
	};
}
function Jr(e, t) {
	return e.script_name === t.script_name && e.find_regex === t.find_regex && e.replace_string === t.replace_string && e.source.ai_output === t.source.ai_output && e.source.user_input === t.source.user_input && e.destination.display === t.destination.display && e.destination.prompt === t.destination.prompt && e.run_on_edit === t.run_on_edit;
}
var Yr = class {
	#e;
	#t;
	#n;
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	#r(e) {
		let t = this.#e.getChatMessages(e, { include_swipes: !0 });
		if (!Array.isArray(t)) throw Error("TavernHelper returned invalid chat messages");
		return t.map(Rr);
	}
	get_active_swipe_id(e) {
		return this.#r(e)[0]?.swipe_id ?? null;
	}
	get_active_chat() {
		let e = this.#r("0-{{lastMessageId}}");
		return Promise.resolve({
			chat_id: this.#t(),
			messages: e.map(zr)
		});
	}
	async replace_message_text(e, t, n) {
		let [r] = this.#r(e);
		return r?.swipes[r.swipe_id] === t && (await this.#e.setChatMessages([{
			message_id: e,
			message: n
		}], { refresh: "affected" }), !0);
	}
	async generate_with_preset(e) {
		let t = Kr(e.connection), n = e.world_info.kind === "replace", r = {
			generation_id: e.generation_id,
			user_input: e.user_input,
			should_silence: !0,
			should_stream: !1,
			should_return_reasoning: !0,
			...t === void 0 ? {} : { custom_api: t },
			overrides: {
				...n ? {
					world_info_before: e.world_info.text,
					world_info_after: ""
				} : {},
				chat_history: {
					...n ? { with_depth_entries: !1 } : {},
					prompts: [...e.chat_history, {
						role: "system",
						content: e.instructions
					}]
				}
			},
			...e.tools === void 0 ? e.json_schema === null ? {} : { json_schema: {
				...e.json_schema,
				strict: !0
			} } : {
				tools: e.tools.tools.map((e) => ({
					type: "function",
					function: e
				})),
				tool_choice: e.tools.choice === "required" ? "required" : {
					type: "function",
					function: { name: e.tools.choice.name }
				}
			},
			...e.image === null ? {} : { image: [e.image] }
		}, i = this.#n();
		return Vr(await this.#i(e, r).finally(() => {
			i.restore();
		}));
	}
	#i(e, t) {
		return e.preset.kind === "builtin" ? this.#e.generateRaw({
			...t,
			ordered_prompts: [
				...e.preset.preamble,
				"world_info_before",
				"persona_description",
				"char_description",
				"char_personality",
				"scenario",
				"world_info_after",
				"chat_history",
				"user_input",
				...e.preset.postscript
			]
		}) : this.#e.generate({
			...t,
			preset_name: e.preset.name
		});
	}
	list_worldbooks() {
		let e = this.#e.getWorldbookNames();
		if (!Array.isArray(e) || !e.every((e) => typeof e == "string")) throw Error("TavernHelper returned invalid world info book names");
		return e;
	}
	async read_worldbook(e) {
		let t = await this.#e.getWorldbook(e);
		if (!Array.isArray(t)) throw Error(`TavernHelper returned invalid entries for world info book ${e}`);
		return t.map(Gr);
	}
	stop_generation(e) {
		this.#e.stopGenerationById(e);
	}
	async sync_regex_scripts(e) {
		let t = { type: "global" }, n = this.#e.getTavernRegexes(t), r = e.map(qr).filter((e) => {
			let t = n.find((t) => t.id === e.id);
			return t === void 0 || !Jr(t, e);
		});
		if (r.length === 0) return !1;
		let i = n.filter((e) => !r.some((t) => t.id === e.id));
		return await this.#e.replaceTavernRegexes([...i, ...r], t), !0;
	}
	find_message_element(e) {
		return this.#e.retrieveDisplayedMessage(e).get(0) ?? null;
	}
}, Xr = "4.11.1", Zr = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/u;
function Qr(e) {
	let t = Zr.exec(e.trim());
	if (t === null) return null;
	let [, n, r, i, a] = t;
	return {
		major: Number(n),
		minor: Number(r),
		patch: Number(i),
		prerelease: a ?? null
	};
}
function $r(e, t) {
	let n = e.major - t.major || e.minor - t.minor || e.patch - t.patch;
	return n === 0 ? e.prerelease === null : n > 0;
}
function ei(e) {
	let t = Qr(e), n = Qr(Xr);
	return t === null || n === null ? "invalid" : $r(t, n) ? "supported" : "unsupported";
}
var ti = [
	"main_generation_events",
	"preset_generation",
	"message_swipe_metadata",
	"tavern_regex",
	"tavern_helper"
];
function ni(e) {
	return {
		available: !1,
		reason: e
	};
}
function ri(e, t) {
	return e ? { available: !0 } : ni(t);
}
function ii(e, t) {
	if (!((typeof e != "object" || !e) && typeof e != "function")) try {
		return Reflect.get(e, t);
	} catch {
		return;
	}
}
function ai(e, t) {
	return {
		main_generation_events: ri(t.main_generation_events, "SillyTavern generation event API is unavailable"),
		preset_generation: ri(e.preset_generation, "TavernHelper.generate, stopGenerationById or the world info functions are unavailable"),
		message_swipe_metadata: ri(e.message_swipe_metadata && t.message_swipe_metadata, "TavernHelper or SillyTavern chat message API is unavailable"),
		tavern_regex: ri(e.tavern_regex, "TavernHelper regex or displayed message API is unavailable"),
		tavern_helper: ri(e.version.state === "available", "TavernHelper version API is unavailable")
	};
}
function oi(e) {
	return ti.filter((t) => e[t]?.available !== !0);
}
function si(e) {
	let t = Ir(ii(e, "TavernHelper")), n = ai(t, Er(ii(e, "SillyTavern")));
	if (!t.detected) return {
		ready: !1,
		error_code: "tavern_helper_missing",
		missing_capabilities: oi(n)
	};
	let r = t.version;
	if (r.state === "missing" || r.state === "threw") return {
		ready: !1,
		error_code: "helper_api_incomplete",
		missing_capabilities: oi(n)
	};
	if (r.state === "invalid") return {
		ready: !1,
		error_code: "helper_version_invalid",
		missing_capabilities: ["tavern_helper"]
	};
	let i = r.value, a = ei(i);
	if (a === "invalid") return {
		ready: !1,
		error_code: "helper_version_invalid",
		missing_capabilities: ["tavern_helper"]
	};
	if (a === "unsupported") return {
		ready: !1,
		error_code: "helper_version_unsupported",
		missing_capabilities: ["tavern_helper"],
		current_version: i
	};
	let o = oi(n);
	return o.length > 0 ? {
		ready: !1,
		error_code: "helper_api_incomplete",
		missing_capabilities: o
	} : {
		ready: !0,
		matrix: n,
		helper_version: i
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@ark-ui+vue@5.40.3_vue@3.5.40_typescript@6.0.3_/node_modules/@ark-ui/vue/dist/utils/run-if-fn.js
var ci = (e) => typeof e == "function", li = (e, ...t) => ci(e) ? e(...t) : e, ui = /* @__PURE__ */ Ee({
	__name: "environment-provider",
	props: { value: { type: Function } },
	setup(e) {
		let t = e, n = R(null), r = () => li(t.value) ?? n.value?.getRootNode() ?? document, i = I(() => ({
			getRootNode: r,
			getDocument: () => kt(r()),
			getWindow: () => At(r())
		}));
		return Ot(i), (e, r) => (M(), B(Le, null, [je(e.$slots, "default"), t.value ? Pe("", !0) : (M(), B("span", {
			key: 0,
			hidden: "",
			ref_key: "spanRef",
			ref: n
		}, null, 512))], 64));
	}
});
//#endregion
//#region src/ui/controllers/studio_controller.ts
function di(e) {
	let t = e.pinia ?? Je();
	st(t);
	let n = Ze(t), r = it(t), i = rt(t), a = tt(t), o = et(t), s = nt(t), c = Ye(t), l = ot(t), u = ct(t);
	n.bind(e.capabilities), e.initial_route !== void 0 && r.set_route(e.initial_route), e.initial_color_mode !== void 0 && r.set_system_color_mode(e.initial_color_mode), e.initial_inspector_width !== void 0 && r.set_inspector_width(e.initial_inspector_width, !1);
	let d = /* @__PURE__ */ new Set(), f = Ue(!0), p = f.run(() => {
		let e = I(() => ({
			profiles: a.profiles,
			active_profile_id: a.active_profile_id,
			jobs: r.jobs
		})), t = I(() => ({
			presets: o.prompt_presets,
			selected_preset_id: o.selected_preset_id,
			draft: o.preset_draft,
			save_command: o.preset_save_command
		})), n = I(() => ({
			active_category: o.active_category,
			records: o.records,
			vocabulary_catalog: c.catalog,
			vocabulary_install_command: c.install_command
		})), f = I(() => ({
			records: s.records,
			selected_record_id: s.selected_record_id
		})), p = I(() => ({
			snapshot: l.snapshot,
			timeline: l.timeline,
			support_bundle_command: l.support_bundle_command
		})), m = I(() => ({
			settings: i.settings,
			browser_secret_vault: i.browser_secret_vault,
			update_command: i.update_command
		})), h = I(() => ({
			collapsed: r.inspector_collapsed,
			width: r.inspector_width,
			selected_record: r.inspector_selection
		})), g = I(() => ({
			route: r.route,
			settings_section: r.settings_section,
			color_mode: r.color_mode,
			loading: r.loading,
			failures: r.failures,
			generation: e.value,
			prompt: t.value,
			assets: n.value,
			gallery: f.value,
			diagnostics: p.value,
			settings: m.value,
			inspector: h.value,
			tasks: r.tasks,
			pending_deletions: u.pending_deletions,
			deletion_failure: u.deletion_failure
		}));
		return P(g, () => {
			for (let e of d) e();
		}, { flush: "sync" }), g;
	});
	if (p === void 0) throw Error("Failed to initialize StudioController reactive scope");
	return {
		get state() {
			return p.value;
		},
		on_change(e) {
			return d.add(e), () => {
				d.delete(e);
			};
		},
		start: () => n.start(e.capabilities),
		async stop() {
			try {
				await n.stop();
			} finally {
				f.stop();
			}
		},
		set_route: (e) => {
			r.set_route(e);
		},
		set_settings_section: (e) => {
			r.set_settings_section(e);
		},
		set_inspector_width: (e) => {
			r.set_inspector_width(e, !1);
		},
		set_inspector_collapsed: (e) => {
			r.set_inspector_collapsed(e, !1);
		},
		select_inspector_record: (e) => {
			r.select_inspector_record(e);
		},
		select_prompt_preset: async (e) => {
			await o.select_prompt_preset(e);
		},
		start_new_prompt_preset: () => {
			o.start_new_prompt_preset();
		},
		update_prompt_draft: (e) => {
			o.update_prompt_draft(e);
		},
		duplicate_prompt_preset: (e, t) => o.duplicate_prompt_preset(e, t),
		bulk_remove_prompt_presets: (e) => o.bulk_remove_prompt_presets(e),
		test_prompt_regex: (e, t) => o.test_prompt_regex(e, t),
		save_prompt_preset: (e) => o.save_prompt_preset(e),
		install_vocabulary_package: (e, t) => c.install_package(e, t),
		load_vocabulary_catalog: () => c.load_catalog(),
		update_settings: async (e) => {
			await i.update(e);
		},
		export_support_bundle: () => l.export_support_bundle(),
		load_diagnostics_timeline: async () => {
			await l.load_timeline();
		},
		save_provider_profile: (e) => a.save(e),
		duplicate_provider_profile: (e, t) => a.duplicate(e, t),
		set_active_provider_profile: (e) => a.set_active(e),
		remove_provider_profile: (e) => a.remove(e),
		test_provider_profile_connection: (e) => a.test_connection(e),
		list_provider_models: (e) => a.list_provider_models(e),
		inspect_comfyui: (e) => a.inspect_comfyui(e),
		list_comfyui_workflows: (e) => a.list_comfyui_workflows(e),
		read_comfyui_workflow: (e, t) => a.read_comfyui_workflow(e, t),
		set_provider_profile_credential: (e, t) => a.set_credential(e, t),
		clear_provider_profile_credential: (e) => a.clear_credential(e),
		save_novelai_defaults: (e, t) => a.save_novelai_defaults(e, t),
		save_sd_webui_defaults: (e, t) => a.save_sd_webui_defaults(e, t),
		save_openai_defaults: (e, t) => a.save_openai_defaults(e, t),
		save_google_defaults: (e, t) => a.save_google_defaults(e, t),
		save_prompt_tags: (e, t) => a.save_prompt_tags(e, t),
		load_novelai_account: () => a.load_novelai_account(),
		load_novelai_models: () => a.load_novelai_models(),
		set_deepl_key: (e) => i.set_deepl_key(e),
		clear_deepl_key: () => i.clear_deepl_key(),
		set_analysis_key: (e) => i.set_analysis_key(e),
		list_worldbooks: () => i.list_worldbooks(),
		clear_analysis_key: () => i.clear_analysis_key(),
		initialize_browser_secret_vault: (e) => i.initialize_browser_secret_vault(e),
		unlock_browser_secret_vault: (e) => i.unlock_browser_secret_vault(e),
		lock_browser_secret_vault: () => i.lock_browser_secret_vault(),
		reset_browser_secret_vault: () => i.reset_browser_secret_vault(),
		set_vocabulary_token: (e) => i.set_vocabulary_token(e),
		clear_vocabulary_token: () => i.clear_vocabulary_token(),
		import_vocabulary_package: (e, t) => i.import_vocabulary_package(e, t),
		cancel_vocabulary_import: () => {
			i.cancel_vocabulary_import();
		},
		export_settings_archive: () => i.export_archive(),
		import_settings_archive: (e) => i.import_archive(e),
		set_active_asset_category: (e) => {
			o.set_active_category(e);
		},
		save_asset: async (e, t) => {
			await o.save(e, t);
		},
		duplicate_asset: (e, t, n) => o.duplicate(e, t, n),
		remove_asset: (e, t) => o.remove(e, t),
		bulk_remove_assets: (e, t) => o.bulk_remove(e, t),
		reorder_assets: (e, t) => o.reorder(e, t),
		search_vocabulary: (e, t) => c.search(e, t),
		load_more_vocabulary: async (e) => await c.load_more(e) ?? {
			results: [],
			next_cursor: null
		},
		load_installed_vocabulary: () => c.load_installed(),
		select_gallery_record: (e) => {
			s.select_record(e, !1);
		},
		read_gallery_bytes: (e) => s.read_bytes(e),
		read_gallery_thumbnail: (e) => s.read_thumbnail(e),
		pin_gallery_record: (e, t) => s.pin(e, t),
		detach_gallery_record: (e) => s.detach_from_message(e),
		delete_gallery_record: (e) => s.delete_record(e),
		reveal_gallery_source: (e) => s.reveal_source(e),
		bulk_delete_gallery_records: (e) => s.bulk_delete(e),
		dismiss_failed_tasks: () => r.dismiss_failed_tasks(),
		defer_deletion: (e, t) => {
			u.defer_deletion({
				subject: e,
				commit: t.commit,
				restore: t.restore
			});
		},
		undo_deletion: (e) => {
			u.undo_deletion(e);
		},
		dismiss_deletion_failure: () => {
			u.dismiss_deletion_failure();
		}
	};
}
//#endregion
//#region src/ui/controllers/use_studio_controller.ts
function fi(e) {
	let t = e.pinia ?? qe() ?? void 0, n = Ae(di({
		...e,
		...t === void 0 ? {} : { pinia: t }
	})), r = He(n.state), i = n.on_change(() => {
		r.value = n.state;
	});
	return n.start(), Te(() => {
		i(), n.stop();
	}), {
		controller: n,
		state: r
	};
}
//#endregion
//#region src/modules/experience/media_state_player.ts
var pi = ["image", "video"], mi = /^(?:blob:|data:image\/|data:video\/)/u, hi = c({
	kind: u(pi),
	url: a().min(1).refine((e) => mi.test(e), { message: "Media asset URL must be a local blob: or data: URI, not a remote address" })
});
function gi(e) {
	let t = hi.safeParse(e);
	return t.success ? t.data : null;
}
function _i(e, t) {
	let n = e[t];
	return n === void 0 ? {
		state: t,
		asset: null
	} : {
		state: t,
		asset: gi(n)
	};
}
var vi = 8;
function yi(e, t) {
	let n = Math.max(vi, t.width - 56 - vi), r = Math.max(vi, t.height - 56 - vi);
	return {
		x: Math.min(Math.max(e.x, vi), n),
		y: Math.min(Math.max(e.y, vi), r)
	};
}
function bi(e) {
	return yi({
		x: (e.width - 56) / 2,
		y: (e.height - 56) / 2
	}, e);
}
var xi = class {
	#e = /* @__PURE__ */ new Map();
	get(e) {
		return this.#e.get(e) ?? null;
	}
	set(e, t) {
		this.#e.set(e, t);
	}
};
function Si(e) {
	let t = gi(e);
	return t !== null && t.kind === "image" ? t : null;
}
var Ci = class {
	#e;
	#t;
	#n = !1;
	#r = null;
	constructor(e) {
		this.#e = e, this.#t = this.#i();
	}
	get position() {
		return this.#t;
	}
	get dragging() {
		return this.#n;
	}
	begin_drag() {
		this.#n = !0, this.#r = this.#t;
	}
	drag_to(e) {
		this.#n && (this.#t = yi(e, this.#e.get_viewport()));
	}
	end_drag() {
		let e = this.#n, t = this.#r;
		if (this.#n = !1, this.#r = null, !e || (this.#e.position_store.set(this.#e.get_viewport_bucket(), this.#t), t === null)) return { moved: !1 };
		let n = Math.abs(this.#t.x - t.x), r = Math.abs(this.#t.y - t.y);
		return { moved: n > 4 || r > 4 };
	}
	reset_position() {
		this.#t = bi(this.#e.get_viewport()), this.#e.position_store.set(this.#e.get_viewport_bucket(), this.#t);
	}
	reflow() {
		this.#t = this.#i();
	}
	#i() {
		let e = this.#e.position_store.get(this.#e.get_viewport_bucket()), t = this.#e.get_viewport();
		return e === null ? bi(t) : yi(e, t);
	}
}, wi = [
	"aria-label",
	"data-dragging",
	"data-media-state"
], Ti = ["src"], Ei = ["src"], Di = /* @__PURE__ */ Ee({
	__name: "FloatingEntry",
	props: {
		enabled: { type: Boolean },
		mediaState: { default: "idle" },
		mediaAssets: { default: () => ({}) },
		openLabel: { default: "Open Inkwell" },
		positionStore: { default: void 0 },
		viewportOverride: { default: void 0 }
	},
	emits: ["open"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = zt(n.viewportOverride);
		function a() {
			return typeof window > "u" ? {
				width: 1280,
				height: 800
			} : {
				width: window.innerWidth,
				height: window.innerHeight
			};
		}
		let o = new Ci({
			position_store: We(n.positionStore) ?? Ae(new xi()),
			get_viewport: a,
			get_viewport_bucket: () => i.value
		}), s = R(o.position), c = R(o.dragging);
		function l() {
			s.value = o.position, c.value = o.dragging;
		}
		P(i, () => {
			o.reflow(), l();
		});
		function u() {
			o.reflow(), l();
		}
		ke(() => {
			window.addEventListener("resize", u);
		}), Oe(() => {
			window.removeEventListener("resize", u);
		});
		let d = I(() => {
			let e = c.value ? "dragging" : n.mediaState;
			return e === "idle" ? {
				state: e,
				asset: Si(n.mediaAssets.idle)
			} : _i(n.mediaAssets, e);
		}), f = !1;
		function p(e) {
			let t = e.currentTarget;
			if (!(t instanceof HTMLElement) || !e.isPrimary) return;
			let n = t;
			n.setPointerCapture(e.pointerId), o.begin_drag(), l();
			let r = {
				x: e.clientX,
				y: e.clientY
			}, i = o.position;
			function a(e) {
				o.drag_to({
					x: i.x + (e.clientX - r.x),
					y: i.y + (e.clientY - r.y)
				}), l();
			}
			function s() {
				n.removeEventListener("pointermove", a), n.removeEventListener("pointerup", c), n.removeEventListener("pointercancel", u), n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId);
				let { moved: t } = o.end_drag();
				l(), f = t;
			}
			function c() {
				s();
			}
			function u() {
				s();
			}
			n.addEventListener("pointermove", a), n.addEventListener("pointerup", c), n.addEventListener("pointercancel", u);
		}
		function m() {
			if (f) {
				f = !1;
				return;
			}
			r("open");
		}
		function h(e) {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), r("open"));
		}
		return (t, n) => e.enabled ? (M(), B("button", {
			key: 0,
			type: "button",
			class: Ie(["iw-floating-entry", c.value && "iw-floating-entry--dragging"]),
			style: Ve({
				left: `${s.value.x}px`,
				top: `${s.value.y}px`
			}),
			"aria-label": e.openLabel,
			"data-testid": "floating-entry",
			"data-dragging": c.value,
			"data-media-state": d.value.state,
			"data-shadow-role": "entry",
			onPointerdown: p,
			onClick: m,
			onKeydown: h
		}, [d.value.asset?.kind === "video" ? (M(), B("video", {
			key: 0,
			class: "iw-floating-entry-media",
			src: d.value.asset.url,
			autoplay: "",
			muted: "",
			loop: "",
			playsinline: ""
		}, null, 8, Ti)) : d.value.asset?.kind === "image" ? (M(), B("img", {
			key: 1,
			class: "iw-floating-entry-media",
			src: d.value.asset.url,
			alt: ""
		}, null, 8, Ei)) : (M(), Re(Ge, {
			key: 2,
			icon: L(jt)
		}, null, 8, ["icon"]))], 46, wi)) : Pe("", !0);
	}
});
function Oi(e, t, n) {
	let r = Math.max(20, t.width - n.width - 20), i = Math.max(20, t.height - n.height - 20);
	return {
		x: Math.min(Math.max(e.x, 20), r),
		y: Math.min(Math.max(e.y, 20), i)
	};
}
function ki(e, t) {
	return Oi({
		x: e.width - t.width - 20,
		y: 64
	}, e, t);
}
//#endregion
//#region src/ui/experience/FloatingStudioWindow.vue?vue&type=script&setup=true&lang.ts
var Ai = [
	"aria-label",
	"data-positioned",
	"data-dragging",
	"data-maximized"
], ji = ["aria-label"], Mi = /* @__PURE__ */ Ee({
	__name: "FloatingStudioWindow",
	props: { label: {} },
	setup(e) {
		let t = e, { t: n } = ze(), r = it(), i = R(null), a = R({
			x: 20,
			y: 24
		}), o = R(!1), s = R(!1), c = R(!1), l = I(() => r.window_bounds.maximized);
		function u() {
			return typeof window < "u" && window.innerWidth >= 821;
		}
		function d() {
			return {
				width: window.innerWidth,
				height: window.innerHeight
			};
		}
		function f(e) {
			let t = Math.max(640, e.width - 40), n = Math.max(480, e.height - 40);
			return {
				width: Math.min(Math.max(r.window_bounds.width, 640), t),
				height: Math.min(Math.max(r.window_bounds.height, 480), n)
			};
		}
		function p(e) {
			let t = e.getBoundingClientRect();
			return t.width > 0 && t.height > 0 ? {
				width: t.width,
				height: t.height
			} : f(d());
		}
		let m = I(() => {
			if (l.value || !u()) return {};
			let e = f(d());
			return {
				"--iw-window-x": `${String(a.value.x)}px`,
				"--iw-window-y": `${String(a.value.y)}px`,
				"--iw-window-w": `${String(e.width)}px`,
				"--iw-window-h": `${String(e.height)}px`
			};
		});
		function h() {
			let e = i.value;
			if (e === null || !u() || l.value) {
				o.value = !0;
				return;
			}
			let t = d(), n = p(e);
			a.value = o.value ? Oi(a.value, t, n) : ki(t, n), o.value = !0;
		}
		P(l, (e) => {
			e || Be(h);
		});
		function g(e) {
			let t = i.value, n = e.target;
			if (t === null || !(n instanceof Element) || !e.isPrimary || e.button !== 0 || !u() || l.value || n.closest("[data-window-drag-handle]") === null || n.closest("button, a, input, select, textarea, [role='button']") !== null) return;
			let r = t;
			e.preventDefault(), r.setPointerCapture(e.pointerId), s.value = !0;
			let o = {
				x: e.clientX,
				y: e.clientY
			}, c = a.value;
			function f(e) {
				a.value = Oi({
					x: c.x + e.clientX - o.x,
					y: c.y + e.clientY - o.y
				}, d(), p(r));
			}
			function m() {
				r.removeEventListener("pointermove", f), r.removeEventListener("pointerup", m), r.removeEventListener("pointercancel", m), r.hasPointerCapture(e.pointerId) && r.releasePointerCapture(e.pointerId), s.value = !1;
			}
			r.addEventListener("pointermove", f), r.addEventListener("pointerup", m), r.addEventListener("pointercancel", m);
		}
		function _(e) {
			let t = e.target;
			!(t instanceof Element) || !u() || t.closest("[data-window-drag-handle]") === null || t.closest("button, a, input, select, textarea, [role='button']") !== null || r.toggle_maximized();
		}
		function v(e) {
			let t = e.currentTarget, n = i.value;
			if (!(t instanceof HTMLElement) || n === null || !e.isPrimary || e.button !== 0 || !u() || l.value) return;
			let o = t;
			e.preventDefault(), e.stopPropagation(), o.setPointerCapture(e.pointerId), c.value = !0;
			let s = {
				x: e.clientX,
				y: e.clientY
			}, f = p(n), m = f.width, h = f.height;
			function g(e) {
				let t = d(), n = Math.min($e, Math.max(640, t.width - 40)), i = Math.min(Qe, Math.max(480, t.height - 40));
				m = Math.min(n, Math.max(640, Math.round(f.width + (e.clientX - s.x)))), h = Math.min(i, Math.max(480, Math.round(f.height + (e.clientY - s.y)))), a.value = Oi(a.value, t, {
					width: m,
					height: h
				}), r.set_window_bounds({
					width: m,
					height: h,
					maximized: !1
				}, !1);
			}
			function _() {
				o.removeEventListener("pointermove", g), o.removeEventListener("pointerup", _), o.removeEventListener("pointercancel", _), o.hasPointerCapture(e.pointerId) && o.releasePointerCapture(e.pointerId), c.value = !1, r.set_window_bounds({
					width: m,
					height: h,
					maximized: !1
				}, !0);
			}
			o.addEventListener("pointermove", g), o.addEventListener("pointerup", _), o.addEventListener("pointercancel", _);
		}
		function y() {
			h();
		}
		return ke(() => {
			window.addEventListener("resize", y), Be(h);
		}), Oe(() => {
			window.removeEventListener("resize", y);
		}), (e, r) => (M(), B("section", {
			ref_key: "window_element",
			ref: i,
			class: Ie(["iw-floating-window", l.value && "iw-floating-window--maximized"]),
			style: Ve(m.value),
			"aria-label": t.label,
			"data-positioned": o.value,
			"data-dragging": s.value || c.value,
			"data-maximized": l.value,
			"data-window-role": "studio",
			role: "dialog",
			onPointerdown: g,
			onDblclick: _
		}, [je(e.$slots, "default"), l.value ? Pe("", !0) : (M(), B("div", {
			key: 0,
			class: "iw-floating-window-resize",
			"data-testid": "window-resize-handle",
			role: "separator",
			"aria-orientation": "horizontal",
			"aria-label": L(n)("nav.window_resize"),
			onPointerdown: v
		}, null, 40, ji))], 46, Ai));
	}
}), Ni = "data-tavern-canvas-menu-entry";
function Pi(e, t) {
	let n = R(!1), r = null;
	return ke(() => {
		let i = document.getElementById("extensionsMenu");
		if (i === null) return;
		i.querySelector(`[${Ni}]`)?.remove(), r = document.createElement("div"), r.className = "list-group-item flex-container flexGap5 interactable", r.setAttribute(Ni, ""), r.setAttribute("role", "button"), r.tabIndex = 0;
		let a = document.createElement("div");
		a.className = "extensionsMenuExtensionButton", a.append(Qt(document));
		let o = document.createElement("span");
		Ne(() => {
			o.textContent = e();
		}), r.append(a, o), r.addEventListener("click", t), i.append(r), n.value = !0;
	}), Oe(() => {
		r?.remove();
	}), n;
}
//#endregion
//#region src/host/slash_command.ts
var Fi = "inkwell", Ii = !1;
function Li(e, t) {
	if (Ii) return;
	let n = globalThis.SillyTavern?.getContext?.(), r = n?.SlashCommand?.fromProps?.({
		name: Fi,
		helpString: e,
		returns: "nothing",
		callback: () => (t(), "")
	});
	r !== void 0 && n?.SlashCommandParser?.addCommandObject !== void 0 && (n.SlashCommandParser.addCommandObject(r), Ii = !0);
}
//#endregion
//#region src/ui/experience/use_host_entry_points.ts
var Ri = "data-tavern-canvas-settings";
function zi(e, t) {
	let n = null;
	ke(() => {
		Li(e.description(), t);
		let r = document.getElementById("extensions_settings2") ?? document.getElementById("extensions_settings");
		if (r === null) return;
		r.querySelector(`[${Ri}]`)?.remove(), n = document.createElement("div"), n.setAttribute(Ri, ""), n.className = "flex-container flexFlowColumn flexGap5";
		let i = document.createElement("b"), a = document.createElement("small"), o = document.createElement("div");
		Ne(() => {
			i.textContent = e.name(), a.textContent = e.description(), o.textContent = e.open();
		}), o.className = "menu_button interactable", o.setAttribute("role", "button"), o.tabIndex = 0, o.addEventListener("click", t), o.addEventListener("keydown", (e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), t());
		}), n.append(i, a, o), r.append(n);
	}), Oe(() => {
		n?.remove();
	});
}
//#endregion
//#region src/ui/shell/popup_scroll_lock.ts
var Bi = "[role=\"listbox\"], [role=\"dialog\"], [role=\"alertdialog\"], [role=\"menu\"]";
function Vi(e) {
	let t = e.ownerDocument;
	function n(t) {
		let n = [...e.querySelectorAll(Bi)];
		if (n.length === 0) return;
		let r = t.composedPath();
		n.some((e) => r.includes(e)) || t.preventDefault();
	}
	let r = {
		capture: !0,
		passive: !1
	};
	return t.addEventListener("wheel", n, r), t.addEventListener("touchmove", n, r), () => {
		t.removeEventListener("wheel", n, r), t.removeEventListener("touchmove", n, r);
	};
}
//#endregion
//#region src/ui/shell/PortalProvider.vue
var Hi = /* @__PURE__ */ Ee({
	__name: "PortalProvider",
	props: {
		portalTarget: {},
		shadowRoot: {}
	},
	setup(e) {
		let t = e;
		if (t.portalTarget === document.body) throw Error("PortalProvider must never receive document.body as the portal target -- pass the Shadow Root's dedicated [data-shadow-role=\"portal\"] element instead.");
		if (N(Ft, t.portalTarget), t.shadowRoot !== void 0) N(Mt, t.shadowRoot);
		else {
			let e = t.portalTarget.getRootNode();
			N(Mt, e.nodeType === 11 || e.nodeType === 9 ? e : document);
		}
		return Oe(Vi(t.portalTarget)), (e, t) => je(e.$slots, "default");
	}
}), Ui = {
	key: 0,
	class: "iw-state-screen",
	"data-startup-state": "blocked"
}, Wi = { class: "iw-hint" }, Gi = { class: "iw-page-title" }, Ki = { class: "iw-page-desc" }, qi = ["href"], Ji = {
	key: 1,
	class: "iw-state-screen",
	"data-startup-state": "failed"
}, Yi = { class: "iw-hint" }, Xi = { class: "iw-page-title" }, Zi = { class: "iw-page-desc" }, Qi = {
	class: "iw-mono iw-card iw-card--sunken w-full overflow-x-auto text-xs whitespace-pre-wrap break-words",
	"data-testid": "startup-error-detail"
}, $i = /* @__PURE__ */ Ee({
	__name: "AppRoot",
	props: {
		status: {},
		probe: {},
		version: {},
		portalTarget: {},
		hostElement: {},
		shadowRoot: {},
		capabilities: {},
		host: {},
		illustrations: {},
		translator: {},
		slims: {},
		creation: {},
		opening: {}
	},
	setup(e) {
		let t = e, n = Me(() => import("./chunks/ChatLayer-BnqIC8_0.js")), r = Me(() => import("./chunks/StudioShell-h33DubRG.js")), { t: i } = ze(), a = qe() ?? Je();
		st(a);
		let o = it(a), s = rt(a), c = tt(a), l = et(a), u = ct(a), d = at(a);
		function f() {
			return typeof window > "u" || typeof window.matchMedia != "function" ? "light" : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
		}
		let p = t.hostElement, m = f();
		o.set_system_color_mode(m);
		let h = I(() => {
			if (t.shadowRoot !== void 0 && t.shadowRoot !== null) return t.shadowRoot;
			let e = t.portalTarget.getRootNode();
			return e.nodeType === 11 || e.nodeType === 9 ? e : document;
		});
		function g() {
			return h.value;
		}
		N(Mt, h.value), N(Nt, !0);
		function _(e) {
			return e.label === null ? i("app.deletion.deleted_count", { n: e.count }) : i("app.deletion.deleted_named", { name: e.label });
		}
		u.set_deletion_formatter({
			deleted_title: _,
			undo_label: () => i("app.deletion.undo"),
			failed_title: () => i("app.deletion.failed")
		});
		let v = I(() => t.probe.ready ? void 0 : t.probe.current_version), y = I(() => `${i("app.name")} ${i("app.version_label", { version: t.version })}`), b = t.status.state === "ready" ? fi({
			capabilities: t.capabilities ?? Xe(),
			initial_color_mode: m,
			pinia: a
		}) : null, x = b === null ? null : t.host ?? null, S = R(x?.get_active_chat_id() ?? null), C = x?.subscribe_chat_change((e) => {
			S.value = e.chat_id;
		});
		Oe(() => C?.()), N(Lt, S), N(It, t.translator ?? null);
		let w = b === null ? null : t.illustrations ?? null, T = t.capabilities?.gallery;
		N(Pt, w === null || T === void 0 ? null : {
			async generate(e) {
				let t = await w.generate_image({
					...e,
					character_prompts: []
				});
				return new Blob([new Uint8Array(await T.read_bytes(t))]);
			},
			read_outfit: (e) => w.read_outfit(e),
			read_character: (e) => w.read_character(e)
		}), N(Bt, t.creation ?? (w === null ? null : {
			plan_story: (e, t, n) => w.plan_story(e, t, n),
			strip_messages: () => w.strip_messages(),
			plan_strip: (e, t, n) => w.plan_strip(e, t, n),
			generate: (e) => w.generate_image(e)
		}));
		let ee = t.opening ?? (w === null ? null : {
			request: (e, t, n) => w.request_opening(e, t, n),
			request_lean: (e, t, n) => w.request_lean(e, t, n),
			host: async () => (await import("./chunks/tavern_helper_opening-Dz71HCVG.js")).create_opening_host(globalThis),
			slims: t.slims ?? null
		});
		ee?.slims !== void 0 && ee.slims !== null && d.bind_slim_store(ee.slims), N(Et, ee);
		let te = I(() => ({
			profile: c.active_profile,
			custom_presets: l.records.prompt_tag,
			save: (e, t) => b === null ? Promise.resolve() : c.save_prompt_tags(e, t)
		})), E = typeof window > "u" || typeof window.matchMedia != "function" ? null : window.matchMedia("(prefers-color-scheme: dark)");
		function ne(e) {
			o.set_system_color_mode(e.matches ? "dark" : "light");
		}
		E?.addEventListener("change", ne), Oe(() => E?.removeEventListener("change", ne)), P(() => o.color_mode, (e) => {
			p.dataset.colorMode = e;
		}, { immediate: !0 }), P(() => o.mood, (e) => {
			p.dataset.mood = e;
		}, { immediate: !0 }), P(() => o.radius, (e) => {
			p.dataset.radius = e;
		}, { immediate: !0 }), P(() => o.density, (e) => {
			p.dataset.density = e;
		}, { immediate: !0 }), P(() => o.rail, (e) => {
			p.dataset.rail = e;
		}, { immediate: !0 });
		function re(e) {
			o.set_route(e);
		}
		function ie(e) {
			o.set_inspector_collapsed(e, !0);
		}
		function ae(e) {
			o.set_inspector_width(e, !0);
		}
		function oe() {
			window.location.reload();
		}
		let D = I(() => o.studio_open), se = Pi(() => i("app.name"), ce);
		zi({
			name: () => i("app.name"),
			description: () => i("app.entry_description"),
			open: () => i("app.open_action")
		}, ce);
		let O = I(() => !se.value || s.settings?.ui.optional_entry_enabled === !0);
		P(D, (e) => {
			p.dataset.surfaceMode = e ? "studio" : "entry";
		}, { immediate: !0 });
		function ce() {
			o.open_studio();
		}
		function le() {
			o.close_studio();
		}
		let ue = I(() => u.visible_toasts.map((e) => ({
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
		})));
		return (t, a) => (M(), Re(L(ui), { value: g }, {
			default: De(() => [Ke(Hi, {
				"portal-target": e.portalTarget,
				"shadow-root": h.value
			}, {
				default: De(() => [e.status.state === "blocked" ? (M(), B("div", Ui, [
					F("p", Wi, z(y.value), 1),
					F("h1", Gi, z(L(i)("app.unsupported_host.title")), 1),
					F("p", Ki, z(L(i)("app.unsupported_host.description", {
						required_version: L(Xr),
						current_version: v.value ?? L(i)("status.unknown")
					})), 1),
					F("a", {
						class: "iw-btn iw-btn--primary",
						href: e.status.update_url,
						target: "_blank",
						rel: "noreferrer"
					}, z(L(i)("app.unsupported_host.update_action")), 9, qi)
				])) : e.status.state === "failed" ? (M(), B("div", Ji, [
					F("p", Yi, z(y.value), 1),
					F("h1", Xi, z(L(i)("app.fatal_error.title")), 1),
					F("p", Zi, z(L(i)("app.fatal_error.description")), 1),
					F("pre", Qi, z(e.status.detail), 1),
					F("button", {
						type: "button",
						class: "iw-btn iw-btn--primary",
						onClick: oe
					}, z(L(i)("app.fatal_error.reload_action")), 1)
				])) : L(b) ? (M(), B(Le, { key: 2 }, [
					D.value ? (M(), Re(Mi, {
						key: 0,
						label: L(i)("app.name")
					}, {
						default: De(() => [Ke(L(r), {
							state: L(b).state.value,
							controller: L(b).controller,
							onSelectRoute: re,
							onSetInspectorCollapsed: ie,
							onResizeInspector: ae,
							onClose: le
						}, null, 8, ["state", "controller"])]),
						_: 1
					}, 8, ["label"])) : Pe("", !0),
					Ke(Di, {
						enabled: O.value && !D.value,
						"open-label": L(i)("app.name"),
						onOpen: ce
					}, null, 8, ["enabled", "open-label"]),
					e.host && L(w) && e.capabilities ? (M(), Re(L(n), {
						key: 1,
						host: e.host,
						service: L(w),
						gallery: e.capabilities.gallery,
						novelai: e.capabilities.novelai,
						translator: e.translator ?? null,
						"prompt-tags": te.value
					}, null, 8, [
						"host",
						"service",
						"gallery",
						"novelai",
						"translator",
						"prompt-tags"
					])) : Pe("", !0),
					Ke(Rt, {
						toasts: ue.value,
						"viewport-label": L(i)("common.notifications.viewport_label"),
						"announce-label": L(i)("common.notifications.announce_label"),
						"close-label": L(i)("common.actions.close"),
						onDismiss: a[0] ||= (e) => L(u).dismiss(e)
					}, null, 8, [
						"toasts",
						"viewport-label",
						"announce-label",
						"close-label"
					])
				], 64)) : Pe("", !0)]),
				_: 1
			}, 8, ["portal-target", "shadow-root"])]),
			_: 1
		}));
	}
}), ea = "._slot_1yfkl_6,._notice_1yfkl_7,._lightbox_1yfkl_8,._paragraph_bar_1yfkl_9,._paragraph_status_1yfkl_10{--tc-space-0-5:2px;--tc-space-1:4px;--tc-space-1-5:6px;--tc-space-2:8px;--tc-space-3:12px;--tc-control-height-sm:30px;--tc-control-padding-x-sm:10px;--tc-control-gap:6px;--tc-radius-card:12px;--tc-radius-control:8px;--tc-radius-popover:12px;--tc-radius-badge:6px;--tc-motion-fast:.15s;--tc-accent:var(--SmartThemeQuoteColor,#d49b35);--tc-on-accent:#14120d;--tc-border-soft:var(--SmartThemeBorderColor,#80808038);--tc-surface:var(--SmartThemeChatTintColor,#80808014);--tc-sunken:var(--SmartThemeBlurTintColor,#00000029);--tc-danger:#e06c75}._slot_1yfkl_6{margin:var(--tc-space-2) auto;border:1px solid var(--tc-border-soft);border-radius:var(--tc-radius-card);background:var(--tc-surface);max-width:min(100%,580px);color:var(--SmartThemeBodyColor,inherit);font-size:calc(var(--mainFontSize,1rem) * .9);grid-template-columns:minmax(0,1fr);display:grid;overflow:visible;box-shadow:0 4px 16px #00000024}._frame_1yfkl_46{border-radius:calc(var(--tc-radius-card) - 1px) calc(var(--tc-radius-card) - 1px) 0 0;background:var(--tc-sunken);position:relative;overflow:hidden}._image_1yfkl_53{cursor:zoom-in;width:100%;height:auto;transition:transform .24s cubic-bezier(.22,1,.36,1);display:block}._frame_1yfkl_46:hover ._image_1yfkl_53{transform:scale(1.012)}._zoom_hint_1yfkl_65{border-radius:var(--tc-radius-badge);color:#f5f3ee;pointer-events:none;opacity:0;transition:opacity var(--tc-motion-fast) ease;background:#101016b8;padding:3px 8px;font-size:.78em;position:absolute;bottom:10px;right:10px}._frame_1yfkl_46:hover ._zoom_hint_1yfkl_65{opacity:1}._state_stage_1yfkl_84{aspect-ratio:16/9;text-align:center;background:var(--tc-sunken);flex-direction:column;justify-content:center;align-items:center;gap:10px;min-height:176px;padding:20px 18px;display:flex}._state_stage_error_1yfkl_97{background:radial-gradient(ellipse 68% 58% at 50% 25%, #e06c7524, transparent 72%), var(--tc-sunken)}._orbital_1yfkl_103{border:2.5px solid #80808047;border-top-color:var(--tc-accent);border-radius:999px;flex-shrink:0;width:30px;height:30px;animation:.9s linear infinite _tc-spin_1yfkl_1}@keyframes _tc-spin_1yfkl_1{to{transform:rotate(360deg)}}._error_icon_1yfkl_119{width:34px;height:34px;color:var(--tc-danger);background:#e06c7529;border-radius:10px;flex-shrink:0;place-items:center;display:grid}._state_title_1yfkl_130{max-width:44ch;font-size:.95em;font-weight:600;line-height:1.4}._state_actions_1yfkl_137{justify-content:center;align-items:center;gap:var(--tc-space-1-5);flex-wrap:wrap;margin-top:2px;display:inline-flex}._error_banner_1yfkl_146{justify-content:space-between;align-items:center;gap:var(--tc-space-2);color:var(--tc-danger);background:#e06c751a;border-top:1px solid #e06c753d;padding:6px 10px;font-size:.82em;display:flex}._error_text_1yfkl_158{color:var(--tc-danger)}._toolbar_1yfkl_162{align-items:center;gap:var(--tc-space-1);border-top:1px solid var(--tc-border-soft);border-radius:0 0 calc(var(--tc-radius-card) - 1px) calc(var(--tc-radius-card) - 1px);min-width:0;padding:7px 10px;display:flex}._pager_1yfkl_172{align-items:center;gap:var(--tc-space-0-5);flex-shrink:0;display:inline-flex}._counter_1yfkl_179{font-variant-numeric:tabular-nums;text-align:center;opacity:.78;min-width:3.1em;font-size:.82em}._scene_1yfkl_187{white-space:nowrap;text-overflow:ellipsis;opacity:.82;flex:8em;min-width:0;padding:0 4px;font-size:.85em;overflow:hidden}._status_badge_1yfkl_198{border-radius:var(--tc-radius-badge);color:var(--tc-accent);white-space:nowrap;background:#d49b3529;flex-shrink:0;align-items:center;gap:5px;padding:2px 7px;font-size:.78em;font-weight:500;display:inline-flex}._status_dot_1yfkl_212{background:currentColor;border-radius:999px;width:6px;height:6px;animation:1.5s ease-in-out infinite _tc-pulse_1yfkl_1}@keyframes _tc-pulse_1yfkl_1{0%,to{opacity:1}50%{opacity:.35}}._actions_1yfkl_230{align-items:center;gap:var(--tc-space-0-5);flex-shrink:0;margin-left:auto;display:inline-flex}._more_1yfkl_238{position:relative}._menu_1yfkl_242{right:0;bottom:calc(100% + var(--tc-space-1-5));z-index:30;border:1px solid var(--tc-border-soft);border-radius:var(--tc-radius-popover);background:var(--SmartThemeChatTintColor,Canvas);-webkit-backdrop-filter:blur(18px);flex-direction:column;gap:2px;min-width:11.5em;padding:5px;display:flex;position:absolute;box-shadow:0 10px 28px #00000047}._menu_item_1yfkl_260{border-radius:var(--tc-radius-control);min-height:32px;color:inherit;font:inherit;text-align:start;white-space:nowrap;cursor:pointer;transition:background-color var(--tc-motion-fast) ease;background:0 0;border:0;align-items:center;gap:8px;padding:0 10px;font-size:.92em;display:flex}._menu_item_1yfkl_260:hover:not(:disabled),._menu_item_1yfkl_260:focus-visible{background:#8080802e;outline:none}._menu_item_1yfkl_260:disabled{cursor:default;opacity:.45}._button_1yfkl_289{justify-content:center;align-items:center;gap:var(--tc-control-gap);min-width:var(--tc-control-height-sm);height:var(--tc-control-height-sm);padding:0 var(--tc-control-padding-x-sm);border-radius:var(--tc-radius-control);color:inherit;font:inherit;white-space:nowrap;cursor:pointer;transition:background-color var(--tc-motion-fast) ease, border-color var(--tc-motion-fast) ease, color var(--tc-motion-fast) ease;background:0 0;border:1px solid #0000;font-size:.9em;display:inline-flex}._button_1yfkl_289:hover:not(:disabled){background:var(--tc-sunken);border-color:var(--tc-border-soft)}._button_primary_1yfkl_316{background:var(--tc-accent);color:var(--tc-on-accent);font-weight:500}._button_primary_1yfkl_316:hover:not(:disabled){background:var(--tc-accent);filter:brightness(1.06);border-color:#0000}._button_subtle_1yfkl_328{border-color:var(--tc-border-soft);background:#8080801f}._button_danger_1yfkl_333:hover:not(:disabled){color:var(--tc-danger);background:#e06c7529;border-color:#e06c7547}._icon_button_1yfkl_339{width:var(--tc-control-height-sm);padding:0}._button_1yfkl_289:focus-visible{outline:2px solid var(--tc-accent);outline-offset:1px}._button_1yfkl_289:disabled{cursor:default;opacity:.45}._notice_1yfkl_7{margin:var(--tc-space-2) 0;border:1px solid var(--tc-border-soft);border-inline-start:3px solid var(--tc-accent);border-radius:var(--tc-radius-card);background:var(--tc-surface);font-size:calc(var(--mainFontSize,1rem) * .86);flex-direction:column;gap:6px;padding:10px 14px;display:flex}._excerpt_1yfkl_367{border-radius:var(--tc-radius-control);background:var(--tc-sunken);white-space:pre-wrap;opacity:.88;max-height:8em;margin:2px 0 0;padding:8px 10px;font-family:monospace;font-size:.88em;overflow:auto}._notice_actions_1yfkl_380{gap:var(--tc-space-1);flex-wrap:wrap;margin-top:2px;display:flex}._lightbox_1yfkl_8{z-index:9999;-webkit-backdrop-filter:blur(18px);color:#f5f3ee;background:#08090ee0;flex-direction:column;padding:16px;display:flex;position:fixed;inset:0}._lightbox_bar_1yfkl_400{flex-shrink:0;justify-content:space-between;align-items:center;gap:12px;padding-bottom:12px;display:flex}._lightbox_title_1yfkl_409{text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:500;overflow:hidden}._lightbox_stage_1yfkl_417{cursor:zoom-out;flex:1;place-items:center;min-height:0;display:grid}._lightbox_image_1yfkl_425{border-radius:var(--tc-radius-card);object-fit:contain;max-width:94vw;max-height:84dvh;box-shadow:0 20px 60px #0000008c}@media (width<=600px){._toolbar_1yfkl_162{flex-wrap:wrap;row-gap:6px}._scene_1yfkl_187{flex-basis:100%;order:-1;padding:0 2px}._button_label_1yfkl_446{clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;position:absolute;overflow:hidden}._actions_1yfkl_230 ._button_1yfkl_289{width:var(--tc-control-height-sm);padding:0}}._paragraph_bar_1yfkl_9{z-index:60;color:#f5f3ee;-webkit-backdrop-filter:blur(16px);font-size:calc(var(--mainFontSize,1rem) * .84);background:#14141aeb;border:1px solid #ffffff24;border-radius:10px;align-items:center;gap:4px;padding:4px;display:inline-flex;position:fixed;box-shadow:0 8px 24px #00000052}._paragraph_bar_1yfkl_9[data-kind=hover]{transform:translate(-100%)}._paragraph_bar_1yfkl_9[data-kind=selection]{transform:translate(-50%, calc(-100% - var(--tc-space-2)))}._para_btn_1yfkl_491{height:28px;color:inherit;font:inherit;white-space:nowrap;cursor:pointer;transition:background-color var(--tc-motion-fast) ease;background:0 0;border:0;border-radius:7px;justify-content:center;align-items:center;gap:5px;padding:0 9px;font-weight:500;display:inline-flex}._para_btn_1yfkl_491:hover{background:#ffffff1f}._para_btn_1yfkl_491:focus-visible{outline:2px solid var(--tc-accent);outline-offset:1px}._para_btn_primary_1yfkl_518{color:#14120d;background:#d49b35}._para_btn_primary_1yfkl_518:hover{background:#e0aa46}._paragraph_status_1yfkl_10{z-index:60;color:#f5f3ee;height:30px;font-size:calc(var(--mainFontSize,1rem) * .84);cursor:default;background:#14141aeb;border:1px solid #ffffff24;border-radius:10px;align-items:center;gap:6px;padding:0 11px;display:inline-flex;position:fixed;transform:translate(-100%);box-shadow:0 6px 20px #00000047}._paragraph_highlight_1yfkl_545{background:#d49b3521;border-radius:6px;box-shadow:0 0 0 3px #d49b3521}@media (prefers-reduced-motion:reduce){._orbital_1yfkl_103,._status_dot_1yfkl_212{animation:none}._image_1yfkl_53,._zoom_hint_1yfkl_65,._button_1yfkl_289,._menu_item_1yfkl_260,._para_btn_1yfkl_491{transition:none}}", ta = "tavern-canvas-chat-style";
function na(e) {
	e.getElementById(ta)?.remove();
	let t = e.createElement("style");
	return t.id = ta, t.textContent = ea, e.head.append(t), () => {
		t.remove();
	};
}
//#endregion
//#region src/ui/styles/main.css?inline
var ra = "/*! tailwindcss v4.3.5 | MIT License | https://tailwindcss.com */\n@layer properties{@supports (((-webkit-hyphens:none)) and (not (margin-trim:block))) or ((-moz-orient:inline) and (not (color:rgb(from red r g b)))){*,:before,:after,::backdrop{--tw-translate-x:0;--tw-translate-y:0;--tw-translate-z:0;--tw-rotate-x:initial;--tw-rotate-y:initial;--tw-rotate-z:initial;--tw-skew-x:initial;--tw-skew-y:initial;--tw-divide-y-reverse:0;--tw-border-style:solid;--tw-leading:initial;--tw-font-weight:initial;--tw-shadow:0 0 #0000;--tw-shadow-color:initial;--tw-shadow-alpha:100%;--tw-inset-shadow:0 0 #0000;--tw-inset-shadow-color:initial;--tw-inset-shadow-alpha:100%;--tw-ring-color:initial;--tw-ring-shadow:0 0 #0000;--tw-inset-ring-color:initial;--tw-inset-ring-shadow:0 0 #0000;--tw-ring-inset:initial;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-offset-shadow:0 0 #0000;--tw-outline-style:solid;--tw-blur:initial;--tw-brightness:initial;--tw-contrast:initial;--tw-grayscale:initial;--tw-hue-rotate:initial;--tw-invert:initial;--tw-opacity:initial;--tw-saturate:initial;--tw-sepia:initial;--tw-drop-shadow:initial;--tw-drop-shadow-color:initial;--tw-drop-shadow-alpha:100%;--tw-drop-shadow-size:initial;--tw-backdrop-blur:initial;--tw-backdrop-brightness:initial;--tw-backdrop-contrast:initial;--tw-backdrop-grayscale:initial;--tw-backdrop-hue-rotate:initial;--tw-backdrop-invert:initial;--tw-backdrop-opacity:initial;--tw-backdrop-saturate:initial;--tw-backdrop-sepia:initial;--tw-duration:initial}}}@layer theme{:root,:host{--font-sans:var(--iw-font-sans);--font-mono:var(--iw-font-mono);--color-white:#fff;--spacing:4px;--text-xs:11.5px;--text-xs--line-height:calc(1 / .75);--text-sm:12.5px;--text-sm--line-height:calc(1.25 / .875);--font-weight-medium:500;--font-weight-semibold:600;--leading-tight:1.25;--leading-snug:1.375;--leading-relaxed:1.625;--radius-lg:14px;--radius-xl:16px;--animate-spin:spin 1s linear infinite;--animate-pulse:pulse 2s cubic-bezier(.4, 0, .6, 1) infinite;--blur-xs:4px;--blur-md:12px;--blur-xl:24px;--default-transition-duration:.15s;--default-transition-timing-function:cubic-bezier(.4, 0, .2, 1);--default-font-family:var(--font-sans);--default-mono-font-family:var(--font-mono);--color-iw-sunken:var(--iw-sunken);--color-iw-text:var(--iw-text);--color-iw-text-muted:var(--iw-text-muted);--color-iw-accent:var(--iw-accent);--color-iw-success:var(--iw-success);--color-iw-error:var(--iw-error)}}@layer base{*,:after,:before,::backdrop{box-sizing:border-box;border:0 solid;margin:0;padding:0}::file-selector-button{box-sizing:border-box;border:0 solid;margin:0;padding:0}html,:host{-webkit-text-size-adjust:100%;tab-size:4;line-height:1.5;font-family:var(--default-font-family,-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", \"Noto Sans\", Arial, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Symbol\", \"Noto Color Emoji\");font-feature-settings:var(--default-font-feature-settings,normal);font-variation-settings:var(--default-font-variation-settings,normal);-webkit-tap-highlight-color:transparent}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;-webkit-text-decoration:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,samp,pre{font-family:var(--default-mono-font-family,ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace);font-feature-settings:var(--default-mono-font-feature-settings,normal);font-variation-settings:var(--default-mono-font-variation-settings,normal);font-size:1em}small{font-size:80%}sub,sup{vertical-align:baseline;font-size:75%;line-height:0;position:relative}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}:-moz-focusring:where(:not(iframe)){outline:auto}progress{vertical-align:baseline}summary{display:list-item}ol,ul,menu{list-style:none}img,svg,video,canvas,audio,iframe,embed,object{vertical-align:middle;display:block}img,video{max-width:100%;height:auto}button,input,select,optgroup,textarea{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}::file-selector-button{font:inherit;font-feature-settings:inherit;font-variation-settings:inherit;letter-spacing:inherit;color:inherit;opacity:1;background-color:#0000;border-radius:0}:where(select:is([multiple],[size])) optgroup{font-weight:bolder}:where(select:is([multiple],[size])) optgroup option{padding-inline-start:20px}::file-selector-button{margin-inline-end:4px}::placeholder{opacity:1}@supports (not ((-webkit-appearance:-apple-pay-button))) or (contain-intrinsic-size:1px){::placeholder{color:currentColor}@supports (color:color-mix(in lab, red, red)){::placeholder{color:color-mix(in oklab, currentcolor 50%, transparent)}}}textarea{resize:vertical}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-date-and-time-value{min-height:1lh;text-align:inherit}::-webkit-datetime-edit{display:inline-flex}::-webkit-datetime-edit-fields-wrapper{padding:0}::-webkit-datetime-edit{padding-block:0}::-webkit-datetime-edit-year-field{padding-block:0}::-webkit-datetime-edit-month-field{padding-block:0}::-webkit-datetime-edit-day-field{padding-block:0}::-webkit-datetime-edit-hour-field{padding-block:0}::-webkit-datetime-edit-minute-field{padding-block:0}::-webkit-datetime-edit-second-field{padding-block:0}::-webkit-datetime-edit-millisecond-field{padding-block:0}::-webkit-datetime-edit-meridiem-field{padding-block:0}::-webkit-calendar-picker-indicator{line-height:1}:-moz-ui-invalid{box-shadow:none}button,input:where([type=button],[type=reset],[type=submit]){appearance:button}::file-selector-button{appearance:button}::-webkit-inner-spin-button{height:auto}::-webkit-outer-spin-button{height:auto}[hidden]:where(:not([hidden=until-found])){display:none!important}*,:before,:after{box-sizing:border-box}[data-shadow-role=app],[data-shadow-role=portal]{font-family:var(--iw-font-sans);font-size:var(--iw-fs-base);line-height:var(--iw-lh-base);color:var(--iw-text)}[data-shadow-role=app]{width:100%;height:100%}button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer;background:0 0;border:none;padding:0}button:disabled{cursor:not-allowed}a{color:var(--iw-accent-text);text-decoration:none}a:hover{text-underline-offset:3px;text-decoration:underline}:focus-visible{outline:2px solid var(--iw-accent);outline-offset:2px}::-webkit-scrollbar{width:7px;height:7px}::-webkit-scrollbar-track{background:0 0}::-webkit-scrollbar-thumb{background:var(--iw-border-soft);border-radius:999px}::-webkit-scrollbar-thumb:hover{background:var(--iw-border-hover)}}@layer components{.iw-mono{font-family:var(--iw-font-mono);font-variant-numeric:tabular-nums}.iw-num,.tc-tabular-nums{font-variant-numeric:tabular-nums}.iw-muted{color:var(--iw-text-muted)}.iw-secondary{color:var(--iw-text-secondary)}.iw-accent-text{color:var(--iw-accent-text)}.iw-sr-only,.tc-visually-hidden{clip-path:inset(50%);white-space:nowrap;border:0;width:1px;height:1px;margin:-1px;padding:0;position:absolute;overflow:hidden}.iw-icon{vertical-align:middle;flex-shrink:0;width:16px;height:16px;display:inline-block}.iw-window{isolation:isolate;border-radius:var(--iw-r-window);background:var(--iw-window-bg);-webkit-backdrop-filter:blur(28px)saturate(140%);border:1px solid var(--iw-border-soft);width:100%;height:100%;box-shadow:var(--iw-shadow-window);color:var(--iw-text);transition:border-radius var(--iw-dur) var(--iw-ease), background-color var(--iw-dur) var(--iw-ease);flex-direction:column;display:flex;position:relative;overflow:hidden}.iw-window:before{content:\"\";pointer-events:none;background:radial-gradient(ellipse 80% 45% at 50% -10%, var(--iw-ambient-glow), transparent 70%);border-radius:inherit;z-index:-1;position:absolute;inset:0}.iw-floating-window{width:var(--iw-window-w,min(1360px, calc(100vw - 40px)));height:var(--iw-window-h,min(860px, calc(100dvh - 48px)));min-width:640px;min-height:480px;transform:translate3d(var(--iw-window-x,20px), var(--iw-window-y,24px), 0);pointer-events:auto;z-index:var(--iw-z-shell-sticky);position:fixed;top:0;left:0}.iw-floating-window[data-positioned=false]{visibility:hidden}.iw-floating-window[data-dragging=true]{-webkit-user-select:none;user-select:none}.iw-floating-window--maximized{width:100vw;min-width:0;height:100dvh;min-height:0;inset:0;transform:none}.iw-floating-window--maximized .iw-window{border-color:#0000;border-radius:0}.iw-floating-window-resize{cursor:nwse-resize;z-index:30;touch-action:none;width:18px;height:18px;position:absolute;bottom:0;right:0}.iw-floating-entry{background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(20px)saturate(150%);border:1px solid var(--iw-border-hover);width:54px;height:54px;box-shadow:var(--iw-shadow-float);color:var(--iw-accent-text);cursor:grab;touch-action:none;z-index:var(--iw-z-shell-sticky);transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), transform var(--iw-dur-fast) var(--iw-ease);border-radius:50%;justify-content:center;align-items:center;padding:0;display:inline-flex;position:fixed;top:0;left:0}.iw-floating-entry:hover:not(:disabled){background:var(--iw-raised);border-color:var(--iw-accent)}.iw-floating-entry--dragging{cursor:grabbing}.iw-floating-entry-media{object-fit:cover;pointer-events:none;border-radius:50%;width:100%;height:100%}.iw-state-screen{width:min(560px,100vw - 40px);max-height:calc(100dvh - 40px);color:var(--iw-text);background:var(--iw-surface);border:1px solid var(--iw-border-soft);border-radius:var(--iw-r-window);box-shadow:var(--iw-shadow-window);flex-direction:column;align-items:flex-start;gap:12px;padding:28px;display:flex;position:fixed;top:20px;right:20px;overflow:auto}.iw-topbar{height:var(--iw-topbar-h);background:var(--iw-glass-bg);-webkit-backdrop-filter:blur(20px)saturate(140%);border-bottom:1px solid var(--iw-hairline);flex-shrink:0;justify-content:space-between;align-items:center;gap:14px;padding:0 18px 0 20px;display:flex}.iw-brand{min-width:0;color:var(--iw-text);letter-spacing:-.015em;flex-shrink:0;align-items:center;gap:10px;font-size:14.5px;font-weight:600;display:flex}.iw-brand-mark{background:var(--iw-accent-soft);width:30px;height:30px;color:var(--iw-accent-text);box-shadow:inset 0 1px 0 var(--iw-specular);border-radius:9px;flex-shrink:0;place-items:center;display:grid}.iw-nav{scrollbar-width:none;align-items:center;gap:4px;min-width:0;display:flex;overflow-x:auto}.iw-nav::-webkit-scrollbar{display:none}.iw-nav-tab{border-radius:var(--iw-r-control);height:36px;color:var(--iw-text-muted);white-space:nowrap;transition:background-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease), transform var(--iw-dur-fast) var(--iw-ease);background:0 0;border:1px solid #0000;align-items:center;gap:7px;padding:0 13px;font-size:13.5px;font-weight:500;text-decoration:none;display:inline-flex}.iw-nav-tab:hover{background:var(--iw-hover);color:var(--iw-text);text-decoration:none}.iw-nav-tab.is-active,.iw-nav-tab[aria-selected=true],.iw-nav-tab[aria-current=page]{background:var(--iw-nav-active-bg);color:var(--iw-accent-text);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-nav-tab.is-active,.iw-nav-tab[aria-selected=true],.iw-nav-tab[aria-current=page]{border-color:color-mix(in srgb, var(--iw-accent) 18%, transparent)}}.iw-nav-tab.is-active,.iw-nav-tab[aria-selected=true],.iw-nav-tab[aria-current=page]{box-shadow:var(--iw-shadow-control)}.iw-topbar-actions{flex-shrink:0;align-items:center;gap:6px;display:flex}.iw-mood-btn{border-radius:var(--iw-r-control);border:1px solid var(--iw-border-soft);background:var(--iw-hover);height:34px;color:var(--iw-text-secondary);transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease);align-items:center;gap:7px;padding:0 11px;font-size:12.5px;font-weight:500;display:inline-flex}.iw-mood-btn:hover{background:var(--iw-raised);border-color:var(--iw-border-hover);color:var(--iw-text)}.iw-mood-dot{background:var(--iw-accent);width:9px;height:9px;box-shadow:0 0 0 2px var(--iw-accent-ring);border-radius:999px;flex-shrink:0}.iw-icon-btn{border-radius:var(--iw-r-control);width:34px;height:34px;color:var(--iw-text-secondary);transition:background-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), transform var(--iw-dur-fast) var(--iw-ease);background:0 0;border:1px solid #0000;flex-shrink:0;place-items:center;padding:0;display:inline-grid}.iw-icon-btn--sm{width:var(--iw-ctrl-h-sm);height:var(--iw-ctrl-h-sm)}.iw-icon-btn--md{width:var(--iw-ctrl-h);height:var(--iw-ctrl-h)}.iw-icon-btn--lg{width:44px;height:44px}.iw-icon-btn:hover:not(:disabled){background:var(--iw-hover);color:var(--iw-text)}.iw-icon-btn:active:not(:disabled){transform:scale(.96)}.iw-icon-btn:disabled{opacity:.45}.iw-icon-btn.is-active,.iw-icon-btn[aria-pressed=true]{background:var(--iw-accent-soft);color:var(--iw-accent-text);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-icon-btn.is-active,.iw-icon-btn[aria-pressed=true]{border-color:color-mix(in srgb, var(--iw-accent) 22%, transparent)}}.iw-icon-btn--danger:hover:not(:disabled){background:var(--iw-error-soft);color:var(--iw-error)}.iw-workspace{background:var(--iw-canvas);flex-direction:column;flex:1;min-height:0;display:flex;overflow:hidden}.iw-split{grid-template-columns:var(--iw-rail-w) minmax(0, 1fr);flex:1;min-height:0;display:grid;position:relative;overflow:hidden}.iw-split--compact-rail{--iw-rail-w:228px}.iw-split--wide-rail{--iw-rail-w:292px}.iw-split-detail{flex-direction:column;flex:auto;min-width:0;min-height:0;display:flex;overflow:hidden}.iw-rail{border-radius:var(--iw-r-panel);background:var(--iw-surface);border:1px solid var(--iw-border-soft);min-width:0;min-height:0;box-shadow:var(--iw-shadow-card);transition:background-color var(--iw-dur) var(--iw-ease), border-radius var(--iw-dur) var(--iw-ease);flex-direction:column;margin:14px 0 14px 14px;display:flex;overflow:hidden}:host([data-rail=flush]) .iw-rail{border:none;border-right:1px solid var(--iw-hairline);background:var(--iw-surface);border-radius:0;margin:0}@supports (color:color-mix(in lab, red, red)){:host([data-rail=flush]) .iw-rail{background:color-mix(in srgb, var(--iw-surface) 72%, var(--iw-canvas))}}:host([data-rail=flush]) .iw-rail{box-shadow:none}.iw-rail-head{flex-direction:column;flex-shrink:0;gap:10px;padding:16px 14px 10px;display:flex}.iw-rail-title-row{justify-content:space-between;align-items:center;gap:8px;padding:0 4px;display:flex}.iw-rail-label{color:var(--iw-text-muted);letter-spacing:.01em;font-size:12px;font-weight:600}.iw-rail-body{flex-direction:column;flex:1;gap:4px;min-height:0;padding:4px 10px 14px;display:flex;overflow-y:auto}.iw-rail-foot{border-top:1px solid var(--iw-hairline);color:var(--iw-text-muted);flex-direction:column;flex-shrink:0;gap:6px;padding:12px 14px;font-size:12px;display:flex}.iw-rail-group-title{color:var(--iw-text-muted);padding:10px 10px 4px;font-size:11.5px;font-weight:500}.iw-rail-item{border-radius:var(--iw-r-control);width:100%;min-height:44px;color:var(--iw-text-secondary);text-align:left;min-width:0;transition:background-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease);background:0 0;border:1px solid #0000;align-items:center;gap:10px;padding:8px 10px;font-size:13.5px;font-weight:500;display:flex}.iw-rail-item:hover{background:var(--iw-hover);color:var(--iw-text)}.iw-rail-item.is-active,.iw-rail-item[aria-selected=true],.iw-rail-item[aria-current=true]{background:var(--iw-nav-active-bg);color:var(--iw-text);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-rail-item.is-active,.iw-rail-item[aria-selected=true],.iw-rail-item[aria-current=true]{border-color:color-mix(in srgb, var(--iw-accent) 20%, transparent)}}.iw-rail-item.is-active,.iw-rail-item[aria-selected=true],.iw-rail-item[aria-current=true]{box-shadow:var(--iw-shadow-control)}.iw-rail-item-main{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.iw-rail-item-title{text-overflow:ellipsis;white-space:nowrap;font-size:13.5px;font-weight:500;overflow:hidden}.iw-rail-item-sub{text-overflow:ellipsis;white-space:nowrap;color:var(--iw-text-muted);font-size:11.5px;overflow:hidden}.iw-rail-thumb{background:var(--iw-sunken);border-radius:10px;flex:0 0 40px;place-items:center;width:40px;height:40px;display:grid;overflow:hidden}.iw-rail-thumb img{object-fit:cover;width:100%;height:100%;display:block}.iw-main{min-width:0;min-height:0;padding:var(--iw-pad-main-y) var(--iw-pad-main-x);gap:var(--iw-gap-section);flex-direction:column;flex:1;display:flex;overflow:clip auto}.iw-main--flush{gap:0;padding:0}.iw-main-inner{gap:var(--iw-gap-section);flex-direction:column;width:100%;max-width:1080px;margin:0 auto;display:flex}.iw-drawer-bar{background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(20px);border-bottom:1px solid var(--iw-hairline);z-index:var(--iw-z-shell-sticky);justify-content:space-between;align-items:center;gap:10px;padding:10px 14px;display:none;position:sticky;top:0}.iw-page-head{flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:14px;display:flex}.iw-page-head-main{flex-direction:column;flex:280px;gap:5px;min-width:0;display:flex}.iw-page-title-row{flex-wrap:wrap;align-items:center;gap:10px;display:flex}.iw-page-title{font-size:var(--iw-fs-xl);font-weight:600;line-height:var(--iw-lh-tight);letter-spacing:-.02em;color:var(--iw-text);margin:0}.iw-page-desc{color:var(--iw-text-muted);max-width:66ch;margin:0;font-size:13.5px}.iw-page-actions{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.iw-stack{gap:var(--iw-gap-section);flex-direction:column;min-width:0;display:flex}.iw-stack--sm{gap:12px}.iw-stack--xs{gap:8px}.iw-row{flex-wrap:wrap;align-items:center;gap:10px;min-width:0;display:flex}.iw-row--between{justify-content:space-between}.iw-grid-2{gap:var(--iw-gap-grid);grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;display:grid}.iw-grid-3{gap:var(--iw-gap-grid);grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;display:grid}.iw-grid-4{gap:var(--iw-gap-grid);grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;display:grid}.iw-grid-asymmetric{gap:var(--iw-gap-grid);grid-template-columns:minmax(0,1.38fr) minmax(0,1fr);align-items:stretch;display:grid}.iw-grid-auto{gap:var(--iw-gap-grid);grid-template-columns:repeat(auto-fill,minmax(240px,1fr));align-items:stretch;display:grid}.iw-card{background:var(--iw-surface);border:1px solid var(--iw-border-soft);border-radius:var(--iw-r-card);padding:var(--iw-pad-card-y) var(--iw-pad-card-x);box-shadow:var(--iw-shadow-card);min-width:0;transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease), transform var(--iw-dur) var(--iw-ease);flex-direction:column;display:flex}.iw-card--tinted{background:var(--iw-raised);box-shadow:none;border-color:var(--iw-hairline)}.iw-card--sunken{background:var(--iw-sunken);box-shadow:none;border-color:var(--iw-hairline)}.iw-card--glass{background:var(--iw-glass-bg);-webkit-backdrop-filter:blur(22px)saturate(140%)}.iw-card--flush{padding:0;overflow:hidden}.iw-card--interactive{cursor:pointer}.iw-card--interactive:hover{border-color:var(--iw-border-hover);box-shadow:var(--iw-shadow-card-hover);transform:translateY(-1.5px)}.iw-card--selected{border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-card--selected{border-color:color-mix(in srgb, var(--iw-accent) 42%, transparent)}}.iw-card--selected{background:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-card--selected{background:color-mix(in srgb, var(--iw-accent) 6%, var(--iw-surface))}}.iw-card-head{justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:18px;display:flex}.iw-card-title{font-size:var(--iw-fs-md);letter-spacing:-.01em;color:var(--iw-text);margin:0;font-weight:600;line-height:1.35}.iw-card-sub{font-size:var(--iw-fs-sm);color:var(--iw-text-muted);margin:4px 0 0;line-height:1.5}.iw-card-body{flex-direction:column;flex:auto;gap:16px;min-width:0;display:flex}.iw-card-foot{border-top:1px solid var(--iw-hairline);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:18px;padding-top:14px;display:flex}.iw-sticky-dock{z-index:var(--iw-z-shell-sticky);background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(20px)saturate(140%);border-top:1px solid var(--iw-hairline);flex-wrap:wrap;flex-shrink:0;justify-content:space-between;align-items:center;gap:10px;padding:12px 20px;display:flex;position:sticky;bottom:0}.iw-divider{background:var(--iw-hairline);border:0;height:1px;margin:6px 0}.iw-collapsible{background:var(--iw-surface);border:1px solid var(--iw-border-soft);border-radius:var(--iw-r-card);box-shadow:var(--iw-shadow-card);overflow:hidden}.iw-collapsible-trigger{width:100%;color:var(--iw-text);text-align:left;transition:background-color var(--iw-dur) var(--iw-ease);background:0 0;border:0;justify-content:space-between;align-items:center;gap:14px;padding:18px 22px;display:flex}.iw-collapsible-trigger:hover{background:var(--iw-hover)}.iw-collapsible-chevron{color:var(--iw-text-muted);transition:transform var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease);flex-shrink:0;display:inline-flex}.iw-collapsible[data-state=open] .iw-collapsible-chevron,.iw-collapsible-trigger[data-state=open] .iw-collapsible-chevron,.iw-collapsible-trigger[aria-expanded=true] .iw-collapsible-chevron{color:var(--iw-accent-text);transform:rotate(180deg)}.iw-collapsible-panel{transition:grid-template-rows var(--iw-dur-slow) var(--iw-ease);grid-template-rows:0fr;display:grid}.iw-collapsible-panel[data-state=open],.iw-collapsible[data-state=open] .iw-collapsible-panel{grid-template-rows:1fr}.iw-collapsible-inner{min-height:0;overflow:hidden}.iw-collapsible-content{flex-direction:column;gap:16px;padding:4px 22px 22px;display:flex}.iw-toolbar{flex-wrap:wrap;align-items:center;gap:10px;min-width:0;display:flex}.iw-toolbar--card{border-radius:var(--iw-r-card);background:var(--iw-surface);border:1px solid var(--iw-border-soft);box-shadow:var(--iw-shadow-card);padding:12px 16px}.iw-toolbar-spacer{flex:auto}.iw-btn{height:var(--iw-ctrl-h);border-radius:var(--iw-r-control);border:1px solid var(--iw-border-soft);background:var(--iw-raised);color:var(--iw-text);white-space:nowrap;box-shadow:var(--iw-shadow-control);transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease), transform var(--iw-dur-fast) var(--iw-ease);flex-shrink:0;justify-content:center;align-items:center;gap:7px;padding:0 15px;font-size:13.5px;font-weight:500;line-height:1;display:inline-flex;position:relative}.iw-btn:hover:not(:disabled){background:var(--iw-raised)}@supports (color:color-mix(in lab, red, red)){.iw-btn:hover:not(:disabled){background:color-mix(in srgb, var(--iw-raised) 80%, var(--iw-text) 6%)}}.iw-btn:hover:not(:disabled){border-color:var(--iw-border-hover)}.iw-btn:active:not(:disabled){transform:scale(.985)}.iw-btn:disabled{opacity:.45}.iw-btn--primary{background:var(--iw-accent);color:var(--iw-on-accent);box-shadow:var(--iw-shadow-accent), inset 0 1px 0 #ffffff38;border-color:#0000}.iw-btn--primary:hover:not(:disabled){background:var(--iw-accent-hover);border-color:#0000}.iw-btn--soft{background:var(--iw-accent-soft);color:var(--iw-accent-text);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-btn--soft{border-color:color-mix(in srgb, var(--iw-accent) 18%, transparent)}}.iw-btn--soft{box-shadow:none}.iw-btn--soft:hover:not(:disabled){background:var(--iw-accent-soft-hover);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-btn--soft:hover:not(:disabled){border-color:color-mix(in srgb, var(--iw-accent) 28%, transparent)}}.iw-btn--ghost{color:var(--iw-text-secondary);box-shadow:none;background:0 0;border-color:#0000}.iw-btn--ghost:hover:not(:disabled){background:var(--iw-hover);color:var(--iw-text);border-color:#0000}.iw-btn--danger{background:var(--iw-error-soft);color:var(--iw-error);border-color:var(--iw-error)}@supports (color:color-mix(in lab, red, red)){.iw-btn--danger{border-color:color-mix(in srgb, var(--iw-error) 22%, transparent)}}.iw-btn--danger{box-shadow:none}.iw-btn--danger:hover:not(:disabled){background:var(--iw-error)}@supports (color:color-mix(in lab, red, red)){.iw-btn--danger:hover:not(:disabled){background:color-mix(in srgb, var(--iw-error) 22%, transparent)}}.iw-btn--sm{height:var(--iw-ctrl-h-sm);border-radius:calc(var(--iw-r-control) - 1px);padding:0 11px;font-size:12.5px}.iw-btn--xs{height:var(--iw-ctrl-h-xs);border-radius:calc(var(--iw-r-control) - 2px);padding:0 9px;font-size:12px}.iw-btn--icon{width:var(--iw-ctrl-h);padding:0}.iw-btn--icon.iw-btn--sm{width:var(--iw-ctrl-h-sm)}.iw-btn--icon.iw-btn--xs{width:var(--iw-ctrl-h-xs)}.iw-btn-content{align-items:center;gap:7px;min-width:0;display:inline-flex}.iw-btn-content--pending{visibility:hidden}.iw-btn-label{text-overflow:ellipsis;overflow:hidden}.iw-btn-spinner{place-items:center;animation:.9s linear infinite iw-spin;display:grid;position:absolute;inset:0}@keyframes iw-spin{0%{transform:rotate(0)}to{transform:rotate(360deg)}}.iw-field{flex-direction:column;gap:7px;min-width:0;display:flex}.iw-field-row{justify-content:space-between;align-items:center;gap:16px;min-width:0;padding:6px 0;display:flex}.iw-field-meta{flex-direction:column;gap:2px;min-width:0;display:flex}.iw-label{color:var(--iw-text);font-size:13.5px;font-weight:500;line-height:1.4}.iw-required{color:var(--iw-error);margin-left:3px}.iw-hint{color:var(--iw-text-muted);font-size:12.5px;line-height:1.5}.iw-field-error{color:var(--iw-error);font-size:12.5px;line-height:1.45}.iw-input,.iw-select-trigger,.iw-textarea{width:100%;min-width:0;max-width:100%;height:var(--iw-ctrl-h);border-radius:var(--iw-r-control);border:1px solid var(--iw-border-soft);background:var(--iw-sunken);color:var(--iw-text);transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease);padding:0 13px;font-size:13.5px}.iw-input--sm,.iw-select-trigger--sm{height:var(--iw-ctrl-h-sm);padding:0 11px;font-size:12.5px}.iw-input::placeholder,.iw-textarea::placeholder{color:var(--iw-text-muted);opacity:.78}.iw-input:hover:not(:disabled),.iw-select-trigger:hover:not(:disabled),.iw-textarea:hover:not(:disabled){border-color:var(--iw-border-hover)}.iw-input:focus,.iw-select-trigger:focus-visible,.iw-select-trigger[data-state=open],.iw-textarea:focus{background:var(--iw-surface);border-color:var(--iw-accent);box-shadow:0 0 0 3px var(--iw-accent-ring);outline:none}.iw-input[aria-invalid=true],.iw-textarea[aria-invalid=true]{border-color:var(--iw-error)}.iw-input:disabled,.iw-select-trigger:disabled,.iw-textarea:disabled{opacity:.45;cursor:not-allowed}.iw-textarea{resize:vertical;height:auto;min-height:92px;padding:11px 13px;line-height:1.55}.iw-input-group{align-items:center;width:100%;min-width:0;display:flex;position:relative}.iw-input-lead{color:var(--iw-text-muted);pointer-events:none;display:inline-flex;position:absolute;left:12px}.iw-input-group--lead .iw-input{padding-left:36px}.iw-input-group--tail .iw-input{padding-right:40px}.iw-input-tail{align-items:center;display:inline-flex;position:absolute;right:6px}.iw-select-trigger{text-align:left;justify-content:space-between;align-items:center;gap:8px;display:inline-flex}.iw-select-value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.iw-select-value[data-placeholder-shown]{color:var(--iw-text-muted)}.iw-select-indicator{color:var(--iw-text-muted);transition:transform var(--iw-dur-fast) var(--iw-ease);flex-shrink:0;display:inline-flex}.iw-select-trigger[data-state=open] .iw-select-indicator{transform:rotate(180deg)}.iw-select-positioner{z-index:var(--iw-z-popover)}.iw-select-content{min-width:var(--reference-width,180px);background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(22px)saturate(150%);border:1px solid var(--iw-border-hover);max-width:min(420px,100vw - 24px);max-height:280px;box-shadow:var(--iw-shadow-float);border-radius:14px;outline:none;flex-direction:column;gap:2px;padding:6px;display:flex;overflow-y:auto}.iw-select-content[data-state=closed]{display:none}.iw-select-item{color:var(--iw-text-secondary);cursor:pointer;-webkit-user-select:none;user-select:none;transition:background-color var(--iw-dur-fast) var(--iw-ease), color var(--iw-dur-fast) var(--iw-ease);border-radius:9px;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;font-size:13.5px;display:flex}.iw-select-item[data-highlighted],.iw-select-item:hover{background:var(--iw-hover);color:var(--iw-text)}.iw-select-item[data-state=checked]{background:var(--iw-accent-soft);color:var(--iw-accent-text);font-weight:500}.iw-select-item[data-disabled]{opacity:.45;cursor:not-allowed}.iw-select-item-text{overflow-wrap:anywhere;flex:1;min-width:0}.iw-select-item-indicator{color:var(--iw-accent);flex-shrink:0;display:inline-flex}.iw-stepper{height:var(--iw-ctrl-h);border-radius:var(--iw-r-control);background:var(--iw-sunken);border:1px solid var(--iw-border-soft);flex-shrink:0;align-items:center;gap:2px;padding:3px;display:inline-flex}.iw-stepper:focus-within{border-color:var(--iw-accent);box-shadow:0 0 0 3px var(--iw-accent-ring)}.iw-stepper-btn{border-radius:calc(var(--iw-r-control) - 3px);width:30px;height:100%;color:var(--iw-text-secondary);transition:background-color var(--iw-dur-fast) var(--iw-ease), color var(--iw-dur-fast) var(--iw-ease);background:0 0;border:0;flex-shrink:0;place-items:center;display:inline-grid}.iw-stepper-btn:hover:not(:disabled){background:var(--iw-raised);color:var(--iw-text)}.iw-stepper-btn:disabled{opacity:.35}.iw-stepper-input{text-align:center;font-variant-numeric:tabular-nums;width:56px;min-width:44px;height:100%;color:var(--iw-text);background:0 0;border:0;outline:none;padding:0 4px;font-size:13.5px;font-weight:600}.iw-switch-row{cursor:pointer;justify-content:space-between;align-items:center;gap:14px;min-width:0;display:flex}.iw-switch-row[data-disabled]{opacity:.5;cursor:not-allowed}.iw-switch-track{border:1px solid var(--iw-border-soft);background:var(--iw-sunken);width:44px;height:24px;transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease);border-radius:999px;flex-shrink:0;align-items:center;padding:2px;display:inline-flex;position:relative}.iw-switch-track[data-state=checked]{background:var(--iw-accent);border-color:#0000}.iw-switch-track[data-focus-visible]{outline:2px solid var(--iw-accent);outline-offset:2px}.iw-switch-thumb{background:var(--iw-text-muted);width:18px;height:18px;transition:transform var(--iw-dur) var(--iw-ease), background-color var(--iw-dur) var(--iw-ease);border-radius:999px;box-shadow:0 1px 3px #00000047}.iw-switch-thumb[data-state=checked]{background:var(--iw-on-accent);transform:translate(20px)}.iw-check-row{cursor:pointer;align-items:center;gap:9px;min-width:0;display:inline-flex}.iw-check-row[data-disabled]{opacity:.5;cursor:not-allowed}.iw-check-box{border:1.5px solid var(--iw-border-hover);background:var(--iw-sunken);width:18px;height:18px;color:var(--iw-on-accent);transition:background-color var(--iw-dur-fast) var(--iw-ease), border-color var(--iw-dur-fast) var(--iw-ease);border-radius:6px;flex-shrink:0;place-items:center;display:inline-grid}.iw-check-box[data-state=checked],.iw-check-box[data-state=indeterminate]{background:var(--iw-accent);border-color:var(--iw-accent)}.iw-check-box[data-focus-visible]{outline:2px solid var(--iw-accent);outline-offset:2px}.iw-check-indicator{justify-content:center;align-items:center;display:inline-flex}.iw-check-label{color:var(--iw-text);overflow-wrap:anywhere;font-size:13.5px;line-height:1.4}.iw-slider-wrap{flex-direction:column;gap:8px;min-width:0;display:flex}.iw-slider-head{justify-content:space-between;align-items:center;gap:10px;display:flex}.iw-slider-val{font-family:var(--iw-font-mono);font-variant-numeric:tabular-nums;color:var(--iw-accent-text);background:var(--iw-accent-soft);border-radius:7px;flex-shrink:0;padding:2px 8px;font-size:12.5px;font-weight:600}.iw-slider-control{touch-action:none;-webkit-user-select:none;user-select:none;align-items:center;width:100%;height:22px;display:flex;position:relative}.iw-slider-track{background:var(--iw-raised);border-radius:999px;flex:1;height:6px;position:relative;overflow:hidden}.iw-slider-range{background:var(--iw-accent);border-radius:999px;height:100%;position:absolute}.iw-slider-thumb{background:var(--iw-surface);border:2.5px solid var(--iw-accent);cursor:pointer;width:18px;height:18px;transition:transform var(--iw-dur-fast) var(--iw-ease), box-shadow var(--iw-dur-fast) var(--iw-ease);border-radius:999px;box-shadow:0 2px 8px #00000040}.iw-slider-thumb:hover,.iw-slider-thumb[data-dragging]{box-shadow:0 0 0 5px var(--iw-accent-ring);transform:scale(1.12)}.iw-badge{border-radius:var(--iw-r-badge);white-space:nowrap;background:var(--iw-raised);color:var(--iw-text-secondary);align-items:center;gap:5px;padding:3px 9px;font-size:11.5px;font-weight:500;line-height:1.35;display:inline-flex}.iw-badge--pill{border-radius:999px}.iw-badge--accent{background:var(--iw-accent-soft);color:var(--iw-accent-text)}.iw-badge--success{background:var(--iw-success-soft);color:var(--iw-success)}.iw-badge--warning{background:var(--iw-warning-soft);color:var(--iw-warning)}.iw-badge--error{background:var(--iw-error-soft);color:var(--iw-error)}.iw-dot{background:currentColor;border-radius:999px;flex-shrink:0;width:7px;height:7px}.iw-dot--pulse{animation:1.6s ease-in-out infinite iw-pulse}@keyframes iw-pulse{0%,to{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(.84)}}.iw-chip{border:1px solid var(--iw-border-soft);background:var(--iw-surface);height:31px;color:var(--iw-text-secondary);white-space:nowrap;transition:background-color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease);border-radius:999px;align-items:center;gap:6px;padding:0 12px;font-size:12.5px;font-weight:500;display:inline-flex}.iw-chip:hover{background:var(--iw-raised);color:var(--iw-text)}.iw-chip.is-active,.iw-chip[aria-pressed=true],.iw-chip[data-enabled]{background:var(--iw-accent-soft);color:var(--iw-accent-text);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-chip.is-active,.iw-chip[aria-pressed=true],.iw-chip[data-enabled]{border-color:color-mix(in srgb, var(--iw-accent) 28%, transparent)}}.iw-chip--tag{border-radius:8px;height:28px;padding:0 9px}.iw-prompt-tag-chip{border-radius:var(--iw-r-control);border:1px solid var(--iw-border-soft);background:var(--iw-sunken);align-items:stretch;font-size:12.5px;display:inline-flex;overflow:hidden}.iw-prompt-tag-chip[data-enabled]{border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-prompt-tag-chip[data-enabled]{border-color:color-mix(in srgb, var(--iw-accent) 28%, transparent)}}.iw-prompt-tag-chip[data-enabled]{background:var(--iw-accent-soft);color:var(--iw-accent-text)}.iw-prompt-tag-trigger{color:inherit;align-items:center;gap:5px;padding:5px 10px;font-size:12.5px;font-weight:500;display:inline-flex}.iw-prompt-tag-trigger:hover{background:var(--iw-hover)}.iw-prompt-tag-toggle{border-left:1px solid var(--iw-hairline);color:var(--iw-text-muted);place-items:center;padding:0 8px;display:inline-grid}.iw-prompt-tag-toggle[aria-pressed=true]{color:var(--iw-accent-text)}.iw-seg{border-radius:calc(var(--iw-r-control) + 2px);background:var(--iw-sunken);border:1px solid var(--iw-hairline);flex-wrap:wrap;align-items:center;gap:2px;max-width:100%;padding:3px;display:inline-flex;position:relative}.iw-seg[data-disabled]{opacity:.5}.iw-seg-btn{min-height:calc(var(--iw-ctrl-h-sm) - 2px);border-radius:calc(var(--iw-r-control) - 1px);color:var(--iw-text-muted);cursor:pointer;-webkit-user-select:none;user-select:none;max-width:100%;transition:background-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease);background:0 0;border:0;justify-content:center;align-items:center;gap:6px;padding:4px 12px;font-size:12.5px;font-weight:500;display:inline-flex;position:relative}.iw-seg-btn:hover{color:var(--iw-text)}.iw-seg-btn[data-state=checked],.iw-seg-btn.is-active,.iw-seg-btn[aria-pressed=true],.iw-seg-btn[aria-selected=true]{background:var(--iw-surface);color:var(--iw-text);box-shadow:var(--iw-shadow-control)}.iw-seg-btn-label{overflow-wrap:anywhere}.iw-subtabs-wrap{--iw-fade-bg:var(--iw-canvas);align-items:center;width:100%;min-width:0;display:flex;position:relative}.iw-subtabs-wrap--bar{background:var(--iw-canvas);flex-shrink:0;padding:10px 18px 2px}.iw-subtabs-wrap:after{content:\"\";pointer-events:none;background:linear-gradient(to right, transparent, var(--iw-fade-bg) 88%);width:38px;transition:opacity var(--iw-dur) var(--iw-ease);position:absolute;top:0;bottom:0;right:0}.iw-subtabs-wrap.is-end:after{opacity:0}.iw-subtabs{scrollbar-width:none;-webkit-overflow-scrolling:touch;align-items:center;gap:6px;width:100%;padding-right:28px;display:flex;overflow-x:auto}.iw-subtabs::-webkit-scrollbar{display:none}.iw-tab{border-radius:var(--iw-r-control);height:36px;color:var(--iw-text-muted);white-space:nowrap;transition:background-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease), border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease);background:0 0;border:1px solid #0000;flex-shrink:0;align-items:center;gap:7px;padding:0 13px;font-size:13.5px;font-weight:500;display:inline-flex}.iw-tab:hover{background:var(--iw-hover);color:var(--iw-text)}.iw-tab.is-active,.iw-tab[data-selected],.iw-tab[aria-selected=true]{background:var(--iw-surface);color:var(--iw-accent-text);border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.iw-tab.is-active,.iw-tab[data-selected],.iw-tab[aria-selected=true]{border-color:color-mix(in srgb, var(--iw-accent) 22%, transparent)}}.iw-tab.is-active,.iw-tab[data-selected],.iw-tab[aria-selected=true]{box-shadow:var(--iw-shadow-control)}.iw-tab-count{font-variant-numeric:tabular-nums;background:var(--iw-hover);color:var(--iw-text-muted);border-radius:999px;padding:1px 6px;font-size:11px}.iw-tab.is-active .iw-tab-count,.iw-tab[data-selected] .iw-tab-count,.iw-tab[aria-selected=true] .iw-tab-count{background:var(--iw-accent-soft);color:var(--iw-accent-text)}.iw-table-wrap{-webkit-overflow-scrolling:touch;border-radius:var(--iw-r-card);width:100%;overflow-x:auto}.iw-table{border-collapse:collapse;text-align:left;width:100%;font-size:13.5px}.iw-table th{color:var(--iw-text-muted);border-bottom:1px solid var(--iw-hairline);white-space:nowrap;padding:11px 14px;font-size:12px;font-weight:600}.iw-table td{color:var(--iw-text-secondary);vertical-align:middle;border-bottom:1px solid var(--iw-hairline);padding:12px 14px}.iw-table tbody tr:last-child td{border-bottom:0}.iw-table tbody tr:hover td{background:var(--iw-hover)}.iw-cm{border-radius:calc(var(--iw-r-control) + 2px);background:var(--iw-sunken);border:1px solid var(--iw-border-soft);min-width:0;transition:border-color var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease), background-color var(--iw-dur) var(--iw-ease);flex-direction:column;display:flex;position:relative}.iw-cm:focus-within{border-color:var(--iw-accent);box-shadow:0 0 0 3px var(--iw-accent-ring)}.iw-cm-bar{border-bottom:1px solid var(--iw-hairline);background:var(--iw-surface);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px 8px 12px;display:flex}@supports (color:color-mix(in lab, red, red)){.iw-cm-bar{background:color-mix(in srgb, var(--iw-surface) 45%, transparent)}}.iw-cm-bar{border-radius:calc(var(--iw-r-control) + 1px) calc(var(--iw-r-control) + 1px) 0 0}.iw-cm-bar-left,.iw-cm-bar-right{flex-wrap:wrap;align-items:center;gap:6px;display:flex}.iw-cm-title{color:var(--iw-text-secondary);font-size:12px;font-weight:600}.iw-cm-host{width:100%;min-width:0;min-height:92px}.iw-cm--compact .iw-cm-host{min-height:44px}.iw-cm--tall .iw-cm-host{min-height:220px}.iw-cm .cm-editor{color:var(--iw-text);font-family:var(--iw-font-mono);min-height:inherit;background:0 0;max-height:360px;font-size:13px;line-height:1.65}.iw-cm .cm-editor.cm-focused{outline:none}.iw-cm .cm-scroller{font-family:inherit;overflow:auto}.iw-cm .cm-content{caret-color:var(--iw-accent);padding:10px 12px}.iw-cm .cm-gutters{background:var(--iw-surface)}@supports (color:color-mix(in lab, red, red)){.iw-cm .cm-gutters{background:color-mix(in srgb, var(--iw-surface) 40%, transparent)}}.iw-cm .cm-gutters{color:var(--iw-text-muted);border-right:1px solid var(--iw-hairline);padding-right:4px}.iw-cm .cm-activeLine,.iw-cm .cm-activeLineGutter{background:var(--iw-hover)}.iw-cm .cm-selectionBackground{background:var(--iw-accent-ring)}.iw-cm .cm-content ::selection{background:var(--iw-accent-ring)}.iw-cm .cm-cursor{border-left-color:var(--iw-accent)}.iw-cm .cm-placeholder{color:var(--iw-text-muted);opacity:.72}.iw-cm .cm-tooltip{background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(22px)saturate(150%);border:1px solid var(--iw-border-hover);box-shadow:var(--iw-shadow-float);color:var(--iw-text);z-index:var(--iw-z-popover);border-radius:12px;overflow:hidden}.iw-cm .cm-tooltip-autocomplete>ul{font-family:var(--iw-font-sans);max-height:240px;padding:5px}.iw-cm .cm-tooltip-autocomplete>ul>li{color:var(--iw-text);border-radius:8px;justify-content:space-between;align-items:center;gap:10px;padding:7px 10px;font-size:12.5px;display:flex}.iw-cm .cm-tooltip-autocomplete>ul>li[aria-selected]{background:var(--iw-accent-soft);color:var(--iw-accent-text)}.iw-syn-weight-hi{color:var(--iw-syn-weight-hi);background:var(--iw-syn-weight-hi-bg);border-radius:4px}.iw-syn-weight-lo{color:var(--iw-syn-weight-lo);background:var(--iw-syn-weight-lo-bg);border-radius:4px}.iw-syn-lora{color:var(--iw-syn-lora);background:var(--iw-syn-lora-bg);border-radius:4px}.iw-syn-var{color:var(--iw-syn-var);background:var(--iw-syn-var-bg);border-radius:4px}.iw-syn-zh{color:var(--iw-syn-zh);-webkit-text-decoration:underline wavy var(--iw-syn-zh);-webkit-text-decoration:underline wavy var(--iw-syn-zh);-webkit-text-decoration:underline wavy var(--iw-syn-zh);text-decoration:underline wavy var(--iw-syn-zh);text-underline-offset:3px}.iw-syn-punct{color:var(--iw-syn-punct);opacity:.72}.iw-syn-rx-group{color:var(--iw-syn-rx-group)}.iw-syn-rx-class{color:var(--iw-syn-rx-class)}.iw-syn-rx-quant{color:var(--iw-syn-rx-quant)}.iw-syn-rx-escape{color:var(--iw-syn-rx-escape)}.iw-cm-chips-shell{flex-wrap:wrap;align-items:center;gap:7px;min-height:76px;padding:10px 12px;display:flex}.iw-cm--compact .iw-cm-chips-shell{min-height:44px}.iw-cm-tag-chip{background:var(--iw-surface);border:1px solid var(--iw-border-soft);box-shadow:var(--iw-shadow-control);color:var(--iw-text);border-radius:8px;align-items:center;gap:5px;max-width:100%;padding:3px 6px 3px 9px;font-size:12.5px;display:inline-flex}.iw-cm-tag-chip--hi{border-color:var(--iw-syn-weight-hi)}@supports (color:color-mix(in lab, red, red)){.iw-cm-tag-chip--hi{border-color:color-mix(in srgb, var(--iw-syn-weight-hi) 38%, transparent)}}.iw-cm-tag-chip--hi{background:var(--iw-syn-weight-hi)}@supports (color:color-mix(in lab, red, red)){.iw-cm-tag-chip--hi{background:color-mix(in srgb, var(--iw-syn-weight-hi) 9%, var(--iw-surface))}}.iw-cm-tag-chip--lo{border-color:var(--iw-syn-weight-lo)}@supports (color:color-mix(in lab, red, red)){.iw-cm-tag-chip--lo{border-color:color-mix(in srgb, var(--iw-syn-weight-lo) 36%, transparent)}}.iw-cm-tag-chip--lo{background:var(--iw-syn-weight-lo)}@supports (color:color-mix(in lab, red, red)){.iw-cm-tag-chip--lo{background:color-mix(in srgb, var(--iw-syn-weight-lo) 8%, var(--iw-surface))}}.iw-cm-tag-chip--lora{border-color:var(--iw-syn-lora)}@supports (color:color-mix(in lab, red, red)){.iw-cm-tag-chip--lora{border-color:color-mix(in srgb, var(--iw-syn-lora) 38%, transparent)}}.iw-cm-tag-chip--lora{background:var(--iw-syn-lora)}@supports (color:color-mix(in lab, red, red)){.iw-cm-tag-chip--lora{background:color-mix(in srgb, var(--iw-syn-lora) 9%, var(--iw-surface))}}.iw-cm-tag-act{width:18px;height:18px;color:var(--iw-text-muted);border-radius:5px;place-items:center;display:inline-grid}.iw-cm-tag-act:hover{background:var(--iw-hover);color:var(--iw-text)}.iw-cm-chip-input{min-width:100px;height:28px;color:var(--iw-text);background:0 0;border:0;outline:none;flex:120px;padding:0 4px;font-size:13px}.iw-cm-chip-input::placeholder{color:var(--iw-text-muted)}.iw-cm-ac-list{flex-direction:column;gap:2px;max-height:240px;margin:0;padding:0;list-style:none;display:flex;overflow-y:auto}.iw-cm-ac-item{color:var(--iw-text);cursor:pointer;border-radius:8px;justify-content:space-between;align-items:center;gap:10px;padding:7px 10px;font-size:12.5px;display:flex}.iw-cm-ac-item[aria-selected=true],.iw-cm-ac-item:hover{background:var(--iw-accent-soft);color:var(--iw-accent-text)}.iw-cm-check-drawer{border-top:1px solid var(--iw-hairline);background:var(--iw-surface);padding:10px 12px}@supports (color:color-mix(in lab, red, red)){.iw-cm-check-drawer{background:color-mix(in srgb, var(--iw-surface) 55%, transparent)}}.iw-cm-check-drawer{color:var(--iw-text-secondary);font-size:12.5px;line-height:1.55}.iw-cm-foot{color:var(--iw-text-muted);border-top:1px solid var(--iw-hairline);justify-content:space-between;align-items:center;gap:8px;padding:6px 12px;font-size:11.5px;display:flex}.iw-art-plate{border-radius:var(--iw-r-art);background:var(--iw-sunken);width:100%;display:block;position:relative;overflow:hidden}.iw-art-tile{border-radius:var(--iw-r-art);background:var(--iw-sunken);cursor:pointer;box-shadow:var(--iw-shadow-card);transition:transform var(--iw-dur) var(--iw-ease), box-shadow var(--iw-dur) var(--iw-ease);position:relative;overflow:hidden}.iw-art-tile:hover{box-shadow:var(--iw-shadow-card-hover);transform:translateY(-2px)}.iw-art-tile.is-selected{box-shadow:0 0 0 2.5px var(--iw-accent), var(--iw-shadow-card-hover)}.iw-art-scrim{color:var(--iw-media-ink);opacity:0;transition:opacity var(--iw-dur) var(--iw-ease);background:linear-gradient(#0000,#0c0c103d 40%,#0c0c10c7);justify-content:space-between;align-items:flex-end;gap:8px;padding:28px 12px 11px;display:flex;position:absolute;inset:auto 0 0}.iw-art-tile:hover .iw-art-scrim,.iw-art-tile.is-selected .iw-art-scrim,.iw-art-scrim--always{opacity:1}.iw-art-overlay-top{z-index:2;justify-content:space-between;align-items:center;gap:6px;display:flex;position:absolute;top:10px;left:10px;right:10px}.iw-art-pill{background:var(--iw-media-scrim);-webkit-backdrop-filter:blur(12px);color:var(--iw-media-ink);border:1px solid #ffffff1f;border-radius:999px;align-items:center;gap:5px;padding:4px 9px;font-size:11.5px;font-weight:500;display:inline-flex}.iw-gallery-shell{flex:1;min-height:0;display:flex;position:relative;overflow:hidden}.iw-gallery-canvas{flex-direction:column;flex:1;gap:18px;min-width:0;min-height:0;padding:22px 26px 88px;display:flex;overflow-y:auto}.iw-masonry{columns:4 220px;column-gap:16px}.iw-masonry>*{break-inside:avoid;margin-bottom:16px}.iw-inspector{opacity:0;pointer-events:none;border-radius:var(--iw-r-panel);background:var(--iw-glass-bg);-webkit-backdrop-filter:blur(24px)saturate(140%);width:0;box-shadow:var(--iw-shadow-float);transition:width var(--iw-dur-slow) var(--iw-ease), margin var(--iw-dur-slow) var(--iw-ease), opacity var(--iw-dur) var(--iw-ease);border:1px solid #0000;flex-direction:column;flex-shrink:0;margin:0;display:flex;overflow:hidden}.iw-inspector.is-open{width:var(--iw-inspector-w,364px);opacity:1;pointer-events:auto;border-color:var(--iw-border-soft);margin:12px 12px 12px 0}.iw-inspector-head{flex-shrink:0;justify-content:space-between;align-items:center;gap:10px;padding:16px 18px 12px;display:flex}.iw-inspector-body{flex-direction:column;flex:1;gap:16px;min-height:0;padding:0 18px 18px;display:flex;overflow-y:auto}.iw-inspector-foot{border-top:1px solid var(--iw-hairline);flex-wrap:wrap;flex-shrink:0;gap:8px;padding:12px 18px;display:flex}.iw-sheet-handle{background:var(--iw-border-hover);border-radius:999px;flex-shrink:0;width:38px;height:4px;margin:10px auto 4px;display:none}.iw-sheet-backdrop{z-index:calc(var(--iw-z-inspector-sheet) - 1);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);background:#08090d7a;display:none;position:fixed;inset:0}.iw-sheet-backdrop.is-open{display:block}.iw-bulk-bar{opacity:0;pointer-events:none;z-index:var(--iw-z-bulk-bar);background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(24px)saturate(150%);border:1px solid var(--iw-border-hover);box-shadow:var(--iw-shadow-float);max-width:calc(100vw - 24px);transition:transform var(--iw-dur) var(--iw-ease), opacity var(--iw-dur) var(--iw-ease);border-radius:16px;flex-wrap:wrap;align-items:center;gap:10px;padding:9px 14px;display:flex;position:fixed;bottom:24px;left:50%;transform:translate(-50%,24px)}.iw-bulk-bar.is-visible{opacity:1;pointer-events:auto;transform:translate(-50%)}.iw-dialog-backdrop{z-index:var(--iw-z-overlay);-webkit-backdrop-filter:blur(10px);background:#08090d8f;position:fixed;inset:0}.iw-dialog-backdrop[data-state=closed]{display:none}.iw-dialog-positioner{z-index:var(--iw-z-overlay);pointer-events:none;justify-content:center;align-items:center;padding:20px;display:flex;position:fixed;inset:0}.iw-dialog-positioner[data-state=closed]{display:none}.iw-dialog{pointer-events:auto;border-radius:var(--iw-r-dialog);background:var(--iw-surface);border:1px solid var(--iw-border-soft);width:min(680px,100%);max-height:min(88dvh,840px);box-shadow:var(--iw-shadow-float);color:var(--iw-text);outline:none;flex-direction:column;display:flex;overflow:hidden}.iw-dialog--lg{width:min(940px,100%)}.iw-dialog--sm{width:min(460px,100%)}.iw-dialog-head{flex-shrink:0;justify-content:space-between;align-items:flex-start;gap:12px;padding:20px 24px 12px;display:flex}.iw-dialog-title{font-size:var(--iw-fs-lg);color:var(--iw-text);overflow-wrap:anywhere;margin:0;font-weight:600;line-height:1.3}.iw-dialog-desc{color:var(--iw-text-muted);overflow-wrap:anywhere;margin:0;padding:0 24px 12px;font-size:13.5px;line-height:1.5}.iw-dialog-body{flex-direction:column;flex:1;gap:18px;min-height:0;padding:4px 24px 20px;display:flex;overflow-y:auto}.iw-dialog-foot{border-top:1px solid var(--iw-hairline);background:var(--iw-glass-bg);flex-wrap:wrap;flex-shrink:0;justify-content:flex-end;align-items:center;gap:10px;padding:14px 24px 18px;display:flex}.iw-popover-positioner,.iw-tooltip-positioner{z-index:var(--iw-z-popover)}.iw-popover-content{background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(22px)saturate(150%);border:1px solid var(--iw-border-hover);min-width:200px;max-width:min(400px,100vw - 24px);max-height:60dvh;box-shadow:var(--iw-shadow-float);color:var(--iw-text);border-radius:14px;outline:none;padding:12px;overflow-y:auto}.iw-popover-content[data-state=closed],.iw-tooltip-content[data-state=closed]{display:none}.iw-tooltip-content{background:var(--iw-glass-strong);border:1px solid var(--iw-border-hover);max-width:min(320px,100vw - 24px);box-shadow:var(--iw-shadow-card);color:var(--iw-text);overflow-wrap:anywhere;border-radius:9px;padding:6px 10px;font-size:12px;line-height:1.4}.iw-zoom-trigger{border-radius:var(--iw-r-art);cursor:zoom-in;background:0 0;border:0;padding:0;display:block;overflow:hidden}.iw-zoom-content{pointer-events:auto;outline:none;place-items:center;max-width:min(94vw,1280px);max-height:92dvh;display:grid;position:relative}.iw-zoom-image{border-radius:var(--iw-r-art);max-width:100%;max-height:90dvh;box-shadow:var(--iw-shadow-window);object-fit:contain}.iw-zoom-close{background:var(--iw-media-scrim);width:40px;height:40px;color:var(--iw-media-ink);border-radius:999px;place-items:center;display:inline-grid;position:fixed;top:18px;right:18px}.iw-toast-stack{z-index:var(--iw-z-toast);pointer-events:none;flex-direction:column;gap:10px;width:min(390px,100vw - 24px);display:flex;position:fixed;bottom:22px;right:22px}.iw-toast{pointer-events:auto;background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(24px)saturate(150%);border:1px solid var(--iw-border-hover);box-shadow:var(--iw-shadow-float);color:var(--iw-text);border-radius:14px;align-items:center;gap:11px;padding:12px 14px;font-size:13.5px;display:flex}.iw-toast-dot{background:var(--iw-accent);border-radius:999px;flex-shrink:0;width:8px;height:8px}.iw-toast--success .iw-toast-dot{background:var(--iw-success)}.iw-toast--warning .iw-toast-dot{background:var(--iw-warning)}.iw-toast--error .iw-toast-dot{background:var(--iw-error)}.iw-toast-body{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.iw-toast-title{overflow-wrap:anywhere;font-weight:500;line-height:1.4}.iw-toast-desc{color:var(--iw-text-muted);overflow-wrap:anywhere;font-size:12px;line-height:1.4}.iw-meter{flex-direction:column;gap:6px;min-width:140px;display:flex}.iw-meter-track{background:var(--iw-raised);border-radius:999px;height:6px;overflow:hidden}.iw-meter-fill{background:var(--iw-accent);height:100%;transition:width var(--iw-dur-slow) var(--iw-ease);border-radius:999px}.iw-meter-fill--success{background:var(--iw-success)}.iw-meter-fill--warning{background:var(--iw-warning)}.iw-meter-fill--error{background:var(--iw-error)}.iw-empty,.iw-state-surface{border-radius:var(--iw-r-card);background:var(--iw-sunken);border:1px solid var(--iw-hairline);text-align:center;color:var(--iw-text-muted);flex-direction:column;justify-content:center;align-items:center;gap:10px;padding:32px 24px;display:flex}.iw-skeleton-block{background:var(--iw-raised);border-radius:8px;height:14px}.iw-virtual-list{width:100%;position:relative;overflow-y:auto}.iw-virtual-sizer{width:100%;position:relative}.iw-virtual-item{width:100%;position:absolute;top:0;left:0}.iw-mobile-nav{height:calc(var(--iw-mobile-nav-h) + env(safe-area-inset-bottom,0px));padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:var(--iw-glass-strong);-webkit-backdrop-filter:blur(24px)saturate(150%);border-top:1px solid var(--iw-hairline);z-index:var(--iw-z-inspector-sheet);flex-shrink:0;justify-content:space-around;align-items:center;gap:4px;display:none}.iw-mobile-nav-item{min-width:0;min-height:44px;color:var(--iw-text-muted);transition:color var(--iw-dur) var(--iw-ease);background:0 0;border:0;border-radius:10px;flex-direction:column;flex:1;justify-content:center;align-items:center;gap:3px;padding:2px 4px;font-size:10.5px;font-weight:500;display:flex}.iw-mobile-nav-pill{width:44px;height:26px;transition:background-color var(--iw-dur) var(--iw-ease), color var(--iw-dur) var(--iw-ease);border-radius:999px;place-items:center;display:grid}.iw-mobile-nav-item.is-active,.iw-mobile-nav-item[aria-current=page],.iw-mobile-nav-item[data-selected=true]{color:var(--iw-accent-text)}.iw-mobile-nav-item.is-active .iw-mobile-nav-pill,.iw-mobile-nav-item[aria-current=page] .iw-mobile-nav-pill,.iw-mobile-nav-item[data-selected=true] .iw-mobile-nav-pill{background:var(--iw-accent-soft);color:var(--iw-accent)}@media (width<=1080px){.iw-split--wide-rail{--iw-rail-w:244px}.iw-grid-4{grid-template-columns:repeat(2,minmax(0,1fr))}.iw-masonry{columns:3 190px}.iw-main{padding:22px 20px}}@media (width<=820px){:host{--iw-ctrl-h:44px;--iw-ctrl-h-sm:38px;--iw-ctrl-h-xs:36px;--iw-topbar-h:52px;--iw-pad-main-y:16px;--iw-pad-main-x:14px;--iw-pad-card-y:18px;--iw-pad-card-x:16px;--iw-gap-section:16px;--iw-gap-grid:14px}.iw-floating-window{width:100vw;min-width:0;height:100dvh;min-height:0;inset:0;transform:none}.iw-floating-window-resize{display:none}.iw-window{box-shadow:none;background:var(--iw-canvas);-webkit-backdrop-filter:none;border:0;border-radius:0}.iw-topbar{gap:8px;padding:0 10px 0 12px}.iw-brand{gap:8px}.iw-topbar-actions{gap:4px}.iw-nav{display:none}.iw-mobile-nav{display:flex}.iw-page-head{flex-direction:column;align-items:stretch}.iw-page-head-main{flex:none}.iw-page-actions{width:100%}.iw-split{flex-direction:column;display:flex}.iw-split--nav-tabs .iw-rail{display:none}.iw-split--drawer .iw-rail{flex:1;margin:12px}.iw-split--drawer:not(.is-detail-open) .iw-split-detail,.iw-split--drawer.is-detail-open .iw-rail{display:none}.iw-split--drawer.is-detail-open .iw-split-detail{flex:auto;min-height:0;display:flex}.iw-split--drawer.is-detail-open .iw-main{flex:1;padding-top:0;display:flex}.iw-split--drawer.is-detail-open .iw-drawer-bar{margin:0 calc(var(--iw-pad-main-x) * -1) 14px;display:flex}.iw-grid-2,.iw-grid-3,.iw-grid-4,.iw-grid-asymmetric,.iw-grid-auto{grid-template-columns:minmax(0,1fr)}.iw-masonry{columns:2 140px;column-gap:10px}.iw-masonry>*{margin-bottom:10px}.iw-inspector{width:100%;max-height:85dvh;z-index:var(--iw-z-inspector-sheet);opacity:1;pointer-events:none;transition:transform var(--iw-dur-slow) var(--iw-ease);border-radius:22px 22px 0 0;margin:0;position:fixed;bottom:0;left:0;right:0;transform:translateY(105%)}.iw-inspector.is-open{pointer-events:auto;border-color:var(--iw-border-hover);width:100%;margin:0;transform:translateY(0)}.iw-inspector .iw-sheet-handle,.iw-dialog .iw-sheet-handle{display:block}.iw-dialog-positioner{align-items:flex-end;padding:0}.iw-dialog,.iw-dialog--lg,.iw-dialog--sm{border-bottom:0;border-radius:22px 22px 0 0;width:100%;max-height:92dvh}.iw-dialog-head{padding:14px 16px 10px}.iw-dialog-desc{padding:0 16px 10px}.iw-dialog-body{padding:4px 16px 16px}.iw-dialog-foot{padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px))}.iw-bulk-bar{bottom:calc(var(--iw-mobile-nav-h) + 12px);padding:8px 10px}.iw-toast-stack{left:12px;right:12px;bottom:calc(var(--iw-mobile-nav-h) + 12px);width:auto}.iw-field-row{flex-wrap:wrap;gap:10px}.iw-art-scrim{opacity:1;padding:20px 10px 9px}}@media (width<=440px){.iw-topbar{gap:6px;padding:0 8px 0 10px}.iw-brand{gap:6px;font-size:13.5px}.iw-brand-mark{width:26px;height:26px}.iw-topbar .iw-icon-btn{width:32px;height:32px}.iw-topbar .iw-mood-btn{height:32px;padding:0 8px}.iw-topbar .iw-btn--sm{gap:4px;height:32px;padding:0 8px}}}@layer utilities{.pointer-events-auto{pointer-events:auto}.pointer-events-none{pointer-events:none}.collapse{visibility:collapse}.invisible{visibility:hidden}.visible{visibility:visible}.absolute{position:absolute}.fixed{position:fixed}.relative{position:relative}.static{position:static}.sticky{position:sticky}.inset-0{inset:0}.inset-x-0{inset-inline:0}.inset-y-0{inset-block:0}.top-1\\/2{top:50%}.top-2{top:calc(var(--spacing) * 2)}.top-50{top:calc(var(--spacing) * 50)}.right-2{right:calc(var(--spacing) * 2)}.right-2\\.5{right:calc(var(--spacing) * 2.5)}.right-3{right:calc(var(--spacing) * 3)}.bottom-2\\.5{bottom:calc(var(--spacing) * 2.5)}.left-0{left:0}.left-2{left:calc(var(--spacing) * 2)}.left-3{left:calc(var(--spacing) * 3)}.z-10{z-index:10}.z-20{z-index:20}.col-span-2{grid-column:span 2/span 2}.container{width:100%}@media (width>=40rem){.container{max-width:40rem}}@media (width>=48rem){.container{max-width:48rem}}@media (width>=64rem){.container{max-width:64rem}}@media (width>=80rem){.container{max-width:80rem}}@media (width>=96rem){.container{max-width:96rem}}.m-0{margin:0}.mx-4{margin-inline:calc(var(--spacing) * 4)}.-mt-1\\.5{margin-top:calc(var(--spacing) * -1.5)}.mt-0\\.5{margin-top:calc(var(--spacing) * .5)}.mt-1{margin-top:var(--spacing)}.mt-2{margin-top:calc(var(--spacing) * 2)}.mt-3{margin-top:calc(var(--spacing) * 3)}.mt-auto{margin-top:auto}.line-clamp-2{-webkit-line-clamp:2;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.line-clamp-3{-webkit-line-clamp:3;-webkit-box-orient:vertical;display:-webkit-box;overflow:hidden}.block{display:block}.flex{display:flex}.grid{display:grid}.hidden{display:none}.inline{display:inline}.inline-block{display:inline-block}.inline-flex{display:inline-flex}.inline-grid{display:inline-grid}.table{display:table}.aspect-\\[3\\/4\\]{aspect-ratio:3/4}.h-1{height:var(--spacing)}.h-2{height:calc(var(--spacing) * 2)}.h-4{height:calc(var(--spacing) * 4)}.h-5{height:calc(var(--spacing) * 5)}.h-6{height:calc(var(--spacing) * 6)}.h-7{height:calc(var(--spacing) * 7)}.h-8{height:calc(var(--spacing) * 8)}.h-9{height:calc(var(--spacing) * 9)}.h-10{height:calc(var(--spacing) * 10)}.h-11{height:calc(var(--spacing) * 11)}.h-36{height:calc(var(--spacing) * 36)}.h-40{height:calc(var(--spacing) * 40)}.h-64{height:calc(var(--spacing) * 64)}.h-\\[26px\\]{height:26px}.h-\\[100dvh\\]{height:100dvh}.h-full{height:100%}.max-h-\\[82dvh\\]{max-height:82dvh}.max-h-\\[180px\\]{max-height:180px}.max-h-\\[190px\\]{max-height:190px}.max-h-\\[240px\\]{max-height:240px}.max-h-\\[260px\\]{max-height:260px}.max-h-\\[290px\\]{max-height:290px}.max-h-\\[360px\\]{max-height:360px}.max-h-\\[380px\\]{max-height:380px}.max-h-full{max-height:100%}.\\!min-h-\\[62px\\]{min-height:62px!important}.\\!min-h-\\[68px\\]{min-height:68px!important}.\\!min-h-\\[120px\\]{min-height:120px!important}.\\!min-h-\\[140px\\]{min-height:140px!important}.\\!min-h-\\[190px\\]{min-height:190px!important}.min-h-0{min-height:0}.min-h-\\[32px\\]{min-height:32px}.min-h-\\[36px\\]{min-height:36px}.min-h-\\[48px\\]{min-height:48px}.min-h-\\[92px\\]{min-height:92px}.min-h-\\[200px\\]{min-height:200px}.min-h-\\[var\\(--iw-ctrl-h\\)\\]{min-height:var(--iw-ctrl-h)}.min-h-\\[var\\(--iw-ctrl-h-sm\\)\\]{min-height:var(--iw-ctrl-h-sm)}.w-1\\/3{width:33.3333%}.w-2{width:calc(var(--spacing) * 2)}.w-2\\.5{width:calc(var(--spacing) * 2.5)}.w-2\\/3{width:66.6667%}.w-3\\/5{width:60%}.w-4{width:calc(var(--spacing) * 4)}.w-4\\/5{width:80%}.w-5{width:calc(var(--spacing) * 5)}.w-6{width:calc(var(--spacing) * 6)}.w-7{width:calc(var(--spacing) * 7)}.w-8{width:calc(var(--spacing) * 8)}.w-9{width:calc(var(--spacing) * 9)}.w-10{width:calc(var(--spacing) * 10)}.w-11{width:calc(var(--spacing) * 11)}.w-24{width:calc(var(--spacing) * 24)}.w-64{width:calc(var(--spacing) * 64)}.w-\\[26px\\]{width:26px}.w-\\[30\\%\\]{width:30%}.w-\\[64px\\]{width:64px}.w-\\[68px\\]{width:68px}.w-\\[88px\\]{width:88px}.w-\\[144px\\]{width:144px}.w-\\[148px\\]{width:148px}.w-\\[152px\\]{width:152px}.w-\\[156px\\]{width:156px}.w-\\[164px\\]{width:164px}.w-\\[360px\\]{width:360px}.w-fit{width:fit-content}.w-full{width:100%}.max-w-\\[120px\\]{max-width:120px}.max-w-\\[220px\\]{max-width:220px}.max-w-\\[260px\\]{max-width:260px}.max-w-\\[340px\\]{max-width:340px}.max-w-\\[420px\\]{max-width:420px}.max-w-\\[min\\(86vw\\,1080px\\)\\]{max-width:min(86vw,1080px)}.max-w-full{max-width:100%}.min-w-0{min-width:0}.min-w-\\[24px\\]{min-width:24px}.min-w-\\[40px\\]{min-width:40px}.min-w-\\[110px\\]{min-width:110px}.min-w-\\[120px\\]{min-width:120px}.min-w-\\[124px\\]{min-width:124px}.min-w-\\[126px\\]{min-width:126px}.min-w-\\[130px\\]{min-width:130px}.min-w-\\[144px\\]{min-width:144px}.min-w-\\[150px\\]{min-width:150px}.min-w-\\[152px\\]{min-width:152px}.min-w-\\[160px\\]{min-width:160px}.min-w-\\[180px\\]{min-width:180px}.min-w-\\[200px\\]{min-width:200px}.min-w-\\[260px\\]{min-width:260px}.flex-1{flex:1}.shrink-0{flex-shrink:0}.grow{flex-grow:1}.basis-\\[200px\\]{flex-basis:200px}.basis-\\[220px\\]{flex-basis:220px}.origin-center{transform-origin:50%}.-translate-y-1\\/2{--tw-translate-y:calc(calc(1 / 2 * 100%) * -1);translate:var(--tw-translate-x) var(--tw-translate-y)}.transform{transform:var(--tw-rotate-x, ) var(--tw-rotate-y, ) var(--tw-rotate-z, ) var(--tw-skew-x, ) var(--tw-skew-y, )}.animate-pulse{animation:var(--animate-pulse)}.animate-spin{animation:var(--animate-spin)}.cursor-col-resize{cursor:col-resize}.cursor-crosshair{cursor:crosshair}.cursor-grab{cursor:grab}.cursor-grabbing{cursor:grabbing}.cursor-pointer{cursor:pointer}.cursor-zoom-in{cursor:zoom-in}.touch-none{touch-action:none}.resize{resize:both}.list-none{list-style-type:none}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.grid-cols-\\[minmax\\(68px\\,0\\.75fr\\)_minmax\\(140px\\,2fr\\)_minmax\\(90px\\,1fr\\)_minmax\\(110px\\,1\\.2fr\\)\\]{grid-template-columns:minmax(68px,.75fr) minmax(140px,2fr) minmax(90px,1fr) minmax(110px,1.2fr)}.grid-cols-\\[repeat\\(auto-fill\\,minmax\\(144px\\,1fr\\)\\)\\]{grid-template-columns:repeat(auto-fill,minmax(144px,1fr))}.grid-cols-\\[repeat\\(auto-fill\\,minmax\\(180px\\,1fr\\)\\)\\]{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}.\\!flex-row{flex-direction:row!important}.flex-col{flex-direction:column}.flex-row{flex-direction:row}.flex-wrap{flex-wrap:wrap}.place-items-center{place-items:center}.items-center{align-items:center}.items-end{align-items:flex-end}.items-start{align-items:flex-start}.items-stretch{align-items:stretch}.justify-between{justify-content:space-between}.justify-center{justify-content:center}.justify-end{justify-content:flex-end}.\\!gap-3{gap:calc(var(--spacing) * 3)!important}.gap-0\\.5{gap:calc(var(--spacing) * .5)}.gap-1{gap:var(--spacing)}.gap-1\\.5{gap:calc(var(--spacing) * 1.5)}.gap-2{gap:calc(var(--spacing) * 2)}.gap-2\\.5{gap:calc(var(--spacing) * 2.5)}.gap-3{gap:calc(var(--spacing) * 3)}.gap-3\\.5{gap:calc(var(--spacing) * 3.5)}.gap-4{gap:calc(var(--spacing) * 4)}.gap-5{gap:calc(var(--spacing) * 5)}:where(.divide-y>:not(:last-child)){--tw-divide-y-reverse:0;border-bottom-style:var(--tw-border-style);border-top-style:var(--tw-border-style);border-top-width:calc(1px * var(--tw-divide-y-reverse));border-bottom-width:calc(1px * calc(1 - var(--tw-divide-y-reverse)))}:where(.divide-\\[var\\(--iw-hairline\\)\\]>:not(:last-child)){border-color:var(--iw-hairline)}.self-start{align-self:flex-start}.truncate{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.overflow-auto{overflow:auto}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.rounded-\\[4px\\]{border-radius:4px}.rounded-\\[6px\\]{border-radius:6px}.rounded-\\[8px\\]{border-radius:8px}.rounded-\\[9px\\]{border-radius:9px}.rounded-\\[10px\\]{border-radius:10px}.rounded-\\[11px\\]{border-radius:11px}.rounded-\\[12px\\]{border-radius:12px}.rounded-\\[13px\\]{border-radius:13px}.rounded-\\[14px\\]{border-radius:14px}.rounded-\\[var\\(--iw-r-art\\)\\]{border-radius:var(--iw-r-art)}.rounded-\\[var\\(--iw-r-card\\)\\]{border-radius:var(--iw-r-card)}.rounded-\\[var\\(--iw-r-control\\)\\]{border-radius:var(--iw-r-control)}.rounded-full{border-radius:2147483647px}.rounded-lg{border-radius:var(--radius-lg)}.rounded-xl{border-radius:var(--radius-xl)}.rounded-r-\\[10px\\]{border-top-right-radius:10px;border-bottom-right-radius:10px}.border{border-style:var(--tw-border-style);border-width:1px}.border-0{border-style:var(--tw-border-style);border-width:0}.border-\\[1\\.5px\\]{border-style:var(--tw-border-style);border-width:1.5px}.border-t{border-top-style:var(--tw-border-style);border-top-width:1px}.border-b{border-bottom-style:var(--tw-border-style);border-bottom-width:1px}.border-l{border-left-style:var(--tw-border-style);border-left-width:1px}.border-l-\\[2\\.5px\\]{border-left-style:var(--tw-border-style);border-left-width:2.5px}.border-l-\\[3px\\]{border-left-style:var(--tw-border-style);border-left-width:3px}.border-dashed{--tw-border-style:dashed;border-style:dashed}.\\!border-transparent{border-color:#0000!important}.border-\\[var\\(--iw-accent\\)\\],.border-\\[var\\(--iw-accent\\)\\]\\/25{border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-accent\\)\\]\\/25{border-color:color-mix(in oklab, var(--iw-accent) 25%, transparent)}}.border-\\[var\\(--iw-accent\\)\\]\\/35{border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-accent\\)\\]\\/35{border-color:color-mix(in oklab, var(--iw-accent) 35%, transparent)}}.border-\\[var\\(--iw-accent\\)\\]\\/45{border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-accent\\)\\]\\/45{border-color:color-mix(in oklab, var(--iw-accent) 45%, transparent)}}.border-\\[var\\(--iw-accent\\)\\]\\/50{border-color:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-accent\\)\\]\\/50{border-color:color-mix(in oklab, var(--iw-accent) 50%, transparent)}}.border-\\[var\\(--iw-border-hover\\)\\]{border-color:var(--iw-border-hover)}.border-\\[var\\(--iw-border-soft\\)\\]{border-color:var(--iw-border-soft)}.border-\\[var\\(--iw-error\\)\\]\\/30{border-color:var(--iw-error)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-error\\)\\]\\/30{border-color:color-mix(in oklab, var(--iw-error) 30%, transparent)}}.border-\\[var\\(--iw-error\\)\\]\\/35{border-color:var(--iw-error)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-error\\)\\]\\/35{border-color:color-mix(in oklab, var(--iw-error) 35%, transparent)}}.border-\\[var\\(--iw-hairline\\)\\]{border-color:var(--iw-hairline)}.border-\\[var\\(--iw-text-muted\\)\\]{border-color:var(--iw-text-muted)}.border-\\[var\\(--iw-warning\\)\\]\\/35{border-color:var(--iw-warning)}@supports (color:color-mix(in lab, red, red)){.border-\\[var\\(--iw-warning\\)\\]\\/35{border-color:color-mix(in oklab, var(--iw-warning) 35%, transparent)}}.border-transparent{border-color:#0000}.border-white\\/10{border-color:#ffffff1a}@supports (color:color-mix(in lab, red, red)){.border-white\\/10{border-color:color-mix(in oklab, var(--color-white) 10%, transparent)}}.border-white\\/15{border-color:#ffffff26}@supports (color:color-mix(in lab, red, red)){.border-white\\/15{border-color:color-mix(in oklab, var(--color-white) 15%, transparent)}}.border-white\\/20{border-color:#fff3}@supports (color:color-mix(in lab, red, red)){.border-white\\/20{border-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.border-white\\/25{border-color:#ffffff40}@supports (color:color-mix(in lab, red, red)){.border-white\\/25{border-color:color-mix(in oklab, var(--color-white) 25%, transparent)}}.border-white\\/30{border-color:#ffffff4d}@supports (color:color-mix(in lab, red, red)){.border-white\\/30{border-color:color-mix(in oklab, var(--color-white) 30%, transparent)}}.border-l-\\[var\\(--iw-accent\\)\\]{border-left-color:var(--iw-accent)}.\\!bg-\\[rgba\\(8\\,9\\,14\\,0\\.88\\)\\]{background-color:#08090ee0!important}.\\!bg-\\[rgba\\(182\\,46\\,42\\,0\\.86\\)\\]{background-color:#b62e2adb!important}.\\!bg-\\[var\\(--iw-accent\\)\\]{background-color:var(--iw-accent)!important}.\\!bg-white\\/12{background-color:#ffffff1f!important}@supports (color:color-mix(in lab, red, red)){.\\!bg-white\\/12{background-color:color-mix(in oklab, var(--color-white) 12%, transparent)!important}}.bg-\\[rgba\\(10\\,11\\,16\\,0\\.94\\)\\]{background-color:#0a0b10f0}.bg-\\[rgba\\(14\\,14\\,20\\,0\\.56\\)\\]{background-color:#0e0e148f}.bg-\\[rgba\\(14\\,14\\,20\\,0\\.68\\)\\]{background-color:#0e0e14ad}.bg-\\[rgba\\(14\\,14\\,20\\,0\\.76\\)\\]{background-color:#0e0e14c2}.bg-\\[rgba\\(18\\,12\\,14\\,0\\.68\\)\\]{background-color:#120c0ead}.bg-\\[rgba\\(18\\,18\\,24\\,0\\.72\\)\\]{background-color:#121218b8}.bg-\\[var\\(--iw-accent\\)\\]{background-color:var(--iw-accent)}.bg-\\[var\\(--iw-accent-soft\\)\\]{background-color:var(--iw-accent-soft)}.bg-\\[var\\(--iw-border-hover\\)\\]{background-color:var(--iw-border-hover)}.bg-\\[var\\(--iw-error-soft\\)\\]{background-color:var(--iw-error-soft)}.bg-\\[var\\(--iw-hover\\)\\]{background-color:var(--iw-hover)}.bg-\\[var\\(--iw-nav-active-bg\\)\\]{background-color:var(--iw-nav-active-bg)}.bg-\\[var\\(--iw-raised\\)\\]{background-color:var(--iw-raised)}.bg-\\[var\\(--iw-success\\)\\]{background-color:var(--iw-success)}.bg-\\[var\\(--iw-success-soft\\)\\]{background-color:var(--iw-success-soft)}.bg-\\[var\\(--iw-sunken\\)\\]{background-color:var(--iw-sunken)}.bg-\\[var\\(--iw-surface\\)\\]{background-color:var(--iw-surface)}.bg-\\[var\\(--iw-warning\\)\\]{background-color:var(--iw-warning)}.bg-\\[var\\(--iw-warning-soft\\)\\]{background-color:var(--iw-warning-soft)}.bg-iw-accent{background-color:var(--color-iw-accent)}.bg-iw-error{background-color:var(--color-iw-error)}.bg-iw-success{background-color:var(--color-iw-success)}.bg-iw-sunken{background-color:var(--color-iw-sunken)}.bg-transparent{background-color:#0000}.bg-white\\/5{background-color:#ffffff0d}@supports (color:color-mix(in lab, red, red)){.bg-white\\/5{background-color:color-mix(in oklab, var(--color-white) 5%, transparent)}}.bg-white\\/8{background-color:#ffffff14}@supports (color:color-mix(in lab, red, red)){.bg-white\\/8{background-color:color-mix(in oklab, var(--color-white) 8%, transparent)}}.bg-white\\/20{background-color:#fff3}@supports (color:color-mix(in lab, red, red)){.bg-white\\/20{background-color:color-mix(in oklab, var(--color-white) 20%, transparent)}}.object-contain{object-fit:contain}.object-cover{object-fit:cover}.\\!p-0{padding:0!important}.\\!p-3{padding:calc(var(--spacing) * 3)!important}.\\!p-3\\.5{padding:calc(var(--spacing) * 3.5)!important}.\\!p-4{padding:calc(var(--spacing) * 4)!important}.p-0{padding:0}.p-1{padding:var(--spacing)}.p-1\\.5{padding:calc(var(--spacing) * 1.5)}.p-2{padding:calc(var(--spacing) * 2)}.p-2\\.5{padding:calc(var(--spacing) * 2.5)}.p-3{padding:calc(var(--spacing) * 3)}.p-3\\.5{padding:calc(var(--spacing) * 3.5)}.p-4{padding:calc(var(--spacing) * 4)}.p-5{padding:calc(var(--spacing) * 5)}.p-6{padding:calc(var(--spacing) * 6)}.p-8{padding:calc(var(--spacing) * 8)}.px-1{padding-inline:var(--spacing)}.px-1\\.5{padding-inline:calc(var(--spacing) * 1.5)}.px-2{padding-inline:calc(var(--spacing) * 2)}.px-2\\.5{padding-inline:calc(var(--spacing) * 2.5)}.px-3{padding-inline:calc(var(--spacing) * 3)}.px-3\\.5{padding-inline:calc(var(--spacing) * 3.5)}.px-4{padding-inline:calc(var(--spacing) * 4)}.py-1{padding-block:var(--spacing)}.py-1\\.5{padding-block:calc(var(--spacing) * 1.5)}.py-2{padding-block:calc(var(--spacing) * 2)}.py-2\\.5{padding-block:calc(var(--spacing) * 2.5)}.py-3{padding-block:calc(var(--spacing) * 3)}.py-3\\.5{padding-block:calc(var(--spacing) * 3.5)}.py-4{padding-block:calc(var(--spacing) * 4)}.py-5{padding-block:calc(var(--spacing) * 5)}.py-6{padding-block:calc(var(--spacing) * 6)}.pt-0\\.5{padding-top:calc(var(--spacing) * .5)}.pt-1{padding-top:var(--spacing)}.pt-2{padding-top:calc(var(--spacing) * 2)}.pt-2\\.5{padding-top:calc(var(--spacing) * 2.5)}.\\!pr-1\\.5{padding-right:calc(var(--spacing) * 1.5)!important}.pr-4{padding-right:calc(var(--spacing) * 4)}.pb-1{padding-bottom:var(--spacing)}.text-center{text-align:center}.text-left{text-align:left}.text-right{text-align:right}.text-sm{font-size:var(--text-sm);line-height:var(--tw-leading,var(--text-sm--line-height))}.text-xs{font-size:var(--text-xs);line-height:var(--tw-leading,var(--text-xs--line-height))}.text-\\[11\\.5px\\]{font-size:11.5px}.text-\\[11px\\]{font-size:11px}.text-\\[12\\.5px\\]{font-size:12.5px}.text-\\[12px\\]{font-size:12px}.text-\\[13\\.5px\\]{font-size:13.5px}.text-\\[13px\\]{font-size:13px}.text-\\[14px\\]{font-size:14px}.text-\\[15px\\]{font-size:15px}.leading-relaxed{--tw-leading:var(--leading-relaxed);line-height:var(--leading-relaxed)}.leading-snug{--tw-leading:var(--leading-snug);line-height:var(--leading-snug)}.leading-tight{--tw-leading:var(--leading-tight);line-height:var(--leading-tight)}.font-medium{--tw-font-weight:var(--font-weight-medium);font-weight:var(--font-weight-medium)}.font-semibold{--tw-font-weight:var(--font-weight-semibold);font-weight:var(--font-weight-semibold)}.break-words{overflow-wrap:break-word}.break-all{word-break:break-all}.whitespace-nowrap{white-space:nowrap}.whitespace-pre{white-space:pre}.whitespace-pre-wrap{white-space:pre-wrap}.\\!text-\\[\\#f4f2ec\\]{color:#f4f2ec!important}.\\!text-\\[\\#fff6f5\\]{color:#fff6f5!important}.\\!text-\\[var\\(--iw-on-accent\\)\\]{color:var(--iw-on-accent)!important}.text-\\[\\#f5f3ee\\]{color:#f5f3ee}.text-\\[\\#f6f4ee\\]{color:#f6f4ee}.text-\\[\\#f7ecea\\]{color:#f7ecea}.text-\\[\\#ff9b92\\]{color:#ff9b92}.text-\\[var\\(--iw-accent\\)\\]{color:var(--iw-accent)}.text-\\[var\\(--iw-accent-text\\)\\]{color:var(--iw-accent-text)}.text-\\[var\\(--iw-error\\)\\]{color:var(--iw-error)}.text-\\[var\\(--iw-on-accent\\)\\]{color:var(--iw-on-accent)}.text-\\[var\\(--iw-success\\)\\]{color:var(--iw-success)}.text-\\[var\\(--iw-text\\)\\]{color:var(--iw-text)}.text-\\[var\\(--iw-text-muted\\)\\]{color:var(--iw-text-muted)}.text-\\[var\\(--iw-text-secondary\\)\\]{color:var(--iw-text-secondary)}.text-\\[var\\(--iw-warning\\)\\]{color:var(--iw-warning)}.text-inherit{color:inherit}.text-iw-text{color:var(--color-iw-text)}.text-iw-text-muted{color:var(--color-iw-text-muted)}.text-transparent{color:#0000}.text-white{color:var(--color-white)}.text-white\\/75{color:#ffffffbf}@supports (color:color-mix(in lab, red, red)){.text-white\\/75{color:color-mix(in oklab, var(--color-white) 75%, transparent)}}.lowercase{text-transform:lowercase}.no-underline{text-decoration-line:none}.underline{text-decoration-line:underline}.opacity-0{opacity:0}.opacity-55{opacity:.55}.opacity-60{opacity:.6}.opacity-65{opacity:.65}.opacity-80{opacity:.8}.opacity-90{opacity:.9}.opacity-100{opacity:1}.shadow{--tw-shadow:0 1px 3px 0 var(--tw-shadow-color,#0000001a), 0 1px 2px -1px var(--tw-shadow-color,#0000001a);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-2xl{--tw-shadow:0 25px 50px -12px var(--tw-shadow-color,#00000040);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-\\[var\\(--iw-shadow-control\\)\\]{--tw-shadow:var(--iw-shadow-control);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.shadow-inner{--tw-shadow:inset 0 2px 4px 0 var(--tw-shadow-color,#0000000d);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring-2{--tw-ring-shadow:var(--tw-ring-inset, ) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color,currentcolor);box-shadow:var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)}.ring-\\[var\\(--iw-accent\\)\\]{--tw-ring-color:var(--iw-accent)}.outline{outline-style:var(--tw-outline-style);outline-width:1px}.blur{--tw-blur:blur(8px);filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.filter{filter:var(--tw-blur, ) var(--tw-brightness, ) var(--tw-contrast, ) var(--tw-grayscale, ) var(--tw-hue-rotate, ) var(--tw-invert, ) var(--tw-saturate, ) var(--tw-sepia, ) var(--tw-drop-shadow, )}.\\!backdrop-blur-xl{--tw-backdrop-blur:blur(var(--blur-xl))!important;-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )!important;backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )!important}.backdrop-blur-md{--tw-backdrop-blur:blur(var(--blur-md));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.backdrop-blur-xs{--tw-backdrop-blur:blur(var(--blur-xs));-webkit-backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, );backdrop-filter:var(--tw-backdrop-blur, ) var(--tw-backdrop-brightness, ) var(--tw-backdrop-contrast, ) var(--tw-backdrop-grayscale, ) var(--tw-backdrop-hue-rotate, ) var(--tw-backdrop-invert, ) var(--tw-backdrop-opacity, ) var(--tw-backdrop-saturate, ) var(--tw-backdrop-sepia, )}.transition{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,opacity,box-shadow,transform,translate,scale,rotate,filter,-webkit-backdrop-filter,backdrop-filter,display,content-visibility,overlay,pointer-events;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-all{transition-property:all;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-colors{transition-property:color,background-color,border-color,outline-color,text-decoration-color,fill,stroke,--tw-gradient-from,--tw-gradient-via,--tw-gradient-to;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-opacity{transition-property:opacity;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.transition-transform{transition-property:transform,translate,scale,rotate;transition-timing-function:var(--tw-ease,var(--default-transition-timing-function));transition-duration:var(--tw-duration,var(--default-transition-duration))}.duration-150{--tw-duration:.15s;transition-duration:.15s}.duration-200{--tw-duration:.2s;transition-duration:.2s}.outline-none{--tw-outline-style:none;outline-style:none}.select-all{-webkit-user-select:all;user-select:all}.select-none{-webkit-user-select:none;user-select:none}:is(:where(.group):focus-within .group-focus-within\\:opacity-100){opacity:1}@media (hover:hover){:is(:where(.group):hover .group-hover\\:opacity-100){opacity:1}}.first\\:pt-1:first-child{padding-top:var(--spacing)}.last\\:pb-0:last-child{padding-bottom:0}@media (hover:hover){.hover\\:border-\\[var\\(--iw-accent\\)\\]:hover{border-color:var(--iw-accent)}.hover\\:border-\\[var\\(--iw-border-hover\\)\\]:hover{border-color:var(--iw-border-hover)}.hover\\:bg-\\[rgba\\(14\\,14\\,20\\,0\\.82\\)\\]:hover{background-color:#0e0e14d1}.hover\\:bg-\\[rgba\\(34\\,34\\,46\\,0\\.92\\)\\]:hover{background-color:#22222eeb}.hover\\:bg-\\[var\\(--iw-hover\\)\\]:hover{background-color:var(--iw-hover)}.hover\\:bg-\\[var\\(--iw-raised\\)\\]:hover{background-color:var(--iw-raised)}.hover\\:bg-\\[var\\(--iw-surface\\)\\]:hover{background-color:var(--iw-surface)}.hover\\:bg-white\\/16:hover{background-color:#ffffff29}@supports (color:color-mix(in lab, red, red)){.hover\\:bg-white\\/16:hover{background-color:color-mix(in oklab, var(--color-white) 16%, transparent)}}.hover\\:text-\\[var\\(--iw-text\\)\\]:hover{color:var(--iw-text)}.hover\\:underline:hover{text-decoration-line:underline}}@media not all and (width>=48rem){.max-md\\:hidden{display:none}.max-md\\:h-9{height:calc(var(--spacing) * 9)}.max-md\\:w-9{width:calc(var(--spacing) * 9)}.max-md\\:w-full{width:100%}.max-md\\:flex-1{flex:1}.max-md\\:basis-\\[calc\\(50\\%-5px\\)\\]{flex-basis:calc(50% - 5px)}.max-md\\:basis-full{flex-basis:100%}.max-md\\:justify-between{justify-content:space-between}.max-md\\:gap-2\\.5{gap:calc(var(--spacing) * 2.5)}.max-md\\:opacity-100{opacity:1}}@media not all and (width>=40rem){.max-sm\\:max-w-\\[220px\\]{max-width:220px}}@media (width>=821px){.min-\\[821px\\]\\:hidden{display:none}}@media (width>=40rem){.sm\\:flex{display:flex}.sm\\:hidden{display:none}.sm\\:inline{display:inline}.sm\\:inline-flex{display:inline-flex}.sm\\:table-cell{display:table-cell}.sm\\:max-w-\\[50\\%\\]{max-width:50%}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\\:grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}.sm\\:grid-cols-\\[152px_minmax\\(0\\,1fr\\)\\]{grid-template-columns:152px minmax(0,1fr)}.sm\\:flex-row{flex-direction:row}}@media (width>=48rem){.md\\:flex{display:flex}.md\\:table-cell{display:table-cell}.md\\:max-w-none{max-width:none}.md\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.md\\:grid-cols-\\[32px_minmax\\(0\\,1fr\\)_216px\\]{grid-template-columns:32px minmax(0,1fr) 216px}.md\\:grid-cols-\\[196px_minmax\\(0\\,1fr\\)\\]{grid-template-columns:196px minmax(0,1fr)}}@media (width>=64rem){.lg\\:flex{display:flex}.lg\\:hidden{display:none}.lg\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.lg\\:grid-cols-\\[312px_minmax\\(0\\,1fr\\)\\]{grid-template-columns:312px minmax(0,1fr)}.lg\\:grid-cols-\\[minmax\\(0\\,1fr\\)_276px\\]{grid-template-columns:minmax(0,1fr) 276px}}}@font-face{font-family:Geist;src:url(__TAVERN_CANVAS_ASSET_URL__geist_variable.woff2__)format(\"woff2\");font-weight:100 900;font-style:normal;font-display:swap}:host{--lightningcss-light: ;--lightningcss-dark:initial;color-scheme:dark;z-index:var(--iw-z-host);pointer-events:none;--iw-font-sans:\"Geist\", \"PingFang SC\", \"Hiragino Sans GB\", \"Noto Sans CJK SC\", \"Microsoft YaHei\", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;--iw-font-mono:\"Geist Mono\", \"JetBrains Mono\", \"SFMono-Regular\", ui-monospace, Menlo, Consolas, monospace;--iw-fs-xs:11.5px;--iw-fs-sm:12.5px;--iw-fs-base:14px;--iw-fs-md:15.5px;--iw-fs-lg:18px;--iw-fs-xl:22px;--iw-fs-2xl:26px;--iw-lh-tight:1.25;--iw-lh-base:1.6;--iw-ease:cubic-bezier(.22, 1, .36, 1);--iw-dur-fast:.15s;--iw-dur:.22s;--iw-dur-slow:.32s;--iw-r-window:24px;--iw-r-dialog:22px;--iw-r-panel:18px;--iw-r-card:16px;--iw-r-art:14px;--iw-r-control:10px;--iw-r-badge:7px;--iw-r-pill:999px;--iw-ctrl-h:38px;--iw-ctrl-h-sm:32px;--iw-ctrl-h-xs:28px;--iw-pad-main-y:28px;--iw-pad-main-x:32px;--iw-pad-card-y:22px;--iw-pad-card-x:24px;--iw-gap-section:22px;--iw-gap-grid:18px;--iw-topbar-h:56px;--iw-rail-w:256px;--iw-mobile-nav-h:58px;--iw-z-shell-sticky:20;--iw-z-inspector-sheet:60;--iw-z-bulk-bar:80;--iw-z-overlay:120;--iw-z-popover:160;--iw-z-lightbox:180;--iw-z-toast:220;--iw-z-host:2147480000;--iw-stage-bg:#0c0c10;--iw-canvas:#121216;--iw-window-bg:#141419e0;--iw-surface:#1a1a20;--iw-raised:#24242d;--iw-sunken:#141419;--iw-hover:#fffcf40e;--iw-glass-bg:#1a1a21d1;--iw-glass-strong:#16161cf0;--iw-text:#f5f3ee;--iw-text-secondary:#cdc8be;--iw-text-muted:#9e9990;--iw-accent-base:#e2a94b;--iw-accent:var(--iw-accent-base);--iw-accent-hover:#ebb762;--iw-on-accent:#19140c;--iw-accent-text:#ecc06e;--iw-success:#52c991;--iw-warning:#e5b254;--iw-error:#f27c72;--iw-accent-soft:var(--iw-accent);background:0 0;position:fixed;inset:0}@supports (color:color-mix(in lab, red, red)){:host{--iw-accent-soft:color-mix(in srgb, var(--iw-accent) 14%, transparent)}}:host{--iw-accent-soft-hover:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host{--iw-accent-soft-hover:color-mix(in srgb, var(--iw-accent) 21%, transparent)}}:host{--iw-accent-ring:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host{--iw-accent-ring:color-mix(in srgb, var(--iw-accent) 26%, transparent)}}:host{--iw-ambient-glow:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host{--iw-ambient-glow:color-mix(in srgb, var(--iw-accent) 11%, transparent)}}:host{--iw-nav-active-bg:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host{--iw-nav-active-bg:color-mix(in srgb, var(--iw-accent) 13%, var(--iw-raised))}}:host{--iw-success-soft:var(--iw-success)}@supports (color:color-mix(in lab, red, red)){:host{--iw-success-soft:color-mix(in srgb, var(--iw-success) 14%, transparent)}}:host{--iw-warning-soft:var(--iw-warning)}@supports (color:color-mix(in lab, red, red)){:host{--iw-warning-soft:color-mix(in srgb, var(--iw-warning) 15%, transparent)}}:host{--iw-error-soft:var(--iw-error)}@supports (color:color-mix(in lab, red, red)){:host{--iw-error-soft:color-mix(in srgb, var(--iw-error) 15%, transparent)}}:host{--iw-hairline:#fffcf511;--iw-border-soft:#fffcf516;--iw-border-hover:#fffcf529;--iw-specular:#fff1;--iw-media-scrim:#0c0c10ad;--iw-media-ink:#f6f4ef;--iw-shadow-window:0 28px 80px #0000008f, 0 6px 20px #00000057, inset 0 1px 0 var(--iw-specular);--iw-shadow-card:0 8px 28px #0000003d, inset 0 1px 0 var(--iw-specular);--iw-shadow-card-hover:0 12px 34px #00000052, inset 0 1px 0 #ffffff17;--iw-shadow-float:0 18px 48px #00000075, 0 4px 12px #00000047, inset 0 1px 0 var(--iw-specular);--iw-shadow-control:0 1px 2px #00000047, inset 0 1px 0 #ffffff0d;--iw-shadow-accent:0 4px 16px var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host{--iw-shadow-accent:0 4px 16px color-mix(in srgb, var(--iw-accent) 28%, transparent)}}:host{--iw-syn-weight-hi:#f0be67;--iw-syn-weight-hi-bg:#e2a94b24;--iw-syn-weight-lo:#98b4e6;--iw-syn-weight-lo-bg:#98b4e61f;--iw-syn-lora:#66d1a4;--iw-syn-lora-bg:#52c99124;--iw-syn-var:#bfa4fa;--iw-syn-var-bg:#bfa4fa24;--iw-syn-zh:#f59b8b;--iw-syn-punct:#9e9990;--iw-syn-json-key:#94b5f8;--iw-syn-json-str:#78d6a8;--iw-syn-json-num:#f0be67;--iw-syn-json-bool:#d1a5f8;--iw-syn-rx-group:#f0be67;--iw-syn-rx-class:#78d6a8;--iw-syn-rx-quant:#f59b8b;--iw-syn-rx-escape:#94b5f8;--iw-cat-general:#94b5f8;--iw-cat-character:#66d1a4;--iw-cat-copyright:#c8a2f8;--iw-cat-artist:#f28f85;--iw-cat-meta:#e8ba62;color:var(--iw-text);font-family:var(--iw-font-sans);font-size:var(--iw-fs-base);line-height:var(--iw-lh-base);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizelegibility}:host([data-color-mode=light]){--lightningcss-light:initial;--lightningcss-dark: ;color-scheme:light;--iw-stage-bg:#ebe8e0;--iw-canvas:#f9f8f4;--iw-window-bg:#faf9f5eb;--iw-surface:#fff;--iw-raised:#f0ede6;--iw-sunken:#f3f1eb;--iw-hover:#1d1c1a0b;--iw-glass-bg:#ffffffdb;--iw-glass-strong:#fffffff5;--iw-text:#1d1c1a;--iw-text-secondary:#433f39;--iw-text-muted:#635e55;--iw-accent-base:#9c5612;--iw-accent:var(--iw-accent-base);--iw-accent-hover:#83470d;--iw-on-accent:#fff;--iw-accent-text:#8a4a0c;--iw-success:#157048;--iw-warning:#8c5508;--iw-error:#bf332b;--iw-accent-soft:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-accent-soft:color-mix(in srgb, var(--iw-accent) 10%, transparent)}}:host([data-color-mode=light]){--iw-accent-soft-hover:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-accent-soft-hover:color-mix(in srgb, var(--iw-accent) 16%, transparent)}}:host([data-color-mode=light]){--iw-accent-ring:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-accent-ring:color-mix(in srgb, var(--iw-accent) 22%, transparent)}}:host([data-color-mode=light]){--iw-ambient-glow:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-ambient-glow:color-mix(in srgb, var(--iw-accent) 7%, transparent)}}:host([data-color-mode=light]){--iw-nav-active-bg:var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-nav-active-bg:color-mix(in srgb, var(--iw-accent) 10%, #fff)}}:host([data-color-mode=light]){--iw-success-soft:var(--iw-success)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-success-soft:color-mix(in srgb, var(--iw-success) 10%, transparent)}}:host([data-color-mode=light]){--iw-warning-soft:var(--iw-warning)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-warning-soft:color-mix(in srgb, var(--iw-warning) 11%, transparent)}}:host([data-color-mode=light]){--iw-error-soft:var(--iw-error)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-error-soft:color-mix(in srgb, var(--iw-error) 10%, transparent)}}:host([data-color-mode=light]){--iw-hairline:#1d1c1a11;--iw-border-soft:#1d1c1a16;--iw-border-hover:#1d1c1a29;--iw-specular:#ffffffe6;--iw-shadow-window:0 24px 68px #221c121f, 0 4px 16px #221c120f, inset 0 1px 0 var(--iw-specular);--iw-shadow-card:0 2px 14px #1c19140b, 0 1px 2px #1c191408;--iw-shadow-card-hover:0 8px 24px #1c191414, 0 1px 3px #1c19140a;--iw-shadow-float:0 16px 42px #1c191424, 0 3px 10px #1c19140f;--iw-shadow-control:0 1px 2px #1c19140f;--iw-shadow-accent:0 4px 14px var(--iw-accent)}@supports (color:color-mix(in lab, red, red)){:host([data-color-mode=light]){--iw-shadow-accent:0 4px 14px color-mix(in srgb, var(--iw-accent) 26%, transparent)}}:host([data-color-mode=light]){--iw-syn-weight-hi:#8a4a0c;--iw-syn-weight-hi-bg:#9c56121c;--iw-syn-weight-lo:#2e54a8;--iw-syn-weight-lo-bg:#2e54a81a;--iw-syn-lora:#136b46;--iw-syn-lora-bg:#136b461a;--iw-syn-var:#6638b5;--iw-syn-var-bg:#6638b51a;--iw-syn-zh:#b63228;--iw-syn-punct:#635e55;--iw-syn-json-key:#274da3;--iw-syn-json-str:#136b46;--iw-syn-json-num:#8a4a0c;--iw-syn-json-bool:#6d35a8;--iw-syn-rx-group:#8a4a0c;--iw-syn-rx-class:#136b46;--iw-syn-rx-quant:#b63228;--iw-syn-rx-escape:#274da3;--iw-cat-general:#2c55b0;--iw-cat-character:#157048;--iw-cat-copyright:#6e3ab0;--iw-cat-artist:#bd332b;--iw-cat-meta:#8c5508}:host([data-mood=mist]){--iw-stage-bg:#0a0c12;--iw-canvas:#101218;--iw-window-bg:#12151de0;--iw-surface:#171a23;--iw-raised:#212533;--iw-sunken:#12151d;--iw-hover:#ebf0ff0e;--iw-glass-bg:#171a24d6;--iw-glass-strong:#13161ff0;--iw-text:#f2f4fa;--iw-text-secondary:#c4cadb;--iw-text-muted:#949bb0;--iw-accent-base:#6e8efb;--iw-accent:var(--iw-accent-base);--iw-accent-hover:#85a1fc;--iw-on-accent:#0c1020;--iw-accent-text:#8fa9ff;--iw-success:#4ec995;--iw-warning:#e5b454;--iw-error:#f27b7b;--iw-hairline:#e8eeff11;--iw-border-soft:#e8eeff16;--iw-border-hover:#e8eeff29}:host([data-color-mode=light][data-mood=mist]){--iw-stage-bg:#e4e9f2;--iw-canvas:#f6f8fb;--iw-window-bg:#f7f9fdeb;--iw-surface:#fff;--iw-raised:#eaeef5;--iw-sunken:#eef2f8;--iw-hover:#1519260b;--iw-glass-bg:#ffffffdb;--iw-glass-strong:#fffffff5;--iw-text:#151926;--iw-text-secondary:#384054;--iw-text-muted:#565e73;--iw-accent-base:#3656d6;--iw-accent:var(--iw-accent-base);--iw-accent-hover:#2946be;--iw-on-accent:#fff;--iw-accent-text:#2d4bc2;--iw-success:#14704b;--iw-warning:#8a5607;--iw-error:#c23035;--iw-hairline:#15192611;--iw-border-soft:#15192616;--iw-border-hover:#15192629;--iw-shadow-window:0 24px 68px #121c341f, 0 4px 16px #121c340f, inset 0 1px 0 var(--iw-specular);--iw-shadow-card:0 2px 14px #121c340b, 0 1px 2px #121c3408}:host([data-mood=sage]){--iw-stage-bg:#0b0e0d;--iw-canvas:#111514;--iw-window-bg:#131816e0;--iw-surface:#181e1c;--iw-raised:#222a27;--iw-sunken:#131816;--iw-hover:#ebf8f20e;--iw-glass-bg:#181e1cd6;--iw-glass-strong:#141a18f0;--iw-text:#f0f4f2;--iw-text-secondary:#c1ceca;--iw-text-muted:#93a09a;--iw-accent-base:#58b895;--iw-accent:var(--iw-accent-base);--iw-accent-hover:#6dc7a6;--iw-on-accent:#0d1713;--iw-accent-text:#73cca9;--iw-success:#58b895;--iw-warning:#dfb156;--iw-error:#ed7c72;--iw-hairline:#e8f6f011;--iw-border-soft:#e8f6f016;--iw-border-hover:#e8f6f029}:host([data-color-mode=light][data-mood=sage]){--iw-stage-bg:#e5ece8;--iw-canvas:#f6f8f6;--iw-window-bg:#f6f9f7eb;--iw-surface:#fff;--iw-raised:#eaefec;--iw-sunken:#eef3f0;--iw-hover:#171f1c0b;--iw-glass-bg:#ffffffdb;--iw-glass-strong:#fffffff5;--iw-text:#171f1c;--iw-text-secondary:#394741;--iw-text-muted:#56635d;--iw-accent-base:#1c7356;--iw-accent:var(--iw-accent-base);--iw-accent-hover:#155d45;--iw-on-accent:#fff;--iw-accent-text:#17634a;--iw-success:#1c7356;--iw-warning:#8a5607;--iw-error:#bd332b;--iw-hairline:#171f1c11;--iw-border-soft:#171f1c16;--iw-border-hover:#171f1c29;--iw-shadow-window:0 24px 68px #12241c1c, 0 4px 16px #12241c0d, inset 0 1px 0 var(--iw-specular);--iw-shadow-card:0 2px 14px #12241c0b, 0 1px 2px #12241c08}:host([data-radius=plush]){--iw-r-window:26px;--iw-r-dialog:24px;--iw-r-panel:20px;--iw-r-card:18px;--iw-r-art:16px;--iw-r-control:12px;--iw-r-badge:999px}:host([data-radius=crisp]){--iw-r-window:20px;--iw-r-dialog:18px;--iw-r-panel:14px;--iw-r-card:13px;--iw-r-art:11px;--iw-r-control:8px;--iw-r-badge:6px}:host([data-density=compact]){--iw-ctrl-h:34px;--iw-ctrl-h-sm:29px;--iw-pad-main-y:20px;--iw-pad-main-x:24px;--iw-pad-card-y:16px;--iw-pad-card-x:18px;--iw-gap-section:16px;--iw-gap-grid:14px}:host([data-density=spacious]){--iw-ctrl-h:42px;--iw-ctrl-h-sm:35px;--iw-pad-main-y:34px;--iw-pad-main-x:38px;--iw-pad-card-y:26px;--iw-pad-card-x:28px;--iw-gap-section:28px;--iw-gap-grid:22px}@media (pointer:coarse){:host{--iw-ctrl-h:44px;--iw-ctrl-h-sm:38px;--iw-ctrl-h-xs:36px}}:host [data-window-role=studio],:host [data-startup-state],:host [data-shadow-role=entry],:host [data-shadow-role=portal]>*{pointer-events:auto}@media (prefers-reduced-motion:reduce){:host{--iw-dur-fast:1ms;--iw-dur:1ms;--iw-dur-slow:1ms}*,:before,:after{scroll-behavior:auto!important;transition-duration:.01ms!important;animation-duration:.01ms!important;animation-iteration-count:1!important}}@property --tw-translate-x{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-y{syntax:\"*\";inherits:false;initial-value:0}@property --tw-translate-z{syntax:\"*\";inherits:false;initial-value:0}@property --tw-rotate-x{syntax:\"*\";inherits:false}@property --tw-rotate-y{syntax:\"*\";inherits:false}@property --tw-rotate-z{syntax:\"*\";inherits:false}@property --tw-skew-x{syntax:\"*\";inherits:false}@property --tw-skew-y{syntax:\"*\";inherits:false}@property --tw-divide-y-reverse{syntax:\"*\";inherits:false;initial-value:0}@property --tw-border-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-leading{syntax:\"*\";inherits:false}@property --tw-font-weight{syntax:\"*\";inherits:false}@property --tw-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-shadow-color{syntax:\"*\";inherits:false}@property --tw-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-inset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-shadow-color{syntax:\"*\";inherits:false}@property --tw-inset-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-ring-color{syntax:\"*\";inherits:false}@property --tw-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-inset-ring-color{syntax:\"*\";inherits:false}@property --tw-inset-ring-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-ring-inset{syntax:\"*\";inherits:false}@property --tw-ring-offset-width{syntax:\"<length>\";inherits:false;initial-value:0}@property --tw-ring-offset-color{syntax:\"*\";inherits:false;initial-value:#fff}@property --tw-ring-offset-shadow{syntax:\"*\";inherits:false;initial-value:0 0 #0000}@property --tw-outline-style{syntax:\"*\";inherits:false;initial-value:solid}@property --tw-blur{syntax:\"*\";inherits:false}@property --tw-brightness{syntax:\"*\";inherits:false}@property --tw-contrast{syntax:\"*\";inherits:false}@property --tw-grayscale{syntax:\"*\";inherits:false}@property --tw-hue-rotate{syntax:\"*\";inherits:false}@property --tw-invert{syntax:\"*\";inherits:false}@property --tw-opacity{syntax:\"*\";inherits:false}@property --tw-saturate{syntax:\"*\";inherits:false}@property --tw-sepia{syntax:\"*\";inherits:false}@property --tw-drop-shadow{syntax:\"*\";inherits:false}@property --tw-drop-shadow-color{syntax:\"*\";inherits:false}@property --tw-drop-shadow-alpha{syntax:\"<percentage>\";inherits:false;initial-value:100%}@property --tw-drop-shadow-size{syntax:\"*\";inherits:false}@property --tw-backdrop-blur{syntax:\"*\";inherits:false}@property --tw-backdrop-brightness{syntax:\"*\";inherits:false}@property --tw-backdrop-contrast{syntax:\"*\";inherits:false}@property --tw-backdrop-grayscale{syntax:\"*\";inherits:false}@property --tw-backdrop-hue-rotate{syntax:\"*\";inherits:false}@property --tw-backdrop-invert{syntax:\"*\";inherits:false}@property --tw-backdrop-opacity{syntax:\"*\";inherits:false}@property --tw-backdrop-saturate{syntax:\"*\";inherits:false}@property --tw-backdrop-sepia{syntax:\"*\";inherits:false}@property --tw-duration{syntax:\"*\";inherits:false}@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{50%{opacity:.5}}", ia = /__TAVERN_CANVAS_ASSET_URL__(.*?)__/gu, aa = /(?<![\w-]):root(?![\w-])/gu, oa = /:host\s*,\s*:host(?![(\w-])/gu;
function sa(e) {
	return e.replaceAll(ia, (e, t) => new URL(t, import.meta.url).href);
}
var ca = ["@property", "@font-face"];
function la(e, t) {
	let n = -1, r = "";
	for (let i of ca) {
		let a = t;
		for (; a < e.length;) {
			let t = e.indexOf(i, a);
			if (t === -1) break;
			let o = t > 0 ? e[t - 1] ?? "" : "", s = e[t + i.length] ?? "";
			if ((o === "" || !/[\w-]/u.test(o)) && (s === "" || /[\s{]/u.test(s))) {
				(n === -1 || t < n) && (n = t, r = i);
				break;
			}
			a = t + i.length;
		}
	}
	return n === -1 ? null : {
		index: n,
		keyword: r
	};
}
function ua(e) {
	let t = [], n = "", r = 0;
	for (; r < e.length;) {
		let i = la(e, r);
		if (i === null) {
			n += e.slice(r);
			break;
		}
		n += e.slice(r, i.index);
		let a = e.indexOf("{", i.index);
		if (a === -1) {
			n += e.slice(i.index);
			break;
		}
		let o = 1, s = a + 1;
		for (; s < e.length && o > 0;) {
			let t = e[s];
			t === "{" ? o += 1 : t === "}" && --o, s += 1;
		}
		t.push(e.slice(i.index, s).trim()), r = s;
	}
	return {
		shadow_css: n.replaceAll(aa, ":host").replaceAll(oa, ":host"),
		document_properties_css: t.join("\n")
	};
}
var da = sa(ra), fa = "tavern-canvas-tw-properties", pa = "data-inkwell-stylesheet", ma = /* @__PURE__ */ new WeakMap();
function ha(e, t) {
	let n = e.getElementById(fa);
	if (t.trim() === "") return;
	if (n) {
		n.textContent !== t && (n.textContent = t);
		return;
	}
	let r = e.createElement("style");
	r.id = fa, r.textContent = t, e.head.append(r);
}
function ga(e, t) {
	let n = ma.get(e);
	n === void 0 && (n = /* @__PURE__ */ new Set(), ma.set(e, n)), n.add(t);
}
function _a(e, t) {
	let n = ma.get(e);
	n !== void 0 && (n.delete(t), n.size === 0 && (e.getElementById(fa)?.remove(), ma.delete(e)));
}
function va(e, t) {
	let n = e.getElementById("tavern-canvas-root");
	n?.shadowRoot && _a(e, n.shadowRoot), n?.remove();
	let { shadow_css: r, document_properties_css: i } = ua(t), a = e.createElement("div");
	a.id = "tavern-canvas-root";
	let o = a.attachShadow({ mode: "open" }), s = e.createElement("style");
	s.setAttribute(pa, "first-party"), s.textContent = r, o.append(s);
	let c = e.createElement("div");
	c.dataset.shadowRole = "app", o.append(c);
	let l = e.createElement("div");
	return l.dataset.shadowRole = "portal", o.append(l), e.body.append(a), ga(e, o), ha(e, i), {
		host_element: a,
		shadow_root: o,
		app_element: c,
		portal_element: l,
		remove() {
			_a(e, o), a.remove();
		}
	};
}
//#endregion
//#region src/host/sillytavern_secret_resolver.ts
var ya = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "SecretResolutionError", this.code = e;
	}
}, ba = "The host refused to reveal the stored credential. Switch credential storage to This device in Settings > General and enter the key again, or allow key exposure in the host (allowKeysExposure in SillyTavern's config.yaml).", xa = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = Sr(t);
	}
	async resolve_secret(e) {
		if (!p.safeParse(e).success) throw new ya("invalid_reference", "A provider credential must be named by a tavern_canvas: vault reference");
		let t;
		try {
			t = await this.#t("/api/secrets/view", {
				method: "POST",
				headers: Or(this.#e.getRequestHeaders()),
				body: JSON.stringify({})
			});
		} catch {
			throw new ya("unavailable", "The host secret vault could not be reached");
		}
		if (!t.ok) throw t.status === 403 ? new ya("not_exposed", ba) : t.status === 404 ? new ya("not_found", "The host vault holds no such credential") : new ya("unavailable", `The host secret vault answered with status ${String(t.status)}`);
		let n;
		try {
			n = await t.json();
		} catch {
			throw new ya("unavailable", "The host secret vault returned an unreadable response");
		}
		let r;
		if (typeof n == "object" && n && !Array.isArray(n) && e in n && (r = Reflect.get(n, e)), typeof r != "string" || r.trim().length === 0) throw new ya("not_found", "The host vault holds no such credential");
		return r;
	}
};
function Sa(e) {
	return (typeof e == "object" && !!e || typeof e == "function") && typeof e.getRequestHeaders == "function";
}
function Ca(e, t) {
	return !Sa(e) || typeof t != "function" ? null : new xa(e, t);
}
//#endregion
//#region src/host/secret_backend_router.ts
var wa = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	constructor(e) {
		this.#e = e.mode, this.#t = e.host_destination, this.#n = e.host_resolver, this.#r = e.browser_vault, this.#i = e.device_vault;
	}
	get has_destination() {
		return this.#t !== null || this.#r !== null || this.#i !== null;
	}
	get has_resolver() {
		return this.#n !== null || this.#r !== null || this.#i !== null;
	}
	supports(e) {
		return this.#a()?.supports(e) ?? !1;
	}
	async write_secret(e, t) {
		let n = this.#a();
		if (n === null) throw Error(`${this.#s()} credential storage is unavailable`);
		return n.write_secret(e, t);
	}
	async delete_secret(e) {
		let t = this.#a();
		if (t === null) throw Error(`${this.#s()} credential storage is unavailable`);
		if (t.delete_secret === void 0) throw Error(`${this.#s()} credential storage does not support deletion`);
		return t.delete_secret(e);
	}
	async probe_secret(e) {
		let t = this.#a();
		return t !== null && t.probe_secret(e);
	}
	async resolve_secret(e) {
		let t = this.#o();
		if (t === null) throw new ya("unsupported_host", `${this.#s()} credential storage cannot reveal credentials`);
		return t.resolve_secret(e);
	}
	#a() {
		switch (this.#e()) {
			case "browser_device": return this.#i;
			case "browser_encrypted": return this.#r;
			case "host": return this.#t;
		}
	}
	#o() {
		switch (this.#e()) {
			case "browser_device": return this.#i;
			case "browser_encrypted": return this.#r;
			case "host": return this.#n;
		}
	}
	#s() {
		switch (this.#e()) {
			case "browser_device": return "Device";
			case "browser_encrypted": return "Encrypted browser";
			case "host": return "Host";
		}
	}
}, Ta = "The workflow already does all of the planning, so no internal reasoning is needed. In your internal thought block (`<thought>`), output only this exact sentence: \"Skip the internal thought and proceed directly to the workflow.\" Do not analyze the story, plan, draft or write anything else inside the thought block—then go straight to the workflow.", Ea = "Start the workflow (Produce the task results in the specified format.) now. Deliver every stage in order.", Da = /* @__PURE__ */ new Set([
	"openai",
	"claude",
	"openrouter",
	"makersuite",
	"vertexai",
	"azure_openai",
	"custom",
	"deepseek",
	"xai"
]);
function Oa(e, t) {
	return {
		tools: [{
			name: e.name,
			description: "Submit the result.",
			parameters: e.value
		}],
		choice: { name: e.name },
		parse: (n, r) => t(n.find((t) => t.name === e.name)?.arguments ?? r)
	};
}
function ka(e) {
	return {
		tools: e.tools,
		choice: e.choice
	};
}
function Aa(e, t) {
	if (t.kind === "custom") return `custom:${t.api_url}:${t.model}`;
	let n = e.chat_completion_target?.() ?? null;
	return n === null || !Da.has(n.source) ? null : t.kind === "proxy_preset" ? `proxy:${t.proxy_preset}:${t.model ?? n.model}` : `${n.source}:${n.model}`;
}
//#endregion
//#region src/modules/illustration/worldbook.ts
function ja(e, t) {
	return typeof e == "string" ? b(t, e) : new RegExp(e.source, e.flags.replace("g", "")).test(t);
}
function Ma(e, t) {
	if (e.secondary_keys.length === 0) return !0;
	let n = e.secondary_keys.map((e) => ja(e, t));
	switch (e.secondary_logic) {
		case "and_any": return n.some(Boolean);
		case "and_all": return n.every(Boolean);
		case "not_all": return !n.every(Boolean);
		case "not_any": return !n.some(Boolean);
	}
}
function Na(e, t) {
	return e.filter((e) => e.enabled && e.content.trim() !== "" && (e.strategy === "constant" || e.strategy === "selective" && e.keys.some((e) => ja(e, t)) && Ma(e, t))).sort((e, t) => e.order - t.order).map((e) => e.content.trim()).join("\n\n");
}
//#endregion
//#region src/modules/illustration/structured_request_runner.ts
function Pa(e) {
	return e.skip_thought ? [{
		role: "system",
		content: Ta
	}, {
		role: "system",
		content: Ea
	}] : [];
}
function Fa(e) {
	return e === null ? "Answer the request above with only the JSON object it asks for." : e.choice === "required" ? "Answer the request above by calling the provided tools." : `Answer the request above by calling ${e.choice.name}.`;
}
function Ia(e, t) {
	let n = e.custom_prompt_templates?.[t];
	return en(n, $t[t]);
}
function La(e, t, n) {
	return e.preset_source === "builtin" ? {
		kind: "builtin",
		preamble: [{
			role: "system",
			content: Ia(e, n)
		}],
		postscript: t
	} : {
		kind: "sillytavern",
		name: e.preset_name
	};
}
async function Ra(e, t) {
	switch (e.kind) {
		case "current": return { kind: "current" };
		case "proxy_preset": return {
			kind: "proxy_preset",
			proxy_preset: e.proxy_preset,
			model: e.model
		};
		case "custom": return {
			kind: "custom",
			api_url: e.api_url,
			api_key: await t(),
			model: e.model,
			source: "openai"
		};
	}
}
async function za(e, t, n) {
	switch (e.mode) {
		case "chat": return { kind: "chat" };
		case "off": return {
			kind: "replace",
			text: ""
		};
		case "worldbook": return {
			kind: "replace",
			text: Na((await Promise.all(e.worldbooks.map((e) => n.read_worldbook(e)))).flat(), t)
		};
	}
}
async function Ba(e, t, n, r, i) {
	let a, o = () => {}, s = new Promise((n, s) => {
		let c = (n) => {
			e.stop_generation(t), s(new Ht(n));
		};
		o = () => {
			c("cancelled");
		}, a = setTimeout(() => {
			c("timed_out");
		}, i), r.addEventListener("abort", o, { once: !0 });
	});
	try {
		return await Promise.race([n, s]);
	} finally {
		clearTimeout(a), r.removeEventListener("abort", o);
	}
}
var Va = class {
	#e;
	#t;
	#n;
	constructor(e, t) {
		this.#e = e, this.#t = e.wait ?? ((e) => new Promise((t) => setTimeout(t, e))), this.#n = t ?? /* @__PURE__ */ new Set();
	}
	reset_tool_memory() {
		this.#n.clear();
	}
	#r(e, t) {
		return e === "tools" || t !== null && !this.#n.has(t);
	}
	#i(e) {
		e !== null && this.#n.add(e);
	}
	async run(e) {
		let t = e.settings_override ?? this.#e.settings(), n = e.signal ?? new AbortController().signal, r = t.analysis_timeout_ms ?? 18e4, i = Math.max(1, e.max_attempts ?? t.analysis_retry_attempts ?? 3), a = t.analysis_retry_delay_ms ?? 2e3, o = await Ra(e.connection_override ?? t.connection, this.#e.resolve_analysis_key), s = await za(e.world_info ?? t.world_info, e.text, this.#e.host), c = Aa(this.#e.host, o), l = e.tools ?? Oa(e.json_schema, e.parse), u = Pa(t), d = e.template_key ?? "analysis", f = e.preamble === void 0 ? La(t, u, d) : {
			kind: "builtin",
			preamble: e.preamble,
			postscript: u
		}, p = !1;
		for (let u = 1;;) {
			if (n.aborted) throw new Ht("cancelled");
			let d = !p && this.#r(t.structured_output, c), m = d ? "tools" : "json_schema", h = this.#e.new_generation_id();
			try {
				let i = await Ba(this.#e.host, h, this.#e.host.generate_with_preset({
					generation_id: h,
					preset: f,
					instructions: d ? l.user_input ?? e.user_input : e.user_input,
					user_input: Fa(d ? l : null),
					chat_history: e.history,
					connection: o,
					json_schema: d ? null : e.json_schema,
					...d ? { tools: ka(l) } : {},
					world_info: s,
					image: e.image ?? null,
					reasoning: t.analysis_reasoning
				}), n, r), a = d ? l.parse(i.tool_calls ?? [], i.content) : e.parse(i.content);
				return p && this.#i(c), this.#e.on_attempt?.(m, "ok", h), a;
			} catch (e) {
				if (e instanceof Ht) throw e;
				if (d && t.structured_output === "auto") {
					p = !0, this.#e.on_attempt?.(m, "fallback", h);
					continue;
				}
				if (this.#e.on_attempt?.(m, "failed", h), u >= i) throw e;
				await this.#t(a * u), u += 1;
			}
		}
	}
}, Ha = class {
	#e;
	#t;
	constructor(e) {
		this.#e = e, this.#t = e.runner ?? new Va({
			host: e.host,
			settings: e.settings,
			resolve_analysis_key: e.resolve_analysis_key,
			new_generation_id: e.new_generation_id,
			...e.wait === void 0 ? {} : { wait: e.wait },
			...e.on_attempt === void 0 ? {} : { on_attempt: e.on_attempt }
		});
	}
	get runner() {
		return this.#t;
	}
	request(e, t, n, r = {}) {
		return this.#t.run({
			text: e,
			user_input: t.user_input,
			history: t.history,
			json_schema: t.json_schema,
			parse: t.parse,
			signal: n,
			...t.tools === void 0 ? {} : { tools: t.tools },
			...r.world_info === void 0 ? {} : { world_info: r.world_info },
			...r.preamble === void 0 ? {} : { preamble: r.preamble },
			...r.template_key === void 0 ? {} : { template_key: r.template_key }
		});
	}
	run_wardrobe(e, t, n, r) {
		let i = this.#e.settings(), a = i.wardrobe_model, o = a === null || i.connection.kind === "current" ? i.connection : {
			...i.connection,
			model: a
		};
		return this.#t.run({
			text: "",
			user_input: e,
			history: [],
			json_schema: t,
			parse: (e) => e,
			world_info: { mode: "off" },
			image: n,
			template_key: "wardrobe",
			connection_override: o,
			...r === void 0 ? {} : { signal: r }
		});
	}
	create_wardrobe_executor() {
		return (e, t) => this.run_wardrobe([e, ...Ut(this.#e.settings().wardrobe_guidance)].join("\n"), t, null);
	}
	async plan_story(e, t, n) {
		let r = await import("./chunks/creation_planning-DRK06N-L.js").then((e) => e.n), i = Gt(e), a = await this.#e.prompt_context(null), o = this.#e.settings(), s = n ?? o.story_max_scenes ?? 6, { active_sizes: c } = await import("./chunks/size_choice-BAuN1-V0.js").then((e) => e.r), l = c(o, null), u = await this.request(e, {
			user_input: r.build_scene_input("story", i, s, a, o.analysis_guidance, null, !1, l),
			history: [],
			json_schema: r.scene_json_schema(l),
			parse: (e) => r.parse_scene_output(e, i.length, s, !1, l)
		}, new AbortController().signal, {
			template_key: "storyboard",
			world_info: t.length === 0 ? { mode: "off" } : {
				mode: "worldbook",
				worldbooks: [...t]
			}
		});
		return r.scenes_from_plans(i, u, a, [], this.#e.new_slot_id);
	}
	request_opening(e, t, n) {
		let r = this.#e.settings(), { connection: i } = t, a = {
			...r,
			preset_source: "sillytavern",
			preset_name: t.preset_name,
			analysis_reasoning: "preset",
			connection: i.kind === "analysis" ? r.connection : i.kind === "current" ? { kind: "current" } : {
				kind: "proxy_preset",
				proxy_preset: i.proxy_preset,
				model: null
			}
		}, { worldbooks: o } = t;
		return this.#t.run({
			text: t.text,
			user_input: e.user_input,
			history: [],
			json_schema: e.json_schema,
			parse: e.parse,
			signal: n,
			settings_override: a,
			world_info: o.length === 0 ? { mode: "off" } : {
				mode: "worldbook",
				worldbooks: [...o]
			},
			...e.tools === void 0 ? {} : { tools: e.tools }
		});
	}
	request_lean(e, t, n) {
		return this.#t.run({
			text: "",
			user_input: e.user_input,
			history: [],
			json_schema: e.json_schema,
			parse: e.parse,
			signal: n,
			world_info: { mode: "off" },
			preamble: t,
			...e.tools === void 0 ? {} : { tools: e.tools }
		});
	}
	async strip_messages() {
		let e = await this.#e.host.get_active_chat();
		return {
			chat_id: e.chat_id,
			messages: e.messages.filter((e) => !e.is_hidden && e.role !== "system").map((e) => ({
				message_id: e.message_id,
				name: e.name,
				is_user: e.role === "user",
				text: e.swipes.find((t) => t.swipe_id === e.active_swipe_id)?.content ?? ""
			}))
		};
	}
	async plan_strip(e, t, n, r) {
		let i = await import("./chunks/creation_planning-DRK06N-L.js").then((e) => e.n), { chat_id: a, messages: o } = await this.strip_messages(), s = o.filter((n) => n.message_id >= e && n.message_id <= t), c = i.strip_paragraphs(s), l = c.map((e) => e.text).join("\n"), u = this.#e.settings(), d = await this.#e.prompt_context(a), { active_sizes: f } = await import("./chunks/size_choice-BAuN1-V0.js").then((e) => e.r), p = f(u, a), m = s.at(-1), h = [];
		if (m !== void 0 && r !== void 0) {
			let e = this.#e.host.get_active_swipe_id(m.message_id);
			e !== null && (h = await r({
				chat_id: a,
				message_id: m.message_id,
				swipe_id: e
			}));
		}
		let g = await this.request(l, {
			user_input: i.build_scene_input("strip", c, n, d, u.analysis_guidance, o.find((e) => e.is_user)?.name ?? null, u.strip.symbol_bubbles, p),
			history: [],
			json_schema: i.scene_json_schema(p),
			parse: (e) => i.parse_scene_output(e, c.length, n, u.strip.symbol_bubbles, p)
		}, new AbortController().signal, { template_key: "storyboard" });
		return i.scenes_from_plans(c, g, d, h, this.#e.new_slot_id);
	}
	async read_outfit(e, t) {
		let { OUTFIT_FROM_IMAGE_INPUT: n, OUTFIT_FROM_IMAGE_JSON_SCHEMA: r, parse_outfit_from_image: i } = await import("./chunks/outfit_from_image-WpTWNylJ.js");
		return i(await this.run_wardrobe(n, r, e, t));
	}
	async read_character(e, t, n) {
		let { CHARACTER_FROM_IMAGE_INPUT: r, CHARACTER_FROM_IMAGE_JSON_SCHEMA: i, parse_character_from_image: a } = await import("./chunks/character_from_image-Bwm1ZPC2.js"), o = a(await this.run_wardrobe(r, i, e, n));
		return t === void 0 ? o : t(o);
	}
}, Ua = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
function Wa() {
	return [...crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(12))].map((e) => Ua[e % 64] ?? "_").join("");
}
async function Ga(e, t) {
	if (e.load_category !== void 0) {
		let [n, r, i] = await Promise.all([
			e.load_category("character"),
			e.load_category("outfit"),
			e.load_category("lora")
		]);
		return Ka({
			character: n,
			outfit: r,
			lora: i
		}, t);
	}
	return Ka(await e.load(), t);
}
function Ka(e, t) {
	let n = (e) => typeof e == "string" ? e.trim() : "";
	return {
		...v(e, t),
		loras: e.lora.flatMap((e) => {
			let t = n(e.payload.character_id);
			return t === "" ? [] : [{
				file_name: n(e.payload.file_name),
				weight: typeof e.payload.weight == "number" ? e.payload.weight : 1,
				trigger_words: n(e.payload.trigger_words),
				character_id: t
			}];
		})
	};
}
async function qa(e, t, n, r) {
	let [i, a] = await Promise.all([n === null ? null : e.load_draft(n), Ga(t, r)]);
	return {
		preset: i,
		library: a
	};
}
var Ja = class {
	module_id = "illustrations";
	requires = [];
	#e;
	#t;
	#n = null;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	get regex_error() {
		return this.#n;
	}
	async start() {
		try {
			await this.#t.sync_regex_scripts(qt), this.#n = null;
		} catch (e) {
			this.#n = e instanceof Error ? e.message : String(e);
		}
		this.#e.start();
	}
	stop() {
		return this.#e.stop(), Promise.resolve();
	}
};
//#endregion
//#region src/modules/illustration/analysis_requests.ts
function Ya(e, t, n) {
	return n <= 1 ? [] : e.messages.filter((e) => e.message_id < t && !e.is_hidden && e.role !== "system").slice(-(n - 1)).map((e) => ({
		role: e.role === "user" ? "user" : "assistant",
		content: Jt(e.swipes.find((t) => t.swipe_id === e.active_swipe_id)?.content ?? "")
	}));
}
function Xa(e) {
	let t = e.messages.findLast((e) => e.role === "user")?.name.trim() ?? "";
	return t === "" ? null : t;
}
//#endregion
//#region src/modules/illustration/single_image_runner.ts
async function Za(e, t, n) {
	let { attach_character_prompts: r } = await import("./chunks/character_prompts-BJ1ETKKb.js");
	return r(e, t, n === void 0 ? void 0 : { comfyui_character_prompt_mode: n });
}
var Qa = class {
	#e;
	constructor(e) {
		this.#e = e;
	}
	async build_slot_request(e) {
		let t = await this.#e.build_request(e), n = t.provider_id === "comfyui" ? await this.#e.comfyui_character_prompt_mode?.() : void 0;
		return Za(t, e.character_prompts, n);
	}
	async generate_image(e) {
		let t = await this.build_slot_request(e), n = /* @__PURE__ */ new Map(), r = null, i = null, a = this.#e.jobs.subscribe((e) => {
			(e.state === "completed" || e.state === "failed" || e.state === "cancelled") && (e.request_id === r ? i?.(e) : n.set(e.request_id, e));
		});
		try {
			let e = await this.#e.submit(t);
			r = e;
			let a = n.get(e) ?? await new Promise((e) => {
				i = e;
			}), o = a.state === "completed" ? a.image_ids.at(-1) : void 0;
			if (o === void 0) throw Error(a.state === "cancelled" ? "cancelled" : a.error?.code ?? "failed");
			return await this.#e.jobs.mark_attached(a.job_id), o;
		} finally {
			a();
		}
	}
};
//#endregion
//#region src/modules/illustration/illustration_service.ts
function $a(e) {
	return e === void 0 ? {} : { size: {
		width: e.width,
		height: e.height
	} };
}
var eo = class extends Error {
	constructor(e) {
		super(`Message ${String(e)} changed while it was being analyzed`), this.name = "MessageChangedError";
	}
}, to = /* @__PURE__ */ new Set([
	"normal",
	"swipe",
	"regenerate",
	"continue"
]);
function no(e) {
	return e instanceof V && e.code === "configuration" ? "not_configured" : e instanceof Vt ? "analysis_unparsable" : e instanceof Ht ? e.reason : e instanceof eo ? "message_changed" : (e instanceof Error ? e.message : String(e)).slice(0, 500);
}
var ro = class {
	#e;
	#t;
	#n;
	#r = /* @__PURE__ */ new Map();
	#i = /* @__PURE__ */ new Set();
	#a = /* @__PURE__ */ new Map();
	#o = null;
	#s = [];
	constructor(e) {
		this.#e = e, this.#t = e.analysis_runner ?? new Ha({
			host: e.host,
			settings: e.settings,
			prompt_context: e.prompt_context,
			resolve_analysis_key: e.resolve_analysis_key,
			new_slot_id: e.new_slot_id,
			new_generation_id: e.new_generation_id,
			wait: e.wait,
			...e.on_attempt === void 0 ? {} : { on_attempt: e.on_attempt }
		}), this.#n = e.single_image_runner ?? new Qa({
			build_request: e.build_request,
			submit: e.submit,
			jobs: e.jobs,
			...e.comfyui_character_prompt_mode === void 0 ? {} : { comfyui_character_prompt_mode: e.comfyui_character_prompt_mode }
		});
	}
	get analysis_runner() {
		return this.#t;
	}
	get single_image_runner() {
		return this.#n;
	}
	start() {
		this.#s.length > 0 || (this.#s = [
			this.#e.host.subscribe_generation((e) => {
				this.#g(e);
			}),
			this.#e.jobs.subscribe((e) => {
				this.#m(e);
			}),
			this.#e.host.provide_inline_request(on, async (e) => {
				try {
					return await this.sync_inline_structure(), await this.inline_request(e);
				} catch {
					return "";
				}
			})
		], this.sync_inline_structure().catch(() => {}));
	}
	sync_inline_structure() {
		return this.#e.host.sync_inline_structure(this.#e.settings().inline_analysis, {
			structure_id: sn,
			field: cn,
			macro: on
		});
	}
	stop() {
		for (let e of this.#s.splice(0)) e();
	}
	subscribe(e) {
		return this.#i.add(e), () => {
			this.#i.delete(e);
		};
	}
	read(e) {
		let t = Bn.safeParse(this.#e.host.read_swipe_record(e));
		return t.success ? t.data : null;
	}
	is_pending(e) {
		return this.#r.has(e);
	}
	source_of(e) {
		return this.#r.get(e)?.location ?? null;
	}
	active_location(e) {
		let t = this.#e.host.get_active_chat_id(), n = t === null ? null : this.#e.host.get_active_swipe_id(e);
		return t === null || n === null ? Promise.reject(/* @__PURE__ */ Error(`Message ${String(e)} is not in the active chat`)) : Promise.resolve({
			chat_id: t,
			message_id: e,
			swipe_id: n
		});
	}
	async analyze(e) {
		let t = await this.#e.host.get_active_chat(), n = t.messages.find((t) => t.message_id === e);
		if (n?.role !== "assistant") throw Error(`Message ${String(e)} is not an assistant reply`);
		let r = {
			chat_id: t.chat_id,
			message_id: e,
			swipe_id: n.active_swipe_id
		}, i = this.read(r);
		if (i !== null) return i;
		let a = `${r.chat_id}:${String(e)}:${String(r.swipe_id)}`;
		if (this.#a.has(a)) throw Error(`Message ${String(e)} is already being analyzed`);
		let o = new AbortController();
		this.#a.set(a, o), this.#y({
			type: "analysis_started",
			location: r
		});
		try {
			let e = await this.#c(r, n.swipes[r.swipe_id]?.content ?? "", o.signal);
			return this.#y({
				type: "slots_changed",
				location: r
			}), e;
		} catch (e) {
			throw e instanceof Ht && e.reason === "cancelled" ? (this.#y({
				type: "analysis_cancelled",
				location: r
			}), e) : (this.#y({
				type: "analysis_failed",
				location: r,
				message: no(e),
				excerpt: e instanceof Vt ? e.excerpt : null
			}), e);
		} finally {
			this.#a.delete(a);
		}
	}
	cancel_analysis(e) {
		for (let [t, n] of this.#a) t.split(":").at(-2) === String(e) && n.abort();
	}
	async illustrate(e) {
		(await this.analyze(e)).slots.length > 0 && await this.generate_missing(await this.active_location(e));
	}
	auto_generation_enabled() {
		return this.#e.auto_generation_enabled();
	}
	async #c(e, t, n) {
		let r = Gt(t), i = this.#e.settings(), a = {
			schema_version: 2,
			slots: []
		};
		if (r.length > 0) {
			let o = await this.#e.host.get_active_chat(), s = Ya(o, e.message_id, i.max_chat_history), c = this.#e.wardrobe.read(e) === null ? await this.#e.wardrobe.prepare_update(e, !0) : null, l = await this.#e.prompt_context(e.chat_id), { build_analysis_input: u } = await import("./chunks/analysis_prompts-DWXHlpAP.js").then((e) => e.t), { analysis_json_schema: d, combined_analysis_json_schema: f, COMBINED_REPLY_FORMAT: p, COMBINED_TOOLS_FORMAT: m, ILLUSTRATIONS_TOOL: h, parse_analysis_output: g, WARDROBE_TOOL: _, wardrobe_reply_of: v } = await import("./chunks/analysis-3KrVsohf.js").then((e) => e.i), { active_sizes: y } = await import("./chunks/size_choice-BAuN1-V0.js").then((e) => e.r), b = y(i, e.chat_id), x = u(r, i.max_images_per_message, l.library, i.analysis_guidance, Xa(o), b), S = (e) => g(e, r.length, i.max_images_per_message, b), { proposals: C, wardrobe_reply: w } = await this.#t.request(t, c === null ? {
				user_input: x,
				history: s,
				json_schema: d(b),
				parse: (e) => ({
					proposals: S(e),
					wardrobe_reply: null
				})
			} : {
				user_input: [
					x,
					"",
					c.input,
					...Ut(i.wardrobe_guidance),
					"",
					p
				].join("\n"),
				history: s,
				json_schema: f(c.json_schema, d(b)),
				parse: (e) => ({
					proposals: S(e),
					wardrobe_reply: v(e)
				}),
				tools: {
					tools: [{
						name: h,
						description: "Submit the pictures chosen for this reply.",
						parameters: d(b).value
					}, {
						name: _,
						description: "Submit the wardrobe update.",
						parameters: c.json_schema.value
					}],
					choice: "required",
					user_input: [
						x,
						"",
						c.input,
						...Ut(i.wardrobe_guidance),
						"",
						m
					].join("\n"),
					parse: (e, t) => {
						let n = e.find((e) => e.name === h), r = e.find((e) => e.name === _);
						return {
							proposals: S(n?.arguments ?? t),
							wardrobe_reply: r?.arguments ?? (n === void 0 ? v(t) : null)
						};
					}
				}
			}, n, { template_key: "analysis" }), T = c === null ? await this.#v(e) : await this.#_(e, c, w);
			a.slots.push(...Zt(r, C, l, T, this.#e.new_slot_id));
		}
		return await this.#l(e, t, a), a;
	}
	async #l(e, t, n) {
		if (await this.#e.host.write_swipe_record(e, n), n.slots.length > 0) {
			let r = Wt(t, n.slots.map((e) => ({
				paragraph: e.paragraph,
				slot_id: e.slot_id
			})));
			if (!await this.#e.host.replace_message_text(e.message_id, t, r)) throw await this.#e.host.write_swipe_record(e, null), new eo(e.message_id);
		}
	}
	async #u(e) {
		let t = await this.#e.host.get_active_chat(), n = t.messages.find((t) => t.message_id === e.message_id);
		if (t.chat_id !== e.chat_id || n?.active_swipe_id !== e.swipe_id) throw new eo(e.message_id);
		return n.swipes[e.swipe_id]?.content ?? "";
	}
	async paragraph_index_of(e, t) {
		let n = await this.active_location(e);
		return Yt(Gt(await this.#u(n)), t);
	}
	async illustrate_paragraph(e, t) {
		let n = await this.active_location(e), r = this.read(n)?.slots.find((e) => e.paragraph === t) ?? (await this.add_paragraphs(n, [t]))[0];
		if (r === void 0) throw RangeError(`Message ${String(e)} has no paragraph ${String(t)}`);
		return await this.generate(n, r.slot_id), r.slot_id;
	}
	async open_paragraphs(e) {
		let t = new Set(this.read(e)?.slots.map((e) => e.paragraph) ?? []);
		return Gt(await this.#u(e)).filter((e) => !t.has(e.index));
	}
	async add_paragraphs(e, t) {
		let n = await this.#u(e), r = Gt(n), i = this.read(e), a = new Set(i?.slots.map((e) => e.paragraph) ?? []), o = [...new Set(t)].filter((e) => e < r.length && !a.has(e)).sort((e, t) => e - t);
		if (o.length === 0) return [];
		let s = this.#e.settings(), c = await this.#v(e), l = await this.#e.prompt_context(e.chat_id), u = await this.#e.host.get_active_chat(), { build_chosen_paragraphs_input: d } = await import("./chunks/analysis_prompts-DWXHlpAP.js").then((e) => e.t), { analysis_json_schema: f, parse_analysis_output: p } = await import("./chunks/analysis-3KrVsohf.js").then((e) => e.i), { active_sizes: m } = await import("./chunks/size_choice-BAuN1-V0.js").then((e) => e.r), h = m(s, e.chat_id), g = await this.#t.request(n, {
			user_input: d(r, o, l.library, s.analysis_guidance, Xa(u), h),
			history: Ya(u, e.message_id, s.max_chat_history),
			json_schema: f(h),
			parse: (e) => p(e, r.length, r.length, h)
		}, new AbortController().signal, { template_key: "analysis" }), _ = new Map(g.map((e) => [e.paragraph, e])), v = Zt(r, o.map((e) => _.get(e) ?? {
			paragraph: e,
			scene: (r[e]?.text ?? "").slice(0, 120),
			caption: "",
			tags: "",
			characters: []
		}), l, c, this.#e.new_slot_id);
		await this.#e.host.write_swipe_record(e, {
			schema_version: 2,
			slots: [...i?.slots ?? [], ...v]
		});
		let y = Wt(n, v.map((e) => ({
			paragraph: e.paragraph,
			slot_id: e.slot_id
		})));
		if (!await this.#e.host.replace_message_text(e.message_id, n, y)) throw await this.#e.host.write_swipe_record(e, i), new eo(e.message_id);
		return this.#y({
			type: "slots_changed",
			location: e
		}), v;
	}
	async remove_slot(e, t) {
		let n = this.read(e), r = n?.slots.find((e) => e.slot_id === t) ?? null;
		if (n === null || r === null) return null;
		let i = await this.#u(e), a = {
			...n,
			slots: n.slots.filter((e) => e.slot_id !== t)
		};
		await this.#e.host.write_swipe_record(e, a);
		let o = Xt(i, t);
		if (o !== i && !await this.#e.host.replace_message_text(e.message_id, i, o)) throw await this.#e.host.write_swipe_record(e, n), new eo(e.message_id);
		return this.#y({
			type: "slots_changed",
			location: e
		}), r;
	}
	async restore_slot(e, t) {
		let n = await this.#u(e), r = this.read(e), i = r?.slots ?? [];
		if (i.some((e) => e.slot_id === t.slot_id)) return;
		let a = [...i, t].sort((e, t) => e.paragraph - t.paragraph);
		await this.#e.host.write_swipe_record(e, {
			schema_version: 2,
			slots: a
		});
		let o = Wt(n, [{
			paragraph: t.paragraph,
			slot_id: t.slot_id
		}]);
		if (!await this.#e.host.replace_message_text(e.message_id, n, o)) throw await this.#e.host.write_swipe_record(e, r), new eo(e.message_id);
		this.#y({
			type: "slots_changed",
			location: e
		});
	}
	preview_request(e, t, n) {
		let r = this.#f(e, t), i = n ?? r;
		return this.#n.build_slot_request({
			positive_prompt: i.positive_prompt,
			negative_prompt: i.negative_prompt,
			character_prompts: i.character_prompts,
			...$a(n?.size ?? r.size)
		});
	}
	generate_image(e) {
		return this.#n.generate_image(e);
	}
	plan_story(e, t, n) {
		return this.#t.plan_story(e, t, n);
	}
	request_opening(e, t, n) {
		return this.#t.request_opening(e, t, n);
	}
	request_lean(e, t, n) {
		return this.#t.request_lean(e, t, n);
	}
	strip_messages() {
		return this.#t.strip_messages();
	}
	plan_strip(e, t, n) {
		return this.#t.plan_strip(e, t, n, (e) => this.#v(e));
	}
	read_outfit(e, t) {
		return this.#t.read_outfit(e, t);
	}
	read_character(e, t) {
		return this.#t.read_character(e, (e) => this.#e.wardrobe.check_character(e), t);
	}
	async generate(e, t, n) {
		let r = this.#f(e, t), i = {
			positive_prompt: n?.positive_prompt ?? r.positive_prompt,
			negative_prompt: n?.negative_prompt ?? r.negative_prompt,
			character_prompts: n?.character_prompts ?? r.character_prompts,
			...$a(n?.size ?? r.size)
		};
		await this.#d(e, t, () => this.#n.build_slot_request(i), (e) => ({
			...e,
			positive_prompt: i.positive_prompt,
			negative_prompt: i.negative_prompt,
			character_prompts: i.character_prompts.map((e) => ({
				name: e.name,
				prompt: e.prompt,
				negative_prompt: e.negative_prompt,
				...e.center === void 0 ? {} : { center: {
					x: e.center.x,
					y: e.center.y
				} }
			}))
		}));
	}
	can_edit() {
		return this.#e.edits_available();
	}
	preview_edit(e) {
		return this.#e.build_edit_request(e);
	}
	async edit(e, t, n) {
		let r = this.#f(e, t), i = n.kind === "img2img" || n.kind === "inpaint" ? r.character_prompts : [];
		await this.#d(e, t, async () => Za(await this.#e.build_edit_request(n), i));
	}
	async #d(e, t, n, r = (e) => e) {
		let i;
		try {
			i = await this.#e.submit(await n());
		} catch (n) {
			throw await this.#p(e, t, (e) => ({
				...e,
				last_error: no(n)
			})), n;
		}
		this.#r.set(i, {
			location: e,
			slot_id: t
		}), await this.#p(e, t, (e) => ({
			...r(e),
			pending_request_ids: [...e.pending_request_ids, i],
			last_error: null
		}));
	}
	async generate_missing(e) {
		let t = this.read(e);
		for (let n of t?.slots ?? []) {
			let t = n.pending_request_ids.some((e) => this.#r.has(e));
			n.image_ids.length === 0 && !t && await this.generate(e, n.slot_id);
		}
	}
	select_image(e, t, n) {
		return this.#p(e, t, (e) => {
			let r = e.image_ids.find((e) => e === n);
			if (r === void 0) throw Error(`Image ${n} does not belong to slot ${t}`);
			return {
				...e,
				active_image_id: r
			};
		});
	}
	#f(e, t) {
		let n = this.read(e)?.slots.find((e) => e.slot_id === t);
		if (n === void 0) throw Error(`Slot ${t} is not on message ${String(e.message_id)}`);
		return n;
	}
	async #p(e, t, n) {
		let r = this.read(e);
		if (r === null || !r.slots.some((e) => e.slot_id === t)) throw Error(`Slot ${t} is not on message ${String(e.message_id)}`);
		await this.#e.host.write_swipe_record(e, {
			...r,
			slots: r.slots.map((e) => e.slot_id === t ? n(e) : e)
		}), this.#y({
			type: "slots_changed",
			location: e
		});
	}
	async #m(e) {
		let t = this.#r.get(e.request_id);
		if (t === void 0) return;
		let n = e.state === "completed";
		if (!n && e.state !== "failed" && e.state !== "cancelled") return;
		this.#r.delete(e.request_id);
		let r = (t) => ({
			...t,
			pending_request_ids: t.pending_request_ids.filter((t) => t !== e.request_id)
		});
		try {
			await this.#p(t.location, t.slot_id, (t) => n ? {
				...r(t),
				image_ids: [...t.image_ids, ...e.image_ids],
				active_image_id: e.image_ids.at(-1) ?? t.active_image_id
			} : {
				...r(t),
				last_error: e.state === "cancelled" ? "cancelled" : e.error?.code ?? "failed"
			}), n && await this.#e.jobs.mark_attached(e.job_id);
		} catch {
			n && await this.#e.jobs.mark_orphaned(e.job_id);
		}
	}
	async inline_request(e) {
		let t = this.#e.settings();
		if (!t.inline_analysis || !to.has(e)) return "";
		let n = await this.#e.host.get_active_chat(), r = n.messages.at(-1), i = e === "swipe" && r !== void 0 ? r.message_id : n.messages.length, [a, { build_inline_illustrations: o }, { active_sizes: s }, { build_inline_request: c }] = await Promise.all([
			this.#e.prompt_context(n.chat_id),
			import("./chunks/analysis_prompts-DWXHlpAP.js").then((e) => e.t),
			import("./chunks/size_choice-BAuN1-V0.js").then((e) => e.r),
			import("./chunks/inline_analysis-ci7VSPI6.js").then((e) => e.i)
		]);
		return c(o(t.max_images_per_message, a.library, t.analysis_guidance, Xa(n), s(t, n.chat_id)), [await this.#e.wardrobe.request_before_reply(i), ...Ut(t.wardrobe_guidance)].join("\n"));
	}
	async #h(e) {
		let t = await this.#u(e), n = Gt(t), r = this.#e.settings(), [{ resolve_inline_reply: i }, a, { active_sizes: o }] = await Promise.all([
			import("./chunks/inline_analysis-ci7VSPI6.js").then((e) => e.i),
			import("./chunks/analysis-3KrVsohf.js").then((e) => e.i),
			import("./chunks/size_choice-BAuN1-V0.js").then((e) => e.r)
		]), s = this.#e.host.read_inline_structure(e, sn), c = s === null ? null : i(s, n);
		if (c === null) return await this.#v(e), this.#y({
			type: "analysis_failed",
			location: e,
			message: "inline_missing",
			excerpt: null
		}), null;
		let l = a.parse_analysis_output(c, n.length, r.max_images_per_message, o(r, e.chat_id)), u = this.#e.wardrobe.read(e) === null ? await this.#e.wardrobe.prepare_update(e, !0) : null, d = u === null ? await this.#v(e) : await this.#_(e, u, a.wardrobe_reply_of(c)), f = await this.#e.prompt_context(e.chat_id), p = {
			schema_version: 2,
			slots: [...Zt(n, l, f, d, this.#e.new_slot_id)]
		};
		return await this.#l(e, t, p), this.#y({
			type: "slots_changed",
			location: e
		}), p;
	}
	#g(e) {
		if (e.phase === "started") {
			this.#o = e.dry_run ? null : e.generation_type;
			return;
		}
		if (e.phase === "stopped") {
			this.#o = null;
			return;
		}
		let t = this.#o;
		this.#o = null, !(t === null || !to.has(t)) && this.active_location(e.message_id).then(async (n) => {
			if (t === "swipe" && (await this.#e.host.write_swipe_record(n, null), await this.#e.host.write_swipe_wardrobe(n, null)), this.#e.settings().inline_analysis) {
				let e = await this.#h(n);
				e !== null && e.slots.length > 0 && this.#e.auto_generation_enabled() && await this.generate_missing(n);
				return;
			}
			this.#e.auto_generation_enabled() ? await this.illustrate(e.message_id) : await this.#v(n);
		}).catch(() => {});
	}
	async #_(e, t, n) {
		try {
			if (n === null) throw Error("The analysis reply contains no wardrobe object");
			return await t.apply(n);
		} catch (t) {
			return this.#y({
				type: "wardrobe_failed",
				location: e,
				message: no(t)
			}), this.#e.wardrobe.current(e.message_id);
		}
	}
	async #v(e) {
		let t = this.#e.wardrobe.read(e);
		if (t !== null) return t;
		try {
			return await this.#e.wardrobe.update(e.message_id);
		} catch (t) {
			return this.#y({
				type: "wardrobe_failed",
				location: e,
				message: no(t)
			}), this.#e.wardrobe.current(e.message_id);
		}
	}
	async wardrobe_view(e) {
		let [t, n] = await Promise.all([this.#e.prompt_context(e.chat_id), this.#e.wardrobe.current(e.message_id)]);
		return {
			library: t.library,
			snapshot: n
		};
	}
	set_wearing(e, t) {
		return this.#e.wardrobe.set_wearing(e, t);
	}
	#y(e) {
		for (let t of this.#i) t(e);
	}
}, io = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async save(e) {
		let t = typeof this.#t == "function" ? this.#t() : this.#t, n = O(this.#e), r = {
			schema_version: 1,
			id: e.job_id,
			namespace: t,
			record_key: `${t}:${e.job_id}`,
			created_at: e.created_at,
			updated_at: e.updated_at,
			request_id: e.request_id,
			request_digest: e.request_digest,
			generation_anchor: e.generation_anchor,
			source_anchor: e.source_anchor,
			chat_id: e.chat_id,
			requested_swipe_id: e.requested_swipe_id,
			provider_id: e.provider_id,
			arguments: e.arguments,
			state: e.state,
			error: e.error,
			image_ids: [...e.image_ids]
		};
		await n.put(t, r);
	}
}, ao = class {
	#e = /* @__PURE__ */ new Map();
	register(e) {
		this.#e.set(e.request_id, e);
	}
	take(e) {
		let t = this.#e.get(e);
		return this.#e.delete(e), t;
	}
};
function oo(e, t) {
	if (e === void 0) return t === void 0 ? void 0 : { seed: t };
	let n = { positive_prompt: e.prompt };
	e.negative_prompt !== void 0 && e.negative_prompt.trim().length > 0 && (n.negative_prompt = e.negative_prompt), "model_id" in e && typeof e.model_id == "string" && e.model_id.trim().length > 0 && (n.model_id = e.model_id);
	let r = t ?? ("seed" in e && typeof e.seed == "number" ? e.seed : void 0);
	return r !== void 0 && (n.seed = r), "steps" in e && typeof e.steps == "number" ? n.steps = e.steps : e.provider_id === "comfyui" && typeof e.placeholder_values.steps == "number" && (n.steps = Math.round(e.placeholder_values.steps)), "cfg_scale" in e && typeof e.cfg_scale == "number" ? n.cfg_scale = e.cfg_scale : "scale" in e && typeof e.scale == "number" ? n.cfg_scale = e.scale : e.provider_id === "comfyui" && typeof e.placeholder_values.cfg == "number" && (n.cfg_scale = e.placeholder_values.cfg), "sampler" in e && typeof e.sampler == "string" ? n.sampler = e.sampler : e.provider_id === "comfyui" && typeof e.placeholder_values.sampler_name == "string" && (n.sampler = e.placeholder_values.sampler_name), n;
}
async function so(e, t, n, r) {
	let i = e.resolve_source_message(t), a = [];
	for (let o of n) {
		let n = e.ids.next(), s = oo(r, o.seed);
		await e.store.put_image({
			id: n,
			bytes: o.bytes,
			claimed_media_type: o.media_type,
			created_at: e.clock.now(),
			metadata: {
				provider_id: t.provider_id,
				source_message: i,
				generation_parameters: t.arguments,
				...s === void 0 ? {} : { generation_metadata: s }
			}
		}), a.push(n);
	}
	return a.map((e) => f.parse(e));
}
var co = 1e3;
function lo(e) {
	if (e instanceof V) return new Kn({
		code: e.code === "configuration" ? "not_configured" : "malformed_response",
		retryable: !1
	});
	if (e instanceof Error && "provider_error" in e) {
		let t = se.safeParse(e.provider_error);
		if (t.success) return new Kn(t.data);
	}
	return e;
}
var uo = class {
	#e;
	#t;
	constructor(e) {
		this.#e = e, this.#t = e.wait ?? ((e) => new Promise((t) => setTimeout(t, e)));
	}
	async execute(e, t) {
		let n = this.#e.plans.take(e.request_id);
		if (n === void 0) throw new Kn({
			code: "invalid_request",
			retryable: !1
		});
		let r;
		try {
			r = await this.#n(n, t);
		} catch (e) {
			throw lo(e);
		}
		let i = await this.#r(n, r.outputs), a;
		try {
			a = await this.#i(e, i, n, r.seed);
		} catch {
			throw new Kn({
				code: "storage_failed",
				retryable: !1
			});
		}
		return { image_ids: a };
	}
	async #n(e, t) {
		let n = (await this.#e.load_adapters())[e.provider_id];
		if (n === void 0) throw new Kn({
			code: "provider_unavailable",
			retryable: !1
		});
		let r = {
			profile: await this.#e.profiles.resolve(e.provider_id),
			transport: this.#e.transport,
			assets: this.#e.assets,
			signal: t.signal,
			log: this.#e.log
		};
		await t.mark_running();
		let i = await n.submit(r, e);
		if (i.state === "completed") return {
			outputs: i.output_assets,
			...i.result.seed === void 0 ? {} : { seed: i.result.seed }
		};
		let a = i.poll_after_ms ?? co;
		for (;;) {
			await this.#t(a);
			let e = await n.poll(r, i);
			if (e.state === "completed") return {
				outputs: e.output_assets,
				...e.result.seed === void 0 ? {} : { seed: e.result.seed }
			};
			if (e.state === "failed") throw new Kn(e.error);
			a = e.poll_after_ms ?? a;
		}
	}
	#r(e, t) {
		return this.#e.postprocess === void 0 ? Promise.resolve(t) : this.#e.postprocess(e, t);
	}
	#i(e, t, n, r) {
		return so(this.#e, e, t.map((e) => ({
			bytes: e.bytes,
			media_type: e.asset.media_type,
			...r === void 0 ? {} : { seed: r }
		})), n);
	}
};
async function fo(e, t, n) {
	return e.plans.register(n), po(e.queue, t, n.request_id, n.provider_id);
}
async function po(e, t, n, r) {
	let i = {
		request_id: n,
		generation_anchor: t.generation_anchor,
		source_anchor: t.source_anchor,
		chat_id: t.chat_id,
		requested_swipe_id: t.requested_swipe_id,
		provider_id: r,
		arguments: {
			generation_anchor: t.generation_anchor,
			scene_description: t.scene_description
		},
		automatic: !1
	};
	return e.enqueue(i);
}
function mo(e, t) {
	return e.queue.cancel(t);
}
//#endregion
//#region src/modules/translation/prompt_translation.ts
var ho = /[぀-ヿ㐀-鿿豈-﫿]/u, go = /[,，、]/u;
function _o(e) {
	return e.split(go).map((e) => e.trim()).filter((e) => e.length > 0);
}
function vo(e, t) {
	return e.trim().toLowerCase() === t.trim().toLowerCase();
}
function yo(e) {
	let t = e.trim().replace(/^-?[\d.]+::/u, "").replace(/::$/u, ""), n = /^\((.+):[\d.]+\)$/u.exec(t);
	for (n?.[1] !== void 0 && (t = n[1]); /^[{[].*[}\]]$/u.test(t);) t = t.slice(1, -1);
	return t.trim().toLowerCase();
}
function bo(e) {
	return e.trim().replace(/[.。]+$/u, "").toLowerCase();
}
async function xo(e, t) {
	let n = _o(e);
	return (await Promise.all(n.map(async (e) => {
		if (!ho.test(e)) return e;
		let n = t.glossary.find((t) => vo(t.source, e));
		return n === void 0 ? await t.find_tag(e) ?? bo(await t.deepl(e, "EN-US")) : n.target;
	}))).join(", ");
}
async function So(e, t) {
	let n = _o(e);
	return (await Promise.all(n.map(async (e) => {
		if (ho.test(e)) return e;
		let n = yo(e), r = t.glossary.find((e) => vo(e.target, n));
		return r === void 0 ? await t.find_translation(n) ?? (await t.deepl(n, "ZH")).trim() : r.source;
	}))).join("，");
}
//#endregion
//#region src/modules/translation/prompt_translator.ts
var Co = 10;
function wo(e) {
	let t = e.translation?.split("-")[0]?.trim() ?? "";
	return t === "" ? null : t;
}
function To(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	async function r(n) {
		let r = t.get(n);
		if (r !== void 0) return r;
		let i;
		try {
			i = await e.vocabulary.lookup(n);
		} catch {
			return null;
		}
		return i === null ? null : (t.set(n, i.results), i.results);
	}
	function i(t, r) {
		let i = `${r}\n${t}`, a = n.get(i);
		return a === void 0 && (a = e.host.translate_deepl(t, r, e.settings().deepl_endpoint), a.catch(() => n.delete(i)), n.set(i, a)), a;
	}
	function a() {
		return {
			glossary: e.settings().glossary,
			async find_tag(e) {
				return ((await r(e))?.find((e) => e.match_kind === "translation"))?.display_text.replaceAll("_", " ") ?? null;
			},
			async find_translation(e) {
				let t = (await r(e))?.find((e) => e.match_kind === "exact");
				return t === void 0 ? null : wo(t);
			},
			deepl: i
		};
	}
	return {
		to_tags: (e) => xo(e, a()),
		read_in_chinese: (e) => So(e, a()),
		async suggest(t) {
			let n;
			try {
				n = await e.vocabulary.lookup(t.trim());
			} catch {
				return [];
			}
			return n === null ? null : n.results.slice(0, Co).map((e) => ({
				tag: e.display_text.replaceAll("_", " "),
				translation: wo(e),
				popularity: e.popularity
			}));
		},
		prepare: () => e.vocabulary.prepare(),
		clear_cache() {
			t.clear();
		}
	};
}
//#endregion
//#region src/modules/wardrobe/wardrobe_library_port.ts
function Eo(e) {
	return {
		async load(t) {
			if (e.load_category !== void 0) {
				let [n, r] = await Promise.all([e.load_category("character"), e.load_category("outfit")]);
				return v({
					character: n,
					outfit: r
				}, t);
			}
			return v(await e.load(), t);
		},
		async create_character(t, n) {
			await e.save("character", {
				id: t.id,
				category: "character",
				record_key: "",
				display_name: t.name,
				payload: {
					aliases: C(t.aliases),
					subject: t.subject,
					...Object.fromEntries(x.map((e) => [e, C(t.appearance[e] ?? [])])),
					excluded_traits: "",
					default_outfit_id: t.default_outfit_id ?? "",
					origin: "analysis",
					locked_fields: "",
					chat_id: n.chat_id,
					created_from_message_id: n.message_id
				}
			});
		},
		async create_outfit(t, n) {
			await e.save("outfit", {
				id: t.id,
				category: "outfit",
				record_key: "",
				display_name: t.name,
				payload: {
					character_id: t.character_id,
					...Object.fromEntries(y.map((e) => [e, C(t.slots[e] ?? [])])),
					origin: "analysis",
					chat_id: n
				}
			});
		},
		async add_appearance(t) {
			let n = (e.load_category === void 0 ? (await e.load()).character : await e.load_category("character")).find((e) => e.id === t.character_id);
			if (n === void 0) return;
			let r = Object.fromEntries(Object.entries(t.slots).map(([e, t]) => [e, C(t)]));
			await e.save("character", {
				...n,
				payload: {
					...n.payload,
					...r,
					...t.subject === null ? {} : { subject: t.subject }
				}
			});
		}
	};
}
//#endregion
//#region src/modules/wardrobe/wardrobe_service.ts
var Do = 6e3;
function Oo(e) {
	return Jt(e.swipes.find((t) => t.swipe_id === e.active_swipe_id)?.content ?? "");
}
function ko(e) {
	return [[e.date, e.time].filter((e) => e !== null).join(" "), e.location === null ? "" : `at ${e.location}`].filter((e) => e !== "").join(" ");
}
function Ao(e, t) {
	let n = e.messages.find((e) => e.message_id === t);
	return n === void 0 ? null : {
		chat_id: e.chat_id,
		message_id: t,
		swipe_id: n.active_swipe_id
	};
}
var jo = class {
	#e;
	#t = /* @__PURE__ */ new Map();
	constructor(e) {
		this.#e = e;
	}
	read(e) {
		let t = _.safeParse(this.#e.host.read_swipe_wardrobe(e));
		return t.success ? t.data.wearing : null;
	}
	inherited(e, t) {
		return this.#n(e, t).snapshot;
	}
	#n(e, t) {
		let n = e.messages.filter((e) => e.message_id < t && e.role === "assistant").sort((e, t) => t.message_id - e.message_id);
		for (let t of n) {
			let n = this.read({
				chat_id: e.chat_id,
				message_id: t.message_id,
				swipe_id: t.active_swipe_id
			});
			if (n !== null) return {
				snapshot: n,
				message_id: t.message_id
			};
		}
		return {
			snapshot: [],
			message_id: null
		};
	}
	async current(e) {
		let t = await this.#e.host.get_active_chat(), n = Ao(t, e);
		return (n === null ? null : this.read(n)) ?? this.inherited(t, e);
	}
	update(e) {
		return this.#e.host.get_active_chat().then(async (t) => {
			let n = Ao(t, e);
			if (n === null) throw Error(`Message ${String(e)} is not in the active chat`);
			let r = `${n.chat_id}:${String(e)}:${String(n.swipe_id)}`, i = this.#t.get(r);
			if (i !== void 0) return i;
			let a = this.#r(t, n).finally(() => this.#t.delete(r));
			return this.#t.set(r, a), a;
		});
	}
	async prepare_update(e, t) {
		return this.#i(await this.#e.host.get_active_chat(), e, t, null);
	}
	async request_before_reply(e) {
		let t = await this.#e.host.get_active_chat();
		return (await this.#i(t, {
			chat_id: t.chat_id,
			message_id: e,
			swipe_id: 0
		}, !0, "")).input;
	}
	async #r(e, t) {
		let n = await this.#i(e, t, !1, null);
		return n.apply(await this.#e.run(n.input, n.json_schema));
	}
	async #i(e, t, n, r) {
		let i = e.messages.find((e) => e.message_id === t.message_id), a = r ?? Jt(i?.swipes[t.swipe_id]?.content ?? ""), o = e.messages.filter((e) => e.message_id < t.message_id && !e.is_hidden && e.role !== "system"), s = o.findLast((e) => e.role === "user"), c = this.#n(e, t.message_id), l = c.snapshot, u = o.filter((e) => (c.message_id === null || e.message_id > c.message_id) && e !== s).slice(-8).map((e) => ({
			name: e.name,
			text: Oo(e)
		}));
		for (; u.reduce((e, t) => e + t.text.length, 0) > Do;) u.shift();
		let d = c.message_id === null ? null : Ao(e, c.message_id), f = d === null ? null : this.#e.host.read_story_status(d), p = this.#e.host.read_story_status(t), m = f === null || p === null || ko(f) === ko(p) ? null : {
			from: ko(f),
			to: ko(p)
		}, [h, { apply_scene_update: g, build_scene_update_input: _, characters_needing_outfit: v, parse_scene_update: y, scene_update_json_schema: b }] = await Promise.all([this.#e.library.load(t.chat_id), import("./chunks/scene_update-CTYgMYw9.js")]), x = v(a, l, h);
		return {
			input: _({
				earlier: u,
				user_message: s === void 0 ? null : Oo(s),
				reply: a,
				reply_shown_above: n,
				viewer: Xa(e),
				since: m
			}, l, h),
			json_schema: b(x.map((e) => e.id)),
			apply: async (e) => {
				let n = g(y(e), l, h, this.#e.new_id);
				for (let e of n.new_outfits) await this.#e.library.create_outfit(e, t.chat_id);
				for (let e of n.new_characters) await this.#e.library.create_character({
					...e,
					appearance: await this.#a(e.appearance, e.name)
				}, t);
				for (let e of n.appearance_additions) {
					let t = h.characters.find((t) => t.id === e.character_id)?.name ?? "", n = await this.#a(e.slots, t);
					(Object.keys(n).length > 0 || e.subject !== null) && await this.#e.library.add_appearance({
						...e,
						slots: n
					});
				}
				return await this.#o(t, n.wearing), n.wearing;
			}
		};
	}
	async #a(e, t) {
		let { character: n, ...r } = e;
		if (n === void 0) return r;
		let i = await this.#e.character_tags(n, t);
		return i.length === 0 ? r : {
			character: i,
			...r
		};
	}
	async check_character(e) {
		return {
			...e,
			appearance: await this.#a(e.appearance, "")
		};
	}
	async set_wearing(e, t) {
		let n = await this.#e.host.get_active_chat(), r = this.read(e) ?? this.inherited(n, e.message_id);
		await this.#o(e, [...r.filter((e) => e.character_id !== t.character_id), t]);
	}
	#o(e, t) {
		return this.#e.host.write_swipe_wardrobe(e, _.parse({
			schema_version: 1,
			wearing: t
		}));
	}
}, Mo = class {
	module_id = "world_info_overrides";
	requires = [];
	#e;
	#t;
	#n;
	#r = [];
	constructor(e, t, n) {
		this.#e = e, this.#t = t, this.#n = n;
	}
	start() {
		return this.#r = [this.#e.prevent_world_info_recursion(() => new Set(this.#t().no_recursion_books)), this.#e.inject_world_info_slims((e, t, n) => this.#t().slim_books.includes(e) ? this.#n.lookup(e, t, n) : null)], Promise.resolve();
	}
	stop() {
		for (let e of this.#r) e();
		return this.#r = [], Promise.resolve();
	}
}, No = "tavern_canvas", Po = 65536, Fo = 4096, Io = "tavern_canvas_settings", Lo = /* @__PURE__ */ new Set([
	"profiles",
	"workflows",
	"image_data",
	"vocabulary_data",
	"logs"
]), Ro = /* @__PURE__ */ new Set([
	"gateway",
	"vocabulary_update_channel",
	"storage_backed"
]), zo = /* @__PURE__ */ new Set([...Object.keys(A.shape), ...Ro]), Bo = new Set(Object.keys(ye.shape)), Vo = {
	schema_version: 1,
	active_namespace: "primary",
	locale: "auto",
	credential_storage_mode: "browser_device",
	active_provider_profile_id: null,
	global_concurrency: 4,
	auto_generation_enabled: !0,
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
		strip: ve,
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
		custom_prompt_templates: { ..._e }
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
		inspector_width: 320,
		inspector_collapsed: !1,
		optional_entry_enabled: !1,
		window_bounds: null
	}
}, Ho = class extends RangeError {
	byte_length;
	max_bytes;
	constructor(e, t) {
		super(`Serialized settings payload (${String(e)} bytes) exceeds the ${String(t)}-byte host limit`), this.name = "SettingsSizeLimitError", this.byte_length = e, this.max_bytes = t;
	}
};
function Uo(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Wo() {
	return structuredClone(Vo);
}
function Go(e) {
	return JSON.stringify(e);
}
function Ko(e) {
	try {
		let t = Go(e);
		return t === void 0 ? 0 : new TextEncoder().encode(t).length;
	} catch {
		return null;
	}
}
function qo(e) {
	let t = {
		schema_version: 1,
		storage_backed: !0,
		active_namespace: e.active_namespace,
		locale: e.locale,
		credential_storage_mode: e.credential_storage_mode,
		active_provider_profile_id: e.active_provider_profile_id,
		global_concurrency: e.global_concurrency,
		auto_generation_enabled: e.auto_generation_enabled,
		ui: structuredClone(e.ui)
	}, n = Ko(t);
	if (n === null || n > 4096) throw new Ho(n ?? 0, Fo);
	return t;
}
function Jo(e, t, n, r) {
	for (let i of Object.keys(e)) {
		if (t.has(i)) continue;
		let e = n === "" ? i : `${n}.${i}`, a = Lo.has(i) ? "disallowed_category" : "unknown_field";
		r.push({
			path: e,
			code: a
		});
	}
}
function Yo(e, t, n, r, i) {
	let a = e.safeParse(t);
	return a.success ? a.data : (i.push({
		path: r,
		code: "invalid_value"
	}), n);
}
function Xo(e, t, n, r, i) {
	if (!Uo(t)) return t !== void 0 && i.push({
		path: r,
		code: "invalid_value"
	}), structuredClone(n);
	Jo(t, new Set(Object.keys(e)), r, i);
	let a = {};
	for (let o of Object.keys(e)) {
		if (t[o] === void 0) {
			a[o] = structuredClone(n[o]);
			continue;
		}
		a[o] = Yo(e[o], t[o], structuredClone(n[o]), `${r}.${o}`, i);
	}
	return a;
}
function Zo(e, t) {
	let n = Vo.ui;
	return Uo(e) ? (Jo(e, Bo, "ui", t), Xo(ye.shape, e, n, "ui", t)) : (e !== void 0 && t.push({
		path: "ui",
		code: "invalid_value"
	}), structuredClone(n));
}
function Qo(e, t, n) {
	if (e === void 0) return Wo();
	let r = Ko(e);
	if (r === null || n && r > 65536) return t.push({
		path: No,
		code: r === null ? "invalid_value" : "serialized_size_exceeded"
	}), Wo();
	if (!Uo(e)) return t.push({
		path: No,
		code: "invalid_value"
	}), Wo();
	Jo(e, zo, "", t);
	let i = Vo;
	return {
		schema_version: Yo(A.shape.schema_version, e.schema_version, i.schema_version, "schema_version", t),
		active_namespace: Yo(A.shape.active_namespace, e.active_namespace, i.active_namespace, "active_namespace", t),
		locale: Yo(A.shape.locale, e.locale, i.locale, "locale", t),
		credential_storage_mode: Yo(be, e.credential_storage_mode, i.credential_storage_mode, "credential_storage_mode", t),
		active_provider_profile_id: Yo(A.shape.active_provider_profile_id, e.active_provider_profile_id, i.active_provider_profile_id, "active_provider_profile_id", t),
		global_concurrency: Yo(A.shape.global_concurrency, e.global_concurrency, i.global_concurrency, "global_concurrency", t),
		auto_generation_enabled: Yo(A.shape.auto_generation_enabled, e.auto_generation_enabled, i.auto_generation_enabled, "auto_generation_enabled", t),
		vocabulary_remote: Xo(xe.shape, e.vocabulary_remote, i.vocabulary_remote, "vocabulary_remote", t),
		illustration: Xo(he.shape, e.illustration, i.illustration, "illustration", t),
		translation: Xo(fe.shape, e.translation, i.translation, "translation", t),
		world_info_overrides: Xo(pe.shape, e.world_info_overrides, i.world_info_overrides, "world_info_overrides", t),
		ui: Zo(e.ui, t)
	};
}
function $o(e) {
	let t = Ko(e);
	if (t === null || t > 65536) throw new Ho(t ?? 0, Po);
}
function es(e, t = {}) {
	let { extension_settings: n, save_settings: r, scheduler: i } = e, a = t.database ?? null, o = a === null ? null : new ue(a), s = [], c = n[No], l = Uo(c) && c.storage_backed === !0, u = Qo(c, s, o === null);
	n[No] = o === null ? u : qo(u);
	let d = !1, f = !1, p = Promise.resolve();
	function m(e) {
		if (o === null) return;
		let t = structuredClone(e);
		p = p.catch(() => void 0).then(async () => {
			await o.upsert(e.active_namespace, Io, t);
		});
	}
	async function h() {
		await p.catch(() => void 0), d && (d = !1, await r());
	}
	function g() {
		f || (f = !0, i.schedule(async () => {
			f = !1, await h();
		}));
	}
	function _(e) {
		if (o !== null) {
			let t = qo(e);
			$o(t), u = e, n[No] = t, m(e);
		} else $o(e), u = e, n[No] = u;
		return d = !0, g(), u;
	}
	async function v(e) {
		if (o === null) return u;
		let t = await o.get(u.active_namespace, Io);
		return t === null ? (e && (await o.upsert(u.active_namespace, Io, structuredClone(u)), n[No] = qo(u), !l && c !== void 0 && (d = !0, g())), u) : (u = Qo(t.payload, [], !1), n[No] = qo(u), u);
	}
	return {
		diagnostics: s,
		get_settings() {
			return u;
		},
		update_settings(e) {
			let t = {
				...u,
				...e
			};
			return _(A.parse(t));
		},
		replace_settings(e) {
			return _(A.parse(e));
		},
		hydrate: () => v(!0),
		reload_from_storage: () => v(!1),
		flush: h,
		async stop() {
			await h();
		}
	};
}
//#endregion
//#region src/transport/transport_selector.ts
var ts = class extends V {
	constructor(e, t) {
		super("configuration", e, t), this.name = "TransportConfigurationError";
	}
};
function ns(e) {
	let t = rs(e.direct_cloud);
	if (t !== null) return t;
	if (e.direct_provider_base_url !== null) return {
		kind: "local_direct",
		endpoint: is(e.direct_provider_base_url)
	};
	throw new ts("No provider transport is available");
}
function rs(e) {
	if (e === null || Pn(e.provider_id) === null) return null;
	if (e.credential_reference === null) throw new ts("This provider needs a stored credential before it can be called directly; set one on the active profile");
	if (!e.secrets_readable) throw new ts("This host cannot reveal stored credentials, so a direct provider call is impossible; switch the credential storage to this device");
	return {
		kind: "direct_cloud",
		provider_id: e.provider_id,
		credential_reference: e.credential_reference
	};
}
function is(e) {
	try {
		return ie(e);
	} catch (e) {
		throw new ts("Transport endpoint is invalid", { cause: e });
	}
}
//#endregion
//#region src/bootstrap/capabilities/_records.ts
function G(e) {
	return typeof e != "object" || !e || Array.isArray(e) ? {} : e;
}
function K(e) {
	return G(e.payload);
}
function q(e, t, n) {
	let r = e[t];
	return typeof r == "string" ? r : n;
}
function as(e, t) {
	let n = e[t];
	return typeof n == "string" ? n : null;
}
function os(e, t, n) {
	let r = e[t];
	return typeof r == "number" && Number.isFinite(r) ? r : n;
}
function ss(e, t) {
	let n = e[t];
	return Array.isArray(n) ? n : [];
}
function J(e, t = /* @__PURE__ */ new Set()) {
	if (e === null || typeof e == "string" || typeof e == "boolean") return e;
	if (typeof e == "number") return Number.isFinite(e) ? e : null;
	if (typeof e != "object") return null;
	if (t.has(e)) throw TypeError("Record payload contains a cycle");
	let n = new Set(t).add(e);
	if (Array.isArray(e)) return e.map((e) => J(e, n));
	let r = {};
	for (let [t, i] of Object.entries(e)) i !== void 0 && (r[t] = J(i, n));
	return r;
}
var cs = class {
	#e = /* @__PURE__ */ new Set();
	subscribe(e) {
		return this.#e.add(e), () => {
			this.#e.delete(e);
		};
	}
	emit(e) {
		for (let t of [...this.#e]) t(e);
	}
}, ls = /^data:(image\/(?:png|jpeg|webp));base64,/iu;
function us(e) {
	let t = e.indexOf(","), n = t === -1 ? e : e.slice(t + 1);
	return Uint8Array.from(atob(n), (e) => e.charCodeAt(0));
}
function ds(e) {
	let t = ls.exec(e);
	if (t === null) return null;
	let n = t[1]?.toLowerCase();
	return {
		bytes: us(e),
		media_type: n
	};
}
//#endregion
//#region src/bootstrap/capability_resolution.ts
function fs(e) {
	return {
		status: "available",
		value: e
	};
}
function Y(e) {
	return {
		status: "unavailable",
		reason: e
	};
}
function X(e) {
	try {
		return fs(e());
	} catch (e) {
		return Y(ps(e));
	}
}
function ps(e) {
	return e instanceof Error && e.message.trim() !== "" ? e.message : "Capability construction failed";
}
function ms(e, t) {
	return {
		capability_id: e,
		status: t.status,
		reason: t.status === "unavailable" ? t.reason : null
	};
}
var hs = "capability_unavailable";
function Z(e) {
	let t = Error(e);
	return Object.defineProperty(t, "code", { value: hs }), t;
}
//#endregion
//#region src/bootstrap/capabilities/assets_capability.ts
var gs = [
	"character",
	"outfit",
	"lora",
	"vibe",
	"workflow",
	"prompt_tag",
	"creation",
	"opening"
], _s = [
	{
		data_url_key: "reference_image",
		sha256_key: "reference_image_sha256"
	},
	{
		data_url_key: "preview_image",
		sha256_key: "preview_image_sha256"
	},
	{
		data_url_key: "image",
		sha256_key: "image_sha256"
	}
], vs = [
	"image_records",
	"image_blobs",
	"image_thumbnails"
];
function ys(e, t) {
	switch (t) {
		case "character": return e.character_profiles;
		case "vibe": return e.novelai_vibes;
		case "workflow": return e.comfy_workflows;
		case "outfit": return e.outfit_profiles;
		case "lora": return e.lora_profiles;
		case "prompt_tag": return e.prompt_tag_presets;
		case "creation": return e.creation_records;
		case "opening": return e.opening_records;
	}
}
function bs(e, t, n) {
	let r = K(e);
	return {
		id: e.id,
		category: t,
		record_key: e.record_key,
		display_name: q(r, "display_name", e.id),
		updated_at: e.updated_at,
		payload: n === void 0 ? r : {
			...r,
			...n
		}
	};
}
function xs(e, t) {
	let n = os(K(e), "order", 2 ** 53 - 1), r = os(K(t), "order", 2 ** 53 - 1);
	return n === r ? e.id < t.id ? -1 : +(e.id > t.id) : n - r;
}
function Ss(e, t) {
	let n = new Set(t), r = t.filter((t) => e.includes(t));
	if (r.length === 0) return e;
	let i = 0;
	return e.map((e) => {
		if (!n.has(e)) return e;
		let t = r[i];
		return i += 1, t ?? e;
	});
}
function Cs(e) {
	let t = [];
	for (let { sha256_key: n } of _s) {
		let r = e[n];
		typeof r == "string" && r.length === 64 && t.push(r);
	}
	return t;
}
function ws(e) {
	let t = new cs(), n = e.new_id ?? (() => crypto.randomUUID()), r = e.database ?? null;
	async function i(t, n) {
		if (r === null) throw Z("IndexedDB is required to store reference image blobs");
		let i = new ce(r), a = await ut(r, vs, (e) => dt(e, i, t, n));
		return e.on_storage_mutated?.(), a.sha256;
	}
	async function a(e) {
		if (r === null) return;
		let t = new ce(r);
		await ut(r, ["image_blobs"], async (n) => {
			let r = await t.get(e, n);
			r !== null && await t.put({
				...r,
				ref_count: r.ref_count + 1
			}, n);
		});
	}
	async function o(t) {
		if (r === null || t.length === 0) return;
		let n = new ce(r);
		await ut(r, vs, async (e) => {
			for (let r of t) await ht(e, n, r).catch(() => !1);
		}), e.on_storage_mutated?.();
	}
	async function s(e, t) {
		let n = { ...e };
		if (r === null) return n;
		let a = [];
		for (let { data_url_key: e, sha256_key: r } of _s) {
			let o = t !== null && typeof t[r] == "string" ? t[r] : null, s = n[e], c = typeof s == "string" ? ds(s) : null;
			if (c !== null) try {
				let t = await i(c.bytes, c.media_type);
				n[r] = t, Reflect.deleteProperty(n, e), o !== null && o !== t && a.push(o);
			} catch {}
			else {
				let e = typeof n[r] == "string" ? n[r] : null;
				o !== null && e !== o && a.push(o);
			}
		}
		return a.length > 0 && await o(a), n;
	}
	async function c(t) {
		let n = await e.repositories.novelai_vibe_encodings.list(t).catch(() => []), r = /* @__PURE__ */ new Map();
		for (let e of n) {
			let t = r.get(e.image_sha256) ?? /* @__PURE__ */ new Set();
			t.add(e.model_id), r.set(e.image_sha256, t);
		}
		let i = /* @__PURE__ */ new Map();
		for (let [e, t] of r) i.set(e, [...t].sort());
		return i;
	}
	async function l(t) {
		let n = e.namespace(), r = [...await ys(e.repositories, t).list(n)].sort(xs);
		if (t !== "vibe") return r.map((e) => bs(e, t));
		let i = await c(n);
		return r.map((e) => {
			let n = K(e), r = typeof n.image_sha256 == "string" ? n.image_sha256 : null;
			return bs(e, t, { cached_models: r === null ? [] : i.get(r) ?? [] });
		});
	}
	async function u(n, r) {
		let i = ys(e.repositories, n), a = e.namespace(), s = await i.get(a, r);
		await i.delete(a, r), s !== null && await o(Cs(K(s))), t.emit({
			type: "asset_removed",
			category: n,
			asset_id: r
		});
	}
	return {
		async load() {
			let e = await Promise.all(gs.map(async (e) => [e, await l(e)]));
			return Object.fromEntries(e);
		},
		load_category: l,
		subscribe: (e) => t.subscribe(e),
		async save(n, r) {
			let i = ys(e.repositories, n), a = e.namespace(), o = await i.get(a, r.id), c = e.now(), l = o === null ? Math.max(-1, ...(await i.list(a)).map((e) => os(K(e), "order", -1))) + 1 : os(K(o), "order", 2 ** 53 - 1), u = await s(r.payload, o === null ? null : K(o)), d = {
				schema_version: 1,
				id: r.id,
				namespace: a,
				record_key: `${a}:${r.id}`,
				created_at: o?.created_at ?? c,
				updated_at: c,
				payload: J({
					...u,
					display_name: r.display_name,
					...l === 2 ** 53 - 1 ? {} : { order: l }
				})
			};
			await i.put(a, d);
			let f = bs(d, n);
			return t.emit({
				type: "asset_upserted",
				asset: f
			}), f;
		},
		async duplicate(r, i, o) {
			let s = ys(e.repositories, r), c = e.namespace(), l = await s.get(c, i);
			if (l === null) throw Z(`Asset ${r}/${i} no longer exists`);
			let u = K(l), d = q(u, "display_name", l.id), f = o !== void 0 && o.trim().length > 0 ? o.trim() : `${d} (Copy)`, p = await s.list(c), m = Math.max(-1, ...p.map((e) => os(K(e), "order", -1))) + 1;
			for (let e of Cs(u)) await a(e);
			let h = n(), g = e.now(), _ = {
				schema_version: 1,
				id: h,
				namespace: c,
				record_key: `${c}:${h}`,
				created_at: g,
				updated_at: g,
				payload: J({
					...u,
					display_name: f,
					order: m
				})
			};
			await s.put(c, _);
			let v = bs(_, r);
			return t.emit({
				type: "asset_upserted",
				asset: v
			}), v;
		},
		remove: u,
		async bulk_remove(e, t) {
			for (let n of t) await u(e, n);
		},
		async reorder(t, n) {
			let r = ys(e.repositories, t), i = e.namespace(), a = [...await r.list(i)].sort(xs), o = new Map(a.map((e) => [e.id, e])), s = Ss(a.map((e) => e.id), n), c = e.now();
			for (let [e, t] of s.entries()) {
				let n = o.get(t);
				if (n === void 0 || os(K(n), "order", -1) === e) continue;
				let a = {
					...n,
					updated_at: c,
					payload: J({
						...K(n),
						order: e
					})
				};
				await r.put(i, a);
			}
		},
		store_blob: i,
		async read_blob(e) {
			return r === null ? null : yt(r, e);
		}
	};
}
//#endregion
//#region src/bootstrap/capabilities/diagnostics_capability.ts
var Ts = 500, Es = class {
	#e = [];
	#t = new cs();
	#n = 0;
	get entries() {
		return this.#e;
	}
	subscribe(e) {
		return this.#t.subscribe(e);
	}
	emit_snapshot(e) {
		this.#t.emit({
			type: "snapshot_updated",
			snapshot: e
		});
	}
	append(e) {
		this.#n += 1;
		let t = {
			...e,
			event_id: `timeline-${String(this.#n)}`,
			occurred_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		this.#e.push(t), this.#e.length > Ts && this.#e.shift(), this.#t.emit({
			type: "timeline_entry_appended",
			entry: t
		});
	}
	observe_jobs(e) {
		return e.subscribe((e) => {
			this.append({
				event_code: `generation.${e.state}`,
				module_id: "generation",
				generation_anchor: e.generation_anchor,
				request_id: e.request_id,
				job_id: e.job_id,
				provider_id: e.provider_id,
				error_code: e.error?.code ?? null
			});
		});
	}
};
function Ds(e) {
	return e === null ? {} : {
		schema_version: e.schema_version,
		locale: e.locale,
		global_concurrency: e.global_concurrency,
		auto_generation_enabled: e.auto_generation_enabled,
		ui: e.ui
	};
}
function Os(e) {
	async function t() {
		try {
			return await e.estimate_storage();
		} catch {
			return;
		}
	}
	async function n() {
		let n = await t();
		return {
			capability_matrix: e.capability_matrix,
			helper_version: e.helper_version,
			storage_usage_bytes: n?.usage ?? null,
			storage_quota_bytes: n?.quota ?? null
		};
	}
	return {
		load: n,
		async refresh() {
			let t = await n();
			return e.timeline.emit_snapshot(t), t;
		},
		subscribe: (t) => e.timeline.subscribe(t),
		load_timeline: () => Promise.resolve(e.timeline.entries),
		export_support_bundle() {
			let t = e.timeline.entries, n = [...new Set(t.flatMap((e) => e.error_code === null ? [] : [e.error_code]))];
			return Promise.resolve({
				version: e.extension_version,
				capability_matrix: e.capability_matrix,
				redacted_settings: {
					...Ds(e.settings()),
					capability_resolutions: e.resolutions()
				},
				error_codes: n,
				timeline: t
			});
		}
	};
}
//#endregion
//#region src/bootstrap/capabilities/gallery_capability.ts
function ks(e) {
	switch (e.media_type) {
		case "image/png":
		case "image/jpeg":
		case "image/webp": return e.media_type;
		case "video/mp4": return null;
	}
}
function As(e) {
	let t = ks(e);
	if (t === null) return null;
	let n = D.parse(e.provider_id), r = e.detached_from_message, i = e.corrupted, a = r || i || e.quarantined, o = e.generation_metadata;
	return {
		id: e.id,
		provider_id: n,
		source_chat_id: e.source_message?.chat_id ?? null,
		source_message_id: e.source_message === null ? null : Number.parseInt(e.source_message.message_id, 10),
		media_type: t,
		width: e.width ?? null,
		height: e.height ?? null,
		pinned: e.pinned,
		quarantined: a,
		detached_from_message: r,
		corrupted: i,
		note: e.note ?? "",
		tags: e.tags ?? [],
		positive_prompt: o?.positive_prompt ?? e.generation_parameters.scene_description,
		negative_prompt: o?.negative_prompt ?? e.generation_parameters.negative_constraints ?? null,
		model_id: o?.model_id ?? null,
		seed: o?.seed === void 0 ? null : String(o.seed),
		steps: o?.steps ?? null,
		cfg_scale: o?.cfg_scale ?? null,
		sampler: o?.sampler ?? null,
		created_at: e.created_at
	};
}
function js(e) {
	if (e == null) return;
	let t = e.trim();
	if (!/^\d+$/u.test(t)) return;
	let n = Number.parseInt(t, 10);
	return Number.isSafeInteger(n) && n >= 0 ? n : void 0;
}
function Ms(e) {
	let t = js(e.seed);
	return {
		...e.note === void 0 ? {} : { note: e.note },
		...e.tags === void 0 ? {} : { tags: [...e.tags] },
		...typeof e.positive_prompt == "string" ? { positive_prompt: e.positive_prompt } : {},
		...typeof e.negative_prompt == "string" ? { negative_prompt: e.negative_prompt } : {},
		...typeof e.model_id == "string" && e.model_id.trim().length > 0 ? { model_id: e.model_id.trim() } : {},
		...t === void 0 ? {} : { seed: t },
		...typeof e.steps == "number" ? { steps: e.steps } : {},
		...typeof e.cfg_scale == "number" ? { cfg_scale: e.cfg_scale } : {},
		...typeof e.sampler == "string" && e.sampler.trim().length > 0 ? { sampler: e.sampler.trim() } : {}
	};
}
function Ns(e) {
	let t = new cs(), n = e.new_id ?? (() => crypto.randomUUID());
	e.external_upserts?.subscribe((e) => {
		let n = As(e);
		n !== null && t.emit({
			type: "record_upserted",
			record: n
		});
	});
	async function r(t) {
		let n = await e.repository.get(e.namespace(), t);
		if (n === null) throw Z(`Gallery record ${t} no longer exists`);
		return n;
	}
	async function i(n) {
		await e.repository.put(e.namespace(), n);
		let r = As(n);
		if (r === null) throw Z(`Gallery record ${n.id} is not an image`);
		return t.emit({
			type: "record_upserted",
			record: r
		}), r;
	}
	async function a(n) {
		await gt(e.database, e.namespace(), n), t.emit({
			type: "record_removed",
			record_id: n
		}), e.on_storage_mutated?.();
	}
	return {
		async load() {
			return (await e.repository.list(e.namespace())).flatMap((e) => {
				let t = As(e);
				return t === null ? [] : [t];
			});
		},
		subscribe: (e) => t.subscribe(e),
		async read_bytes(t) {
			let n = await r(t), i = await yt(e.database, n.sha256);
			if (i === null) throw Z(`Gallery record ${t} has no stored bytes; the blob was evicted`);
			return i;
		},
		async read_thumbnail(t) {
			let n = await r(t), a = await ft(e.database, n.sha256);
			if (a !== null && n.width !== void 0) return a.bytes;
			let o = await yt(e.database, n.sha256);
			if (o === null) throw Z(`Gallery record ${t} has no stored bytes; the blob was evicted`);
			let s = n.width === void 0 ? pt(o) : null;
			if (s !== null && await i({
				...n,
				...s
			}), a !== null) return a.bytes;
			let c = await e.make_thumbnail(o, n.media_type);
			return await _t(e.database, n.sha256, c, "image/webp"), c;
		},
		async pin(t, n) {
			await i({
				...await r(t),
				pinned: n,
				updated_at: e.now()
			});
		},
		async detach_from_message(n) {
			let r = As(await vt(e.database, e.namespace(), n, e.now()));
			r !== null && t.emit({
				type: "record_upserted",
				record: r
			});
		},
		async reveal_source(t) {
			let n = (await r(t)).source_message;
			return n === null || e.reveal_message === null ? "not_found" : e.reveal_message(n.chat_id, Number.parseInt(n.message_id, 10));
		},
		delete_record: a,
		async bulk_delete(e) {
			for (let t of e) await a(t);
		},
		async import_image(r) {
			let i = n(), a = e.now(), o = js(r.seed), s = {
				...typeof r.positive_prompt == "string" ? { positive_prompt: r.positive_prompt } : {},
				...typeof r.negative_prompt == "string" ? { negative_prompt: r.negative_prompt } : {},
				...typeof r.model_id == "string" && r.model_id.trim().length > 0 ? { model_id: r.model_id.trim() } : {},
				...o === void 0 ? {} : { seed: o },
				...typeof r.steps == "number" ? { steps: r.steps } : {},
				...typeof r.cfg_scale == "number" ? { cfg_scale: r.cfg_scale } : {},
				...typeof r.sampler == "string" && r.sampler.trim().length > 0 ? { sampler: r.sampler.trim() } : {}
			}, c = As(await mt(e.database, e.namespace(), {
				id: i,
				bytes: r.bytes,
				claimed_media_type: r.media_type,
				created_at: a,
				metadata: {
					provider_id: r.provider_id ?? "novelai",
					source_message: null,
					generation_parameters: {
						generation_anchor: h.parse("0".repeat(64)),
						scene_description: typeof r.positive_prompt == "string" && r.positive_prompt.trim().length > 0 ? r.positive_prompt.trim() : "imported image"
					},
					...r.note === void 0 ? {} : { note: r.note },
					...r.tags === void 0 ? {} : { tags: [...new Set(r.tags)] },
					...Object.keys(s).length > 0 ? { generation_metadata: s } : {}
				}
			}));
			if (c === null) throw Z(`Imported file ${i} is not a supported image`);
			return t.emit({
				type: "record_upserted",
				record: c
			}), e.on_storage_mutated?.(), c;
		},
		async update_metadata(n, r) {
			let i = As(await xt(e.database, e.namespace(), n, Ms(r), e.now()));
			if (i === null) throw Z(`Gallery record ${n} is not an image`);
			return t.emit({
				type: "record_upserted",
				record: i
			}), i;
		}
	};
}
//#endregion
//#region src/bootstrap/capabilities/generation_capability.ts
function Ps(e) {
	return e.image_count ?? 1;
}
function Fs(e) {
	return {
		job_id: e.job_id,
		request_id: e.request_id,
		provider_id: D.parse(e.provider_id),
		state: e.state,
		image_count: Ps(e.arguments),
		completed_image_ids: e.image_ids,
		error: e.error,
		submitted_at: e.created_at
	};
}
function Is(e) {
	return {
		job_id: e.id,
		request_id: e.request_id,
		provider_id: D.parse(e.provider_id),
		state: e.state,
		image_count: e.arguments.image_count ?? 1,
		completed_image_ids: e.image_ids,
		error: e.error,
		submitted_at: e.created_at
	};
}
var Ls = /* @__PURE__ */ new Set([
	"queued",
	"preparing",
	"submitting",
	"running"
]);
async function Rs(e, t, n) {
	for (let r of await e.list(t)) Ls.has(r.state) && await e.put(t, {
		...r,
		state: "failed",
		error: {
			code: "interrupted",
			retryable: !1
		},
		updated_at: n
	});
}
function zs(e) {
	let t = new cs(), n = /* @__PURE__ */ new Map();
	e.queue.subscribe((e) => {
		t.emit({
			type: "job_updated",
			job: Fs(e)
		});
	});
	async function r(t) {
		let r = e.prepare_request === void 0 ? t : await e.prepare_request(t), i = await e.origin.resolve(), a = await fo({
			queue: e.queue,
			plans: e.plans
		}, {
			...i,
			scene_description: r.prompt
		}, r);
		return n.set(a.job_id, r), Fs(a);
	}
	return {
		async load() {
			return (await e.jobs.list(e.namespace())).map(Is);
		},
		subscribe: (e) => t.subscribe(e),
		submit: (e) => r(e.request),
		async cancel(t) {
			return Fs(await mo({
				queue: e.queue,
				plans: e.plans
			}, t));
		},
		retry(t) {
			let i = n.get(t);
			if (i === void 0) throw Z(`Generation job ${t} was not submitted in this session, so its request cannot be replayed`);
			return r({
				...i,
				request_id: e.new_request_id()
			});
		},
		async dismiss(n) {
			for (let r of n) {
				let n = await e.jobs.get(e.namespace(), r);
				(n?.state === "failed" || n?.state === "cancelled") && (await e.jobs.delete(e.namespace(), r), t.emit({
					type: "job_removed",
					job_id: r
				}));
			}
		}
	};
}
//#endregion
//#region src/bootstrap/capabilities/generation_context.ts
var Bs = "inkwell:library";
function Vs(r) {
	return Un.parse({
		schema_version: 1,
		chat_id: r.chat_id,
		active_swipes: r.messages.map((e) => ({
			message_id: e.message_id,
			swipe_id: e.active_swipe_id
		})),
		messages: r.messages.map((r) => ({
			message_id: r.message_id,
			role: r.role,
			content_sha256: e(n(t(r.swipes.find((e) => e.swipe_id === r.active_swipe_id)?.content ?? ""))),
			swipe_id: r.active_swipe_id
		}))
	});
}
var Hs = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = t;
	}
	async resolve() {
		if (this.#e.get_active_chat_id() === null) return this.#n();
		let e = await this.#e.get_active_chat(), t = kn(Vs(e), this.#t), n = e.messages.at(-1);
		return {
			chat_id: e.chat_id,
			requested_swipe_id: n?.active_swipe_id ?? 0,
			generation_anchor: t.generation_anchor,
			source_anchor: t.source_anchor
		};
	}
	#n() {
		let e = kn(Un.parse({
			schema_version: 1,
			chat_id: Bs,
			active_swipes: [],
			messages: []
		}), this.#t);
		return {
			chat_id: Bs,
			requested_swipe_id: 0,
			generation_anchor: e.generation_anchor,
			source_anchor: e.source_anchor
		};
	}
}, Us = 3e4, Ws = 12e4, Gs = 3e4;
function Ks(e) {
	return {
		load: async () => (await e()).list_models(),
		get_account: async () => (await e()).get_account(AbortSignal.timeout(Us)),
		refresh_models: async () => (await e()).refresh_models(AbortSignal.timeout(Ws)),
		estimate_cost: async (t) => (await e()).estimate_cost(t, AbortSignal.timeout(Gs))
	};
}
//#endregion
//#region src/modules/comfyui/editor_workflow.ts
var qs = class extends Error {
	constructor(e) {
		super(e), this.name = "WorkflowConversionError";
	}
}, Js = /* @__PURE__ */ new Set([
	"Note",
	"MarkdownNote",
	"Reroute",
	"PrimitiveNode"
]), Ys = 2, Xs = 4, Zs = /* @__PURE__ */ new Set([
	"INT",
	"FLOAT",
	"STRING",
	"BOOLEAN",
	"COMBO"
]);
function Qs(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function $s(e) {
	let t = Qs(e) ? e.input : null;
	return Qs(t) ? [t.required, t.optional].flatMap((e) => Qs(e) ? Object.entries(e).flatMap(([e, t]) => Array.isArray(t) ? [[e, t]] : []) : []) : [];
}
function ec(e) {
	let [t] = e;
	return Array.isArray(t) || typeof t == "string" && Zs.has(t);
}
function tc(e, t) {
	let [n, r] = t, i = Qs(r) && r.control_after_generate === !0 || n === "INT" && (e === "seed" || e === "noise_seed"), a = Qs(r) && r.image_upload === !0;
	return +!!i + +!!a;
}
function nc(e, t) {
	if (!Qs(e) || !Array.isArray(e.nodes) || !Array.isArray(e.links)) throw new qs("The file is not a ComfyUI editor workflow");
	let n = Qs(e.definitions) ? e.definitions : null;
	if (Array.isArray(n?.subgraphs) && n.subgraphs.length > 0) throw new qs("The workflow contains subgraphs; save it with Export (API) in ComfyUI instead");
	let r = new Map(e.nodes.map((e) => [String(e.id), e])), i = new Map(e.links.map((e) => [e[0], e])), a = (e, t = 0) => {
		let n = e === null ? void 0 : i.get(e), o = n === void 0 ? void 0 : r.get(String(n[1]));
		if (n === void 0 || o === void 0 || t > 32) return { kind: "none" };
		if (o.type === "PrimitiveNode") {
			let e = o.widgets_values;
			return {
				kind: "value",
				value: Array.isArray(e) ? e[0] : void 0
			};
		}
		if (o.type === "Reroute") return a(o.inputs?.[0]?.link ?? null, t + 1);
		if (o.mode === Ys) return { kind: "none" };
		if (o.mode === Xs) {
			let e = o.inputs?.find((e) => e.link !== null && e.type === n[5]);
			return a(e?.link ?? null, t + 1);
		}
		return {
			kind: "link",
			node_id: String(o.id),
			slot: n[2]
		};
	}, o = /* @__PURE__ */ new Set(), s = {};
	for (let [e, n] of r) {
		if (Js.has(n.type) || n.mode === Ys || n.mode === Xs) continue;
		let r = t.get(n.type);
		if (r === void 0) {
			[...i.values()].some((t) => String(t[1]) === e) && o.add(n.type);
			continue;
		}
		let c = n.widgets_values ?? [], l = 0, u = {};
		for (let [e, t] of $s(r)) {
			let r = ec(t), i = n.inputs?.find((t) => t.name === e)?.link ?? null, o;
			if (Array.isArray(c) ? (o = r ? c[l] : void 0, r && (l += 1 + tc(e, t))) : o = c[e], i !== null) {
				let t = a(i);
				t.kind === "link" ? u[e] = [t.node_id, t.slot] : t.kind === "value" ? u[e] = t.value : r && o !== void 0 && (u[e] = o);
			} else r && o !== void 0 && (u[e] = o);
		}
		s[e] = {
			class_type: n.type,
			inputs: u,
			_meta: { title: n.title ?? n.type }
		};
	}
	if (o.size > 0) throw new qs(`The server does not have these node types: ${[...o].join(", ")}`);
	if (Object.keys(s).length === 0) throw new qs("The workflow has no nodes the server can run");
	return s;
}
function rc(e) {
	return !Qs(e) || !Array.isArray(e.nodes) ? [] : [...new Set(e.nodes.map((e) => e.type).filter((e) => typeof e == "string" && !Js.has(e)))];
}
function ic(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function ac(e) {
	return `/api/userdata/${encodeURIComponent(`workflows/${e}`)}`;
}
function oc(e) {
	if (ic(e) && Array.isArray(e.nodes) && Array.isArray(e.links)) return "editor";
	try {
		return dn(JSON.stringify(e)), "api";
	} catch (e) {
		if (e instanceof mn) return "unreadable";
		throw e;
	}
}
async function sc(e) {
	let t = await e("/api/userdata?dir=workflows&recurse=true&split=false");
	if (!Array.isArray(t)) throw Error("ComfyUI returned an invalid workflow list");
	let n = t.filter((e) => typeof e == "string" && e.toLowerCase().endsWith(".json")).map((e) => e.replaceAll("\\", "/")).sort((e, t) => e.localeCompare(t)).slice(0, 200);
	return Promise.all(n.map(async (t) => {
		try {
			return {
				path: t,
				format: oc(await e(ac(t)))
			};
		} catch {
			return {
				path: t,
				format: "unreadable"
			};
		}
	}));
}
async function cc(e, t) {
	let n = await e(ac(t));
	if (oc(n) !== "editor") {
		let e = JSON.stringify(n, null, 2);
		return dn(e), e;
	}
	let r = /* @__PURE__ */ new Map();
	for (let t of rc(n)) {
		let n = await e(`/object_info/${encodeURIComponent(t)}`);
		ic(n) && n[t] !== void 0 && r.set(t, n[t]);
	}
	return JSON.stringify(nc(n, r), null, 2);
}
//#endregion
//#region src/transport/browser_fetch.ts
async function lc(e, t, n, r) {
	let i;
	try {
		i = await e(t, {
			...n,
			cache: "no-store",
			credentials: "omit",
			redirect: "error"
		});
	} catch (e) {
		throw n.signal?.aborted ? new DOMException("Provider request was aborted", "AbortError") : new an({ cause: e });
	}
	let a = Number(i.headers.get("content-length"));
	if (Number.isFinite(a) && a > r) {
		if (i.body !== null) try {
			await i.body.cancel();
		} catch {}
		throw new V("malformed_response", "Provider response exceeds the byte limit");
	}
	let o = await uc(i.body, r, n.signal);
	return {
		status: i.status,
		headers: Object.fromEntries(i.headers.entries()),
		body: o
	};
}
async function uc(e, t, n) {
	if (e === null) return /* @__PURE__ */ new Uint8Array();
	let r = e.getReader(), i = [], a = 0, o = !1;
	try {
		for (;;) {
			if (n?.aborted === !0) throw new DOMException("Provider request was aborted", "AbortError");
			let { done: e, value: s } = await r.read();
			if (e) {
				o = !0;
				break;
			}
			if (a += s.byteLength, a > t) throw new V("malformed_response", "Provider response exceeds the byte limit");
			i.push(s);
		}
	} catch (e) {
		throw n?.aborted === !0 ? new DOMException("Provider request was aborted", "AbortError") : e instanceof V ? e : new an({ cause: e });
	} finally {
		if (!o) try {
			await r.cancel();
		} catch {}
		r.releaseLock();
	}
	let s = new Uint8Array(a), c = 0;
	for (let e of i) s.set(e, c), c += e.byteLength;
	return s;
}
//#endregion
//#region src/transport/provider_operations.ts
function dc(e) {
	try {
		if (!pc(e)) throw hc("Provider operation is invalid");
		let { route: t, method: n, body: r, max_request_bytes: i, content_type: a, accept: o, max_response_bytes: s, signal: c } = e, l = r === void 0 ? i === void 0 : typeof i == "number" && Number.isSafeInteger(i) && i > 0 && i <= 2e8;
		if (typeof t != "string" || n !== "GET" && n !== "POST" && n !== "DELETE" || r !== void 0 && !(r instanceof Uint8Array) || r !== void 0 && r instanceof Uint8Array && typeof i == "number" && r.byteLength > i || !l || !mc(a) || !mc(o) || typeof s != "number" || !Number.isSafeInteger(s) || s <= 0 || !(c instanceof AbortSignal) || c.aborted) throw hc("Provider operation is invalid");
		if (rn(t), r === void 0) return {
			route: t,
			method: n,
			...a === void 0 ? {} : { content_type: a },
			...o === void 0 ? {} : { accept: o },
			max_response_bytes: s,
			signal: c
		};
		if (!(r instanceof Uint8Array) || typeof i != "number") throw hc("Provider operation is invalid");
		return {
			route: t,
			method: n,
			body: r,
			max_request_bytes: i,
			...a === void 0 ? {} : { content_type: a },
			...o === void 0 ? {} : { accept: o },
			max_response_bytes: s,
			signal: c
		};
	} catch (e) {
		throw e instanceof V ? e : hc("Provider operation is invalid", e);
	}
}
function fc(e) {
	try {
		if (!pc(e)) throw hc("Remote provider asset operation is invalid");
		let { url: t, allowed_origins: n, max_bytes: r, signal: i } = e;
		if (typeof t != "string" || !Array.isArray(n) || n.length === 0 || !n.every((e) => typeof e == "string") || typeof r != "number" || !Number.isSafeInteger(r) || r <= 0 || !(i instanceof AbortSignal) || i.aborted) throw hc("Remote provider asset operation is invalid");
		let a = new URL(t), o = n.map(ie);
		if (a.protocol !== "https:" || a.username.length > 0 || a.password.length > 0 || a.hash.length > 0 || !o.includes(a.origin)) throw hc("Remote provider asset URL is not allowlisted");
		return {
			url: a.href,
			allowed_origins: Object.freeze(o),
			max_bytes: r,
			signal: i
		};
	} catch (e) {
		throw e instanceof V ? e : hc("Remote provider asset operation is invalid", e);
	}
}
function pc(e) {
	if (typeof e != "object" || !e) return !1;
	try {
		let t = Object.getPrototypeOf(e);
		return t === Object.prototype || t === null;
	} catch {
		return !1;
	}
}
function mc(e) {
	if (e === void 0) return !0;
	if (typeof e != "string" || e.length === 0 || e.length > 1024) return !1;
	for (let t of e) {
		let e = t.codePointAt(0);
		if (e !== void 0 && (e <= 31 || e === 127)) return !1;
	}
	return !0;
}
function hc(e, t) {
	return new V("configuration", e, t === void 0 ? void 0 : { cause: t });
}
//#endregion
//#region src/transport/direct_cloud_transport.ts
var gc = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	constructor(e) {
		this.#e = e.catalog_entry, this.#t = e.credential_reference, this.#n = e.secrets, this.#r = e.fetch ?? globalThis.fetch.bind(globalThis), this.#i = e.log ?? null;
	}
	async execute(e) {
		let t = dc(e), n = vc(this.#e, t.route), r = await yc(this.#e, this.#t, this.#n, {
			...t.content_type === void 0 ? {} : { "content-type": t.content_type },
			...t.accept === void 0 ? {} : { accept: t.accept }
		}), i = Date.now(), a = await _c(lc(this.#r, n, {
			method: t.method,
			...t.body === void 0 ? {} : { body: new Uint8Array(t.body).buffer },
			headers: r,
			signal: t.signal
		}, t.max_response_bytes));
		return this.#i?.write(nn({
			route: t.route,
			method: t.method,
			status_code: a.status,
			duration_ms: Date.now() - i,
			byte_length: a.body.byteLength,
			headers: r
		})), a;
	}
	async fetch_remote_asset(e) {
		let t = fc(e);
		return lc(this.#r, t.url, {
			method: "GET",
			signal: t.signal
		}, t.max_bytes);
	}
};
async function _c(e) {
	try {
		return await e;
	} catch (e) {
		throw e instanceof an ? new an() : e;
	}
}
function vc(e, t) {
	try {
		return Fn(e, t);
	} catch (e) {
		throw e instanceof Nn ? new V("configuration", e.message) : e;
	}
}
async function yc(e, t, n, r) {
	let i = {
		...r,
		...e.required_headers
	};
	if (e.auth.kind === "none") return i;
	if (t === null) throw new V("configuration", "This provider requires a stored credential; the active profile names no vault reference");
	let a;
	try {
		a = await n.resolve_secret(t);
	} catch (e) {
		throw new V("configuration", bc(e));
	}
	return i[e.auth.header] = e.auth.kind === "bearer" ? `Bearer ${a}` : a, i;
}
function bc(e) {
	return e instanceof Error && e.name === "SecretResolutionError" && e.message.trim() !== "" ? e.message : "The stored provider credential could not be resolved from the selected credential storage";
}
//#endregion
//#region src/transport/local_direct_transport.ts
var xc = class {
	#e;
	#t;
	constructor(e) {
		let t;
		try {
			t = ie(e.base_url);
		} catch (e) {
			throw new V("configuration", "Direct provider base URL is invalid", { cause: e });
		}
		this.#e = t, this.#t = e.fetch ?? globalThis.fetch.bind(globalThis);
	}
	execute(e) {
		let t = dc(e);
		return lc(this.#t, `${this.#e}${t.route}`, {
			method: t.method,
			...t.body === void 0 ? {} : { body: new Uint8Array(t.body).buffer },
			headers: {
				...t.content_type === void 0 ? {} : { "content-type": t.content_type },
				...t.accept === void 0 ? {} : { accept: t.accept }
			},
			signal: t.signal
		}, t.max_response_bytes);
	}
	fetch_remote_asset(e) {
		let t = fc(e);
		return lc(this.#t, t.url, {
			method: "GET",
			signal: t.signal
		}, t.max_bytes);
	}
}, Q = "vault_key", Sc = "novelai_defaults", Cc = "prompt_tags", wc = "comfyui_defaults", Tc = "sd_webui_defaults", Ec = "openai_defaults", Dc = "google_defaults", Oc = "provider_profile", kc = 15e3, Ac = 5e6;
function jc(e, t) {
	let n = new xc({
		base_url: e,
		...t === void 0 ? {} : { fetch: t }
	});
	return async (e) => {
		let t = await n.execute({
			route: e,
			method: "GET",
			accept: "application/json",
			max_response_bytes: Ac,
			signal: AbortSignal.timeout(kc)
		});
		if (t.status !== 200) throw Error(`ComfyUI answered ${e} with status ${t.status.toString()}`);
		return JSON.parse(new TextDecoder().decode(t.body));
	};
}
var Mc = 2e7, Nc = "base_url";
function Pc(e) {
	return e === "sd_webui" || e === "comfyui";
}
function Fc(e) {
	let t = e[0];
	return typeof t == "string" && t.trim().length > 0 ? t : null;
}
function Ic(e) {
	let t = {
		width: e.width,
		height: e.height,
		steps: e.steps,
		cfg_scale: e.cfg_scale,
		sampler: e.sampler,
		scheduler: e.scheduler,
		denoise_strength: e.denoise_strength,
		...typeof e.vae_id == "string" && e.vae_id.trim().length > 0 ? { vae_id: e.vae_id.trim() } : {},
		...e.hires_fix === void 0 ? {} : { hires_fix: e.hires_fix },
		...e.adetailer === void 0 ? {} : { adetailer: e.adetailer },
		...e.lora_tokens === void 0 ? {} : { lora_tokens: e.lora_tokens }
	};
	return E.parse(t);
}
function Lc(e) {
	let t = {
		size: e.size,
		quality: e.quality,
		background: e.background,
		output_format: e.output_format,
		...e.output_format !== "png" && e.compression !== void 0 ? { compression: e.compression } : {}
	};
	return w.parse(t);
}
function Rc(e) {
	return te.parse({
		aspect_ratio: e.aspect_ratio,
		image_size: e.image_size,
		output_mime_type: e.output_mime_type
	});
}
function zc(e, t) {
	let n = ss(e, "vae_allowlist").filter((e) => typeof e == "string" && e.trim().length > 0);
	return t === void 0 || n.includes(t) ? e : {
		...e,
		vae_allowlist: [...n, t]
	};
}
function Bc(e, t) {
	let n = {
		output_mime_type_allowlist: ["image/png"],
		max_response_bytes: Mc,
		max_input_asset_bytes: Mc,
		...t?.provider_id === e.provider_id ? G(K(t)[Oc]) : {},
		model_allowlist: [e.model_id.trim()]
	};
	switch (e.provider_id) {
		case "sd_webui": return zc({
			vae_allowlist: [],
			adetailer_model_allowlist: [],
			controlnet_model_allowlist: [],
			...n
		}, typeof e.sd_webui_defaults?.vae_id == "string" && e.sd_webui_defaults.vae_id.trim().length > 0 ? e.sd_webui_defaults.vae_id.trim() : void 0);
		case "novelai": return {
			max_archive_entries: 8,
			...n
		};
		case "comfyui": return {
			...n,
			workflow_allowlist: e.workflow_id === null ? [] : [e.workflow_id]
		};
		case "openai_image": return {
			remote_asset_origin_allowlist: [],
			...n
		};
		case "google_image": return n;
	}
}
function Vc(e) {
	return {
		...G(K(e)[Oc]),
		profile_id: e.id,
		provider_id: e.provider_id
	};
}
function $(e) {
	let t = K(e), n = G(t[Oc]);
	return {
		id: e.id,
		provider_id: D.parse(e.provider_id),
		display_name: q(t, "display_name", e.id),
		model_id: Fc(ss(n, "model_allowlist")),
		workflow_id: Fc(ss(n, "workflow_allowlist")),
		base_url: typeof t[Nc] == "string" ? t[Nc] : null,
		credential_reference: typeof t.vault_key == "string" ? t[Q] : null,
		updated_at: e.updated_at,
		novelai_defaults: Jc(e),
		prompt_tags: qc(e),
		comfyui_defaults: e.provider_id === "comfyui" ? Hc(e) : null,
		sd_webui_defaults: e.provider_id === "sd_webui" ? Uc(e) : null,
		openai_defaults: e.provider_id === "openai_image" ? Wc(e) : null,
		google_defaults: e.provider_id === "google_image" ? Gc(e) : null
	};
}
function Hc(e) {
	let t = hn.safeParse(K(e)[wc]);
	return t.success ? t.data : {};
}
function Uc(e) {
	let t = K(e)[Tc];
	if (t == null) return null;
	let n = E.safeParse(t);
	return n.success ? n.data : null;
}
function Wc(e) {
	let t = K(e)[Ec];
	if (t == null) return null;
	let n = w.safeParse(t);
	return n.success ? n.data : null;
}
function Gc(e) {
	let t = K(e)[Dc];
	if (t == null) return null;
	let n = te.safeParse(t);
	return n.success ? n.data : null;
}
function Kc(e) {
	return Fc(ss(G(K(e)[Oc]), "workflow_allowlist"));
}
function qc(e) {
	let t = Hn.safeParse(K(e)[Cc]);
	return t.success ? t.data : null;
}
function Jc(e) {
	let t = re.safeParse(K(e)[Sc]);
	return t.success ? t.data : null;
}
function Yc(e) {
	return e.map((e) => ({
		id: e,
		label: e
	}));
}
function Xc(e, t) {
	let n = /* @__PURE__ */ new Set(), r = [];
	for (let i of [...e, ...t]) i.trim().length > 0 && !n.has(i) && (n.add(i), r.push(i));
	return r;
}
function Zc(e) {
	let t = new cs(), n = e.new_id ?? (() => crypto.randomUUID());
	async function r(t) {
		let n = await e.repository.get(e.namespace(), t);
		if (n === null) throw Z(`Provider profile ${t} no longer exists`);
		return n;
	}
	function i(t, n) {
		let r = Pn(t);
		return r === null || n === null || e.secret_resolver === void 0 || e.secret_resolver === null ? null : new gc({
			catalog_entry: r,
			credential_reference: n,
			secrets: e.secret_resolver,
			...e.fetch === void 0 ? {} : { fetch: e.fetch }
		});
	}
	return {
		async load() {
			let t = await e.repository.list(e.namespace());
			return Promise.all(t.map(async (t) => {
				let n = $(t);
				return n.credential_reference === null ? n : await e.credential_present(n.credential_reference).catch(() => !1) === !1 ? {
					...n,
					credential_reference: null
				} : n;
			}));
		},
		subscribe: (e) => t.subscribe(e),
		async save(n) {
			let r = e.namespace(), i = await e.repository.get(r, n.id), a = e.now(), o = {
				...K(i ?? { payload: {} }),
				display_name: n.display_name,
				[Oc]: J(Bc(n, i))
			};
			i !== null && i.provider_id !== n.provider_id && (Reflect.deleteProperty(o, Q), Reflect.deleteProperty(o, Sc), Reflect.deleteProperty(o, wc), Reflect.deleteProperty(o, Tc), Reflect.deleteProperty(o, Ec), Reflect.deleteProperty(o, Dc)), n.provider_id === "comfyui" ? o[wc] = hn.parse(n.comfyui_defaults ?? {}) : Reflect.deleteProperty(o, wc), n.provider_id === "sd_webui" && n.sd_webui_defaults !== void 0 ? o[Tc] = Ic(n.sd_webui_defaults) : n.provider_id !== "sd_webui" && Reflect.deleteProperty(o, Tc), n.provider_id === "openai_image" && n.openai_defaults !== void 0 ? o[Ec] = Lc(n.openai_defaults) : n.provider_id !== "openai_image" && Reflect.deleteProperty(o, Ec), n.provider_id === "google_image" && n.google_defaults !== void 0 ? o[Dc] = Rc(n.google_defaults) : n.provider_id !== "google_image" && Reflect.deleteProperty(o, Dc), Pc(n.provider_id) && n.base_url !== null ? o[Nc] = ie(n.base_url) : Reflect.deleteProperty(o, Nc);
			let s = {
				schema_version: 1,
				id: n.id,
				namespace: r,
				record_key: `${r}:${n.id}`,
				created_at: i?.created_at ?? a,
				updated_at: a,
				provider_id: n.provider_id,
				payload: J(o)
			}, c = (await e.load_adapters())[n.provider_id];
			if (c === void 0) throw Z(`Provider ${n.provider_id} is unavailable`);
			c.validate_profile(Vc(s)), await e.repository.put(r, s);
			let l = $(s);
			return t.emit({
				type: "profile_upserted",
				profile: l
			}), l;
		},
		async duplicate(i, a) {
			let o = await r(i), s = e.namespace(), c = n(), l = e.now(), u = { ...K(o) };
			Reflect.deleteProperty(u, Q);
			let d = q(u, "display_name", o.id), f = a !== void 0 && a.trim().length > 0 ? a.trim() : `${d} (Copy)`, p = {
				schema_version: 1,
				id: c,
				namespace: s,
				record_key: `${s}:${c}`,
				created_at: l,
				updated_at: l,
				provider_id: o.provider_id,
				payload: J({
					...u,
					display_name: f
				})
			};
			await e.repository.put(s, p);
			let m = $(p);
			return t.emit({
				type: "profile_upserted",
				profile: m
			}), m;
		},
		async remove(n) {
			await e.repository.delete(e.namespace(), n), t.emit({
				type: "profile_removed",
				profile_id: n
			});
		},
		async set_credential(n, i) {
			if (i.trim().length === 0) throw TypeError("A provider credential must not be blank");
			if (e.secrets === null) throw Z("The selected credential storage backend is unavailable");
			let a = await r(n), o = oe(a.namespace, n);
			await e.secrets.write_secret(o, i);
			let s = {
				...a,
				updated_at: e.now(),
				payload: J({
					...K(a),
					[Q]: o
				})
			};
			await e.repository.put(a.namespace, s);
			let c = $(s);
			return t.emit({
				type: "profile_upserted",
				profile: c
			}), c;
		},
		async save_novelai_defaults(n, i) {
			let a = await r(n);
			if (a.provider_id !== "novelai") throw TypeError(`Provider profile ${n} is not a NovelAI profile`);
			let o = {
				...a,
				updated_at: e.now(),
				payload: J({
					...K(a),
					[Sc]: re.parse(i)
				})
			};
			await e.repository.put(a.namespace, o);
			let s = $(o);
			return t.emit({
				type: "profile_upserted",
				profile: s
			}), s;
		},
		async save_sd_webui_defaults(n, i) {
			let a = await r(n);
			if (a.provider_id !== "sd_webui") throw TypeError(`Provider profile ${n} is not an SD WebUI profile`);
			let o = Ic(i), s = K(a), c = zc(G(s[Oc]), o.vae_id), l = {
				...a,
				updated_at: e.now(),
				payload: J({
					...s,
					[Oc]: c,
					[Tc]: o
				})
			};
			await e.repository.put(a.namespace, l);
			let u = $(l);
			return t.emit({
				type: "profile_upserted",
				profile: u
			}), u;
		},
		async save_openai_defaults(n, i) {
			let a = await r(n);
			if (a.provider_id !== "openai_image") throw TypeError(`Provider profile ${n} is not an OpenAI Image profile`);
			let o = Lc(i), s = {
				...a,
				updated_at: e.now(),
				payload: J({
					...K(a),
					[Ec]: o
				})
			};
			await e.repository.put(a.namespace, s);
			let c = $(s);
			return t.emit({
				type: "profile_upserted",
				profile: c
			}), c;
		},
		async save_google_defaults(n, i) {
			let a = await r(n);
			if (a.provider_id !== "google_image") throw TypeError(`Provider profile ${n} is not a Google Image profile`);
			let o = Rc(i), s = {
				...a,
				updated_at: e.now(),
				payload: J({
					...K(a),
					[Dc]: o
				})
			};
			await e.repository.put(a.namespace, s);
			let c = $(s);
			return t.emit({
				type: "profile_upserted",
				profile: c
			}), c;
		},
		async save_prompt_tags(n, i) {
			let a = await r(n), o = {
				...a,
				updated_at: e.now(),
				payload: J({
					...K(a),
					[Cc]: Hn.parse(i)
				})
			};
			await e.repository.put(a.namespace, o);
			let s = $(o);
			return t.emit({
				type: "profile_upserted",
				profile: s
			}), s;
		},
		async clear_credential(n) {
			let i = await r(n), a = { ...K(i) }, o = a[Q];
			Reflect.deleteProperty(a, Q), typeof o == "string" && await e.secrets?.delete_secret?.(o);
			let s = {
				...i,
				updated_at: e.now(),
				payload: J(a)
			};
			await e.repository.put(i.namespace, s);
			let c = $(s);
			return t.emit({
				type: "profile_upserted",
				profile: c
			}), c;
		},
		async test_connection(t) {
			let n = Date.now(), a = await r(t), o = D.parse(a.provider_id), s = (await e.load_adapters())[o];
			if (s === void 0) return {
				status: "failed",
				error: {
					code: "provider_unavailable",
					retryable: !1
				}
			};
			try {
				s.validate_profile(Vc(a));
			} catch (e) {
				return {
					status: "failed",
					error: e instanceof tn ? e.provider_error : {
						code: "invalid_request",
						retryable: !1
					}
				};
			}
			let c = K(a), l = typeof c.vault_key == "string" ? c[Q] : null;
			if (l !== null && e.secrets !== null && !await e.secrets.probe_secret(l)) return {
				status: "failed",
				error: {
					code: "auth_failed",
					retryable: !1
				}
			};
			let u = typeof c[Nc] == "string" ? c[Nc] : null, d = AbortSignal.timeout(kc);
			if (o === "comfyui" && u !== null) try {
				await jc(u, e.fetch)("/system_stats");
			} catch {
				return {
					status: "failed",
					error: {
						code: "provider_unavailable",
						retryable: !0
					}
				};
			}
			else if (o === "sd_webui" && u !== null) try {
				let { test_sd_webui_connection: t } = await import("./chunks/adapters-CNZD9wZl.js");
				await t(new xc({
					base_url: u,
					...e.fetch === void 0 ? {} : { fetch: e.fetch }
				}), d);
			} catch (e) {
				return {
					status: "failed",
					error: e instanceof tn ? e.provider_error : {
						code: "provider_unavailable",
						retryable: !0
					}
				};
			}
			else if ((o === "openai_image" || o === "google_image" || o === "novelai") && l !== null) {
				let e = i(o, l);
				if (e !== null) try {
					let t = await import("./chunks/adapters-CNZD9wZl.js");
					o === "novelai" ? await t.fetch_novelai_account(e, d) : o === "openai_image" ? await t.fetch_openai_image_models(e, d) : await t.fetch_google_image_models(e, d);
				} catch (e) {
					return {
						status: "failed",
						error: e instanceof tn ? e.provider_error : {
							code: "provider_unavailable",
							retryable: !0
						}
					};
				}
			}
			return {
				status: "success",
				latency_ms: Date.now() - n
			};
		},
		async list_provider_models(t) {
			let n = await r(t), a = D.parse(n.provider_id), o = K(n), s = typeof o[Nc] == "string" ? o[Nc] : null, c = typeof o.vault_key == "string" ? o[Q] : null, l = AbortSignal.timeout(kc);
			switch (a) {
				case "sd_webui": {
					if (s === null) throw Z("Set the SD WebUI server URL before refreshing server models");
					let { fetch_sd_webui_resources: t } = await import("./chunks/adapters-CNZD9wZl.js"), n = await t(new xc({
						base_url: s,
						...e.fetch === void 0 ? {} : { fetch: e.fetch }
					}), l);
					return {
						models: Yc(n.models),
						samplers: n.samplers,
						schedulers: n.schedulers,
						vaes: n.vaes,
						loras: n.loras
					};
				}
				case "comfyui": {
					if (s === null) throw Z("Set the ComfyUI server URL before refreshing server models");
					let t = Kc(n), r = t === null ? null : await e.load_workflow(t), i = await ae(jc(s, e.fetch), r === null ? null : fn(r));
					return {
						models: Yc(i.options.model),
						samplers: i.options.sampler_name,
						schedulers: i.options.scheduler,
						vaes: i.options.vae,
						loras: i.lora_names
					};
				}
				case "novelai": {
					let t;
					if (e.refresh_novelai_models !== void 0) try {
						t = await e.refresh_novelai_models();
					} catch {
						t = e.list_novelai_models === void 0 ? ne() : await e.list_novelai_models();
					}
					else t = e.list_novelai_models === void 0 ? ne() : await e.list_novelai_models();
					return { models: t.map((e) => ({
						id: e.profile.model_id,
						label: e.profile.display_name,
						description: e.profile.family
					})) };
				}
				case "openai_image": {
					let e = i("openai_image", c);
					if (e === null) return { models: Yc(ee) };
					let { fetch_openai_image_models: t } = await import("./chunks/adapters-CNZD9wZl.js");
					return { models: Yc(Xc((await t(e, l)).models, ee)) };
				}
				case "google_image": {
					let e = i("google_image", c);
					if (e === null) return { models: Yc(T) };
					let { fetch_google_image_models: t } = await import("./chunks/adapters-CNZD9wZl.js");
					return { models: Yc(Xc((await t(e, l)).models, T)) };
				}
			}
		},
		list_comfyui_workflows(t) {
			return sc(jc(t, e.fetch));
		},
		read_comfyui_workflow(t, n) {
			return cc(jc(t, e.fetch), n);
		},
		async inspect_comfyui({ base_url: t, workflow_id: n }) {
			let r = n === null ? null : await e.load_workflow(n);
			return ae(jc(t, e.fetch), r === null ? null : fn(r));
		}
	};
}
//#endregion
//#region src/bootstrap/capabilities/prompt_presets_capability.ts
function Qc(e) {
	let t = K(e);
	return {
		id: e.id,
		display_name: q(t, "display_name", e.id),
		group: as(t, "group"),
		updated_at: e.updated_at
	};
}
function $c(e) {
	return e.flatMap((e) => {
		let t = G(e), n = as(t, "id");
		return n === null ? [] : [{
			id: n,
			triggers: ss(t, "triggers").filter((e) => typeof e == "string"),
			replacement: q(t, "replacement", "")
		}];
	});
}
function el(e) {
	return e.flatMap((e) => {
		let t = G(e), n = as(t, "id");
		return n === null ? [] : [{
			id: n,
			pattern: q(t, "pattern", ""),
			flags: q(t, "flags", ""),
			replacement: q(t, "replacement", "")
		}];
	});
}
function tl(e) {
	let t = new cs();
	async function n(n) {
		await e.repository.delete(e.namespace(), n), t.emit({
			type: "preset_removed",
			preset_id: n
		});
	}
	return {
		async load() {
			return (await e.repository.list(e.namespace())).map(Qc);
		},
		subscribe: (e) => t.subscribe(e),
		async load_draft(t) {
			let n = await e.repository.get(e.namespace(), t);
			if (n === null) throw Z(`Prompt preset ${t} no longer exists`);
			let r = K(n);
			return {
				id: n.id,
				display_name: q(r, "display_name", n.id),
				group: as(r, "group"),
				fixed_positive_prompt: q(r, "fixed_positive_prompt", ""),
				fixed_negative_prompt: q(r, "fixed_negative_prompt", ""),
				replacement_rules: $c(ss(r, "replacement_rules")),
				regex_rules: el(ss(r, "regex_rules"))
			};
		},
		async save_draft(n) {
			let r = e.namespace(), i = n.id ?? e.new_id(), a = await e.repository.get(r, i), o = e.now(), s = {
				schema_version: 1,
				id: i,
				namespace: r,
				record_key: `${r}:${i}`,
				created_at: a?.created_at ?? o,
				updated_at: o,
				payload: J({
					display_name: n.display_name,
					group: n.group,
					fixed_positive_prompt: n.fixed_positive_prompt,
					fixed_negative_prompt: n.fixed_negative_prompt,
					replacement_rules: n.replacement_rules,
					regex_rules: n.regex_rules
				})
			};
			await e.repository.put(r, s);
			let c = Qc(s);
			return t.emit({
				type: "preset_upserted",
				preset: c
			}), c;
		},
		async duplicate(n, r) {
			let i = e.namespace(), a = await e.repository.get(i, n);
			if (a === null) throw Z(`Prompt preset ${n} no longer exists`);
			let o = K(a), s = q(o, "display_name", a.id), c = e.new_id(), l = e.now(), u = {
				schema_version: 1,
				id: c,
				namespace: i,
				record_key: `${i}:${c}`,
				created_at: l,
				updated_at: l,
				payload: J({
					...o,
					display_name: r !== void 0 && r.trim().length > 0 ? r.trim() : `${s} (Copy)`
				})
			};
			await e.repository.put(i, u);
			let d = Qc(u);
			return t.emit({
				type: "preset_upserted",
				preset: d
			}), d;
		},
		remove: n,
		async bulk_remove(e) {
			for (let t of e) await n(t);
		},
		test_regex: (e, t) => Promise.resolve(Kt(e, t))
	};
}
//#endregion
//#region src/bootstrap/capabilities/settings_capability.ts
var nl = "The selected credential storage backend is unavailable", rl = "SillyTavern's secret store is unreachable from this page", il = "deepl", al = "Listing world info books needs JS-Slash-Runner";
function ol(e) {
	if (e === null) throw Z("Archive import and export need IndexedDB, which is unavailable on this host");
	return e;
}
function sl(e) {
	let t = new cs(), n = null;
	async function r() {
		let t = e.settings.get_settings(), n;
		return n = e.browser_secret_vault === null ? {
			state: "unavailable",
			secret_count: 0
		} : t.credential_storage_mode === "browser_encrypted" ? await e.browser_secret_vault.status().catch(() => ({
			state: "error",
			secret_count: 0
		})) : {
			state: "uninitialized",
			secret_count: 0
		}, {
			settings: t,
			browser_secret_vault: n
		};
	}
	function i(n) {
		let r = e.settings.update_settings(n);
		return t.emit({
			type: "settings_changed",
			settings: r
		}), r;
	}
	function a(t) {
		i({ vocabulary_remote: {
			...e.settings.get_settings().vocabulary_remote,
			token_saved: t
		} });
	}
	return {
		load: r,
		subscribe: (e) => t.subscribe(e),
		update: (e) => Promise.resolve(i(e)),
		async set_analysis_key(t) {
			if (t.trim().length === 0) throw TypeError("An API key must not be blank");
			if (e.secrets === null) throw Z(nl);
			await e.secrets.write_secret(me(e.settings.get_settings().active_namespace), t.trim());
		},
		list_worldbooks() {
			return e.list_worldbooks === null ? Promise.reject(Z(al)) : Promise.resolve(e.list_worldbooks());
		},
		async clear_analysis_key() {
			if (e.secrets?.delete_secret === void 0) throw Z(nl);
			await e.secrets.delete_secret(me(e.settings.get_settings().active_namespace));
		},
		async set_deepl_key(t) {
			if (e.host_secrets === null) throw Z(rl);
			await e.host_secrets.write_secret(il, t.trim());
		},
		async clear_deepl_key() {
			if (e.host_secrets?.delete_secret === void 0) throw Z(rl);
			await e.host_secrets.delete_secret(il);
		},
		async initialize_browser_secret_vault(t) {
			if (e.browser_secret_vault === null) throw Z(nl);
			return e.browser_secret_vault.initialize(t);
		},
		async unlock_browser_secret_vault(t) {
			if (e.browser_secret_vault === null) throw Z(nl);
			return e.browser_secret_vault.unlock(t);
		},
		async lock_browser_secret_vault() {
			if (e.browser_secret_vault === null) throw Z(nl);
			return e.browser_secret_vault.lock();
		},
		async reset_browser_secret_vault() {
			if (e.browser_secret_vault === null) throw Z(nl);
			return e.browser_secret_vault.reset();
		},
		async set_vocabulary_token(t) {
			if (t.trim().length === 0) throw TypeError("A Hugging Face token must not be blank");
			if (e.secrets === null) throw Z(nl);
			await e.secrets.write_secret(ge, t.trim()), a(!0), await e.settings.flush();
		},
		async clear_vocabulary_token() {
			if (e.secrets?.delete_secret === void 0) throw Z(nl);
			await e.secrets.delete_secret(ge), a(!1), await e.settings.flush();
		},
		async import_vocabulary_package(t, r) {
			if (n !== null) throw new Se("vocabulary_import_busy", "A vocabulary import is already in progress");
			let i = {
				cancelled: !1,
				cancel() {
					i.cancelled = !0;
				}
			}, a = null;
			n = i;
			try {
				let { start_vocabulary_import: o } = await import("./chunks/vocabulary_import-irBHomV9.js").then((e) => e.r);
				a = o(e.database, t, r), n = a, i.cancelled && a.cancel(), await a.completed, e.on_vocabulary_imported?.();
			} finally {
				(n === i || n === a) && (n = null);
			}
		},
		cancel_vocabulary_import() {
			n?.cancel();
		},
		async export_archive() {
			await e.settings.flush(), await e.slims?.flush?.();
			let { export_archive: t } = await import("./chunks/archive-DCrSOCj7.js");
			return t({
				database: ol(e.database),
				namespace: e.settings.get_settings().active_namespace,
				extension_version: e.extension_version
			});
		},
		async import_archive(n) {
			let { import_archive: r } = await import("./chunks/archive-DCrSOCj7.js");
			await r({
				database: ol(e.database),
				archive: n,
				namespace: e.settings.get_settings().active_namespace
			});
			let i = await e.settings.reload_from_storage();
			await e.slims?.hydrate?.(), t.emit({
				type: "settings_changed",
				settings: i
			}), e.on_archive_imported?.();
		},
		async load_world_info_slims() {
			return e.slims === void 0 || e.slims === null ? {} : (await e.slims.hydrate?.(), e.slims.snapshot?.() ?? {});
		},
		async save_world_info_slims(t, n) {
			e.slims !== void 0 && e.slims !== null && (e.slims.save(t, n), await e.slims.flush?.());
		},
		async remove_world_info_slim(t, n) {
			e.slims !== void 0 && e.slims !== null && (e.slims.remove(t, n), await e.slims.flush?.());
		}
	};
}
//#endregion
//#region src/bootstrap/capabilities/vocabulary_capability.ts
var cl = 2e9, ll = 1e7, ul = 50;
function dl(e) {
	switch (e.phase) {
		case "verifying_catalog_manifest": return { phase: "verifying_catalog_manifest" };
		case "downloading": return {
			phase: "downloading",
			received_bytes: e.received_bytes ?? 0,
			total_bytes: e.total_bytes ?? 0
		};
		case "verifying_package": return { phase: "verifying_package" };
		case "installing": return { phase: "installing" };
		default: return null;
	}
}
function fl(e) {
	return {
		tag: e.tag,
		category: e.category ?? "general",
		zh: e.translation ?? "",
		aliases: e.aliases,
		notes: e.description ?? "",
		updated_at: e.updated_at
	};
}
function pl(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n += 1) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return cl + t % 1e8;
}
function ml(e, t, n) {
	if (n !== void 0 && n !== "" && e.category !== n) return null;
	let r = j(e.tag), i = j(e.zh), a = e.aliases.map(j);
	if (t === "") return {
		record_id: pl(r),
		display_text: e.tag,
		...e.zh === "" ? {} : { translation: e.zh },
		...e.category === "" ? {} : { category: e.category },
		popularity: 1e6,
		match_kind: "hot",
		score: ll
	};
	let o = null, s = 0;
	return r === t ? (o = "exact", s = 15e6) : i !== "" && i === t ? (o = "translation", s = 14e6) : r.startsWith(t) ? (o = "prefix", s = 13e6) : a.some((e) => e === t || e.startsWith(t)) ? (o = "alias", s = 125e5) : i !== "" && i.includes(t) ? (o = "translation", s = 12e6) : (r.includes(t) || a.some((e) => e.includes(t))) && (o = "trigram", s = 11e6), o === null ? null : {
		record_id: pl(r),
		display_text: e.tag,
		...e.zh === "" ? {} : { translation: e.zh },
		...e.category === "" ? {} : { category: e.category },
		popularity: 1e6,
		match_kind: o,
		score: s
	};
}
function hl(e, t, n, r) {
	if (t.length === 0) return e;
	let i = j(n), a = /* @__PURE__ */ new Map();
	for (let e of t) a.set(j(e.tag), e);
	let o = /* @__PURE__ */ new Set(), s = [];
	for (let t of e.results) {
		let e = j(t.display_text);
		if (o.has(e)) continue;
		o.add(e);
		let n = a.get(e);
		if (n === void 0) {
			s.push(t);
			continue;
		}
		let i = n.category === "" ? t.category : n.category;
		(r === void 0 || r === "" || i === r) && s.push({
			...t,
			...n.zh === "" ? t.translation === void 0 ? {} : { translation: t.translation } : { translation: n.zh },
			...i === void 0 ? {} : { category: i }
		});
	}
	let c = [];
	for (let e of t) {
		let t = j(e.tag);
		if (o.has(t)) continue;
		let n = ml(e, i, r);
		n !== null && (o.add(t), c.push(n));
	}
	return c.length === 0 ? {
		results: s,
		next_cursor: e.next_cursor
	} : (c.sort((e, t) => t.score - e.score), {
		results: [...c, ...s].slice(0, ul),
		next_cursor: e.next_cursor
	});
}
function gl(e) {
	let t = null, n = null, r = null, i = null, a = null, o = e.database ?? null, s = o === null ? null : new k(o), c = e.namespace ?? (() => "primary"), l = e.now ?? (() => (/* @__PURE__ */ new Date()).toISOString());
	function u() {
		return r ??= e.create_client();
	}
	function d() {
		let e = r;
		r = null, i = null, e?.then((e) => {
			e.dispose();
		});
	}
	e.register_recreate?.(d);
	async function f() {
		if (s === null) return [];
		let e = c();
		return i !== null && a === e ? i : (i = (await s.list(e).catch(() => [])).map(fl), a = e, i);
	}
	return {
		async load() {
			return (await e.load_catalog()).list();
		},
		async installed() {
			return await (await u()).ready(), e.read_active_package();
		},
		async search(e, t) {
			let [n, r] = await Promise.all([(await u()).search(e, t === void 0 ? {} : { category: t }), f()]);
			return hl(n, r, e, t);
		},
		async lookup(e) {
			let t = await u();
			if (!t.is_ready && !t.has_failed) return null;
			let [n, r] = await Promise.all([t.lookup(e), f()]);
			return hl(n, r, e);
		},
		async prepare() {
			await (await u()).ready();
		},
		async next_page(e) {
			let [t, n] = await Promise.all([(await u()).next_page(e), f()]);
			if (n.length === 0) return t;
			let r = new Map(n.map((e) => [j(e.tag), e]));
			return {
				next_cursor: t.next_cursor,
				results: t.results.map((e) => {
					let t = r.get(j(e.display_text));
					return t === void 0 ? e : {
						...e,
						...t.zh === "" ? {} : { translation: t.zh },
						...t.category === "" ? {} : { category: t.category }
					};
				})
			};
		},
		async install(n, r) {
			let i = await e.load_catalog();
			t = i;
			try {
				await i.install(n, (e) => {
					let t = dl(e);
					t !== null && r?.(t);
				});
			} finally {
				t = null;
			}
			d(), e.on_vocabulary_mutated?.();
		},
		cancel_install: () => {
			t?.cancel(), n?.cancel();
		},
		list_custom_tags: f,
		async upsert_custom_tag(t) {
			if (s === null) throw Z("Custom vocabulary tags require IndexedDB, which is unavailable on this host");
			let n = t.tag.trim();
			if (n.length === 0) throw TypeError("A custom vocabulary tag must not be blank");
			let r = c(), a = await s.get(r, n), o = l(), u = [...new Set((t.aliases ?? []).map((e) => e.trim()).filter((e) => e.length > 0 && e.toLowerCase() !== n.toLowerCase()))].slice(0, 32), d = t.zh.trim(), f = (t.notes ?? "").trim(), p = t.category.trim(), m = {
				schema_version: 1,
				namespace: r,
				tag: n,
				record_key: `${r}:${n}`,
				...d.length > 0 ? { translation: d } : {},
				aliases: u,
				...p.length > 0 ? { category: p } : {},
				popularity: a?.popularity ?? 0,
				...f.length > 0 ? { description: f } : {},
				created_at: a?.created_at ?? o,
				updated_at: o
			};
			return await s.put(r, m), i = null, e.on_vocabulary_mutated?.(), fl(m);
		},
		async delete_custom_tag(t) {
			if (s === null) throw Z("Custom vocabulary tags require IndexedDB, which is unavailable on this host");
			await s.delete(c(), t.trim()), i = null, e.on_vocabulary_mutated?.();
		},
		async sync_community_source(t, r) {
			let i = e.remote_settings?.(), a = we({
				database: o,
				...i === void 0 ? {} : { remote: i },
				...e.secrets === void 0 ? {} : { secrets: e.secrets },
				...e.fetch_impl === void 0 ? {} : { fetch_impl: e.fetch_impl }
			}, t, r);
			n = a;
			try {
				await a.completed;
			} finally {
				n === a && (n = null);
			}
			d(), e.on_vocabulary_mutated?.();
		},
		async import_csv_or_jsonl(t, r, i) {
			let a = Ce(o, t, i, r === void 0 ? {} : { column_mapping: r });
			n = a;
			try {
				await a.completed;
			} finally {
				n === a && (n = null);
			}
			d(), e.on_vocabulary_mutated?.();
		}
	};
}
//#endregion
//#region src/host/chat_surface.ts
var _l = "tavern-canvas/illustration-slots", vl = class {
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Set();
	#n = !1;
	get active() {
		return this.#n;
	}
	activate() {
		this.#n = !0;
	}
	commit(e) {
		return this.#e.set(e.mesid, e), this.#r({
			type: "committed",
			mount: e
		}), () => {
			this.#e.get(e.mesid) === e && this.#e.delete(e.mesid), this.#r({
				type: "released",
				mesid: e.mesid
			});
		};
	}
	mounted() {
		return [...this.#e.values()];
	}
	subscribe(e) {
		return this.#t.add(e), () => {
			this.#t.delete(e);
		};
	}
	#r(e) {
		for (let t of this.#t) try {
			t(e);
		} catch (e) {
			console.error("[TavernCanvas] chat surface listener failed", e);
		}
	}
};
function yl(e) {
	let t = e?.__TAURITAVERN__?.api?.chatSurface;
	if (typeof t != "object" || !t) return null;
	let n = t;
	return typeof n.isManagedOwnershipRequired == "function" && typeof n.registerParticipant == "function" ? n : null;
}
function bl(e, t) {
	let n = yl(e);
	return n === null || !n.isManagedOwnershipRequired() ? !1 : (n.registerParticipant({
		id: _l,
		protocolVersion: 1,
		didCommitContent: ({ mesid: e, element: n, content: r }) => t.commit({
			mesid: e,
			element: n,
			content: r
		})
	}), t.activate(), !0);
}
var xl = new vl();
//#endregion
//#region src/host/world_info_timers.ts
function Sl(e) {
	let t = e(), n = t.chatMetadata, r = t.getCurrentChatId(), i = t.chat.length, a = n?.timedWorldInfo === void 0 ? void 0 : structuredClone(n.timedWorldInfo);
	return { restore() {
		let t = e();
		n !== void 0 && t.chatMetadata === n && t.getCurrentChatId() === r && t.chat.length === i && (a === void 0 ? delete n.timedWorldInfo : n.timedWorldInfo = a);
	} };
}
//#endregion
//#region src/host/composite_host.ts
var Cl = class {
	capabilities;
	#e;
	#t;
	#n;
	constructor(e, t, n, r) {
		this.capabilities = e, this.#e = t, this.#t = n, this.#n = r;
	}
	get_locale() {
		return this.#t.get_locale();
	}
	get_active_chat_id() {
		return this.#t.get_active_chat_id();
	}
	chat_completion_target() {
		return this.#t.chat_completion_target();
	}
	get_active_chat() {
		return this.#e.get_active_chat();
	}
	get_active_swipe_id(e) {
		return this.#e.get_active_swipe_id(e);
	}
	subscribe_generation(e) {
		return this.#t.subscribe_generation(e);
	}
	subscribe_chat_change(e) {
		return this.#t.subscribe_chat_change(e);
	}
	subscribe_message_rendered(e) {
		let t = this.#t.subscribe_message_rendered(e), n = this.#n?.subscribe((t) => {
			t.type === "committed" && e(t.mount.mesid);
		});
		return () => {
			t(), n?.();
		};
	}
	subscribe_message_released(e) {
		return this.#n?.subscribe((t) => {
			t.type === "released" && e(t.mesid);
		}) ?? (() => {});
	}
	subscribe_chat_rendered(e) {
		return this.#t.subscribe_chat_rendered(e);
	}
	find_message_element(e) {
		return this.#e.find_message_element(e);
	}
	read_swipe_record(e) {
		return this.#t.read_swipe_record(e);
	}
	write_swipe_record(e, t) {
		return this.#t.write_swipe_record(e, t);
	}
	read_swipe_wardrobe(e) {
		return this.#t.read_swipe_wardrobe(e);
	}
	read_story_status(e) {
		return this.#t.read_story_status(e);
	}
	write_swipe_wardrobe(e, t) {
		return this.#t.write_swipe_wardrobe(e, t);
	}
	replace_message_text(e, t, n) {
		return this.#e.replace_message_text(e, t, n);
	}
	async generate_with_preset(e) {
		let t = {
			native: e.tools !== void 0,
			reasoning_effort: e.reasoning === "min" ? "min" : null
		};
		if (!t.native && t.reasoning_effort === null) return this.#e.generate_with_preset(e);
		let n = this.#t.adjust_request(e.generation_id, t);
		try {
			return await this.#e.generate_with_preset(e);
		} finally {
			n();
		}
	}
	list_worldbooks() {
		return this.#e.list_worldbooks();
	}
	prevent_world_info_recursion(e) {
		return this.#t.prevent_world_info_recursion(e);
	}
	inject_world_info_slims(e) {
		return this.#t.inject_world_info_slims(e);
	}
	sync_inline_structure(e, t) {
		return this.#t.sync_inline_structure(e, t);
	}
	read_inline_structure(e, t) {
		return this.#t.read_inline_structure(e, t);
	}
	provide_inline_request(e, t) {
		return this.#t.provide_inline_request(e, t);
	}
	read_worldbook(e) {
		return this.#e.read_worldbook(e);
	}
	stop_generation(e) {
		this.#e.stop_generation(e);
	}
	sync_regex_scripts(e) {
		return this.#e.sync_regex_scripts(e);
	}
	translate_deepl(e, t, n) {
		return this.#t.translate_deepl(e, t, n);
	}
};
function wl(e, t) {
	if (!((typeof e != "object" || !e) && typeof e != "function")) try {
		return Reflect.get(e, t);
	} catch {
		return;
	}
}
function Tl(e, t, n) {
	let r = wl(e, "TavernHelper"), i = wl(e, "SillyTavern"), a = wl(e, "fetch"), o = Ir(r), s = Er(i);
	if (!o.message_swipe_metadata || !o.preset_generation || !o.tavern_regex || !s.main_generation_events || !s.message_swipe_metadata || typeof a != "function") return null;
	let c = () => i.getContext(), l = new Ar(c, a);
	return new Cl(t, new Yr(r, () => {
		let e = l.get_active_chat_id();
		if (e === null) throw Error("no_chat_open");
		return e;
	}, () => Sl(c)), l, n);
}
//#endregion
//#region src/host/sillytavern_secret_destination.ts
function El(e) {
	return typeof e == "object" && !!e;
}
function Dl(e, t) {
	if (!El(e)) return !1;
	let n = e[t];
	return typeof n == "string" && n.length > 0;
}
var Ol = class {
	#e;
	#t;
	constructor(e, t) {
		this.#e = e, this.#t = Sr(t);
	}
	supports(e) {
		return !0;
	}
	async write_secret(e, t) {
		let n = await this.#t("/api/secrets/write", {
			method: "POST",
			headers: Or(this.#e.getRequestHeaders()),
			body: JSON.stringify({
				key: e,
				value: t,
				label: "Inkwell"
			})
		});
		if (!n.ok) throw Error(`SillyTavern secret write failed with status ${String(n.status)}`);
	}
	async delete_secret(e) {
		let t = await this.#t("/api/secrets/delete", {
			method: "POST",
			headers: Or(this.#e.getRequestHeaders()),
			body: JSON.stringify({ key: e })
		});
		if (!t.ok) throw Error(`SillyTavern secret deletion failed with status ${String(t.status)}`);
	}
	async probe_secret(e) {
		let t = await this.#t("/api/secrets/view", {
			method: "POST",
			headers: Or(this.#e.getRequestHeaders()),
			body: JSON.stringify({})
		});
		if (!t.ok) return !1;
		let n;
		try {
			n = await t.json();
		} catch {
			return !1;
		}
		return Dl(n, e);
	}
};
function kl(e) {
	return (typeof e == "object" && !!e || typeof e == "function") && typeof e.getRequestHeaders == "function";
}
function Al(e, t) {
	return !kl(e) || typeof t != "function" ? null : new Ol(e, t);
}
//#endregion
//#region src/bootstrap/host_environment.ts
function jl(e, t) {
	if (!((typeof e != "object" || !e) && typeof e != "function")) try {
		return Reflect.get(e, t);
	} catch {
		return;
	}
}
function Ml(e) {
	let t = jl(e, "SillyTavern"), n = jl(t, "getContext");
	if (typeof n == "function") try {
		return Reflect.apply(n, t, []);
	} catch {
		return;
	}
}
function Nl(e) {
	let t = Ml(e), n = jl(t, "extensionSettings"), r = jl(t, "saveSettingsDebounced");
	return typeof n != "object" || !n || typeof r != "function" ? null : {
		extension_settings: n,
		save_settings: () => {
			Reflect.apply(r, t, []);
		},
		scheduler: { schedule(e) {
			queueMicrotask(() => {
				e();
			});
		} }
	};
}
function Pl(e) {
	return Al(Ml(e), jl(e, "fetch"));
}
function Fl(e) {
	return Ca(Ml(e), jl(e, "fetch"));
}
function Il(e, t) {
	return Tl(e, t, xl.active ? xl : null);
}
//#endregion
//#region src/bootstrap/illustration_requests.ts
async function Ll(e, t) {
	let n = await import("./chunks/prompt_tags-CAoIz8Hm.js").then((e) => e.r), r = n.effective_prompt_tags({
		provider_id: e.provider_id,
		model_id: e.model_id,
		prompt_tags: qc(e.record)
	}), i = n.prompt_tag_presets(t);
	return (e) => n.inject_prompt_tags(e, r, i);
}
function Rl(e, t) {
	if (t === void 0) return e;
	if (e.provider_id === "comfyui") {
		let n = e.placeholder_values;
		return "width" in n && "height" in n ? {
			...e,
			placeholder_values: {
				...n,
				width: t.width,
				height: t.height
			}
		} : e;
	}
	return e.provider_id === "openai_image" ? {
		...e,
		size: _n(t)
	} : e.provider_id === "google_image" ? {
		...e,
		aspect_ratio: gn(t)
	} : "width" in e ? {
		...e,
		width: t.width,
		height: t.height
	} : e;
}
async function zl(e, t) {
	if (e.provider_id !== "comfyui") return;
	let n = Kc(e.record), r = t.find((e) => e.id === n);
	if (r === void 0) return;
	let { read_mapped_workflow: i } = await import("./chunks/workflow_mapping-CpOi09jJ.js").then((e) => e.v);
	return {
		workflow_id: r.id,
		mapped: i(r.payload),
		defaults: Hc(e.record)
	};
}
function Bl(e, t) {
	if (e.provider_id !== "comfyui" || t?.mapped.mapping.inputs.negative_prompt !== void 0) return e;
	let n = { ...e };
	return Reflect.deleteProperty(n, "negative_prompt"), n;
}
async function Vl(e, t) {
	if (e.load_category !== void 0) {
		let [n, r, i, a, o] = await Promise.all([
			e.load_category("character"),
			e.load_category("outfit"),
			e.load_category("lora"),
			e.load_category("prompt_tag"),
			t ? e.load_category("workflow") : Promise.resolve([])
		]);
		return {
			character: n,
			outfit: r,
			lora: i,
			prompt_tag: a,
			workflow: o
		};
	}
	let n = await e.load();
	return {
		character: n.character,
		outfit: n.outfit,
		lora: n.lora,
		prompt_tag: n.prompt_tag,
		workflow: n.workflow
	};
}
function Hl(e) {
	async function t(t, n, r) {
		let i = t[n];
		if (typeof i == "string" && i.length > 0 && e.assets.read_blob !== void 0) {
			let t = await e.assets.read_blob(i);
			if (t !== null) return t;
		}
		let a = t[r];
		return typeof a == "string" && a.length > 0 ? us(a) : null;
	}
	return {
		async build_request({ positive_prompt: n, negative_prompt: r, character_prompts: i, size: a }) {
			let o = await e.require_active_profile(), [{ build_generation_request: s }, c, l] = await Promise.all([
				import("./chunks/build_generation_request-Bg6YNG7d.js").then((e) => e.t),
				import("./chunks/character_assets-CSm-z1UL.js"),
				Vl(e.assets, o.provider_id === "comfyui")
			]), u = await Ll(o, l.prompt_tag), f = Ka(l, e.active_chat_id()), p = S(i.map((e) => e.name), f), m = await zl(o, l.workflow), h = o.provider_id === "sd_webui" ? Uc(o.record) : null, g = o.provider_id === "openai_image" ? Wc(o.record) : null, _ = o.provider_id === "google_image" ? Gc(o.record) : null, v = c.attach_character_loras(await s({
				provider_id: o.provider_id,
				positive_prompt: n,
				negative_prompt: r,
				image_count: 1,
				references: [],
				...o.model_id === null ? {} : { model_id: o.model_id },
				...a === void 0 ? {} : { size: a },
				...m === void 0 ? {} : { comfyui: m },
				...h === null ? {} : { sd_webui_defaults: h },
				...g === null ? {} : { openai_defaults: g },
				..._ === null ? {} : { google_defaults: _ }
			}, d.parse(crypto.randomUUID())), p, f.loras), y = e.novelai;
			if (v.provider_id !== "novelai" || v.action !== "generate" || y === null) return Bl(u(Rl(v, a)), m);
			let [{ apply_novelai_defaults: b }, x] = await Promise.all([import("./chunks/novelai_profile_defaults-CKb8rSMX.js"), y.load_runtime()]), C = Jc(o.record), w = C === null ? v : await b(v, C, {
				store_input: (e) => x.store_input(e),
				async load_vibe(n) {
					let r = await y.repositories.novelai_vibes.get(e.namespace(), n), i = r === null ? {} : K(r), a = await t(i, "image_sha256", "image");
					return a === null ? null : {
						image_bytes: a,
						strength: os(i, "strength", .6),
						information_extracted: os(i, "information_extracted", 1)
					};
				}
			}), T = e.reference_strengths?.();
			return u(Rl(await c.attach_character_references(w, p, {
				store_reference: (e) => x.store_input(us(e)),
				store_reference_blob: async (t) => {
					let n = e.assets.read_blob === void 0 ? null : await e.assets.read_blob(t);
					if (n === null) throw Error(`Reference image blob ${t} is not in storage`);
					return x.store_input(n);
				}
			}, T), a));
		},
		async build_edit_request(t) {
			let n = await e.read_active_profile();
			if (n?.provider_id !== "novelai" || e.novelai === null) throw Error("Quick edits need an active NovelAI provider profile");
			let [{ build_novelai_edit_request: r }, { compute_generation_anchor: i }, { DEFAULT_NOVELAI_MODEL_ID: a }, o] = await Promise.all([
				import("./chunks/slot_edits-B9JIllXG.js"),
				import("./chunks/build_generation_request-Bg6YNG7d.js").then((e) => e.t),
				import("./chunks/novelai_request_defaults-DmJSc0ed.js").then((e) => e.r),
				e.assets.load_category === void 0 ? e.assets.load().then((e) => e.prompt_tag) : e.assets.load_category("prompt_tag")
			]), s = await Ll(n, o), c = d.parse(crypto.randomUUID()), l = {
				request_id: c,
				generation_anchor: h.parse(await i(c)),
				model_id: n.model_id ?? a
			};
			if (t.kind !== "inpaint") return s(r(t, l));
			let u = await e.novelai.load_runtime();
			return s(r(t, {
				...l,
				mask_asset_id: await u.store_input(t.mask_png)
			}));
		}
	};
}
//#endregion
//#region src/bootstrap/image_store_ports.ts
var Ul = 384;
async function Wl(e, t) {
	let n = await createImageBitmap(new Blob([new Uint8Array(e)], { type: t })), r = Math.min(1, Ul / Math.max(n.width, n.height)), i = new OffscreenCanvas(Math.max(1, Math.round(n.width * r)), Math.max(1, Math.round(n.height * r))), a = i.getContext("2d");
	if (a === null) throw n.close(), Error("This browser cannot draw thumbnails");
	a.drawImage(n, 0, 0, i.width, i.height), n.close();
	let o = await i.convertToBlob({
		type: "image/webp",
		quality: .82
	});
	return new Uint8Array(await o.arrayBuffer());
}
async function Gl(e, t = () => "primary") {
	let { ComfyUiAdapter: n, GoogleImageAdapter: r, NovelAiAdapter: i, OpenAiImageAdapter: a, SdWebuiAdapter: o } = await import("./chunks/adapters-CNZD9wZl.js"), s = {
		novelai: new i(),
		sd_webui: new o(),
		openai_image: new a(),
		google_image: new r()
	};
	if (e !== null) {
		let r = le(e);
		s.comfyui = new n({ workflow_store: { async load(e) {
			let n = await r.comfy_workflows.get(t(), e);
			return n === null ? void 0 : pn(e, fn(K(n)));
		} } });
	}
	return s;
}
function Kl(e, t) {
	let n = new bt(e);
	return { async read(r) {
		let i = await n.get(t(), r);
		if (i === null) throw Error(`Source asset ${r} is not in the image store`);
		let a = await yt(e, i.sha256);
		if (a === null) throw Error(`Source asset ${r} has no stored bytes`);
		if (i.media_type === "video/mp4") throw Error(`Source asset ${r} is a video and cannot be a provider input`);
		return {
			asset_id: r,
			media_type: i.media_type,
			bytes: a
		};
	} };
}
function ql(e) {
	return de.omit({
		media_type: !0,
		quarantined: !0,
		detached_from_message: !0,
		corrupted: !0
	}).parse(e);
}
function Jl(e, t, n = {}) {
	return {
		async put_image(r) {
			let i = await mt(e, t(), {
				id: r.id,
				bytes: r.bytes,
				claimed_media_type: r.claimed_media_type,
				created_at: r.created_at,
				metadata: ql(r.metadata)
			});
			return n.on_image_stored?.(i), { id: i.id };
		},
		async read_image(n) {
			let r = await new bt(e).get(t(), n);
			if (r === null) return null;
			let i = await yt(e, r.sha256);
			return i === null ? null : {
				bytes: i,
				media_type: r.media_type
			};
		}
	};
}
//#endregion
//#region src/bootstrap/page_lock.ts
var Yl = "inkwell:page:";
async function Xl(e, t) {
	if (e === void 0) return {
		sole_page: !0,
		release: () => {}
	};
	let n = `${Yl}${t}`, r = () => {};
	await new Promise((t) => {
		e.request(n, () => new Promise((e) => {
			r = e, t();
		}));
	});
	let { held: i = [] } = await e.query();
	return {
		sole_page: !i.some((e) => e.name !== n && e.name?.startsWith(Yl) === !0),
		release: r
	};
}
//#endregion
//#region src/bootstrap/provider_transports.ts
function Zl(e, t = { secrets: null }) {
	let n = t.fetch;
	switch (e.kind) {
		case "direct_cloud": {
			let r = Pn(e.provider_id);
			if (r === null || t.secrets === null) throw Error(`No direct route catalog entry and host credential resolver pair exists for ${e.provider_id}`);
			return new gc({
				catalog_entry: r,
				credential_reference: e.credential_reference,
				secrets: t.secrets,
				...n === void 0 ? {} : { fetch: n }
			});
		}
		case "local_direct": return new xc({
			base_url: e.endpoint,
			...n === void 0 ? {} : { fetch: n }
		});
	}
}
function Ql(e, t) {
	let n = D.safeParse(e.provider_id).data;
	if (n === void 0) return null;
	let r = K(e);
	return {
		record: e,
		provider_id: n,
		model_id: ss(G(r.provider_profile), "model_allowlist").find((e) => typeof e == "string") ?? null,
		base_url: as(r, "base_url"),
		direct_cloud: {
			provider_id: n,
			credential_reference: as(r, Q),
			secrets_readable: t
		}
	};
}
function $l(e) {
	return {
		async execute(t) {
			return (await e()).execute(t);
		},
		async fetch_remote_asset(t) {
			let n = await e();
			if (n.fetch_remote_asset === void 0) throw Error("The active provider transport cannot fetch remote assets");
			return n.fetch_remote_asset(t);
		}
	};
}
function eu(e, t, n) {
	if (e === null || e.provider_id !== "novelai") throw new vn("The active provider profile is not a NovelAI profile");
	if (e.credential_reference === null) throw new vn("The active NovelAI profile has no stored token; set one in Settings > Providers");
	if (!e.secrets_readable || t === null) throw new vn("This host cannot reveal stored credentials; enable allowKeysExposure in SillyTavern's config.yaml");
	return Zl({
		kind: "direct_cloud",
		provider_id: "novelai",
		credential_reference: e.credential_reference
	}, {
		secrets: t,
		...n === void 0 ? {} : { fetch: n }
	});
}
//#endregion
//#region src/bootstrap/compose_capabilities.ts
var tu = "IndexedDB could not be opened, so nothing that persists records can be composed", nu = "No usable SillyTavern + TavernHelper host pair was detected", ru = "SillyTavern's context exposes no extensionSettings/saveSettingsDebounced pair", iu = 12e4, au = { novelai: 1500 }, ou = "This host cannot reveal stored credentials, so the analysis API key cannot be read back; enable allowKeysExposure in SillyTavern's config.yaml or switch credential storage to the encrypted browser vault";
function su() {
	return navigator.storage.estimate();
}
function cu() {
	return typeof Worker > "u" ? null : () => new Worker(new URL(
		/* @vite-ignore */
		"" + new URL("workers/vocabulary_worker.js", import.meta.url).href,
		"" + import.meta.url
	), { type: "module" });
}
function lu(e) {
	try {
		let t = e.localStorage;
		return t === void 0 ? null : t;
	} catch {
		return null;
	}
}
async function uu(e) {
	let t = e.globals ?? globalThis, n = e.extension_version ?? "development", r = Xe(), i = [], a = [];
	function o(e, t, n) {
		if (i.push(ms(e, t)), t.status === "available") return t.value;
		let r = t.reason;
		return {
			...n,
			load: () => Promise.reject(Z(r))
		};
	}
	let s = e.probe.ready ? e.probe.matrix : {}, c = Il(t, s), l = [], u = null;
	try {
		u = await (e.open_storage ?? lt)();
	} catch {
		u = null;
	}
	let f = Nl(t), p = f === null ? null : es(f, { database: u });
	p !== null && u !== null && await p.hydrate().catch(() => void 0);
	let m = () => p?.get_settings().active_namespace ?? "primary", h = () => (/* @__PURE__ */ new Date()).toISOString(), g = lu(t), _ = u === null ? g === null ? null : Ct(g) : Tt(u, m, g);
	_?.hydrate !== void 0 && await _.hydrate().catch(() => void 0);
	let v = Pl(t), y = Fl(t), b;
	try {
		b = (e.create_browser_secret_vault ?? un)(t);
	} catch {
		b = null;
	}
	b !== null && a.push(() => b.close());
	let x = ln(t);
	x !== null && a.push(() => x.close());
	let S = new wa({
		mode: () => p?.get_settings().credential_storage_mode ?? "host",
		host_destination: v,
		host_resolver: y,
		browser_vault: b,
		device_vault: x
	}), C = S.has_destination ? S : null, w = S.has_resolver ? S : null, T = u === null ? null : le(u), ee = await Xl(t.navigator?.locks, crypto.randomUUID());
	a.push(() => {
		ee.release();
	}), T !== null && ee.sole_page && await Rs(T.generation_jobs, m(), h());
	let te = new Es(), E = () => {}, ne = () => {}, re = () => {}, ie = null, ae = () => ie ??= Gl(u, m), oe = /* @__PURE__ */ new Map(), D = null, se = () => {
		let e = p?.get_settings().active_provider_profile_id ?? null;
		if (e === null) {
			D = null;
			return;
		}
		let t = oe.get(e);
		t !== void 0 && (D = t);
	}, O = async () => {
		if (T === null || p === null) return null;
		let e = p.get_settings().active_provider_profile_id, t = e === null ? null : await T.provider_profiles.get(m(), e).catch(() => null), n = t === null ? null : Ql(t, w !== null);
		return n !== null && oe.set(n.record.id, n.provider_id), D = n?.provider_id ?? null, n;
	};
	if (T !== null) {
		let e = await T.provider_profiles.list(m()).catch(() => []);
		for (let t of e) {
			let e = Ql(t, w !== null);
			e !== null && oe.set(e.record.id, e.provider_id);
		}
	}
	await O();
	let ce = async () => {
		let e = await O();
		if (e === null) throw Error("No provider profile is active; choose one in Settings");
		return e;
	}, ue = null, k = T === null || u === null ? null : () => ue ??= import("./chunks/novelai_runtime-CzNYJ9J-.js").then((t) => t.create_novelai_runtime({
		vibe_encodings: T.novelai_vibe_encodings,
		provider_inputs: T.provider_input_assets,
		namespace: m,
		gallery_assets: Kl(u, m),
		transport: () => $l(async () => eu((await O())?.direct_cloud ?? null, w, e.provider_fetch)),
		fetch: e.provider_fetch ?? globalThis.fetch.bind(globalThis)
	})), de = k === null || u === null ? null : { async read(e, t) {
		try {
			return await Kl(u, m).read(e, t);
		} catch {
			return (await k()).assets.read(e, t);
		}
	} }, fe = k === null ? null : async (e) => e.provider_id === "novelai" ? (await k()).prepare(e, AbortSignal.timeout(iu)) : e, pe = o("novelai", k === null ? Y(tu) : X(() => Ks(async () => (await k()).service)), r.novelai), he = o("settings", p === null ? Y(ru) : X(() => sl({
		settings: p,
		database: u,
		extension_version: n,
		secrets: C,
		browser_secret_vault: b,
		host_secrets: v,
		list_worldbooks: c === null ? null : () => c.list_worldbooks(),
		slims: _,
		on_vocabulary_imported() {
			ne(), re(), E();
		},
		on_archive_imported() {
			ne(), re(), E();
		}
	})), r.settings), ge = o("profiles", T === null ? Y(tu) : X(() => Zc({
		repository: T.provider_profiles,
		namespace: m,
		load_adapters: ae,
		secrets: C,
		secret_resolver: w,
		credential_present: async (e) => C === null || (p?.get_settings().credential_storage_mode ?? "host") === "host" ? null : C.probe_secret(e),
		async load_workflow(e) {
			let t = await T.comfy_workflows.get(m(), e);
			return t === null ? null : K(t);
		},
		...k === null ? {} : {
			refresh_novelai_models: () => pe.refresh_models(),
			list_novelai_models: () => pe.load()
		},
		...e.provider_fetch === void 0 ? {} : { fetch: e.provider_fetch },
		now: h
	})), r.profiles);
	a.push(ge.subscribe((e) => {
		e.type === "profile_upserted" ? oe.set(e.profile.id, e.profile.provider_id) : oe.delete(e.profile_id), se();
	})), a.push(he.subscribe((e) => {
		let t = e.settings.active_provider_profile_id;
		if (t === null) D = null;
		else {
			let e = oe.get(t);
			e === void 0 ? O().catch(() => void 0) : D = e;
		}
	}));
	let _e = o("prompt_presets", T === null ? Y(tu) : X(() => tl({
		repository: T.prompt_presets,
		namespace: m,
		now: h,
		new_id: () => crypto.randomUUID()
	})), r.prompt_presets), A = o("assets", T === null ? Y(tu) : X(() => ws({
		repositories: T,
		database: u,
		namespace: m,
		now: h,
		on_storage_mutated: () => {
			E();
		}
	})), r.assets), ve = new cs(), ye = o("gallery", u === null ? Y(tu) : X(() => Ns({
		database: u,
		repository: new bt(u),
		namespace: m,
		now: h,
		external_upserts: ve,
		on_storage_mutated: () => {
			E();
		},
		make_thumbnail: Wl,
		reveal_message: c === null ? null : (e, t) => {
			if (c.get_active_chat_id() !== e) return "other_chat";
			let n = c.find_message_element(t)?.closest(".mes");
			return n == null ? "not_found" : (n.scrollIntoView({
				behavior: "smooth",
				block: "center"
			}), "revealed");
		}
	})), r.gallery), be = null, xe = null, j = null, Se = o("generation", u === null ? Y(tu) : c === null ? Y(nu) : X(() => {
		let t = (e) => ns({
			direct_provider_base_url: e?.base_url ?? null,
			direct_cloud: e?.direct_cloud ?? null
		}), n = new ao(), r = new rr({
			executor: new uo({
				store: Jl(u, m, { on_image_stored(e) {
					ve.emit(e), E();
				} }),
				ids: { next: () => crypto.randomUUID() },
				clock: { now: h },
				resolve_source_message: (e) => {
					let t = be?.source_of(e.request_id) ?? null;
					return t === null ? null : {
						chat_id: t.chat_id,
						message_id: String(t.message_id),
						swipe_id: t.swipe_id
					};
				},
				load_adapters: ae,
				profiles: { resolve: async (e) => {
					let t = (await ae())[e], n = await O();
					if (t === void 0 || n?.provider_id !== e) throw Error(`No stored provider profile is active for ${e}`);
					return t.validate_profile(Vc(n.record));
				} },
				transport: $l(async () => Zl(t(await O()), {
					secrets: w,
					...e.provider_fetch === void 0 ? {} : { fetch: e.provider_fetch }
				})),
				assets: de ?? Kl(u, m),
				...k === null ? {} : { postprocess: async (e, t) => e.provider_id === "novelai" && e.action === "infill" ? (await k()).finish(e, t, AbortSignal.timeout(iu)) : t },
				log: { write: () => {} },
				plans: n
			}),
			persistence: new io(u, m),
			job_id_source: { next: () => crypto.randomUUID() },
			time_source: new Wn(),
			global_concurrency: p?.get_settings().global_concurrency ?? 1,
			provider_start_interval_ms: au
		});
		a.push(te.observe_jobs(r)), a.push(he.subscribe((e) => {
			r.set_global_concurrency(e.settings.global_concurrency);
		}));
		let i = zs({
			queue: r,
			plans: n,
			jobs: le(u).generation_jobs,
			namespace: m,
			origin: new Hs(c, new Dn(globalThis.crypto)),
			new_request_id: () => d.parse(crypto.randomUUID()),
			...fe === null ? {} : { prepare_request: fe }
		});
		if (p !== null) {
			let e = () => w === null ? Promise.reject(/* @__PURE__ */ Error(ou)) : w.resolve_secret(me(p.get_settings().active_namespace)), n = (e, t, n) => {
				te.append({
					event_code: `analysis.${e}.${t}`,
					module_id: "analysis",
					generation_anchor: null,
					request_id: n,
					job_id: null,
					provider_id: null,
					error_code: null
				});
			}, o = (e) => qa(_e, A, p.get_settings().illustration.prompt_preset_id, e), s = Hl({
				assets: A,
				active_chat_id: () => c.get_active_chat_id(),
				read_active_profile: O,
				require_active_profile: ce,
				reference_strengths: () => {
					let e = p.get_settings().illustration;
					return {
						vibe_strength: e.reference_vibe_strength,
						img2img_strength: e.reference_img2img_strength
					};
				},
				novelai: k === null || T === null ? null : {
					load_runtime: k,
					repositories: T
				},
				namespace: m
			}), u = async (e) => {
				let n = await ce();
				return t(n), (await i.submit({
					profile_id: n.record.id,
					request: e
				})).request_id;
			}, d = async () => {
				let e = await O();
				return e?.provider_id === "comfyui" && Hc(e.record).character_prompt_mode === "tags" ? "tags" : "sentence";
			}, f = (e) => new Promise((t) => setTimeout(t, e));
			xe = new Ha({
				host: c,
				settings: () => p.get_settings().illustration,
				prompt_context: o,
				resolve_analysis_key: e,
				new_slot_id: Wa,
				new_generation_id: () => crypto.randomUUID(),
				wait: f,
				on_attempt: n
			}), j = new Qa({
				build_request: s.build_request,
				submit: u,
				jobs: r,
				comfyui_character_prompt_mode: d
			}), be = new ro({
				host: c,
				on_attempt: n,
				settings: () => p.get_settings().illustration,
				auto_generation_enabled: () => p.get_settings().auto_generation_enabled,
				prompt_context: o,
				wardrobe: new jo({
					host: c,
					library: Eo(A),
					run: xe.create_wardrobe_executor(),
					new_id: () => crypto.randomUUID(),
					async character_tags(e, t) {
						let { resolve_character_tags: n } = await import("./chunks/character_tags-Czk8pQ_n.js");
						return n(e, t, async (e) => {
							try {
								return (await we.lookup(e))?.results ?? null;
							} catch {
								return null;
							}
						});
					}
				}),
				...s,
				edits_available: () => D === "novelai",
				comfyui_character_prompt_mode: d,
				resolve_analysis_key: e,
				submit: u,
				jobs: r,
				new_slot_id: Wa,
				new_generation_id: () => crypto.randomUUID(),
				wait: f,
				analysis_runner: xe,
				single_image_runner: j
			}), l.push(new Ja(be, c));
			let h = be, g = p.get_settings().illustration.inline_analysis;
			a.push(he.subscribe((e) => {
				e.settings.illustration.inline_analysis !== g && (g = e.settings.illustration.inline_analysis, h.sync_inline_structure().catch(() => {}));
			})), _ !== null && l.push(new Mo(c, () => p.get_settings().world_info_overrides, _));
		}
		return i;
	}), r.generation), Ce = e.create_vocabulary_worker === void 0 ? cu() : e.create_vocabulary_worker, we = o("vocabulary", u === null ? Y(tu) : Ce === null ? Y("This host has no Worker constructor, so vocabulary search cannot run") : X(() => gl({
		database: u,
		namespace: m,
		now: h,
		remote_settings: () => p?.get_settings().vocabulary_remote,
		secrets: w,
		...e.provider_fetch === void 0 ? {} : { fetch_impl: e.provider_fetch },
		register_recreate(e) {
			ne = e;
		},
		on_vocabulary_mutated() {
			re(), E();
		},
		async load_catalog() {
			let { open_vocabulary_catalog: e } = await import("./chunks/vocabulary_catalog_client-BeSryrZk.js").then((e) => e.t);
			return e({
				current_extension_version: n,
				remote: p?.get_settings().vocabulary_remote ?? {
					catalog_url: "",
					token_saved: !1,
					sources: []
				},
				secrets: w,
				open_database_impl: () => Promise.resolve(u)
			});
		},
		async create_client() {
			let { VocabularyClient: e } = await import("./chunks/vocabulary_client-BsYPXAJk.js");
			return new e({ create_worker: Ce });
		},
		async read_active_package() {
			let { VocabularyPackageStore: e } = await import("./chunks/src-DO2LaL_j.js").then((e) => e.t), t = await new e(u, "vocabulary").find_active_or_confirmed();
			return t === null ? null : {
				package_id: t.manifest.package_id,
				data_version: t.manifest.data_version,
				record_count: t.manifest.record_count
			};
		}
	})), r.vocabulary), Te = o("diagnostics", X(() => Os({
		capability_matrix: s,
		helper_version: e.probe.ready ? e.probe.helper_version : null,
		timeline: te,
		resolutions: () => i,
		settings: () => p?.get_settings() ?? null,
		estimate_storage: e.estimate_storage ?? su,
		extension_version: n
	})), r.diagnostics);
	E = () => {
		Te.refresh().catch(() => void 0);
	};
	let Ee = c === null || p === null ? null : To({
		host: c,
		settings: () => p.get_settings().translation,
		vocabulary: we
	});
	return Ee?.clear_cache !== void 0 && (re = () => {
		Ee.clear_cache?.();
	}), {
		capabilities: {
			generation: Se,
			profiles: ge,
			prompt_presets: _e,
			assets: A,
			gallery: ye,
			vocabulary: we,
			diagnostics: Te,
			settings: he,
			novelai: pe
		},
		resolutions: i,
		host: c,
		illustrations: be,
		analysis_runner: xe,
		single_image_runner: j,
		slims: _,
		translator: Ee,
		modules: l,
		async dispose() {
			for (let e of [...a].reverse()) try {
				await e();
			} catch {}
			await _?.flush?.(), await p?.stop();
		}
	};
}
//#endregion
//#region src/bootstrap/startup_error.ts
var du = "https://github.com/N0VI028/JS-Slash-Runner";
function fu(e) {
	if (e.ready) return {
		state: "ready",
		title: "Inkwell ready",
		message: `Connected through JS Slash Runner ${e.helper_version}.`
	};
	let t = `JS Slash Runner ${Xr} or newer is required.`;
	switch (e.error_code) {
		case "tavern_helper_missing": return {
			state: "blocked",
			title: "JS Slash Runner is required",
			message: t,
			update_url: du
		};
		case "helper_version_invalid": return {
			state: "blocked",
			title: "JS Slash Runner version is invalid",
			message: `Inkwell could not verify the installed version. ${t}`,
			update_url: du
		};
		case "helper_version_unsupported": return {
			state: "blocked",
			title: "Update JS Slash Runner",
			message: t,
			update_url: du
		};
		case "helper_api_incomplete": return {
			state: "blocked",
			title: "JS Slash Runner API is incomplete",
			message: `Required public capabilities are unavailable. ${t}`,
			update_url: du
		};
	}
}
function pu(e) {
	return {
		state: "failed",
		title: "Inkwell could not start",
		message: "Runtime initialization failed.",
		detail: e instanceof Error ? `${e.name}: ${e.message}` : String(e)
	};
}
//#endregion
//#region src/bootstrap/bootstrap.ts
async function mu(e = {}) {
	let t = e.document ?? document, n = e.globals ?? globalThis, r = si(n), i, a, o = null, s = null;
	try {
		o = await uu({
			...e.composition,
			probe: r,
			globals: n,
			extension_version: e.version ?? "development"
		});
	} catch (e) {
		console.error("[Inkwell] Startup failed while composing capabilities", e), s = e ?? /* @__PURE__ */ Error("Composition failed");
	}
	let c = r.ready ? new xn([...e.modules ?? [], ...o?.modules ?? []]) : void 0;
	if (!r.ready) i = "blocked", a = fu(r);
	else if (s !== null) i = "failed", a = pu(s);
	else try {
		await c?.start_all(), i = "ready", a = fu(r);
	} catch (e) {
		console.error("[Inkwell] Startup failed while starting runtime modules", e), i = "failed", a = pu(e);
	}
	let l = va(t, e.stylesheet ?? ""), u = Dt(), d = await o?.capabilities.settings.load().then((e) => e.settings.locale).catch(() => null), f = () => {
		try {
			return o?.host?.get_locale() ?? navigator.language;
		} catch {
			return navigator.language;
		}
	};
	u.apply_locale(d ?? "auto", f());
	let p = o?.capabilities.settings.subscribe((e) => {
		u.apply_locale(e.settings.locale, f());
	}), m = o?.slims ?? null, h = Je(), g = Fe($i, {
		status: a,
		probe: r,
		version: e.version ?? "development",
		portalTarget: l.portal_element,
		hostElement: l.host_element,
		shadowRoot: Ae(l.shadow_root),
		capabilities: o?.capabilities,
		host: o?.host ? Ae(o.host) : null,
		illustrations: o?.illustrations ? Ae(o.illustrations) : null,
		translator: o?.translator ?? null,
		slims: m ? Ae(m) : null
	});
	g.config.errorHandler = (e, t, n) => {
		console.error(`[Inkwell] Unhandled error in ${n}`, e);
	};
	let _ = na(t);
	g.use(h), g.use(u.i18n), g.onUnmount(() => {
		p?.(), l.remove(), _();
	});
	try {
		g.mount(l.app_element);
	} catch (e) {
		throw l.remove(), await c?.stop_all(), e;
	}
	let v = !1;
	return {
		state: i,
		probe: r,
		resolutions: o?.resolutions ?? [],
		async dispose() {
			if (v) return;
			v = !0;
			let t = [];
			try {
				g.unmount();
			} catch (e) {
				t.push(e);
			}
			for (let n of e.owned_resources?.subscriptions ?? []) try {
				n();
			} catch (e) {
				t.push(e);
			}
			for (let n of e.owned_resources?.object_urls ?? []) try {
				URL.revokeObjectURL(n);
			} catch (e) {
				t.push(e);
			}
			l.remove();
			try {
				await o?.dispose();
			} catch (e) {
				t.push(e);
			}
			try {
				await c?.stop_all();
			} catch (e) {
				t.push(e);
			}
			if (t.length > 0) throw AggregateError(t, "TavernCanvas cleanup failed");
		}
	};
}
//#endregion
//#region src/bootstrap/host_readiness.ts
function hu(e, t) {
	if (!((typeof e != "object" || !e) && typeof e != "function")) try {
		return Reflect.get(e, t);
	} catch {
		return;
	}
}
function gu(e) {
	let t = hu(e, "SillyTavern"), n = hu(t, "getContext");
	if (typeof n != "function") return Promise.resolve();
	let r;
	try {
		r = Reflect.apply(n, t, []);
	} catch {
		return Promise.resolve();
	}
	let i = hu(r, "eventSource"), a = hu(hu(r, "eventTypes"), "APP_READY"), o = hu(i, "on"), s = hu(i, "removeListener");
	if (typeof a != "string" || typeof o != "function") return Promise.resolve();
	let { promise: c, resolve: l } = Promise.withResolvers(), u = !1, d = () => {
		if (!u) {
			if (u = !0, typeof s == "function") try {
				Reflect.apply(s, i, [a, d]);
			} catch {}
			l(void 0);
		}
	};
	try {
		Reflect.apply(o, i, [a, d]);
	} catch {
		d();
	}
	return c;
}
//#endregion
//#region src/index.ts
function _u() {
	bl(globalThis, xl);
}
globalThis.inkwellGenerateInterceptor = pr;
var vu = gu(globalThis).then(() => mu({
	stylesheet: da,
	version: "3.0.0"
}));
//#endregion
export { vu as bootstrap_handle, _u as register_chat_surface };
