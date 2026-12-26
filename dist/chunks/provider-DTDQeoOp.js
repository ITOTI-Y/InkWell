import { a as e, c as t, n, p as r, r as i, t as a, v as o } from "./schemas-CDu7rfPW.js";
import { i as s, o as c, t as l } from "./ids-ChWWY-1b.js";
import { n as u } from "./generation-Bx45mQRy.js";
import { a as d, t as f } from "./common-IZ9FlzHn.js";
import { n as p } from "./comfyui-m2Ea-IJl.js";
import { a as m, c as h, n as g } from "./sd_webui-dyVSW20S.js";
import { a as _ } from "./novelai-D2_Z-NOl.js";
//#region ../../packages/contracts/src/provider.ts
var v = a([
	"sd_webui",
	"novelai",
	"comfyui",
	"openai_image",
	"google_image"
]), y = "provider_api_key";
function b(e, t) {
	return c.parse(`tavern_canvas:${e}:${t}:${y}`);
}
a([
	"text_to_image",
	"image_to_image",
	"reference_image",
	"progress",
	"cancel",
	"seed",
	"workflow",
	"streaming_result"
]);
var x = a([
	"auth_failed",
	"rate_limited",
	"content_blocked",
	"invalid_request",
	"provider_unavailable",
	"timed_out",
	"cancelled",
	"malformed_response",
	"not_configured",
	"storage_failed",
	"interrupted"
]), S = r({
	code: x,
	retryable: i(),
	retry_after_ms: t().int().nonnegative().optional(),
	status_code: t().int().min(100).max(599).optional()
});
r({
	provider_id: v,
	...f
}), e("provider_id", [
	g,
	_,
	p,
	m,
	h
]);
var C = r({
	asset_id: l,
	media_type: a([
		"image/png",
		"image/jpeg",
		"image/webp",
		"video/mp4"
	]),
	byte_length: t().int().positive().max(1e8),
	sha256: u,
	width: t().int().positive().optional(),
	height: t().int().positive().optional(),
	duration_ms: t().int().positive().optional(),
	persisted_url: o().optional()
}), w = r({
	request_id: s,
	provider_id: v,
	assets: n(C).min(1).max(4),
	seed: d.optional()
});
//#endregion
export { b as a, v as i, x as n, S as r, w as t };
