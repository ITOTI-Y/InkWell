import { _ as e, f as t, h as n, i as r, l as i, m as a, o, p as s, r as c, s as l, t as u, y as d } from "./schemas-CTGEefgG.js";
import { a as f, o as p } from "./ids-Be_6qK7J.js";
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
var _ = n().min(1).max(128).refine((e) => e === e.trim(), "active_namespace must not have surrounding whitespace"), v = u([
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
]), S = u(["floating", "flush"]), C = a({
	width: i().int().min(640).max(2560),
	height: i().int().min(480).max(1600),
	maximized: r()
}), w = a({
	color_mode: u([
		"system",
		"light",
		"dark"
	]),
	mood: y.default("atelier"),
	radius: b.default("soft"),
	density: x.default("comfortable"),
	rail: S.default("floating"),
	inspector_width: i().int().min(240).max(720),
	inspector_collapsed: r(),
	optional_entry_enabled: r(),
	window_bounds: C.nullable().default(null)
}), T = o("kind", [
	a({ kind: l("current") }),
	a({
		kind: l("proxy_preset"),
		proxy_preset: n().trim().min(1).max(200),
		model: n().trim().min(1).max(200).nullable()
	}),
	a({
		kind: l("custom"),
		api_url: d({ protocol: /^https?$/u }).max(500),
		model: n().trim().min(1).max(200)
	})
]), E = t((e) => typeof e == "object" && e && "worldbook" in e && typeof e.worldbook == "string" ? {
	mode: "worldbook",
	worldbooks: [e.worldbook]
} : e, o("mode", [
	a({ mode: l("chat") }),
	a({ mode: l("off") }),
	a({
		mode: l("worldbook"),
		worldbooks: c(n().trim().min(1).max(200)).min(1).max(20)
	})
])), D = a({
	style: u(["strip", "default"]),
	max_panels: i().int().min(1).max(12),
	style_tags: n().max(2e3),
	no_text_tags: n().max(2e3),
	symbol_bubbles: r().default(!0)
}), O = {
	style: "strip",
	max_panels: 6,
	style_tags: "dynamic angle, cinematic lighting, depth of field, clean lineart",
	no_text_tags: "text, speech bubble, onomatopoeia, english text, watermark, signature",
	symbol_bubbles: !0
}, k = a({
	width: i().int().min(64).max(2048).multipleOf(64),
	height: i().int().min(64).max(2048).multipleOf(64)
}), A = a({
	id: n().trim().min(1).max(64),
	name: n().trim().min(1).max(60),
	sizes: c(k).min(1).max(16)
}), j = a({
	analysis: n().max(8e3).default(""),
	wardrobe: n().max(8e3).default(""),
	storyboard: n().max(8e3).default(""),
	slim: n().max(8e3).default("")
}), M = {
	analysis: "",
	wardrobe: "",
	storyboard: "",
	slim: ""
}, N = a({
	preset_source: u(["builtin", "sillytavern"]).default("sillytavern"),
	preset_name: n().trim().min(1).max(200),
	connection: T,
	max_chat_history: i().int().min(0).max(20),
	max_images_per_message: i().int().min(1).max(8),
	prompt_preset_id: f.nullable(),
	world_info: E.default({ mode: "chat" }),
	wardrobe_model: n().trim().min(1).max(200).nullable().default(null),
	analysis_guidance: n().max(2e3).default(""),
	wardrobe_guidance: n().max(2e3).default(""),
	strip: D.default(O),
	size_sets: c(A).max(20).default([]),
	size_set_id: n().trim().min(1).max(64).nullable().default(null),
	size_set_by_chat: s(n().min(1).max(300), n().trim().min(1).max(64).nullable()).default({}),
	structured_output: t((e) => e === "json_schema" ? "auto" : e, u(["auto", "tools"])).default("auto"),
	analysis_reasoning: u(["preset", "min"]).default("preset"),
	skip_thought: r().default(!0),
	inline_analysis: r().default(!1),
	story_max_scenes: i().int().min(1).max(12).default(6),
	opening_default_depth: i().int().min(0).max(99).default(4),
	analysis_timeout_ms: i().int().min(1e4).max(6e5).default(18e4),
	analysis_retry_attempts: i().int().min(1).max(5).default(3),
	analysis_retry_delay_ms: i().int().min(500).max(15e3).default(2e3),
	reference_vibe_strength: i().min(0).max(1).default(.6),
	reference_img2img_strength: i().min(0).max(1).default(.7),
	reference_composition_prompt: n().max(1e3).default(""),
	outfit_preview_composition_prompt: n().max(1e3).default(""),
	custom_prompt_templates: j.default(() => ({ ...M }))
}), P = a({
	source: n().trim().min(1).max(32),
	target: n().trim().min(1).max(128)
}), F = a({
	deepl_endpoint: u(["free", "pro"]),
	glossary: c(P).max(200)
}), I = "tavern_canvas:vocabulary:hf_token", L = u([
	"deepghs_site_tags",
	"amenorira_danbooru_zh",
	"wangjue520_danbooru_zh_dict",
	"newtextdoc1111_danbooru_csv",
	"custom_csv",
	"custom_jsonl",
	"inkwell_catalog"
]), R = a({
	tag_col: n().trim().min(1).max(64).optional(),
	zh_col: n().trim().min(1).max(64).optional(),
	category_col: n().trim().min(1).max(64).optional(),
	count_col: n().trim().min(1).max(64).optional(),
	aliases_col: n().trim().min(1).max(64).optional()
}), z = a({
	id: n().trim().min(1).max(128),
	name: n().trim().min(1).max(128),
	kind: L,
	url: d({ protocol: /^https$/u }).max(2048),
	enabled: r().default(!0),
	column_map: R.optional()
}), B = a({
	catalog_url: e([l(""), d({ protocol: /^https$/u }).max(2048)]),
	token_saved: r(),
	sources: c(z).max(20).default([])
}), V = a({
	no_recursion_books: c(n().trim().min(1).max(200)).max(100).default([]),
	slim_books: c(n().trim().min(1).max(200)).max(100).default([]),
	slim_guidance: n().max(2e3).default(""),
	slim_min_length: i().int().min(50).max(5e3).default(300),
	slim_max_ratio: i().min(.2).max(.95).default(.75),
	slim_concurrency: i().int().min(1).max(8).default(4)
}), H = a({
	schema_version: l(1),
	active_namespace: _,
	locale: u([
		"auto",
		"zh-CN",
		"en"
	]),
	credential_storage_mode: v,
	active_provider_profile_id: f.nullable(),
	global_concurrency: i().int().min(1).max(4),
	auto_generation_enabled: r(),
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
