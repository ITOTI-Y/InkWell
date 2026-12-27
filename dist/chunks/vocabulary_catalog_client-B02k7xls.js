import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { n as t, t as n } from "./sha2-BGNex9vj.js";
import { c as r, h as i, i as a, l as o, m as s, r as c, x as l, y as u } from "./schemas-CTGEefgG.js";
import { n as ee } from "./generation-BSs6Zsa6.js";
import { l as te } from "./settings-CIR2i8D0.js";
import { c as d, i as ne, n as re, r as f } from "./vocabulary-XNuaU8OP.js";
import { n as ie } from "./transaction-4zJ_8Os_.js";
import { n as ae } from "./failure-S2VrEOWI.js";
import { n as oe } from "./src-CWx-aoJ7.js";
import { n as se } from "./catalog_url-B1GMOf5E.js";
//#region ../../packages/contracts/src/vocabulary_catalog.ts
var p = i().trim().min(2).max(16).regex(/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/u), m = s({
	en: i().trim().min(1).max(128),
	"zh-CN": i().trim().min(1).max(128)
}), ce = s({
	en: i().trim().min(1).max(1024),
	"zh-CN": i().trim().min(1).max(1024)
}), le = u().check((e) => {
	URL.canParse(e.value) && new URL(e.value).protocol !== "https:" && e.issues.push({
		code: "custom",
		input: e.value,
		message: "Catalog entry base_url must use the https: scheme"
	});
}), ue = s({
	package_id: ne,
	display_name: m,
	description: ce,
	data_version: d,
	record_count: o().int().nonnegative(),
	compressed_bytes: o().int().nonnegative(),
	manifest_sha256: ee,
	languages: c(p).min(1).max(16),
	min_extension_version: d,
	base_url: le.nullable(),
	bundled: a().optional(),
	updated_at: l({ offset: !1 })
}).check((e) => {
	e.value.bundled !== !0 && e.value.base_url === null && e.issues.push({
		code: "custom",
		input: e.value.base_url,
		message: "base_url must be a non-null https URL unless the entry is bundled",
		path: ["base_url"]
	});
}), de = c(ue).min(1).max(500).check((e) => {
	let t = /* @__PURE__ */ new Set();
	e.value.forEach((n, r) => {
		t.has(n.package_id) && e.issues.push({
			code: "custom",
			input: n.package_id,
			message: `duplicate package_id: ${n.package_id}`,
			path: [r, "package_id"]
		}), t.add(n.package_id);
	});
}), h = class extends TypeError {}, g = class extends Error {
	path;
	constructor(e, t) {
		super(t), this.name = "PackageFetchError", this.path = e;
	}
}, _ = "manifest.json", fe = 8388608;
function pe(e) {
	let t;
	try {
		t = new URL(e.base_url);
	} catch {
		throw new h(`Package source base_url is not a valid absolute URL: ${e.base_url}`);
	}
	if (e.kind === "https" && t.protocol !== "https:") throw new h(`An HTTPS package source must use the https: scheme, got: ${t.protocol}`);
	return t.pathname.endsWith("/") || (t.pathname = `${t.pathname}/`), t.search = "", t.hash = "", t;
}
function v(e, t) {
	return new URL(t, e);
}
async function y(e, t, n, r) {
	if (e === null) throw new g(t, `Response for ${t} has no readable body`);
	let i = e.getReader(), a = [], o = 0;
	for (;;) {
		let { done: e, value: s } = await i.read();
		if (e) break;
		if (o += s.byteLength, o > n) throw await i.cancel("bounded_stream_exceeded").catch(() => void 0), new g(t, `Response for ${t} exceeded the allowed ${String(n)}-byte bound`);
		a.push(s), r?.({
			downloaded_bytes: o,
			total_bytes: n
		});
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s;
}
function me(e, t = fetch) {
	let n = pe(e);
	return {
		async fetch_manifest(e) {
			let r = await t(v(n, _), e === void 0 ? {} : { signal: e });
			if (!r.ok) throw new g(_, `Manifest request failed with status ${String(r.status)}`);
			let i = await y(r.body, _, fe), a;
			try {
				a = JSON.parse(new TextDecoder().decode(i));
			} catch {
				throw new g(_, "Manifest response is not valid JSON");
			}
			let o = f.safeParse(a);
			if (!o.success) throw new g(_, "Manifest response failed schema validation");
			return o.data;
		},
		async fetch_shard_bytes(e, r) {
			let i = await t(v(n, e), r.signal === void 0 ? {} : { signal: r.signal });
			if (!i.ok) throw new g(e, `Shard request failed with status ${String(i.status)}: ${e}`);
			return y(i.body, e, r.max_bytes, r.on_progress);
		}
	};
}
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/utils/utf8.mjs
function he(e) {
	let t = e.length, n = 0, r = 0;
	for (; r < t;) {
		let i = e.charCodeAt(r++);
		if (!(i & 4294967168)) {
			n++;
			continue;
		}
		if (!(i & 4294965248)) n += 2;
		else {
			if (i >= 55296 && i <= 56319 && r < t) {
				let t = e.charCodeAt(r);
				(t & 64512) == 56320 && (++r, i = ((i & 1023) << 10) + (t & 1023) + 65536);
			}
			i & 4294901760 ? n += 4 : n += 3;
		}
	}
	return n;
}
function ge(e, t, n) {
	let r = e.length, i = n, a = 0;
	for (; a < r;) {
		let n = e.charCodeAt(a++);
		if (!(n & 4294967168)) {
			t[i++] = n;
			continue;
		}
		if (!(n & 4294965248)) t[i++] = n >> 6 & 31 | 192;
		else {
			if (n >= 55296 && n <= 56319 && a < r) {
				let t = e.charCodeAt(a);
				(t & 64512) == 56320 && (++a, n = ((n & 1023) << 10) + (t & 1023) + 65536);
			}
			n & 4294901760 ? (t[i++] = n >> 18 & 7 | 240, t[i++] = n >> 12 & 63 | 128, t[i++] = n >> 6 & 63 | 128) : (t[i++] = n >> 12 & 15 | 224, t[i++] = n >> 6 & 63 | 128);
		}
		t[i++] = n & 63 | 128;
	}
}
var _e = new TextEncoder(), ve = 50;
function ye(e, t, n) {
	_e.encodeInto(e, t.subarray(n));
}
function be(e, t, n) {
	e.length > ve ? ye(e, t, n) : ge(e, t, n);
}
var xe = 4096;
function b(e, t, n) {
	let r = t, i = r + n, a = [], o = "";
	for (; r < i;) {
		let t = e[r++];
		if (!(t & 128)) a.push(t);
		else if ((t & 224) == 192) {
			let n = e[r++] & 63;
			a.push((t & 31) << 6 | n);
		} else if ((t & 240) == 224) {
			let n = e[r++] & 63, i = e[r++] & 63;
			a.push((t & 31) << 12 | n << 6 | i);
		} else if ((t & 248) == 240) {
			let n = e[r++] & 63, i = e[r++] & 63, o = e[r++] & 63, s = (t & 7) << 18 | n << 12 | i << 6 | o;
			s > 65535 && (s -= 65536, a.push(s >>> 10 & 1023 | 55296), s = 56320 | s & 1023), a.push(s);
		} else a.push(t);
		a.length >= xe && (o += String.fromCharCode(...a), a.length = 0);
	}
	return a.length > 0 && (o += String.fromCharCode(...a)), o;
}
var Se = new TextDecoder(), Ce = 200;
function we(e, t, n) {
	let r = e.subarray(t, t + n);
	return Se.decode(r);
}
function Te(e, t, n) {
	return n > Ce ? we(e, t, n) : b(e, t, n);
}
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/ExtData.mjs
var x = class {
	type;
	data;
	constructor(e, t) {
		this.type = e, this.data = t;
	}
}, S = class e extends Error {
	constructor(t) {
		super(t);
		let n = Object.create(e.prototype);
		Object.setPrototypeOf(this, n), Object.defineProperty(this, "name", {
			configurable: !0,
			enumerable: !1,
			value: e.name
		});
	}
};
function Ee(e, t, n) {
	let r = n / 4294967296, i = n;
	e.setUint32(t, r), e.setUint32(t + 4, i);
}
function C(e, t, n) {
	let r = Math.floor(n / 4294967296), i = n;
	e.setUint32(t, r), e.setUint32(t + 4, i);
}
function w(e, t) {
	let n = e.getInt32(t), r = e.getUint32(t + 4);
	return n * 4294967296 + r;
}
function T(e, t) {
	let n = e.getUint32(t), r = e.getUint32(t + 4);
	return n * 4294967296 + r;
}
var E = 4294967295, D = 17179869183;
function De({ sec: e, nsec: t }) {
	if (e >= 0 && t >= 0 && e <= D) if (t === 0 && e <= E) {
		let t = /* @__PURE__ */ new Uint8Array(4);
		return new DataView(t.buffer).setUint32(0, e), t;
	} else {
		let n = e / 4294967296, r = e & 4294967295, i = /* @__PURE__ */ new Uint8Array(8), a = new DataView(i.buffer);
		return a.setUint32(0, t << 2 | n & 3), a.setUint32(4, r), i;
	}
	{
		let n = /* @__PURE__ */ new Uint8Array(12), r = new DataView(n.buffer);
		return r.setUint32(0, t), C(r, 4, e), n;
	}
}
function Oe(e) {
	let t = e.getTime(), n = Math.floor(t / 1e3), r = (t - n * 1e3) * 1e6, i = Math.floor(r / 1e9);
	return {
		sec: n + i,
		nsec: r - i * 1e9
	};
}
function ke(e) {
	return e instanceof Date ? De(Oe(e)) : null;
}
function Ae(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	switch (e.byteLength) {
		case 4: return {
			sec: t.getUint32(0),
			nsec: 0
		};
		case 8: {
			let e = t.getUint32(0), n = t.getUint32(4);
			return {
				sec: (e & 3) * 4294967296 + n,
				nsec: e >>> 2
			};
		}
		case 12: return {
			sec: w(t, 4),
			nsec: t.getUint32(0)
		};
		default: throw new S(`Unrecognized data size for timestamp (expected 4, 8, or 12): ${e.length}`);
	}
}
function je(e) {
	let t = Ae(e);
	return /* @__PURE__ */ new Date(t.sec * 1e3 + t.nsec / 1e6);
}
var Me = {
	type: -1,
	encode: ke,
	decode: je
}, O = class e {
	static defaultCodec = new e();
	__brand;
	builtInEncoders = [];
	builtInDecoders = [];
	encoders = [];
	decoders = [];
	constructor() {
		this.register(Me);
	}
	register({ type: e, encode: t, decode: n }) {
		if (e >= 0) this.encoders[e] = t, this.decoders[e] = n;
		else {
			let r = -1 - e;
			this.builtInEncoders[r] = t, this.builtInDecoders[r] = n;
		}
	}
	tryToEncode(e, t) {
		for (let n = 0; n < this.builtInEncoders.length; n++) {
			let r = this.builtInEncoders[n];
			if (r != null) {
				let i = r(e, t);
				if (i != null) return new x(-1 - n, i);
			}
		}
		for (let n = 0; n < this.encoders.length; n++) {
			let r = this.encoders[n];
			if (r != null) {
				let i = r(e, t);
				if (i != null) return new x(n, i);
			}
		}
		return e instanceof x ? e : null;
	}
	decode(e, t, n) {
		let r = t < 0 ? this.builtInDecoders[-1 - t] : this.decoders[t];
		return r ? r(e, t, n) : new x(t, e);
	}
};
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/utils/typedArrays.mjs
function Ne(e) {
	return e instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && e instanceof SharedArrayBuffer;
}
function k(e) {
	return e instanceof Uint8Array ? e : ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength) : Ne(e) ? new Uint8Array(e) : Uint8Array.from(e);
}
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/utils/prettyByte.mjs
function A(e) {
	return `${e < 0 ? "-" : ""}0x${Math.abs(e).toString(16).padStart(2, "0")}`;
}
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/CachedKeyDecoder.mjs
var Pe = 16, Fe = 16, Ie = class {
	hit = 0;
	miss = 0;
	caches;
	maxKeyLength;
	maxLengthPerKey;
	constructor(e = Pe, t = Fe) {
		this.maxKeyLength = e, this.maxLengthPerKey = t, this.caches = [];
		for (let e = 0; e < this.maxKeyLength; e++) this.caches.push([]);
	}
	canBeCached(e) {
		return e > 0 && e <= this.maxKeyLength;
	}
	find(e, t, n) {
		let r = this.caches[n - 1];
		FIND_CHUNK: for (let i of r) {
			let r = i.bytes;
			for (let i = 0; i < n; i++) if (r[i] !== e[t + i]) continue FIND_CHUNK;
			return i.str;
		}
		return null;
	}
	store(e, t) {
		let n = this.caches[e.length - 1], r = {
			bytes: e,
			str: t
		};
		n.length >= this.maxLengthPerKey ? n[Math.random() * n.length | 0] = r : n.push(r);
	}
	decode(e, t, n) {
		let r = this.find(e, t, n);
		if (r != null) return this.hit++, r;
		this.miss++;
		let i = b(e, t, n), a = Uint8Array.prototype.slice.call(e, t, t + n);
		return this.store(a, i), i;
	}
}, j = "array", M = "map_key", N = "map_value", Le = (e) => {
	if (typeof e == "string" || typeof e == "number") return e;
	throw new S("The type of key must be string or number but " + typeof e);
}, Re = class {
	stack = [];
	stackHeadPosition = -1;
	get length() {
		return this.stackHeadPosition + 1;
	}
	top() {
		return this.stack[this.stackHeadPosition];
	}
	pushArrayState(e) {
		let t = this.getUninitializedStateFromPool();
		t.type = j, t.position = 0, t.size = e, t.array = Array(e);
	}
	pushMapState(e) {
		let t = this.getUninitializedStateFromPool();
		t.type = M, t.readCount = 0, t.size = e, t.map = {};
	}
	getUninitializedStateFromPool() {
		return this.stackHeadPosition++, this.stackHeadPosition === this.stack.length && this.stack.push({
			type: void 0,
			size: 0,
			array: void 0,
			position: 0,
			readCount: 0,
			map: void 0,
			key: null
		}), this.stack[this.stackHeadPosition];
	}
	release(e) {
		if (this.stack[this.stackHeadPosition] !== e) throw Error("Invalid stack state. Released state is not on top of the stack.");
		if (e.type === j) {
			let t = e;
			t.size = 0, t.array = void 0, t.position = 0, t.type = void 0;
		}
		if (e.type === M || e.type === N) {
			let t = e;
			t.size = 0, t.map = void 0, t.readCount = 0, t.type = void 0;
		}
		this.stackHeadPosition--;
	}
	reset() {
		this.stack.length = 0, this.stackHeadPosition = -1;
	}
}, P = -1, F = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(0)), ze = new Uint8Array(F.buffer);
try {
	F.getInt8(0);
} catch (e) {
	if (!(e instanceof RangeError)) throw Error("This module is not supported in the current JavaScript engine because DataView does not throw RangeError on out-of-bounds access");
}
var I = /* @__PURE__ */ RangeError("Insufficient data"), Be = new Ie(), Ve = class e {
	extensionCodec;
	context;
	useBigInt64;
	rawStrings;
	maxStrLength;
	maxBinLength;
	maxArrayLength;
	maxMapLength;
	maxExtLength;
	keyDecoder;
	mapKeyConverter;
	totalPos = 0;
	pos = 0;
	view = F;
	bytes = ze;
	headByte = P;
	stack = new Re();
	entered = !1;
	constructor(e) {
		this.extensionCodec = e?.extensionCodec ?? O.defaultCodec, this.context = e?.context, this.useBigInt64 = e?.useBigInt64 ?? !1, this.rawStrings = e?.rawStrings ?? !1, this.maxStrLength = e?.maxStrLength ?? 4294967295, this.maxBinLength = e?.maxBinLength ?? 4294967295, this.maxArrayLength = e?.maxArrayLength ?? 4294967295, this.maxMapLength = e?.maxMapLength ?? 4294967295, this.maxExtLength = e?.maxExtLength ?? 4294967295, this.keyDecoder = e?.keyDecoder === void 0 ? Be : e.keyDecoder, this.mapKeyConverter = e?.mapKeyConverter ?? Le;
	}
	clone() {
		return new e({
			extensionCodec: this.extensionCodec,
			context: this.context,
			useBigInt64: this.useBigInt64,
			rawStrings: this.rawStrings,
			maxStrLength: this.maxStrLength,
			maxBinLength: this.maxBinLength,
			maxArrayLength: this.maxArrayLength,
			maxMapLength: this.maxMapLength,
			maxExtLength: this.maxExtLength,
			keyDecoder: this.keyDecoder
		});
	}
	reinitializeState() {
		this.totalPos = 0, this.headByte = P, this.stack.reset();
	}
	setBuffer(e) {
		let t = k(e);
		this.bytes = t, this.view = new DataView(t.buffer, t.byteOffset, t.byteLength), this.pos = 0;
	}
	appendBuffer(e) {
		if (this.headByte === P && !this.hasRemaining(1)) this.setBuffer(e);
		else {
			let t = this.bytes.subarray(this.pos), n = k(e), r = new Uint8Array(t.length + n.length);
			r.set(t), r.set(n, t.length), this.setBuffer(r);
		}
	}
	hasRemaining(e) {
		return this.view.byteLength - this.pos >= e;
	}
	createExtraByteError(e) {
		let { view: t, pos: n } = this;
		return /* @__PURE__ */ RangeError(`Extra ${t.byteLength - n} of ${t.byteLength} byte(s) found at buffer[${e}]`);
	}
	decode(e) {
		if (this.entered) return this.clone().decode(e);
		try {
			this.entered = !0, this.reinitializeState(), this.setBuffer(e);
			let t = this.doDecodeSync();
			if (this.hasRemaining(1)) throw this.createExtraByteError(this.pos);
			return t;
		} finally {
			this.entered = !1;
		}
	}
	*decodeMulti(e) {
		if (this.entered) {
			yield* this.clone().decodeMulti(e);
			return;
		}
		try {
			for (this.entered = !0, this.reinitializeState(), this.setBuffer(e); this.hasRemaining(1);) yield this.doDecodeSync();
		} finally {
			this.entered = !1;
		}
	}
	async decodeAsync(e) {
		if (this.entered) return this.clone().decodeAsync(e);
		try {
			this.entered = !0;
			let t = !1, n;
			for await (let r of e) {
				if (t) throw this.entered = !1, this.createExtraByteError(this.totalPos);
				this.appendBuffer(r);
				try {
					n = this.doDecodeSync(), t = !0;
				} catch (e) {
					if (!(e instanceof RangeError)) throw e;
				}
				this.totalPos += this.pos;
			}
			if (t) {
				if (this.hasRemaining(1)) throw this.createExtraByteError(this.totalPos);
				return n;
			}
			let { headByte: r, pos: i, totalPos: a } = this;
			throw RangeError(`Insufficient data in parsing ${A(r)} at ${a} (${i} in the current buffer)`);
		} finally {
			this.entered = !1;
		}
	}
	decodeArrayStream(e) {
		return this.decodeMultiAsync(e, !0);
	}
	decodeStream(e) {
		return this.decodeMultiAsync(e, !1);
	}
	async *decodeMultiAsync(e, t) {
		if (this.entered) {
			yield* this.clone().decodeMultiAsync(e, t);
			return;
		}
		try {
			this.entered = !0;
			let n = t, r = -1;
			for await (let i of e) {
				if (t && r === 0) throw this.createExtraByteError(this.totalPos);
				this.appendBuffer(i), n && (r = this.readArraySize(), n = !1, this.complete());
				try {
					for (; yield this.doDecodeSync(), --r !== 0;);
				} catch (e) {
					if (!(e instanceof RangeError)) throw e;
				}
				this.totalPos += this.pos;
			}
		} finally {
			this.entered = !1;
		}
	}
	doDecodeSync() {
		DECODE: for (;;) {
			let e = this.readHeadByte(), t;
			if (e >= 224) t = e - 256;
			else if (e < 192) if (e < 128) t = e;
			else if (e < 144) {
				let n = e - 128;
				if (n !== 0) {
					this.pushMapState(n), this.complete();
					continue DECODE;
				}
				t = {};
			} else if (e < 160) {
				let n = e - 144;
				if (n !== 0) {
					this.pushArrayState(n), this.complete();
					continue DECODE;
				}
				t = [];
			} else {
				let n = e - 160;
				t = this.decodeString(n, 0);
			}
			else if (e === 192) t = null;
			else if (e === 194) t = !1;
			else if (e === 195) t = !0;
			else if (e === 202) t = this.readF32();
			else if (e === 203) t = this.readF64();
			else if (e === 204) t = this.readU8();
			else if (e === 205) t = this.readU16();
			else if (e === 206) t = this.readU32();
			else if (e === 207) t = this.useBigInt64 ? this.readU64AsBigInt() : this.readU64();
			else if (e === 208) t = this.readI8();
			else if (e === 209) t = this.readI16();
			else if (e === 210) t = this.readI32();
			else if (e === 211) t = this.useBigInt64 ? this.readI64AsBigInt() : this.readI64();
			else if (e === 217) {
				let e = this.lookU8();
				t = this.decodeString(e, 1);
			} else if (e === 218) {
				let e = this.lookU16();
				t = this.decodeString(e, 2);
			} else if (e === 219) {
				let e = this.lookU32();
				t = this.decodeString(e, 4);
			} else if (e === 220) {
				let e = this.readU16();
				if (e !== 0) {
					this.pushArrayState(e), this.complete();
					continue DECODE;
				}
				t = [];
			} else if (e === 221) {
				let e = this.readU32();
				if (e !== 0) {
					this.pushArrayState(e), this.complete();
					continue DECODE;
				}
				t = [];
			} else if (e === 222) {
				let e = this.readU16();
				if (e !== 0) {
					this.pushMapState(e), this.complete();
					continue DECODE;
				}
				t = {};
			} else if (e === 223) {
				let e = this.readU32();
				if (e !== 0) {
					this.pushMapState(e), this.complete();
					continue DECODE;
				}
				t = {};
			} else if (e === 196) {
				let e = this.lookU8();
				t = this.decodeBinary(e, 1);
			} else if (e === 197) {
				let e = this.lookU16();
				t = this.decodeBinary(e, 2);
			} else if (e === 198) {
				let e = this.lookU32();
				t = this.decodeBinary(e, 4);
			} else if (e === 212) t = this.decodeExtension(1, 0);
			else if (e === 213) t = this.decodeExtension(2, 0);
			else if (e === 214) t = this.decodeExtension(4, 0);
			else if (e === 215) t = this.decodeExtension(8, 0);
			else if (e === 216) t = this.decodeExtension(16, 0);
			else if (e === 199) {
				let e = this.lookU8();
				t = this.decodeExtension(e, 1);
			} else if (e === 200) {
				let e = this.lookU16();
				t = this.decodeExtension(e, 2);
			} else if (e === 201) {
				let e = this.lookU32();
				t = this.decodeExtension(e, 4);
			} else throw new S(`Unrecognized type byte: ${A(e)}`);
			this.complete();
			let n = this.stack;
			for (; n.length > 0;) {
				let e = n.top();
				if (e.type === j) if (e.array[e.position] = t, e.position++, e.position === e.size) t = e.array, n.release(e);
				else continue DECODE;
				else if (e.type === M) {
					if (t === "__proto__") throw new S("The key __proto__ is not allowed");
					e.key = this.mapKeyConverter(t), e.type = N;
					continue DECODE;
				} else if (e.map[e.key] = t, e.readCount++, e.readCount === e.size) t = e.map, n.release(e);
				else {
					e.key = null, e.type = M;
					continue DECODE;
				}
			}
			return t;
		}
	}
	readHeadByte() {
		return this.headByte === P && (this.headByte = this.readU8()), this.headByte;
	}
	complete() {
		this.headByte = P;
	}
	readArraySize() {
		let e = this.readHeadByte();
		switch (e) {
			case 220: return this.readU16();
			case 221: return this.readU32();
			default:
				if (e < 160) return e - 144;
				throw new S(`Unrecognized array type byte: ${A(e)}`);
		}
	}
	pushMapState(e) {
		if (e > this.maxMapLength) throw new S(`Max length exceeded: map length (${e}) > maxMapLengthLength (${this.maxMapLength})`);
		this.stack.pushMapState(e);
	}
	pushArrayState(e) {
		if (e > this.maxArrayLength) throw new S(`Max length exceeded: array length (${e}) > maxArrayLength (${this.maxArrayLength})`);
		this.stack.pushArrayState(e);
	}
	decodeString(e, t) {
		return !this.rawStrings || this.stateIsMapKey() ? this.decodeUtf8String(e, t) : this.decodeBinary(e, t);
	}
	decodeUtf8String(e, t) {
		if (e > this.maxStrLength) throw new S(`Max length exceeded: UTF-8 byte length (${e}) > maxStrLength (${this.maxStrLength})`);
		if (this.bytes.byteLength < this.pos + t + e) throw I;
		let n = this.pos + t, r;
		return r = this.stateIsMapKey() && this.keyDecoder?.canBeCached(e) ? this.keyDecoder.decode(this.bytes, n, e) : Te(this.bytes, n, e), this.pos += t + e, r;
	}
	stateIsMapKey() {
		return this.stack.length > 0 && this.stack.top().type === M;
	}
	decodeBinary(e, t) {
		if (e > this.maxBinLength) throw new S(`Max length exceeded: bin length (${e}) > maxBinLength (${this.maxBinLength})`);
		if (!this.hasRemaining(e + t)) throw I;
		let n = this.pos + t, r = this.bytes.subarray(n, n + e);
		return this.pos += t + e, r;
	}
	decodeExtension(e, t) {
		if (e > this.maxExtLength) throw new S(`Max length exceeded: ext length (${e}) > maxExtLength (${this.maxExtLength})`);
		let n = this.view.getInt8(this.pos + t), r = this.decodeBinary(e, t + 1);
		return this.extensionCodec.decode(r, n, this.context);
	}
	lookU8() {
		return this.view.getUint8(this.pos);
	}
	lookU16() {
		return this.view.getUint16(this.pos);
	}
	lookU32() {
		return this.view.getUint32(this.pos);
	}
	readU8() {
		let e = this.view.getUint8(this.pos);
		return this.pos++, e;
	}
	readI8() {
		let e = this.view.getInt8(this.pos);
		return this.pos++, e;
	}
	readU16() {
		let e = this.view.getUint16(this.pos);
		return this.pos += 2, e;
	}
	readI16() {
		let e = this.view.getInt16(this.pos);
		return this.pos += 2, e;
	}
	readU32() {
		let e = this.view.getUint32(this.pos);
		return this.pos += 4, e;
	}
	readI32() {
		let e = this.view.getInt32(this.pos);
		return this.pos += 4, e;
	}
	readU64() {
		let e = T(this.view, this.pos);
		return this.pos += 8, e;
	}
	readI64() {
		let e = w(this.view, this.pos);
		return this.pos += 8, e;
	}
	readU64AsBigInt() {
		let e = this.view.getBigUint64(this.pos);
		return this.pos += 8, e;
	}
	readI64AsBigInt() {
		let e = this.view.getBigInt64(this.pos);
		return this.pos += 8, e;
	}
	readF32() {
		let e = this.view.getFloat32(this.pos);
		return this.pos += 4, e;
	}
	readF64() {
		let e = this.view.getFloat64(this.pos);
		return this.pos += 8, e;
	}
};
//#endregion
//#region ../../node_modules/.pnpm/@msgpack+msgpack@3.1.3/node_modules/@msgpack/msgpack/dist.esm/decode.mjs
function He(e, t) {
	return new Ve(t).decode(e);
}
//#endregion
//#region ../../packages/vocabulary/src/package_verifier.ts
var L = class extends Error {
	reason;
	path;
	constructor(e, t, n) {
		super(t), this.name = "PackageVerificationError", this.reason = e, this.path = n;
	}
}, Ue = 128, We = 65536, Ge = 33554432;
function Ke(e) {
	return Math.min(Ge, Math.max(e * Ue, We));
}
function qe(e) {
	if (typeof e != "object" || !e) return;
	let t = e.schema_version;
	return typeof t == "number" ? t : void 0;
}
function R(e, t) {
	let [n, r] = z(e), [i, a] = z(t);
	for (let e = 0; e < 3; e += 1) {
		let t = n[e] ?? 0, r = i[e] ?? 0;
		if (t !== r) return t < r ? -1 : 1;
	}
	return r === void 0 && a === void 0 ? 0 : r === void 0 ? 1 : a === void 0 ? -1 : Je(r, a);
}
function z(e) {
	let [t, n] = (e.split("+")[0] ?? e).split("-", 2), r = t.split(".").map((e) => Number.parseInt(e, 10));
	return [[
		r[0] ?? 0,
		r[1] ?? 0,
		r[2] ?? 0
	], n];
}
function Je(e, t) {
	let n = e.split("."), r = t.split("."), i = Math.max(n.length, r.length);
	for (let e = 0; e < i; e += 1) {
		let t = n[e], i = r[e];
		if (t === void 0) return -1;
		if (i === void 0) return 1;
		let a = /^\d+$/u.test(t), o = /^\d+$/u.test(i);
		if (a && o) {
			let e = Number.parseInt(t, 10) - Number.parseInt(i, 10);
			if (e !== 0) return e < 0 ? -1 : 1;
			continue;
		}
		if (a !== o) return a ? -1 : 1;
		if (t !== i) return t < i ? -1 : 1;
	}
	return 0;
}
var Ye = r({ kind: re });
function Xe(e, t) {
	if (qe(e) !== 1) throw new L("unsupported_schema", "Manifest declares an unsupported schema_version");
	let n = f.safeParse(e);
	if (!n.success) throw new L("invalid_manifest", "Manifest failed schema validation");
	let r = n.data;
	if (R(t.current_extension_version, r.minimum_extension_version) < 0) throw new L("extension_version_too_low", `Extension version ${t.current_extension_version} is below the package's minimum ${r.minimum_extension_version}`);
	let i = /* @__PURE__ */ new Set();
	for (let e of r.shards) {
		if (i.has(e.path)) throw new L("duplicate_shard_path", `Duplicate shard path in manifest: ${e.path}`, e.path);
		i.add(e.path);
	}
	return r;
}
async function Ze(e, t) {
	let n = Ke(t.byte_length), r = new Response(new Uint8Array(e)).body;
	if (r === null) throw new L("corrupt_gzip", `No readable body for ${t.path}`, t.path);
	let i = r.pipeThrough(new DecompressionStream("gzip")).getReader(), a = [], o = 0;
	try {
		for (;;) {
			let { done: e, value: r } = await i.read();
			if (e) break;
			if (o += r.byteLength, o > n) throw await i.cancel("decompressed_size_exceeded").catch(() => void 0), new L("decompressed_size_exceeded", `Decompressed size of ${t.path} exceeds the allowed bound`, t.path);
			a.push(r);
		}
	} catch (e) {
		throw e instanceof L ? e : new L("corrupt_gzip", `Corrupt gzip stream for ${t.path}: ${e instanceof Error ? e.message : String(e)}`, t.path);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s;
}
async function Qe(e, r) {
	if (r.byteLength !== e.byte_length) throw new L("byte_length_mismatch", `Declared byte_length ${String(e.byte_length)} does not match downloaded size ${String(r.byteLength)} for ${e.path}`, e.path);
	if (t(n(r)) !== e.sha256) throw new L("hash_mismatch", `SHA-256 mismatch for ${e.path}`, e.path);
	let i = await Ze(r, e), a;
	try {
		a = He(i);
	} catch (t) {
		throw new L("corrupt_messagepack", `MessagePack decode failed for ${e.path}: ${t instanceof Error ? t.message : String(t)}`, e.path);
	}
	let o = Ye.safeParse(a);
	if (!o.success) throw new L("corrupt_messagepack", `Decoded shard content for ${e.path} is not a valid envelope`, e.path);
	if (o.data.kind !== e.kind) throw new L("wrong_shard_kind", `Shard ${e.path} declares kind "${e.kind}" but content is "${o.data.kind}"`, e.path);
	return {
		entry: e,
		compressed_bytes: r
	};
}
//#endregion
//#region ../../packages/vocabulary/src/package_updater.ts
var B = class extends Error {
	constructor(e) {
		super(e), this.name = "PackageUpdateError";
	}
}, $e = 65536;
function et(e) {
	return e + $e;
}
function tt(e, t) {
	if (e.data_version !== t.data_version || e.shards.length !== t.shards.length) return !1;
	let n = new Map(e.shards.map((e) => [e.path, e.sha256]));
	return t.shards.every((e) => n.get(e.path) === e.sha256);
}
function nt(e, t) {
	let n = new Map(e?.manifest.shards.map((e) => [e.path, e.sha256]) ?? []);
	return t.shards.reduce((e, t) => n.get(t.path) === t.sha256 ? e : e + t.byte_length, 0);
}
function V(e) {
	if (e?.aborted === !0) throw new DOMException("Vocabulary package update was aborted", "AbortError");
}
var rt = class {
	store;
	client;
	current_extension_version;
	on_progress;
	tail = Promise.resolve();
	constructor(e) {
		this.store = new oe(e.database, e.namespace), this.client = e.client, this.current_extension_version = e.current_extension_version, this.on_progress = e.on_progress;
	}
	async update(e) {
		let t = this.tail.then(() => this.run_update(e), () => this.run_update(e));
		return this.tail = t.then(() => void 0, () => void 0), t;
	}
	async report_query_success() {
		let e = await this.store.find_active_or_confirmed();
		e !== null && e.state === "active" && await this.store.confirm(e.record_id);
	}
	async report_query_failure(e) {
		let t = await this.store.find_active_or_confirmed();
		return t?.record_id !== e || t.state !== "active" ? null : this.store.reselect_prior_confirmed(t.record_id);
	}
	emit(e) {
		this.on_progress?.(e);
	}
	async fetch_pack(e, t) {
		let n = await this.client.fetch_shard_bytes(e.path, {
			max_bytes: e.byte_length,
			...t === void 0 ? {} : { signal: t },
			on_progress: (t) => {
				this.emit({
					phase: "downloading",
					shard_path: e.path,
					downloaded_bytes: t.downloaded_bytes,
					total_bytes: e.byte_length
				});
			}
		});
		if (n.byteLength !== e.byte_length) throw new L("byte_length_mismatch", `Declared pack byte_length ${String(e.byte_length)} does not match downloaded size ${String(n.byteLength)}`, e.path);
		return n;
	}
	async run_update(e) {
		this.emit({ phase: "checking_manifest" }), V(e);
		let t = Xe(await this.client.fetch_manifest(e), { current_extension_version: this.current_extension_version }), n = await this.store.find_active_or_confirmed();
		if (n !== null && tt(n.manifest, t)) return this.emit({
			phase: "up_to_date",
			data_version: t.data_version
		}), {
			outcome: "up_to_date",
			data_version: t.data_version
		};
		let r = await this.store.create_staging_package(t), i = nt(n, t), a = 0;
		try {
			let o = t.pack !== void 0 && i > 0 ? await this.fetch_pack(t.pack, e) : null, s = 0;
			for (let c of t.shards) {
				let t = s;
				if (s += c.byte_length, V(e), n?.manifest.shards.find((e) => e.path === c.path)?.sha256 === c.sha256 && n !== null) {
					this.emit({
						phase: "reusing_shard",
						shard_path: c.path
					}), await this.store.copy_shard(r, c, n.record_id);
					continue;
				}
				let l = o === null ? await this.client.fetch_shard_bytes(c.path, {
					max_bytes: et(c.byte_length),
					...e === void 0 ? {} : { signal: e },
					on_progress: (e) => {
						this.emit({
							phase: "downloading",
							shard_path: c.path,
							downloaded_bytes: a + e.downloaded_bytes,
							total_bytes: i
						});
					}
				}) : o.slice(t, t + c.byte_length);
				a += l.byteLength, this.emit({
					phase: "verifying",
					shard_path: c.path
				});
				let u = await Qe(c, l);
				await this.store.put_shard_content(r, u.entry, u.compressed_bytes);
			}
			return await this.store.mark_ready(r.record_id), this.emit({
				phase: "activating",
				data_version: t.data_version
			}), await this.store.activate(r.record_id), await this.store.cleanup_stale().catch(() => void 0), this.emit({
				phase: "complete",
				data_version: t.data_version
			}), {
				outcome: "updated",
				data_version: t.data_version,
				package_record_id: r.record_id
			};
		} catch (e) {
			await this.store.rollback_staging(r.record_id).catch(() => void 0);
			let t = e instanceof Error ? e.message : String(e);
			throw this.emit({
				phase: "rolled_back",
				reason: t
			}), e instanceof L ? new B(`Vocabulary package update rejected a shard: ${t}`) : e instanceof DOMException && e.name === "AbortError" ? e : new B(`Vocabulary package update failed and was rolled back: ${t}`);
		}
	}
}, it = 1048576, H = class extends TypeError {}, U = class extends Error {
	status;
	constructor(e, t = null) {
		super(e), this.name = "CatalogFetchError", this.status = t;
	}
}, W = class extends Error {
	constructor(e) {
		super(e), this.name = "CatalogValidationError";
	}
}, G = class extends Error {
	constructor(e) {
		super(e), this.name = "CatalogPlanError";
	}
};
function at(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		throw new H(`Catalog URL is not a valid absolute URL: ${e}`);
	}
	if (t.protocol !== "https:") throw new H(`Catalog URL must use the https: scheme, got: ${e}`);
	return t;
}
async function ot(e, t) {
	if (e === null) throw new U("Catalog response has no readable body");
	let n = e.getReader(), r = [], i = 0;
	for (;;) {
		let { done: e, value: a } = await n.read();
		if (e) break;
		if (i += a.byteLength, i > t) throw await n.cancel("bounded_stream_exceeded").catch(() => void 0), new U(`Catalog response exceeded the allowed ${String(t)}-byte bound`);
		r.push(a);
	}
	let a = new Uint8Array(i), o = 0;
	for (let e of r) a.set(e, o), o += e.byteLength;
	try {
		return JSON.parse(new TextDecoder().decode(a));
	} catch {
		throw new U("Catalog response is not valid JSON");
	}
}
function st(e) {
	let t = e.catalog_url;
	at(t);
	let n = e.fetch_impl ?? fetch, r = e.max_bytes ?? it, i = e.ttl_ms ?? 0, a = null;
	async function o(e = {}) {
		if (a !== null && i > 0 && Date.now() - a.fetched_at_ms < i) return a.entries;
		let o = await n(t, e.signal === void 0 ? {} : { signal: e.signal });
		if (!o.ok) throw new U(`Catalog request failed with status ${String(o.status)}`, o.status);
		let s = await ot(o.body, r), c = de.safeParse(s);
		if (!c.success) throw new W("Catalog response failed schema validation");
		return i > 0 && (a = {
			entries: c.data,
			fetched_at_ms: Date.now()
		}), c.data;
	}
	return {
		fetch_catalog: o,
		async list_supported_entries(e, t) {
			return (await o(t)).filter((t) => R(e, t.min_extension_version) >= 0);
		}
	};
}
function ct(e, t = {}) {
	if (e.bundled === !0) {
		if (t.bundled_base_url === void 0) throw new G(`Catalog entry "${e.package_id}" is bundled: a bundled_base_url is required to plan its install`);
		return {
			kind: "bundled",
			base_url: t.bundled_base_url
		};
	}
	if (e.base_url === null) throw new G(`Catalog entry "${e.package_id}" has no base_url and is not marked bundled`);
	return {
		kind: "https",
		base_url: e.base_url
	};
}
//#endregion
//#region ../../packages/vocabulary/src/catalog/catalog_install.ts
var K = 8388608, q = class extends Error {
	reason;
	constructor(e, t) {
		super(t), this.name = "CatalogInstallError", this.reason = e;
	}
};
function lt(e) {
	let t = e.endsWith("/") ? e : `${e}/`;
	return new URL("manifest.json", t);
}
async function J(e, t, n) {
	let r = await t(e, n === void 0 ? {} : { signal: n });
	if (!r.ok) throw new q("manifest_fetch_failed", `Manifest request failed with status ${String(r.status)}: ${e.href}`);
	if (r.body === null) throw new q("manifest_fetch_failed", `Manifest response for ${e.href} has no readable body`);
	let i = r.body.getReader(), a = [], o = 0;
	for (;;) {
		let { done: t, value: n } = await i.read();
		if (t) break;
		if (o += n.byteLength, o > K) throw await i.cancel("bounded_stream_exceeded").catch(() => void 0), new q("manifest_fetch_failed", `Manifest response for ${e.href} exceeded the allowed ${String(K)}-byte bound`);
		a.push(n);
	}
	let s = new Uint8Array(o), c = 0;
	for (let e of a) s.set(e, c), c += e.byteLength;
	return s;
}
function ut(e, t) {
	let n;
	try {
		n = JSON.parse(new TextDecoder().decode(e));
	} catch {
		throw new q("manifest_fetch_failed", `Manifest response for ${t} is not valid JSON`);
	}
	let r = f.safeParse(n);
	if (!r.success) throw new q("manifest_fetch_failed", `Manifest response for ${t} failed schema validation`);
	return r.data;
}
function dt(e, t) {
	return {
		fetch_manifest: () => Promise.resolve(t),
		fetch_shard_bytes: e.fetch_shard_bytes.bind(e)
	};
}
async function ft(e, r) {
	let i = ct(e, r.bundled_base_url === void 0 ? {} : { bundled_base_url: r.bundled_base_url }), a = r.fetch_impl ?? fetch;
	r.on_progress?.({ phase: "verifying_catalog_manifest" });
	let o = await J(lt(i.base_url), a, r.signal), s = t(n(o));
	if (s !== e.manifest_sha256) throw new q("manifest_hash_mismatch", `Fetched manifest hash ${s} does not match catalog entry hash ${e.manifest_sha256} for package ${e.package_id}`);
	let c = ut(o, e.package_id);
	if (c.package_id !== e.package_id) throw new q("package_id_mismatch", `Catalog entry declares package_id ${e.package_id} but the fetched manifest declares ${c.package_id}`);
	if (c.data_version !== e.data_version) throw new q("data_version_mismatch", `Catalog entry ${e.package_id} declares data_version ${e.data_version} but the fetched manifest declares ${c.data_version}`);
	let l = dt(me(i, a), c);
	return new rt({
		database: r.database,
		namespace: r.namespace,
		client: l,
		current_extension_version: r.current_extension_version,
		...r.on_progress === void 0 ? {} : { on_progress: r.on_progress }
	}).update(r.signal);
}
//#endregion
//#region src/modules/vocabulary/vocabulary_catalog_client.ts
var pt = /* @__PURE__ */ e({
	CatalogInstallBusyError: () => Y,
	VocabularyCatalogClient: () => $,
	VocabularyCatalogError: () => X,
	open_vocabulary_catalog: () => gt,
	with_hub_token: () => Q
}), mt = "vocabulary", Y = class extends Error {
	constructor() {
		super("A vocabulary package install is already in progress on this client"), this.name = "CatalogInstallBusyError";
	}
}, X = class extends Error {
	code;
	constructor(e, t) {
		super(t), this.name = "VocabularyCatalogError", this.code = e;
	}
};
function Z(e) {
	return e instanceof Error && ae(e) === "network_failed" ? new X("network_failed", e.message) : e;
}
function ht(e) {
	return e instanceof W || e instanceof U && e.status === null ? new X("catalog_invalid", e.message) : e instanceof U ? new X(e.status === 401 || e.status === 403 ? "catalog_unauthorized" : e.status === 404 ? "catalog_not_found" : "catalog_fetch_failed", e.message) : Z(e);
}
function Q(e, t) {
	return (n, r) => {
		let i = n instanceof Request ? n.url : String(n);
		if (!se(new URL(i).hostname)) return e(n, r);
		let a = new Headers(r?.headers);
		return a.set("Authorization", `Bearer ${t}`), e(n, {
			...r,
			headers: a
		});
	};
}
var $ = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a = null;
	constructor(e) {
		this.#e = st({
			catalog_url: e.catalog_url,
			...e.fetch_impl === void 0 ? {} : { fetch_impl: e.fetch_impl },
			...e.ttl_ms === void 0 ? {} : { ttl_ms: e.ttl_ms }
		}), this.#t = e.current_extension_version, this.#n = e.bundled_base_url, this.#r = e.fetch_impl, this.#i = e.open_database_impl ?? ie;
	}
	async list() {
		try {
			return await this.#e.list_supported_entries(this.#t);
		} catch (e) {
			throw ht(e);
		}
	}
	get installing() {
		return this.#a !== null;
	}
	async install(e, t) {
		if (this.#a !== null) throw new Y();
		let n = new AbortController();
		this.#a = n;
		try {
			return await ft(e, {
				database: await this.#i(),
				namespace: mt,
				current_extension_version: this.#t,
				signal: n.signal,
				...t === void 0 ? {} : { on_progress: t },
				...this.#n === void 0 ? {} : { bundled_base_url: this.#n },
				...this.#r === void 0 ? {} : { fetch_impl: this.#r }
			});
		} catch (e) {
			throw e instanceof q ? new X(e.reason, e.message) : e instanceof L ? new X("package_invalid", e.message) : Z(e);
		} finally {
			this.#a = null;
		}
	}
	cancel() {
		this.#a?.abort();
	}
};
async function gt(e) {
	let { remote: t, secrets: n } = e;
	if (t.catalog_url === "") throw new X("catalog_url_missing", "No remote vocabulary catalog is configured");
	let r;
	if (t.token_saved) {
		if (n === null) throw new X("catalog_token_unreadable", "The selected credential storage cannot read the Hugging Face token back");
		r = Q((e, t) => fetch(e, t), await n.resolve_secret(te));
	}
	return new $({
		current_extension_version: e.current_extension_version,
		catalog_url: t.catalog_url,
		open_database_impl: e.open_database_impl,
		...r === void 0 ? {} : { fetch_impl: r }
	});
}
//#endregion
export { C as a, be as c, O as i, Q as n, Ee as o, k as r, he as s, pt as t };
