import { i as e } from "./novelai_models-CXz0Nwhv.js";
import { i as t, r as n } from "./tag_normalizer-DnjuyPCy.js";
//#region src/modules/illustration/character_prompts.ts
function r(t) {
	if (t.provider_id !== "novelai" || t.action !== "generate" && t.action !== "img2img" && t.action !== "infill") return 0;
	let n = e(t.model_id)?.profile;
	return n === void 0 || n.family === "v3" ? 0 : n.max_characters;
}
var i = {
	girl: "girl",
	boy: "boy",
	other: "creature"
}, a = /^(?:source|target|mutual)#/u;
function o(e) {
	return e === void 0 ? "" : `${e.x < .2 ? "On the far left" : e.x < .4 ? "At center-left" : e.x < .6 ? "In the center" : e.x < .8 ? "At center-right" : "On the far right"}${e.y < .4 ? " in the background" : e.y > .6 ? " in the foreground" : ""}`;
}
function s(e) {
	let n = t(e.prompt).map((e) => e.trim().replace(a, "")).filter((e) => e !== ""), r = i[n[0]?.toLowerCase() ?? ""], s = (r === void 0 ? n : n.slice(1)).join(", "), c = `a ${r ?? "figure"}${s === "" ? "" : ` with ${s}`}`, l = o(e.center);
	return l === "" ? `${c.charAt(0).toUpperCase()}${c.slice(1)}.` : `${l} is ${c}.`;
}
function c(e, t, i = {}) {
	if (t.length === 0) return e;
	let a = r(e), o = t.slice(0, a), c = t.slice(a), l = i.comfyui_character_prompt_mode ?? "sentence", u = c.length === 0 ? e.prompt : e.provider_id === "comfyui" && l === "sentence" ? [e.prompt.trim(), ...c.map(s)].filter((e) => e !== "").join("\n") : n([e.prompt, ...c.map((e) => e.prompt)]);
	return o.length === 0 ? {
		...e,
		prompt: u
	} : {
		...e,
		prompt: u,
		characters: o.map((e) => ({
			prompt: e.prompt,
			...e.negative_prompt.trim() === "" ? {} : { negative_prompt: e.negative_prompt },
			...e.center === void 0 ? {} : { center: e.center }
		}))
	};
}
//#endregion
export { c as attach_character_prompts };
