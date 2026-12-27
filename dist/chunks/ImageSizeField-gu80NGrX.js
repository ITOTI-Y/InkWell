import { C as e, F as t, ct as n, dt as r, h as i, i as a, m as o, n as s, nt as c, v as l, x as u } from "./AppIcon-C7UkzpEV.js";
import { t as d } from "./NumberStepper-Dlja6HSd.js";
import { n as f } from "./StateSurface-BDGAQJ9z.js";
import { n as p } from "./AppInput-2_uuhLvA.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/link-2.js
var m = s("link-2", [
	["path", {
		d: "M9 17H7A5 5 0 0 1 7 7h2",
		key: "8i5ue5"
	}],
	["path", {
		d: "M15 7h2a5 5 0 1 1 0 10h-2",
		key: "1b9ql8"
	}],
	["line", {
		x1: "8",
		x2: "16",
		y1: "12",
		y2: "12",
		key: "1jonct"
	}]
]), h = s("unlink-2", [["path", {
	d: "M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2",
	key: "1re2ne"
}]]), g = [
	{
		id: "portrait",
		width: 832,
		height: 1216
	},
	{
		id: "landscape",
		width: 1216,
		height: 832
	},
	{
		id: "square",
		width: 1024,
		height: 1024
	},
	{
		id: "portrait_large",
		width: 1024,
		height: 1536
	},
	{
		id: "landscape_large",
		width: 1536,
		height: 1024
	},
	{
		id: "square_large",
		width: 1472,
		height: 1472
	},
	{
		id: "wallpaper_portrait",
		width: 1088,
		height: 1920
	},
	{
		id: "wallpaper_landscape",
		width: 1920,
		height: 1088
	}
], _ = 2048;
function v(e) {
	return g.find((t) => t.width === e.width && t.height === e.height)?.id ?? null;
}
function y(e) {
	return Math.min(_, Math.max(64, Math.round(e / 64) * 64));
}
function b(e) {
	return {
		width: y(e.width),
		height: y(e.height)
	};
}
function x(e, t, n, r) {
	return t === "width" ? {
		width: n,
		height: r === null ? e.height : y(n / r)
	} : {
		width: r === null ? e.width : y(n * r),
		height: n
	};
}
var S = [
	{
		width: 1024,
		height: 1024
	},
	{
		width: 1472,
		height: 1472
	},
	{
		width: 1216,
		height: 832
	},
	{
		width: 1152,
		height: 896
	},
	{
		width: 1344,
		height: 768
	},
	{
		width: 1408,
		height: 704
	},
	{
		width: 1536,
		height: 1024
	},
	{
		width: 1920,
		height: 1088
	},
	{
		width: 832,
		height: 1216
	},
	{
		width: 896,
		height: 1152
	},
	{
		width: 768,
		height: 1344
	},
	{
		width: 704,
		height: 1408
	},
	{
		width: 1024,
		height: 1536
	},
	{
		width: 1088,
		height: 1920
	}
], C = 1048576, w = [
	[1, 1],
	[4, 3],
	[3, 4],
	[3, 2],
	[2, 3],
	[16, 9],
	[9, 16],
	[2, 1],
	[1, 2]
];
function T(e) {
	let t = e.width / e.height, [n, r] = w.reduce((e, n) => Math.abs(Math.log(n[0] / n[1] / t)) < Math.abs(Math.log(e[0] / e[1] / t)) ? n : e), i = Math.abs(n / r / t - 1);
	return i < .001 ? `${String(n)}:${String(r)}` : i < .05 ? `≈${String(n)}:${String(r)}` : `${t.toFixed(2)}:1`;
}
//#endregion
//#region src/ui/views/settings/ImageSizeField.vue?vue&type=script&setup=true&lang.ts
var E = {
	class: "iw-stack iw-stack--xs",
	"data-testid": "image-size-field"
}, D = { class: "iw-label" }, O = { class: "flex flex-wrap items-center gap-3 pt-1" }, k = { class: "flex flex-auto items-center justify-between gap-2" }, A = { class: "iw-hint whitespace-nowrap" }, j = { class: "flex flex-auto items-center justify-between gap-2" }, M = { class: "iw-hint whitespace-nowrap" }, N = "custom", P = /* @__PURE__ */ e({
	__name: "ImageSizeField",
	props: { modelValue: {} },
	emits: ["update:modelValue"],
	setup(e, { emit: s }) {
		let y = e, b = s, { t: S } = a(), C = c(null);
		function w(e) {
			switch (e) {
				case "portrait": return S("settings.image_size.portrait");
				case "landscape": return S("settings.image_size.landscape");
				case "square": return S("settings.image_size.square");
				case "portrait_large": return S("settings.image_size.portrait_large");
				case "landscape_large": return S("settings.image_size.landscape_large");
				case "square_large": return S("settings.image_size.square_large");
				case "wallpaper_portrait": return S("settings.image_size.wallpaper_portrait");
				case "wallpaper_landscape": return S("settings.image_size.wallpaper_landscape");
			}
		}
		let T = o(() => [...g.map((e) => ({
			value: e.id,
			label: `${w(e.id)} ${String(e.width)} × ${String(e.height)}`
		})), {
			value: N,
			label: S("settings.image_size.custom")
		}]), P = o(() => v(y.modelValue) ?? N);
		function F(e) {
			let t = g.find((t) => t.id === e);
			t !== void 0 && (b("update:modelValue", {
				width: t.width,
				height: t.height
			}), C.value !== null && (C.value = t.width / t.height));
		}
		function I() {
			C.value = C.value === null ? y.modelValue.width / y.modelValue.height : null;
		}
		function L(e, t) {
			b("update:modelValue", x(y.modelValue, e, t, C.value));
		}
		return (a, o) => (t(), l("div", E, [
			i("span", D, r(n(S)("settings.image_size.label")), 1),
			u(f, {
				"model-value": P.value,
				options: T.value,
				placeholder: n(S)("settings.image_size.label"),
				"aria-label": n(S)("settings.image_size.label"),
				"onUpdate:modelValue": F
			}, null, 8, [
				"model-value",
				"options",
				"placeholder",
				"aria-label"
			]),
			i("div", O, [
				i("div", k, [i("span", A, r(n(S)("settings.novelai.width_label")), 1), u(d, {
					"model-value": e.modelValue.width,
					label: n(S)("settings.novelai.width_label"),
					min: n(64),
					max: n(_),
					step: n(64),
					"increment-label": n(S)("common.actions.increase"),
					"decrement-label": n(S)("common.actions.decrease"),
					"onUpdate:modelValue": o[0] ||= (e) => L("width", e)
				}, null, 8, [
					"model-value",
					"label",
					"min",
					"max",
					"step",
					"increment-label",
					"decrement-label"
				])]),
				u(p, {
					icon: C.value === null ? n(h) : n(m),
					label: n(S)("settings.image_size.lock_ratio"),
					pressed: C.value !== null,
					onClick: I
				}, null, 8, [
					"icon",
					"label",
					"pressed"
				]),
				i("div", j, [i("span", M, r(n(S)("settings.novelai.height_label")), 1), u(d, {
					"model-value": e.modelValue.height,
					label: n(S)("settings.novelai.height_label"),
					min: n(64),
					max: n(_),
					step: n(64),
					"increment-label": n(S)("common.actions.increase"),
					"decrement-label": n(S)("common.actions.decrease"),
					"onUpdate:modelValue": o[1] ||= (e) => L("height", e)
				}, null, 8, [
					"model-value",
					"label",
					"min",
					"max",
					"step",
					"increment-label",
					"decrement-label"
				])])
			])
		]));
	}
});
//#endregion
export { b as a, T as i, C as n, S as r, P as t };
