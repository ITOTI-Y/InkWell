import { n as e, t } from "./sha2-BGNex9vj.js";
import { F as n, S as r, d as i, f as a, h as o, j as s, l as c, m as l, n as u, p as d, s as f } from "./business_repositories-CuIb9jMH.js";
import { t as p } from "./transaction-BsjYwotC.js";
//#region ../../packages/storage/src/images/image_size.ts
var m = /* @__PURE__ */ new Set([
	192,
	193,
	194,
	195,
	197,
	198,
	199,
	201,
	202,
	203,
	205,
	206,
	207
]);
function h(e, t, n) {
	return String.fromCharCode(...e.subarray(t, t + n));
}
function g(e) {
	return e.byteLength >= 24 ? {
		width: e.getUint32(16),
		height: e.getUint32(20)
	} : null;
}
function _(e, t) {
	let n = 2;
	for (; n + 9 < e.length;) {
		if (e[n] !== 255) return null;
		let r = e[n + 1] ?? 0;
		if (m.has(r)) return {
			width: t.getUint16(n + 7),
			height: t.getUint16(n + 5)
		};
		n += 2 + t.getUint16(n + 2);
	}
	return null;
}
function v(e, t) {
	let n = h(e, 12, 4);
	if (n === "VP8X" && e.length >= 30) {
		let e = (e) => t.getUint16(e, !0) + (t.getUint8(e + 2) << 16);
		return {
			width: 1 + e(24),
			height: 1 + e(27)
		};
	}
	if (n === "VP8 " && e.length >= 30) return {
		width: t.getUint16(26, !0) & 16383,
		height: t.getUint16(28, !0) & 16383
	};
	if (n === "VP8L" && e.length >= 25) {
		let e = t.getUint32(21, !0);
		return {
			width: (e & 16383) + 1,
			height: (e >> 14 & 16383) + 1
		};
	}
	return null;
}
function y(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = null;
	return h(e, 1, 3) === "PNG" ? n = g(t) : e[0] === 255 && e[1] === 216 ? n = _(e, t) : h(e, 0, 4) === "RIFF" && h(e, 8, 4) === "WEBP" && (n = v(e, t)), n !== null && n.width > 0 && n.height > 0 ? n : null;
}
//#endregion
//#region ../../packages/storage/src/images/image_store.ts
var b = [
	"image_records",
	"image_blobs",
	"image_thumbnails"
], x = class extends Error {
	code = "image_hash_mismatch";
	sha256;
	constructor(e) {
		super(`Image blob content no longer matches its sha256 key: ${e}`), this.name = "ImageCorruptionError", this.sha256 = e;
	}
}, S = class extends Error {
	constructor(e) {
		super(`Image bytes do not match the claimed media type: ${e}`), this.name = "ImageMediaTypeError";
	}
}, C = class extends l {
	constructor(e) {
		super(e, "image_records", c);
	}
};
async function w(e) {
	return e instanceof ArrayBuffer ? new Uint8Array(e) : new Uint8Array(await e.arrayBuffer());
}
async function T(e, t) {
	return e.objectStore("image_records").index("sha256").count(t);
}
async function E(n, r, i, o) {
	let c = a(i);
	if (c === void 0 || c !== o) throw new S(o);
	let l = s.parse(e(t(i))), u = await r.get(l, n);
	if (u === null) {
		let e = await T(n, l) + 1, t = {
			sha256: l,
			ref_count: e,
			byte_length: i.byteLength,
			blob: new Blob([new Uint8Array(i)], { type: c })
		};
		return await r.create(t, n), {
			sha256: l,
			byte_length: t.byte_length,
			media_type: c,
			ref_count: e
		};
	}
	let d = {
		...u,
		ref_count: u.ref_count + 1
	};
	return await r.put(d, n), {
		sha256: l,
		byte_length: u.byte_length,
		media_type: c,
		ref_count: d.ref_count
	};
}
async function D(e, t, n) {
	let r = s.parse(n), i = await t.get(r, e);
	return i === null ? !1 : i.ref_count <= 1 ? (await t.delete(r, e), await e.objectStore("image_thumbnails").delete(r), !0) : (await t.put({
		...i,
		ref_count: i.ref_count - 1
	}, e), !1);
}
async function O(n, r, i) {
	let a = s.parse(i), o = await r.get(a, n);
	if (o === null) return null;
	let c = await w(o.blob);
	if (e(t(c)) !== a) throw new x(a);
	return c;
}
async function k(e, t, n, r, i) {
	let a = await E(e, n, i.bytes, i.claimed_media_type), o = {
		schema_version: 1,
		id: i.id,
		namespace: r,
		record_key: `${r}:${i.id}`,
		created_at: i.created_at,
		updated_at: i.created_at,
		sha256: a.sha256,
		last_accessed_at: i.created_at,
		pinned: i.pinned ?? !1,
		...i.metadata.width === void 0 ? y(i.bytes) : null,
		...i.metadata,
		media_type: a.media_type,
		detached_from_message: !1,
		corrupted: !1,
		quarantined: !1
	};
	return await t.create(r, o, e), o;
}
async function A(e, t, n, r, i) {
	let a = await t.get(r, i, e);
	if (a === null) throw new o("image_records", `${r}:${i}`);
	await t.delete(r, i, e);
	let s = await D(e, n, a.sha256);
	return {
		sha256: a.sha256,
		blob_deleted: s
	};
}
async function j(e, t, n) {
	let r = await e.objectStore("image_records").index("sha256").getAll(n);
	for (let n of r) {
		let r = i.safeParse(n);
		if (!r.success || !d(r.data)) continue;
		let a = r.data;
		a.corrupted && a.quarantined || await t.update(a.namespace, {
			...a,
			corrupted: !0,
			quarantined: !0
		}, e);
	}
}
async function M(e, t, n) {
	let r = new C(e), i = new u(e);
	return p(e, b, (e) => k(e, r, i, t, n));
}
async function N(e, t, r, i, a = (/* @__PURE__ */ new Date()).toISOString()) {
	let s = n.parse(i), c = new C(e);
	return p(e, ["image_records"], async (e) => {
		let n = await c.get(t, r, e);
		if (n === null) throw new o("image_records", `${t}:${r}`);
		let i = {
			...s.positive_prompt === void 0 ? {} : { positive_prompt: s.positive_prompt },
			...s.negative_prompt === void 0 ? {} : { negative_prompt: s.negative_prompt },
			...s.model_id === void 0 ? {} : { model_id: s.model_id },
			...s.seed === void 0 ? {} : { seed: s.seed },
			...s.steps === void 0 ? {} : { steps: s.steps },
			...s.cfg_scale === void 0 ? {} : { cfg_scale: s.cfg_scale },
			...s.sampler === void 0 ? {} : { sampler: s.sampler }
		}, l = Object.keys(i).length > 0 ? {
			...n.generation_metadata,
			...i
		} : n.generation_metadata, u = {
			...n,
			updated_at: a,
			...s.note === void 0 ? {} : { note: s.note },
			...s.tags === void 0 ? {} : { tags: [...new Set(s.tags)] },
			...l === void 0 ? {} : { generation_metadata: l }
		};
		return await c.update(t, u, e), u;
	});
}
async function P(e, t, n, r = (/* @__PURE__ */ new Date()).toISOString()) {
	let i = new C(e);
	return p(e, ["image_records"], async (e) => {
		let a = await i.get(t, n, e);
		if (a === null) throw new o("image_records", `${t}:${n}`);
		let s = {
			...a,
			source_message: null,
			detached_from_message: !0,
			updated_at: r
		};
		return await i.update(t, s, e), s;
	});
}
async function F(e, t, n) {
	let r = new C(e), i = new u(e), a = new f(e);
	return p(e, [...b, "generation_jobs"], async (e) => {
		let o = await A(e, r, i, t, n);
		for (let r of await a.list(t, e)) r.image_ids.includes(n) && await a.put(t, {
			...r,
			image_ids: r.image_ids.filter((e) => e !== n)
		}, e);
		return o;
	});
}
async function I(e, t) {
	let n = await e.get("image_thumbnails", s.parse(t));
	if (n === void 0) return null;
	let i = r.parse(n);
	return {
		bytes: await w(i.blob),
		media_type: i.media_type
	};
}
async function L(e, t, n, i) {
	let a = s.parse(t);
	await p(e, ["image_blobs", "image_thumbnails"], async (e) => {
		await e.objectStore("image_blobs").get(a) !== void 0 && await e.objectStore("image_thumbnails").put(r.parse({
			sha256: a,
			media_type: i,
			blob: new Blob([new Uint8Array(n)], { type: i })
		}));
	});
}
async function R(e, t) {
	let n = new u(e), r = e.transaction("image_blobs", "readonly");
	try {
		let e = await O(r, n, t);
		return await r.done, e;
	} catch (t) {
		try {
			await r.done;
		} catch {}
		if (t instanceof x) {
			let n = new C(e);
			await p(e, ["image_records"], async (e) => {
				await j(e, n, t.sha256);
			});
		}
		throw t;
	}
}
//#endregion
export { E as a, I as c, y as d, M as i, D as l, F as n, L as o, P as r, R as s, C as t, N as u };
