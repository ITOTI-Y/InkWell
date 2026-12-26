import { n as e, r as t } from "./rolldown-runtime-B0aSnxlc.js";
import { n, t as r } from "./sha2-BGNex9vj.js";
import { a as i, c as a, f as o, h as s, l as c, m as l, n as u, o as d, p as f, t as ee } from "./schemas-CDu7rfPW.js";
import { l as te } from "./settings-BWADi-uM.js";
import { a as ne, d as p, o as m, r as re, s as h, t as ie } from "./vocabulary-C-1hD9TU.js";
import { a as ae, c as oe, i as se, n as ce, o as le, r as ue, s as de } from "./vocabulary_catalog_client-BeSryrZk.js";
import { n as fe } from "./src-DO2LaL_j.js";
//#region ../../packages/contracts/src/vocabulary_shards.ts
var g = 4096, _ = 1e3, pe = 2166136261, me = 16777619;
function he(e) {
	let t = pe;
	for (let n of new TextEncoder().encode(e)) t = Math.imul(t ^ n, me);
	return t >>> 0;
}
function ge(e) {
	let t = he(e) % 512;
	return `h${String(t).padStart(3, "0")}`;
}
var v = s([
	l().trim().min(1).max(512),
	m,
	ne
]), _e = f({
	kind: d("prefix"),
	entries: u(v)
}), ve = f({
	kind: d("alias"),
	entries: u(v)
}), ye = u(a().int()).min(1).check((e) => {
	e.value.forEach((t, n) => {
		if (n === 0) {
			t < 0 && e.issues.push({
				code: "custom",
				input: t,
				message: "first delta must be a nonnegative record_id",
				path: [n]
			});
			return;
		}
		t < 1 && e.issues.push({
			code: "custom",
			input: t,
			message: "subsequent deltas must be positive",
			path: [n]
		});
	});
}), be = s([l().trim().min(1).max(24), ye]), xe = f({
	kind: d("trigram"),
	entries: u(be)
}), Se = f({
	kind: d("detail"),
	start_id: m,
	records: u(h).min(1).max(g)
}), Ce = f({
	kind: d("hot"),
	global: u(m).max(_),
	by_category: o(ie, u(m).max(500))
});
i("kind", [
	_e,
	ve,
	xe,
	Se,
	Ce
]);
//#endregion
//#region src/bootstrap/capabilities/_vocabulary_import_error.ts
var y = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "VocabularyImportError", this.code = e;
	}
}, we = class e {
	extensionCodec;
	context;
	useBigInt64;
	maxDepth;
	initialBufferSize;
	sortKeys;
	forceFloat32;
	ignoreUndefined;
	forceIntegerToFloat;
	pos;
	view;
	bytes;
	entered = !1;
	constructor(e) {
		this.extensionCodec = e?.extensionCodec ?? se.defaultCodec, this.context = e?.context, this.useBigInt64 = e?.useBigInt64 ?? !1, this.maxDepth = e?.maxDepth ?? 100, this.initialBufferSize = e?.initialBufferSize ?? 2048, this.sortKeys = e?.sortKeys ?? !1, this.forceFloat32 = e?.forceFloat32 ?? !1, this.ignoreUndefined = e?.ignoreUndefined ?? !1, this.forceIntegerToFloat = e?.forceIntegerToFloat ?? !1, this.pos = 0, this.view = new DataView(new ArrayBuffer(this.initialBufferSize)), this.bytes = new Uint8Array(this.view.buffer);
	}
	clone() {
		return new e({
			extensionCodec: this.extensionCodec,
			context: this.context,
			useBigInt64: this.useBigInt64,
			maxDepth: this.maxDepth,
			initialBufferSize: this.initialBufferSize,
			sortKeys: this.sortKeys,
			forceFloat32: this.forceFloat32,
			ignoreUndefined: this.ignoreUndefined,
			forceIntegerToFloat: this.forceIntegerToFloat
		});
	}
	reinitializeState() {
		this.pos = 0;
	}
	encodeSharedRef(e) {
		if (this.entered) return this.clone().encodeSharedRef(e);
		try {
			return this.entered = !0, this.reinitializeState(), this.doEncode(e, 1), this.bytes.subarray(0, this.pos);
		} finally {
			this.entered = !1;
		}
	}
	encode(e) {
		if (this.entered) return this.clone().encode(e);
		try {
			return this.entered = !0, this.reinitializeState(), this.doEncode(e, 1), this.bytes.slice(0, this.pos);
		} finally {
			this.entered = !1;
		}
	}
	doEncode(e, t) {
		if (t > this.maxDepth) throw Error(`Too deep objects in depth ${t}`);
		e == null ? this.encodeNil() : typeof e == "boolean" ? this.encodeBoolean(e) : typeof e == "number" ? this.forceIntegerToFloat ? this.encodeNumberAsFloat(e) : this.encodeNumber(e) : typeof e == "string" ? this.encodeString(e) : this.useBigInt64 && typeof e == "bigint" ? this.encodeBigInt64(e) : this.encodeObject(e, t);
	}
	ensureBufferSizeToWrite(e) {
		let t = this.pos + e;
		this.view.byteLength < t && this.resizeBuffer(t * 2);
	}
	resizeBuffer(e) {
		let t = new ArrayBuffer(e), n = new Uint8Array(t), r = new DataView(t);
		n.set(this.bytes), this.view = r, this.bytes = n;
	}
	encodeNil() {
		this.writeU8(192);
	}
	encodeBoolean(e) {
		e === !1 ? this.writeU8(194) : this.writeU8(195);
	}
	encodeNumber(e) {
		!this.forceIntegerToFloat && Number.isSafeInteger(e) ? e >= 0 ? e < 128 ? this.writeU8(e) : e < 256 ? (this.writeU8(204), this.writeU8(e)) : e < 65536 ? (this.writeU8(205), this.writeU16(e)) : e < 4294967296 ? (this.writeU8(206), this.writeU32(e)) : this.useBigInt64 ? this.encodeNumberAsFloat(e) : (this.writeU8(207), this.writeU64(e)) : e >= -32 ? this.writeU8(224 | e + 32) : e >= -128 ? (this.writeU8(208), this.writeI8(e)) : e >= -32768 ? (this.writeU8(209), this.writeI16(e)) : e >= -2147483648 ? (this.writeU8(210), this.writeI32(e)) : this.useBigInt64 ? this.encodeNumberAsFloat(e) : (this.writeU8(211), this.writeI64(e)) : this.encodeNumberAsFloat(e);
	}
	encodeNumberAsFloat(e) {
		this.forceFloat32 ? (this.writeU8(202), this.writeF32(e)) : (this.writeU8(203), this.writeF64(e));
	}
	encodeBigInt64(e) {
		e >= BigInt(0) ? (this.writeU8(207), this.writeBigUint64(e)) : (this.writeU8(211), this.writeBigInt64(e));
	}
	writeStringHeader(e) {
		if (e < 32) this.writeU8(160 + e);
		else if (e < 256) this.writeU8(217), this.writeU8(e);
		else if (e < 65536) this.writeU8(218), this.writeU16(e);
		else if (e < 4294967296) this.writeU8(219), this.writeU32(e);
		else throw Error(`Too long string: ${e} bytes in UTF-8`);
	}
	encodeString(e) {
		let t = de(e);
		this.ensureBufferSizeToWrite(5 + t), this.writeStringHeader(t), oe(e, this.bytes, this.pos), this.pos += t;
	}
	encodeObject(e, t) {
		let n = this.extensionCodec.tryToEncode(e, this.context);
		if (n != null) this.encodeExtension(n);
		else if (Array.isArray(e)) this.encodeArray(e, t);
		else if (ArrayBuffer.isView(e)) this.encodeBinary(e);
		else if (typeof e == "object") this.encodeMap(e, t);
		else throw Error(`Unrecognized object: ${Object.prototype.toString.apply(e)}`);
	}
	encodeBinary(e) {
		let t = e.byteLength;
		if (t < 256) this.writeU8(196), this.writeU8(t);
		else if (t < 65536) this.writeU8(197), this.writeU16(t);
		else if (t < 4294967296) this.writeU8(198), this.writeU32(t);
		else throw Error(`Too large binary: ${t}`);
		let n = ue(e);
		this.writeU8a(n);
	}
	encodeArray(e, t) {
		let n = e.length;
		if (n < 16) this.writeU8(144 + n);
		else if (n < 65536) this.writeU8(220), this.writeU16(n);
		else if (n < 4294967296) this.writeU8(221), this.writeU32(n);
		else throw Error(`Too large array: ${n}`);
		for (let n of e) this.doEncode(n, t + 1);
	}
	countWithoutUndefined(e, t) {
		let n = 0;
		for (let r of t) e[r] !== void 0 && n++;
		return n;
	}
	encodeMap(e, t) {
		let n = Object.keys(e);
		this.sortKeys && n.sort();
		let r = this.ignoreUndefined ? this.countWithoutUndefined(e, n) : n.length;
		if (r < 16) this.writeU8(128 + r);
		else if (r < 65536) this.writeU8(222), this.writeU16(r);
		else if (r < 4294967296) this.writeU8(223), this.writeU32(r);
		else throw Error(`Too large map object: ${r}`);
		for (let r of n) {
			let n = e[r];
			this.ignoreUndefined && n === void 0 || (this.encodeString(r), this.doEncode(n, t + 1));
		}
	}
	encodeExtension(e) {
		if (typeof e.data == "function") {
			let t = e.data(this.pos + 6), n = t.length;
			if (n >= 4294967296) throw Error(`Too large extension object: ${n}`);
			this.writeU8(201), this.writeU32(n), this.writeI8(e.type), this.writeU8a(t);
			return;
		}
		let t = e.data.length;
		if (t === 1) this.writeU8(212);
		else if (t === 2) this.writeU8(213);
		else if (t === 4) this.writeU8(214);
		else if (t === 8) this.writeU8(215);
		else if (t === 16) this.writeU8(216);
		else if (t < 256) this.writeU8(199), this.writeU8(t);
		else if (t < 65536) this.writeU8(200), this.writeU16(t);
		else if (t < 4294967296) this.writeU8(201), this.writeU32(t);
		else throw Error(`Too large extension object: ${t}`);
		this.writeI8(e.type), this.writeU8a(e.data);
	}
	writeU8(e) {
		this.ensureBufferSizeToWrite(1), this.view.setUint8(this.pos, e), this.pos++;
	}
	writeU8a(e) {
		let t = e.length;
		this.ensureBufferSizeToWrite(t), this.bytes.set(e, this.pos), this.pos += t;
	}
	writeI8(e) {
		this.ensureBufferSizeToWrite(1), this.view.setInt8(this.pos, e), this.pos++;
	}
	writeU16(e) {
		this.ensureBufferSizeToWrite(2), this.view.setUint16(this.pos, e), this.pos += 2;
	}
	writeI16(e) {
		this.ensureBufferSizeToWrite(2), this.view.setInt16(this.pos, e), this.pos += 2;
	}
	writeU32(e) {
		this.ensureBufferSizeToWrite(4), this.view.setUint32(this.pos, e), this.pos += 4;
	}
	writeI32(e) {
		this.ensureBufferSizeToWrite(4), this.view.setInt32(this.pos, e), this.pos += 4;
	}
	writeF32(e) {
		this.ensureBufferSizeToWrite(4), this.view.setFloat32(this.pos, e), this.pos += 4;
	}
	writeF64(e) {
		this.ensureBufferSizeToWrite(8), this.view.setFloat64(this.pos, e), this.pos += 8;
	}
	writeU64(e) {
		this.ensureBufferSizeToWrite(8), le(this.view, this.pos, e), this.pos += 8;
	}
	writeI64(e) {
		this.ensureBufferSizeToWrite(8), ae(this.view, this.pos, e), this.pos += 8;
	}
	writeBigUint64(e) {
		this.ensureBufferSizeToWrite(8), this.view.setBigUint64(this.pos, e), this.pos += 8;
	}
	writeBigInt64(e) {
		this.ensureBufferSizeToWrite(8), this.view.setBigInt64(this.pos, e), this.pos += 8;
	}
};
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/encode.mjs
function Te(e, t) {
	return new we(t).encodeSharedRef(e);
}
//#endregion
//#region ../../packages/vocabulary/src/search/query_normalizer.ts
function b(e, t) {
	return Array.from(e).slice(0, t).join("");
}
//#endregion
//#region ../../packages/vocabulary/src/search/shard_codec.ts
function Ee(e) {
	return new Uint8Array(e);
}
async function De(e) {
	if (typeof CompressionStream < "u") {
		let t = new Blob([Ee(e)]).stream().pipeThrough(new CompressionStream("gzip"));
		return new Uint8Array(await new Response(t).arrayBuffer());
	}
	let n = await import("./__vite-browser-external-BApYF4Nn.js").then((e) => /* @__PURE__ */ t(e.default, 1));
	return new Uint8Array(n.gzipSync(e, { level: 9 }));
}
async function Oe(e) {
	return De(Te(e));
}
//#endregion
//#region ../../packages/vocabulary/src/import/import_source.ts
var ke = h.omit({ record_id: !0 }), x = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportSourceFormatError";
	}
};
function S(e) {
	return e instanceof Error ? e.message : String(e);
}
function Ae(e) {
	let t = [], n = [];
	return e.split(/\r?\n/u).forEach((e, r) => {
		let i = e.trim();
		if (i.length === 0) return;
		let a = r + 1, o;
		try {
			o = JSON.parse(i);
		} catch (e) {
			n.push({
				position: a,
				reason: `not valid JSON: ${S(e)}`
			});
			return;
		}
		let s = ke.safeParse(o);
		if (!s.success) {
			n.push({
				position: a,
				reason: s.error.message
			});
			return;
		}
		t.push(s.data);
	}), {
		records: t,
		malformed: n
	};
}
var je = {
	format: "tavern_canvas_jsonl",
	parse_batch: Ae
}, Me = c({
	id_index: a().int(),
	name: l()
}), Ne = c({
	id_index: a().int(),
	name: l(),
	subgroups: u(Me).default([])
}), Pe = c({
	subgroup_id: a().int().optional(),
	text: l().optional(),
	desc: l().optional()
}), Fe = c({
	tag_groups: u(Ne),
	tag_tags: u(Pe)
}), Ie = "nsfw";
function Le(e) {
	return e.tag_groups.length === 1 && e.tag_groups[0]?.subgroups.length === 0;
}
function Re(e, t) {
	if (Le(e)) return Ie;
	if (t !== void 0) return e.tag_groups.find((e) => e.subgroups.some((e) => e.id_index === t))?.name;
}
function ze(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch (e) {
		throw new x(`legacy_v2 batch is not valid JSON: ${S(e)}`);
	}
	let n = Fe.safeParse(t);
	if (!n.success) throw new x(`legacy_v2 batch does not have the { tag_groups, tag_tags } shape: ${n.error.message}`);
	let r = n.data, i = [], a = [];
	return r.tag_tags.forEach((e, t) => {
		let n = t + 1, o = e.text?.trim();
		if (o === void 0 || o.length === 0) {
			a.push({
				position: n,
				reason: "missing or empty text"
			});
			return;
		}
		let s = Re(r, e.subgroup_id), c = e.desc?.trim(), l = {
			tag: o,
			aliases: [],
			popularity: 0,
			...c !== void 0 && c.length > 0 ? { translation: c } : {},
			...s === void 0 ? {} : { category: s }
		}, u = ke.safeParse(l);
		if (!u.success) {
			a.push({
				position: n,
				reason: u.error.message
			});
			return;
		}
		i.push(u.data);
	}), {
		records: i,
		malformed: a
	};
}
var Be = {
	tavern_canvas_jsonl: je,
	legacy_v2: {
		format: "legacy_v2",
		parse_batch: ze
	}
};
ee([
	"community_csv",
	"community_jsonl",
	"deepghs_site_tags_csv",
	"amenorira_zh_csv",
	"tagcomplete_csv"
]);
var Ve = h.omit({ record_id: !0 }), C = {
	0: "general",
	1: "artist",
	2: "studio",
	3: "copyright",
	4: "character",
	5: "meta",
	6: "deprecated"
}, w = [
	"tag",
	"name",
	"en",
	"english",
	"tag_name",
	"danbooru_tag",
	"key"
], T = [
	"zh",
	"zh_cn",
	"zh-cn",
	"cn",
	"chinese",
	"translation",
	"translate",
	"trans",
	"desc",
	"zh_trans",
	"中文",
	"翻译"
], E = [
	"category",
	"cat",
	"type",
	"group",
	"tag_type",
	"分类"
], D = [
	"post_count",
	"count",
	"popularity",
	"freq",
	"frequency",
	"uses",
	"posts",
	"热度"
], O = [
	"aliases",
	"alias",
	"alt",
	"synonyms",
	"other_names",
	"别名"
], k = [
	"notes",
	"note",
	"description",
	"wiki",
	"remark",
	"备注"
], He = /* @__PURE__ */ new Set([
	"id",
	"is_deprecated",
	"created_at",
	"updated_at",
	...w,
	...T,
	...E,
	...D,
	...O,
	...k
]);
function A(e) {
	return e.charCodeAt(0) === 65279 ? e.slice(1) : e;
}
function j(e) {
	let t = A(e), n = [], r = [], i = "", a = !1, o = 0;
	for (; o < t.length;) {
		let e = t[o];
		if (a) {
			if (e === "\"") {
				if (t[o + 1] === "\"") {
					i += "\"", o += 2;
					continue;
				}
				a = !1, o += 1;
				continue;
			}
			i += e ?? "", o += 1;
			continue;
		}
		if (e === "\"" && i.length === 0) {
			a = !0, o += 1;
			continue;
		}
		if (e === ",") {
			r.push(i), i = "", o += 1;
			continue;
		}
		if (e === "\r" || e === "\n") {
			e === "\r" && t[o + 1] === "\n" ? o += 2 : o += 1, r.push(i), i = "", r.some((e) => e.trim().length > 0) && n.push(r), r = [];
			continue;
		}
		i += e ?? "", o += 1;
	}
	return (i.length > 0 || r.length > 0) && (r.push(i), r.some((e) => e.trim().length > 0) && n.push(r)), n;
}
function M(e) {
	return e.trim().toLowerCase().replace(/\s+/gu, "_");
}
function Ue(e) {
	if (e.length === 0) return !1;
	let t = 0;
	for (let n of e) He.has(M(n)) && (t += 1);
	if (t >= 2 || e.length === 1 && t === 1) return !0;
	let n = M(e[0] ?? "");
	return w.includes(n) && e.length >= 2 && !/^\d+$/u.test((e[1] ?? "").trim());
}
function N(e) {
	return /[\u3400-\u9fff\uf900-\ufaff]/u.test(e);
}
function We(e, t) {
	if (e === void 0) return null;
	if (typeof e == "number") return Number.isInteger(e) && e >= 0 ? e : null;
	let n = e.trim();
	if (n.length === 0) return null;
	if (/^\d+$/u.test(n)) return Number.parseInt(n, 10);
	if (t === null) return null;
	let r = M(n), i = t.indexOf(r);
	return i >= 0 ? i : null;
}
function P(e, t) {
	for (let n of t) {
		let t = e.indexOf(n);
		if (t >= 0) return t;
	}
	return null;
}
function Ge(e, t) {
	let n = e[0] ?? [];
	if (t === "deepghs_site_tags_csv") return {
		tag: 0,
		category: 1,
		count: 2,
		aliases: null,
		zh: null,
		notes: null
	};
	if (t === "amenorira_zh_csv") return {
		tag: 0,
		category: 1,
		aliases: 2,
		zh: 3,
		count: 4,
		notes: 5
	};
	if (n.length === 2) {
		let t = /^\d+$/u.test((n[1] ?? "").trim());
		return e.slice(0, 10).some((e) => N(e[1] ?? "")) ? {
			tag: 0,
			zh: 1,
			category: null,
			count: null,
			aliases: null,
			notes: null
		} : t ? {
			tag: 0,
			category: 1,
			zh: null,
			count: null,
			aliases: null,
			notes: null
		} : {
			tag: 0,
			zh: 1,
			category: null,
			count: null,
			aliases: null,
			notes: null
		};
	}
	if (n.length === 3) {
		let e = /^\d+$/u.test((n[1] ?? "").trim()), t = /^\d+$/u.test((n[2] ?? "").trim());
		return e && t ? {
			tag: 0,
			category: 1,
			count: 2,
			zh: null,
			aliases: null,
			notes: null
		} : e && N(n[2] ?? "") ? {
			tag: 0,
			category: 1,
			zh: 2,
			count: null,
			aliases: null,
			notes: null
		} : {
			tag: 0,
			category: 1,
			count: 2,
			zh: null,
			aliases: null,
			notes: null
		};
	}
	if (n.length >= 4) {
		let t = /^\d+$/u.test((n[1] ?? "").trim()), r = /^\d+$/u.test((n[2] ?? "").trim());
		return t && r ? {
			tag: 0,
			category: 1,
			count: 2,
			aliases: 3,
			zh: n.length >= 5 && e.slice(0, 10).some((e) => N(e[4] ?? "")) ? 4 : null,
			notes: n.length >= 6 ? 5 : null
		} : e.slice(0, 10).some((e) => N(e[3] ?? "")) ? {
			tag: 0,
			category: 1,
			aliases: 2,
			zh: 3,
			count: n.length >= 5 ? 4 : null,
			notes: n.length >= 6 ? 5 : null
		} : {
			tag: 0,
			category: 1,
			count: 2,
			aliases: 3,
			zh: n.length >= 5 ? 4 : null,
			notes: n.length >= 6 ? 5 : null
		};
	}
	return {
		tag: 0,
		zh: null,
		category: null,
		count: null,
		aliases: null,
		notes: null
	};
}
function Ke(e, t, n, r) {
	let i = e === null ? null : e.map(M), a = i === null ? Ge(t, r) : {
		tag: P(i, w) ?? 0,
		zh: P(i, T),
		category: P(i, E),
		count: P(i, D),
		aliases: P(i, O),
		notes: P(i, k)
	};
	if (n === void 0) return a;
	let o = (e, t) => e === void 0 ? t : We(e, i);
	return {
		tag: o(n.tag_col, a.tag),
		zh: o(n.zh_col, a.zh),
		category: o(n.category_col, a.category),
		count: o(n.count_col, a.count),
		aliases: o(n.aliases_col, a.aliases),
		notes: o(n.notes_col, a.notes)
	};
}
function qe(e) {
	if (typeof e == "number" && Number.isInteger(e)) return C[String(e)] ?? String(e);
	if (typeof e != "string") return;
	let t = e.trim();
	if (t.length !== 0) return (C[t] ?? t).slice(0, 64);
}
function Je(e) {
	if (typeof e == "number" && Number.isFinite(e)) return Math.max(0, Math.floor(e));
	if (typeof e != "string") return 0;
	let t = e.trim().replace(/[,_\s]/gu, "");
	if (t.length === 0) return 0;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}
function Ye(e, t) {
	let n = [];
	if (Array.isArray(e)) for (let t of e) typeof t == "string" && n.push(t);
	else if (typeof e == "string" && e.trim().length > 0) {
		let t = e.trim();
		if (t.startsWith("[") && t.endsWith("]")) try {
			let e = JSON.parse(t);
			if (Array.isArray(e)) for (let t of e) typeof t == "string" && n.push(t);
		} catch {
			n.push(...t.split(/[,;|/\n]/gu));
		}
		else n.push(...t.split(/[,;|/\n]/gu));
	}
	let r = t.toLowerCase(), i = /* @__PURE__ */ new Set(), a = [];
	for (let e of n) {
		let t = e.trim().slice(0, 256);
		if (t.length === 0) continue;
		let n = t.toLowerCase();
		if (!(n === r || i.has(n)) && (i.add(n), a.push(t), a.length >= 32)) break;
	}
	return a;
}
function F(e) {
	if (typeof e.tag != "string") return {
		ok: !1,
		reason: "missing tag"
	};
	let t = e.tag.trim();
	if (t.length === 0 || t.length > 256) return {
		ok: !1,
		reason: "tag is empty or exceeds 256 characters"
	};
	let n = typeof e.translation == "string" && e.translation.trim().length > 0 ? e.translation.trim().slice(0, 512) : void 0, r = qe(e.category), i = Je(e.popularity), a = Ye(e.aliases, t), o = typeof e.description == "string" && e.description.trim().length > 0 ? e.description.trim().slice(0, 4096) : void 0, s = {
		tag: t,
		aliases: a,
		popularity: i,
		...n === void 0 ? {} : { translation: n },
		...r === void 0 ? {} : { category: r },
		...o === void 0 ? {} : { description: o }
	}, c = Ve.safeParse(s);
	return c.success ? {
		ok: !0,
		draft: c.data
	} : {
		ok: !1,
		reason: c.error.message
	};
}
function I(e, t) {
	if (!(t === null || t < 0 || t >= e.length)) return e[t];
}
function L(e, t) {
	if (t?.has_header !== void 0) return t.has_header;
	if (t !== void 0) {
		let n = e.map(M), r = [
			t.tag_col,
			t.zh_col,
			t.category_col,
			t.count_col,
			t.aliases_col,
			t.notes_col
		];
		for (let e of r) if (typeof e == "string" && e.trim().length > 0 && !/^\d+$/u.test(e.trim()) && n.includes(M(e))) return !0;
	}
	return Ue(e);
}
function Xe(e, t = {}) {
	let n = j(e);
	if (n.length === 0) return {
		records: [],
		malformed: []
	};
	let r = null, i = 0;
	if (t.header_columns !== void 0) r = t.header_columns, i = 0;
	else {
		let e = n[0] ?? [];
		L(e, t.column_mapping) && (r = e, i = 1);
	}
	let a = n.slice(i), o = Ke(r, a, t.column_mapping, t.preset_hint);
	if (o.tag === null) throw new x("Could not resolve a tag column for CSV vocabulary import");
	let s = [], c = [];
	for (let e = 0; e < a.length; e += 1) {
		let t = a[e];
		if (t === void 0) continue;
		let n = i + e + 1, r = F({
			tag: I(t, o.tag),
			translation: I(t, o.zh),
			category: I(t, o.category),
			popularity: I(t, o.count),
			aliases: I(t, o.aliases),
			description: I(t, o.notes)
		});
		if (!r.ok) {
			c.push({
				position: n,
				reason: r.reason
			});
			continue;
		}
		s.push(r.draft);
	}
	return {
		records: s,
		malformed: c
	};
}
function R(e, t, n) {
	if (typeof t == "string" && t.trim().length > 0) {
		if (t in e) return e[t];
		let n = M(t);
		for (let [t, r] of Object.entries(e)) if (M(t) === n) return r;
		return;
	}
	let r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e)) r.set(M(t), n);
	for (let e of n) if (r.has(e)) return r.get(e);
}
function Ze(e, t) {
	let n = [], r = [];
	return A(e).split(/\r?\n/u).forEach((e, i) => {
		let a = e.trim();
		if (a.length === 0) return;
		let o = i + 1, s;
		try {
			s = JSON.parse(a);
		} catch (e) {
			r.push({
				position: o,
				reason: `not valid JSON: ${e instanceof Error ? e.message : String(e)}`
			});
			return;
		}
		if (typeof s != "object" || !s || Array.isArray(s)) {
			r.push({
				position: o,
				reason: "expected a JSON object per line"
			});
			return;
		}
		let c = s, l = F({
			tag: R(c, t?.tag_col, w),
			translation: R(c, t?.zh_col, T),
			category: R(c, t?.category_col, E),
			popularity: R(c, t?.count_col, D),
			aliases: R(c, t?.aliases_col, O),
			description: R(c, t?.notes_col, k)
		});
		if (!l.ok) {
			r.push({
				position: o,
				reason: l.reason
			});
			return;
		}
		n.push(l.draft);
	}), {
		records: n,
		malformed: r
	};
}
function Qe(e, t) {
	let n = A(e), r = n.indexOf("\n"), i = j(r === -1 ? n : n.slice(0, r))[0];
	return i === void 0 || !L(i, t) ? {
		has_header: !1,
		header_columns: void 0,
		body: n
	} : {
		has_header: !0,
		header_columns: i,
		body: r === -1 ? "" : n.slice(r + 1)
	};
}
//#endregion
//#region ../../packages/vocabulary/src/import/shard_builder.ts
var z = 2, B = 3;
function V(e, t) {
	let n = e.codePointAt(t);
	if (n === void 0) throw RangeError(`no code point at index ${String(t)} of "${e}"`);
	return n;
}
function H(e, t) {
	let n = 0, r = 0;
	for (; n < e.length && r < t.length;) {
		let i = V(e, n), a = V(t, r);
		if (i !== a) return i - a;
		n += i > 65535 ? 2 : 1, r += a > 65535 ? 2 : 1;
	}
	return e.length - n - (t.length - r);
}
function U(e) {
	let t = new TextEncoder().encode(e);
	return Array.from(t, (e) => e.toString(16).padStart(2, "0")).join("");
}
function $e(e) {
	e.sort(([e, t, n], [r, i, a]) => {
		let o = H(e, r);
		return o === 0 ? n === a ? t - i : a - n : o;
	});
}
function W(e, t, n) {
	return [...e.entries()].sort(([e], [t]) => H(e, t)).map(([e, r]) => ($e(r), {
		shard_id: `${t}:${e}`,
		kind: t,
		path: `${t}/${n(e)}.msgpack.gz`,
		payload: {
			kind: t,
			entries: r
		}
	}));
}
function et(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = p(n.tag);
		if (e.length === 0) continue;
		let r = b(e, z), i = t.get(r) ?? [];
		i.push([
			e,
			n.record_id,
			n.popularity
		]), t.set(r, i);
	}
	return W(t, "prefix", U);
}
function tt(e) {
	return e.translation === void 0 ? e.aliases : [...e.aliases, e.translation];
}
function nt(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	for (let r of e) for (let e of tt(r)) {
		let i = p(e);
		if (i.length === 0) continue;
		let a = t.get(i) ?? /* @__PURE__ */ new Set();
		if (t.set(i, a), a.has(r.record_id)) continue;
		a.add(r.record_id);
		let o = ge(b(i, 2)), s = n.get(o) ?? [];
		s.push([
			i,
			r.record_id,
			r.popularity
		]), n.set(o, s);
	}
	return W(n, "alias", (e) => e);
}
function rt(e) {
	let t = Array.from(e), n = [];
	for (let e = 0; e + B <= t.length; e += 1) n.push(t.slice(e, e + B).join(""));
	return n;
}
function it(e) {
	let t = [], n = 0;
	return e.forEach((e, r) => {
		t.push(r === 0 ? e : e - n), n = e;
	}), t;
}
function at(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = p(n.tag);
		for (let r of rt(e)) {
			let e = t.get(r) ?? /* @__PURE__ */ new Set();
			e.add(n.record_id), t.set(r, e);
		}
	}
	let n = /* @__PURE__ */ new Map();
	for (let [e, r] of t) {
		let t = b(e, z), i = [...r].sort((e, t) => e - t), a = n.get(t) ?? [];
		a.push([e, it(i)]), n.set(t, a);
	}
	return [...n.entries()].sort(([e], [t]) => H(e, t)).map(([e, t]) => (t.sort(([e], [t]) => H(e, t)), {
		shard_id: `trigram:${e}`,
		kind: "trigram",
		path: `trigram/${U(e)}.msgpack.gz`,
		payload: {
			kind: "trigram",
			entries: t
		}
	}));
}
function ot(e) {
	let t = [...e].sort((e, t) => e.record_id - t.record_id), n = [];
	for (let e = 0; e < t.length; e += g) {
		let r = t.slice(e, e + g), i = r[0];
		if (i === void 0) continue;
		let a = i.record_id;
		n.push({
			shard_id: `detail:${String(a)}`,
			kind: "detail",
			path: `detail/${String(a)}.msgpack.gz`,
			payload: {
				kind: "detail",
				start_id: a,
				records: r
			}
		});
	}
	return n;
}
function st(e) {
	let t = [...e].sort((e, t) => e.popularity === t.popularity ? e.record_id - t.record_id : t.popularity - e.popularity), n = t.slice(0, _).map((e) => e.record_id), r = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (e.category === void 0) continue;
		let t = r.get(e.category) ?? [];
		t.length < 500 && t.push(e.record_id), r.set(e.category, t);
	}
	let i = {};
	for (let [e, t] of [...r.entries()].sort(([e], [t]) => H(e, t))) i[e] = t;
	return {
		shard_id: "hot:global",
		kind: "hot",
		path: "hot/global.msgpack.gz",
		payload: {
			kind: "hot",
			global: n,
			by_category: i
		}
	};
}
function ct(e) {
	return [
		...et(e),
		...nt(e),
		...at(e),
		...ot(e),
		st(e)
	];
}
async function lt(e, t) {
	let i = await Oe(t.payload);
	return {
		entry: {
			shard_id: t.shard_id,
			package_id: e,
			kind: t.kind,
			path: t.path,
			sha256: n(r(i)),
			byte_length: i.byteLength
		},
		bytes: i
	};
}
//#endregion
//#region ../../packages/vocabulary/src/import/import_builder.ts
var ut = 33554432, dt = 5e5, ft = 32, G = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportSizeLimitError";
	}
}, K = class extends Error {
	constructor() {
		super("vocabulary import was cancelled"), this.name = "ImportCancelledError";
	}
}, q = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportBuilderError";
	}
};
function J(e, t, n) {
	return e === void 0 ? t : (t === void 0 || t === e || n(), e);
}
function pt(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = p(n), r = t.get(e);
		(r === void 0 || H(n, r) < 0) && t.set(e, n);
	}
	return [...t.entries()].sort(([e], [t]) => H(e, t)).map(([, e]) => e);
}
var mt = class {
	#e = /* @__PURE__ */ new Map();
	#t = 0;
	add(e) {
		let t = p(e.tag), n = this.#e.get(t);
		if (n === void 0) {
			this.#e.set(t, {
				tag: e.tag,
				translation: e.translation,
				aliases: [...e.aliases],
				category: e.category,
				popularity: e.popularity,
				description: e.description
			});
			return;
		}
		let r = () => {
			this.#t += 1;
		};
		n.tag = J(n.tag, e.tag, r) ?? n.tag, n.translation = J(n.translation, e.translation, r), n.category = J(n.category, e.category, r), n.description = J(n.description, e.description, r), n.aliases.push(...e.aliases), n.popularity = Math.max(n.popularity, e.popularity);
	}
	get record_count() {
		return this.#e.size;
	}
	get conflict_count() {
		return this.#t;
	}
	finalize() {
		return [...this.#e.entries()].sort(([e], [t]) => H(e, t)).map(([, e], t) => ({
			record_id: t,
			tag: e.tag,
			...e.translation === void 0 ? {} : { translation: e.translation },
			aliases: pt(e.aliases).slice(0, ft),
			...e.category === void 0 ? {} : { category: e.category },
			popularity: e.popularity,
			...e.description === void 0 ? {} : { description: e.description }
		}));
	}
};
function ht(e) {
	switch (e.format) {
		case "tavern_canvas_jsonl":
		case "legacy_v2": return Be[e.format].parse_batch(e.payload);
		case "community_jsonl": return Ze(e.payload, e.column_mapping);
		case "community_csv":
		case "deepghs_site_tags_csv":
		case "amenorira_zh_csv":
		case "tagcomplete_csv": return Xe(e.payload, {
			preset_hint: e.format,
			...e.column_mapping === void 0 ? {} : { column_mapping: e.column_mapping },
			...e.header_columns === void 0 ? {} : { header_columns: e.header_columns }
		});
	}
}
var gt = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s;
	#c = new mt();
	#l = /* @__PURE__ */ new Set();
	#u = null;
	#d = 0;
	#f = !1;
	#p = !1;
	#m = null;
	constructor(e) {
		this.#e = e.store, this.#t = e.package_id, this.#n = e.data_version, this.#r = e.minimum_extension_version, this.#i = e.changelog, this.#a = e.on_progress, this.#o = e.max_batch_payload_length ?? 33554432, this.#s = e.max_total_records ?? 5e5;
	}
	cancel() {
		this.#f = !0;
	}
	async import_batch(e) {
		if (this.#h(), this.#p) throw new q("this import already completed");
		if (e.batch_count <= 0 || e.batch_index < 0 || e.batch_index >= e.batch_count) throw new q(`invalid batch_index ${String(e.batch_index)} for batch_count ${String(e.batch_count)}`);
		if (this.#u === null) this.#u = e.batch_count;
		else if (this.#u !== e.batch_count) throw new q("batch_count changed mid-import");
		if (this.#l.has(e.batch_index)) throw new q(`batch_index ${String(e.batch_index)} was already processed`);
		if (e.payload.length > this.#o) throw new G(`batch payload of ${String(e.payload.length)} characters exceeds the ${String(this.#o)}-character limit`);
		let t = ht(e);
		for (let e of t.records) this.#c.add(e);
		if (this.#c.record_count > this.#s) throw new G(`import accumulated more than ${String(this.#s)} records`);
		this.#d += t.malformed.length, this.#l.add(e.batch_index), this.#g({
			phase: "batch",
			batch_index: e.batch_index,
			batch_count: e.batch_count,
			accepted_records: t.records.length,
			malformed_records: t.malformed.length
		});
		let n = !1;
		return this.#l.size === e.batch_count && (await this.#_(), n = !0), {
			accepted_records: t.records.length,
			malformed: t.malformed,
			complete: n
		};
	}
	async report_query_success() {
		let e = await this.#e.find_active_or_confirmed();
		e !== null && e.state === "active" && await this.#e.confirm(e.record_id);
	}
	async report_query_failure() {
		let e = await this.#e.find_active_or_confirmed();
		return e === null || e.state !== "active" ? null : this.#e.reselect_prior_confirmed(e.record_id);
	}
	#h() {
		if (this.#f) throw new K();
	}
	#g(e) {
		this.#a?.(e);
	}
	async #_() {
		this.#p = !0, this.#g({ phase: "indexing" });
		let e = this.#c.finalize(), t = ct(e);
		try {
			let n = [];
			for (let e of t) this.#h(), n.push(await lt(this.#t, e));
			let r = {
				package_id: this.#t,
				schema_version: 1,
				data_version: this.#n,
				changelog: this.#i,
				record_count: e.length,
				compressed_size: n.reduce((e, t) => e + t.entry.byte_length, 0),
				minimum_extension_version: this.#r,
				shards: n.map((e) => e.entry)
			}, i = re.safeParse(r);
			if (!i.success) throw new q(`assembled manifest failed validation: ${i.error.message}`);
			this.#m = await this.#e.create_staging_package(i.data);
			for (let [e, t] of n.entries()) this.#h(), await this.#e.put_shard_content(this.#m, t.entry, t.bytes), this.#g({
				phase: "staging_shard",
				shard_index: e,
				shard_count: n.length
			});
			this.#h(), await this.#e.mark_ready(this.#m.record_id), this.#g({ phase: "activating" }), await this.#e.activate(this.#m.record_id), this.#g({
				phase: "complete",
				data_version: this.#n,
				record_count: e.length,
				package_record_id: this.#m.record_id,
				malformed_records: this.#d,
				merge_conflicts: this.#c.conflict_count
			});
		} catch (e) {
			throw this.#m !== null && await this.#e.rollback_staging(this.#m.record_id), e instanceof K && this.#g({ phase: "cancelled" }), e;
		}
	}
}, _t = /* @__PURE__ */ e({
	start_community_source_sync: () => Mt,
	start_vocabulary_import: () => At
}), vt = "vocabulary", Y = "local-import", X = "1.0.0", yt = "3.0.0", bt = "Imported from a local file", Z = ut, Q = 67108864;
function xt(e) {
	return "name" in e && typeof e.name == "string" ? e.name : "";
}
function St(e) {
	try {
		let t = JSON.parse(e);
		return typeof t == "object" && !!t && !Array.isArray(t) && "tag_groups" in t && "tag_tags" in t && Array.isArray(t.tag_groups) && Array.isArray(t.tag_tags);
	} catch {
		return !1;
	}
}
function Ct(e) {
	let t = e.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
	return t.startsWith("{") && t.endsWith("}");
}
function $(e) {
	let t = e.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
	if (!t.startsWith("{")) return !1;
	try {
		let e = JSON.parse(t);
		return typeof e == "object" && !!e && !Array.isArray(e) && "tag" in e && !("zh" in e) && !("post_count" in e) && !("name" in e);
	} catch {
		return !1;
	}
}
function wt(e, t, n) {
	if (n.format_override === "csv") return "community_csv";
	if (n.format_override === "jsonl") return n.column_mapping === void 0 && $(t) ? "tavern_canvas_jsonl" : "community_jsonl";
	let r = e.toLowerCase();
	if (r.endsWith(".csv") || r.endsWith(".tsv")) return "community_csv";
	if (r.endsWith(".jsonl") || r.endsWith(".ndjson")) return n.column_mapping === void 0 && $(t) ? "tavern_canvas_jsonl" : "community_jsonl";
	if (r.endsWith(".json")) return "legacy_v2";
	if (r.length === 0) return St(t) ? "legacy_v2" : Ct(t) ? n.column_mapping === void 0 && $(t) ? "tavern_canvas_jsonl" : "community_jsonl" : "community_csv";
	throw new y("vocabulary_import_invalid_format", "Vocabulary import accepts .csv, .jsonl, .ndjson, and legacy .json files");
}
function Tt(e) {
	let t = e.replace(/\r\n?/gu, "\n").split("\n"), n = [], r = [], i = 0;
	for (let e of t) {
		if (e.length > Z) throw new y("vocabulary_import_size_limit", "A vocabulary import line exceeds the maximum batch size");
		let t = r.length === 0 ? 0 : 1;
		r.length > 0 && i + t + e.length > Z && (n.push(r.join("\n")), r = [], i = 0), r.push(e), i += (r.length === 1 ? 0 : 1) + e.length;
	}
	return r.length > 0 && n.push(r.join("\n")), n;
}
function Et(e) {
	switch (e.phase) {
		case "batch": return {
			phase: "batch",
			batch_index: e.batch_index ?? 0,
			batch_count: e.batch_count ?? 0,
			accepted_records: e.accepted_records ?? 0,
			malformed_records: e.malformed_records ?? 0
		};
		case "indexing": return { phase: "indexing" };
		case "staging_shard": return {
			phase: "staging_shard",
			shard_index: e.shard_index ?? 0,
			shard_count: e.shard_count ?? 0
		};
		case "activating": return { phase: "activating" };
		case "complete": return {
			phase: "complete",
			data_version: e.data_version ?? X,
			record_count: e.record_count ?? 0,
			package_record_id: e.package_record_id ?? "",
			malformed_records: e.malformed_records ?? 0,
			merge_conflicts: e.merge_conflicts ?? 0
		};
		case "cancelled": return { phase: "cancelled" };
		default: return null;
	}
}
function Dt(e) {
	return e instanceof y ? e : e instanceof Error ? e.name === "ImportCancelledError" || e.name === "AbortError" ? new y("vocabulary_import_cancelled", "Vocabulary import cancelled") : e.name === "ImportSizeLimitError" ? new y("vocabulary_import_size_limit", e.message) : e.name === "ImportSourceFormatError" ? new y("vocabulary_import_invalid_format", e.message) : new y("vocabulary_import_failed", e.message) : new y("vocabulary_import_failed", String(e));
}
function Ot(e) {
	let t = (e ?? Y).toLowerCase().replace(/[^a-z0-9_-]+/gu, "-").replace(/^[^a-z]+/gu, "").slice(0, 128);
	return t.length > 0 ? t : Y;
}
async function kt(e, t, n, r, i) {
	if (t.trim().length === 0) throw new y("vocabulary_import_invalid_file", "The vocabulary file is empty");
	let a = wt(n, t, r), o, s = t;
	if (a === "community_csv") {
		let e = Qe(t, r.column_mapping);
		o = e.header_columns, s = e.body;
	}
	let c = a === "legacy_v2" ? [s] : Tt(s), l = new gt({
		store: new fe(e, vt),
		package_id: Ot(r.package_id),
		data_version: X,
		minimum_extension_version: yt,
		changelog: r.changelog ?? bt,
		max_batch_payload_length: Z,
		max_total_records: dt,
		on_progress: (e) => {
			let t = Et(e);
			t !== null && i.on_progress?.(t);
		}
	});
	if (i.set_builder(l), i.is_cancelled()) throw l.cancel(), new y("vocabulary_import_cancelled", "Vocabulary import cancelled");
	for (let [e, t] of c.entries()) if (await l.import_batch({
		format: a,
		batch_index: e,
		batch_count: c.length,
		payload: t,
		...r.column_mapping === void 0 ? {} : { column_mapping: r.column_mapping },
		...o === void 0 ? {} : { header_columns: o }
	}), i.is_cancelled()) throw new y("vocabulary_import_cancelled", "Vocabulary import cancelled");
}
function At(e, t, n, r = {}) {
	let i = !1, a = null;
	function o() {
		i = !0, a?.cancel();
	}
	function s() {
		if (i) throw new y("vocabulary_import_cancelled", "Vocabulary import cancelled");
	}
	async function c() {
		if (t.size === 0) throw new y("vocabulary_import_invalid_file", "The vocabulary file is empty");
		if (e === null) throw new y("vocabulary_import_unavailable", "Vocabulary import needs IndexedDB, which is unavailable on this host");
		n?.({
			phase: "reading",
			received_bytes: 0,
			total_bytes: t.size
		}), s();
		let o = await t.text();
		s(), n?.({
			phase: "reading",
			received_bytes: t.size,
			total_bytes: t.size
		});
		try {
			await kt(e, o, xt(t), r, {
				is_cancelled: () => i,
				set_builder: (e) => {
					a = e;
				},
				...n === void 0 ? {} : { on_progress: n }
			});
		} catch (e) {
			throw Dt(e);
		}
	}
	return {
		cancel: o,
		completed: c()
	};
}
async function jt(e, t, n) {
	let r = Number.parseInt(e.headers.get("content-length") ?? "", 10), i = Number.isFinite(r) && r > 0 ? r : 0;
	if (e.body === null) {
		let n = await e.text(), r = new TextEncoder().encode(n).byteLength;
		if (r > Q) throw new y("vocabulary_import_size_limit", "Remote vocabulary dataset exceeds the 64 MiB download limit");
		return t?.({
			phase: "reading",
			received_bytes: r,
			total_bytes: r
		}), n;
	}
	let a = e.body.getReader(), o = [], s = 0;
	for (;;) {
		if (n()) throw await a.cancel("cancelled").catch(() => void 0), new y("vocabulary_import_cancelled", "Vocabulary import cancelled");
		let { done: e, value: r } = await a.read();
		if (e) break;
		if (s += r.byteLength, s > Q) throw await a.cancel("size_limit").catch(() => void 0), new y("vocabulary_import_size_limit", "Remote vocabulary dataset exceeds the 64 MiB download limit");
		o.push(r), t?.({
			phase: "reading",
			received_bytes: s,
			total_bytes: Math.max(i, s)
		});
	}
	let c = new Uint8Array(s), l = 0;
	for (let e of o) c.set(e, l), l += e.byteLength;
	return new TextDecoder("utf-8").decode(c);
}
function Mt(e, t, n) {
	let r = !1, i = null, a = new AbortController();
	function o() {
		r = !0, a.abort(), i?.cancel();
	}
	async function s() {
		if (e.database === null) throw new y("vocabulary_import_unavailable", "Vocabulary import needs IndexedDB, which is unavailable on this host");
		let o;
		try {
			o = new URL(t.url);
		} catch {
			throw new y("vocabulary_import_invalid_format", "Community vocabulary source URL is invalid");
		}
		if (o.protocol !== "https:") throw new y("vocabulary_import_invalid_format", "Community vocabulary source URL must use https:");
		let s = e.fetch_impl ?? ((e, t) => fetch(e, t));
		if (e.remote?.token_saved === !0 && e.secrets !== void 0 && e.secrets !== null) {
			let t = await e.secrets.resolve_secret(te).catch(() => null);
			t !== null && t.trim().length > 0 && (s = ce(s, t));
		}
		try {
			n?.({
				phase: "reading",
				received_bytes: 0,
				total_bytes: 0
			});
			let c = await s(o.href, { signal: a.signal });
			if (!c.ok) throw new y("vocabulary_import_failed", `Community source request failed with status ${String(c.status)}`);
			let l = await jt(c, n, () => r), u = o.pathname.split("/").at(-1) ?? "";
			await kt(e.database, l, u, {
				format_override: t.format,
				package_id: t.id,
				changelog: `Synced from ${o.hostname}`,
				...t.mapping === void 0 ? {} : { column_mapping: t.mapping }
			}, {
				is_cancelled: () => r,
				set_builder: (e) => {
					i = e;
				},
				...n === void 0 ? {} : { on_progress: n }
			});
		} catch (e) {
			throw Dt(e);
		}
	}
	return {
		cancel: o,
		completed: s()
	};
}
//#endregion
export { y as i, At as n, _t as r, Mt as t };
