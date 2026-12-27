//#region src/modules/failure.ts
var e = class extends Error {
	code;
	detail;
	constructor(e, t, n = "") {
		super(t), this.name = "CodedError", this.code = e, this.detail = n;
	}
}, t = /^(?:Failed to fetch|Load failed|NetworkError when attempting)/u, n = /^[a-z][a-z0-9_]*$/u, r = 500;
function i(e) {
	let { code: t, provider_error: r } = e, i = r?.code ?? t;
	return i === "configuration" ? "not_configured" : typeof i == "string" && n.test(i) ? i : null;
}
function a(n) {
	if (!(n instanceof Error)) return String(n).slice(0, r);
	if (n instanceof e && n.detail !== "") return `${n.code}: ${n.detail}`.slice(0, r);
	let a = i(n);
	if (a !== null) return a;
	switch (n.name) {
		case "AbortError": return "cancelled";
		case "TimeoutError": return "timed_out";
		case "QuotaExceededError": return "storage_failed";
		case "ZodError": return "invalid_value";
	}
	return t.test(n.message) ? "network_failed" : (n.message === "" ? n.name : n.message).slice(0, r);
}
//#endregion
export { a as n, e as t };
