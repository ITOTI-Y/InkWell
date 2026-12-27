import { t as e } from "./failure-S2VrEOWI.js";
//#region src/host/tavern_helper_opening.ts
var t = [
	"getWorldbookNames",
	"getWorldbook",
	"createWorldbook",
	"replaceWorldbook",
	"deleteWorldbook",
	"getChatWorldbookName",
	"rebindChatWorldbook",
	"getPresetNames",
	"getProxyPresetNames",
	"createChatMessages"
], n = class extends Error {
	code = "opening_host_unavailable";
	constructor(e) {
		super(`JS-Slash-Runner lacks ${e.join(", ")}`), this.name = "OpeningHostUnavailableError";
	}
};
function r(e) {
	return typeof e == "object" && !!e;
}
function i(t, n) {
	if (!Array.isArray(t) || !t.every((e) => typeof e == "string")) throw new e("host_data_invalid", `TavernHelper returned invalid ${n}`);
	return t;
}
function a(t) {
	if (typeof t == "string") return t;
	if (t instanceof RegExp) return `/${t.source}/${t.flags}`;
	throw new e("host_data_invalid", "TavernHelper returned an invalid world info key");
}
var o = /^\/(.+)\/([dgimsuvy]*)$/u;
function s(e) {
	let t = o.exec(e);
	if (t?.[1] === void 0) return e;
	try {
		return new RegExp(t[1], t[2]);
	} catch {
		return e;
	}
}
function c(t) {
	if (!r(t) || !r(t.strategy) || !r(t.position)) throw new e("host_data_invalid", "TavernHelper returned an invalid world info entry");
	let { uid: n, name: i, enabled: o, content: s } = t, { type: c, keys: l } = t.strategy, { order: u } = t.position;
	if (typeof n != "number" || typeof i != "string" || typeof o != "boolean" || typeof s != "string" || typeof c != "string" || !Array.isArray(l) || typeof u != "number") throw new e("host_data_invalid", "TavernHelper returned an invalid world info entry");
	return {
		uid: n,
		name: i,
		enabled: o,
		constant: c === "constant",
		keys: l.map(a),
		content: s,
		order: u
	};
}
function l(e, t) {
	let n = r(e.strategy) ? e.strategy : {}, i = new Map((Array.isArray(n.keys) ? n.keys : []).map((e) => [a(e), e])), o = n.type !== void 0 && n.type === "constant" === t.constant, c = r(e.position) ? e.position : {}, l = r(e.recursion) ? e.recursion : {}, { placement: u } = t;
	return {
		...e,
		name: t.name,
		enabled: t.enabled,
		content: t.content,
		strategy: {
			...n,
			type: o ? n.type : t.constant ? "constant" : "selective",
			keys: t.keys.map((e) => i.get(e) ?? s(e))
		},
		position: u === void 0 ? {
			...c,
			order: t.order
		} : {
			...c,
			type: u.position,
			role: "system",
			depth: u.depth,
			order: t.order
		},
		...u === void 0 ? {} : { recursion: {
			...l,
			prevent_outgoing: u.prevent_outgoing
		} }
	};
}
function u(e) {
	let i = r(e) ? e.TavernHelper : void 0, a = t.filter((e) => !r(i) || typeof i[e] != "function");
	if (a.length > 0) throw new n(a);
	return i;
}
function d(e) {
	return typeof e == "string" ? e : "";
}
function f(e) {
	let t = r(e) ? e.SillyTavern : void 0, n = r(t) ? t.getContext : void 0;
	if (typeof n != "function") return null;
	let i = n();
	return r(i) ? i : null;
}
function p(e) {
	let t = r(e) ? e.getCharWorldbookNames : void 0;
	if (typeof t != "function") return [];
	try {
		let e = t("current");
		if (!r(e)) return [];
		let n = Array.isArray(e.additional) ? e.additional : [];
		return [e.primary, ...n].filter((e) => typeof e == "string" && e !== "");
	} catch {
		return [];
	}
}
var m = Promise.resolve();
function h(e) {
	let t = m.then(e, e);
	return m = t, t;
}
function g(t) {
	let n = u(t);
	async function a(t) {
		let i = await n.getWorldbook(t);
		if (!Array.isArray(i) || !i.every(r)) throw new e("host_data_invalid", `TavernHelper returned invalid entries for world book ${t}`);
		return i;
	}
	async function o(t) {
		if (!await n.deleteWorldbook(t)) throw new e("host_write_failed", `World book ${t} was not deleted`);
	}
	async function s(t, r) {
		let i = await a(t), o = new Map(i.map((e) => [e.uid, e])), s = new Set(r.remove), c = /* @__PURE__ */ new Map(), u = [];
		for (let n of r.upsert) {
			let r = n.uid ?? n.copy_of, i = r === void 0 ? {} : o.get(r);
			if (i === void 0) throw new e("entry_missing", `World book ${t} has no such entry`);
			if (n.uid === void 0) {
				let { uid: e, ...t } = i;
				u.push(l(t, n));
			} else c.set(n.uid, n);
		}
		let d = i.filter((e) => !s.has(e.uid)).map((e) => {
			let t = c.get(e.uid);
			return t === void 0 ? e : l(e, t);
		});
		await n.replaceWorldbook(t, [...d, ...u]);
	}
	async function m(t, r) {
		let i = await a(t);
		if (!await n.createWorldbook(r, i)) throw new e("book_exists", `A world book named ${r} already exists`, r);
		g() === t && await n.rebindChatWorldbook("current", r), await o(t);
	}
	function g() {
		try {
			let e = n.getChatWorldbookName("current");
			return typeof e == "string" && e !== "" ? e : null;
		} catch {
			return null;
		}
	}
	return {
		list_worldbooks: () => i(n.getWorldbookNames(), "world book names"),
		async read_entries(e) {
			return (await a(e)).map(c);
		},
		async create_worldbook(t) {
			if (!await n.createWorldbook(t, [])) throw new e("book_exists", `A world book named ${t} already exists`, t);
		},
		save_entries: (e, t) => h(() => s(e, t)),
		delete_worldbook: (e) => h(() => o(e)),
		rename_worldbook: (e, t) => h(() => m(e, t)),
		chat_name() {
			let e = f(t)?.chatId;
			return typeof e == "string" && e !== "" ? e : null;
		},
		character() {
			let e = f(t), n = e?.characters, i = e?.characterId, a = Array.isArray(n) && (typeof i == "number" || typeof i == "string") ? n[Number(i)] : void 0, o = r(a) && r(a.data) ? a.data : null, s = r(a) ? d(a.name) : "";
			return o === null || s === "" ? null : {
				name: s,
				description: d(o.description),
				personality: d(o.personality),
				scenario: d(o.scenario),
				first_message: d(o.first_mes),
				worldbooks: p(r(t) ? t.TavernHelper : void 0)
			};
		},
		chat_worldbook: g,
		async bind_chat_worldbook(e) {
			await n.rebindChatWorldbook("current", e);
		},
		preset_names: () => i(n.getPresetNames(), "preset names"),
		proxy_preset_names: () => i(n.getProxyPresetNames(), "proxy preset names"),
		async append_character_message(e, t) {
			await n.createChatMessages([{
				role: "assistant",
				name: e,
				message: t
			}], { refresh: "affected" });
		}
	};
}
//#endregion
export { g as create_opening_host };
