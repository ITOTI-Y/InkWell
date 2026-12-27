import { t as e, u as t } from "./schemas-CTGEefgG.js";
import { h as n, m as r } from "./library_match-Bg-4HeCl.js";
import { t as i } from "./failure-S2VrEOWI.js";
import { t as a } from "./model_json-B2EVqBvs.js";
import { OutfitSchema as o, clean_slots as s, slot_record as c, slots_schema as l } from "./scene_update-DqT90mP5.js";
//#region src/modules/wardrobe/character_from_image.ts
var u = {
	name: "tavern_canvas_character",
	value: {
		type: "object",
		properties: {
			subject: {
				type: "string",
				enum: [
					"girl",
					"boy",
					"other"
				]
			},
			appearance: l(r),
			outfit: {
				type: "object",
				properties: {
					name: { type: "string" },
					slots: l(n)
				},
				required: ["name", "slots"],
				additionalProperties: !1
			}
		},
		required: [
			"subject",
			"appearance",
			"outfit"
		],
		additionalProperties: !1
	}
}, d = [
	"[Inkwell character from image]",
	"The attached image shows one character. Describe how they look as visual Danbooru-style English tags for an anime image model.",
	"- subject: girl for a woman or girl, boy for a man or boy, other only for a character without a gender, such as a creature or a machine",
	"- appearance: tags per slot: character: when the character comes from an existing anime, manga or game, its Danbooru character tag, such as hatsune_miku or rem_(re:zero), followed by the Danbooru copyright tag of the work, such as vocaloid; only when the image clearly shows that character; an empty list for an original character; age, body, skin, hair (length, color, style), eyes (color, shape), makeup, expression, features (species traits such as pointy ears, scars, tattoos)",
	"- outfit: the clothing and accessories worn, sorted into these slots: full_body (dresses, jumpsuits, swimsuits), outerwear, top, bottom, legwear, footwear, headwear, accessories; give the outfit a short descriptive name",
	"Leave out the pose, the background and the art style. Give an empty list for a slot the image does not show; never write placeholders such as unknown or none.",
	"Reply with only a JSON object of the form {\"subject\":\"...\",\"appearance\":{...},\"outfit\":{\"name\":\"...\",\"slots\":{...}}}."
].join("\n"), f = t({
	subject: e([
		"girl",
		"boy",
		"other"
	]).catch("other"),
	appearance: c(r).catch({}),
	outfit: o.nullable().catch(null)
});
function p(e) {
	for (let t of a(e, "appearance")) {
		let e;
		try {
			e = JSON.parse(t);
		} catch {
			continue;
		}
		let i = f.safeParse(e);
		if (!i.success) continue;
		let a = s(i.data.appearance, r), o = s(i.data.outfit?.slots ?? null, n), c = i.data.outfit === null || Object.keys(o).length === 0 ? null : {
			name: i.data.outfit.name,
			slots: o
		};
		if (Object.keys(a).length > 0 || c !== null) return {
			subject: i.data.subject,
			appearance: a,
			outfit: c
		};
	}
	throw new i("analysis_unparsable", `The model returned no character tags: ${e.slice(0, 200)}`);
}
//#endregion
export { d as CHARACTER_FROM_IMAGE_INPUT, u as CHARACTER_FROM_IMAGE_JSON_SCHEMA, p as parse_character_from_image };
