import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { _ as t, h as n, l as r, r as i, t as a, u as o, v as s } from "./schemas-CTGEefgG.js";
import { m as c, n as l, r as u } from "./library_match-Bg-4HeCl.js";
import { a as d, n as ee, o as te, r as ne, t as re } from "./analysis-CbEMhTxi.js";
import { t as ie } from "./model_json-B2EVqBvs.js";
import { a as ae, i as f, n as p } from "./size_choice-BAuN1-V0.js";
import { n as m, r as h } from "./analysis_prompts-DWXHlpAP.js";
import { i as g, n as _, r as v, t as y } from "./tag_normalizer-DnjuyPCy.js";
//#region src/modules/prompt/regex_transform.ts
function b(e, t) {
	if (t.pattern === "") return {
		text: e,
		error: null
	};
	try {
		let n = new RegExp(t.pattern, t.flags);
		return {
			text: e.replace(n, t.replacement),
			error: null
		};
	} catch (t) {
		return {
			text: e,
			error: t instanceof Error ? t.message : String(t)
		};
	}
}
function oe(e, t) {
	let n = e, r = [];
	for (let e of t) {
		let t = b(n, e);
		n = t.text, t.error !== null && r.push({
			rule_id: e.id,
			error: t.error
		});
	}
	return {
		text: n,
		failures: r
	};
}
function se(e, t) {
	return b(t, e).text;
}
//#endregion
//#region src/modules/illustration/slot_prompt.ts
var ce = /^(?:\d+)?(girl|boy|other)s?$/u;
function x(e) {
	let t = null, n = [];
	for (let r of g(e)) {
		let e = ce.exec(_(r).toLowerCase());
		e === null ? n.push(r) : t ??= e[1];
	}
	return {
		subject: t,
		rest: v(n)
	};
}
function le(e) {
	return [
		"girl",
		"boy",
		"other"
	].map((t) => {
		let n = e.filter((e) => e === t).length;
		return n === 0 ? "" : n === 1 ? `1${t}` : `${String(n)}${t}s`;
	}).filter((e) => e !== "").join(", ");
}
function ue(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let e of t) for (let t of e.triggers) n.set(_(t), e.replacement);
	return v(g(e).map((e) => n.get(_(e)) ?? e));
}
function S(e, t) {
	if (t === null) return y(e);
	let n = ue(e, t.replacement_rules);
	return y(oe(n, t.regex_rules).text);
}
function C(e, t) {
	return v(c.filter((e) => e !== "expression" || !t).flatMap((t) => e.appearance[t]));
}
function w(e, t) {
	let n = new Set(t.map((e) => e.trim().toLowerCase()));
	return v(g(e).filter((e) => {
		let t = _(e).toLowerCase().replace(/^wearing\s+/u, "");
		return !n.has(t);
	}));
}
function T(e) {
	let t = e.library.characters, n = [], r = /* @__PURE__ */ new Set(), i = (i, a, o) => {
		let s = t[i];
		if (s === void 0 || r.has(s.character.id)) return;
		r.add(s.character.id);
		let c = x(w(a, e.library.outfit_names));
		n.push({
			name: s.character.name,
			subject: s.character.subject === "other" ? c.subject ?? "other" : s.character.subject,
			prompt: v([
				C(s.character, c.rest !== ""),
				v(s.outfit_tags),
				c.rest
			]),
			negative_prompt: v(s.character.excluded_traits),
			...o === void 0 ? {} : { center: o }
		});
	};
	for (let r of e.characters) {
		let e = t.findIndex((e) => l(e.character, r.name));
		if (e !== -1) {
			i(e, r.tags, r.center);
			continue;
		}
		let a = x(r.tags);
		(a.subject !== null || a.rest !== "") && n.push({
			name: r.name,
			subject: a.subject,
			prompt: a.rest,
			negative_prompt: "",
			...r.center === void 0 ? {} : { center: r.center }
		});
	}
	return n;
}
function E(e, t) {
	return e.x === t.x && e.y === t.y;
}
function D(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	return e.forEach((e, r) => {
		let i = e.center;
		i !== void 0 && (t.some((e) => E(e, i)) ? n.add(r) : t.push(i));
	}), e.map((e, r) => {
		let i = e.center;
		if (i === void 0 || !n.has(r)) return e;
		let a = re.filter((e) => !t.some((t) => E(t, {
			x: e,
			y: i.y
		}))).sort((e, t) => Math.abs(e - i.x) - Math.abs(t - i.x))[0];
		if (a === void 0) return e;
		let o = {
			x: a,
			y: i.y
		};
		return t.push(o), {
			...e,
			center: o
		};
	});
}
function O(e) {
	return e.some((e) => e.center === void 0) ? e : e.map((e, t) => ({
		draft: e,
		index: t
	})).sort((e, t) => (e.draft.center?.x ?? 0) - (t.draft.center?.x ?? 0) || (e.draft.center?.y ?? 0) - (t.draft.center?.y ?? 0) || e.index - t.index).map(({ draft: e }) => e);
}
function k(e) {
	let t = e.preset, n = O(D(T(e))), r = y(t?.fixed_negative_prompt ?? "");
	if (n.length === 0) return {
		positive_prompt: S(v([t?.fixed_positive_prompt, e.scene_tags]), t),
		negative_prompt: r,
		character_prompts: []
	};
	let i = n.flatMap((e) => e.subject === null ? [] : [e.subject]);
	return {
		positive_prompt: S(v([
			t?.fixed_positive_prompt,
			le(i),
			x(e.scene_tags).rest
		]), t),
		negative_prompt: r,
		character_prompts: n.flatMap((e) => {
			let n = S(v([e.subject, e.prompt]), t);
			return n === "" ? [] : [{
				name: e.name,
				prompt: n,
				negative_prompt: y(e.negative_prompt),
				...e.center === void 0 ? {} : { center: e.center }
			}];
		})
	};
}
//#endregion
//#region src/modules/illustration/proposal_slots.ts
function A(e) {
	return e.replace(/[,，\s]+/gu, " ").trim();
}
function j(e, t, n, r, i) {
	return t.map((t) => {
		let a = u(`${e[t.paragraph]?.text ?? ""}\n${t.scene}`, t.characters.map((e) => e.name), n.library, r), o = k({
			preset: n.preset,
			library: a,
			characters: t.characters,
			scene_tags: t.tags
		});
		return {
			slot_id: i(),
			paragraph: t.paragraph,
			anchor: (e[t.paragraph]?.text ?? "").slice(0, 400),
			scene: t.scene,
			characters: [.../* @__PURE__ */ new Set([...t.characters.map((e) => e.name), ...a.characters.map((e) => e.character.name)])],
			positive_prompt: v([o.positive_prompt, A(t.caption)]),
			negative_prompt: o.negative_prompt,
			character_prompts: [...o.character_prompts],
			...t.size === void 0 ? {} : { size: { ...t.size } },
			image_ids: [],
			active_image_id: null,
			pending_request_ids: [],
			last_error: null
		};
	});
}
//#endregion
//#region src/modules/illustration/slot_markers.ts
var M = "[A-Za-z0-9_-]{8,32}", N = RegExp(`<!--tc-image:(${M})-->`, "gu");
function P(e) {
	return `<!--tc-image:${e}-->`;
}
var F = {
	en: {
		display: "Inkwell image slot (display)",
		prompt: "Inkwell image slot (prompt)"
	},
	"zh-CN": {
		display: "Inkwell 配图（在聊天中显示）",
		prompt: "Inkwell 配图（发送给模型时去掉）"
	}
};
function I(e) {
	let t = F[e];
	return [{
		id: "tavern-canvas-image-slot-display",
		script_name: t.display,
		find_regex: `/<!--tc-image:(${M})-->/g`,
		replace_string: "<div class=\"tavern-canvas-slot\" data-tc-slot=\"$1\"></div>",
		destination: "display"
	}, {
		id: "tavern-canvas-image-slot-prompt",
		script_name: t.prompt,
		find_regex: `/\\n?<!--tc-image:${M}-->/g`,
		replace_string: "",
		destination: "prompt"
	}];
}
function L(e) {
	return e.replace(RegExp(`\n?<!--tc-image:${M}-->`, "gu"), "");
}
function R(e, t) {
	let n = t.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
	return e.replace(RegExp(`\\n?<!--tc-image:${n}-->`, "gu"), "");
}
function z(e) {
	return [...e.matchAll(N)].map((e) => e[1] ?? "");
}
function B(e) {
	return e.toLowerCase().replace(/[\p{P}\p{S}\s]/gu, "");
}
function V(e, t) {
	let n = B(t);
	if (n.length === 0) return null;
	let r = e.map((e) => B(e.text));
	for (let t of [
		24,
		12,
		6
	]) {
		let i = n.slice(0, t), a = r.findIndex((e) => e.includes(i));
		if (a !== -1) return e[a]?.index ?? null;
	}
	return null;
}
function H(e) {
	let t = [], n = !1;
	return e.split("\n").forEach((e, r) => {
		let i = e.trim();
		if (i.startsWith("```")) {
			n = !n;
			return;
		}
		n || i.length === 0 || z(i).length > 0 || t.push({
			index: t.length,
			text: i,
			line: r
		});
	}), t;
}
function U(e, t) {
	let n = H(e), r = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = n[e.paragraph];
		if (t === void 0) throw RangeError(`Paragraph ${String(e.paragraph)} does not exist`);
		let i = r.get(t.line) ?? [];
		i.push(P(e.slot_id)), r.set(t.line, i);
	}
	return e.split("\n").flatMap((e, t) => [e, ...r.get(t) ?? []]).join("\n");
}
//#endregion
//#region src/modules/creation/creation_planning.ts
var de = /* @__PURE__ */ e({
	BUBBLE_SYMBOLS: () => K,
	FRAME_SIZES: () => W,
	SCENE_JSON_SCHEMA: () => J,
	SHOTS: () => G,
	build_scene_input: () => Ce,
	parse_scene_output: () => Oe,
	scene_generation_input: () => $,
	scene_json_schema: () => he,
	scenes_from_plans: () => Ae,
	strip_paragraphs: () => Z
}), W = {
	portrait: {
		width: 832,
		height: 1216
	},
	landscape: {
		width: 1216,
		height: 832
	},
	square: {
		width: 1024,
		height: 1024
	}
}, G = [
	"establishing",
	"wide",
	"medium",
	"close-up",
	"extreme close-up",
	"over the shoulder",
	"pov",
	"insert"
], fe = {
	establishing: "wide shot, scenery",
	wide: "wide shot, full body",
	medium: "cowboy shot",
	"close-up": "close-up, portrait",
	"extreme close-up": "close-up, face focus",
	"over the shoulder": "from behind, depth of field",
	pov: "pov",
	insert: "close-up, still life, object focus"
}, K = [
	"question",
	"exclamation",
	"interrobang",
	"ellipsis",
	"heart",
	"anger",
	"sweat",
	"music",
	"zzz"
], pe = {
	question: "spoken question mark",
	exclamation: "spoken exclamation mark",
	interrobang: "spoken interrobang",
	ellipsis: "spoken ellipsis",
	heart: "spoken heart",
	anger: "spoken anger vein",
	sweat: "spoken sweatdrop",
	music: "spoken musical note",
	zzz: "spoken zzz"
}, q = {
	type: "object",
	properties: {
		name: { type: "string" },
		tags: { type: "string" }
	},
	required: ["name", "tags"],
	additionalProperties: !1
}, me = {
	type: "object",
	properties: {
		name: { type: "string" },
		tags: { type: "string" },
		bubble: {
			type: "string",
			enum: [
				"none",
				"speech",
				"thought"
			]
		},
		symbol: {
			type: "string",
			enum: ["none", ...K]
		},
		picture: { type: "string" },
		position: ee
	},
	required: [
		"name",
		"tags",
		"bubble",
		"symbol",
		"picture",
		"position"
	],
	additionalProperties: !1
}, J = {
	name: "tavern_canvas_scenes",
	value: {
		type: "object",
		properties: {
			cast: {
				type: "array",
				items: q
			},
			places: {
				type: "array",
				items: q
			},
			scenes: {
				type: "array",
				items: {
					type: "object",
					properties: {
						paragraph: { type: "integer" },
						scene: { type: "string" },
						caption: { type: "string" },
						shot: {
							type: "string",
							enum: [...G]
						},
						place: { type: "string" },
						frame: {
							type: "string",
							enum: [
								"portrait",
								"landscape",
								"square"
							]
						},
						tags: { type: "string" },
						characters: {
							type: "array",
							items: me
						}
					},
					required: [
						"paragraph",
						"scene",
						"caption",
						"shot",
						"place",
						"frame",
						"tags",
						"characters"
					],
					additionalProperties: !1
				}
			}
		},
		required: [
			"cast",
			"places",
			"scenes"
		],
		additionalProperties: !1
	}
};
function he(e) {
	if (e.length < 2) return J;
	let t = J.value, n = t.properties.scenes, { frame: r, ...i } = n.items.properties;
	return {
		name: J.name,
		value: {
			...t,
			properties: {
				...t.properties,
				scenes: {
					...n,
					items: {
						...n.items,
						properties: {
							...i,
							size: ae(e)
						},
						required: n.items.required.map((e) => e === "frame" ? "size" : e)
					}
				}
			}
		}
	};
}
var ge = [
	"Plan the pictures like a storyboard:",
	"- The first picture establishes the place, who is there and the time of day.",
	"- Each later picture shows the next story beat: an action, its result or a reaction. Something visible changes from the previous picture: a pose, a gesture, an object changing hands, an expression, the light.",
	"- Show feelings through faces, gestures and body language. Use a close-up for an emotional beat and an insert shot for an object the plot turns on.",
	"- Vary shot sizes and camera angles; do not repeat the same framing in consecutive pictures.",
	"- Keep the place, the lighting and each character's look the same unless the story changes them.",
	"- Put everyone who takes part in a moment into its picture, so both sides of an exchange are visible. Characters look at each other or at what they are doing, not at the viewer, except in a pov shot.",
	"- Give every character in every picture one gaze tag that says where they look and fits their pose: looking at another, looking down, looking up, looking to the side, looking back, looking away or closed eyes. For a character turned away from the viewer add profile, from side or from behind.",
	"- Make what is only said or thought visible. When a character tells of a danger, a memory or something far away, draw that thing itself, or the speaker pointing at it with the listener reacting in the same picture; never a picture of something the reader has not been shown a reason for.",
	"- Lead into every change of view: before a picture of a new place or object, the previous picture shows someone looking at it, pointing at it or moving toward it.",
	"- Break an important action into setup, action and reaction over consecutive pictures. Between two consecutive pictures change one thing only, so the reader can tell what happened.",
	"- Act it out like a silent film: poses, gestures and expressions strong enough to read without words, with manga marks as tags where they help (sweatdrop, anger vein, blush, tears, trembling, motion lines, emphasis lines).",
	"- Keep each character on the same side of the picture from one picture to the next."
], _e = `  and, only where what the character says or thinks carries the story, bubble: speech or thought (none otherwise) holding either symbol: one of ${K.join(", ")} (none otherwise), or picture: two to five English words naming the one thing spoken or thought about, drawn small inside the bubble, such as black wolf with red eyes (empty otherwise). One bubble per character at most; a bubble never holds words.`, ve = "  and bubble: none, symbol: none, picture: empty", ye = "Give cast: one entry per character who appears in any picture, with name exactly as written in the text and tags: that character's fixed look as Danbooru-style English tags for an anime image model, starting with girl or boy by the character's gender as the text shows it (other only for a creature or machine without one; no numbers), then hair, eyes, build and clothing. These tags are repeated on every picture, so leave out pose and expression; use a character name tag only when it is a well-known Danbooru character.", be = "Give places: one entry per distinct place a picture is set in, with a short name and tags: Danbooru-style English tags for that place's look (indoor or outdoor, building, materials, furniture, landscape). These tags are added to every picture set there, so leave out lighting that changes and the props of a single moment.", xe = [
	"Give scenes, in reading order, one entry per picture:",
	"- paragraph: the number of the paragraph the picture retells",
	"- scene: one sentence saying what happens in this picture",
	"- caption: one plain English sentence without commas that tells an image model exactly what this picture shows: who does what to whom and where each stands in the frame. Call every character by a look, such as the pink-haired girl, never by name",
	`- shot: one of ${G.join(", ")}`,
	"- place: the name of its place in places",
	"- tags: Danbooru-style English tags for this picture's lighting, time of day and the props that matter in it, plus any style or artist tags the guidance below asks for",
	"- characters: one entry per character visible in this picture, with name as in cast, tags: only this picture's pose, action, gaze and expression, and position: where the character is in the picture, x one of left, center-left, center, center-right, right and y one of top, middle, bottom, where bottom is nearer the viewer",
	"Animals and creatures that take part in a moment are characters too: list them in cast and give each its own entry, named by kind such as wolf 1, with tags starting with other. For an action between two characters, put it in both entries with a prefix: source# for the one who acts and target# for the one acted on, or mutual# on both, such as source#hug and target#hug."
], Se = "- frame: portrait for one figure or a close-up, landscape for an establishing or wide shot or several figures side by side, square otherwise";
function Ce(e, t, n, r, i, a, o, s) {
	let c = String(n), l = e === "story" ? [`Read the story below, split into numbered paragraphs. Choose at most ${c} moments that together tell the story, in story order, so that someone who has not read it can follow it from the pictures.`] : [`Read the chat messages below, split into numbered paragraphs, and retell them as a wordless comic strip of at most ${c} panels in the order the events happen; several panels may come from one paragraph. A reader who has not seen the text must be able to follow the story from the panels alone.`, o ? "Each panel is one single picture with no lettering: no written words, captions, sound effects or signs. Turn dialogue into expressions, gestures and bubbles that hold a symbol or a small picture." : "Each panel is one single picture with no lettering: no speech bubbles, captions, sound effects or written signs. Turn dialogue into expressions and gestures."], u = a === null ? [] : [`"You" in the text is ${a}. Draw ${a} like any other character in cast, or use the pov shot when a moment is seen through ${a}'s eyes.`];
	return [
		e === "story" ? "[Inkwell scene request]" : "[Inkwell comic strip request]",
		...l,
		...ge,
		...u,
		ye,
		be,
		...xe,
		...s.length < 2 ? [Se] : f(s),
		o ? _e : ve,
		"Reply with only a JSON object of the form {\"cast\":[...],\"places\":[...],\"scenes\":[...]}.",
		...m(r.library),
		...h(i),
		"",
		"Paragraphs:",
		...t.map((e) => `[${String(e.index)}] ${e.text}`)
	].join("\n");
}
var Y = t([n(), i(n()).transform((e) => e.join(", "))]), X = o({
	name: n().trim().min(1).max(120),
	tags: Y
}), we = X.extend({
	bubble: a([
		"none",
		"speech",
		"thought"
	]).catch("none"),
	symbol: a(["none", ...K]).catch("none"),
	picture: n().trim().max(120).catch(""),
	position: ne
});
function Te(e) {
	if (e.bubble === "none") return "";
	let t = e.picture.replace(/[,，\s]+/gu, " ").trim();
	return t === "" ? e.symbol === "none" ? "" : `${e.bubble === "thought" ? "thought bubble" : "speech bubble"}, ${pe[e.symbol]}` : e.bubble === "thought" ? `thought bubble, imagining, ${t} in thought bubble` : `speech bubble, spoken object, ${t} in speech bubble`;
}
var Ee = o({
	paragraph: r().int().min(0),
	scene: n().trim().min(1).max(2e3),
	caption: n().trim().max(600).catch(""),
	shot: a(G).nullable().catch(null),
	place: n().trim().nullable().catch(null),
	frame: a([
		"portrait",
		"landscape",
		"square"
	]).catch("square"),
	tags: Y,
	characters: i(we).max(16),
	size: s().optional()
}), De = o({
	cast: i(X).max(32).catch([]),
	places: i(X).max(32).catch([]),
	scenes: i(Ee)
});
function Oe(e, t, n, r, i = []) {
	for (let a of ie(e, "scenes")) {
		let e;
		try {
			e = JSON.parse(a);
		} catch {
			continue;
		}
		let o = De.safeParse(e);
		if (o.success) return {
			cast: o.data.cast,
			places: o.data.places,
			plans: o.data.scenes.filter((e) => e.paragraph < t).slice(0, n).map(({ size: e, ...t }) => ({
				...t,
				...ke(p(e, i)),
				characters: t.characters.map((e) => ({
					name: e.name,
					tags: Q(e.tags, r ? Te(e) : ""),
					...d(e.position)
				}))
			}))
		};
	}
	throw new te("The reply contains no scenes JSON object", e);
}
function ke(e) {
	return e === void 0 ? {} : { size: e };
}
function Z(e) {
	let t = [];
	for (let n of e) for (let e of H(n.text)) t.push({
		index: t.length,
		text: `${n.name}: ${e.text}`,
		line: e.line
	});
	return t;
}
function Ae(e, t, n, r, i) {
	let a = (e, t) => {
		let n = t.trim().toLowerCase();
		return e.find((e) => e.name.trim().toLowerCase() === n)?.tags ?? "";
	}, o = (e) => n.library.characters.some((t) => l(t, e)) ? "" : a(t.cast, e), s = t.plans.map((e) => ({
		...e,
		tags: Q(e.shot === null ? "" : fe[e.shot], e.place === null ? "" : a(t.places, e.place), e.tags),
		characters: e.characters.map((e) => ({
			...e,
			tags: Q(o(e.name), e.tags)
		}))
	}));
	return j(e.map((e) => ({
		...e,
		text: ""
	})), s.map((e) => ({
		...e,
		scene: ""
	})), n, r, i).map((t, n) => ({
		id: t.slot_id,
		enabled: !0,
		scene: s[n]?.scene ?? "",
		excerpt: (e[s[n]?.paragraph ?? -1]?.text ?? "").slice(0, 200),
		characters: t.characters,
		size: s[n]?.size ?? W[s[n]?.frame ?? "square"],
		positive_prompt: t.positive_prompt,
		negative_prompt: t.negative_prompt,
		character_prompts: t.character_prompts,
		image_ids: [],
		active_image_id: null,
		last_error: null
	}));
}
function Q(...e) {
	return e.map((e) => e.trim().replace(/^,+|,+$/gu, "").trim()).filter((e) => e !== "").join(", ");
}
var je = /^(?:speech|thought) bubble$/u;
function Me(e) {
	return g(e).filter((e) => !je.test(e.trim().toLowerCase())).join(",");
}
var Ne = "comic, multiple views, 4koma, split screen";
function $(e, t) {
	return {
		positive_prompt: t?.style === "strip" ? Q(e.positive_prompt, t.settings.style_tags) : e.positive_prompt,
		negative_prompt: t === null ? e.negative_prompt : Q(e.negative_prompt, e.character_prompts.some((e) => /\b(?:speech|thought) bubble\b/u.test(e.prompt)) ? Me(t.settings.no_text_tags) : t.settings.no_text_tags, Ne),
		character_prompts: e.character_prompts,
		size: e.size
	};
}
//#endregion
export { V as a, H as c, S as d, se as f, U as i, L as l, de as n, R as o, $ as r, I as s, W as t, j as u };
