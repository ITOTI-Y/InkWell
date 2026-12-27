import { i as e } from "./novelai_models-CXz0Nwhv.js";
import { r as t } from "./tag_normalizer-DnjuyPCy.js";
import "./default_prompt_templates-TiUvwNYz.js";
//#region src/modules/illustration/character_assets.ts
var n = 16, r = 16;
function i(e, r, i) {
	if (e.provider_id !== "sd_webui" && e.provider_id !== "comfyui") return e;
	let a = new Set(r.map((e) => e.id)), o = i.filter((e) => a.has(e.character_id) && e.file_name !== "");
	if (o.length === 0) return e;
	let s = o.map((e) => e.trigger_words.replaceAll("，", ","));
	if (e.provider_id === "comfyui") {
		if (e.loras === void 0) return e;
		let n = new Set(e.loras.map((e) => e.lora_name));
		return {
			...e,
			prompt: t([e.prompt, ...s]),
			loras: [...e.loras, ...o.filter((e) => !n.has(e.file_name)).map((e) => ({
				lora_name: e.file_name,
				strength: e.weight
			}))].slice(0, 64)
		};
	}
	let c = [...e.lora_tokens ?? [], ...o.map((e) => ({
		lora_id: e.file_name,
		weight: e.weight
	}))].slice(0, n);
	return {
		...e,
		prompt: t([e.prompt, ...s]),
		lora_tokens: c
	};
}
async function a(e, t) {
	return e.image_sha256 !== void 0 && t.store_reference_blob !== void 0 ? t.store_reference_blob(e.image_sha256) : t.store_reference(e.image);
}
async function o(t, n, i, o = {}) {
	if (t.provider_id !== "novelai" || t.action !== "generate") return t;
	let s = e(t.model_id)?.profile;
	if (s === void 0) return t;
	let c = o.vibe_strength ?? .6, l = o.img2img_strength ?? .7, u = (e) => n.flatMap((t) => t.reference?.mode === e ? [t.reference] : []), d = s.character_reference ? u("precise").slice(0, 1) : [], f = d.length === 0 && s.vibe_transfer !== "unsupported" ? u("vibe") : [], p = u("img2img")[0], m = await Promise.all(d.map(async (e) => ({
		asset_id: await a(e, i),
		description: "character",
		strength: e.precise_strength ?? 1,
		fidelity: e.precise_fidelity ?? 1,
		information_extracted: 1
	}))), h = [...d.length === 0 ? t.vibe_references ?? [] : [], ...await Promise.all(f.map(async (e) => ({
		asset_id: await a(e, i),
		strength: e.vibe_strength ?? c,
		information_extracted: e.information_extracted ?? 1
	})))].slice(0, r), { vibe_references: g, ..._ } = t, v = {
		..._,
		...h.length > 0 ? { vibe_references: h } : {},
		...m.length > 0 ? { character_references: m } : {}
	};
	return p === void 0 ? v : {
		...v,
		action: "img2img",
		image_asset_id: await a(p, i),
		strength: p.img2img_strength ?? l,
		noise: p.img2img_noise ?? 0
	};
}
//#endregion
export { i as attach_character_loras, o as attach_character_references };
