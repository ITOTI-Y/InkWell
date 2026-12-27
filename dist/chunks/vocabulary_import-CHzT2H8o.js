import { n as e, r as t } from "./rolldown-runtime-B0aSnxlc.js";
import { n, t as r } from "./sha2-BGNex9vj.js";
import { g as i, h as a, l as o, m as s, o as c, p as l, r as u, s as d } from "./schemas-CTGEefgG.js";
import { o as f } from "./business_repositories-B-9WYNEv.js";
import { l as p } from "./settings-CIR2i8D0.js";
import { a as m, d as h, o as g, r as _, s as v, t as y } from "./vocabulary-XNuaU8OP.js";
import { a as b, c as x, i as S, n as C, o as w, r as T, s as ee } from "./vocabulary_catalog_client-B02k7xls.js";
import { n as E } from "./src-CWx-aoJ7.js";
import { a as te, c as ne, i as re, o as ie, r as ae, s as oe, t as se } from "./community_sources-C4za0BZn.js";
//#region ../../packages/contracts/src/vocabulary_shards.ts
var D = 4096, O = 1e3, ce = 2166136261, le = 16777619;
function ue(e) {
	let t = ce;
	for (let n of new TextEncoder().encode(e)) t = Math.imul(t ^ n, le);
	return t >>> 0;
}
function de(e) {
	let t = ue(e) % 512;
	return `h${String(t).padStart(3, "0")}`;
}
var k = i([
	a().trim().min(1).max(512),
	g,
	m
]), fe = s({
	kind: d("prefix"),
	entries: u(k)
}), pe = s({
	kind: d("alias"),
	entries: u(k)
}), me = u(o().int()).min(1).check((e) => {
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
}), he = i([a().trim().min(1).max(24), me]), ge = s({
	kind: d("trigram"),
	entries: u(he)
}), _e = s({
	kind: d("detail"),
	start_id: g,
	records: u(v).min(1).max(D)
}), ve = s({
	kind: d("hot"),
	global: u(g).max(O),
	by_category: l(y, u(g).max(500))
});
c("kind", [
	fe,
	pe,
	ge,
	_e,
	ve
]);
var ye = class e {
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
		this.extensionCodec = e?.extensionCodec ?? S.defaultCodec, this.context = e?.context, this.useBigInt64 = e?.useBigInt64 ?? !1, this.maxDepth = e?.maxDepth ?? 100, this.initialBufferSize = e?.initialBufferSize ?? 2048, this.sortKeys = e?.sortKeys ?? !1, this.forceFloat32 = e?.forceFloat32 ?? !1, this.ignoreUndefined = e?.ignoreUndefined ?? !1, this.forceIntegerToFloat = e?.forceIntegerToFloat ?? !1, this.pos = 0, this.view = new DataView(new ArrayBuffer(this.initialBufferSize)), this.bytes = new Uint8Array(this.view.buffer);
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
		this.ensureBufferSizeToWrite(5 + t), this.writeStringHeader(t), x(e, this.bytes, this.pos), this.pos += t;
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
		let n = T(e);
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
		this.ensureBufferSizeToWrite(8), w(this.view, this.pos, e), this.pos += 8;
	}
	writeI64(e) {
		this.ensureBufferSizeToWrite(8), b(this.view, this.pos, e), this.pos += 8;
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
function be(e, t) {
	return new ye(t).encodeSharedRef(e);
}
//#endregion
//#region ../../packages/vocabulary/src/search/query_normalizer.ts
function A(e, t) {
	return Array.from(e).slice(0, t).join("");
}
//#endregion
//#region ../../packages/vocabulary/src/search/shard_codec.ts
function xe(e) {
	return new Uint8Array(e);
}
async function Se(e) {
	if (typeof CompressionStream < "u") {
		let t = new Blob([xe(e)]).stream().pipeThrough(new CompressionStream("gzip"));
		return new Uint8Array(await new Response(t).arrayBuffer());
	}
	let n = await import("./__vite-browser-external-BApYF4Nn.js").then((e) => /* @__PURE__ */ t(e.default, 1));
	return new Uint8Array(n.gzipSync(e, { level: 9 }));
}
async function Ce(e) {
	return Se(be(e));
}
//#endregion
//#region ../../packages/vocabulary/src/import/shard_builder.ts
var j = 2, M = 3;
function N(e, t) {
	let n = e.codePointAt(t);
	if (n === void 0) throw RangeError(`no code point at index ${String(t)} of "${e}"`);
	return n;
}
function P(e, t) {
	let n = 0, r = 0;
	for (; n < e.length && r < t.length;) {
		let i = N(e, n), a = N(t, r);
		if (i !== a) return i - a;
		n += i > 65535 ? 2 : 1, r += a > 65535 ? 2 : 1;
	}
	return e.length - n - (t.length - r);
}
function F(e) {
	let t = new TextEncoder().encode(e);
	return Array.from(t, (e) => e.toString(16).padStart(2, "0")).join("");
}
function we(e) {
	e.sort(([e, t, n], [r, i, a]) => {
		let o = P(e, r);
		return o === 0 ? n === a ? t - i : a - n : o;
	});
}
function I(e, t, n) {
	return [...e.entries()].sort(([e], [t]) => P(e, t)).map(([e, r]) => (we(r), {
		shard_id: `${t}:${e}`,
		kind: t,
		path: `${t}/${n(e)}.msgpack.gz`,
		payload: {
			kind: t,
			entries: r
		}
	}));
}
function Te(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = h(n.tag);
		if (e.length === 0) continue;
		let r = A(e, j), i = t.get(r) ?? [];
		i.push([
			e,
			n.record_id,
			n.popularity
		]), t.set(r, i);
	}
	return I(t, "prefix", F);
}
function Ee(e) {
	return e.translation === void 0 ? e.aliases : [...e.aliases, e.translation];
}
function De(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = /* @__PURE__ */ new Set();
		for (let r of Ee(n)) {
			let i = h(r);
			if (i.length === 0 || e.has(i)) continue;
			e.add(i);
			let a = de(A(i, 2)), o = t.get(a) ?? [];
			o.push([
				i,
				n.record_id,
				n.popularity
			]), t.set(a, o);
		}
	}
	return I(t, "alias", (e) => e);
}
function Oe(e) {
	let t = Array.from(e), n = [];
	for (let e = 0; e + M <= t.length; e += 1) n.push(t.slice(e, e + M).join(""));
	return n;
}
function ke(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = h(n.tag);
		for (let r of Oe(e)) {
			let e = t.get(r);
			e ? e.last !== n.record_id && (e.deltas.push(n.record_id - e.last), e.last = n.record_id) : t.set(r, {
				last: n.record_id,
				deltas: [n.record_id]
			});
		}
	}
	let n = /* @__PURE__ */ new Map();
	for (let [e, { deltas: r }] of t) {
		let t = A(e, j), i = n.get(t) ?? [];
		i.push([e, r]), n.set(t, i);
	}
	return [...n.entries()].sort(([e], [t]) => P(e, t)).map(([e, t]) => (t.sort(([e], [t]) => P(e, t)), {
		shard_id: `trigram:${e}`,
		kind: "trigram",
		path: `trigram/${F(e)}.msgpack.gz`,
		payload: {
			kind: "trigram",
			entries: t
		}
	}));
}
function Ae(e) {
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
function je(e) {
	let t = [...e].sort((e, t) => e.popularity === t.popularity ? e.record_id - t.record_id : t.popularity - e.popularity), n = t.slice(0, O).map((e) => e.record_id), r = /* @__PURE__ */ new Map();
	for (let e of t) {
		if (e.category === void 0) continue;
		let t = r.get(e.category) ?? [];
		t.length < 500 && t.push(e.record_id), r.set(e.category, t);
	}
	let i = {};
	for (let [e, t] of [...r.entries()].sort(([e], [t]) => P(e, t))) i[e] = t;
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
async function Me(e, t) {
	let i = await Ce(t.payload);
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
var Ne = 33554432, Pe = 32, L = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportSizeLimitError";
	}
}, R = class extends Error {
	constructor() {
		super("vocabulary import was cancelled"), this.name = "ImportCancelledError";
	}
}, z = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportBuilderError";
	}
};
function B(e, t, n) {
	return e === void 0 ? t : (t === void 0 || t === e || n(), e);
}
function Fe(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = h(n), r = t.get(e);
		(r === void 0 || P(n, r) < 0) && t.set(e, n);
	}
	return [...t.entries()].sort(([e], [t]) => P(e, t)).map(([, e]) => e);
}
var Ie = class {
	#e = /* @__PURE__ */ new Map();
	#t = 0;
	add(e) {
		let t = h(e.tag), n = this.#e.get(t);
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
		n.tag = B(n.tag, e.tag, r) ?? n.tag, n.translation = B(n.translation, e.translation, r), n.category = B(n.category, e.category, r), n.description = B(n.description, e.description, r), n.aliases.push(...e.aliases), n.popularity = Math.max(n.popularity, e.popularity);
	}
	get record_count() {
		return this.#e.size;
	}
	get conflict_count() {
		return this.#t;
	}
	finalize() {
		let e = [...this.#e.entries()];
		return this.#e.clear(), e.sort(([e], [t]) => P(e, t)).map(([, e], t) => ({
			record_id: t,
			tag: e.tag,
			...e.translation === void 0 ? {} : { translation: e.translation },
			aliases: e.aliases.length === 0 ? e.aliases : Fe(e.aliases).slice(0, Pe),
			...e.category === void 0 ? {} : { category: e.category },
			popularity: e.popularity,
			...e.description === void 0 ? {} : { description: e.description }
		}));
	}
};
function Le(e) {
	switch (e.format) {
		case "tavern_canvas_jsonl":
		case "legacy_v2": return oe[e.format].parse_batch(e.payload);
		case "community_jsonl": return te(e.payload, e.column_mapping);
		case "community_csv":
		case "deepghs_site_tags_csv":
		case "amenorira_zh_csv":
		case "tagcomplete_csv": return re(e.payload, {
			preset_hint: e.format,
			...e.column_mapping === void 0 ? {} : { column_mapping: e.column_mapping },
			...e.header_columns === void 0 ? {} : { header_columns: e.header_columns }
		});
	}
}
var Re = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s;
	#c = new Ie();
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
		if (this.#h(), this.#p) throw new z("this import already completed");
		if (e.batch_count <= 0 || e.batch_index < 0 || e.batch_index >= e.batch_count) throw new z(`invalid batch_index ${String(e.batch_index)} for batch_count ${String(e.batch_count)}`);
		if (this.#u === null) this.#u = e.batch_count;
		else if (this.#u !== e.batch_count) throw new z("batch_count changed mid-import");
		if (this.#l.has(e.batch_index)) throw new z(`batch_index ${String(e.batch_index)} was already processed`);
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
		if (this.#h(), this.#p) throw new z("this import already completed");
		if (e.payload.length > this.#o) throw new L(`Batch length: ${String(e.payload.length)} / ${String(this.#o)} characters`);
		let n = Le(e), r = t === 0 ? n.records : n.records.filter((e) => e.popularity >= t);
		for (let e of r) if (this.#c.add(e), this.#c.record_count > this.#s) throw new L(`Unique tags: ${String(this.#c.record_count)} / ${String(this.#s)}`);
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
		if (this.#f) throw new R();
	}
	#g(e) {
		this.#a?.(e);
	}
	async finish(e) {
		if (this.#h(), this.#p || this.#u !== null && this.#l.size !== this.#u) throw new z("Import is incomplete or already finalized");
		if (this.#p = !0, this.#c.record_count === 0) throw new ne("No valid tags to import");
		this.#g({ phase: "indexing" });
		let t = this.#c.finalize(), n = t.length;
		try {
			let r = [];
			for (let e of [
				Te,
				De,
				ke,
				Ae,
				() => [je(t)]
			]) {
				this.#h();
				for (let n of e(t)) this.#h(), r.push(await Me(this.#t, n));
			}
			t.length = 0;
			let i = {
				package_id: this.#t,
				schema_version: 1,
				data_version: this.#n,
				changelog: this.#i,
				record_count: n,
				compressed_size: r.reduce((e, t) => e + t.entry.byte_length, 0),
				minimum_extension_version: this.#r,
				shards: r.map((e) => e.entry)
			}, a = _.safeParse(i);
			if (!a.success) throw new z(`assembled manifest failed validation: ${a.error.message}`);
			this.#m = await this.#e.create_staging_package(a.data, e);
			for (let [e, t] of r.entries()) this.#h(), await this.#e.put_shard_content(this.#m, t.entry, t.bytes), this.#g({
				phase: "staging_shard",
				shard_index: e,
				shard_count: r.length
			});
			this.#h(), await this.#e.mark_ready(this.#m.record_id), this.#g({ phase: "activating" }), this.#h(), await this.#e.activate(this.#m.record_id), await this.#e.cleanup_stale().catch(() => void 0), this.#g({
				phase: "complete",
				data_version: this.#n,
				record_count: n,
				package_record_id: this.#m.record_id,
				malformed_records: this.#d,
				merge_conflicts: this.#c.conflict_count
			});
		} catch (e) {
			throw this.#m !== null && await this.#e.rollback_staging(this.#m.record_id), e instanceof R && this.#g({ phase: "cancelled" }), e;
		}
	}
}, V = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "VocabularyImportError", this.code = e;
	}
}, ze = /* @__PURE__ */ e({
	start_community_source_sync: () => $,
	start_vocabulary_import: () => Z
}), H = "vocabulary", U = "local-import", Be = "1.0.0", Ve = "3.0.0", He = "Imported from a local file", W = 268435456;
function Ue(e) {
	return "name" in e && typeof e.name == "string" ? e.name : "";
}
function We(e) {
	try {
		let t = JSON.parse(e);
		return typeof t == "object" && !!t && !Array.isArray(t) && "tag_groups" in t && "tag_tags" in t && Array.isArray(t.tag_groups) && Array.isArray(t.tag_tags);
	} catch {
		return !1;
	}
}
function Ge(e) {
	let t = e.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
	return t.startsWith("{") && t.endsWith("}");
}
function G(e) {
	let t = e.trimStart().split(/\r?\n/u, 1)[0]?.trim() ?? "";
	if (!t.startsWith("{")) return !1;
	try {
		let e = JSON.parse(t);
		return typeof e == "object" && !!e && !Array.isArray(e) && "tag" in e && !("zh" in e) && !("post_count" in e) && !("name" in e);
	} catch {
		return !1;
	}
}
function K(e, t, n) {
	if (n.format_override === "csv") return "community_csv";
	if (n.format_override === "jsonl") return n.column_mapping === void 0 && G(t) ? "tavern_canvas_jsonl" : "community_jsonl";
	let r = e.toLowerCase();
	if (r.endsWith(".csv") || r.endsWith(".tsv")) return "community_csv";
	if (r.endsWith(".jsonl") || r.endsWith(".ndjson")) return n.column_mapping === void 0 && G(t) ? "tavern_canvas_jsonl" : "community_jsonl";
	if (r.endsWith(".json")) return "legacy_v2";
	if (r.length === 0) return We(t) ? "legacy_v2" : Ge(t) ? n.column_mapping === void 0 && G(t) ? "tavern_canvas_jsonl" : "community_jsonl" : "community_csv";
	throw new V("vocabulary_import_invalid_format", "Vocabulary import accepts .csv, .jsonl, .ndjson, and legacy .json files");
}
function q(e) {
	return e instanceof V ? e : e instanceof Error ? e.name === "ImportCancelledError" || e.name === "AbortError" ? new V("vocabulary_import_cancelled", "Vocabulary import cancelled") : e.name === "ImportSizeLimitError" ? new V("vocabulary_import_size_limit", e.message) : e.name === "ImportSourceFormatError" ? new V("vocabulary_import_invalid_format", e.message) : new V("vocabulary_import_failed", e.message) : new V("vocabulary_import_failed", String(e));
}
function Ke(e) {
	let t = (e ?? U).toLowerCase().replace(/[^a-z0-9_-]+/gu, "-").replace(/^[^a-z]+/gu, "").slice(0, 128);
	return t.length > 0 ? t : U;
}
var J = 262144;
function Y(e, t, n) {
	return new Re({
		store: new E(e, H),
		package_id: Ke(t.package_id),
		data_version: Be,
		minimum_extension_version: Ve,
		changelog: t.changelog ?? He,
		max_total_records: 2e6,
		...n ? { on_progress: n } : {}
	});
}
async function X(e, t, n, r, i, a, o, s = 0, c = Infinity, l) {
	let u = t.getReader(), d = new TextDecoder("utf-8", { fatal: !0 }), f = 0, p = 0, m, h, g = r.column_mapping, _ = !0, v = "", y = 0, b = 0, x = !1, S = !0, C = r.format_override === "csv" || r.format_override !== "jsonl" && !/\.(?:jsonl|ndjson)$/iu.test(n);
	function w(t) {
		let i = v.slice(0, t);
		if (v = v.slice(t), y -= t, b = 0, !i.trim()) return;
		if (m ??= K(n, i, r), _ && m === "community_csv") {
			let e = ae(i.trimStart(), r.column_mapping);
			if (h = e.header_columns, i = e.body, !h) {
				let e = ie(i, { column_mapping: { has_header: !1 } }).resolved_mapping;
				g = {
					tag_col: e.tag_col ?? 0,
					zh_col: e.zh_col ?? -1,
					aliases_col: e.aliases_col ?? -1,
					count_col: e.count_col ?? -1,
					category_col: e.category_col ?? -1,
					notes_col: e.notes_col ?? -1,
					...g,
					has_header: !1
				};
			}
		}
		if (_ = !1, !i.trim()) return;
		let a = e.append({
			format: m,
			payload: i,
			...g ? { column_mapping: g } : {},
			...h ? { header_columns: h } : {}
		}, s);
		p += a.records.length, l?.(a.records);
	}
	let T = () => {
		u.cancel().catch(() => void 0);
	};
	a.addEventListener("abort", T, { once: !0 });
	try {
		for (;;) {
			a.throwIfAborted();
			let { value: e, done: t } = await u.read();
			if (a.throwIfAborted(), f += e?.byteLength ?? 0, f > c) throw new V("vocabulary_import_size_limit", "Download: " + String(f) + " / " + String(c) + " bytes");
			for (v += d.decode(e, { stream: !t }); y < v.length;) {
				let e = v[y];
				if (C && e === "\"" && (x || S)) {
					if (x && y + 1 === v.length && !t) break;
					x && v[y + 1] === "\"" ? y++ : x = !x, S = !1;
				} else x || (S = e === "," || e === "\r" || e === "\n", (e === "\n" || e === "\r") && (b = y + 1));
				if (y++, y > 33554432) throw new V("vocabulary_import_size_limit", "Record length: " + String(y) + " / " + String(Ne) + " characters");
				(b >= J || y >= J && b > 0) && w(b);
			}
			if (o?.({
				phase: "reading",
				received_bytes: f,
				total_bytes: i
			}), t) break;
		}
		if (x) throw new V("vocabulary_import_invalid_format", "Unclosed quoted CSV field");
		if (w(v.length), !p) throw new V("vocabulary_import_invalid_file", "No valid tags to import");
	} catch (e) {
		throw T(), e;
	} finally {
		a.removeEventListener("abort", T), u.releaseLock();
	}
}
function Z(e, t, n, r = {}) {
	let i = new AbortController(), a = null;
	function o() {
		i.abort(), a?.cancel();
	}
	function s() {
		if (i.signal.aborted) throw new V("vocabulary_import_cancelled", "Vocabulary import cancelled");
	}
	async function c() {
		if (t.size === 0) throw new V("vocabulary_import_invalid_file", "The vocabulary file is empty");
		if (e === null) throw new V("vocabulary_import_unavailable", "Vocabulary import needs IndexedDB, which is unavailable on this host");
		n?.({
			phase: "reading",
			received_bytes: 0,
			total_bytes: t.size
		}), s();
		try {
			let o = Ue(t);
			if (/\.(csv|tsv)$/iu.test(o) || t.size > J && /\.(jsonl|ndjson)$/iu.test(o)) {
				a = Y(e, r, n), await X(a, t.stream(), o, r, t.size, i.signal, n), s(), await a.finish();
				return;
			}
			let c = await t.text();
			s(), n?.({
				phase: "reading",
				received_bytes: t.size,
				total_bytes: t.size
			});
			let l = K(o, c, r);
			a = Y(e, r, n), await a.import_batch({
				format: l,
				batch_index: 0,
				batch_count: 1,
				payload: c,
				...r.column_mapping ? { column_mapping: r.column_mapping } : {}
			}), s();
		} catch (e) {
			throw q(e);
		}
	}
	return {
		cancel: o,
		completed: c()
	};
}
var qe = 1;
function Je(e) {
	return JSON.stringify([
		qe,
		e.format,
		e.minimum_posts ?? 0,
		e.mapping ?? null
	]);
}
function Ye(e) {
	if (!URL.canParse(e.url) || new URL(e.url).protocol !== "https:") throw new V("vocabulary_import_invalid_format", e.id + ": Community vocabulary sources require HTTPS");
	return new URL(e.url);
}
function Q(e) {
	return e.headers.get("etag")?.replace(/^W\//u, "") ?? e.headers.get("last-modified");
}
async function Xe(e, t, n) {
	try {
		let r = await e(t.href, {
			method: "HEAD",
			cache: "no-cache",
			signal: n
		});
		return r.ok ? Q(r) : null;
	} catch {
		return n.throwIfAborted(), null;
	}
}
async function Ze(e, t, n) {
	let r = new Blob([...n]), i = await new Response(r.stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
	await e.put({
		...t,
		byte_length: r.size,
		gzip: i
	});
}
function $(e, t, n) {
	let r = Array.isArray(t) ? t : [t], i = new AbortController(), { signal: a } = i, o = null;
	async function s() {
		if (!e.database) throw new V("vocabulary_import_unavailable", "Vocabulary import requires IndexedDB");
		let t = r[0];
		if (!t) throw new V("vocabulary_import_invalid_file", "Select a source");
		let i = e.fetch_impl ?? ((e, t) => fetch(e, t));
		if (e.remote?.token_saved && e.secrets) {
			let t = await e.secrets.resolve_secret(p);
			t.trim() && (i = C(i, t));
		}
		n?.({ phase: "checking" });
		let s = new f(e.database), c = (await new E(e.database, H).find_active_or_confirmed())?.sources ?? [], l = await Promise.all(r.map(async (e) => {
			let t = Ye(e), n = Je(e), r = (e) => e.url === t.href && e.options === n, o = await s.get(t.href);
			return {
				entry: e,
				url: t,
				options: n,
				latest: [...c, ...o === null ? [] : [o]].filter(r).length > 0 ? await Xe(i, t, a) : null
			};
		}));
		if (a.throwIfAborted(), c.length === l.length && l.every(({ url: e, options: t, latest: n }, r) => {
			let i = c[r];
			return i?.url === e.href && i.options === t && i.version === n;
		})) return { status: "up_to_date" };
		o = Y(e.database, {
			package_id: r.every((e) => e.id === t.id) ? t.id : "community-merged",
			changelog: "Community vocabulary: " + [...new Set(r.map((e) => e.id))].join(", ").slice(0, 4e3)
		}, n);
		let u = [], d = 0;
		for (let { entry: e, url: t, options: r, latest: c } of l) {
			a.throwIfAborted();
			try {
				let l = c === null ? null : await s.get(t.href);
				if (l?.options === r && l.version === c) {
					await X(o, new Blob([l.gzip]).stream().pipeThrough(new DecompressionStream("gzip")), "copy.jsonl", { format_override: "jsonl" }, l.byte_length, a, n), u.push({
						url: t.href,
						options: r,
						version: l.version
					}), d += 1;
					continue;
				}
				n?.({
					phase: "reading",
					received_bytes: 0,
					total_bytes: 0
				});
				let f = await i(t.href, {
					cache: "no-cache",
					signal: a
				});
				if (!f.ok || !f.body) throw await f.body?.cancel(), new V("vocabulary_import_failed", "HTTP " + String(f.status));
				let p = Number(f.headers.get("content-length")) || 0;
				if (p > W) throw await f.body.cancel(), new V("vocabulary_import_size_limit", "Download: " + String(p) + " / " + String(W) + " bytes");
				let m = Q(f), h = [];
				if (await X(o, f.body, t.pathname, {
					format_override: e.format,
					...e.mapping ? { column_mapping: e.mapping } : {}
				}, p, a, n, e.minimum_posts, W, m === null ? void 0 : (e) => {
					h.push(new Blob(e.map((e) => JSON.stringify(e) + "\n")));
				}), m !== null) {
					let e = {
						url: t.href,
						options: r,
						version: m
					};
					u.push(e), await Ze(s, e, h).catch(() => void 0);
				}
			} catch (t) {
				let n = q(t);
				throw new V(n.code, e.id + ": " + n.message);
			}
		}
		return a.throwIfAborted(), await s.keep_only(/* @__PURE__ */ new Set([
			...l.map(({ url: e }) => e.href),
			...se.flatMap((e) => [e.url, ...e.additional_urls ?? []]),
			...(e.remote?.sources ?? []).map((e) => new URL(e.url).href)
		])), await o.finish(u.length === l.length ? u : void 0), {
			status: "updated",
			downloaded: l.length - d,
			unchanged: d
		};
	}
	return {
		cancel() {
			i.abort(), o?.cancel();
		},
		completed: s().catch((e) => {
			throw q(e);
		})
	};
}
//#endregion
export { V as i, Z as n, ze as r, $ as t };
