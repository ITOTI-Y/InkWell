import { h as e } from "./library_match-CUetapqY.js";
import { t } from "./failure-S2VrEOWI.js";
import { t as n } from "./model_json-B2EVqBvs.js";
import { OutfitSchema as r, clean_slots as i, slots_schema as a } from "./scene_update-BH7eTLO8.js";
//#region src/modules/wardrobe/outfit_from_image.ts
var o = {
	name: "tavern_canvas_outfit",
	value: {
		type: "object",
		properties: {
			name: { type: "string" },
			slots: a(e)
		},
		required: ["name", "slots"],
		additionalProperties: !1
	}
}, s = [
	"[Inkwell outfit from image]",
	"The attached image shows one character. Describe only the clothing and accessories it wears, as visual Danbooru-style English tags for an anime image model, sorted into these slots: full_body (dresses, jumpsuits, swimsuits), outerwear, top, bottom, legwear, footwear, headwear, accessories.",
	"Leave out the body, hair, eyes, expression, pose, and background. Give an empty list for a slot the image does not show, and give the outfit a short descriptive name.",
	"Reply with only a JSON object of the form {\"name\":\"...\",\"slots\":{...}}."
].join("\n");
function c(a) {
	for (let t of n(a, "slots")) {
		let n;
		try {
			n = JSON.parse(t);
		} catch {
			continue;
		}
		let a = r.safeParse(n);
		if (!a.success) continue;
		let o = i(a.data.slots, e);
		if (Object.keys(o).length > 0) return {
			name: a.data.name,
			slots: o
		};
	}
	throw new t("analysis_unparsable", `The model returned no outfit with clothing tags: ${a.slice(0, 200)}`);
}
//#endregion
export { s as OUTFIT_FROM_IMAGE_INPUT, o as OUTFIT_FROM_IMAGE_JSON_SCHEMA, c as parse_outfit_from_image };
