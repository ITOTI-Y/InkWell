import { n as e, r as t } from "./rolldown-runtime-B0aSnxlc.js";
import { n, t as r } from "./sha2-BGNex9vj.js";
import { a as i, c as a, f as o, h as s, m as c, n as l, o as u, p as d } from "./schemas-CDu7rfPW.js";
import { l as f } from "./settings-BWADi-uM.js";
import { a as p, d as m, o as h, r as g, s as _, t as v } from "./vocabulary-C-1hD9TU.js";
import { a as y, c as b, i as x, n as S, o as C, r as w, s as ee } from "./vocabulary_catalog_client-BeSryrZk.js";
import { n as te } from "./src-DO2LaL_j.js";
import { a as ne, i as re, n as T, o as E, r as ie, t as ae } from "./community_csv-CS-02ADF.js";
//#region ../../packages/contracts/src/vocabulary_shards.ts
var D = 4096, O = 1e3, oe = 2166136261, se = 16777619;
function ce(e) {
	let t = oe;
	for (let n of new TextEncoder().encode(e)) t = Math.imul(t ^ n, se);
	return t >>> 0;
}
function le(e) {
	let t = ce(e) % 512;
	return `h${String(t).padStart(3, "0")}`;
}
var k = s([
	c().trim().min(1).max(512),
	h,
	p
]), ue = d({
	kind: u("prefix"),
	entries: l(k)
}), de = d({
	kind: u("alias"),
	entries: l(k)
}), fe = l(a().int()).min(1).check((e) => {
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
}), pe = s([c().trim().min(1).max(24), fe]), me = d({
	kind: u("trigram"),
	entries: l(pe)
}), he = d({
	kind: u("detail"),
	start_id: h,
	records: l(_).min(1).max(D)
}), ge = d({
	kind: u("hot"),
	global: l(h).max(O),
	by_category: o(v, l(h).max(500))
});
i("kind", [
	ue,
	de,
	me,
	he,
	ge
]);
var _e = class e {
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
		this.extensionCodec = e?.extensionCodec ?? x.defaultCodec, this.context = e?.context, this.useBigInt64 = e?.useBigInt64 ?? !1, this.maxDepth = e?.maxDepth ?? 100, this.initialBufferSize = e?.initialBufferSize ?? 2048, this.sortKeys = e?.sortKeys ?? !1, this.forceFloat32 = e?.forceFloat32 ?? !1, this.ignoreUndefined = e?.ignoreUndefined ?? !1, this.forceIntegerToFloat = e?.forceIntegerToFloat ?? !1, this.pos = 0, this.view = new DataView(new ArrayBuffer(this.initialBufferSize)), this.bytes = new Uint8Array(this.view.buffer);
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
		let t = ee(e);
		this.ensureBufferSizeToWrite(5 + t), this.writeStringHeader(t), b(e, this.bytes, this.pos), this.pos += t;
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
		let n = w(e);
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
		this.ensureBufferSizeToWrite(8), C(this.view, this.pos, e), this.pos += 8;
	}
	writeI64(e) {
		this.ensureBufferSizeToWrite(8), y(this.view, this.pos, e), this.pos += 8;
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
function ve(e, t) {
	return new _e(t).encodeSharedRef(e);
}
//#endregion
//#region ../../packages/vocabulary/src/search/query_normalizer.ts
function A(e, t) {
	return Array.from(e).slice(0, t).join("");
}
//#endregion
//#region ../../packages/vocabulary/src/search/shard_codec.ts
function ye(e) {
	return new Uint8Array(e);
}
async function be(e) {
	if (typeof CompressionStream < "u") {
		let t = new Blob([ye(e)]).stream().pipeThrough(new CompressionStream("gzip"));
		return new Uint8Array(await new Response(t).arrayBuffer());
	}
	let n = await import("./__vite-browser-external-BApYF4Nn.js").then((e) => /* @__PURE__ */ t(e.default, 1));
	return new Uint8Array(n.gzipSync(e, { level: 9 }));
}
async function j(e) {
	return be(ve(e));
}
//#endregion
//#region ../../packages/vocabulary/src/import/shard_builder.ts
var M = 2, N = 3;
function P(e, t) {
	let n = e.codePointAt(t);
	if (n === void 0) throw RangeError(`no code point at index ${String(t)} of "${e}"`);
	return n;
}
function F(e, t) {
	let n = 0, r = 0;
	for (; n < e.length && r < t.length;) {
		let i = P(e, n), a = P(t, r);
		if (i !== a) return i - a;
		n += i > 65535 ? 2 : 1, r += a > 65535 ? 2 : 1;
	}
	return e.length - n - (t.length - r);
}
function I(e) {
	let t = new TextEncoder().encode(e);
	return Array.from(t, (e) => e.toString(16).padStart(2, "0")).join("");
}
function xe(e) {
	e.sort(([e, t, n], [r, i, a]) => {
		let o = F(e, r);
		return o === 0 ? n === a ? t - i : a - n : o;
	});
}
function L(e, t, n) {
	return [...e.entries()].sort(([e], [t]) => F(e, t)).map(([e, r]) => (xe(r), {
		shard_id: `${t}:${e}`,
		kind: t,
		path: `${t}/${n(e)}.msgpack.gz`,
		payload: {
			kind: t,
			entries: r
		}
	}));
}
function Se(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = m(n.tag);
		if (e.length === 0) continue;
		let r = A(e, M), i = t.get(r) ?? [];
		i.push([
			e,
			n.record_id,
			n.popularity
		]), t.set(r, i);
	}
	return L(t, "prefix", I);
}
function Ce(e) {
	return e.translation === void 0 ? e.aliases : [...e.aliases, e.translation];
}
function we(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = /* @__PURE__ */ new Set();
		for (let r of Ce(n)) {
			let i = m(r);
			if (i.length === 0 || e.has(i)) continue;
			e.add(i);
			let a = le(A(i, 2)), o = t.get(a) ?? [];
			o.push([
				i,
				n.record_id,
				n.popularity
			]), t.set(a, o);
		}
	}
	return L(t, "alias", (e) => e);
}
function Te(e) {
	let t = Array.from(e), n = [];
	for (let e = 0; e + N <= t.length; e += 1) n.push(t.slice(e, e + N).join(""));
	return n;
}
function Ee(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = m(n.tag);
		for (let r of Te(e)) {
			let e = t.get(r);
			e ? e.last !== n.record_id && (e.deltas.push(n.record_id - e.last), e.last = n.record_id) : t.set(r, {
				last: n.record_id,
				deltas: [n.record_id]
			});
		}
	}
	let n = /* @__PURE__ */ new Map();
	for (let [e, { deltas: r }] of t) {
		let t = A(e, M), i = n.get(t) ?? [];
		i.push([e, r]), n.set(t, i);
	}
	return [...n.entries()].sort(([e], [t]) => F(e, t)).map(([e, t]) => (t.sort(([e], [t]) => F(e, t)), {
		shard_id: `trigram:${e}`,
		kind: "trigram",
		path: `trigram/${I(e)}.msgpack.gz`,
		payload: {
			kind: "trigram",
			entries: t
		}
	}));
}
function De(e) {
	let t = [...e].sort((e, t) => e.record_id - t.record_id), n = [];
	for (let e = 0; e < t.length; e += D) {
		let r = t.slice(e, e + D), i = r[0];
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
function Oe(e) {
	let t = [...e].sort((e, t) => e.popularity === t.popularity ? e.record_id - t.record_id : t.popularity - e.popularity), n = t.slice(0, O).map((e) => e.record_id), r = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (e.category === void 0) continue;
		let t = r.get(e.category) ?? [];
		t.length < 500 && t.push(e.record_id), r.set(e.category, t);
	}
	let i = {};
	for (let [e, t] of [...r.entries()].sort(([e], [t]) => F(e, t))) i[e] = t;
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
async function ke(e, t) {
	let i = await j(t.payload);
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
var Ae = 33554432, je = 32, R = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportSizeLimitError";
	}
}, z = class extends Error {
	constructor() {
		super("vocabulary import was cancelled"), this.name = "ImportCancelledError";
	}
}, B = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportBuilderError";
	}
};
function V(e, t, n) {
	return e === void 0 ? t : (t === void 0 || t === e || n(), e);
}
function Me(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = m(n), r = t.get(e);
		(r === void 0 || F(n, r) < 0) && t.set(e, n);
	}
	return [...t.entries()].sort(([e], [t]) => F(e, t)).map(([, e]) => e);
}
var Ne = class {
	#e = /* @__PURE__ */ new Map();
	#t = 0;
	add(e) {
		let t = m(e.tag), n = this.#e.get(t);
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
		n.tag = V(n.tag, e.tag, r) ?? n.tag, n.translation = V(n.translation, e.translation, r), n.category = V(n.category, e.category, r), n.description = V(n.description, e.description, r), n.aliases.push(...e.aliases), n.popularity = Math.max(n.popularity, e.popularity);
	}
	get record_count() {
		return this.#e.size;
	}
	get conflict_count() {
		return this.#t;
	}
	finalize() {
		let e = [...this.#e.entries()];
		return this.#e.clear(), e.sort(([e], [t]) => F(e, t)).map(([, e], t) => ({
			record_id: t,
			tag: e.tag,
			...e.translation === void 0 ? {} : { translation: e.translation },
			aliases: e.aliases.length === 0 ? e.aliases : Me(e.aliases).slice(0, je),
			...e.category === void 0 ? {} : { category: e.category },
			popularity: e.popularity,
			...e.description === void 0 ? {} : { description: e.description }
		}));
	}
};
function Pe(e) {
	switch (e.format) {
		case "tavern_canvas_jsonl":
		case "legacy_v2": return ne[e.format].parse_batch(e.payload);
		case "community_jsonl": return ie(e.payload, e.column_mapping);
		case "community_csv":
		case "deepghs_site_tags_csv":
		case "amenorira_zh_csv":
		case "tagcomplete_csv": return T(e.payload, {
			preset_hint: e.format,
			...e.column_mapping === void 0 ? {} : { column_mapping: e.column_mapping },
			...e.header_columns === void 0 ? {} : { header_columns: e.header_columns }
		});
	}
}
var Fe = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s;
	#c = new Ne();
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
		if (this.#h(), this.#p) throw new B("this import already completed");
		if (e.batch_count <= 0 || e.batch_index < 0 || e.batch_index >= e.batch_count) throw new B(`invalid batch_index ${String(e.batch_index)} for batch_count ${String(e.batch_count)}`);
		if (this.#u === null) this.#u = e.batch_count;
		else if (this.#u !== e.batch_count) throw new B("batch_count changed mid-import");
		if (this.#l.has(e.batch_index)) throw new B(`batch_index ${String(e.batch_index)} was already processed`);
		let t = this.append(e);
		this.#l.add(e.batch_index), this.#g({
			phase: "batch",
			batch_index: e.batch_index,
			batch_count: e.batch_count,
			accepted_records: t.records.length,
			malformed_records: t.malformed.length
		});
		let n = !1;
		return this.#l.size === e.batch_count && (await this.finish(), n = !0), {
			accepted_records: t.records.length,
			malformed: t.malformed,
			complete: n
		};
	}
	append(e, t = 0) {
		if (this.#h(), this.#p) throw new B("this import already completed");
		if (e.payload.length > this.#o) throw new R(`Batch length: ${String(e.payload.length)} / ${String(this.#o)} characters`);
		let n = Pe(e), r = t === 0 ? n.records : n.records.filter((e) => e.popularity >= t);
		for (let e of r) if (this.#c.add(e), this.#c.record_count > this.#s) throw new R(`Unique tags: ${String(this.#c.record_count)} / ${String(this.#s)}`);
		return this.#d += n.malformed.length, {
			records: r,
			malformed: n.malformed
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
		if (this.#f) throw new z();
	}
	#g(e) {
		this.#a?.(e);
	}
	async finish() {
		if (this.#h(), this.#p || this.#u !== null && this.#l.size !== this.#u) throw new B("Import is incomplete or already finalized");
		if (this.#p = !0, this.#c.record_count === 0) throw new E("No valid tags to import");
		this.#g({ phase: "indexing" });
		let e = this.#c.finalize(), t = e.length;
		try {
			let n = [];
			for (let t of [
				Se,
				we,
				Ee,
				De,
				() => [Oe(e)]
			]) {
				this.#h();
				for (let r of t(e)) this.#h(), n.push(await ke(this.#t, r));
			}
			e.length = 0;
			let r = {
				package_id: this.#t,
				schema_version: 1,
				data_version: this.#n,
				changelog: this.#i,
				record_count: t,
				compressed_size: n.reduce((e, t) => e + t.entry.byte_length, 0),
				minimum_extension_version: this.#r,
				shards: n.map((e) => e.entry)
			}, i = g.safeParse(r);
			if (!i.success) throw new B(`assembled manifest failed validation: ${i.error.message}`);
			this.#m = await this.#e.create_staging_package(i.data);
			for (let [e, t] of n.entries()) this.#h(), await this.#e.put_shard_content(this.#m, t.entry, t.bytes), this.#g({
				phase: "staging_shard",
				shard_index: e,
				shard_count: n.length
			});
			this.#h(), await this.#e.mark_ready(this.#m.record_id), this.#g({ phase: "activating" }), this.#h(), await this.#e.activate(this.#m.record_id), this.#g({
				phase: "complete",
				data_version: this.#n,
				record_count: t,
				package_record_id: this.#m.record_id,
				malformed_records: this.#d,
				merge_conflicts: this.#c.conflict_count
			});
		} catch (e) {
			throw this.#m !== null && await this.#e.rollback_staging(this.#m.record_id), e instanceof z && this.#g({ phase: "cancelled" }), e;
		}
	}
}, H = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "VocabularyImportError", this.code = e;
	}
}, Ie = /* @__PURE__ */ e({
	start_community_source_sync: () => $,
	start_vocabulary_import: () => Q
}), Le = "vocabulary", U = "local-import", Re = "1.0.0", ze = "3.0.0", Be = "Imported from a local file", W = 268435456;
function Ve(e) {
	return "name" in e && typeof e.name == "string" ? e.name : "";
}
function He(e) {
	try {
		let t = JSON.parse(e);
		return typeof t == "object" && !!t && !Array.isArray(t) && "tag_groups" in t && "tag_tags" in t && Array.isArray(t.tag_groups) && Array.isArray(t.tag_tags);
	} catch {
		return !1;
	}
}
function G(e) {
	let t = e.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
	return t.startsWith("{") && t.endsWith("}");
}
function K(e) {
	let t = e.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
	if (!t.startsWith("{")) return !1;
	try {
		let e = JSON.parse(t);
		return typeof e == "object" && !!e && !Array.isArray(e) && "tag" in e && !("zh" in e) && !("post_count" in e) && !("name" in e);
	} catch {
		return !1;
	}
}
function q(e, t, n) {
	if (n.format_override === "csv") return "community_csv";
	if (n.format_override === "jsonl") return n.column_mapping === void 0 && K(t) ? "tavern_canvas_jsonl" : "community_jsonl";
	let r = e.toLowerCase();
	if (r.endsWith(".csv") || r.endsWith(".tsv")) return "community_csv";
	if (r.endsWith(".jsonl") || r.endsWith(".ndjson")) return n.column_mapping === void 0 && K(t) ? "tavern_canvas_jsonl" : "community_jsonl";
	if (r.endsWith(".json")) return "legacy_v2";
	if (r.length === 0) return He(t) ? "legacy_v2" : G(t) ? n.column_mapping === void 0 && K(t) ? "tavern_canvas_jsonl" : "community_jsonl" : "community_csv";
	throw new H("vocabulary_import_invalid_format", "Vocabulary import accepts .csv, .jsonl, .ndjson, and legacy .json files");
}
function J(e) {
	return e instanceof H ? e : e instanceof Error ? e.name === "ImportCancelledError" || e.name === "AbortError" ? new H("vocabulary_import_cancelled", "Vocabulary import cancelled") : e.name === "ImportSizeLimitError" ? new H("vocabulary_import_size_limit", e.message) : e.name === "ImportSourceFormatError" ? new H("vocabulary_import_invalid_format", e.message) : new H("vocabulary_import_failed", e.message) : new H("vocabulary_import_failed", String(e));
}
function Ue(e) {
	let t = (e ?? U).toLowerCase().replace(/[^a-z0-9_-]+/gu, "-").replace(/^[^a-z]+/gu, "").slice(0, 128);
	return t.length > 0 ? t : U;
}
var Y = 262144;
function X(e, t, n) {
	return new Fe({
		store: new te(e, Le),
		package_id: Ue(t.package_id),
		data_version: Re,
		minimum_extension_version: ze,
		changelog: t.changelog ?? Be,
		max_total_records: 2e6,
		...n ? { on_progress: n } : {}
	});
}
async function Z(e, t, n, r, i, a, o, s = 0, c = Infinity) {
	let l = t.getReader(), u = new TextDecoder("utf-8", { fatal: !0 }), d = 0, f = 0, p, m, h = r.column_mapping, g = !0, _ = "", v = 0, y = 0, b = !1, x = !0, S = r.format_override === "csv" || r.format_override !== "jsonl" && !/\.(?:jsonl|ndjson)$/iu.test(n);
	function C(t) {
		let i = _.slice(0, t);
		if (_ = _.slice(t), v -= t, y = 0, !i.trim()) return;
		if (p ??= q(n, i, r), g && p === "community_csv") {
			let e = ae(i.trimStart(), r.column_mapping);
			if (m = e.header_columns, i = e.body, !m) {
				let e = re(i, { column_mapping: { has_header: !1 } }).resolved_mapping;
				h = {
					tag_col: e.tag_col ?? 0,
					zh_col: e.zh_col ?? -1,
					aliases_col: e.aliases_col ?? -1,
					count_col: e.count_col ?? -1,
					category_col: e.category_col ?? -1,
					notes_col: e.notes_col ?? -1,
					...h,
					has_header: !1
				};
			}
		}
		if (g = !1, !i.trim()) return;
		let a = e.append({
			format: p,
			payload: i,
			...h ? { column_mapping: h } : {},
			...m ? { header_columns: m } : {}
		}, s);
		f += a.records.length;
	}
	let w = () => {
		l.cancel().catch(() => void 0);
	};
	a.addEventListener("abort", w, { once: !0 });
	try {
		for (;;) {
			a.throwIfAborted();
			let { value: e, done: t } = await l.read();
			if (a.throwIfAborted(), d += e?.byteLength ?? 0, d > c) throw new H("vocabulary_import_size_limit", "Download: " + String(d) + " / " + String(c) + " bytes");
			for (_ += u.decode(e, { stream: !t }); v < _.length;) {
				let e = _[v];
				if (S && e === "\"" && (b || x)) {
					if (b && v + 1 === _.length && !t) break;
					b && _[v + 1] === "\"" ? v++ : b = !b, x = !1;
				} else b || (x = e === "," || e === "\r" || e === "\n", (e === "\n" || e === "\r") && (y = v + 1));
				if (v++, v > 33554432) throw new H("vocabulary_import_size_limit", "Record length: " + String(v) + " / " + String(Ae) + " characters");
				(y >= Y || v >= Y && y > 0) && C(y);
			}
			if (o?.({
				phase: "reading",
				received_bytes: d,
				total_bytes: i
			}), t) break;
		}
		if (b) throw new H("vocabulary_import_invalid_format", "Unclosed quoted CSV field");
		if (C(_.length), !f) throw new H("vocabulary_import_invalid_file", "No valid tags to import");
	} catch (e) {
		throw w(), e;
	} finally {
		a.removeEventListener("abort", w), l.releaseLock();
	}
}
function Q(e, t, n, r = {}) {
	let i = new AbortController(), a = null;
	function o() {
		i.abort(), a?.cancel();
	}
	function s() {
		if (i.signal.aborted) throw new H("vocabulary_import_cancelled", "Vocabulary import cancelled");
	}
	async function c() {
		if (t.size === 0) throw new H("vocabulary_import_invalid_file", "The vocabulary file is empty");
		if (e === null) throw new H("vocabulary_import_unavailable", "Vocabulary import needs IndexedDB, which is unavailable on this host");
		n?.({
			phase: "reading",
			received_bytes: 0,
			total_bytes: t.size
		}), s();
		try {
			let o = Ve(t);
			if (/\.(csv|tsv)$/iu.test(o) || t.size > Y && /\.(jsonl|ndjson)$/iu.test(o)) {
				a = X(e, r, n), await Z(a, t.stream(), o, r, t.size, i.signal, n), s(), await a.finish();
				return;
			}
			let c = await t.text();
			s(), n?.({
				phase: "reading",
				received_bytes: t.size,
				total_bytes: t.size
			});
			let l = q(o, c, r);
			a = X(e, r, n), await a.import_batch({
				format: l,
				batch_index: 0,
				batch_count: 1,
				payload: c,
				...r.column_mapping ? { column_mapping: r.column_mapping } : {}
			}), s();
		} catch (e) {
			throw J(e);
		}
	}
	return {
		cancel: o,
		completed: c()
	};
}
function $(e, t, n) {
	let r = Array.isArray(t) ? t : [t], i = new AbortController(), { signal: a } = i, o = null;
	async function s() {
		if (!e.database) throw new H("vocabulary_import_unavailable", "Vocabulary import requires IndexedDB");
		let t = r[0];
		if (!t) throw new H("vocabulary_import_invalid_file", "Select a source");
		let i = e.fetch_impl ?? ((e, t) => fetch(e, t));
		if (e.remote?.token_saved && e.secrets) {
			let t = await e.secrets.resolve_secret(f);
			t.trim() && (i = S(i, t));
		}
		o = X(e.database, {
			package_id: r.every((e) => e.id === t.id) ? t.id : "community-merged",
			changelog: "Community vocabulary: " + [...new Set(r.map((e) => e.id))].join(", ").slice(0, 4e3)
		}, n);
		for (let e of r) {
			if (a.throwIfAborted(), !URL.canParse(e.url) || new URL(e.url).protocol !== "https:") throw new H("vocabulary_import_invalid_format", "Community vocabulary sources require HTTPS");
			let t = new URL(e.url);
			try {
				n?.({
					phase: "reading",
					received_bytes: 0,
					total_bytes: 0
				});
				let r = await i(t.href, { signal: a });
				if (!r.ok || !r.body) throw await r.body?.cancel(), new H("vocabulary_import_failed", "HTTP " + String(r.status));
				let s = Number(r.headers.get("content-length")) || 0;
				if (s > W) throw await r.body.cancel(), new H("vocabulary_import_size_limit", "Download: " + String(s) + " / " + String(W) + " bytes");
				await Z(o, r.body, t.pathname, {
					format_override: e.format,
					...e.mapping ? { column_mapping: e.mapping } : {}
				}, s, a, n, e.minimum_posts, W);
			} catch (t) {
				let n = J(t);
				throw new H(n.code, e.id + ": " + n.message);
			}
		}
		a.throwIfAborted(), await o.finish();
	}
	return {
		cancel() {
			i.abort(), o?.cancel();
		},
		completed: s().catch((e) => {
			throw J(e);
		})
	};
}
//#endregion
export { H as i, Q as n, Ie as r, $ as t };
