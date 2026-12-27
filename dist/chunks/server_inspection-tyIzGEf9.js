import { c as e, n as t, p as n, r } from "./schemas-CDu7rfPW.js";
import { a as i } from "./ids-ChWWY-1b.js";
import { i as a, o, r as s, t as c } from "./novelai-D2_Z-NOl.js";
import { a as l } from "./settings-BWADi-uM.js";
//#region ../../packages/contracts/src/providers/novelai_defaults.ts
var u = n({
	width: s,
	height: s,
	steps: e().int().min(1).max(50),
	scale: e().min(0).max(10),
	cfg_rescale: e().min(0).max(1),
	sampler: o,
	noise_schedule: a,
	smea: r(),
	dyn: r(),
	variety_plus: r(),
	vibe_asset_ids: t(i).max(16)
}).check((e) => {
	e.value.width * e.value.height > 3145728 && e.issues.push({
		code: "custom",
		input: e.value,
		message: `width × height must not exceed ${String(c)} pixels`,
		path: ["width"]
	});
});
function d(e, t) {
	let n = [];
	t.vibe_asset_ids.length > 0 && e.vibe_transfer === "unsupported" && n.push("vibe_transfer"), (t.smea || t.dyn) && !e.smea && n.push("smea"), t.cfg_rescale > 0 && !e.cfg_rescale && n.push("cfg_rescale"), t.variety_plus && e.variety_sigma === null && n.push("variety_plus");
	let r = e.fixed_settings;
	return r !== null && (t.sampler !== r.sampler && n.push("sampler"), t.steps !== r.steps && n.push("steps")), n;
}
//#endregion
//#region ../../packages/vocabulary/src/import/community_sources.ts
var f = Object.freeze([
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
function p(e) {
	return f.find((t) => t.id === e);
}
//#endregion
//#region src/transport/http_origin.ts
function m(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		throw TypeError("Endpoint must be an HTTP or HTTPS origin");
	}
	if (t.protocol !== "http:" && t.protocol !== "https:" || t.username.length > 0 || t.password.length > 0 || t.pathname !== "/" || t.search.length > 0 || t.hash.length > 0) throw TypeError("Endpoint must be an HTTP or HTTPS origin");
	return l.parse(t.origin);
}
//#endregion
//#region src/modules/comfyui/server_inspection.ts
var h = [
	"sampler_name",
	"scheduler",
	"model",
	"text_encoder",
	"vae"
];
function g(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function _(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "string") ? e : null;
}
function v(e, t) {
	let n = g(e) ? e.input : null;
	if (!g(n)) return null;
	for (let e of [n.required, n.optional]) {
		let n = g(e) ? e[t] : void 0;
		if (!Array.isArray(n)) continue;
		let r = n[0], i = n[1], a = _(r);
		if (a !== null) return a;
		if (r === "COMBO" && g(i)) return _(i.options);
	}
	return null;
}
async function y(e, t) {
	let n = await e("/system_stats"), r = g(n) ? n.system : null, i = g(r) ? r.comfyui_version : null, a = typeof i == "string" ? i : null, o = {
		sampler_name: [],
		scheduler: [],
		model: [],
		text_encoder: [],
		vae: []
	}, s = _(await e("/models/loras")) ?? [];
	if (t === null) return {
		version: a,
		options: o,
		lora_names: s,
		missing_node_types: [],
		missing_values: []
	};
	let c = [...new Set(Object.values(t.workflow).map((e) => e.class_type))], l = new Map(await Promise.all(c.map(async (t) => {
		let n = await e(`/object_info/${encodeURIComponent(t)}`);
		return [t, g(n) ? n[t] : void 0];
	}))), u = [];
	for (let [e, n] of Object.entries(t.workflow)) for (let [t, r] of Object.entries(n.inputs)) {
		if (typeof r != "string") continue;
		let i = v(l.get(n.class_type), t);
		i !== null && !i.includes(r) && u.push({
			node_id: e,
			class_type: n.class_type,
			property: t,
			value: r
		});
	}
	for (let e of h) {
		let n = t.mapping.inputs[e], r = n === void 0 ? void 0 : t.workflow[n.node_id];
		n !== void 0 && r !== void 0 && (o[e] = v(l.get(r.class_type), n.property) ?? []);
	}
	return {
		version: a,
		options: o,
		lora_names: s,
		missing_node_types: c.filter((e) => l.get(e) === void 0),
		missing_values: u
	};
}
function b(e, t, n) {
	let r = [], i = e.missing_values.filter((e) => h.every((r) => {
		let i = t.mapping.inputs[r];
		return (n[r] ?? "") === "" || i?.node_id !== e.node_id || i.property !== e.property;
	}));
	for (let i of h) {
		let a = n[i] ?? "", o = t.mapping.inputs[i], s = o === void 0 ? void 0 : t.workflow[o.node_id], c = e.options[i];
		a !== "" && o !== void 0 && s !== void 0 && c.length !== 0 && (c.includes(a) || r.push({
			node_id: o.node_id,
			class_type: s.class_type,
			property: o.property,
			value: a
		}));
	}
	return [...i, ...r];
}
//#endregion
export { f as a, d as c, m as i, y as n, p as o, b as r, u as s, h as t };
