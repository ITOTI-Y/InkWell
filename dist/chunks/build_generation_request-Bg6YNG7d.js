import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { i as t, s as n, t as r } from "./sd_webui-dyVSW20S.js";
import { c as i, m as a, p as o, u as s } from "./workflow_mapping-CpOi09jJ.js";
import { n as c, t as l } from "./novelai_request_defaults-DmJSc0ed.js";
//#region src/modules/generation/build_generation_request.ts
var u = /* @__PURE__ */ e({
	ComfyUiWorkflowMissingError: () => d,
	DEFAULT_GOOGLE_IMAGE_MODEL_ID: () => p,
	DEFAULT_OPENAI_IMAGE_MODEL_ID: () => f,
	build_generation_request: () => x,
	build_provider_request: () => S,
	compute_generation_anchor: () => b,
	map_size_to_google_aspect_ratio: () => g,
	map_size_to_openai_size: () => h
}), d = class extends Error {
	constructor() {
		super("The ComfyUI profile has no workflow; choose one in Settings > Providers"), this.name = "ComfyUiWorkflowMissingError";
	}
}, f = "gpt-image-1", p = "gemini-2.5-flash-image", m = [
	{
		label: "1:1",
		ratio: 1
	},
	{
		label: "2:3",
		ratio: 2 / 3
	},
	{
		label: "3:2",
		ratio: 3 / 2
	},
	{
		label: "3:4",
		ratio: 3 / 4
	},
	{
		label: "4:3",
		ratio: 4 / 3
	},
	{
		label: "4:5",
		ratio: 4 / 5
	},
	{
		label: "5:4",
		ratio: 5 / 4
	},
	{
		label: "9:16",
		ratio: 9 / 16
	},
	{
		label: "16:9",
		ratio: 16 / 9
	},
	{
		label: "21:9",
		ratio: 21 / 9
	}
];
function h(e) {
	let t = e.width / e.height;
	return t >= 1.15 ? "1536x1024" : t <= 1 / 1.15 ? "1024x1536" : "1024x1024";
}
function g(e) {
	let t = Math.log(e.width / e.height), n = "1:1", r = Infinity;
	for (let e of m) {
		let i = Math.abs(t - Math.log(e.ratio));
		i < r && (r = i, n = e.label);
	}
	return n;
}
function _(e, t) {
	let n = e?.trim() ?? "";
	return n.length > 0 ? n : t;
}
var v = "0123456789abcdef";
function y(e) {
	let t = "";
	for (let n of e) t += (v[n >> 4] ?? "0") + (v[n & 15] ?? "0");
	return t;
}
async function b(e) {
	let t = new TextEncoder().encode(`${e}:${Date.now().toString()}`), n = await crypto.subtle.digest("SHA-256", t);
	return y(new Uint8Array(n));
}
async function x(e, t) {
	return S(e, t, await b(t));
}
function S(e, u, m) {
	let v = {
		request_id: u,
		generation_anchor: m,
		prompt: e.positive_prompt,
		output_count: e.image_count,
		...e.negative_prompt.trim() ? { negative_prompt: e.negative_prompt } : {}
	};
	switch (e.provider_id) {
		case "sd_webui": {
			let t = r.parse(e.sd_webui_defaults ?? {});
			return {
				provider_id: "sd_webui",
				...v,
				mode: "txt2img",
				model_id: _(e.model_id, "default"),
				sampler: t.sampler,
				scheduler: t.scheduler,
				width: e.size?.width ?? t.width,
				height: e.size?.height ?? t.height,
				steps: t.steps,
				cfg_scale: t.cfg_scale,
				...t.vae_id === void 0 ? {} : { vae_id: t.vae_id },
				...t.hires_fix === void 0 ? {} : { hires_fix: t.hires_fix },
				...t.adetailer === void 0 || t.adetailer.length === 0 ? {} : { adetailer: [...t.adetailer] },
				...t.lora_tokens === void 0 || t.lora_tokens.length === 0 ? {} : { lora_tokens: [...t.lora_tokens] }
			};
		}
		case "novelai": return {
			provider_id: "novelai",
			action: "generate",
			...v,
			...c(_(e.model_id, l)),
			...e.size === void 0 ? {} : {
				width: e.size.width,
				height: e.size.height
			},
			...e.references.length > 0 ? { vibe_references: e.references.slice(0, 16).map((e) => ({
				asset_id: e.asset_id,
				strength: .6,
				information_extracted: 1
			})) } : {}
		};
		case "openai_image": {
			let n = e.references.length > 0, r = t.parse(e.openai_defaults ?? {}), i = e.size === void 0 ? r.size : h(e.size);
			return {
				provider_id: "openai_image",
				...v,
				mode: n ? "edit" : "generate",
				model_id: _(e.model_id, f),
				size: i,
				quality: r.quality,
				background: r.background,
				output_format: r.output_format,
				...r.output_format !== "png" && r.compression !== void 0 ? { compression: r.compression } : {},
				input_asset_ids: n ? e.references.map((e) => e.asset_id) : []
			};
		}
		case "google_image": {
			let t = n.parse(e.google_defaults ?? {}), r = e.size === void 0 ? t.aspect_ratio : g(e.size);
			return {
				provider_id: "google_image",
				...v,
				model_id: _(e.model_id, p),
				reference_asset_ids: e.references.slice(0, 14).map((e) => e.asset_id),
				aspect_ratio: r,
				image_size: t.image_size,
				output_mime_type: t.output_mime_type
			};
		}
		case "comfyui": {
			let t = e.comfyui;
			if (t === void 0) throw new d();
			let { mapping: n } = t.mapped, r = s(n);
			if (r.length > 0) throw new i(r);
			let { negative_prompt: c, ...l } = v, u = o(t.mapped, t.defaults), f = a(t.mapped, t.defaults);
			return e.size !== void 0 && "width" in f && "height" in f && (f.width = e.size.width, f.height = e.size.height), {
				provider_id: "comfyui",
				...n.inputs.negative_prompt === void 0 || c === void 0 ? l : v,
				workflow_id: t.workflow_id,
				placeholder_values: f,
				input_asset_bindings: {},
				output_node_ids: [...n.output_node_ids],
				...u === void 0 ? {} : { loras: [...u] },
				...n.inputs.seed === void 0 ? {} : { seed: crypto.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0] ?? 0 }
			};
		}
	}
}
//#endregion
export { g as n, h as r, u as t };
