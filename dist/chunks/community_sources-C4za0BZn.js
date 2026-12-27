import { h as e, l as t, r as n, t as r, u as i } from "./schemas-CTGEefgG.js";
import { s as a } from "./vocabulary-XNuaU8OP.js";
//#region ../../packages/vocabulary/src/import/import_source.ts
var o = a.omit({ record_id: !0 }), s = class extends Error {
	constructor(e) {
		super(e), this.name = "ImportSourceFormatError";
	}
};
function c(e) {
	return e instanceof Error ? e.message : String(e);
}
function l(e) {
	let t = [], n = [];
	return e.split(/\r?\n/u).forEach((e, r) => {
		let i = e.trim();
		if (i.length === 0) return;
		let a = r + 1, s;
		try {
			s = JSON.parse(i);
		} catch (e) {
			n.push({
				position: a,
				reason: `not valid JSON: ${c(e)}`
			});
			return;
		}
		let l = o.safeParse(s);
		if (!l.success) {
			n.push({
				position: a,
				reason: l.error.message
			});
			return;
		}
		t.push(l.data);
	}), {
		records: t,
		malformed: n
	};
}
var u = {
	format: "tavern_canvas_jsonl",
	parse_batch: l
}, d = i({
	id_index: t().int(),
	name: e()
}), f = i({
	id_index: t().int(),
	name: e(),
	subgroups: n(d).default([])
}), p = i({
	subgroup_id: t().int().optional(),
	text: e().optional(),
	desc: e().optional()
}), m = i({
	tag_groups: n(f),
	tag_tags: n(p)
}), h = "nsfw";
function g(e) {
	return e.tag_groups.length === 1 && e.tag_groups[0]?.subgroups.length === 0;
}
function _(e, t) {
	if (g(e)) return h;
	if (t !== void 0) return e.tag_groups.find((e) => e.subgroups.some((e) => e.id_index === t))?.name;
}
function v(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch (e) {
		throw new s(`legacy_v2 batch is not valid JSON: ${c(e)}`);
	}
	let n = m.safeParse(t);
	if (!n.success) throw new s(`legacy_v2 batch does not have the { tag_groups, tag_tags } shape: ${n.error.message}`);
	let r = n.data, i = [], a = [];
	return r.tag_tags.forEach((e, t) => {
		let n = t + 1, s = e.text?.trim();
		if (s === void 0 || s.length === 0) {
			a.push({
				position: n,
				reason: "missing or empty text"
			});
			return;
		}
		let c = _(r, e.subgroup_id), l = e.desc?.trim(), u = {
			tag: s,
			aliases: [],
			popularity: 0,
			...l !== void 0 && l.length > 0 ? { translation: l } : {},
			...c === void 0 ? {} : { category: c }
		}, d = o.safeParse(u);
		if (!d.success) {
			a.push({
				position: n,
				reason: d.error.message
			});
			return;
		}
		i.push(d.data);
	}), {
		records: i,
		malformed: a
	};
}
var y = {
	tavern_canvas_jsonl: u,
	legacy_v2: {
		format: "legacy_v2",
		parse_batch: v
	}
};
r([
	"community_csv",
	"community_jsonl",
	"deepghs_site_tags_csv",
	"amenorira_zh_csv",
	"tagcomplete_csv"
]);
var b = a.omit({ record_id: !0 }), x = {
	0: "general",
	1: "artist",
	2: "studio",
	3: "copyright",
	4: "character",
	5: "meta",
	6: "deprecated"
}, S = [
	"tag",
	"name",
	"en",
	"english",
	"tag_name",
	"danbooru_tag",
	"key"
], C = [
	"zh",
	"zh_cn",
	"cn_name",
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
], w = [
	"category",
	"cat",
	"type",
	"group",
	"tag_type",
	"分类"
], T = [
	"post_count",
	"count",
	"popularity",
	"freq",
	"frequency",
	"uses",
	"posts",
	"热度"
], E = [
	"aliases",
	"alias",
	"alt",
	"synonyms",
	"other_names",
	"别名"
], D = [
	"notes",
	"note",
	"description",
	"wiki",
	"remark",
	"备注"
], O = /* @__PURE__ */ new Set([
	"id",
	"is_deprecated",
	"created_at",
	"updated_at",
	...S,
	...C,
	...w,
	...T,
	...E,
	...D
]);
function k(e) {
	return e.charCodeAt(0) === 65279 ? e.slice(1) : e;
}
function A(e) {
	let t = k(e), n = [], r = [], i = "", a = !1, o = 0;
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
function j(e) {
	return e.trim().toLowerCase().replace(/\s+/gu, "_");
}
function M(e) {
	if (e.length === 0) return !1;
	let t = 0;
	for (let n of e) O.has(j(n)) && (t += 1);
	if (t >= 2 || e.length === 1 && t === 1) return !0;
	let n = j(e[0] ?? "");
	return S.includes(n) && e.length >= 2 && !/^\d+$/u.test((e[1] ?? "").trim());
}
function N(e) {
	return /[\u3400-\u9fff\uf900-\ufaff]/u.test(e);
}
function P(e, t) {
	if (e === void 0) return null;
	if (typeof e == "number") return Number.isInteger(e) && e >= 0 ? e : null;
	let n = e.trim();
	if (n.length === 0) return null;
	if (/^\d+$/u.test(n)) return Number.parseInt(n, 10);
	if (t === null) return null;
	let r = j(n), i = t.indexOf(r);
	return i >= 0 ? i : null;
}
function F(e, t) {
	for (let n of t) {
		let t = e.indexOf(n);
		if (t >= 0) return t;
	}
	return null;
}
function I(e, t) {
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
		} : N(n[1] ?? "") && t ? {
			tag: 0,
			category: 2,
			zh: 1,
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
function L(e, t, n, r) {
	let i = e === null ? null : e.map(j), a = i === null ? I(t, r) : {
		tag: F(i, S) ?? 0,
		zh: F(i, C),
		category: F(i, w),
		count: F(i, T),
		aliases: F(i, E),
		notes: F(i, D)
	};
	if (n === void 0) return a;
	let o = (e, t) => e === void 0 ? t : P(e, i);
	return {
		tag: o(n.tag_col, a.tag),
		zh: o(n.zh_col, a.zh),
		category: o(n.category_col, a.category),
		count: o(n.count_col, a.count),
		aliases: o(n.aliases_col, a.aliases),
		notes: o(n.notes_col, a.notes)
	};
}
function R(e) {
	if (typeof e == "number" && Number.isInteger(e)) return x[String(e)] ?? String(e);
	if (typeof e != "string") return;
	let t = e.trim();
	if (t.length !== 0) return (x[t] ?? t).slice(0, 64);
}
function z(e) {
	if (typeof e == "number" && Number.isFinite(e)) return Math.max(0, Math.floor(e));
	if (typeof e != "string") return 0;
	let t = e.trim().replace(/[,_\s]/gu, "");
	if (t.length === 0) return 0;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}
function B(e, t) {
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
function V(e) {
	if (typeof e.tag != "string") return {
		ok: !1,
		reason: "missing tag"
	};
	let t = e.tag.trim();
	if (t.length === 0 || t.length > 256) return {
		ok: !1,
		reason: "tag is empty or exceeds 256 characters"
	};
	let n = typeof e.translation == "string" && e.translation.trim().length > 0 ? e.translation.trim().slice(0, 512) : void 0, r = R(e.category), i = z(e.popularity), a = B(e.aliases, t), o = typeof e.description == "string" && e.description.trim().length > 0 ? e.description.trim().slice(0, 4096) : void 0, s = {
		tag: t,
		aliases: a,
		popularity: i,
		...n === void 0 ? {} : { translation: n },
		...r === void 0 ? {} : { category: r },
		...o === void 0 ? {} : { description: o }
	}, c = b.safeParse(s);
	return c.success ? {
		ok: !0,
		draft: c.data
	} : {
		ok: !1,
		reason: c.error.message
	};
}
function H(e, t) {
	if (!(t === null || t < 0 || t >= e.length)) return e[t];
}
function U(e, t) {
	if (t?.has_header !== void 0) return t.has_header;
	if (t !== void 0) {
		let n = e.map(j), r = [
			t.tag_col,
			t.zh_col,
			t.category_col,
			t.count_col,
			t.aliases_col,
			t.notes_col
		];
		for (let e of r) if (typeof e == "string" && e.trim().length > 0 && !/^\d+$/u.test(e.trim()) && n.includes(j(e))) return !0;
	}
	return M(e);
}
function W(e, t = {}) {
	let n = A(e);
	if (n.length === 0) return {
		records: [],
		malformed: []
	};
	let r = null, i = 0;
	if (t.header_columns !== void 0) r = t.header_columns, i = 0;
	else {
		let e = n[0] ?? [];
		U(e, t.column_mapping) && (r = e, i = 1);
	}
	let a = n.slice(i), o = L(r, a, t.column_mapping, t.preset_hint);
	if (o.tag === null) throw new s("Could not resolve a tag column for CSV vocabulary import");
	let c = [], l = [];
	for (let e = 0; e < a.length; e += 1) {
		let n = a[e];
		if (n === void 0) continue;
		let r = i + e + 1, s = V({
			tag: H(n, o.tag),
			translation: H(n, o.zh),
			category: H(n, o.category) ?? t.column_mapping?.default_category,
			popularity: H(n, o.count),
			aliases: H(n, o.aliases),
			description: H(n, o.notes)
		});
		if (!s.ok) {
			l.push({
				position: r,
				reason: s.reason
			});
			continue;
		}
		c.push(s.draft);
	}
	return {
		records: c,
		malformed: l
	};
}
function G(e, t, n) {
	if (typeof t == "string" && t.trim().length > 0) {
		if (t in e) return e[t];
		let n = j(t);
		for (let [t, r] of Object.entries(e)) if (j(t) === n) return r;
		return;
	}
	let r = /* @__PURE__ */ new Map();
	for (let [t, n] of Object.entries(e)) r.set(j(t), n);
	for (let e of n) if (r.has(e)) return r.get(e);
}
function K(e, t) {
	let n = [], r = [];
	return k(e).split(/\r?\n/u).forEach((e, i) => {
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
		let c = s, l = V({
			tag: G(c, t?.tag_col, S),
			translation: G(c, t?.zh_col, C),
			category: G(c, t?.category_col, w),
			popularity: G(c, t?.count_col, T),
			aliases: G(c, t?.aliases_col, E),
			description: G(c, t?.notes_col, D)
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
function q(e, t) {
	let n = k(e), r = n.indexOf("\n"), i = A(r === -1 ? n : n.slice(0, r))[0];
	return i === void 0 || !U(i, t) ? {
		has_header: !1,
		header_columns: void 0,
		body: n
	} : {
		has_header: !0,
		header_columns: i,
		body: r === -1 ? "" : n.slice(r + 1)
	};
}
function J(e, t = {}) {
	let n = t.max_rows ?? 10, r = A(e);
	if (r.length === 0) return {
		has_header: !1,
		columns: [],
		resolved_mapping: {
			tag_col: null,
			zh_col: null,
			category_col: null,
			count_col: null,
			aliases_col: null,
			notes_col: null
		},
		sample_rows: [],
		sample_records: [],
		malformed_count: 0
	};
	let i = r[0] ?? [], a = U(i, t.column_mapping), o = a ? i : null, s = (a ? r.slice(1) : r).slice(0, n), c = L(o, s, t.column_mapping, t.preset_hint), l = (e) => e === null ? null : o === null ? e : o[e] ?? e, u = o ?? i.map((e, t) => `col_${String(t)}`), d = [], f = 0;
	if (c.tag !== null) for (let e of s) {
		let t = V({
			tag: H(e, c.tag),
			translation: H(e, c.zh),
			category: H(e, c.category),
			popularity: H(e, c.count),
			aliases: H(e, c.aliases),
			description: H(e, c.notes)
		});
		t.ok ? d.push(t.draft) : f += 1;
	}
	return {
		has_header: a,
		columns: u,
		resolved_mapping: {
			tag_col: l(c.tag),
			zh_col: l(c.zh),
			category_col: l(c.category),
			count_col: l(c.count),
			aliases_col: l(c.aliases),
			notes_col: l(c.notes)
		},
		sample_rows: s,
		sample_records: d,
		malformed_count: f
	};
}
//#endregion
//#region ../../packages/vocabulary/src/import/community_sources.ts
var Y = Object.freeze([
	{
		id: "deepghs-site-tags",
		name: "deepghs/site_tags (Danbooru)",
		repo: "deepghs/site_tags",
		url: "https://huggingface.co/datasets/deepghs/site_tags/resolve/main/danbooru.donmai.us/tags.csv",
		format: "deepghs_site_tags_csv",
		language: "en",
		description: "Full Danbooru tag table with categories and post counts from deepghs/site_tags.",
		column_mapping: {
			tag_col: "name",
			category_col: "category",
			count_col: "post_count",
			has_header: !0
		}
	},
	{
		id: "amenorira-danbooru-zh",
		name: "ame-la/danbooru-tags-data-zh",
		repo: "ame-la/danbooru-tags-data-zh",
		url: "https://huggingface.co/datasets/ame-la/danbooru-tags-data-zh/resolve/main/tags/general.csv",
		additional_urls: [
			"character",
			"artist",
			"copyright",
			"meta"
		].map((e) => `https://huggingface.co/datasets/ame-la/danbooru-tags-data-zh/resolve/main/tags/${e}.csv`),
		format: "amenorira_zh_csv",
		language: "zh-CN",
		description: "Bilingual Danbooru tags with Chinese translations, aliases, counts, and notes.",
		column_mapping: {
			tag_col: "tag",
			category_col: "category",
			aliases_col: "aliases",
			zh_col: "zh",
			count_col: "count",
			notes_col: "notes",
			has_header: !0
		}
	},
	{
		id: "storyaura-character-tags",
		name: "StoryAura/Danbooru-Dataset-csv",
		repo: "StoryAura/Danbooru-Dataset-csv",
		url: "https://huggingface.co/datasets/StoryAura/Danbooru-Dataset-csv/resolve/main/danbooru_character_tags.csv",
		format: "community_csv",
		language: "en",
		description: "Character tags with alternative names, copyrights and post counts.",
		column_mapping: {
			tag_col: "character_tag",
			aliases_col: "other_names",
			count_col: "post_count",
			notes_col: "copyright",
			has_header: !0,
			default_category: "character"
		}
	},
	{
		id: "newtextdoc1111-danbooru-tag-csv",
		name: "newtextdoc1111/danbooru-tag-csv",
		repo: "newtextdoc1111/danbooru-tag-csv",
		url: "https://huggingface.co/datasets/newtextdoc1111/danbooru-tag-csv/resolve/main/danbooru_tags.csv",
		format: "tagcomplete_csv",
		language: "en",
		description: "Standard Danbooru tagcomplete CSV with categories, post counts, and aliases."
	}
]);
function X(e) {
	return Y.find((t) => t.id === e);
}
//#endregion
export { K as a, s as c, W as i, X as n, J as o, q as r, y as s, Y as t };
