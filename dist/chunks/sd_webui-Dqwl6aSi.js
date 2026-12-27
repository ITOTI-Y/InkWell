import { h as e, l as t, m as n, r, s as i, t as a } from "./schemas-CTGEefgG.js";
import { t as o } from "./ids-Be_6qK7J.js";
import { a as s, i as c, r as l, t as u } from "./common-tcHNaaNo.js";
//#region ../../packages/contracts/src/providers/google_image.ts
var d = [
	"gemini-2.5-flash-image",
	"gemini-3-pro-image-preview",
	"gemini-3-pro-image",
	"gemini-3.1-flash-image"
], f = e().trim().min(1).max(200), p = a([
	"1:1",
	"2:3",
	"3:2",
	"3:4",
	"4:3",
	"4:5",
	"5:4",
	"9:16",
	"16:9",
	"21:9"
]), m = a([
	"1K",
	"2K",
	"4K"
]), h = a([
	"image/png",
	"image/jpeg",
	"image/webp"
]), g = n({
	aspect_ratio: p.default("1:1"),
	image_size: m.default("1K"),
	output_mime_type: h.default("image/png")
}), _ = n({
	provider_id: i("google_image"),
	...u,
	model_id: f,
	reference_asset_ids: r(o).max(14),
	aspect_ratio: p,
	image_size: m,
	output_mime_type: h
}), v = [
	"gpt-image-1",
	"gpt-image-1-mini",
	"gpt-image-1.5",
	"gpt-image-2",
	"gpt-image-2-2026-04-21",
	"chatgpt-image-latest"
], y = e().trim().min(1).max(200), b = a([
	"auto",
	"1024x1024",
	"1536x1024",
	"1024x1536"
]), x = a([
	"auto",
	"low",
	"medium",
	"high"
]), S = a([
	"auto",
	"opaque",
	"transparent"
]), C = a([
	"png",
	"jpeg",
	"webp"
]), w = n({
	size: b.default("auto"),
	quality: x.default("auto"),
	background: S.default("auto"),
	output_format: C.default("png"),
	compression: t().int().min(0).max(100).optional()
}).check((e) => {
	e.value.output_format === "png" && e.value.compression !== void 0 && e.issues.push({
		code: "custom",
		input: e.value.compression,
		message: "compression applies only to jpeg and webp output",
		path: ["compression"]
	});
}), T = n({
	provider_id: i("openai_image"),
	...u,
	mode: a(["generate", "edit"]),
	model_id: y,
	size: b,
	quality: x,
	background: S,
	output_format: C,
	compression: t().int().min(0).max(100).optional(),
	input_asset_ids: r(o).max(16),
	mask_asset_id: o.optional()
}).check((e) => {
	e.value.mode === "edit" && e.value.input_asset_ids.length === 0 && e.issues.push({
		code: "custom",
		input: e.value.input_asset_ids,
		message: "edit mode requires at least one input asset",
		path: ["input_asset_ids"]
	}), e.value.mode === "generate" && e.value.input_asset_ids.length > 0 && e.issues.push({
		code: "custom",
		input: e.value.input_asset_ids,
		message: "generate mode does not accept input assets",
		path: ["input_asset_ids"]
	}), e.value.mode === "generate" && e.value.mask_asset_id !== void 0 && e.issues.push({
		code: "custom",
		input: e.value.mask_asset_id,
		message: "generate mode does not accept a mask asset",
		path: ["mask_asset_id"]
	}), e.value.output_format === "png" && e.value.compression !== void 0 && e.issues.push({
		code: "custom",
		input: e.value.compression,
		message: "compression applies only to jpeg and webp output",
		path: ["compression"]
	});
}), E = n({
	scale: t().min(1).max(4),
	upscaler_id: c,
	steps: t().int().min(1).max(150),
	denoise_strength: t().min(0).max(1)
}), D = n({
	model_id: c,
	prompt: e().trim().max(4e3).optional(),
	negative_prompt: e().trim().max(4e3).optional(),
	confidence: t().min(0).max(1).optional(),
	mask_blur: t().int().min(0).max(64).optional(),
	denoise_strength: t().min(0).max(1).optional()
}), O = n({
	asset_id: o,
	model_id: c,
	module: c,
	weight: t().min(0).max(2),
	guidance_start: t().min(0).max(1),
	guidance_end: t().min(0).max(1),
	control_mode: a([
		"balanced",
		"prompt",
		"control"
	]).optional(),
	resize_mode: a([
		"resize",
		"crop_and_resize",
		"resize_and_fill"
	]).optional()
}).check((e) => {
	e.value.guidance_start > e.value.guidance_end && e.issues.push({
		code: "custom",
		input: e.value,
		message: "guidance_start must not exceed guidance_end",
		path: ["guidance_start"]
	});
}), k = n({
	lora_id: c,
	weight: t().min(-2).max(2)
}), A = n({
	width: l.default(1024),
	height: l.default(1024),
	sampler: c.default("DPM++ 2M"),
	scheduler: c.default("Automatic"),
	steps: t().int().min(1).max(150).default(28),
	cfg_scale: t().min(0).max(30).default(7),
	vae_id: c.optional(),
	denoise_strength: t().min(0).max(1).default(.7),
	hires_fix: E.optional(),
	adetailer: r(D).max(4).optional(),
	lora_tokens: r(k).max(16).optional()
}), j = n({
	provider_id: i("sd_webui"),
	...u,
	mode: a(["txt2img", "img2img"]),
	model_id: c,
	vae_id: c.optional(),
	sampler: c,
	scheduler: c,
	width: l,
	height: l,
	steps: t().int().min(1).max(150),
	cfg_scale: t().min(0).max(30),
	seed: s.optional(),
	input_asset_id: o.optional(),
	denoise_strength: t().min(0).max(1).optional(),
	hires_fix: E.optional(),
	adetailer: r(D).max(4).optional(),
	controlnet: r(O).max(4).optional(),
	lora_tokens: r(k).max(16).optional()
}).check((e) => {
	let t = e.value.mode === "img2img";
	t && e.value.hires_fix !== void 0 && e.issues.push({
		code: "custom",
		input: e.value.hires_fix,
		message: "img2img does not accept hires_fix",
		path: ["hires_fix"]
	}), t && e.value.input_asset_id === void 0 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "img2img requires input_asset_id",
		path: ["input_asset_id"]
	}), t && e.value.denoise_strength === void 0 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "img2img requires denoise_strength",
		path: ["denoise_strength"]
	}), !t && e.value.input_asset_id !== void 0 && e.issues.push({
		code: "custom",
		input: e.value.input_asset_id,
		message: "txt2img does not accept input_asset_id",
		path: ["input_asset_id"]
	}), !t && e.value.denoise_strength !== void 0 && e.issues.push({
		code: "custom",
		input: e.value.denoise_strength,
		message: "txt2img does not accept denoise_strength",
		path: ["denoise_strength"]
	});
});
//#endregion
export { T as a, _ as c, w as i, j as n, d as o, v as r, g as s, A as t };
