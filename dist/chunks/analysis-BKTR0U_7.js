import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { _ as t, c as n, g as r, l as i, m as a, n as o, t as s } from "./schemas-CDu7rfPW.js";
import { t as c } from "./failure-S2VrEOWI.js";
import { t as l } from "./model_json-B2EVqBvs.js";
import { a as u, n as d } from "./size_choice-BAuN1-V0.js";
//#region src/modules/illustration/analysis_error.ts
var f = class extends c {
	excerpt;
	constructor(e, t) {
		super("analysis_unparsable", e), this.name = "AnalysisParseError", this.excerpt = t.slice(0, 400);
	}
}, p = class extends c {
	reason;
	constructor(e) {
		super(e, e === "cancelled" ? "Analysis was cancelled" : "Analysis timed out"), this.name = "AnalysisStoppedError", this.reason = e;
	}
}, m = /* @__PURE__ */ e({
	ANALYSIS_JSON_SCHEMA: () => x,
	COMBINED_REPLY_FORMAT: () => w,
	COMBINED_TOOLS_FORMAT: () => D,
	ILLUSTRATIONS_TOOL: () => T,
	POSITION_COLUMNS: () => _,
	POSITION_JSON_SCHEMA: () => v,
	PositionSchema: () => y,
	WARDROBE_TOOL: () => E,
	analysis_json_schema: () => S,
	center_of: () => b,
	combined_analysis_json_schema: () => C,
	parse_analysis_output: () => j,
	wardrobe_reply_of: () => O
}), h = {
	left: .1,
	"center-left": .3,
	center: .5,
	"center-right": .7,
	right: .9
}, g = {
	top: .3,
	middle: .5,
	bottom: .7
}, _ = Object.values(h), v = {
	type: "object",
	properties: {
		x: {
			type: "string",
			enum: Object.keys(h)
		},
		y: {
			type: "string",
			enum: Object.keys(g)
		}
	},
	required: ["x", "y"],
	additionalProperties: !1
}, y = i({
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
function b(e) {
	return e === null ? {} : { center: {
		x: h[e.x],
		y: g[e.y]
	} };
}
var x = {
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
								position: v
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
function S(e) {
	if (e.length < 2) return x;
	let t = x.value, n = t.properties.illustrations;
	return {
		name: x.name,
		value: {
			...t,
			properties: { illustrations: {
				...n,
				items: {
					...n.items,
					properties: {
						...n.items.properties,
						size: u(e)
					},
					required: [...n.items.required, "size"]
				}
			} }
		}
	};
}
function C(e, t = x) {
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
var w = "Answer both requests above in one JSON object of the form {\"illustrations\":[...],\"wardrobe\":{\"characters\":[...],\"initial_outfits\":{...}}}. This replaces the reply format each request states.", T = "submit_illustrations", E = "submit_wardrobe", D = `Answer both requests above in this one reply by calling two tools: ${T} with {"illustrations":[...]} and ${E} with {"characters":[...],"initial_outfits":{...}}. This replaces the reply format each request states.`;
function O(e) {
	for (let t of l(e, "illustrations")) try {
		let e = JSON.parse(t);
		if (typeof e.wardrobe == "object" && e.wardrobe !== null) return JSON.stringify(e.wardrobe);
	} catch {
		continue;
	}
	return null;
}
var k = i({
	paragraph: n().int().min(0),
	scene: a().trim().min(1).max(2e3),
	caption: a().trim().max(600).catch(""),
	tags: r([a(), o(a()).transform((e) => e.join(", "))]),
	characters: o(i({
		name: a().trim().min(1).max(120),
		tags: a().trim(),
		position: y
	})).max(16),
	size: t().optional()
}).transform(({ characters: e, ...t }) => ({
	...t,
	characters: e.map(({ position: e, ...t }) => ({
		...t,
		...b(e)
	}))
})), A = i({ illustrations: o(k) });
function j(e, t, n, r = []) {
	for (let i of l(e, "illustrations")) {
		let e;
		try {
			e = JSON.parse(i);
		} catch {
			continue;
		}
		let a = A.safeParse(e);
		if (!a.success) continue;
		let o = /* @__PURE__ */ new Set();
		return a.data.illustrations.filter((e) => e.paragraph >= t || o.has(e.paragraph) ? !1 : (o.add(e.paragraph), !0)).slice(0, n).map(({ size: e, ...t }) => {
			let n = d(e, r);
			return n === void 0 ? t : {
				...t,
				size: n
			};
		});
	}
	throw new f("The analysis reply contains no illustrations JSON object", e);
}
//#endregion
export { b as a, m as i, v as n, f as o, y as r, p as s, _ as t };
