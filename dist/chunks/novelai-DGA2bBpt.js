import { h as e, i as t, l as n, m as r, o as i, r as a, s as o, t as s } from "./schemas-CTGEefgG.js";
import { t as c } from "./ids-Be_6qK7J.js";
import { a as l, i as u, t as d } from "./common-tcHNaaNo.js";
//#region ../../packages/contracts/src/providers/novelai.ts
var f = 3145728, p = 1048576, m = n().int().min(64).max(8192).multipleOf(64), h = n().min(0).max(1), g = s([
	"k_euler",
	"k_euler_ancestral",
	"k_dpmpp_2s_ancestral",
	"k_dpmpp_2m_sde",
	"k_dpmpp_2m",
	"k_dpmpp_sde",
	"ddim_v3"
]), _ = s([
	"native",
	"karras",
	"exponential",
	"polyexponential"
]), v = s([
	"heavy",
	"light",
	"human_focus",
	"furry_focus",
	"none"
]), y = s([
	"standard",
	"light",
	"none"
]), b = r({
	prompt: e().trim().min(1).max(4e3),
	negative_prompt: e().trim().max(4e3).optional(),
	center: r({
		x: h,
		y: h
	}).optional()
}), x = e().min(1).max(4e7).regex(/^[A-Za-z0-9+/]+={0,2}$/u), S = r({
	asset_id: c,
	strength: n().min(-1).max(1),
	information_extracted: h,
	encoding: x.optional()
}), C = r({
	asset_id: c,
	description: s([
		"character",
		"style",
		"costume",
		"character_and_style"
	]),
	strength: h,
	fidelity: h,
	information_extracted: h
}), w = {
	...d,
	provider_id: o("novelai"),
	model_id: u,
	sampler: g,
	width: m,
	height: m,
	steps: n().int().min(1).max(50),
	scale: n().min(0).max(10),
	cfg_rescale: h,
	noise_schedule: _,
	seed: l.optional(),
	quality_preset: y,
	undesired_content_preset: v,
	smea: t(),
	dyn: t(),
	variety_plus: t(),
	characters: a(b).max(32).optional(),
	vibe_references: a(S).max(16).optional(),
	normalize_vibe_strengths: t().optional(),
	character_references: a(C).max(16).optional()
};
function T(e) {
	e.value.width * e.value.height > 3145728 && e.issues.push({
		code: "custom",
		input: e.value,
		message: `width × height must not exceed ${String(f)} pixels`,
		path: ["width"]
	});
}
var E = r({
	...w,
	action: o("generate")
}).check(T), D = r({
	...w,
	action: o("img2img"),
	image_asset_id: c,
	strength: h,
	noise: h
}).check(T), O = r({
	...w,
	action: o("infill"),
	image_asset_id: c,
	mask_asset_id: c,
	inpaint_strength: h
}).check(T), k = r({
	...d,
	provider_id: o("novelai"),
	action: o("upscale"),
	image_asset_id: c,
	output_count: o(1)
}), A = s([
	"neutral",
	"happy",
	"sad",
	"angry",
	"scared",
	"surprised",
	"tired",
	"excited",
	"nervous",
	"thinking",
	"confused",
	"shy",
	"disgusted",
	"smug",
	"bored",
	"laughing",
	"irritated",
	"aroused",
	"embarrassed",
	"worried",
	"love",
	"determined",
	"hurt",
	"playful"
]), j = s([
	"bg-removal",
	"declutter",
	"declutter-keep-bubbles",
	"lineart",
	"sketch",
	"colorize",
	"emotion"
]), M = r({
	...d,
	provider_id: o("novelai"),
	action: o("augment"),
	tool: j,
	image_asset_id: c,
	width: n().int().min(64).max(8192),
	height: n().int().min(64).max(8192),
	tool_prompt: e().trim().max(1e3).optional(),
	emotion: A.optional(),
	defry: n().int().min(0).max(5).optional(),
	output_count: o(1)
}).check((e) => {
	T(e);
	let { tool: t, emotion: n, defry: r, tool_prompt: i } = e.value;
	t === "emotion" && n === void 0 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "the emotion tool requires an emotion",
		path: ["emotion"]
	}), t !== "emotion" && n !== void 0 && e.issues.push({
		code: "custom",
		input: n,
		message: "emotion only applies to the emotion tool",
		path: ["emotion"]
	}), t !== "colorize" && t !== "emotion" && (r !== void 0 || i !== void 0) && e.issues.push({
		code: "custom",
		input: e.value,
		message: "tool_prompt and defry only apply to the colorize and emotion tools",
		path: ["tool"]
	});
}), N = i("action", [
	E,
	D,
	O,
	k,
	M
]);
function P(e) {
	return e.action !== "infill" && (e.character_references?.length ?? 0) === 0;
}
function F(e) {
	return e.action === "generate" || e.action === "img2img" || e.action === "infill";
}
//#endregion
export { N as a, P as c, _ as i, p as n, g as o, m as r, F as s, f as t };
