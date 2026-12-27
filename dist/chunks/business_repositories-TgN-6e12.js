import { b as e, c as t, g as n, i as r, m as i, n as a, o, p as s, r as c, t as l, v as u } from "./schemas-CDu7rfPW.js";
import { t as ee } from "./generation-Bx45mQRy.js";
import { a as te } from "./common-IZ9FlzHn.js";
import { n as ne, r as re } from "./provider-pNTasmS7.js";
import { r as ie } from "./build-BuoQvaQ2.js";
//#region ../../packages/contracts/src/gallery.ts
var ae = s({
	positive_prompt: i().max(12e3).optional(),
	negative_prompt: i().max(4e3).optional(),
	model_id: i().trim().min(1).max(200).optional(),
	seed: te.optional(),
	steps: t().int().min(1).max(200).optional(),
	cfg_scale: t().min(0).max(100).optional(),
	sampler: i().trim().min(1).max(128).optional()
}), oe = s({
	note: i().max(4e3).optional(),
	tags: a(i().trim().min(1).max(64)).max(64).optional(),
	...ae.shape
}), se = "tavern_canvas_v3", d = l([
	"prompt_preset",
	"workflow",
	"vibe",
	"character",
	"outfit",
	"lora",
	"prompt_tag",
	"creation",
	"opening"
]), ce = {
	provider_profiles: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"provider_id",
			"updated_at"
		],
		since_version: 1
	},
	assets: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"category",
			"updated_at"
		],
		since_version: 13
	},
	settings_documents: {
		key_path: "record_key",
		indexes: ["namespace", "updated_at"],
		since_version: 13
	},
	custom_vocabulary_tags: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"tag",
			"updated_at"
		],
		since_version: 13
	},
	vocabulary_packages: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"data_version",
			"state"
		],
		since_version: 1
	},
	vocabulary_shards: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"data_version",
			"kind"
		],
		since_version: 1
	},
	image_records: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"sha256",
			"created_at",
			"last_accessed_at",
			"pinned"
		],
		since_version: 1
	},
	image_blobs: {
		key_path: "sha256",
		indexes: ["ref_count", "byte_length"],
		since_version: 1
	},
	image_thumbnails: {
		key_path: "sha256",
		indexes: [],
		since_version: 10
	},
	generation_jobs: {
		key_path: "record_key",
		indexes: [
			"namespace",
			"request_id",
			"request_digest",
			"state",
			"updated_at"
		],
		since_version: 1
	},
	novelai_vibe_encodings: {
		key_path: "record_key",
		indexes: ["namespace", "updated_at"],
		since_version: 4
	},
	provider_input_assets: {
		key_path: "record_key",
		indexes: ["namespace", "updated_at"],
		since_version: 4
	}
}, le = [
	"knowledge_entries",
	"vocabularies",
	"vocabulary_groups",
	"migration_journal",
	"legacy_preferences",
	"llm_connections",
	"regex_rules"
], ue = [
	{
		store_name: "prompt_presets",
		category: "prompt_preset"
	},
	{
		store_name: "comfy_workflows",
		category: "workflow"
	},
	{
		store_name: "novelai_vibes",
		category: "vibe"
	},
	{
		store_name: "character_profiles",
		category: "character",
		reset_version: 9
	},
	{
		store_name: "outfit_profiles",
		category: "outfit",
		reset_version: 9
	},
	{
		store_name: "lora_profiles",
		category: "lora"
	},
	{
		store_name: "prompt_tag_presets",
		category: "prompt_tag"
	},
	{
		store_name: "creation_records",
		category: "creation"
	},
	{
		store_name: "opening_records",
		category: "opening"
	}
], de = /(credential|secret|token(?!s)|authorization|auth|header|apikey|password|passwd|privatekey|accesskey|refreshtoken)/u;
function f(e, t, n, r) {
	if (e === null || typeof e == "string" || typeof e == "boolean") return e;
	if (typeof e == "number") {
		if (Number.isFinite(e)) return e;
		throw TypeError(`${t} must contain finite JSON numbers`);
	}
	if (typeof e != "object") throw TypeError(`${t} must be JSON serializable`);
	if (typeof Blob < "u" && e instanceof Blob || e instanceof ArrayBuffer || e instanceof Date || e instanceof Map || e instanceof Set) throw TypeError(`${t} must not contain structured non-JSON values`);
	if (r.has(e)) throw TypeError(`${t} must not contain cycles`);
	r.add(e);
	try {
		if (Array.isArray(e)) {
			let i = Array(e.length);
			for (let a = 0; a < e.length; a += 1) i[a] = f(e[a], `${t}[${String(a)}]`, n, r);
			return i;
		}
		let i = Object.getPrototypeOf(e);
		if (i !== Object.prototype && i !== null) throw TypeError(`${t} must contain plain objects`);
		let a = {};
		for (let i of Reflect.ownKeys(e)) {
			if (typeof i != "string") throw TypeError(`${t} must not contain symbol keys`);
			if (n) {
				let e = i.toLowerCase().replace(/[^a-z0-9]/gu, "");
				if (de.test(e)) throw TypeError(`${t}.${i} contains a credential-like field`);
			}
			a[i] = f(e[i], `${t}.${i}`, n, r);
		}
		return a;
	} finally {
		r.delete(e);
	}
}
function fe(e) {
	try {
		return f(e, "payload", !1, /* @__PURE__ */ new WeakSet()), !0;
	} catch {
		return !1;
	}
}
var p = r(fe, "payload must be serializable JSON"), m = i().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u), h = i().regex(/^[a-f0-9]{64}$/u), g = e({ offset: !0 }), _ = i().min(1).max(128).refine((e) => e === e.trim(), "namespace must not have surrounding whitespace").refine((e) => !e.includes("\0"), "namespace must not contain NUL"), pe = {
	schema_version: o(1),
	id: m,
	namespace: _,
	record_key: i().min(1),
	created_at: g,
	updated_at: g,
	payload: p.optional()
};
function v(e) {
	return s({
		...pe,
		...e
	});
}
var y = i().min(1).max(128), me = n([t().int().nonnegative(), i().min(1).max(128)]), he = i().min(1).max(64), ge = i().min(1).max(128), b = v({ provider_id: y }), x = v({ category: d }), _e = v({}), ve = v({}), ye = v({}), be = v({}), xe = v({}), Se = v({}), Ce = v({}), we = v({}), Te = v({}), S = i().trim().min(1).max(128).regex(/^[A-Za-z0-9._-]+$/u, "settings document key must contain only letters, digits, '.', '_' or '-'"), C = s({
	schema_version: o(1),
	key: S,
	namespace: _,
	record_key: i().min(1),
	created_at: g,
	updated_at: g,
	payload: p
}), w = i().trim().min(1).max(256).refine((e) => !e.includes("\0"), "tag must not contain NUL"), T = s({
	schema_version: o(1),
	namespace: _,
	tag: w,
	record_key: i().min(1),
	translation: i().trim().max(512).optional(),
	aliases: a(i().trim().min(1).max(256)).max(32).default([]),
	category: i().trim().max(64).optional(),
	popularity: t().int().nonnegative().default(0),
	description: i().trim().max(4096).optional(),
	created_at: g,
	updated_at: g
}), E = v({
	data_version: me,
	state: he
}), D = v({
	data_version: me,
	kind: ge
}), O = v({
	image_sha256: h,
	model_id: i().min(1).max(128),
	information_extracted: t().min(0).max(1),
	encoding: i().min(1).max(4e7)
}), k = v({
	sha256: h,
	last_accessed_at: g,
	pinned: c()
}), A = r((e) => typeof Blob < "u" && e instanceof Blob || e instanceof ArrayBuffer, "expected a Blob or ArrayBuffer"), j = s({
	sha256: h,
	ref_count: t().int().nonnegative(),
	byte_length: t().int().nonnegative(),
	blob: A
}), Ee = s({
	sha256: h,
	media_type: l([
		"image/webp",
		"image/jpeg",
		"image/png"
	]),
	blob: A
}), M = v({
	media_type: l([
		"image/png",
		"image/jpeg",
		"image/webp"
	]),
	byte_length: t().int().positive(),
	blob: A
}), De = s({
	generation_anchor: h,
	scene_description: i().trim().min(1).max(12e3),
	negative_constraints: i().trim().max(4e3).optional(),
	context_turns: t().int().min(0).max(12).optional(),
	style_preset_id: m.optional(),
	image_count: t().int().min(1).max(4).optional()
}), N = v({
	request_id: m,
	request_digest: h,
	generation_anchor: h,
	source_anchor: h,
	chat_id: i().min(1).max(512),
	requested_swipe_id: t().int().nonnegative(),
	provider_id: y,
	arguments: De,
	state: l([
		"queued",
		"preparing",
		"submitting",
		"running",
		"completed",
		"failed",
		"cancelled",
		"attached",
		"orphaned"
	]),
	error: ne.nullable(),
	image_ids: a(m),
	automatic: c().optional()
}), Oe = {
	provider_profiles: b,
	vocabulary_packages: E,
	vocabulary_shards: D,
	image_records: k,
	generation_jobs: N,
	novelai_vibe_encodings: O,
	provider_input_assets: M
};
function P(e) {
	return f(e, "payload", !1, /* @__PURE__ */ new WeakSet());
}
function ke(e) {
	return f(e, "payload", !0, /* @__PURE__ */ new WeakSet());
}
function Ae(e, t, n) {
	if (_.parse(e), m.parse(t), n !== `${e}:${t}`) throw TypeError("record_key must equal namespace + ':' + id");
}
function je(e, t, n, r) {
	if (_.parse(e), d.parse(t), m.parse(n), r !== `${e}:${t}:${n}`) throw TypeError("record_key must equal namespace + ':' + category + ':' + id");
}
function Me(e, t, n) {
	if (_.parse(e), S.parse(t), n !== `${e}:${t}`) throw TypeError("record_key must equal namespace + ':' + key");
}
function F(e, t, n) {
	if (_.parse(e), n !== `${e}:${w.parse(t)}`) throw TypeError("record_key must equal namespace + ':' + tag");
}
function Ne(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let n = e, r = n.namespace, i = n.id, a = typeof r == "string" && typeof i == "string" ? `${r}:${t}:${i}` : typeof n.record_key == "string" && n.record_key.length > 0 ? `${t}:${n.record_key}` : null;
	return a === null ? null : {
		...n,
		category: t,
		record_key: a
	};
}
function Pe(e, t, n, r, i) {
	if (t >= 13) return;
	for (let t of le) e.objectStoreNames.contains(t) && e.deleteObjectStore(t);
	for (let [n, i] of Object.entries(ce)) {
		let a = e.objectStoreNames.contains(n), o = a && (i.reset_version ?? 0) > t;
		if (o && e.deleteObjectStore(n), !a || o) {
			let t = e.createObjectStore(n, { keyPath: i.key_path });
			for (let e of i.indexes) t.createIndex(e, e);
			continue;
		}
		let s = r.objectStore(n);
		for (let e of i.indexes) s.indexNames.contains(e) || s.createIndex(e, e);
	}
	let a = [];
	for (let n of ue) if (e.objectStoreNames.contains(n.store_name)) {
		if ((n.reset_version ?? 0) > t) {
			e.deleteObjectStore(n.store_name);
			continue;
		}
		a.push(n);
	}
	if (a.length === 0) return;
	let o = ie(e), s = ie(r), c = s.objectStore("assets"), l = a.length;
	for (let e of a) {
		let t = s.objectStore(e.store_name).getAll();
		t.onsuccess = () => {
			try {
				let n = t.result;
				for (let t of n) {
					let n = Ne(t, e.category);
					n !== null && c.put(n);
				}
				if (--l, l === 0) for (let e of a) o.objectStoreNames.contains(e.store_name) && o.deleteObjectStore(e.store_name);
			} catch {
				s.abort();
			}
		}, t.onerror = () => {
			s.abort();
		};
	}
}
//#endregion
//#region ../../packages/storage/src/repository.ts
var I = class extends Error {
	issues;
	constructor(e, t = []) {
		super(e), this.name = "RepositoryValidationError", this.issues = t;
	}
}, L = class extends Error {
	constructor(e, t) {
		super(`A record already exists in ${e}: ${t}`), this.name = "RepositoryDuplicateError";
	}
}, R = class extends Error {
	constructor(e, t) {
		super(`No record exists in ${e}: ${t}`), this.name = "RepositoryNotFoundError";
	}
};
function Fe(e) {
	return e instanceof Error && e.name === "ConstraintError";
}
function Ie(e) {
	if (e.mode === "readonly") throw TypeError("A readwrite transaction is required for this repository method");
}
function z(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e) || Object.getOwnPropertySymbols(e).length > 0) throw new I(t);
	return e;
}
function B(e, t, n) {
	if (!Object.hasOwn(e, "payload")) return {
		has_payload: !1,
		payload: void 0
	};
	if (e.payload === void 0) throw new I(n);
	try {
		return {
			has_payload: !0,
			payload: t ? ke(e.payload) : P(e.payload)
		};
	} catch (e) {
		throw new I(e instanceof Error ? e.message : n);
	}
}
function V(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) n !== "payload" && (t[n] = r);
	return t;
}
var H = class {
	database;
	store_name;
	schema;
	rejects_provider_secrets;
	constructor(e, t, n = Oe[t], r = !1) {
		this.database = e, this.store_name = t, this.schema = n, this.rejects_provider_secrets = r;
	}
	async get(e, t, n) {
		let r = this.record_key(e, t);
		return this.run_read(n, async (e) => {
			let t = await this.store(e).get(r);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t) {
		let n = _.parse(e);
		return this.run_read(t, async (e) => {
			let t = (await this.store(e).index("namespace").getAll(n)).map((e) => this.validate_loaded(e));
			return t.sort((e, t) => e.id < t.id ? -1 : +(e.id > t.id)), t;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await this.run_write(n, async (e) => {
			try {
				await this.store(e).add(r);
			} catch (e) {
				throw Fe(e) ? new L(this.store_name, r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await this.run_write(n, async (e) => {
			let t = this.store(e), n = await t.get(r.record_key);
			if (n === void 0) throw new R(this.store_name, r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await this.run_write(n, async (e) => {
			await this.store(e).put(r);
		});
	}
	async delete(e, t, n) {
		let r = this.record_key(e, t);
		await this.run_write(n, async (e) => {
			await this.store(e).delete(r);
		});
	}
	store(e) {
		return e.objectStore(this.store_name);
	}
	record_key(e, t) {
		return `${_.parse(e)}:${m.parse(t)}`;
	}
	prepare_record(e, t) {
		let n = _.parse(e), r = z(t, "Record must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new I("Record namespace does not match the method namespace");
		if (typeof r.id != "string") throw new I("Record id must be a UUID");
		let i = m.safeParse(r.id);
		if (!i.success) throw new I("Record id must be a UUID", i.error.issues);
		let a = `${n}:${i.data}`;
		if (r.record_key !== void 0 && r.record_key !== a) throw new I("Record key does not match namespace and id");
		let { has_payload: o, payload: s } = B(r, this.rejects_provider_secrets, "Payload must be serializable JSON"), c = V(r);
		c.namespace = n, c.record_key = a;
		let l = this.schema.safeParse(c);
		if (!l.success) throw new I("Record failed schema validation", l.error.issues);
		return Ae(l.data.namespace, l.data.id, l.data.record_key), o && s !== void 0 ? {
			...l.data,
			payload: s
		} : l.data;
	}
	validate_loaded(e) {
		let t = z(e, "Stored record must be a plain object"), { has_payload: n, payload: r } = B(t, this.rejects_provider_secrets, "Stored payload must be serializable JSON"), i = n ? V(t) : t, a = this.schema.safeParse(i);
		if (!a.success) throw new I("Stored record failed schema validation", a.error.issues);
		try {
			Ae(a.data.namespace, a.data.id, a.data.record_key);
		} catch (e) {
			throw new I(e instanceof Error ? e.message : "Stored record failed derived-key validation");
		}
		return n && r !== void 0 ? {
			...a.data,
			payload: r
		} : a.data;
	}
	async run_read(e, t) {
		if (e !== void 0) return t(e);
		let n = this.database.transaction(this.store_name, "readonly");
		try {
			let e = await t(n);
			return await n.done, e;
		} catch (e) {
			try {
				await n.done;
			} catch {}
			throw e;
		}
	}
	async run_write(e, t) {
		if (e !== void 0) return Ie(e), t(e);
		let n = this.database.transaction(this.store_name, "readwrite");
		try {
			let e = await t(n);
			return await n.done, e;
		} catch (e) {
			try {
				n.abort();
			} catch {}
			try {
				await n.done;
			} catch {}
			throw e;
		}
	}
}, Le = l([
	"image/png",
	"image/jpeg",
	"image/webp",
	"video/mp4"
]), Re = s({
	chat_id: i().trim().min(1).max(512),
	message_id: i().trim().min(1).max(512),
	swipe_id: t().int().nonnegative()
}), U = s({
	provider_id: re,
	source_message: Re.nullable(),
	generation_parameters: ee,
	media_type: Le,
	width: t().int().positive().optional(),
	height: t().int().positive().optional(),
	persisted_url: u().max(2048).optional(),
	detached_from_message: c().default(!1),
	corrupted: c().default(!1),
	quarantined: c().default(!1),
	note: i().max(4e3).optional(),
	tags: a(i().trim().min(1).max(64)).max(64).optional(),
	generation_metadata: ae.optional(),
	duration_ms: t().int().positive().optional(),
	poster_image_id: m.optional(),
	source_job_id: m.optional()
}), W = k.extend(U.shape), G = n([k, W]);
function ze(e) {
	return "media_type" in e;
}
var Be = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
], Ve = [
	255,
	216,
	255
], He = [
	82,
	73,
	70,
	70
], Ue = [
	87,
	69,
	66,
	80
], We = [
	102,
	116,
	121,
	112
];
function K(e, t, n = 0) {
	return e.length < n + t.length ? !1 : t.every((t, r) => e[n + r] === t);
}
function Ge(e) {
	if (K(e, Be)) return "image/png";
	if (K(e, Ve)) return "image/jpeg";
	if (K(e, He) && K(e, Ue, 8)) return "image/webp";
	if (K(e, We, 4)) return "video/mp4";
}
//#endregion
//#region ../../packages/storage/src/repositories/job_repository.ts
var q = class extends H {
	constructor(e) {
		super(e, "generation_jobs", N);
	}
};
function Ke(e) {
	return new q(e);
}
//#endregion
//#region ../../packages/storage/src/repositories/business_repositories.ts
function J(e) {
	return e instanceof Error && e.name === "ConstraintError";
}
function Y(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e) || Object.getOwnPropertySymbols(e).length > 0) throw new I(t);
	return e;
}
function X(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) n !== "payload" && (t[n] = r);
	return t;
}
async function Z(e, t, n, r) {
	if (n !== void 0) return r(n);
	let i = e.transaction(t, "readonly");
	try {
		let e = await r(i);
		return await i.done, e;
	} catch (e) {
		try {
			await i.done;
		} catch {}
		throw e;
	}
}
async function Q(e, t, n, r) {
	if (n !== void 0) {
		if (n.mode === "readonly") throw TypeError("A readwrite transaction is required for this repository method");
		return r(n);
	}
	let i = e.transaction(t, "readwrite");
	try {
		let e = await r(i);
		return await i.done, e;
	} catch (e) {
		try {
			i.abort();
		} catch {}
		try {
			await i.done;
		} catch {}
		throw e;
	}
}
var qe = class extends H {
	constructor(e) {
		super(e, "provider_profiles", b, !0);
	}
}, Je = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t, n, r) {
		let i = this.record_key(e, t, n);
		return Z(this.database, "assets", r, async (e) => {
			let t = await e.objectStore("assets").get(i);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t, n) {
		let r = _.parse(e), i = t === void 0 ? void 0 : d.parse(t);
		return Z(this.database, "assets", n, async (e) => {
			let t = await e.objectStore("assets").index("namespace").getAll(r), n = [];
			for (let e of t) i !== void 0 && typeof e == "object" && e && e.category !== i || n.push(this.validate_loaded(e));
			return n.sort((e, t) => e.category === t.category ? e.id < t.id ? -1 : +(e.id > t.id) : e.category < t.category ? -1 : 1), n;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "assets", n, async (e) => {
			try {
				await e.objectStore("assets").add(r);
			} catch (e) {
				throw J(e) ? new L("assets", r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "assets", n, async (e) => {
			let t = e.objectStore("assets"), n = await t.get(r.record_key);
			if (n === void 0) throw new R("assets", r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "assets", n, async (e) => {
			await e.objectStore("assets").put(r);
		});
	}
	async delete(e, t, n, r) {
		let i = this.record_key(e, t, n);
		await Q(this.database, "assets", r, async (e) => {
			await e.objectStore("assets").delete(i);
		});
	}
	record_key(e, t, n) {
		return `${_.parse(e)}:${d.parse(t)}:${m.parse(n)}`;
	}
	prepare_record(e, t) {
		let n = _.parse(e), r = Y(t, "Asset record must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new I("Record namespace does not match the method namespace");
		let i = d.safeParse(r.category);
		if (!i.success) throw new I("Asset category is invalid", i.error.issues);
		let a = m.safeParse(r.id);
		if (!a.success) throw new I("Record id must be a UUID", a.error.issues);
		let o = `${n}:${i.data}:${a.data}`;
		if (r.record_key !== void 0 && r.record_key !== o) throw new I("Record key does not match namespace, category, and id");
		let s, c = Object.hasOwn(r, "payload");
		if (c) {
			if (r.payload === void 0) throw new I("Payload must be serializable JSON");
			try {
				s = P(r.payload);
			} catch (e) {
				throw new I(e instanceof Error ? e.message : "Payload must be serializable JSON");
			}
		}
		let l = X(r);
		l.namespace = n, l.record_key = o;
		let u = x.safeParse(l);
		if (!u.success) throw new I("Asset record failed schema validation", u.error.issues);
		return je(u.data.namespace, u.data.category, u.data.id, u.data.record_key), c && s !== void 0 ? {
			...u.data,
			payload: s
		} : u.data;
	}
	validate_loaded(e) {
		let t = Y(e, "Stored asset record must be a plain object"), n, r = Object.hasOwn(t, "payload");
		if (r) {
			if (t.payload === void 0) throw new I("Stored payload must be serializable JSON");
			try {
				n = P(t.payload);
			} catch (e) {
				throw new I(e instanceof Error ? e.message : "Stored payload must be serializable JSON");
			}
		}
		let i = r ? X(t) : t, a = x.safeParse(i);
		if (!a.success) throw new I("Stored asset record failed schema validation", a.error.issues);
		try {
			je(a.data.namespace, a.data.category, a.data.id, a.data.record_key);
		} catch (e) {
			throw new I(e instanceof Error ? e.message : "Stored asset record failed derived-key validation");
		}
		return r && n !== void 0 ? {
			...a.data,
			payload: n
		} : a.data;
	}
}, $ = class {
	category;
	assets;
	constructor(e, t) {
		this.category = t, this.assets = new Je(e);
	}
	async get(e, t, n) {
		let r = await this.assets.get(e, this.category, t, n);
		return r === null ? null : this.from_asset(r);
	}
	async list(e, t) {
		return (await this.assets.list(e, this.category, t)).map((e) => this.from_asset(e));
	}
	async create(e, t, n) {
		await this.assets.create(e, this.to_asset(e, t), n);
	}
	async update(e, t, n) {
		await this.assets.update(e, this.to_asset(e, t), n);
	}
	async put(e, t, n) {
		await this.assets.put(e, this.to_asset(e, t), n);
	}
	async delete(e, t, n) {
		await this.assets.delete(e, this.category, t, n);
	}
	to_asset(e, t) {
		let n = Y(t, "Record must be a plain object"), r = _.parse(e);
		if (n.namespace !== void 0 && n.namespace !== r) throw new I("Record namespace does not match the method namespace");
		let i = m.safeParse(n.id);
		if (!i.success) throw new I("Record id must be a UUID", i.error.issues);
		let a = `${r}:${i.data}`;
		if (n.record_key !== void 0 && n.record_key !== a) throw new I("Record key does not match namespace and id");
		return {
			...n,
			namespace: r,
			category: this.category,
			record_key: `${r}:${this.category}:${i.data}`
		};
	}
	from_asset(e) {
		return {
			schema_version: e.schema_version,
			id: e.id,
			namespace: e.namespace,
			record_key: `${e.namespace}:${e.id}`,
			created_at: e.created_at,
			updated_at: e.updated_at,
			...e.payload === void 0 ? {} : { payload: e.payload }
		};
	}
}, Ye = class extends $ {
	constructor(e) {
		super(e, "prompt_preset");
	}
}, Xe = class extends $ {
	constructor(e) {
		super(e, "workflow");
	}
}, Ze = class extends $ {
	constructor(e) {
		super(e, "vibe");
	}
}, Qe = class extends $ {
	constructor(e) {
		super(e, "character");
	}
}, $e = class extends $ {
	constructor(e) {
		super(e, "outfit");
	}
}, et = class extends $ {
	constructor(e) {
		super(e, "prompt_tag");
	}
}, tt = class extends $ {
	constructor(e) {
		super(e, "creation");
	}
}, nt = class extends $ {
	constructor(e) {
		super(e, "opening");
	}
}, rt = class extends $ {
	constructor(e) {
		super(e, "lora");
	}
}, it = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t, n) {
		let r = this.record_key(e, t);
		return Z(this.database, "settings_documents", n, async (e) => {
			let t = await e.objectStore("settings_documents").get(r);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t) {
		let n = _.parse(e);
		return Z(this.database, "settings_documents", t, async (e) => {
			let t = (await e.objectStore("settings_documents").index("namespace").getAll(n)).map((e) => this.validate_loaded(e));
			return t.sort((e, t) => e.key < t.key ? -1 : +(e.key > t.key)), t;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "settings_documents", n, async (e) => {
			try {
				await e.objectStore("settings_documents").add(r);
			} catch (e) {
				throw J(e) ? new L("settings_documents", r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "settings_documents", n, async (e) => {
			let t = e.objectStore("settings_documents"), n = await t.get(r.record_key);
			if (n === void 0) throw new R("settings_documents", r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "settings_documents", n, async (e) => {
			await e.objectStore("settings_documents").put(r);
		});
	}
	async upsert(e, t, n, r = (/* @__PURE__ */ new Date()).toISOString(), i) {
		let a = _.parse(e), o = S.parse(t);
		return Q(this.database, "settings_documents", i, async (e) => {
			let t = e.objectStore("settings_documents"), i = `${a}:${o}`, s = await t.get(i), c = s === void 0 ? r : this.validate_loaded(s).created_at, l = this.prepare_record(a, {
				schema_version: 1,
				key: o,
				namespace: a,
				record_key: i,
				created_at: c,
				updated_at: r,
				payload: n
			});
			return await t.put(l), l;
		});
	}
	async delete(e, t, n) {
		let r = this.record_key(e, t);
		await Q(this.database, "settings_documents", n, async (e) => {
			await e.objectStore("settings_documents").delete(r);
		});
	}
	record_key(e, t) {
		return `${_.parse(e)}:${S.parse(t)}`;
	}
	prepare_record(e, t) {
		let n = _.parse(e), r = Y(t, "Settings document must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new I("Document namespace does not match the method namespace");
		let i = S.safeParse(r.key);
		if (!i.success) throw new I("Document key is invalid", i.error.issues);
		let a = `${n}:${i.data}`;
		if (r.record_key !== void 0 && r.record_key !== a) throw new I("Record key does not match namespace and key");
		if (!Object.hasOwn(r, "payload") || r.payload === void 0) throw new I("Settings document payload must be serializable JSON");
		let o;
		try {
			o = P(r.payload);
		} catch (e) {
			throw new I(e instanceof Error ? e.message : "Settings document payload must be serializable JSON");
		}
		let s = X(r);
		s.namespace = n, s.key = i.data, s.record_key = a, s.payload = null;
		let c = C.safeParse(s);
		if (!c.success) throw new I("Settings document failed schema validation", c.error.issues);
		return Me(c.data.namespace, c.data.key, c.data.record_key), {
			...c.data,
			payload: o
		};
	}
	validate_loaded(e) {
		let t = Y(e, "Stored settings document must be a plain object");
		if (!Object.hasOwn(t, "payload") || t.payload === void 0) throw new I("Stored settings document payload is missing");
		let n;
		try {
			n = P(t.payload);
		} catch (e) {
			throw new I(e instanceof Error ? e.message : "Stored settings document payload must be JSON");
		}
		let r = X(t);
		r.payload = null;
		let i = C.safeParse(r);
		if (!i.success) throw new I("Stored settings document failed schema validation", i.error.issues);
		try {
			Me(i.data.namespace, i.data.key, i.data.record_key);
		} catch (e) {
			throw new I(e instanceof Error ? e.message : "Stored settings document failed key validation");
		}
		return {
			...i.data,
			payload: n
		};
	}
}, at = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t, n) {
		let r = this.record_key(e, t);
		return Z(this.database, "custom_vocabulary_tags", n, async (e) => {
			let t = await e.objectStore("custom_vocabulary_tags").get(r);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t) {
		let n = _.parse(e);
		return Z(this.database, "custom_vocabulary_tags", t, async (e) => {
			let t = (await e.objectStore("custom_vocabulary_tags").index("namespace").getAll(n)).map((e) => this.validate_loaded(e));
			return t.sort((e, t) => e.tag < t.tag ? -1 : +(e.tag > t.tag)), t;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "custom_vocabulary_tags", n, async (e) => {
			try {
				await e.objectStore("custom_vocabulary_tags").add(r);
			} catch (e) {
				throw J(e) ? new L("custom_vocabulary_tags", r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "custom_vocabulary_tags", n, async (e) => {
			let t = e.objectStore("custom_vocabulary_tags"), n = await t.get(r.record_key);
			if (n === void 0) throw new R("custom_vocabulary_tags", r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await Q(this.database, "custom_vocabulary_tags", n, async (e) => {
			await e.objectStore("custom_vocabulary_tags").put(r);
		});
	}
	async delete(e, t, n) {
		let r = this.record_key(e, t);
		await Q(this.database, "custom_vocabulary_tags", n, async (e) => {
			await e.objectStore("custom_vocabulary_tags").delete(r);
		});
	}
	record_key(e, t) {
		return `${_.parse(e)}:${w.parse(t)}`;
	}
	prepare_record(e, t) {
		let n = _.parse(e), r = Y(t, "Custom vocabulary tag must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new I("Record namespace does not match the method namespace");
		let i = w.safeParse(r.tag);
		if (!i.success) throw new I("Vocabulary tag is invalid", i.error.issues);
		let a = `${n}:${i.data}`;
		if (r.record_key !== void 0 && r.record_key !== a) throw new I("Record key does not match namespace and tag");
		let o = T.safeParse({
			...r,
			namespace: n,
			tag: i.data,
			record_key: a
		});
		if (!o.success) throw new I("Custom vocabulary tag failed schema validation", o.error.issues);
		return F(o.data.namespace, o.data.tag, o.data.record_key), o.data;
	}
	validate_loaded(e) {
		let t = Y(e, "Stored custom vocabulary tag must be a plain object"), n = T.safeParse(t);
		if (!n.success) throw new I("Stored custom vocabulary tag failed schema validation", n.error.issues);
		try {
			F(n.data.namespace, n.data.tag, n.data.record_key);
		} catch (e) {
			throw new I(e instanceof Error ? e.message : "Stored custom vocabulary tag failed key validation");
		}
		return n.data;
	}
}, ot = class extends H {
	constructor(e) {
		super(e, "vocabulary_packages", E);
	}
}, st = class extends H {
	constructor(e) {
		super(e, "vocabulary_shards", D);
	}
}, ct = class extends H {
	constructor(e) {
		super(e, "image_records", G);
	}
}, lt = class extends H {
	constructor(e) {
		super(e, "novelai_vibe_encodings", O);
	}
}, ut = class extends H {
	constructor(e) {
		super(e, "provider_input_assets", M);
	}
}, dt = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t) {
		let n = h.parse(e);
		return Z(this.database, "image_blobs", t, async (e) => {
			let t = await e.objectStore("image_blobs").get(n);
			return t === void 0 ? null : this.validate(t);
		});
	}
	async list(e) {
		return Z(this.database, "image_blobs", e, async (e) => (await e.objectStore("image_blobs").getAll()).map((e) => this.validate(e)).sort((e, t) => e.sha256 < t.sha256 ? -1 : +(e.sha256 > t.sha256)));
	}
	async create(e, t) {
		let n = this.prepare(e);
		await Q(this.database, "image_blobs", t, async (e) => {
			try {
				await e.objectStore("image_blobs").add(n);
			} catch (e) {
				throw J(e) ? new L("image_blobs", n.sha256) : e;
			}
		});
	}
	async update(e, t) {
		let n = this.prepare(e);
		await Q(this.database, "image_blobs", t, async (e) => {
			let t = e.objectStore("image_blobs");
			if (await t.get(n.sha256) === void 0) throw new R("image_blobs", n.sha256);
			await t.put(n);
		});
	}
	async put(e, t) {
		let n = this.prepare(e);
		await Q(this.database, "image_blobs", t, async (e) => {
			await e.objectStore("image_blobs").put(n);
		});
	}
	async delete(e, t) {
		let n = h.parse(e);
		await Q(this.database, "image_blobs", t, async (e) => {
			await e.objectStore("image_blobs").delete(n);
		});
	}
	prepare(e) {
		let t = j.safeParse(e);
		if (!t.success) throw new I("Image blob failed schema validation", t.error.issues);
		if ((t.data.blob instanceof Blob ? t.data.blob.size : t.data.blob.byteLength) !== t.data.byte_length) throw new I("Image blob byte_length does not match blob data");
		return t.data;
	}
	validate(e) {
		let t = j.safeParse(e);
		if (!t.success) throw new I("Stored image blob failed schema validation", t.error.issues);
		if ((t.data.blob instanceof Blob ? t.data.blob.size : t.data.blob.byteLength) !== t.data.byte_length) throw new I("Image blob byte_length does not match blob data");
		return t.data;
	}
};
function ft(e) {
	return {
		provider_profiles: new qe(e),
		assets: new Je(e),
		settings_documents: new it(e),
		custom_vocabulary_tags: new at(e),
		prompt_presets: new Ye(e),
		comfy_workflows: new Xe(e),
		novelai_vibes: new Ze(e),
		character_profiles: new Qe(e),
		outfit_profiles: new $e(e),
		lora_profiles: new rt(e),
		prompt_tag_presets: new et(e),
		creation_records: new tt(e),
		opening_records: new nt(e),
		vocabulary_packages: new ot(e),
		vocabulary_shards: new st(e),
		image_records: new ct(e),
		image_blobs: new dt(e),
		generation_jobs: new q(e),
		novelai_vibe_encodings: new lt(e),
		provider_input_assets: new ut(e)
	};
}
//#endregion
export { C as A, Se as C, _e as D, xe as E, oe as F, g as M, P as N, Ce as O, Pe as P, Ee as S, Te as T, ve as _, st as a, se as b, Ke as c, G as d, Ge as f, be as g, R as h, ot as i, h as j, b as k, W as l, H as m, dt as n, ft as o, ze as p, it as r, q as s, at as t, U as u, we as v, ye as w, N as x, T as y };
