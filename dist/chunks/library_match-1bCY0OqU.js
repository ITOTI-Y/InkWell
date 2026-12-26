import { g as e, m as t, n, o as r, p as i, t as a, u as o } from "./schemas-CDu7rfPW.js";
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
], c = a(s), l = [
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
a(l);
var u = n(t().trim().min(1).max(120)).max(64), d = i({
	character_id: t().min(1).max(64),
	outfit_id: t().min(1).max(64).nullable(),
	overrides: o(c, e([u, r("removed")])),
	conditions: u
}), f = i({
	schema_version: r(1),
	wearing: n(d).max(64)
});
//#endregion
//#region src/modules/wardrobe/wardrobe_library.ts
function p(e) {
	return typeof e == "string" ? [...new Set(e.split(",").map((e) => e.trim()).filter((e) => e !== ""))] : [];
}
function m(e) {
	return e.join(", ");
}
function h(e) {
	return typeof e == "string" && e.trim() !== "" ? e.trim() : null;
}
function g(e) {
	return typeof e == "number" && Number.isFinite(e) && e >= 0 && e <= 1 ? e : void 0;
}
function _(e) {
	let { reference_image: t, reference_image_sha256: n, reference_send: r, reference_mode: i, reference_vibe_strength: a, reference_img2img_strength: o } = e, s = typeof t == "string" && t !== "", c = typeof n == "string" && n !== "";
	if (!s && !c || r !== 1) return null;
	let l = g(a), u = g(o);
	return {
		image: s ? t : "",
		...c ? { image_sha256: n } : {},
		mode: i === "img2img" || i === "precise" ? i : "vibe",
		...l === void 0 ? {} : { vibe_strength: l },
		...u === void 0 ? {} : { img2img_strength: u }
	};
}
function v(e) {
	return e === "analysis" ? "analysis" : "user";
}
function y(e) {
	let { payload: t } = e, n = t.subject === "boy" || t.subject === "other" ? t.subject : "girl", r = p(t.locked_fields);
	return {
		id: e.id,
		name: e.display_name,
		aliases: p(t.aliases),
		subject: n,
		appearance: Object.fromEntries(l.map((e) => [e, p(t[e])])),
		excluded_traits: p(t.excluded_traits),
		default_outfit_id: h(t.default_outfit_id),
		reference: _(t),
		origin: v(t.origin),
		locked_fields: l.filter((e) => r.includes(e)),
		chat_id: h(t.chat_id)
	};
}
function b(e) {
	let { payload: t } = e;
	return {
		id: e.id,
		name: e.display_name,
		character_id: h(t.character_id),
		slots: Object.fromEntries(s.map((e) => [e, p(t[e])])),
		origin: v(t.origin),
		chat_id: h(t.chat_id)
	};
}
function x(e, t) {
	return e.filter((e) => e.chat_id === null || e.chat_id === t);
}
function S(e, t) {
	let n = x(e.character.map(y), t), r = new Set(n.map((e) => e.default_outfit_id));
	return {
		characters: n,
		outfits: e.outfit.map(b).filter((e) => e.chat_id === null || e.chat_id === t || r.has(e.id))
	};
}
function C(e, t) {
	return t.find((t) => t.id === e.default_outfit_id) ?? t.find((t) => t.character_id === e.id) ?? null;
}
//#endregion
//#region src/modules/wardrobe/wearing.ts
function w(e, t) {
	return {
		character_id: e.id,
		outfit_id: C(e, t)?.id ?? null,
		overrides: {},
		conditions: []
	};
}
function T(e, t) {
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
function E(e, t) {
	return [.../* @__PURE__ */ new Set([...T(e, t), ...e.conditions])];
}
function D(e, t, n) {
	return t.find((t) => t.character_id === e.id) ?? w(e, n);
}
function O(e, t, n) {
	let r = new Set(t.map((e) => e.trim().toLowerCase())), i = e.split(",").map((e) => e.trim()).filter((e) => e !== ""), a = i.findIndex((e) => r.has(e.toLowerCase())), o = i.filter((e) => !r.has(e.toLowerCase())), s = a === -1 ? o.length : a;
	return [
		...o.slice(0, s),
		...n,
		...o.slice(s)
	].join(", ");
}
//#endregion
//#region src/modules/illustration/library_match.ts
var k = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
function A(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}
function j(e, t) {
	let n = t.trim();
	return n === "" ? !1 : k.test(n) ? e.toLowerCase().includes(n.toLowerCase()) : RegExp(`(?<![\\p{L}\\p{N}])${A(n)}(?![\\p{L}\\p{N}])`, "iu").test(e);
}
function M(e, t) {
	return e.trim().toLowerCase() === t.trim().toLowerCase();
}
function N(e, t) {
	return [e.name, ...e.aliases].some((e) => M(e, t));
}
function P(e, t) {
	return e.flatMap((e) => {
		let n = t.characters.find((t) => N(t, e));
		return n === void 0 ? [] : [n];
	});
}
function F(e, t, n, r) {
	return {
		characters: n.characters.filter((n) => [n.name, ...n.aliases].some((t) => j(e, t)) || t.some((e) => N(n, e))).map((e) => ({
			character: e,
			outfit_tags: E(D(e, r, n.outfits), n.outfits)
		})),
		outfit_names: n.outfits.map((e) => e.name)
	};
}
//#endregion
export { f as _, w as a, D as c, S as d, b as f, c as g, s as h, j as i, E as l, l as m, N as n, T as o, p, F as r, O as s, P as t, m as u };
