import { f as e, l as t, m as n, n as r, r as i, t as a } from "./schemas-CDu7rfPW.js";
import { a as o, c as s, g as c, h as l, i as u, m as d, o as f, u as p } from "./library_match-CUetapqY.js";
import { t as m } from "./failure-S2VrEOWI.js";
import { t as h } from "./model_json-B2EVqBvs.js";
//#region src/modules/wardrobe/scene_update.ts
var g = {
	type: "array",
	items: { type: "string" }
};
function _(e) {
	return {
		type: "object",
		properties: Object.fromEntries(e.map((e) => [e, g])),
		required: [...e],
		additionalProperties: !1
	};
}
function v(e) {
	return { anyOf: [e, { type: "null" }] };
}
var y = {
	type: "object",
	properties: {
		name: { type: "string" },
		slots: _(l)
	},
	required: ["name", "slots"],
	additionalProperties: !1
}, b = {
	type: "array",
	items: {
		type: "object",
		properties: {
			ref: { type: ["string", "null"] },
			name: { type: "string" },
			new_character: v({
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
					aliases: g,
					appearance: _(d),
					outfit: y
				},
				required: [
					"subject",
					"aliases",
					"appearance",
					"outfit"
				],
				additionalProperties: !1
			}),
			appearance_additions: v(_(d)),
			subject: {
				type: ["string", "null"],
				enum: [
					"girl",
					"boy",
					null
				]
			},
			wearing_changed: { type: "boolean" },
			outfit_id: { type: ["string", "null"] },
			new_outfit: v(y),
			overrides: {
				type: "array",
				items: {
					type: "object",
					properties: {
						slot: {
							type: "string",
							enum: [...l]
						},
						tags: g,
						removed: { type: "boolean" }
					},
					required: [
						"slot",
						"tags",
						"removed"
					],
					additionalProperties: !1
				}
			},
			conditions: g
		},
		required: [
			"ref",
			"name",
			"new_character",
			"appearance_additions",
			"subject",
			"wearing_changed",
			"outfit_id",
			"new_outfit",
			"overrides",
			"conditions"
		],
		additionalProperties: !1
	}
};
function x(e) {
	return {
		name: "tavern_canvas_wardrobe",
		value: {
			type: "object",
			properties: {
				characters: b,
				initial_outfits: {
					type: "object",
					properties: Object.fromEntries(e.map((e) => [e, y])),
					required: [...e],
					additionalProperties: !1
				}
			},
			required: ["characters", "initial_outfits"],
			additionalProperties: !1
		}
	};
}
var S = r(n()).catch([]);
function C(e) {
	return t(Object.fromEntries(e.map((e) => [e, S.default([])])));
}
var w = t({
	name: n().trim().min(1).max(120),
	slots: C(l)
}), T = t({
	ref: n().nullable().catch(null),
	name: n().trim().min(1).max(120),
	new_character: t({
		subject: a([
			"girl",
			"boy",
			"other"
		]).catch("other"),
		aliases: S.default([]),
		appearance: C(d).default({}),
		outfit: w.nullable().catch(null)
	}).nullable().catch(null),
	appearance_additions: C(d).nullable().catch(null),
	subject: a(["girl", "boy"]).nullable().catch(null),
	wearing_changed: i().catch(!1),
	outfit_id: n().nullable().catch(null),
	new_outfit: w.nullable().catch(null),
	overrides: r(t({
		slot: c,
		tags: S.default([]),
		removed: i()
	})).catch([]),
	conditions: S.default([])
}), E = t({
	characters: r(T).max(32),
	initial_outfits: e(n(), w.nullable().catch(null)).catch({})
}), D = class extends m {
	constructor(e) {
		super("analysis_unparsable", `The wardrobe reply contains no characters JSON object: ${e.slice(0, 200)}`), this.name = "SceneUpdateParseError";
	}
};
function O(e) {
	for (let t of h(e, "characters")) {
		let e;
		try {
			e = JSON.parse(t);
		} catch {
			continue;
		}
		let n = E.safeParse(e);
		if (n.success) return n.data;
	}
	throw new D(e);
}
function k(e, t, n) {
	let r = s(e, t, n.outfits), i = n.outfits.find((e) => e.id === r.outfit_id), a = d.filter((t) => e.appearance[t].length === 0 && !e.locked_fields.includes(t));
	return [
		`- id ${e.id}: ${e.name}`,
		e.aliases.length > 0 ? `, also called ${e.aliases.join(" / ")}` : "",
		i === void 0 ? "; outfit not yet known" : `; wears outfit ${i.id} (${i.name}): ${p(f(r, n.outfits))}`,
		r.conditions.length > 0 ? `; conditions now: ${p(r.conditions)}` : "",
		a.length > 0 ? `; appearance slots still empty: ${a.join(", ")}` : "",
		e.subject === "other" ? "; subject not yet known" : ""
	].join("");
}
function A(e, t, n) {
	return n.characters.filter((r) => s(r, t, n.outfits).outfit_id === null && [r.name, ...r.aliases].some((t) => u(e, t)));
}
function j(e, t, n) {
	let r = new Map(n.characters.map((e) => [e.id, e.name])), i = A(e.reply, t, n);
	return [
		"[Inkwell wardrobe update]",
		"Track what each named character wears across the story. Read the story since the last update and return one entry for every named character who appears in it or is clearly present, with their state at the end of the latest reply. Skip unnamed people.",
		...e.viewer === null ? [] : [`"You" in the story is ${e.viewer}, the user's character: give ${e.viewer} an entry like any other named character. What "you" wear, take off or suffer belongs to ${e.viewer}.`],
		"A clothing change or condition belongs only to the character it physically happens to; never move one character's change onto another.",
		"- ref: the id listed for this exact character below, also when the story uses a shorter or fuller form of the listed name, or null for a named character not listed; never another character's id",
		"- name: the name as written in the story",
		"- new_character: only when ref is null: subject (see Subject), aliases (other names used for them), appearance tags per slot taken from what the story states, and outfit: what they wear now (see Outfit choice); otherwise null",
		"- appearance_additions: for a known character, tags for the appearance slots listed as still empty, only when the reply states them, or for the character slot when you recognise the character from an existing work; otherwise null",
		"- subject: for a known character whose subject is not yet known, girl or boy when the story shows it; otherwise null",
		"Subject: girl for a woman or girl, boy for a man or boy, judged from pronouns such as 他 / 她 or he / she, how others address them, the name and the description. other only for a character without a gender, such as a creature or a machine.",
		"- wearing_changed: true only when the story changes what the character wears; describing clothing they already wear is no change; when false outfit_id, new_outfit and overrides are ignored",
		"- outfit_id: the known outfit now worn, chosen whenever the clothing broadly matches one of this character's outfits, with overrides for the parts that differ; null with new_outfit filled only for clothing unlike every known outfit",
		"- overrides: only the slots of that outfit the story now changes, with the new tags, or removed true when taken off; changes listed for the character under Known characters are kept unless you change that slot again; an empty tag list with removed false puts the outfit's own tags back",
		"- conditions: always the complete list of visible passing states of this character's clothing or body at the end of the latest reply, such as wet clothes, torn sleeve, bandaged arm or messy hair: keep the ones listed under Known characters that still hold, add new ones and leave out those that have ended; moods, actions and illness are not conditions",
		"Recheck every listed condition against the story. Short-lived ones such as wet clothes, wet hair, sweat, dirt or messy hair end once the characters move to another place or time passes, unless the story says they last; wounds, bandages and damaged clothing stay until the story changes them.",
		...e.since === null ? [] : [`Since the last update the story moved from ${e.since.from} to ${e.since.to}.`],
		"All tags are visual Danbooru-style English tags for an anime image model. Leave a slot out, or give it an empty list, when the story does not state it; never write placeholders such as unknown or none. Appearance slots: character, age, body, skin, hair, eyes, makeup, expression, features (species traits such as pointy ears belong in features). Character: when the character comes from an existing anime, manga or game, its Danbooru character tag, such as hatsune_miku or rem_(re:zero), followed by the Danbooru copyright tag of the work, such as vocaloid; judge from the name, the story and the character description; an empty list for an original character. Outfit slots: full_body, outerwear, top, bottom, legwear, footwear, headwear, accessories.",
		"initial_outfits: one entry per id listed under Outfits needed, giving what that character wears now (see Outfit choice); an empty object when none are listed.",
		"Outfit choice: take the clothing from the story, else from the character description; when neither states it, choose plausible clothing for the character's role, the setting and the era. Fill at least the top and bottom, or full_body, and give the outfit a short descriptive name.",
		"Reply with only a JSON object of the form {\"characters\":[...],\"initial_outfits\":{...}}. Use an empty array when no named character appears.",
		"",
		...i.length === 0 ? [] : [
			"Outfits needed (decide each one now; empty slots are not an answer):",
			...i.map((e) => `- id ${e.id}: ${e.name}`),
			""
		],
		"Known characters:",
		...n.characters.length === 0 ? ["(none)"] : n.characters.map((e) => k(e, t, n)),
		"",
		"Known outfits:",
		...n.outfits.length === 0 ? ["(none)"] : n.outfits.map((e) => {
			let t = e.character_id === null ? null : r.get(e.character_id);
			return `- id ${e.id}: ${e.name}${t == null ? "" : ` (${t})`}: ${p(l.flatMap((t) => e.slots[t]))}`;
		}),
		"",
		...e.earlier.length === 0 ? [] : [
			"Earlier messages since the last update, oldest first (apply their changes too):",
			...e.earlier.map((e) => `${e.name}: ${e.text}`),
			""
		],
		...e.user_message === null ? [] : [
			"Latest user message:",
			e.user_message,
			""
		],
		...e.reply_shown_above ? ["Latest reply: the numbered paragraphs above."] : ["Latest reply:", e.reply]
	].join("\n");
}
var M = /* @__PURE__ */ new Set([
	"unknown",
	"none",
	"n/a",
	"null",
	"unspecified"
]);
function N(e) {
	return [...new Set(e.map((e) => e.trim()).filter((e) => e !== "" && !M.has(e.toLowerCase())))];
}
function P(e, t) {
	let n = {};
	for (let r of t) {
		let t = N(e?.[r] ?? []);
		t.length > 0 && (n[r] = t);
	}
	return n;
}
function F(e, t) {
	return [e.name, ...e.aliases].some((e) => u(t, e) && u(e, t));
}
function I(e, t) {
	return [e.name, ...e.aliases].some((e) => u(t, e) || u(e, t));
}
function L(e, t) {
	let n = t.find((t) => t.id === e.ref);
	return n !== void 0 && I(n, e.name) ? n : t.find((t) => F(t, e.name));
}
function R(e) {
	return l.map((t) => [...new Set((e[t] ?? []).map((e) => e.toLowerCase()))].sort().join(",")).join("|");
}
function z(e, t, n, r) {
	let i = new Map(t.map((e) => [e.character_id, e])), a = [], s = [], c = [], u = (e) => n.outfits.some((t) => t.id === e) || s.some((t) => t.id === e), f = (e, t) => {
		let i = P(e.slots, l);
		if (Object.keys(i).length === 0) return null;
		let a = R(i), o = [...n.outfits, ...s].find((e) => e.character_id === t && R(e.slots) === a);
		if (o !== void 0) return o.id;
		let c = r();
		return s.push({
			id: c,
			name: e.name,
			character_id: t,
			slots: i
		}), c;
	};
	for (let t of e.characters) {
		let e = L(t, n.characters), s;
		if (e !== void 0) {
			s = e.id;
			let n = d.filter((t) => e.appearance[t].length === 0 && !e.locked_fields.includes(t)), r = P(t.appearance_additions, n), i = e.subject === "other" ? t.subject : null;
			(Object.keys(r).length > 0 || i !== null) && c.push({
				character_id: s,
				slots: r,
				subject: i
			});
		} else {
			let e = t.new_character ?? {
				subject: "other",
				aliases: [],
				appearance: t.appearance_additions ?? {}
			};
			s = r(), a.push({
				id: s,
				name: t.name,
				aliases: e.aliases.filter((e) => e.trim() !== t.name),
				subject: e.subject,
				appearance: P(e.appearance, d),
				default_outfit_id: null
			});
		}
		let p = i.get(s) ?? (e === void 0 ? {
			character_id: s,
			outfit_id: null,
			overrides: {},
			conditions: []
		} : o(e, n.outfits)), m = p.outfit_id === null ? t.new_outfit ?? t.new_character?.outfit ?? null : null, h = N(t.conditions);
		if (!t.wearing_changed) {
			let e = m === null ? null : f(m, s);
			i.set(s, {
				...p,
				...e === null ? {} : { outfit_id: e },
				conditions: h
			});
			continue;
		}
		let g = u(t.outfit_id) ? t.outfit_id : p.outfit_id, _ = e !== void 0 && !i.has(s) && p.outfit_id !== null ? null : t.new_outfit ?? m;
		_ !== null && (g = f(_, s) ?? g);
		let v = new Map(g === p.outfit_id ? l.flatMap((e) => {
			let t = p.overrides[e];
			return t === void 0 ? [] : [[e, t === "removed" ? t : [...t]]];
		}) : []);
		for (let e of t.overrides) {
			let t = N(e.tags);
			e.removed ? v.set(e.slot, "removed") : t.length > 0 ? v.set(e.slot, t) : v.delete(e.slot);
		}
		i.set(s, {
			character_id: s,
			outfit_id: g,
			overrides: Object.fromEntries(v),
			conditions: h
		});
	}
	for (let [t, r] of Object.entries(e.initial_outfits)) {
		let e = n.characters.find((e) => e.id === t);
		if (e === void 0 || r === null) continue;
		let a = i.get(t) ?? o(e, n.outfits), s = a.outfit_id === null ? f(r, t) : null;
		s !== null && i.set(t, {
			...a,
			outfit_id: s
		});
	}
	let p = new Map(s.map((e) => [e.character_id, e.id]));
	return {
		wearing: [...i.values()],
		new_characters: a.map((e) => ({
			...e,
			default_outfit_id: p.get(e.id) ?? null
		})),
		new_outfits: s,
		appearance_additions: c
	};
}
//#endregion
export { w as OutfitSchema, D as SceneUpdateParseError, z as apply_scene_update, j as build_scene_update_input, A as characters_needing_outfit, P as clean_slots, O as parse_scene_update, x as scene_update_json_schema, C as slot_record, _ as slots_schema };
