import { r as e } from "./business_repositories-CuIb9jMH.js";
//#region src/modules/world_info/slim_store.ts
var t = "world_info_slims", n = "tavern_canvas.world_info_slims.v1", r = /\{\{\s*(?:random|roll|pick)\b/iu;
function i(e) {
	return !r.test(e);
}
function a(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n += 1) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return `${t.toString(16)}-${String(e.length)}`;
}
function o(e) {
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
function s(e) {
	try {
		return o(JSON.parse(e ?? "{}"));
	} catch {
		return {};
	}
}
function c(e) {
	let t = null, r = {}, i = () => {
		let i = e.getItem(n);
		return i !== t && (t = i, r = s(i)), r;
	}, a = (i) => {
		t = JSON.stringify(i), r = i, e.setItem(n, t);
	};
	return {
		lookup(e, t, n) {
			let r = i()[e]?.[String(t)];
			return r !== void 0 && r.hash === n ? r.slim : null;
		},
		get(e, t) {
			return i()[e]?.[String(t)] ?? null;
		},
		save(e, t) {
			let n = i(), r = { ...n[e] };
			for (let e of t) r[String(e.uid)] = {
				hash: e.hash,
				slim: e.slim
			};
			a({
				...n,
				[e]: r
			});
		},
		remove(e, t) {
			let n = i(), r = n[e]?.[String(t)];
			if (r === void 0) return null;
			let { [String(t)]: o, ...s } = n[e] ?? {};
			return a({
				...n,
				[e]: s
			}), r;
		},
		matching(e, t) {
			let n = i()[e], r = /* @__PURE__ */ new Map();
			for (let [e, i] of t) {
				let t = n?.[String(e)];
				t !== void 0 && t.hash === i && r.set(e, t.slim);
			}
			return r;
		},
		snapshot() {
			return structuredClone(i());
		}
	};
}
function l(r, i, a) {
	let c = new e(r), l = {}, u = Promise.resolve();
	function d(e) {
		let n = structuredClone(e), r = i();
		u = u.catch(() => void 0).then(async () => {
			await c.upsert(r, t, n);
		});
	}
	async function f() {
		let e = i(), r = await c.get(e, t);
		if (r !== null) {
			l = o(r.payload);
			return;
		}
		if (a != null) {
			let r = a.getItem(n);
			if (r !== null) {
				let n = s(r);
				l = n, Object.keys(n).length > 0 && await c.upsert(e, t, structuredClone(n));
			}
		}
	}
	return {
		lookup(e, t, n) {
			let r = l[e]?.[String(t)];
			return r !== void 0 && r.hash === n ? r.slim : null;
		},
		get(e, t) {
			return l[e]?.[String(t)] ?? null;
		},
		save(e, t) {
			let n = { ...l[e] };
			for (let e of t) n[String(e.uid)] = {
				hash: e.hash,
				slim: e.slim
			};
			l = {
				...l,
				[e]: n
			}, d(l);
		},
		remove(e, t) {
			let n = l[e]?.[String(t)];
			if (n === void 0) return null;
			let { [String(t)]: r, ...i } = l[e] ?? {};
			if (Object.keys(i).length === 0) {
				let { [e]: t, ...n } = l;
				l = n;
			} else l = {
				...l,
				[e]: i
			};
			return d(l), n;
		},
		matching(e, t) {
			let n = l[e], r = /* @__PURE__ */ new Map();
			for (let [e, i] of t) {
				let t = n?.[String(e)];
				t !== void 0 && t.hash === i && r.set(e, t.slim);
			}
			return r;
		},
		snapshot() {
			return structuredClone(l);
		},
		async flush() {
			await u;
		},
		hydrate: f
	};
}
//#endregion
//#region src/ui/contracts/opening_port.ts
var u = Symbol("tavern-canvas-opening");
//#endregion
export { i as a, c as i, a as n, l as r, u as t };
