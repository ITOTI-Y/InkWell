import { c as e, n as t, p as n, r } from "./schemas-CDu7rfPW.js";
import { a as i } from "./ids-ChWWY-1b.js";
import { i as a, o, r as s, t as c } from "./novelai-D2_Z-NOl.js";
import { a as l } from "./settings-BWADi-uM.js";
//#region ../../packages/contracts/src/providers/novelai_defaults.ts
var u = n({
	width: s,
	height: s,
	steps: e().int().min(1).max(50),
	scale: e().min(0).max(10),
	cfg_rescale: e().min(0).max(1),
	sampler: o,
	noise_schedule: a,
	smea: r(),
	dyn: r(),
	variety_plus: r(),
	vibe_asset_ids: t(i).max(16)
}).check((e) => {
	e.value.width * e.value.height > 3145728 && e.issues.push({
		code: "custom",
		input: e.value,
		message: `width × height must not exceed ${String(c)} pixels`,
		path: ["width"]
	});
});
function d(e, t) {
	let n = [];
	t.vibe_asset_ids.length > 0 && e.vibe_transfer === "unsupported" && n.push("vibe_transfer"), (t.smea || t.dyn) && !e.smea && n.push("smea"), t.cfg_rescale > 0 && !e.cfg_rescale && n.push("cfg_rescale"), t.variety_plus && e.variety_sigma === null && n.push("variety_plus");
	let r = e.fixed_settings;
	return r !== null && (t.sampler !== r.sampler && n.push("sampler"), t.steps !== r.steps && n.push("steps")), n;
}
//#endregion
//#region src/transport/http_origin.ts
function f(e) {
	let t;
	try {
		t = new URL(e);
	} catch {
		throw TypeError("Endpoint must be an HTTP or HTTPS origin");
	}
	if (t.protocol !== "http:" && t.protocol !== "https:" || t.username.length > 0 || t.password.length > 0 || t.pathname !== "/" || t.search.length > 0 || t.hash.length > 0) throw TypeError("Endpoint must be an HTTP or HTTPS origin");
	return l.parse(t.origin);
}
//#endregion
//#region src/modules/comfyui/server_inspection.ts
var p = [
	"sampler_name",
	"scheduler",
	"model",
	"text_encoder",
	"vae"
];
function m(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function h(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "string") ? e : null;
}
function g(e, t) {
	let n = m(e) ? e.input : null;
	if (!m(n)) return null;
	for (let e of [n.required, n.optional]) {
		let n = m(e) ? e[t] : void 0;
		if (!Array.isArray(n)) continue;
		let r = n[0], i = n[1], a = h(r);
		if (a !== null) return a;
		if (r === "COMBO" && m(i)) return h(i.options);
	}
	return null;
}
async function _(e, t) {
	let n = await e("/system_stats"), r = m(n) ? n.system : null, i = m(r) ? r.comfyui_version : null, a = typeof i == "string" ? i : null, o = {
		sampler_name: [],
		scheduler: [],
		model: [],
		text_encoder: [],
		vae: []
	}, s = h(await e("/models/loras")) ?? [];
	if (t === null) return {
		version: a,
		options: o,
		lora_names: s,
		missing_node_types: [],
		missing_values: []
	};
	let c = [...new Set(Object.values(t.workflow).map((e) => e.class_type))], l = new Map(await Promise.all(c.map(async (t) => {
		let n = await e(`/object_info/${encodeURIComponent(t)}`);
		return [t, m(n) ? n[t] : void 0];
	}))), u = [];
	for (let [e, n] of Object.entries(t.workflow)) for (let [t, r] of Object.entries(n.inputs)) {
		if (typeof r != "string") continue;
		let i = g(l.get(n.class_type), t);
		i !== null && !i.includes(r) && u.push({
			node_id: e,
			class_type: n.class_type,
			property: t,
			value: r
		});
	}
	for (let e of p) {
		let n = t.mapping.inputs[e], r = n === void 0 ? void 0 : t.workflow[n.node_id];
		n !== void 0 && r !== void 0 && (o[e] = g(l.get(r.class_type), n.property) ?? []);
	}
	return {
		version: a,
		options: o,
		lora_names: s,
		missing_node_types: c.filter((e) => l.get(e) === void 0),
		missing_values: u
	};
}
function v(e, t, n) {
	let r = [], i = e.missing_values.filter((e) => p.every((r) => {
		let i = t.mapping.inputs[r];
		return (n[r] ?? "") === "" || i?.node_id !== e.node_id || i.property !== e.property;
	}));
	for (let i of p) {
		let a = n[i] ?? "", o = t.mapping.inputs[i], s = o === void 0 ? void 0 : t.workflow[o.node_id], c = e.options[i];
		a !== "" && o !== void 0 && s !== void 0 && c.length !== 0 && (c.includes(a) || r.push({
			node_id: o.node_id,
			class_type: s.class_type,
			property: o.property,
			value: a
		}));
	}
	return [...i, ...r];
}
//#endregion
export { u as a, f as i, _ as n, d as o, v as r, p as t };
