import { c as e, m as t } from "./schemas-CDu7rfPW.js";
import { i as n } from "./ids-ChWWY-1b.js";
import { n as r } from "./generation-Bx45mQRy.js";
//#region ../../packages/contracts/src/providers/common.ts
var i = 4294967295, a = t().trim().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9+._/ -]*$/u), o = e().int().min(0).max(i), s = e().int().min(64).max(4096).multipleOf(8), c = {
	request_id: n,
	generation_anchor: r,
	prompt: t().trim().min(1).max(12e3),
	negative_prompt: t().trim().max(4e3).optional(),
	output_count: e().int().min(1).max(4)
};
//#endregion
export { o as a, a as i, i as n, s as r, c as t };
