import { c as e, m as t, p as n, t as r } from "./schemas-CDu7rfPW.js";
import { a as i } from "./ids-ChWWY-1b.js";
//#region ../../packages/contracts/src/generation.ts
var a = t().regex(/^[a-f0-9]{64}$/u), o = n({
	generation_anchor: a,
	scene_description: t().trim().min(1).max(12e3),
	negative_constraints: t().trim().max(4e3).optional(),
	context_turns: e().int().min(0).max(12).optional(),
	style_preset_id: i.optional(),
	image_count: e().int().min(1).max(4).optional()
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
