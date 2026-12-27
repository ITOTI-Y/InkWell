import { h as e, l as t, m as n, t as r } from "./schemas-CTGEefgG.js";
import { a as i } from "./ids-Be_6qK7J.js";
//#region ../../packages/contracts/src/generation.ts
var a = e().regex(/^[a-f0-9]{64}$/u), o = n({
	generation_anchor: a,
	scene_description: e().trim().min(1).max(12e3),
	negative_constraints: e().trim().max(4e3).optional(),
	context_turns: t().int().min(0).max(12).optional(),
	style_preset_id: i.optional(),
	image_count: t().int().min(1).max(4).optional()
});
r([
	"queued",
	"preparing",
	"submitting",
	"running",
	"completed",
	"failed",
	"cancelled",
	"attached",
	"orphaned"
]), r(["native_tool", "fallback_comment"]);
//#endregion
export { a as n, o as t };
