import { a as e, c as t, d as n, f as r, g as i, m as a, n as o, o as s, p as c, r as l, t as u, v as d } from "./schemas-CDu7rfPW.js";
import { a as f, o as p } from "./ids-ChWWY-1b.js";
//#region ../../packages/contracts/src/settings.ts
var m = d().check((e) => {
	if (!URL.canParse(e.value)) return;
	let t = new URL(e.value);
	(t.protocol !== "http:" && t.protocol !== "https:" || t.origin !== e.value) && e.issues.push({
		code: "custom",
		input: e.value,
		message: "Expected a normalized HTTP or HTTPS origin"
	});
}), h = "analysis_api_key";
function g(e) {
	return p.parse(`tavern_canvas:${e}:${h}`);
}
var _ = a().min(1).max(128).refine((e) => e === e.trim(), "active_namespace must not have surrounding whitespace"), v = u([
	"browser_device",
	"host",
	"browser_encrypted"
]), y = u([
	"atelier",
	"mist",
	"sage"
]), b = u([
	"soft",
	"plush",
	"crisp"
]), x = u([
	"comfortable",
	"compact",
	"spacious"
]), S = u(["floating", "flush"]), C = c({
	width: t().int().min(640).max(2560),
	height: t().int().min(480).max(1600),
	maximized: l()
}), w = c({
	color_mode: u([
		"system",
		"light",
		"dark"
	]),
	mood: y.default("atelier"),
	radius: b.default("soft"),
	density: x.default("comfortable"),
	rail: S.default("floating"),
	inspector_width: t().int().min(240).max(720),
	inspector_collapsed: l(),
	optional_entry_enabled: l(),
	window_bounds: C.nullable().default(null)
}), T = e("kind", [
	c({ kind: s("current") }),
	c({
		kind: s("proxy_preset"),
		proxy_preset: a().trim().min(1).max(200),
		model: a().trim().min(1).max(200).nullable()
	}),
	c({
		kind: s("custom"),
		api_url: d({ protocol: /^https?$/u }).max(500),
		model: a().trim().min(1).max(200)
	})
]), E = n((e) => typeof e == "object" && e && "worldbook" in e && typeof e.worldbook == "string" ? {
	mode: "worldbook",
	worldbooks: [e.worldbook]
} : e, e("mode", [
	c({ mode: s("chat") }),
	c({ mode: s("off") }),
	c({
		mode: s("worldbook"),
		worldbooks: o(a().trim().min(1).max(200)).min(1).max(20)
	})
])), D = c({
	style: u(["strip", "default"]),
	max_panels: t().int().min(1).max(12),
	style_tags: a().max(2e3),
	no_text_tags: a().max(2e3),
	symbol_bubbles: l().default(!0)
}), O = {
	style: "strip",
	max_panels: 6,
	style_tags: "dynamic angle, cinematic lighting, depth of field, clean lineart",
	no_text_tags: "text, speech bubble, onomatopoeia, english text, watermark, signature",
	symbol_bubbles: !0
}, k = c({
	width: t().int().min(64).max(2048).multipleOf(64),
	height: t().int().min(64).max(2048).multipleOf(64)
}), A = c({
	id: a().trim().min(1).max(64),
	name: a().trim().min(1).max(60),
	sizes: o(k).min(1).max(16)
}), j = c({
	analysis: a().max(8e3).default(""),
	wardrobe: a().max(8e3).default(""),
	storyboard: a().max(8e3).default(""),
	slim: a().max(8e3).default("")
}), M = {
	analysis: "",
	wardrobe: "",
	storyboard: "",
	slim: ""
}, N = c({
	preset_source: u(["builtin", "sillytavern"]).default("sillytavern"),
	preset_name: a().trim().min(1).max(200),
	connection: T,
	max_chat_history: t().int().min(0).max(20),
	max_images_per_message: t().int().min(1).max(8),
	prompt_preset_id: f.nullable(),
	world_info: E.default({ mode: "chat" }),
	wardrobe_model: a().trim().min(1).max(200).nullable().default(null),
	analysis_guidance: a().max(2e3).default(""),
	wardrobe_guidance: a().max(2e3).default(""),
	strip: D.default(O),
	size_sets: o(A).max(20).default([]),
	size_set_id: a().trim().min(1).max(64).nullable().default(null),
	size_set_by_chat: r(a().min(1).max(300), a().trim().min(1).max(64).nullable()).default({}),
	structured_output: n((e) => e === "json_schema" ? "auto" : e, u(["auto", "tools"])).default("auto"),
	analysis_reasoning: u(["preset", "min"]).default("preset"),
	skip_thought: l().default(!0),
	inline_analysis: l().default(!1),
	story_max_scenes: t().int().min(1).max(12).default(6),
	opening_default_depth: t().int().min(0).max(99).default(4),
	analysis_timeout_ms: t().int().min(1e4).max(6e5).default(18e4),
	analysis_retry_attempts: t().int().min(1).max(5).default(3),
	analysis_retry_delay_ms: t().int().min(500).max(15e3).default(2e3),
	reference_vibe_strength: t().min(0).max(1).default(.6),
	reference_img2img_strength: t().min(0).max(1).default(.7),
	reference_composition_prompt: a().max(1e3).default(""),
	outfit_preview_composition_prompt: a().max(1e3).default(""),
	custom_prompt_templates: j.default(() => ({ ...M }))
}), P = c({
	source: a().trim().min(1).max(32),
	target: a().trim().min(1).max(128)
}), F = c({
	deepl_endpoint: u(["free", "pro"]),
	glossary: o(P).max(200)
}), I = "tavern_canvas:vocabulary:hf_token", L = u([
	"deepghs_site_tags",
	"amenorira_danbooru_zh",
	"wangjue520_danbooru_zh_dict",
	"newtextdoc1111_danbooru_csv",
	"custom_csv",
	"custom_jsonl",
	"inkwell_catalog"
]), R = c({
	tag_col: a().trim().min(1).max(64).optional(),
	zh_col: a().trim().min(1).max(64).optional(),
	category_col: a().trim().min(1).max(64).optional(),
	count_col: a().trim().min(1).max(64).optional(),
	aliases_col: a().trim().min(1).max(64).optional()
}), z = c({
	id: a().trim().min(1).max(128),
	name: a().trim().min(1).max(128),
	kind: L,
	url: d({ protocol: /^https$/u }).max(2048),
	enabled: l().default(!0),
	column_map: R.optional()
}), B = c({
	catalog_url: i([s(""), d({ protocol: /^https$/u }).max(2048)]),
	token_saved: l(),
	sources: o(z).max(20).default([])
}), V = c({
	no_recursion_books: o(a().trim().min(1).max(200)).max(100).default([]),
	slim_books: o(a().trim().min(1).max(200)).max(100).default([]),
	slim_guidance: a().max(2e3).default(""),
	slim_min_length: t().int().min(50).max(5e3).default(300),
	slim_max_ratio: t().min(.2).max(.95).default(.75),
	slim_concurrency: t().int().min(1).max(8).default(4)
}), H = c({
	schema_version: s(1),
	active_namespace: _,
	locale: u([
		"auto",
		"zh-CN",
		"en"
	]),
	credential_storage_mode: v,
	active_provider_profile_id: f.nullable(),
	global_concurrency: t().int().min(1).max(4),
	auto_generation_enabled: l(),
	vocabulary_remote: B,
	illustration: N,
	translation: F,
	world_info_overrides: V.default(() => ({
		no_recursion_books: [],
		slim_books: [],
		slim_guidance: "",
		slim_min_length: 300,
		slim_max_ratio: .75,
		slim_concurrency: 4
	})),
	ui: w
});
//#endregion
export { m as a, F as c, V as d, g as f, N as i, I as l, M as n, H as o, O as r, w as s, v as t, B as u };
