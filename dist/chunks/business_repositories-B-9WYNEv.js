import { _ as e, a as t, h as n, i as r, l as i, m as a, n as o, r as s, s as c, t as l, x as u, y as ee } from "./schemas-CTGEefgG.js";
import { t as te } from "./generation-BSs6Zsa6.js";
import { a as ne } from "./common-tcHNaaNo.js";
import { n as re, r as ie } from "./provider-0rMvcpa2.js";
import { r as ae } from "./build-BuoQvaQ2.js";
//#region ../../packages/contracts/src/gallery.ts
var d = a({
	positive_prompt: n().max(12e3).optional(),
	negative_prompt: n().max(4e3).optional(),
	model_id: n().trim().min(1).max(200).optional(),
	seed: ne.optional(),
	steps: i().int().min(1).max(200).optional(),
	cfg_scale: i().min(0).max(100).optional(),
	sampler: n().trim().min(1).max(128).optional()
}), oe = a({
	note: n().max(4e3).optional(),
	tags: s(n().trim().min(1).max(64)).max(64).optional(),
	...d.shape
}), se = "tavern_canvas_v3", f = l([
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
	vocabulary_source_files: {
		key_path: "url",
		indexes: [],
		since_version: 14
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
function p(e, t, n, r) {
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
			for (let a = 0; a < e.length; a += 1) i[a] = p(e[a], `${t}[${String(a)}]`, n, r);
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
			a[i] = p(e[i], `${t}.${i}`, n, r);
		}
		return a;
	} finally {
		r.delete(e);
	}
}
function fe(e) {
	try {
		return p(e, "payload", !1, /* @__PURE__ */ new WeakSet()), !0;
	} catch {
		return !1;
	}
}
var m = t(fe, "payload must be serializable JSON"), h = n().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u), g = n().regex(/^[a-f0-9]{64}$/u), _ = u({ offset: !0 }), v = n().min(1).max(128).refine((e) => e === e.trim(), "namespace must not have surrounding whitespace").refine((e) => !e.includes("\0"), "namespace must not contain NUL"), pe = {
	schema_version: c(1),
	id: h,
	namespace: v,
	record_key: n().min(1),
	created_at: _,
	updated_at: _,
	payload: m.optional()
};
function y(e) {
	return a({
		...pe,
		...e
	});
}
var b = n().min(1).max(128), me = e([i().int().nonnegative(), n().min(1).max(128)]), he = n().min(1).max(64), ge = n().min(1).max(128), x = y({ provider_id: b }), _e = y({ category: f }), ve = y({}), ye = y({}), be = y({}), xe = y({}), Se = y({}), Ce = y({}), we = y({}), Te = y({}), Ee = y({}), S = n().trim().min(1).max(128).regex(/^[A-Za-z0-9._-]+$/u, "settings document key must contain only letters, digits, '.', '_' or '-'"), C = a({
	schema_version: c(1),
	key: S,
	namespace: v,
	record_key: n().min(1),
	created_at: _,
	updated_at: _,
	payload: m
}), w = n().trim().min(1).max(256).refine((e) => !e.includes("\0"), "tag must not contain NUL"), T = a({
	schema_version: c(1),
	namespace: v,
	tag: w,
	record_key: n().min(1),
	translation: n().trim().max(512).optional(),
	aliases: s(n().trim().min(1).max(256)).max(32).default([]),
	category: n().trim().max(64).optional(),
	popularity: i().int().nonnegative().default(0),
	description: n().trim().max(4096).optional(),
	created_at: _,
	updated_at: _
}), E = y({
	data_version: me,
	state: he
}), D = y({
	data_version: me,
	kind: ge
}), De = a({
	url: ee(),
	version: n().min(1),
	options: n().min(1),
	byte_length: i().int().positive(),
	gzip: o(ArrayBuffer)
}), Oe = y({
	image_sha256: g,
	model_id: n().min(1).max(128),
	information_extracted: i().min(0).max(1),
	encoding: n().min(1).max(4e7)
}), O = y({
	sha256: g,
	last_accessed_at: _,
	pinned: r()
}), k = t((e) => typeof Blob < "u" && e instanceof Blob || e instanceof ArrayBuffer, "expected a Blob or ArrayBuffer"), ke = a({
	sha256: g,
	ref_count: i().int().nonnegative(),
	byte_length: i().int().nonnegative(),
	blob: k
}), Ae = a({
	sha256: g,
	media_type: l([
		"image/webp",
		"image/jpeg",
		"image/png"
	]),
	blob: k
}), je = y({
	media_type: l([
		"image/png",
		"image/jpeg",
		"image/webp"
	]),
	byte_length: i().int().positive(),
	blob: k
}), Me = a({
	generation_anchor: g,
	scene_description: n().trim().min(1).max(12e3),
	negative_constraints: n().trim().max(4e3).optional(),
	context_turns: i().int().min(0).max(12).optional(),
	style_preset_id: h.optional(),
	image_count: i().int().min(1).max(4).optional()
}), A = y({
	request_id: h,
	request_digest: g,
	generation_anchor: g,
	source_anchor: g,
	chat_id: n().min(1).max(512),
	requested_swipe_id: i().int().nonnegative(),
	provider_id: b,
	arguments: Me,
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
	error: re.nullable(),
	image_ids: s(h),
	automatic: r().optional()
}), Ne = {
	provider_profiles: x,
	vocabulary_packages: E,
	vocabulary_shards: D,
	image_records: O,
	generation_jobs: A,
	novelai_vibe_encodings: Oe,
	provider_input_assets: je
};
function j(e) {
	return p(e, "payload", !1, /* @__PURE__ */ new WeakSet());
}
function Pe(e) {
	return p(e, "payload", !0, /* @__PURE__ */ new WeakSet());
}
function Fe(e, t, n) {
	if (v.parse(e), h.parse(t), n !== `${e}:${t}`) throw TypeError("record_key must equal namespace + ':' + id");
}
function M(e, t, n, r) {
	if (v.parse(e), f.parse(t), h.parse(n), r !== `${e}:${t}:${n}`) throw TypeError("record_key must equal namespace + ':' + category + ':' + id");
}
function N(e, t, n) {
	if (v.parse(e), S.parse(t), n !== `${e}:${t}`) throw TypeError("record_key must equal namespace + ':' + key");
}
function P(e, t, n) {
	if (v.parse(e), n !== `${e}:${w.parse(t)}`) throw TypeError("record_key must equal namespace + ':' + tag");
}
function Ie(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let n = e, r = n.namespace, i = n.id, a = typeof r == "string" && typeof i == "string" ? `${r}:${t}:${i}` : typeof n.record_key == "string" && n.record_key.length > 0 ? `${t}:${n.record_key}` : null;
	return a === null ? null : {
		...n,
		category: t,
		record_key: a
	};
}
function Le(e, t, n, r, i) {
	if (t >= 14) return;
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
	let o = ae(e), s = ae(r), c = s.objectStore("assets"), l = a.length;
	for (let e of a) {
		let t = s.objectStore(e.store_name).getAll();
		t.onsuccess = () => {
			try {
				let n = t.result;
				for (let t of n) {
					let n = Ie(t, e.category);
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
var F = class extends Error {
	issues;
	constructor(e, t = []) {
		super(e), this.name = "RepositoryValidationError", this.issues = t;
	}
}, I = class extends Error {
	constructor(e, t) {
		super(`A record already exists in ${e}: ${t}`), this.name = "RepositoryDuplicateError";
	}
}, L = class extends Error {
	constructor(e, t) {
		super(`No record exists in ${e}: ${t}`), this.name = "RepositoryNotFoundError";
	}
};
function Re(e) {
	return e instanceof Error && e.name === "ConstraintError";
}
function ze(e) {
	if (e.mode === "readonly") throw TypeError("A readwrite transaction is required for this repository method");
}
function R(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e) || Object.getOwnPropertySymbols(e).length > 0) throw new F(t);
	return e;
}
function z(e, t, n) {
	if (!Object.hasOwn(e, "payload")) return {
		has_payload: !1,
		payload: void 0
	};
	if (e.payload === void 0) throw new F(n);
	try {
		return {
			has_payload: !0,
			payload: t ? Pe(e.payload) : j(e.payload)
		};
	} catch (e) {
		throw new F(e instanceof Error ? e.message : n);
	}
}
function B(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) n !== "payload" && (t[n] = r);
	return t;
}
var V = class {
	database;
	store_name;
	schema;
	rejects_provider_secrets;
	constructor(e, t, n = Ne[t], r = !1) {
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
		let n = v.parse(e);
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
				throw Re(e) ? new I(this.store_name, r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await this.run_write(n, async (e) => {
			let t = this.store(e), n = await t.get(r.record_key);
			if (n === void 0) throw new L(this.store_name, r.record_key);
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
		return `${v.parse(e)}:${h.parse(t)}`;
	}
	prepare_record(e, t) {
		let n = v.parse(e), r = R(t, "Record must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new F("Record namespace does not match the method namespace");
		if (typeof r.id != "string") throw new F("Record id must be a UUID");
		let i = h.safeParse(r.id);
		if (!i.success) throw new F("Record id must be a UUID", i.error.issues);
		let a = `${n}:${i.data}`;
		if (r.record_key !== void 0 && r.record_key !== a) throw new F("Record key does not match namespace and id");
		let { has_payload: o, payload: s } = z(r, this.rejects_provider_secrets, "Payload must be serializable JSON"), c = B(r);
		c.namespace = n, c.record_key = a;
		let l = this.schema.safeParse(c);
		if (!l.success) throw new F("Record failed schema validation", l.error.issues);
		return Fe(l.data.namespace, l.data.id, l.data.record_key), o && s !== void 0 ? {
			...l.data,
			payload: s
		} : l.data;
	}
	validate_loaded(e) {
		let t = R(e, "Stored record must be a plain object"), { has_payload: n, payload: r } = z(t, this.rejects_provider_secrets, "Stored payload must be serializable JSON"), i = n ? B(t) : t, a = this.schema.safeParse(i);
		if (!a.success) throw new F("Stored record failed schema validation", a.error.issues);
		try {
			Fe(a.data.namespace, a.data.id, a.data.record_key);
		} catch (e) {
			throw new F(e instanceof Error ? e.message : "Stored record failed derived-key validation");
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
		if (e !== void 0) return ze(e), t(e);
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
}, Be = l([
	"image/png",
	"image/jpeg",
	"image/webp",
	"video/mp4"
]), Ve = a({
	chat_id: n().trim().min(1).max(512),
	message_id: n().trim().min(1).max(512),
	swipe_id: i().int().nonnegative()
}), H = a({
	provider_id: ie,
	source_message: Ve.nullable(),
	generation_parameters: te,
	media_type: Be,
	width: i().int().positive().optional(),
	height: i().int().positive().optional(),
	persisted_url: ee().max(2048).optional(),
	detached_from_message: r().default(!1),
	corrupted: r().default(!1),
	quarantined: r().default(!1),
	note: n().max(4e3).optional(),
	tags: s(n().trim().min(1).max(64)).max(64).optional(),
	generation_metadata: d.optional(),
	duration_ms: i().int().positive().optional(),
	poster_image_id: h.optional(),
	source_job_id: h.optional()
}), U = O.extend(H.shape), W = e([O, U]);
function He(e) {
	return "media_type" in e;
}
var Ue = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
], We = [
	255,
	216,
	255
], Ge = [
	82,
	73,
	70,
	70
], Ke = [
	87,
	69,
	66,
	80
], qe = [
	102,
	116,
	121,
	112
];
function G(e, t, n = 0) {
	return e.length < n + t.length ? !1 : t.every((t, r) => e[n + r] === t);
}
function Je(e) {
	if (G(e, Ue)) return "image/png";
	if (G(e, We)) return "image/jpeg";
	if (G(e, Ge) && G(e, Ke, 8)) return "image/webp";
	if (G(e, qe, 4)) return "video/mp4";
}
//#endregion
//#region ../../packages/storage/src/repositories/job_repository.ts
var K = class extends V {
	constructor(e) {
		super(e, "generation_jobs", A);
	}
};
function Ye(e) {
	return new K(e);
}
//#endregion
//#region ../../packages/storage/src/repositories/business_repositories.ts
function q(e) {
	return e instanceof Error && e.name === "ConstraintError";
}
function J(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e) || Object.getOwnPropertySymbols(e).length > 0) throw new F(t);
	return e;
}
function Y(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) n !== "payload" && (t[n] = r);
	return t;
}
async function X(e, t, n, r) {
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
async function Z(e, t, n, r) {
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
var Xe = class extends V {
	constructor(e) {
		super(e, "provider_profiles", x, !0);
	}
}, Ze = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t, n, r) {
		let i = this.record_key(e, t, n);
		return X(this.database, "assets", r, async (e) => {
			let t = await e.objectStore("assets").get(i);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t, n) {
		let r = v.parse(e), i = t === void 0 ? void 0 : f.parse(t);
		return X(this.database, "assets", n, async (e) => {
			let t = await e.objectStore("assets").index("namespace").getAll(r), n = [];
			for (let e of t) i !== void 0 && typeof e == "object" && e && e.category !== i || n.push(this.validate_loaded(e));
			return n.sort((e, t) => e.category === t.category ? e.id < t.id ? -1 : +(e.id > t.id) : e.category < t.category ? -1 : 1), n;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "assets", n, async (e) => {
			try {
				await e.objectStore("assets").add(r);
			} catch (e) {
				throw q(e) ? new I("assets", r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "assets", n, async (e) => {
			let t = e.objectStore("assets"), n = await t.get(r.record_key);
			if (n === void 0) throw new L("assets", r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "assets", n, async (e) => {
			await e.objectStore("assets").put(r);
		});
	}
	async delete(e, t, n, r) {
		let i = this.record_key(e, t, n);
		await Z(this.database, "assets", r, async (e) => {
			await e.objectStore("assets").delete(i);
		});
	}
	record_key(e, t, n) {
		return `${v.parse(e)}:${f.parse(t)}:${h.parse(n)}`;
	}
	prepare_record(e, t) {
		let n = v.parse(e), r = J(t, "Asset record must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new F("Record namespace does not match the method namespace");
		let i = f.safeParse(r.category);
		if (!i.success) throw new F("Asset category is invalid", i.error.issues);
		let a = h.safeParse(r.id);
		if (!a.success) throw new F("Record id must be a UUID", a.error.issues);
		let o = `${n}:${i.data}:${a.data}`;
		if (r.record_key !== void 0 && r.record_key !== o) throw new F("Record key does not match namespace, category, and id");
		let s, c = Object.hasOwn(r, "payload");
		if (c) {
			if (r.payload === void 0) throw new F("Payload must be serializable JSON");
			try {
				s = j(r.payload);
			} catch (e) {
				throw new F(e instanceof Error ? e.message : "Payload must be serializable JSON");
			}
		}
		let l = Y(r);
		l.namespace = n, l.record_key = o;
		let u = _e.safeParse(l);
		if (!u.success) throw new F("Asset record failed schema validation", u.error.issues);
		return M(u.data.namespace, u.data.category, u.data.id, u.data.record_key), c && s !== void 0 ? {
			...u.data,
			payload: s
		} : u.data;
	}
	validate_loaded(e) {
		let t = J(e, "Stored asset record must be a plain object"), n, r = Object.hasOwn(t, "payload");
		if (r) {
			if (t.payload === void 0) throw new F("Stored payload must be serializable JSON");
			try {
				n = j(t.payload);
			} catch (e) {
				throw new F(e instanceof Error ? e.message : "Stored payload must be serializable JSON");
			}
		}
		let i = r ? Y(t) : t, a = _e.safeParse(i);
		if (!a.success) throw new F("Stored asset record failed schema validation", a.error.issues);
		try {
			M(a.data.namespace, a.data.category, a.data.id, a.data.record_key);
		} catch (e) {
			throw new F(e instanceof Error ? e.message : "Stored asset record failed derived-key validation");
		}
		return r && n !== void 0 ? {
			...a.data,
			payload: n
		} : a.data;
	}
}, Q = class {
	category;
	assets;
	constructor(e, t) {
		this.category = t, this.assets = new Ze(e);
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
		let n = J(t, "Record must be a plain object"), r = v.parse(e);
		if (n.namespace !== void 0 && n.namespace !== r) throw new F("Record namespace does not match the method namespace");
		let i = h.safeParse(n.id);
		if (!i.success) throw new F("Record id must be a UUID", i.error.issues);
		let a = `${r}:${i.data}`;
		if (n.record_key !== void 0 && n.record_key !== a) throw new F("Record key does not match namespace and id");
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
}, Qe = class extends Q {
	constructor(e) {
		super(e, "prompt_preset");
	}
}, $e = class extends Q {
	constructor(e) {
		super(e, "workflow");
	}
}, et = class extends Q {
	constructor(e) {
		super(e, "vibe");
	}
}, tt = class extends Q {
	constructor(e) {
		super(e, "character");
	}
}, nt = class extends Q {
	constructor(e) {
		super(e, "outfit");
	}
}, rt = class extends Q {
	constructor(e) {
		super(e, "prompt_tag");
	}
}, it = class extends Q {
	constructor(e) {
		super(e, "creation");
	}
}, at = class extends Q {
	constructor(e) {
		super(e, "opening");
	}
}, ot = class extends Q {
	constructor(e) {
		super(e, "lora");
	}
}, $ = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t, n) {
		let r = this.record_key(e, t);
		return X(this.database, "settings_documents", n, async (e) => {
			let t = await e.objectStore("settings_documents").get(r);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t) {
		let n = v.parse(e);
		return X(this.database, "settings_documents", t, async (e) => {
			let t = (await e.objectStore("settings_documents").index("namespace").getAll(n)).map((e) => this.validate_loaded(e));
			return t.sort((e, t) => e.key < t.key ? -1 : +(e.key > t.key)), t;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "settings_documents", n, async (e) => {
			try {
				await e.objectStore("settings_documents").add(r);
			} catch (e) {
				throw q(e) ? new I("settings_documents", r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "settings_documents", n, async (e) => {
			let t = e.objectStore("settings_documents"), n = await t.get(r.record_key);
			if (n === void 0) throw new L("settings_documents", r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "settings_documents", n, async (e) => {
			await e.objectStore("settings_documents").put(r);
		});
	}
	async upsert(e, t, n, r = (/* @__PURE__ */ new Date()).toISOString(), i) {
		let a = v.parse(e), o = S.parse(t);
		return Z(this.database, "settings_documents", i, async (e) => {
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
		await Z(this.database, "settings_documents", n, async (e) => {
			await e.objectStore("settings_documents").delete(r);
		});
	}
	record_key(e, t) {
		return `${v.parse(e)}:${S.parse(t)}`;
	}
	prepare_record(e, t) {
		let n = v.parse(e), r = J(t, "Settings document must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new F("Document namespace does not match the method namespace");
		let i = S.safeParse(r.key);
		if (!i.success) throw new F("Document key is invalid", i.error.issues);
		let a = `${n}:${i.data}`;
		if (r.record_key !== void 0 && r.record_key !== a) throw new F("Record key does not match namespace and key");
		if (!Object.hasOwn(r, "payload") || r.payload === void 0) throw new F("Settings document payload must be serializable JSON");
		let o;
		try {
			o = j(r.payload);
		} catch (e) {
			throw new F(e instanceof Error ? e.message : "Settings document payload must be serializable JSON");
		}
		let s = Y(r);
		s.namespace = n, s.key = i.data, s.record_key = a, s.payload = null;
		let c = C.safeParse(s);
		if (!c.success) throw new F("Settings document failed schema validation", c.error.issues);
		return N(c.data.namespace, c.data.key, c.data.record_key), {
			...c.data,
			payload: o
		};
	}
	validate_loaded(e) {
		let t = J(e, "Stored settings document must be a plain object");
		if (!Object.hasOwn(t, "payload") || t.payload === void 0) throw new F("Stored settings document payload is missing");
		let n;
		try {
			n = j(t.payload);
		} catch (e) {
			throw new F(e instanceof Error ? e.message : "Stored settings document payload must be JSON");
		}
		let r = Y(t);
		r.payload = null;
		let i = C.safeParse(r);
		if (!i.success) throw new F("Stored settings document failed schema validation", i.error.issues);
		try {
			N(i.data.namespace, i.data.key, i.data.record_key);
		} catch (e) {
			throw new F(e instanceof Error ? e.message : "Stored settings document failed key validation");
		}
		return {
			...i.data,
			payload: n
		};
	}
}, st = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t, n) {
		let r = this.record_key(e, t);
		return X(this.database, "custom_vocabulary_tags", n, async (e) => {
			let t = await e.objectStore("custom_vocabulary_tags").get(r);
			return t === void 0 ? null : this.validate_loaded(t);
		});
	}
	async list(e, t) {
		let n = v.parse(e);
		return X(this.database, "custom_vocabulary_tags", t, async (e) => {
			let t = (await e.objectStore("custom_vocabulary_tags").index("namespace").getAll(n)).map((e) => this.validate_loaded(e));
			return t.sort((e, t) => e.tag < t.tag ? -1 : +(e.tag > t.tag)), t;
		});
	}
	async create(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "custom_vocabulary_tags", n, async (e) => {
			try {
				await e.objectStore("custom_vocabulary_tags").add(r);
			} catch (e) {
				throw q(e) ? new I("custom_vocabulary_tags", r.record_key) : e;
			}
		});
	}
	async update(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "custom_vocabulary_tags", n, async (e) => {
			let t = e.objectStore("custom_vocabulary_tags"), n = await t.get(r.record_key);
			if (n === void 0) throw new L("custom_vocabulary_tags", r.record_key);
			this.validate_loaded(n), await t.put(r);
		});
	}
	async put(e, t, n) {
		let r = this.prepare_record(e, t);
		await Z(this.database, "custom_vocabulary_tags", n, async (e) => {
			await e.objectStore("custom_vocabulary_tags").put(r);
		});
	}
	async delete(e, t, n) {
		let r = this.record_key(e, t);
		await Z(this.database, "custom_vocabulary_tags", n, async (e) => {
			await e.objectStore("custom_vocabulary_tags").delete(r);
		});
	}
	record_key(e, t) {
		return `${v.parse(e)}:${w.parse(t)}`;
	}
	prepare_record(e, t) {
		let n = v.parse(e), r = J(t, "Custom vocabulary tag must be a plain object");
		if (r.namespace !== void 0 && r.namespace !== n) throw new F("Record namespace does not match the method namespace");
		let i = w.safeParse(r.tag);
		if (!i.success) throw new F("Vocabulary tag is invalid", i.error.issues);
		let a = `${n}:${i.data}`;
		if (r.record_key !== void 0 && r.record_key !== a) throw new F("Record key does not match namespace and tag");
		let o = T.safeParse({
			...r,
			namespace: n,
			tag: i.data,
			record_key: a
		});
		if (!o.success) throw new F("Custom vocabulary tag failed schema validation", o.error.issues);
		return P(o.data.namespace, o.data.tag, o.data.record_key), o.data;
	}
	validate_loaded(e) {
		let t = J(e, "Stored custom vocabulary tag must be a plain object"), n = T.safeParse(t);
		if (!n.success) throw new F("Stored custom vocabulary tag failed schema validation", n.error.issues);
		try {
			P(n.data.namespace, n.data.tag, n.data.record_key);
		} catch (e) {
			throw new F(e instanceof Error ? e.message : "Stored custom vocabulary tag failed key validation");
		}
		return n.data;
	}
}, ct = class extends V {
	constructor(e) {
		super(e, "vocabulary_packages", E);
	}
}, lt = class extends V {
	constructor(e) {
		super(e, "vocabulary_shards", D);
	}
}, ut = class extends V {
	constructor(e) {
		super(e, "image_records", W);
	}
}, dt = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e) {
		let t = await this.database.get("vocabulary_source_files", e);
		return t === void 0 ? null : De.parse(t);
	}
	async put(e) {
		await this.database.put("vocabulary_source_files", De.parse(e));
	}
	async keep_only(e) {
		for (let t of await this.database.getAllKeys("vocabulary_source_files")) e.has(t) || await this.database.delete("vocabulary_source_files", t);
	}
}, ft = class extends V {
	constructor(e) {
		super(e, "novelai_vibe_encodings", Oe);
	}
}, pt = class extends V {
	constructor(e) {
		super(e, "provider_input_assets", je);
	}
}, mt = class {
	database;
	constructor(e) {
		this.database = e;
	}
	async get(e, t) {
		let n = g.parse(e);
		return X(this.database, "image_blobs", t, async (e) => {
			let t = await e.objectStore("image_blobs").get(n);
			return t === void 0 ? null : this.validate(t);
		});
	}
	async list(e) {
		return X(this.database, "image_blobs", e, async (e) => (await e.objectStore("image_blobs").getAll()).map((e) => this.validate(e)).sort((e, t) => e.sha256 < t.sha256 ? -1 : +(e.sha256 > t.sha256)));
	}
	async create(e, t) {
		let n = this.prepare(e);
		await Z(this.database, "image_blobs", t, async (e) => {
			try {
				await e.objectStore("image_blobs").add(n);
			} catch (e) {
				throw q(e) ? new I("image_blobs", n.sha256) : e;
			}
		});
	}
	async update(e, t) {
		let n = this.prepare(e);
		await Z(this.database, "image_blobs", t, async (e) => {
			let t = e.objectStore("image_blobs");
			if (await t.get(n.sha256) === void 0) throw new L("image_blobs", n.sha256);
			await t.put(n);
		});
	}
	async put(e, t) {
		let n = this.prepare(e);
		await Z(this.database, "image_blobs", t, async (e) => {
			await e.objectStore("image_blobs").put(n);
		});
	}
	async delete(e, t) {
		let n = g.parse(e);
		await Z(this.database, "image_blobs", t, async (e) => {
			await e.objectStore("image_blobs").delete(n);
		});
	}
	prepare(e) {
		let t = ke.safeParse(e);
		if (!t.success) throw new F("Image blob failed schema validation", t.error.issues);
		if ((t.data.blob instanceof Blob ? t.data.blob.size : t.data.blob.byteLength) !== t.data.byte_length) throw new F("Image blob byte_length does not match blob data");
		return t.data;
	}
	validate(e) {
		let t = ke.safeParse(e);
		if (!t.success) throw new F("Stored image blob failed schema validation", t.error.issues);
		if ((t.data.blob instanceof Blob ? t.data.blob.size : t.data.blob.byteLength) !== t.data.byte_length) throw new F("Image blob byte_length does not match blob data");
		return t.data;
	}
};
function ht(e) {
	return {
		provider_profiles: new Xe(e),
		assets: new Ze(e),
		settings_documents: new $(e),
		custom_vocabulary_tags: new st(e),
		prompt_presets: new Qe(e),
		comfy_workflows: new $e(e),
		novelai_vibes: new et(e),
		character_profiles: new tt(e),
		outfit_profiles: new nt(e),
		lora_profiles: new ot(e),
		prompt_tag_presets: new rt(e),
		creation_records: new it(e),
		opening_records: new at(e),
		vocabulary_packages: new ct(e),
		vocabulary_shards: new lt(e),
		image_records: new ut(e),
		image_blobs: new mt(e),
		generation_jobs: new K(e),
		novelai_vibe_encodings: new ft(e),
		provider_input_assets: new pt(e)
	};
}
//#endregion
export { x as A, Ae as C, Se as D, Ee as E, Le as F, oe as I, g as M, _ as N, ve as O, j as P, A as S, be as T, xe as _, lt as a, T as b, K as c, H as d, W as f, L as g, V as h, ct as i, C as j, we as k, Ye as l, He as m, mt as n, dt as o, Je as p, $ as r, ht as s, st as t, U as u, ye as v, Ce as w, se as x, Te as y };
