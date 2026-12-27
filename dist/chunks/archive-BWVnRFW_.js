import { n as e, t } from "./sha2-BGNex9vj.js";
import { b as n, c as r, f as i, m as a, n as o, o as s, p as c, t as l } from "./schemas-CDu7rfPW.js";
import { A as u, C as d, D as f, E as p, O as m, T as h, _ as g, d as _, f as v, g as ee, k as y, o as b, v as te, w as x, x as S, y as C } from "./business_repositories-TgN-6e12.js";
import { t as w } from "./transaction-BqBhHiOF.js";
import { l as ne } from "./image_store-CeGQ11vf.js";
//#region ../../packages/contracts/src/archive.ts
var T = "tavern-canvas-archive", E = [
	"provider_profiles",
	"prompt_presets",
	"comfy_workflows",
	"novelai_vibes",
	"character_profiles",
	"outfit_profiles",
	"lora_profiles",
	"prompt_tag_presets",
	"creation_records",
	"opening_records",
	"settings_documents",
	"custom_vocabulary_tags",
	"image_records",
	"generation_jobs"
];
l(E);
var D = ["regex_rules"], re = ["settings_documents", "custom_vocabulary_tags"], O = [
	"gateway_token",
	"provider_credentials",
	"logs",
	"support_bundles",
	"host_secrets"
], ie = l(O), ae = c({
	provider_profiles: r().int().nonnegative(),
	prompt_presets: r().int().nonnegative(),
	comfy_workflows: r().int().nonnegative(),
	novelai_vibes: r().int().nonnegative(),
	character_profiles: r().int().nonnegative(),
	outfit_profiles: r().int().nonnegative(),
	lora_profiles: r().int().nonnegative(),
	prompt_tag_presets: r().int().nonnegative(),
	creation_records: r().int().nonnegative(),
	opening_records: r().int().nonnegative(),
	image_records: r().int().nonnegative(),
	generation_jobs: r().int().nonnegative(),
	settings_documents: r().int().nonnegative().optional(),
	custom_vocabulary_tags: r().int().nonnegative().optional(),
	regex_rules: r().int().nonnegative().optional()
}), oe = c({
	format: s(T),
	schema_version: s(1),
	extension_version: a().trim().min(1).max(64),
	created_at: n({ offset: !0 }),
	record_counts: ae,
	asset_count: r().int().nonnegative(),
	excluded_secret_categories: o(ie)
}), k = c({
	sha256: a().regex(/^[a-f0-9]{64}$/u),
	byte_length: r().int().nonnegative()
}), A = i(a(), k), j = "manifest.json", M = "checksums.json", se = "assets", ce = /^assets\/([a-f0-9]{64})\.([a-z0-9]{1,8})$/u;
function N(e) {
	return `records/${e}.jsonl`;
}
var le = /* @__PURE__ */ new Set([
	j,
	M,
	...E.map(N),
	...D.map(N)
]);
function ue(e) {
	return le.has(e) || P(e) !== null;
}
function de(e, t) {
	return `${se}/${e}.${t}`;
}
function P(e) {
	let t = ce.exec(e);
	if (t === null) return null;
	let [, n, r] = t;
	return n === void 0 || r === void 0 ? null : {
		sha256: n,
		extension: r
	};
}
var F = [
	{
		extension: "png",
		bytes: [
			137,
			80,
			78,
			71,
			13,
			10,
			26,
			10
		]
	},
	{
		extension: "jpg",
		bytes: [
			255,
			216,
			255
		]
	},
	{
		extension: "gif",
		bytes: [
			71,
			73,
			70,
			56
		]
	}
];
function I(e, t, n) {
	return e.length < n + t.length ? !1 : t.every((t, r) => e[n + r] === t);
}
function L(e) {
	for (let t of F) if (I(e, t.bytes, t.offset ?? 0)) return t.extension;
	return I(e, [
		82,
		73,
		70,
		70
	], 0) && I(e, [
		87,
		69,
		66,
		80
	], 8) ? "webp" : "bin";
}
function R(n) {
	return e(t(n));
}
function z() {
	let e = {};
	for (let t of E) e[t] = 0;
	return e;
}
function B(e) {
	return {
		format: T,
		schema_version: 1,
		extension_version: e.extension_version,
		created_at: e.created_at,
		record_counts: e.record_counts,
		asset_count: e.asset_count,
		excluded_secret_categories: [...O]
	};
}
//#endregion
//#region ../../packages/storage/src/archive/_zip_module.ts
var V;
function H() {
	return V ??= import("./zip.js-mUlaFE4p.js"), V;
}
//#endregion
//#region ../../packages/storage/src/archive/export_archive.ts
var U = class extends Error {
	reason;
	constructor(e, t) {
		super(t), this.name = "ArchiveExportError", this.reason = e;
	}
};
function fe(e) {
	return e instanceof DOMException && e.name === "AbortError";
}
function W(e) {
	if (e?.aborted === !0) throw new U("cancelled", "Export was cancelled");
}
async function pe(e) {
	return typeof Blob < "u" && e instanceof Blob ? new Uint8Array(await e.arrayBuffer()) : new Uint8Array(e);
}
async function me(e) {
	let { database: t, namespace: n, extension_version: r, signal: i } = e, a = e.created_at ?? (/* @__PURE__ */ new Date()).toISOString(), o = b(t), s = new TextEncoder(), c = await H(), l = new c.ZipWriter(new c.BlobWriter("application/zip"), {
		level: 9,
		...i === void 0 ? {} : { signal: i }
	});
	try {
		let e = z(), t = {};
		for (let r of E) {
			W(i);
			let a = await o[r].list(n), u = a.map((e) => JSON.stringify(e)).join("\n"), d = s.encode(a.length === 0 ? "" : `${u}\n`), f = N(r);
			await l.add(f, new c.Uint8ArrayReader(d)), t[f] = {
				sha256: R(d),
				byte_length: d.byteLength
			}, e[r] = a.length;
		}
		let u = await o.image_records.list(n), d = [...new Set(u.map((e) => e.sha256))].sort();
		for (let e of d) {
			W(i);
			let n = await o.image_blobs.get(e);
			if (n === null) throw new U("missing_asset_blob", `image_blobs is missing content referenced by image_records: ${e}`);
			let r = await pe(n.blob), a = de(e, L(r));
			await l.add(a, new c.Uint8ArrayReader(r)), t[a] = {
				sha256: R(r),
				byte_length: r.byteLength
			};
		}
		let f = B({
			extension_version: r,
			created_at: a,
			record_counts: e,
			asset_count: d.length
		}), p = s.encode(JSON.stringify(f));
		await l.add(j, new c.Uint8ArrayReader(p)), t[j] = {
			sha256: R(p),
			byte_length: p.byteLength
		};
		let m = s.encode(JSON.stringify(t));
		return await l.add(M, new c.Uint8ArrayReader(m)), await l.close();
	} catch (e) {
		throw fe(e) || i?.aborted === !0 ? new U("cancelled", "Export was cancelled") : e;
	}
}
//#endregion
//#region ../../packages/storage/src/archive/import_archive.ts
var G = class extends Error {
	reason;
	namespace;
	constructor(e, t, n) {
		super(t), this.name = "ArchiveImportError", this.reason = e, this.namespace = n;
	}
}, he = new Set(re), K = [
	"provider_profiles",
	"assets",
	"settings_documents",
	"custom_vocabulary_tags",
	"image_records",
	"generation_jobs"
];
function ge(e) {
	switch (e) {
		case "provider_profiles": return "provider_profiles";
		case "settings_documents": return "settings_documents";
		case "custom_vocabulary_tags": return "custom_vocabulary_tags";
		case "image_records": return "image_records";
		case "generation_jobs": return "generation_jobs";
		case "prompt_presets":
		case "comfy_workflows":
		case "novelai_vibes":
		case "character_profiles":
		case "outfit_profiles":
		case "lora_profiles":
		case "prompt_tag_presets":
		case "creation_records":
		case "opening_records": return "assets";
	}
}
function _e(e) {
	switch (e) {
		case "provider_profiles": return y;
		case "prompt_presets": return f;
		case "comfy_workflows": return g;
		case "novelai_vibes": return x;
		case "character_profiles": return ee;
		case "outfit_profiles": return p;
		case "lora_profiles": return d;
		case "prompt_tag_presets": return m;
		case "creation_records": return te;
		case "opening_records": return h;
		case "settings_documents": return u;
		case "custom_vocabulary_tags": return C;
		case "image_records": return _;
		case "generation_jobs": return S;
	}
}
function q(e) {
	return e instanceof DOMException && e.name === "AbortError";
}
function J(e) {
	if (e?.aborted === !0) throw new G("cancelled", "Import was cancelled");
}
async function ve(e) {
	let t = await H();
	return typeof Blob < "u" && e instanceof Blob ? new t.BlobReader(e) : new t.Uint8ArrayReader(new Uint8Array(e));
}
async function Y(e) {
	try {
		await e.close();
	} catch {}
}
async function X(e, t) {
	if (e.uncompressedSize > 536870912) throw new G("size_limit_exceeded", `Entry exceeds the maximum allowed uncompressed size: ${e.filename}`);
	let n = await H();
	return e.getData(new n.Uint8ArrayWriter(), t === void 0 ? {} : { signal: t });
}
function ye(e) {
	if (typeof e != "object" || !e) return;
	let t = e.schema_version;
	return typeof t == "number" ? t : void 0;
}
async function be(e, t) {
	let n = e.get(j);
	if (n === void 0) throw new G("missing_file", `Archive is missing ${j}`);
	let r = await X(n, t), i;
	try {
		i = JSON.parse(new TextDecoder().decode(r));
	} catch {
		throw new G("invalid_manifest", `${j} is not valid JSON`);
	}
	if (ye(i) !== 1) throw new G("unsupported_schema", "Archive declares an unsupported schema version");
	let a = oe.safeParse(i);
	if (!a.success) throw new G("invalid_manifest", `${j} failed schema validation`);
	return {
		bytes: r,
		manifest: a.data
	};
}
async function xe(e, t) {
	let n = e.get(M);
	if (n === void 0) throw new G("missing_file", `Archive is missing ${M}`);
	let r = await X(n, t), i;
	try {
		i = JSON.parse(new TextDecoder().decode(r));
	} catch {
		throw new G("invalid_checksums", `${M} is not valid JSON`);
	}
	let a = A.safeParse(i);
	if (!a.success) throw new G("invalid_checksums", `${M} failed schema validation`);
	return a.data;
}
function Se(e, t) {
	for (let n of Object.keys(t)) if (!e.has(n)) throw new G("missing_file", `Archive is missing a file declared in ${M}: ${n}`);
	for (let n of e.keys()) if (n !== "checksums.json" && !(n in t)) throw new G("undeclared_file", `Archive contains a file not declared in ${M}: ${n}`);
}
function Z(e, t, n) {
	let r = n[e];
	if (r === void 0) throw new G("missing_file", `${M} has no entry for ${e}`);
	if (t.byteLength !== r.byte_length || R(t) !== r.sha256) throw new G("checksum_mismatch", `Checksum mismatch for ${e}`);
}
function Q(e, t, n) {
	let r = new TextDecoder().decode(n);
	if (r.length === 0) return [];
	let i = _e(e);
	return r.split("\n").filter((e) => e.length > 0).map((e, n) => {
		let r;
		try {
			r = JSON.parse(e);
		} catch {
			throw new G("malformed_record", `${t}:${String(n + 1)} is not valid JSON`);
		}
		let a = i.safeParse(r);
		if (!a.success) throw new G("invalid_record", `${t}:${String(n + 1)} failed schema validation`);
		return a.data;
	});
}
function Ce(e, t) {
	let n = new TextDecoder().decode(t);
	if (n.length === 0) return 0;
	let r = n.split("\n").filter((e) => e.length > 0);
	for (let [t, n] of r.entries()) try {
		JSON.parse(n);
	} catch {
		throw new G("malformed_record", `${e}:${String(t + 1)} is not valid JSON`);
	}
	return r.length;
}
function $(e, t, n) {
	if (e === "settings_documents") {
		let e = t;
		return {
			...e,
			namespace: n,
			record_key: `${n}:${e.key}`
		};
	}
	if (e === "custom_vocabulary_tags") {
		let e = t;
		return {
			...e,
			namespace: n,
			record_key: `${n}:${e.tag}`
		};
	}
	let r = t;
	return {
		...r,
		namespace: n,
		record_key: `${n}:${r.id}`
	};
}
function we(e, t) {
	return e === "settings_documents" ? t.key : e === "custom_vocabulary_tags" ? t.tag : t.id;
}
async function Te(e, t, n, r, i) {
	let a = await e.get(t);
	if (a === null) {
		let a = v(n), o = new Uint8Array(n);
		await e.create({
			sha256: t,
			ref_count: r,
			byte_length: n.byteLength,
			blob: a === void 0 ? new Blob([o]) : new Blob([o], { type: a })
		}), i.set(t, {
			created: !0,
			delta: r
		});
	} else await e.update({
		...a,
		ref_count: a.ref_count + r
	}), i.set(t, {
		created: !1,
		delta: r
	});
}
async function Ee(e, t) {
	for (let n of K) try {
		await w(e, [n], async (e) => {
			let r = e.objectStore(n), i = await r.index("namespace").getAllKeys(t);
			for (let e of i) await r.delete(e);
		});
	} catch {}
}
async function De(e, t, n) {
	if (n.size !== 0) try {
		await w(e, ["image_blobs", "image_thumbnails"], async (e) => {
			for (let [r, i] of n) {
				if (i.created) {
					await t.delete(r, e), await e.objectStore("image_thumbnails").delete(r);
					continue;
				}
				let n = await t.get(r, e);
				if (n === null) continue;
				let a = n.ref_count - i.delta;
				a <= 0 ? (await t.delete(r, e), await e.objectStore("image_thumbnails").delete(r)) : await t.update({
					...n,
					ref_count: a
				}, e);
			}
		});
	} catch {
		for (let [e, r] of n) try {
			if (r.created) {
				await t.delete(e);
				continue;
			}
			let n = await t.get(e);
			if (n !== null) {
				let i = n.ref_count - r.delta;
				i <= 0 ? await t.delete(e) : await t.update({
					...n,
					ref_count: i
				});
			}
		} catch {}
	}
}
async function Oe(e, t, n, r) {
	await w(e, [
		...K,
		"image_blobs",
		"image_thumbnails"
	], async (e) => {
		for (let i of E) {
			let a = t[i], o = await a.list(n, e);
			for (let s of o) {
				let o = we(i, s);
				if (i === "image_records") {
					let n = await t.image_records.get(r, o, e);
					n !== null && await ne(e, t.image_blobs, n.sha256);
				}
				await a.put(r, $(i, s, r), e), await a.delete(n, o, e);
			}
		}
	});
}
async function ke(e) {
	let { database: t, signal: n } = e, r = await H(), i = await ve(e.archive), a = new r.ZipReader(i, n === void 0 ? {} : { signal: n }), o;
	try {
		o = await a.getEntries();
	} catch (e) {
		throw await Y(a), q(e) || n?.aborted === !0 ? new G("cancelled", "Import was cancelled") : new G("invalid_input", `Archive could not be read: ${e instanceof Error ? e.message : String(e)}`);
	}
	let s = /* @__PURE__ */ new Map();
	for (let e of o) {
		if (e.directory) throw await Y(a), new G("unexpected_path", `Unexpected directory entry: ${e.filename}`);
		if (s.has(e.filename)) throw await Y(a), new G("duplicate_path", `Duplicate path in archive: ${e.filename}`);
		if (!ue(e.filename)) throw await Y(a), new G("unexpected_path", `Unexpected path in archive: ${e.filename}`);
		s.set(e.filename, e);
	}
	let c = `import:${crypto.randomUUID()}`, l = b(t), u = /* @__PURE__ */ new Map();
	try {
		let r = await be(s, n), i = await xe(s, n);
		Se(s, i), Z(j, r.bytes, i);
		let o = r.manifest;
		for (let e of D) {
			J(n);
			let t = N(e), r = s.get(t), a = o.record_counts[e];
			if (r === void 0) {
				if (a !== void 0) throw new G("missing_file", `Archive is missing ${t}`);
				continue;
			}
			let c = await X(r, n);
			Z(t, c, i);
			let l = Ce(t, c);
			if (a !== void 0 && a !== l) throw new G("count_mismatch", `Declared record count for ${e} does not match the archive contents`);
		}
		let d = z(), f = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map();
		for (let e of E) {
			J(n);
			let r = N(e), a = s.get(r), u = o.record_counts[e];
			if (a === void 0) {
				if (he.has(e) && u === void 0) {
					d[e] = 0;
					continue;
				}
				throw new G("missing_file", `Archive is missing ${r}`);
			}
			let m = await X(a, n);
			Z(r, m, i);
			let h = Q(e, r, m);
			d[e] = h.length;
			let g = h.map((t) => $(e, t, c)), _ = e === "generation_jobs" ? g.map((e) => ({
				...e,
				image_ids: e.image_ids.filter((e) => f.has(e))
			})) : g, v = ge(e);
			if (await w(t, [v], async (t) => {
				for (let n of _) await l[e].create(c, n, t);
			}), e === "image_records") for (let e of _) f.add(e.id), p.set(e.sha256, (p.get(e.sha256) ?? 0) + 1);
		}
		let m = 0, h = /* @__PURE__ */ new Set();
		for (let [e, t] of s) {
			let r = P(e);
			if (r === null) continue;
			J(n);
			let a = await X(t, n);
			if (Z(e, a, i), R(a) !== r.sha256) throw new G("checksum_mismatch", `Asset content hash does not match its filename: ${e}`);
			let o = p.get(r.sha256);
			if (o === void 0) throw new G("reference_mismatch", `Asset is not referenced by any image_record: ${e}`);
			await Te(l.image_blobs, r.sha256, a, o, u), h.add(r.sha256), m += 1;
		}
		for (let e of p.keys()) if (!h.has(e)) throw new G("missing_file", `image_records reference asset ${e} with no matching archive asset file`);
		for (let e of E) if ((o.record_counts[e] ?? 0) !== d[e]) throw new G("count_mismatch", `Declared record count for ${e} does not match the archive contents`);
		if (o.asset_count !== m) throw new G("count_mismatch", "Declared asset count does not match the archive contents");
		return J(n), await Oe(t, l, c, e.namespace), await Y(a), {
			manifest: o,
			asset_count: m
		};
	} catch (e) {
		try {
			await Ee(t, c);
		} finally {
			try {
				await De(t, l.image_blobs, u);
			} finally {
				await Y(a);
			}
		}
		throw e instanceof G ? new G(e.reason, e.message, c) : q(e) || n?.aborted === !0 ? new G("cancelled", "Import was cancelled", c) : new G("invalid_input", `Archive could not be imported: ${e instanceof Error ? e.message : String(e)}`, c);
	}
}
//#endregion
export { U as ArchiveExportError, G as ArchiveImportError, me as export_archive, ke as import_archive };
