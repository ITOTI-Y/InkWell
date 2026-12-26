import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { _ as t, c as n, g as r, l as i, m as a, n as o, t as s } from "./schemas-CDu7rfPW.js";
import { t as c } from "./model_json-B2EVqBvs.js";
import { a as l, n as u } from "./size_choice-BAuN1-V0.js";
//#region src/modules/illustration/analysis_error.ts
var d = class extends Error {
	excerpt;
	constructor(e, t) {
		super(e), this.name = "AnalysisParseError", this.excerpt = t.slice(0, 400);
	}
}, f = class extends Error {
	reason;
	constructor(e) {
		super(e === "cancelled" ? "Analysis was cancelled" : "Analysis timed out"), this.name = "AnalysisStoppedError", this.reason = e;
	}
}, p = /* @__PURE__ */ e({
	ANALYSIS_JSON_SCHEMA: () => b,
	COMBINED_REPLY_FORMAT: () => C,
	COMBINED_TOOLS_FORMAT: () => E,
	ILLUSTRATIONS_TOOL: () => w,
	POSITION_COLUMNS: () => g,
	POSITION_JSON_SCHEMA: () => _,
	PositionSchema: () => v,
	WARDROBE_TOOL: () => T,
	analysis_json_schema: () => x,
	center_of: () => y,
	combined_analysis_json_schema: () => S,
	parse_analysis_output: () => A,
	wardrobe_reply_of: () => D
}), m = {
	left: .1,
	"center-left": .3,
	center: .5,
	"center-right": .7,
	right: .9
}, h = {
	top: .3,
	middle: .5,
	bottom: .7
}, g = Object.values(m), _ = {
	type: "object",
	properties: {
		x: {
			type: "string",
			enum: Object.keys(m)
		},
		y: {
			type: "string",
			enum: Object.keys(h)
		}
	},
	required: ["x", "y"],
	additionalProperties: !1
}, v = i({
	x: s([
		"left",
		"center-left",
		"center",
		"center-right",
		"right"
	]),
	y: s([
		"top",
		"middle",
		"bottom"
	])
}).nullable().catch(null);
function y(e) {
	return e === null ? {} : { center: {
		x: m[e.x],
		y: h[e.y]
	} };
}
var b = {
	name: "tavern_canvas_illustrations",
	value: {
		type: "object",
		properties: { illustrations: {
			type: "array",
			items: {
				type: "object",
				properties: {
					paragraph: { type: "integer" },
					scene: { type: "string" },
					caption: { type: "string" },
					tags: { type: "string" },
					characters: {
						type: "array",
						items: {
							type: "object",
							properties: {
								name: { type: "string" },
								tags: { type: "string" },
								position: _
							},
							required: [
								"name",
								"tags",
								"position"
							],
							additionalProperties: !1
						}
					}
				},
				required: [
					"paragraph",
					"scene",
					"caption",
					"tags",
					"characters"
				],
				additionalProperties: !1
			}
		} },
		required: ["illustrations"],
		additionalProperties: !1
	}
};
function x(e) {
	if (e.length < 2) return b;
	let t = b.value, n = t.properties.illustrations;
	return {
		name: b.name,
		value: {
			...t,
			properties: { illustrations: {
				...n,
				items: {
					...n.items,
					properties: {
						...n.items.properties,
						size: l(e)
					},
					required: [...n.items.required, "size"]
				}
			} }
		}
	};
}
function S(e, t = b) {
	let n = t.value;
	return {
		name: t.name,
		value: {
			type: "object",
			properties: {
				...n.properties,
				wardrobe: e.value
			},
			required: ["illustrations", "wardrobe"],
			additionalProperties: !1
		}
	};
}
var C = "Answer both requests above in one JSON object of the form {\"illustrations\":[...],\"wardrobe\":{\"characters\":[...],\"initial_outfits\":{...}}}. This replaces the reply format each request states.", w = "submit_illustrations", T = "submit_wardrobe", E = `Answer both requests above in this one reply by calling two tools: ${w} with {"illustrations":[...]} and ${T} with {"characters":[...],"initial_outfits":{...}}. This replaces the reply format each request states.`;
function D(e) {
	for (let t of c(e, "illustrations")) try {
		let e = JSON.parse(t);
		if (typeof e.wardrobe == "object" && e.wardrobe !== null) return JSON.stringify(e.wardrobe);
	} catch {
		continue;
	}
	return null;
}
var O = i({
	paragraph: n().int().min(0),
	scene: a().trim().min(1).max(2e3),
	caption: a().trim().max(600).catch(""),
	tags: r([a(), o(a()).transform((e) => e.join(", "))]),
	characters: o(i({
		name: a().trim().min(1).max(120),
		tags: a().trim(),
		position: v
	})).max(16),
	size: t().optional()
}).transform(({ characters: e, ...t }) => ({
	...t,
	characters: e.map(({ position: e, ...t }) => ({
		...t,
		...y(e)
	}))
})), k = i({ illustrations: o(O) });
function A(e, t, n, r = []) {
	for (let i of c(e, "illustrations")) {
		let e;
		try {
			e = JSON.parse(i);
		} catch {
			continue;
		}
		let a = k.safeParse(e);
		if (!a.success) continue;
		let o = /* @__PURE__ */ new Set();
		return a.data.illustrations.filter((e) => e.paragraph >= t || o.has(e.paragraph) ? !1 : (o.add(e.paragraph), !0)).slice(0, n).map(({ size: e, ...t }) => {
			let n = u(e, r);
			return n === void 0 ? t : {
				...t,
				size: n
			};
		});
	}
	throw new d("The analysis reply contains no illustrations JSON object", e);
}
//#endregion
export { y as a, p as i, _ as n, d as o, v as r, f as s, g as t };
