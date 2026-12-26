import { c as e, f as t, g as n, m as r, n as i, o as a, p as o, r as s, t as c } from "./schemas-CDu7rfPW.js";
import { t as l } from "./ids-ChWWY-1b.js";
import { a as u, i as d, t as f } from "./common-IZ9FlzHn.js";
//#region ../../packages/contracts/src/providers/comfyui.ts
var p = n([
	r().max(4e3),
	e(),
	s()
]), m = t(d, p).check((e) => {
	Object.keys(e.value).length > 64 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "placeholder_values must contain at most 64 entries"
	});
}), h = t(d, l).check((e) => {
	Object.keys(e.value).length > 16 && e.issues.push({
		code: "custom",
		input: e.value,
		message: "input_asset_bindings must contain at most 16 entries"
	});
}), g = o({
	lora_name: r().trim().min(1).max(512),
	strength: e().min(-10).max(10)
}), _ = c(["sentence", "tags"]);
o({
	steps: e().int().min(1).max(200).optional(),
	cfg: e().min(0).max(100).optional(),
	sampler_name: r().trim().min(1).max(128).optional(),
	scheduler: r().trim().min(1).max(128).optional(),
	model: r().trim().min(1).max(512).optional(),
	text_encoder: r().trim().min(1).max(512).optional(),
	vae: r().trim().min(1).max(512).optional(),
	loras: i(g).max(64).optional(),
	character_prompt_mode: _.default("sentence")
});
var v = o({
	provider_id: a("comfyui"),
	...f,
	workflow_id: l,
	placeholder_values: m,
	input_asset_bindings: h,
	output_node_ids: i(d).min(1).max(16),
	seed: u.optional(),
	loras: i(g).max(64).optional()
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
