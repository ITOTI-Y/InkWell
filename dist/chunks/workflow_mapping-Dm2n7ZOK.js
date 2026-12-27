import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { c as t, m as n, n as r, p as i, t as a, u as o } from "./schemas-CDu7rfPW.js";
import { t as s } from "./comfyui-m2Ea-IJl.js";
import { t as c } from "./failure-S2VrEOWI.js";
//#region src/modules/comfyui/workflow_mapping.ts
var l = /* @__PURE__ */ e({
	ComfyUiDefaultsSchema: () => z,
	DEFAULT_TARGETS: () => B,
	NODE_MAP_FIELD: () => M,
	REQUIRED_TARGETS: () => F,
	WORKFLOW_JSON_FIELD: () => j,
	WORKFLOW_TARGETS: () => u,
	WorkflowFormatError: () => h,
	WorkflowMappingError: () => L,
	WorkflowMappingSchema: () => m,
	detect_workflow_mapping: () => E,
	missing_required: () => I,
	parse_workflow: () => _,
	read_mapped_workflow: () => P,
	request_loras: () => W,
	request_placeholder_values: () => U,
	target_value_type: () => f,
	to_adapter_workflow: () => R,
	workflow_input_choices: () => O,
	workflow_model_input_choices: () => A,
	workflow_output_choices: () => k,
	workflow_value: () => H
}), u = [
	"prompt",
	"negative_prompt",
	"seed",
	"output_count",
	"width",
	"height",
	"steps",
	"cfg",
	"sampler_name",
	"scheduler",
	"model",
	"text_encoder",
	"vae"
], d = /* @__PURE__ */ new Set([
	"prompt",
	"negative_prompt",
	"sampler_name",
	"scheduler",
	"model",
	"text_encoder",
	"vae"
]);
function f(e) {
	return d.has(e) ? "string" : "number";
}
var p = i({
	node_id: n().min(1).max(128),
	property: n().min(1).max(128)
}), m = i({
	inputs: o(a(u), p),
	output_node_ids: r(n().min(1).max(128)).max(16),
	lora_model: p.optional()
}), h = class extends c {
	reason;
	constructor(e) {
		super(e === "not_json" ? "workflow_not_json" : "workflow_not_api_format", e === "not_json" ? "The workflow is not valid JSON" : "The workflow is not in ComfyUI API format"), this.reason = e, this.name = "WorkflowFormatError";
	}
};
function g(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function _(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		throw new h("not_json");
	}
	if (!g(t) || Object.keys(t).length === 0) throw new h("not_api_format");
	for (let e of Object.values(t)) if (!g(e) || typeof e.class_type != "string" || !g(e.inputs)) throw new h("not_api_format");
	return t;
}
function v(e) {
	if (!Array.isArray(e) || e.length !== 2) return null;
	let t = e[0];
	return typeof t == "string" || typeof t == "number" ? String(t) : null;
}
var y = 8;
function b(e, t, n, r, i = 0) {
	let a = e[t];
	if (a === void 0 || i > y) return null;
	for (let o of n) {
		let s = a.inputs[o];
		if (typeof s === r) return {
			node_id: t,
			property: o
		};
		let c = v(s);
		if (c !== null) {
			let t = b(e, c, n, r, i + 1);
			if (t !== null) return t;
		}
	}
	return null;
}
var x = [
	"text",
	"prompt",
	"string",
	"value",
	"conditioning"
], S = [
	"unet_name",
	"ckpt_name",
	"model_name",
	"model"
], C = ["clip_name", "clip"], w = ["vae_name", "vae"];
function T(e) {
	return v(e.inputs.images) !== null && /save|preview/iu.test(e.class_type);
}
function E(e) {
	let t = {}, n = (e, n) => {
		n !== null && (t[e] = n);
	}, r = Object.keys(e).find((t) => {
		let n = e[t]?.inputs ?? {};
		return v(n.positive) !== null && v(n.negative) !== null;
	}), i;
	if (r !== void 0) {
		let t = e[r]?.inputs ?? {};
		v(t.model) !== null && (i = {
			node_id: r,
			property: "model"
		});
		let a = v(t.positive);
		a !== null && n("text_encoder", b(e, a, C, "string"));
		let o = (n, r, i) => {
			let a = v(t[n]);
			return a === null ? null : b(e, a, r, i);
		};
		n("prompt", o("positive", x, "string")), n("negative_prompt", o("negative", x, "string")), n("seed", b(e, r, [
			"seed",
			"noise_seed",
			"value"
		], "number")), n("steps", b(e, r, ["steps", "value"], "number")), n("cfg", b(e, r, ["cfg", "value"], "number")), n("sampler_name", b(e, r, ["sampler_name"], "string")), n("scheduler", b(e, r, ["scheduler"], "string")), n("width", o("latent_image", ["width", "value"], "number")), n("height", o("latent_image", ["height", "value"], "number")), n("output_count", o("latent_image", ["batch_size", "value"], "number")), n("model", o("model", S, "string"));
	}
	let a = Object.keys(e).find((t) => {
		let n = e[t];
		return n !== void 0 && T(n);
	}), o = a === void 0 ? null : v(e[a]?.inputs.images);
	return o !== null && n("vae", b(e, o, w, "string")), {
		inputs: t,
		output_node_ids: a === void 0 ? [] : [a],
		...i === void 0 ? {} : { lora_model: i }
	};
}
function D(e, t) {
	let n = t._meta?.title;
	return `#${e} ${typeof n == "string" && n !== "" ? n : t.class_type}`;
}
function O(e) {
	return Object.entries(e).flatMap(([e, t]) => Object.entries(t.inputs).flatMap(([n, r]) => typeof r == "string" || typeof r == "number" ? [{
		node_id: e,
		property: n,
		title: D(e, t),
		type: typeof r == "string" ? "string" : "number"
	}] : []));
}
function k(e) {
	return Object.entries(e).flatMap(([e, t]) => v(t.inputs.images) === null ? [] : [{
		node_id: e,
		title: D(e, t)
	}]);
}
function A(e) {
	return Object.entries(e).flatMap(([e, t]) => v(t.inputs.model) === null ? [] : [{
		node_id: e,
		property: "model",
		title: D(e, t)
	}]);
}
var j = "workflow_json", M = "node_map";
function N(e, t, n) {
	return typeof e[n.node_id]?.inputs[n.property] === f(t);
}
function P(e) {
	let t = e[j], n = _(typeof t == "string" ? t : ""), r = e[M], i = null;
	if (typeof r == "string") try {
		i = JSON.parse(r);
	} catch {
		i = null;
	}
	let a = m.safeParse(i);
	if (!a.success) return {
		workflow: n,
		mapping: E(n)
	};
	let o = {};
	for (let e of u) {
		let t = a.data.inputs[e];
		t !== void 0 && N(n, e, t) && (o[e] = t);
	}
	let s = a.data.lora_model;
	return {
		workflow: n,
		mapping: {
			inputs: o,
			output_node_ids: a.data.output_node_ids.filter((e) => e in n),
			...s !== void 0 && v(n[s.node_id]?.inputs[s.property]) !== null ? { lora_model: s } : {}
		}
	};
}
var F = ["prompt", "output_count"];
function I(e) {
	return [...F.filter((t) => e.inputs[t] === void 0), ...e.output_node_ids.length === 0 ? ["output"] : []];
}
var L = class extends c {
	missing;
	constructor(e) {
		super("comfyui_mapping_missing", "The ComfyUI workflow has no mapping", e.join(", ")), this.missing = e, this.name = "WorkflowMappingError";
	}
};
function R(e, t) {
	let { mapping: n } = t, r = I(n), i = n.inputs.prompt, a = n.inputs.output_count;
	if (r.length > 0 || i === void 0 || a === void 0) throw new L(r);
	let o = structuredClone(t.workflow), s = n.inputs.negative_prompt;
	if (s !== void 0) {
		let e = o[s.node_id];
		e !== void 0 && (e.inputs[s.property] = "");
	}
	let c = {};
	for (let e of u) {
		let t = n.inputs[e];
		t !== void 0 && e !== "prompt" && e !== "negative_prompt" && e !== "seed" && e !== "output_count" && (c[e] = {
			...t,
			value_type: f(e)
		});
	}
	return {
		workflow_id: e,
		workflow: o,
		bindings: {
			prompt: i,
			...s === void 0 ? {} : { negative_prompt: s },
			...n.inputs.seed === void 0 ? {} : { seed: n.inputs.seed },
			output_count: a,
			...n.lora_model === void 0 ? {} : { lora_model: n.lora_model },
			placeholders: c,
			input_assets: {}
		}
	};
}
var z = i({
	steps: t().int().min(1).max(200).optional(),
	cfg: t().min(0).max(100).optional(),
	sampler_name: n().trim().min(1).max(128).optional(),
	scheduler: n().trim().min(1).max(128).optional(),
	model: n().trim().min(1).max(512).optional(),
	text_encoder: n().trim().min(1).max(512).optional(),
	vae: n().trim().min(1).max(512).optional(),
	loras: r(s).max(64).optional(),
	character_prompt_mode: a(["sentence", "tags"]).optional()
}), B = [
	"steps",
	"cfg",
	"sampler_name",
	"scheduler",
	"model",
	"text_encoder",
	"vae"
];
function V(e, t) {
	if (t === void 0) return null;
	let n = e[t.node_id]?.inputs[t.property];
	return typeof n == "string" || typeof n == "number" ? n : null;
}
function H(e, t) {
	return V(e.workflow, e.mapping.inputs[t]);
}
function U(e, t) {
	let n = {};
	for (let t of ["width", "height"]) {
		let r = H(e, t);
		typeof r == "number" && (n[t] = r);
	}
	for (let r of B) {
		let i = t[r];
		i !== void 0 && e.mapping.inputs[r] !== void 0 && (n[r] = i);
	}
	return n;
}
function W(e, t) {
	return e.mapping.lora_model === void 0 ? void 0 : t.loras ?? [];
}
//#endregion
export { O as _, j as a, k as b, L as c, _ as d, P as f, R as g, f as h, F as i, E as l, U as m, B as n, u as o, W as p, M as r, h as s, z as t, I as u, l as v, H as x, A as y };
