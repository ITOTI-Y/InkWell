import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { i as t } from "./novelai_models-CXz0Nwhv.js";
import { t as n } from "./failure-S2VrEOWI.js";
//#region src/modules/novelai/novelai_request_defaults.ts
var r = /* @__PURE__ */ e({
	DEFAULT_NOVELAI_MODEL_ID: () => i,
	novelai_default_parameters: () => o
}), i = "nai-diffusion-5-full";
function a(e) {
	let r = t(e);
	if (r === null) throw new n("novelai_model_unknown", "Unknown NovelAI model", e);
	return r.profile;
}
function o(e) {
	let t = a(e);
	return {
		model_id: e,
		sampler: t.fixed_settings?.sampler ?? "k_euler_ancestral",
		width: 832,
		height: 1216,
		steps: t.fixed_settings?.steps ?? t.default_steps,
		scale: t.default_scale,
		cfg_rescale: 0,
		noise_schedule: "karras",
		quality_preset: "none",
		undesired_content_preset: t.fixed_settings?.undesired_content_preset ?? "none",
		smea: !1,
		dyn: !1,
		variety_plus: !1
	};
}
//#endregion
export { o as n, r, i as t };
