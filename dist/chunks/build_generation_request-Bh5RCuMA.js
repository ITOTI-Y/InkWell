import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { i as t, s as n, t as r } from "./sd_webui-dyVSW20S.js";
import { t as i } from "./failure-S2VrEOWI.js";
import { c as a, m as o, p as s, u as c } from "./workflow_mapping-Dm2n7ZOK.js";
import { n as l, t as u } from "./novelai_request_defaults-DmL7r69j.js";
//#region src/modules/generation/build_generation_request.ts
var d = /* @__PURE__ */ e({
	ComfyUiWorkflowMissingError: () => f,
	DEFAULT_GOOGLE_IMAGE_MODEL_ID: () => m,
	DEFAULT_OPENAI_IMAGE_MODEL_ID: () => p,
	build_generation_request: () => S,
	build_provider_request: () => C,
	compute_generation_anchor: () => x,
	map_size_to_google_aspect_ratio: () => _,
	map_size_to_openai_size: () => g
}), f = class extends i {
	constructor() {
		super("comfyui_workflow_missing", "The ComfyUI profile has no workflow"), this.name = "ComfyUiWorkflowMissingError";
	}
}, p = "gpt-image-1", m = "gemini-2.5-flash-image", h = [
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
function g(e) {
	let t = e.width / e.height;
	return t >= 1.15 ? "1536x1024" : t <= 1 / 1.15 ? "1024x1536" : "1024x1024";
}
function _(e) {
	let t = Math.log(e.width / e.height), n = "1:1", r = Infinity;
	for (let e of h) {
		let i = Math.abs(t - Math.log(e.ratio));
		i < r && (r = i, n = e.label);
	}
	return n;
}
function v(e, t) {
	let n = e?.trim() ?? "";
	return n.length > 0 ? n : t;
}
var y = "0123456789abcdef";
function b(e) {
	let t = "";
	for (let n of e) t += (y[n >> 4] ?? "0") + (y[n & 15] ?? "0");
	return t;
}
async function x(e) {
	let t = new TextEncoder().encode(`${e}:${Date.now().toString()}`), n = await crypto.subtle.digest("SHA-256", t);
	return b(new Uint8Array(n));
}
async function S(e, t) {
	return C(e, t, await x(t));
}
function C(e, i, d) {
	let h = {
		request_id: i,
		generation_anchor: d,
		prompt: e.positive_prompt,
		output_count: e.image_count,
		...e.negative_prompt.trim() ? { negative_prompt: e.negative_prompt } : {}
	};
	switch (e.provider_id) {
		case "sd_webui": {
			let t = r.parse(e.sd_webui_defaults ?? {});
			return {
				provider_id: "sd_webui",
				...h,
				mode: "txt2img",
				model_id: v(e.model_id, "default"),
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
			...h,
			...l(v(e.model_id, u)),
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
			let n = e.references.length > 0, r = t.parse(e.openai_defaults ?? {}), i = e.size === void 0 ? r.size : g(e.size);
			return {
				provider_id: "openai_image",
				...h,
				mode: n ? "edit" : "generate",
				model_id: v(e.model_id, p),
				size: i,
				quality: r.quality,
				background: r.background,
				output_format: r.output_format,
				...r.output_format !== "png" && r.compression !== void 0 ? { compression: r.compression } : {},
				input_asset_ids: n ? e.references.map((e) => e.asset_id) : []
			};
		}
		case "google_image": {
			let t = n.parse(e.google_defaults ?? {}), r = e.size === void 0 ? t.aspect_ratio : _(e.size);
			return {
				provider_id: "google_image",
				...h,
				model_id: v(e.model_id, m),
				reference_asset_ids: e.references.slice(0, 14).map((e) => e.asset_id),
				aspect_ratio: r,
				image_size: t.image_size,
				output_mime_type: t.output_mime_type
			};
		}
		case "comfyui": {
			let t = e.comfyui;
			if (t === void 0) throw new f();
			let { mapping: n } = t.mapped, r = c(n);
			if (r.length > 0) throw new a(r);
			let { negative_prompt: i, ...l } = h, u = s(t.mapped, t.defaults), d = o(t.mapped, t.defaults);
			return e.size !== void 0 && "width" in d && "height" in d && (d.width = e.size.width, d.height = e.size.height), {
				provider_id: "comfyui",
				...n.inputs.negative_prompt === void 0 || i === void 0 ? l : h,
				workflow_id: t.workflow_id,
				placeholder_values: d,
				input_asset_bindings: {},
				output_node_ids: [...n.output_node_ids],
				...u === void 0 ? {} : { loras: [...u] },
				...n.inputs.seed === void 0 ? {} : { seed: crypto.getRandomValues(/* @__PURE__ */ new Uint32Array(1))[0] ?? 0 }
			};
		}
	}
}
//#endregion
export { _ as n, g as r, d as t };
