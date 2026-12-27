import { _ as e, h as t, i as n, l as r, m as i, p as a, r as o, s, t as c } from "./schemas-CTGEefgG.js";
import { t as l } from "./ids-Be_6qK7J.js";
import { a as u, i as d, t as f } from "./common-tcHNaaNo.js";
//#region ../../packages/contracts/src/providers/comfyui.ts
var p = e([
	t().max(4e3),
	r(),
	n()
]), m = a(d, p).check((e) => {
	Object.keys(e.value).length > 64 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "placeholder_values must contain at most 64 entries"
	});
}), h = a(d, l).check((e) => {
	Object.keys(e.value).length > 16 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "input_asset_bindings must contain at most 16 entries"
	});
}), g = i({
	lora_name: t().trim().min(1).max(512),
	strength: r().min(-10).max(10)
}), _ = c(["sentence", "tags"]);
i({
	steps: r().int().min(1).max(200).optional(),
	cfg: r().min(0).max(100).optional(),
	sampler_name: t().trim().min(1).max(128).optional(),
	scheduler: t().trim().min(1).max(128).optional(),
	model: t().trim().min(1).max(512).optional(),
	text_encoder: t().trim().min(1).max(512).optional(),
	vae: t().trim().min(1).max(512).optional(),
	loras: o(g).max(64).optional(),
	character_prompt_mode: _.default("sentence")
});
var v = i({
	provider_id: s("comfyui"),
	...f,
	workflow_id: l,
	placeholder_values: m,
	input_asset_bindings: h,
	output_node_ids: o(d).min(1).max(16),
	seed: u.optional(),
	loras: o(g).max(64).optional()
}).check((e) => {
	new Set(e.value.output_node_ids).size !== e.value.output_node_ids.length && e.issues.push({
		code: "custom",
		input: e.value.output_node_ids,
		message: "output_node_ids must not contain duplicates",
		path: ["output_node_ids"]
	});
});
//#endregion
export { v as n, g as t };
