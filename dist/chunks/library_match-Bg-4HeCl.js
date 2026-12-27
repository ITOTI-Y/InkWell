import { _ as e, d as t, h as n, m as r, r as i, s as a, t as o } from "./schemas-CTGEefgG.js";
//#region ../../packages/contracts/src/wardrobe.ts
var s = [
	"full_body",
	"outerwear",
	"top",
	"bottom",
	"legwear",
	"footwear",
	"headwear",
	"accessories"
], c = o(s), l = [
	"character",
	"age",
	"body",
	"skin",
	"hair",
	"eyes",
	"makeup",
	"expression",
	"features"
];
o(l);
var u = i(n().trim().min(1).max(120)).max(64), d = r({
	character_id: n().min(1).max(64),
	outfit_id: n().min(1).max(64).nullable(),
	overrides: t(c, e([u, a("removed")])),
	conditions: u
}), f = r({
	schema_version: a(1),
	wearing: i(d).max(64)
}), p = [
	"vibe_strength",
	"information_extracted",
	"img2img_strength",
	"img2img_noise",
	"precise_fidelity",
	"precise_strength"
];
function m(e) {
	return typeof e == "string" ? [...new Set(e.split(/[,，]/u).map((e) => e.trim()).filter((e) => e !== ""))] : [];
}
function h(e) {
	return e.join(", ");
}
function g(e) {
	return typeof e == "string" && e.trim() !== "" ? e.trim() : null;
}
function _(e) {
	return Object.fromEntries(p.map((t) => [t, e[`reference_${t}`]]).filter(([, e]) => typeof e == "number" && e >= 0 && e <= 1));
}
function v(e) {
	let { reference_image: t, reference_image_sha256: n, reference_send: r, reference_mode: i } = e, a = typeof t == "string" && t !== "", o = typeof n == "string" && n !== "";
	return !a && !o || r !== 1 ? null : {
		image: a ? t : "",
		...o ? { image_sha256: n } : {},
		mode: i === "img2img" || i === "precise" ? i : "vibe",
		..._(e)
	};
}
function y(e) {
	return e === "analysis" ? "analysis" : "user";
}
function b(e) {
	let { payload: t } = e, n = t.subject === "boy" || t.subject === "other" ? t.subject : "girl", r = m(t.locked_fields);
	return {
		id: e.id,
		name: e.display_name,
		aliases: m(t.aliases),
		subject: n,
		appearance: Object.fromEntries(l.map((e) => [e, m(t[e])])),
		excluded_traits: m(t.excluded_traits),
		default_outfit_id: g(t.default_outfit_id),
		reference: v(t),
		origin: y(t.origin),
		locked_fields: l.filter((e) => r.includes(e)),
		chat_id: g(t.chat_id)
	};
}
function x(e) {
	let { payload: t } = e;
	return {
		id: e.id,
		name: e.display_name,
		character_id: g(t.character_id),
		slots: Object.fromEntries(s.map((e) => [e, m(t[e])])),
		origin: y(t.origin),
		chat_id: g(t.chat_id)
	};
}
function S(e, t) {
	return e.filter((e) => e.chat_id === null || e.chat_id === t);
}
function C(e, t) {
	let n = S(e.character.map(b), t), r = new Set(n.map((e) => e.default_outfit_id));
	return {
		characters: n,
		outfits: e.outfit.map(x).filter((e) => e.chat_id === null || e.chat_id === t || r.has(e.id))
	};
}
function w(e, t) {
	return t.find((t) => t.id === e.default_outfit_id) ?? t.find((t) => t.character_id === e.id) ?? null;
}
//#endregion
//#region src/modules/wardrobe/wearing.ts
function T(e, t) {
	return {
		character_id: e.id,
		outfit_id: w(e, t)?.id ?? null,
		overrides: {},
		conditions: []
	};
}
function E(e, t) {
	let n = t.find((t) => t.id === e.outfit_id), r = (t) => {
		let n = e.overrides[t];
		return n !== void 0 && n !== "removed";
	}, i = /* @__PURE__ */ new Set();
	r("full_body") && (i.add("top"), i.add("bottom")), (r("top") || r("bottom")) && i.add("full_body");
	let a = s.flatMap((t) => {
		let r = e.overrides[t];
		return r === "removed" ? [] : r === void 0 ? i.has(t) ? [] : n?.slots[t] ?? [] : r;
	});
	return [...new Set(a)];
}
function D(e, t) {
	return [.../* @__PURE__ */ new Set([...E(e, t), ...e.conditions])];
}
function O(e, t, n) {
	return t.find((t) => t.character_id === e.id) ?? T(e, n);
}
function k(e, t, n) {
	let r = new Set(t.map((e) => e.trim().toLowerCase())), i = e.split(/[,，]/u).map((e) => e.trim()).filter((e) => e !== ""), a = i.findIndex((e) => r.has(e.toLowerCase())), o = i.filter((e) => !r.has(e.toLowerCase())), s = a === -1 ? o.length : a;
	return [
		...o.slice(0, s),
		...n,
		...o.slice(s)
	].join(", ");
}
//#endregion
//#region src/modules/illustration/library_match.ts
var A = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
function j(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}
function M(e, t) {
	let n = t.trim();
	return n === "" ? !1 : A.test(n) ? e.toLowerCase().includes(n.toLowerCase()) : RegExp(`(?<![\\p{L}\\p{N}])${j(n)}(?![\\p{L}\\p{N}])`, "iu").test(e);
}
function N(e, t) {
	return e.trim().toLowerCase() === t.trim().toLowerCase();
}
function P(e, t) {
	return [e.name, ...e.aliases].some((e) => N(e, t));
}
function F(e, t) {
	return e.flatMap((e) => {
		let n = t.characters.find((t) => P(t, e));
		return n === void 0 ? [] : [n];
	});
}
function I(e, t, n, r) {
	return {
		characters: n.characters.filter((n) => [n.name, ...n.aliases].some((t) => M(e, t)) || t.some((e) => P(n, e))).map((e) => ({
			character: e,
			outfit_tags: D(O(e, r, n.outfits), n.outfits)
		})),
		outfit_names: n.outfits.map((e) => e.name)
	};
}
//#endregion
export { f as _, T as a, O as c, C as d, x as f, c as g, s as h, M as i, D as l, l as m, P as n, E as o, m as p, I as r, k as s, F as t, h as u };
