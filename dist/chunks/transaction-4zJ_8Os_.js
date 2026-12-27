import { F as e, x as t } from "./business_repositories-B-9WYNEv.js";
import { n } from "./build-BuoQvaQ2.js";
//#region ../../packages/storage/src/open_database.ts
var r = null, i = null;
function a(e) {
	let t = !1, n = () => {
		t || (t = !0, e.close(), r === a && (r = null));
	}, i = () => (n(), Promise.resolve()), a = e;
	return Object.defineProperty(a, "connection", {
		configurable: !1,
		enumerable: !1,
		value: a,
		writable: !1
	}), Object.defineProperty(a, "dispose", {
		configurable: !0,
		enumerable: !1,
		value: i,
		writable: !1
	}), e.addEventListener("versionchange", n), a;
}
function o() {
	return r === null ? (i === null && (i = n(t, 14, { upgrade: e }).then((e) => {
		let t = a(e);
		return r = t, t;
	}).finally(() => {
		i = null;
	})), i) : Promise.resolve(r);
}
//#endregion
//#region ../../packages/storage/src/transaction.ts
async function s(e, t, n) {
	let r = Array.isArray(e) ? await o() : e, i, a;
	if (Array.isArray(e) ? (i = e, a = t) : (i = t, a = n), !Array.isArray(i)) throw TypeError("with_transaction requires store names");
	if (typeof a != "function") throw TypeError("with_transaction requires a callback");
	let s = r.transaction(i, "readwrite");
	try {
		let e = await a(s);
		return await s.done, e;
	} catch (e) {
		try {
			s.abort();
		} catch {}
		try {
			await s.done;
		} catch {}
		throw e;
	}
}
//#endregion
export { o as n, s as t };
