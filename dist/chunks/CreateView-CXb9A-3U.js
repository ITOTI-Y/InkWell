import { r as e } from "./settings-CIR2i8D0.js";
import { B as t, C as n, D as r, F as i, K as a, L as o, M as s, N as c, R as l, W as u, _ as d, b as f, c as p, ct as m, d as h, dt as g, g as _, h as v, i as ee, l as te, lt as y, m as b, n as x, nt as S, o as ne, q as re, t as C, ut as ie, v as w, x as T, y as ae } from "./AppIcon-C7UkzpEV.js";
import { T as oe, b as se, f as ce, h as le } from "./stores-BU_oCCS7.js";
import { n as ue, t as de } from "./failure-S2VrEOWI.js";
import { t as E } from "./error_label-CYPxmRox.js";
import { z as D } from "./get-styles-D_VDS0kT.js";
import { t as fe } from "./NumberStepper-CDCeDAVJ.js";
import { i as pe, n as O, t as me } from "./StateSurface-BBic8gqj.js";
import { i as he, n as ge, r as k, t as _e } from "./CrudRail-CLn5iwzD.js";
import { t as ve } from "./PromptCodeEditor-DBpS8h1G.js";
import { n as ye, t as be } from "./download-D3PJU17w.js";
import { t as A } from "./image-BinLhiSR.js";
import { i as xe, t as Se } from "./ImageSizeField-zvvj7x09.js";
import { n as j, r as Ce, t as we } from "./AppInput-2_uuhLvA.js";
import { r as M, t as Te } from "./AppCheckbox-afvCZqa-.js";
import { n as N, t as P } from "./AppButton-9DvIzQbJ.js";
import { n as F, t as Ee } from "./PageHeader-BRi4r8Mh.js";
import { t as De } from "./sparkles-D9wmWwDs.js";
import { n as Oe } from "./AppTooltip-DC7LdgfF.js";
import { t as ke } from "./portal_keys-BL5sF4dO.js";
import { t as Ae } from "./creation_port-CiZWBydV.js";
import { t as je } from "./size_choice-BAuN1-V0.js";
import { t as Me } from "./creation_planning-C6g_bYhA.js";
import { t as Ne } from "./ZoomableImage-DKrvwLVt.js";
import { n as Pe, t as I } from "./SectionCard-DJAloEzJ.js";
import { t as Fe } from "./SplitWorkspace-fT_evnrd.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/layout-panel-top.js
var Ie = x("layout-panel-top", [
	["rect", {
		width: "18",
		height: "7",
		x: "3",
		y: "3",
		rx: "1",
		key: "f1a2em"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "3",
		y: "14",
		rx: "1",
		key: "1bb6yr"
	}],
	["rect", {
		width: "7",
		height: "7",
		x: "14",
		y: "14",
		rx: "1",
		key: "nxv5o0"
	}]
]), L = x("message-circle", [["path", {
	d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
	key: "1sd12s"
}]]), Le = x("tags", [
	["path", {
		d: "M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z",
		key: "16rjxf"
	}],
	["path", {
		d: "M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193",
		key: "178nd4"
	}],
	["circle", {
		cx: "10.5",
		cy: "6.5",
		r: ".5",
		fill: "currentColor",
		key: "12ikhr"
	}]
]), Re = 2.2;
function ze(e) {
	let t = [], n = null, r = (e) => {
		t.push({
			cells: e,
			narrow: e.length === 1 && (e[0]?.ratio ?? 0) <= 1
		});
	};
	for (let [t, i] of e.entries()) {
		let e = {
			item: i,
			index: t,
			ratio: i.size.width / i.size.height
		};
		n === null ? n = e : n.ratio + e.ratio <= Re ? (r([n, e]), n = null) : (r([n]), n = e);
	}
	return n !== null && r([n]), t;
}
//#endregion
//#region src/ui/views/create/CreationImage.vue?vue&type=script&setup=true&lang.ts
var R = ["src", "alt"], Be = /* @__PURE__ */ n({
	__name: "CreationImage",
	props: {
		imageId: {},
		alt: {},
		readImage: { type: Function },
		imageClass: {},
		zoomable: { type: Boolean }
	},
	setup(e) {
		let t = e, n = S(null), r = S(!1), a = 0;
		function o() {
			n.value !== null && (URL.revokeObjectURL(n.value), n.value = null);
		}
		return u(() => t.imageId, async (e) => {
			let i = a += 1;
			o(), r.value = !1;
			try {
				let r = await t.readImage(e);
				i === a && (n.value = URL.createObjectURL(r));
			} catch {
				i === a && (r.value = !0);
			}
		}, { immediate: !0 }), s(() => {
			a += 1, o();
		}), (t, a) => r.value ? l(t.$slots, "default", {}, void 0, void 0, 0) : n.value === null ? d("", !0) : (i(), w("div", {
			key: 1,
			class: "contents",
			onErrorCapture: a[0] ||= (e) => r.value = !0
		}, [e.zoomable ? (i(), _(Ne, {
			key: 0,
			src: n.value,
			alt: e.alt,
			"image-class": e.imageClass
		}, null, 8, [
			"src",
			"alt",
			"image-class"
		])) : (i(), w("img", {
			key: 1,
			src: n.value,
			alt: e.alt,
			class: y(e.imageClass)
		}, null, 10, R))], 32));
	}
}), z = ["data-layout"], Ve = {
	key: 0,
	class: "flex flex-col items-center justify-center gap-2.5 w-full h-full p-4 text-center text-xs text-[var(--iw-text-muted)]",
	"data-testid": "panel-pending-state"
}, He = {
	class: "inline-flex animate-spin text-[var(--iw-accent)]",
	"aria-hidden": "true"
}, B = { class: "font-medium text-[var(--iw-text-secondary)]" }, V = {
	class: "flex items-center justify-center w-full h-full p-4 text-center text-xs text-[var(--iw-error)]",
	"data-testid": "panel-missing"
}, Ue = ["data-error"], We = {
	key: 3,
	class: "absolute top-2 left-2 z-10 inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-[rgba(14,14,20,0.76)] backdrop-blur-md text-[#f5f3ee] iw-mono text-xs font-semibold"
}, H = {
	key: 4,
	class: "iw-art-toolbar absolute top-2 right-2 z-10 inline-flex items-center gap-1 p-1 rounded-[10px] bg-[rgba(14,14,20,0.68)] backdrop-blur-md"
}, Ge = {
	key: 0,
	class: "iw-field-error m-0 px-3 py-2",
	role: "alert"
}, Ke = ["title"], qe = {
	key: 2,
	class: "flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--iw-surface)] border-t border-[var(--iw-hairline)] mt-auto"
}, Je = { class: "text-xs text-[var(--iw-text-secondary)] truncate min-w-0 flex-1" }, Ye = { class: "hidden sm:flex items-center gap-1 shrink-0" }, Xe = { class: "flex sm:hidden items-center gap-1 shrink-0" }, U = {
	key: 3,
	class: "p-3 border-t border-[var(--iw-hairline)] bg-[var(--iw-surface)]"
}, Ze = /* @__PURE__ */ n({
	__name: "PanelFigure",
	props: {
		scene: {},
		index: {},
		pending: { type: Boolean },
		numbered: { type: Boolean },
		layout: {},
		source: {},
		readImage: { type: Function }
	},
	emits: ["regenerate", "update:prompt"],
	setup(e, { emit: n }) {
		let r = e, o = n, { t: s } = ee(), c = S(!1), l = t(), u = b(() => `${String(r.scene.size.width)} / ${String(r.scene.size.height)}`), f = b(() => r.scene.scene || r.scene.positive_prompt), p = b(() => r.scene.last_error === null ? null : s("create.scene_failed", { reason: E(s, r.scene.last_error) }));
		return (t, n) => (i(), w("figure", {
			class: "iw-card iw-card--flush m-0 min-w-0",
			"data-layout": e.layout,
			"data-testid": "panel-figure"
		}, [
			v("div", {
				class: "relative w-full overflow-hidden bg-[var(--iw-sunken)]",
				style: ie({ aspectRatio: u.value })
			}, [
				e.pending ? (i(), w("div", Ve, [v("span", He, [T(C, {
					icon: m(D),
					size: 20
				}, null, 8, ["icon"])]), v("span", B, g(m(s)("create.panel_pending")), 1)])) : e.scene.active_image_id === null ? (i(), w("div", {
					key: 2,
					class: y(["flex flex-col items-center justify-center gap-1.5 w-full h-full p-4 text-center text-xs", p.value === null ? "text-[var(--iw-text-muted)]" : "text-[var(--iw-error)]"]),
					"data-error": String(p.value !== null)
				}, g(p.value ?? m(s)("create.panel_empty")), 11, Ue)) : (i(), _(Be, {
					key: e.scene.active_image_id,
					"image-id": e.scene.active_image_id,
					alt: f.value,
					"read-image": e.readImage,
					"image-class": "block w-full h-full object-cover",
					zoomable: ""
				}, {
					default: a(() => [v("div", V, g(m(s)("create.panel_missing")), 1)]),
					_: 1
				}, 8, [
					"image-id",
					"alt",
					"read-image"
				])),
				e.numbered ? (i(), w("span", We, g(e.index + 1), 1)) : d("", !0),
				e.layout === "page" ? (i(), w("span", H, [T(j, {
					icon: m(N),
					size: "sm",
					label: m(s)("create.panel_regenerate"),
					disabled: e.pending,
					onClick: n[0] ||= (e) => o("regenerate")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), T(j, {
					icon: m(M),
					size: "sm",
					label: m(s)("create.panel_edit_prompt"),
					pressed: c.value,
					onClick: n[1] ||= (e) => c.value = !c.value
				}, null, 8, [
					"icon",
					"label",
					"pressed"
				])])) : d("", !0)
			], 4),
			p.value !== null && !e.pending && e.scene.active_image_id !== null ? (i(), w("p", Ge, g(p.value), 1)) : d("", !0),
			e.source === null ? d("", !0) : (i(), w("figcaption", {
				key: 1,
				class: "px-3 py-2 text-xs text-[var(--iw-text-secondary)] bg-[var(--iw-surface)] border-t border-[var(--iw-hairline)] line-clamp-2",
				title: e.source
			}, g(e.source), 9, Ke)),
			e.layout === "list" ? (i(), w("figcaption", qe, [
				v("span", Je, g(f.value), 1),
				v("div", Ye, [T(P, {
					icon: m(N),
					label: m(s)("create.panel_regenerate"),
					variant: "ghost",
					size: "xs",
					disabled: e.pending,
					onClick: n[2] ||= (e) => o("regenerate")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), T(P, {
					icon: m(M),
					label: m(s)("create.panel_edit_prompt"),
					variant: "ghost",
					size: "xs",
					onClick: n[3] ||= (e) => c.value = !c.value
				}, null, 8, ["icon", "label"])]),
				v("div", Xe, [T(j, {
					icon: m(N),
					size: "sm",
					label: m(s)("create.panel_regenerate"),
					disabled: e.pending,
					onClick: n[4] ||= (e) => o("regenerate")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), T(j, {
					icon: m(M),
					size: "sm",
					label: m(s)("create.panel_edit_prompt"),
					pressed: c.value,
					onClick: n[5] ||= (e) => c.value = !c.value
				}, null, 8, [
					"icon",
					"label",
					"pressed"
				])])
			])) : d("", !0),
			c.value ? (i(), w("div", U, [T(ve, {
				id: m(l),
				mode: "danbooru",
				compact: "",
				label: m(s)("create.scene_tags_label"),
				"model-value": e.scene.positive_prompt,
				"onUpdate:modelValue": n[6] ||= (e) => o("update:prompt", e)
			}, null, 8, [
				"id",
				"label",
				"model-value"
			])])) : d("", !0)
		], 8, z));
	}
}), W = ["data-disabled"], G = { class: "grid grid-cols-1 sm:grid-cols-[152px_minmax(0,1fr)] gap-4 items-start" }, Qe = { class: "absolute top-2 left-2 z-10 inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[rgba(14,14,20,0.76)] backdrop-blur-md text-[#f5f3ee] iw-mono text-[11.5px] font-semibold" }, $e = {
	key: 0,
	class: "flex flex-col items-center justify-center gap-2 w-full h-full p-3 text-center text-xs text-[var(--iw-text-muted)]"
}, K = {
	class: "inline-flex animate-spin text-[var(--iw-accent)]",
	"aria-hidden": "true"
}, et = { class: "flex items-center justify-center w-full h-full p-3 text-center text-xs text-[var(--iw-error)]" }, tt = {
	key: 2,
	class: "flex flex-col items-center justify-center gap-1.5 w-full h-full p-3 text-center text-xs text-[var(--iw-text-muted)]"
}, nt = { class: "iw-stack iw-stack--sm min-w-0" }, rt = { class: "iw-row iw-row--between" }, q = { class: "iw-row flex-wrap gap-1.5" }, J = {
	key: 0,
	class: "min-w-[144px]"
}, it = { class: "iw-row gap-1 shrink-0" }, at = ["value", "aria-label"], Y = {
	key: 0,
	class: "px-3 py-2 rounded-[10px] bg-[var(--iw-sunken)] text-[12.5px] text-[var(--iw-text-secondary)] leading-relaxed border-l-[2.5px] border-l-[var(--iw-accent)]"
}, ot = {
	key: 1,
	class: "iw-field-error",
	role: "alert"
}, st = /* @__PURE__ */ n({
	__name: "SceneCard",
	props: {
		scene: {},
		index: {},
		total: { default: 1 },
		pending: {
			type: Boolean,
			default: !1
		},
		sizes: {},
		readImage: {
			type: Function,
			default: void 0
		}
	},
	emits: [
		"change",
		"move",
		"generate",
		"remove"
	],
	setup(e, { emit: n }) {
		let r = e, s = n, { t: c } = ee(), l = b(() => {
			let { width: e, height: t } = r.scene.size;
			return e === t ? "square" : e > t ? "landscape" : "portrait";
		}), u = b(() => [
			{
				value: "portrait",
				label: c("create.frame.portrait")
			},
			{
				value: "landscape",
				label: c("create.frame.landscape")
			},
			{
				value: "square",
				label: c("create.frame.square")
			}
		]), f = t(), p = b(() => String(r.index + 1).padStart(2, "0")), te = b(() => `${String(r.scene.size.width)} / ${String(r.scene.size.height)}`), x = (e) => `${String(e.width)}x${String(e.height)}`, S = b(() => (r.sizes.some((e) => x(e) === x(r.scene.size)) ? r.sizes : [r.scene.size, ...r.sizes]).map((e) => ({
			value: x(e),
			label: `${xe(e)} · ${String(e.width)} × ${String(e.height)}`
		})));
		function ne(e) {
			let t = r.sizes.find((t) => x(t) === e);
			t !== void 0 && s("change", { size: { ...t } }, !1);
		}
		function re(e) {
			let t = Me[e];
			s("change", { size: { ...t } }, !1);
		}
		return (t, n) => (i(), w("article", {
			class: y(["iw-card !p-4 transition-opacity", !e.scene.enabled && "opacity-60"]),
			"data-disabled": String(!e.scene.enabled)
		}, [v("div", G, [v("div", {
			class: "relative rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] max-sm:max-w-[220px]",
			style: ie({ aspectRatio: te.value })
		}, [v("div", Qe, [T(Te, {
			"model-value": e.scene.enabled,
			label: m(c)("create.scene_enabled", { n: e.index + 1 }),
			"label-hidden": "",
			"onUpdate:modelValue": n[0] ||= (e) => s("change", { enabled: e === !0 }, !1)
		}, null, 8, ["model-value", "label"]), v("span", null, g(p.value), 1)]), e.pending ? (i(), w("div", $e, [v("span", K, [T(C, {
			icon: m(D),
			size: 18
		}, null, 8, ["icon"])]), v("span", null, g(m(c)("create.panel_pending")), 1)])) : e.scene.active_image_id !== null && e.readImage !== void 0 ? (i(), _(Be, {
			key: e.scene.active_image_id,
			"image-id": e.scene.active_image_id,
			alt: e.scene.scene || e.scene.positive_prompt,
			"read-image": e.readImage,
			"image-class": "block w-full h-full object-cover",
			zoomable: ""
		}, {
			default: a(() => [v("div", et, g(m(c)("create.panel_missing")), 1)]),
			_: 1
		}, 8, [
			"image-id",
			"alt",
			"read-image"
		])) : (i(), w("div", tt, [T(C, {
			icon: m(A),
			size: 20
		}, null, 8, ["icon"]), v("span", null, g(m(c)("create.panel_empty")), 1)]))], 4), v("div", nt, [
			v("div", rt, [v("div", q, [(i(!0), w(h, null, o(e.scene.characters, (e) => (i(), w("span", {
				key: e,
				class: "iw-badge iw-badge--accent"
			}, g(e), 1))), 128)), e.sizes.length > 0 ? (i(), w("div", J, [T(O, {
				size: "sm",
				"model-value": x(e.scene.size),
				options: S.value,
				placeholder: m(c)("create.frame_label"),
				"aria-label": m(c)("create.frame_label"),
				"onUpdate:modelValue": ne
			}, null, 8, [
				"model-value",
				"options",
				"placeholder",
				"aria-label"
			])])) : (i(), _(Pe, {
				key: 1,
				"model-value": l.value,
				options: u.value,
				label: m(c)("create.frame_label"),
				"onUpdate:modelValue": re
			}, null, 8, [
				"model-value",
				"options",
				"label"
			]))]), v("div", it, [
				T(P, {
					icon: m(N),
					label: e.scene.active_image_id === null ? m(c)("create.scene_generate") : m(c)("create.panel_regenerate"),
					variant: "soft",
					size: "xs",
					pending: e.pending,
					disabled: e.pending,
					onClick: n[1] ||= (e) => s("generate")
				}, null, 8, [
					"icon",
					"label",
					"pending",
					"disabled"
				]),
				T(j, {
					icon: m(k),
					size: "sm",
					label: m(c)("create.scene_move_up"),
					disabled: e.index === 0,
					onClick: n[2] ||= (e) => s("move", -1)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				T(j, {
					icon: m(he),
					size: "sm",
					label: m(c)("create.scene_move_down"),
					disabled: e.index >= e.total - 1,
					onClick: n[3] ||= (e) => s("move", 1)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				T(j, {
					icon: m(Oe),
					size: "sm",
					destructive: "",
					label: m(c)("create.scene_remove"),
					onClick: n[4] ||= (e) => s("remove")
				}, null, 8, ["icon", "label"])
			])]),
			v("textarea", {
				class: "iw-textarea !min-h-[62px]",
				rows: "2",
				value: e.scene.scene,
				"aria-label": m(c)("create.scene_text_label", { n: e.index + 1 }),
				onInput: n[5] ||= (e) => s("change", { scene: e.target.value }, !0)
			}, null, 40, at),
			e.scene.excerpt === "" ? d("", !0) : (i(), w("div", Y, g(e.scene.excerpt), 1)),
			T(ve, {
				id: m(f),
				mode: "danbooru",
				compact: "",
				label: m(c)("create.scene_tags_label"),
				"model-value": e.scene.positive_prompt,
				"onUpdate:modelValue": n[6] ||= (e) => s("change", { positive_prompt: e }, !0)
			}, null, 8, [
				"id",
				"label",
				"model-value"
			]),
			e.scene.last_error !== null && !e.pending ? (i(), w("p", ot, g(m(c)("create.scene_failed", { reason: m(E)(m(c), e.scene.last_error) })), 1)) : d("", !0)
		])])], 10, W));
	}
}), X = { class: "iw-stack iw-stack--sm" }, ct = { class: "iw-row iw-row--between" }, lt = { class: "iw-row gap-2" }, ut = { class: "text-[13.5px] font-medium text-[var(--iw-text)]" }, dt = { class: "iw-hint m-0" }, ft = ["aria-label"], pt = [
	"data-in-range",
	"data-edge",
	"data-user",
	"aria-pressed",
	"onClick"
], Z = { class: "w-8 shrink-0 flex justify-center pt-0.5" }, mt = {
	key: 0,
	class: "iw-badge iw-badge--accent"
}, ht = {
	key: 1,
	class: "iw-mono text-[11.5px] text-[var(--iw-text-muted)]"
}, gt = { class: "min-w-0 flex-1 flex flex-col gap-0.5" }, _t = { class: "flex items-center gap-1.5" }, vt = { class: "text-[13px] font-semibold text-[var(--iw-text)]" }, yt = { class: "iw-mono text-[11.5px] text-[var(--iw-text-muted)]" }, bt = { class: "text-[12.5px] leading-snug line-clamp-2" }, xt = 40, St = /* @__PURE__ */ n({
	__name: "StripRange",
	props: {
		messages: {},
		from: {},
		to: {}
	},
	emits: ["change"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: a } = ee(), s = S(xt), c = b(() => n.messages.slice(-s.value)), l = b(() => n.messages.filter((e) => e.message_id >= n.from && e.message_id <= n.to).length), u = S(null);
		function f(e) {
			if (u.value === null) {
				u.value = e, r("change", e, e);
				return;
			}
			r("change", Math.min(u.value, e), Math.max(u.value, e)), u.value = null;
		}
		function p() {
			let e = n.messages.findLast((e) => !e.is_user);
			e !== void 0 && (u.value = null, r("change", e.message_id, e.message_id));
		}
		function te(e) {
			return e === n.from && e === n.to || e === n.from ? a("create.range_from") : e === n.to ? a("create.range_to") : "";
		}
		function x(e) {
			return e.slice(0, 400).replace(/\s+/gu, " ").trim();
		}
		return (t, n) => (i(), w("div", X, [
			v("div", ct, [v("div", lt, [T(C, {
				icon: m(L),
				size: 16,
				class: "text-[var(--iw-accent)]"
			}, null, 8, ["icon"]), v("span", ut, g(m(a)("create.range_summary", {
				from: `#${e.from}`,
				to: `#${e.to}`,
				n: l.value
			})), 1)]), T(P, {
				label: m(a)("create.range_latest"),
				variant: "soft",
				size: "xs",
				onClick: p
			}, null, 8, ["label"])]),
			v("p", dt, g(u.value === null ? m(a)("create.range_hint_start") : m(a)("create.range_hint_end")), 1),
			v("div", {
				class: "flex flex-col gap-1.5 max-h-[290px] overflow-y-auto p-1.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)]",
				role: "group",
				"aria-label": m(a)("create.range_label")
			}, [c.value.length < e.messages.length ? (i(), _(P, {
				key: 0,
				label: m(a)("create.range_more"),
				variant: "ghost",
				size: "sm",
				onClick: n[0] ||= (e) => s.value += xt
			}, null, 8, ["label"])) : d("", !0), (i(!0), w(h, null, o(c.value, (t) => (i(), w("button", {
				key: t.message_id,
				type: "button",
				class: y(["w-full px-3 py-2.5 rounded-[11px] border text-left flex items-start gap-2.5 transition-colors", [t.message_id >= e.from && t.message_id <= e.to ? "bg-[var(--iw-accent-soft)] text-[var(--iw-text)]" : "bg-transparent text-[var(--iw-text-secondary)] hover:bg-[var(--iw-hover)]", t.message_id === e.from || t.message_id === e.to ? "border-[var(--iw-accent)]/45" : "border-transparent"]]),
				"data-in-range": String(t.message_id >= e.from && t.message_id <= e.to),
				"data-edge": String(t.message_id === e.from || t.message_id === e.to),
				"data-user": String(t.is_user),
				"aria-pressed": t.message_id >= e.from && t.message_id <= e.to,
				onClick: (e) => f(t.message_id)
			}, [v("span", Z, [te(t.message_id) === "" ? (i(), w("span", ht, " #" + g(t.message_id), 1)) : (i(), w("span", mt, g(te(t.message_id)), 1))]), v("span", gt, [v("span", _t, [v("strong", vt, g(t.name), 1), v("span", yt, " #" + g(t.message_id), 1)]), v("span", bt, g(x(t.text)), 1)])], 10, pt))), 128))], 8, ft)
		]));
	}
}), Ct = {
	key: 0,
	class: "flex flex-col gap-1.5 p-3 rounded-[13px] bg-[var(--iw-accent-soft)] border border-[var(--iw-accent)]/25",
	"data-testid": "create-pinia-queue-card"
}, wt = { class: "flex items-center justify-between gap-2 text-xs font-semibold text-[var(--iw-accent-text)]" }, Tt = { class: "inline-flex items-center gap-1.5" }, Et = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, Dt = { class: "iw-rail-thumb inline-grid place-items-center text-[var(--iw-text-muted)]" }, Ot = { class: "iw-main-inner" }, kt = { class: "iw-row iw-row--between" }, At = {
	key: 1,
	class: "iw-badge iw-badge--accent iw-badge--pill"
}, jt = {
	key: 0,
	class: "iw-field-error",
	role: "alert"
}, Mt = { class: "iw-badge iw-mono tc-tabular-nums" }, Nt = ["placeholder", "aria-label"], Pt = { class: "iw-grid-asymmetric" }, Ft = { class: "iw-row flex-wrap gap-2" }, It = ["aria-pressed", "onClick"], Lt = { class: "iw-row gap-3" }, Rt = { class: "m-0 text-[13px] text-[var(--iw-text-secondary)] leading-relaxed line-clamp-3" }, zt = { class: "iw-grid-asymmetric" }, Bt = { class: "iw-row gap-3" }, Vt = {
	key: 0,
	class: "iw-grid-2"
}, Ht = { class: "iw-grid-2" }, Ut = { class: "iw-row justify-end" }, Wt = {
	key: 5,
	class: "iw-stack iw-stack--sm"
}, Gt = { class: "iw-row iw-row--between" }, Kt = { class: "iw-row gap-2" }, qt = { class: "iw-card-title" }, Jt = { class: "iw-badge iw-badge--pill" }, Yt = { class: "iw-row gap-2" }, Xt = {
	key: 0,
	class: "iw-empty"
}, Zt = { class: "iw-row gap-2" }, Qt = ["aria-pressed"], $t = { class: "flex flex-col gap-3 p-3 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)]" }, en = ["data-narrow"], tn = 4e3, nn = 4, rn = /* @__PURE__ */ n({
	__name: "CreateView",
	props: {
		state: {},
		controller: {}
	},
	setup(t) {
		let { t: n, locale: s } = ee(), l = r(Ae, null), x = r(ke, S(null)), D = ce(), O = se(), he = le(), k = oe(), A = b(() => O.settings?.illustration.strip ?? e), xe = b(() => O.settings?.illustration.story_max_scenes ?? 6), j = S(xe.value);
		u(xe, (e) => {
			j.value = e;
		});
		let Te = S(!0), Me = S("");
		function Ne(e) {
			return he.records.find((t) => t.id === e)?.media_type ?? "image/png";
		}
		async function L(e) {
			let t = await he.read_bytes(e);
			return new Blob([new Uint8Array(t)], { type: Ne(e) });
		}
		async function Re(e) {
			let t = await he.read_thumbnail(e);
			return new Blob([new Uint8Array(t)], { type: "image/webp" });
		}
		let R = b(() => D.selected), z = b(() => R.value?.kind ?? D.mode);
		function Ve(e) {
			return e.scenes.some((e) => e.active_image_id !== null);
		}
		function He(e) {
			return e !== null && Ve(e) ? "panels" : "plan";
		}
		let B = S(He(R.value));
		function V(e) {
			D.select(e), Te.value = !0, B.value = He(R.value);
		}
		let Ue = b(() => [
			{
				value: "story",
				label: n("create.mode.story")
			},
			{
				value: "prompt",
				label: n("create.mode.prompt")
			},
			{
				value: "strip",
				label: n("create.mode.strip")
			}
		]), We = b(() => new Intl.DateTimeFormat(s.value, {
			month: "numeric",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		}));
		function H(e) {
			switch (e) {
				case "story": return n("create.mode.story");
				case "prompt": return n("create.mode.prompt");
				case "strip": return n("create.mode.strip");
			}
		}
		function Ge(e) {
			switch (e) {
				case "story": return ge;
				case "prompt": return Le;
				case "strip": return Ie;
			}
		}
		function Ke(e) {
			return e.scenes.filter((e) => e.active_image_id !== null).length;
		}
		function qe(e) {
			let t = Ke(e), r = e.kind === "strip" ? n("create.panel_count", t) : n("create.picture_count", t);
			return `${H(e.kind)} · ${r} · ${We.value.format(new Date(e.created_at))}`;
		}
		function Je(e) {
			return e.scenes.find((e) => e.active_image_id !== null)?.active_image_id ?? null;
		}
		let Ye = b(() => {
			let e = Me.value.trim().toLowerCase();
			return e === "" ? D.list : D.list.filter((t) => t.display_name.toLowerCase().includes(e) || t.story.toLowerCase().includes(e) || H(t.kind).toLowerCase().includes(e));
		}), Xe = b(() => Ye.value.map((e) => ({
			id: e.id,
			title: e.display_name,
			subtitle: qe(e)
		})));
		function U(e) {
			return D.list.find((t) => t.id === e);
		}
		let W = S(!1), G = S("");
		function Qe() {
			R.value !== null && (G.value = R.value.display_name, W.value = !0);
		}
		function $e() {
			let e = R.value, t = G.value.trim();
			e !== null && t !== "" && (D.edit(e.id, (e) => {
				e.display_name = t;
			}), W.value = !1);
		}
		let K = S(!1);
		async function et() {
			let e = R.value;
			if (e === null || K.value) return;
			K.value = !0;
			let t = await D.duplicate(e.id, n("common.labels.copy_name", { name: e.display_name }));
			K.value = !1, t !== null && (D.selected_id === e.id && V(t.id), t.saved && k.success(n("create.duplicated")));
		}
		function tt() {
			let e = R.value;
			if (e === null) return;
			let t = e.id;
			V(null), D.remove(t, () => {
				D.selected_id === null && V(t);
			});
		}
		let nt = S([]), rt = b(() => R.value !== null && D.story_edits.has(R.value.id)), q = b({
			get: () => (R.value === null ? void 0 : D.story_edits.get(R.value.id)) ?? D.new_story,
			set: (e) => {
				R.value === null ? D.new_story = e : D.story_edits.set(R.value.id, e);
			}
		}), J = b({
			get: () => q.value.text,
			set: (e) => {
				q.value = {
					...q.value,
					text: e
				};
			}
		}), it = b(() => [.../* @__PURE__ */ new Set([...nt.value, ...q.value.worldbooks])]);
		c(async () => {
			try {
				nt.value = await O.list_worldbooks();
			} catch {
				nt.value = [];
			}
		});
		function at(e) {
			let t = q.value.worldbooks;
			q.value = {
				...q.value,
				worldbooks: t.includes(e) ? t.filter((t) => t !== e) : [...t, e]
			};
		}
		function Y(e) {
			let t = e.trim().split(/\r?\n/u)[0]?.trim() ?? "";
			return t.length > 28 ? `${t.slice(0, 28)}...` : t;
		}
		function ot(e, t) {
			return {
				id: crypto.randomUUID(),
				display_name: t,
				kind: e,
				created_at: (/* @__PURE__ */ new Date()).toISOString(),
				story: "",
				worldbooks: [],
				chat_id: null,
				from_message: null,
				to_message: null,
				style: A.value.style,
				scenes: []
			};
		}
		function X(e, t) {
			D.selected_id === e.id && (e.id !== null || D.mode === e.kind) && (D.select(t), B.value = "plan");
		}
		async function ct(e, t) {
			let n = t.text.trim();
			if (l === null || n === "") return;
			let r = {
				id: e,
				kind: "story"
			}, i = e !== null && D.story_edits.has(e), a = Math.min(12, Math.max(1, Math.round(j.value))), o = await D.plan(r, () => l.plan_story(n, t.worldbooks, a));
			if (o !== null) {
				if (e === null) {
					let e = ot("story", Y(n));
					e.story = n, e.worldbooks = [...t.worldbooks], e.scenes = [...o], D.add(e), D.new_story.text === t.text && (D.new_story = {
						text: "",
						worldbooks: []
					}), X(r, e.id);
					return;
				}
				i && !D.story_edits.has(e) || (D.edit(e, (e) => {
					e.display_name === Y(e.story) && (e.display_name = Y(n)), e.story = n, e.worldbooks = [...t.worldbooks], e.scenes = [...o];
				}), D.story_edits.get(e)?.text === t.text && D.story_edits.delete(e), X(r, e));
			}
		}
		function lt() {
			let e = R.value;
			e !== null && D.story_edits.set(e.id, {
				text: e.story,
				worldbooks: e.worldbooks
			});
		}
		function ut() {
			R.value !== null && D.story_edits.delete(R.value.id);
		}
		async function dt() {
			let e = R.value;
			e?.kind === "story" ? await ct(e.id, {
				text: e.story,
				worldbooks: e.worldbooks
			}) : e?.kind === "strip" && await on();
		}
		let ft = b(() => z.value === "story" && (R.value === null || rt.value)), pt = S(null), Z = S([]), mt = S(null), ht = S(!1), gt = 0, _t = S(0), vt = S(0), yt = S(A.value.style), bt = S(A.value.max_panels), xt = b(() => [{
			value: "strip",
			label: n("create.style.strip")
		}, {
			value: "default",
			label: n("create.style.default")
		}]);
		async function rn() {
			if (l === null) return;
			let e = gt += 1;
			ht.value = !0, mt.value = null;
			try {
				let { chat_id: t, messages: n } = await l.strip_messages();
				if (e !== gt) return;
				pt.value = t, Z.value = n;
				let r = n.findLast((e) => !e.is_user) ?? n.at(-1);
				_t.value = r?.message_id ?? 0, vt.value = r?.message_id ?? 0;
			} catch (t) {
				e === gt && (mt.value = ue(t) === "no_chat_open" ? n("create.strip_no_chat") : E(n, t), Z.value = []);
			} finally {
				e === gt && (ht.value = !1);
			}
		}
		let an = b(() => {
			let e = O.settings?.illustration;
			return e === void 0 ? [] : je(e, R.value?.kind === "strip" ? x.value : null);
		});
		u(() => [R.value === null && D.mode === "strip", x.value], ([e]) => {
			e && (yt.value = A.value.style, bt.value = A.value.max_panels, rn());
		}, { immediate: !0 });
		async function on() {
			if (l === null) return;
			let e = R.value, t = {
				id: e?.id ?? null,
				kind: "strip"
			}, r = e?.from_message ?? _t.value, i = e?.to_message ?? vt.value, a = pt.value, o = yt.value, s = e === null ? bt.value : A.value.max_panels, c = await D.plan(t, async () => {
				if (e !== null && (await l.strip_messages()).chat_id !== e.chat_id) throw new de("strip_other_chat", "The strip belongs to another chat");
				return l.plan_strip(r, i, s);
			});
			if (c === null) return;
			if (t.id !== null) {
				D.edit(t.id, (e) => {
					e.scenes = [...c];
				}), X(t, t.id);
				return;
			}
			let u = ot("strip", n("create.strip_title", {
				from: String(r),
				to: String(i)
			}));
			u.chat_id = a, u.from_message = r, u.to_message = i, u.style = o, u.scenes = [...c], D.add(u), X(t, u.id);
		}
		function sn(e) {
			let t = e.scenes.at(-1);
			return t === void 0 ? {
				positive: "",
				negative: "",
				size: {
					width: 832,
					height: 1216
				},
				count: 1
			} : {
				positive: t.positive_prompt,
				negative: t.negative_prompt,
				size: { ...t.size },
				count: 1
			};
		}
		let Q = b(() => {
			let e = R.value;
			return e === null ? D.new_prompt : D.prompt_edits.get(e.id) ?? sn(e);
		});
		function cn(e) {
			let t = {
				...Q.value,
				...e
			};
			R.value === null ? D.new_prompt = t : D.prompt_edits.set(R.value.id, t);
		}
		let ln = b(() => R.value?.scenes.some((e) => D.pending.has(e.id)) ?? !1);
		function un() {
			let { positive: e, negative: t, size: n, count: r } = Q.value;
			if (l === null || e.trim() === "" || ln.value) return;
			let i = Array.from({ length: r }, () => ({
				id: crypto.randomUUID(),
				enabled: !0,
				scene: "",
				excerpt: "",
				characters: [],
				size: { ...n },
				positive_prompt: e,
				negative_prompt: t,
				character_prompts: [],
				image_ids: [],
				active_image_id: null,
				last_error: null
			})), a = R.value, o;
			if (a !== null) o = a.id, D.edit(o, (e) => {
				e.scenes.push(...i);
			});
			else {
				let t = ot("prompt", Y(e));
				t.scenes = i, o = t.id, D.add(t), D.prompt_edits.set(o, D.new_prompt), D.select(o);
			}
			D.generate(l, o, i.map((e) => e.id));
		}
		let dn = b(() => R.value?.scenes.filter((e) => e.enabled).length ?? 0), fn = b(() => R.value?.scenes.filter((e) => e.enabled && e.active_image_id === null && !D.pending.has(e.id)) ?? []), pn = b(() => R.value?.scenes.filter((e) => e.enabled || e.active_image_id !== null || D.pending.has(e.id)) ?? []), $ = S(!1), mn = b(() => ze(pn.value)), hn = S(!1);
		function gn(e, t, n) {
			let r = R.value;
			r !== null && D.edit(r.id, (n) => {
				let r = n.scenes.find((t) => t.id === e);
				r !== void 0 && Object.assign(r, t);
			}, { debounce: n });
		}
		function _n() {
			let e = R.value;
			if (e === null) return;
			let t = an.value[0] ?? {
				width: 832,
				height: 1216
			};
			D.edit(e.id, (e) => {
				e.scenes.push({
					id: crypto.randomUUID(),
					enabled: !0,
					scene: "",
					excerpt: "",
					characters: [],
					size: { ...t },
					positive_prompt: "",
					negative_prompt: "",
					character_prompts: [],
					image_ids: [],
					active_image_id: null,
					last_error: null
				});
			});
		}
		function vn(e, t) {
			let n = R.value;
			n !== null && D.edit(n.id, (n) => {
				let r = n.scenes.findIndex((t) => t.id === e), i = r + t;
				if (r < 0 || i < 0 || i >= n.scenes.length) return;
				let [a] = n.scenes.splice(r, 1);
				a !== void 0 && n.scenes.splice(i, 0, a);
			});
		}
		function yn(e) {
			let t = R.value;
			if (t === null) return;
			let n = t.scenes.findIndex((t) => t.id === e), r = n >= 0 ? t.scenes[n] : void 0;
			r !== void 0 && D.remove_scene(t.id, e, r.scene || `#${String(n + 1)}`);
		}
		function bn() {
			let e = R.value;
			if (l === null || e === null) return;
			let t = fn.value.map((e) => e.id);
			B.value = "panels", D.generate(l, e.id, t);
		}
		function xn(e) {
			let t = R.value;
			l !== null && t !== null && D.generate(l, t.id, [e]);
		}
		async function Sn(e) {
			let t = URL.createObjectURL(e);
			try {
				return await new Promise((e, n) => {
					let r = new Image();
					r.onload = () => {
						e(r);
					}, r.onerror = () => {
						n(new de("image_unreadable", "Failed to decode panel image"));
					}, r.src = t;
				});
			} finally {
				URL.revokeObjectURL(t);
			}
		}
		async function Cn() {
			let e = R.value;
			if (e === null || hn.value) return;
			let t = ze(pn.value.filter((e) => e.active_image_id !== null));
			if (t.length === 0) {
				k.warning(n("create.export_page_empty"));
				return;
			}
			hn.value = !0;
			try {
				let r = 1392, i = /* @__PURE__ */ new Map();
				for (let e of t) for (let t of e.cells) {
					let e = t.item.active_image_id;
					if (e !== null && !i.has(e)) {
						let t = await L(e);
						i.set(e, await Sn(t));
					}
				}
				let a = t.map((e) => {
					let t = e.cells.reduce((e, t) => e + t.ratio, 0), n = e.narrow ? r * .5 : r - 16 * Math.max(0, e.cells.length - 1);
					return Math.round(n / Math.max(.2, t));
				}), o = 48 + a.reduce((e, t) => e + t, 0) + 16 * Math.max(0, t.length - 1), s = document.createElement("canvas");
				s.width = 1440, s.height = o;
				let c = s.getContext("2d");
				if (c === null) throw new de("page_too_large", "The browser has no canvas of this size");
				c.fillStyle = "#16161c", c.fillRect(0, 0, s.width, s.height);
				let l = 24;
				t.forEach((e, t) => {
					let n = a[t] ?? 480, r = 24;
					e.cells.forEach((e) => {
						let t = Math.round(n * e.ratio), a = e.item.active_image_id, o = a === null ? void 0 : i.get(a);
						o !== void 0 && c.drawImage(o, r, l, t, n), r += t + 16;
					}), l += n + 16;
				});
				let u = await new Promise((e) => {
					s.toBlob(e, "image/png");
				});
				if (u === null) throw new de("page_too_large", "The browser cannot encode a canvas of this size");
				let d = URL.createObjectURL(u), f = document.createElement("a");
				f.href = d, f.download = `${e.display_name || "inkwell-comic"}.png`, f.click(), URL.revokeObjectURL(d), k.success(n("create.export_page_done"));
			} catch (e) {
				k.error(n("create.save_failed", { reason: E(n, e) }));
			} finally {
				hn.value = !1;
			}
		}
		let wn = b(() => R.value?.display_name ?? n("create.title")), Tn = b(() => {
			let e = R.value;
			if (e === null) switch (D.mode) {
				case "story": return n("create.description.story");
				case "prompt": return n("create.description.prompt");
				case "strip": return n("create.description.strip");
			}
			let t = e.scenes.length;
			switch (e.kind) {
				case "story": return n("create.summary.story", { n: t });
				case "prompt": return n("create.description.prompt");
				case "strip": return n("create.summary.strip", {
					from: String(e.from_message ?? ""),
					to: String(e.to_message ?? ""),
					n: t,
					style: e.style === "strip" ? n("create.style.strip") : n("create.style.default")
				});
			}
		}), En = b(() => {
			let e = D.selected_id, { plan_error: t } = D;
			if (t?.target.id === e && t.target.kind === z.value) return n("create.plan_failed", { reason: E(n, t.code) });
			let r = e === null ? void 0 : D.save_errors.get(e);
			return r === void 0 ? null : n("create.save_failed", { reason: E(n, r) });
		});
		return (e, t) => m(l) === null ? (i(), _(me, {
			key: 0,
			status: "empty",
			"empty-title": m(n)("create.unavailable_title"),
			"empty-message": m(n)("create.unavailable_message")
		}, null, 8, ["empty-title", "empty-message"])) : (i(), _(m(Fe), {
			key: 1,
			"detail-open": Te.value,
			"onUpdate:detailOpen": t[25] ||= (e) => Te.value = e,
			mode: "drawer",
			"rail-aria-label": m(n)("create.history_label"),
			"back-label": m(n)("create.history_label"),
			"detail-title": wn.value
		}, {
			rail: a(() => [T(m(_e), {
				title: m(n)("create.history_recent"),
				items: Xe.value,
				"selected-id": R.value?.id ?? null,
				"search-query": Me.value,
				"search-placeholder": m(n)("create.search_placeholder"),
				"new-label": m(n)("create.new"),
				"empty-text": m(n)("create.history_empty"),
				"onUpdate:searchQuery": t[0] ||= (e) => Me.value = e,
				onSelect: t[1] ||= (e) => V(e),
				onCreate: t[2] ||= (e) => V(null)
			}, {
				filters: a(() => [m(D).active_queue_count > 0 ? (i(), w("div", Ct, [
					v("div", wt, [v("span", Tt, [t[26] ||= v("span", { class: "iw-dot iw-dot--pulse" }, null, -1), v("span", null, g(m(n)("create.queue_active", { n: m(D).active_queue_count })), 1)])]),
					t[27] ||= v("div", { class: "iw-meter-track" }, [v("div", { class: "iw-meter-fill w-2/3 animate-pulse" })], -1),
					v("span", Et, g(m(n)("create.queue_persists_hint")), 1)
				])) : d("", !0)]),
				"item-leading": a(({ item: e }) => [v("span", Dt, [U(e.id) && Je(U(e.id)) !== null ? (i(), _(Be, {
					key: 0,
					"image-id": Je(U(e.id)) ?? "",
					alt: "",
					"image-class": "w-full h-full object-cover",
					"read-image": Re
				}, {
					default: a(() => [T(C, {
						icon: Ge(U(e.id).kind),
						size: 18
					}, null, 8, ["icon"])]),
					_: 2
				}, 1032, ["image-id"])) : U(e.id) ? (i(), _(C, {
					key: 1,
					icon: Ge(U(e.id).kind),
					size: 18
				}, null, 8, ["icon"])) : d("", !0)])]),
				_: 1
			}, 8, [
				"title",
				"items",
				"selected-id",
				"search-query",
				"search-placeholder",
				"new-label",
				"empty-text"
			])]),
			"drawer-actions": a(() => [T(P, {
				icon: m(Ce),
				label: m(n)("create.new"),
				variant: "soft",
				size: "xs",
				onClick: t[3] ||= (e) => V(null)
			}, null, 8, ["icon", "label"])]),
			default: a(() => [v("div", Ot, [
				T(m(Ee), {
					title: wn.value,
					subtitle: Tn.value,
					badge: H(z.value),
					"badge-variant": "accent"
				}, ae({ _: 2 }, [R.value === null ? void 0 : {
					name: "actions",
					fn: a(() => [
						T(P, {
							icon: m(M),
							label: m(n)("create.rename"),
							variant: "ghost",
							size: "sm",
							onClick: Qe
						}, null, 8, ["icon", "label"]),
						T(P, {
							icon: m(ye),
							label: m(n)("create.duplicate"),
							variant: "ghost",
							size: "sm",
							pending: K.value,
							onClick: t[4] ||= () => void et()
						}, null, 8, [
							"icon",
							"label",
							"pending"
						]),
						T(P, {
							icon: m(Oe),
							label: m(n)("create.delete"),
							variant: "destructive",
							size: "sm",
							onClick: tt
						}, null, 8, ["icon", "label"])
					]),
					key: "0"
				}]), 1032, [
					"title",
					"subtitle",
					"badge"
				]),
				v("div", kt, [R.value === null ? (i(), _(Pe, {
					key: 0,
					modelValue: m(D).mode,
					"onUpdate:modelValue": t[5] ||= (e) => m(D).mode = e,
					options: Ue.value,
					label: m(n)("create.mode_label")
				}, null, 8, [
					"modelValue",
					"options",
					"label"
				])) : d("", !0), m(D).active_queue_count > 0 ? (i(), w("span", At, [t[28] ||= v("span", { class: "iw-dot iw-dot--pulse" }, null, -1), f(" " + g(m(n)("create.queue_active", { n: m(D).active_queue_count })), 1)])) : d("", !0)]),
				En.value === null ? d("", !0) : (i(), w("p", jt, g(En.value), 1)),
				ft.value ? (i(), _(m(I), {
					key: 1,
					title: m(n)("create.story_label"),
					subtitle: m(n)("create.plan_story_hint", { n: j.value })
				}, {
					"header-action": a(() => [v("span", Mt, g(J.value.length) + " / " + g(tn), 1)]),
					default: a(() => [re(v("textarea", {
						"onUpdate:modelValue": t[6] ||= (e) => J.value = e,
						class: "iw-textarea !min-h-[120px]",
						maxlength: tn,
						placeholder: m(n)("create.story_placeholder"),
						"aria-label": m(n)("create.story_label")
					}, null, 8, Nt), [[ne, J.value]]), v("div", Pt, [it.value.length > 0 ? (i(), _(F, {
						key: 0,
						label: m(n)("create.worldbooks_label"),
						hint: m(n)("create.worldbooks_hint")
					}, {
						default: a(() => [v("div", Ft, [(i(!0), w(h, null, o(it.value, (e) => (i(), w("button", {
							key: e,
							type: "button",
							class: y(["iw-chip", q.value.worldbooks.includes(e) && "is-active"]),
							"aria-pressed": q.value.worldbooks.includes(e),
							onClick: (t) => at(e)
						}, [T(C, {
							icon: m(ge),
							size: 14
						}, null, 8, ["icon"]), f(" " + g(e), 1)], 10, It))), 128))])]),
						_: 1
					}, 8, ["label", "hint"])) : d("", !0), T(F, { label: m(n)("create.max_scenes_label") }, {
						default: a(({ fieldId: e }) => [v("div", Lt, [
							T(fe, {
								id: e,
								"model-value": j.value,
								label: m(n)("create.max_scenes_label"),
								min: 1,
								max: 12,
								"increment-label": m(n)("common.actions.increase"),
								"decrement-label": m(n)("common.actions.decrease"),
								"data-testid": "create-story-max-scenes",
								"onUpdate:modelValue": t[7] ||= (e) => j.value = e ?? 6
							}, null, 8, [
								"id",
								"model-value",
								"label",
								"increment-label",
								"decrement-label"
							]),
							T(P, {
								icon: m(De),
								label: m(n)("create.plan_story"),
								variant: "primary",
								pending: m(D).planning,
								disabled: J.value.trim() === "",
								onClick: t[8] ||= () => void ct(R.value?.id ?? null, q.value)
							}, null, 8, [
								"icon",
								"label",
								"pending",
								"disabled"
							]),
							rt.value ? (i(), _(P, {
								key: 0,
								label: m(n)("common.actions.cancel"),
								variant: "ghost",
								onClick: ut
							}, null, 8, ["label"])) : d("", !0)
						])]),
						_: 1
					}, 8, ["label"])])]),
					_: 1
				}, 8, ["title", "subtitle"])) : R.value !== null && R.value.kind === "story" ? (i(), _(m(I), {
					key: 2,
					variant: "tinted",
					title: R.value.worldbooks.length > 0 ? m(n)("create.story_summary_books", {
						n: R.value.story.length,
						books: R.value.worldbooks.join(m(s) === "zh-CN" ? "、" : ", ")
					}) : m(n)("create.story_summary", { n: R.value.story.length })
				}, {
					"header-action": a(() => [T(P, {
						icon: m(M),
						label: m(n)("create.edit_story"),
						variant: "ghost",
						size: "sm",
						onClick: lt
					}, null, 8, ["icon", "label"])]),
					default: a(() => [v("p", Rt, g(R.value.story), 1)]),
					_: 1
				}, 8, ["title"])) : d("", !0),
				z.value === "prompt" ? (i(), w(h, { key: 3 }, [T(m(I), {
					title: m(n)("create.mode.prompt"),
					subtitle: m(n)("create.generate_hint")
				}, {
					default: a(() => [
						T(ve, {
							"model-value": Q.value.positive,
							mode: "danbooru",
							label: m(n)("create.positive_label"),
							placeholder: m(n)("create.positive_hint"),
							"onUpdate:modelValue": t[9] ||= (e) => cn({ positive: e })
						}, null, 8, [
							"model-value",
							"label",
							"placeholder"
						]),
						T(ve, {
							"model-value": Q.value.negative,
							mode: "danbooru",
							compact: "",
							label: m(n)("create.negative_label"),
							"onUpdate:modelValue": t[10] ||= (e) => cn({ negative: e })
						}, null, 8, ["model-value", "label"]),
						v("div", zt, [T(Se, {
							"model-value": Q.value.size,
							"onUpdate:modelValue": t[11] ||= (e) => cn({ size: e })
						}, null, 8, ["model-value"]), T(F, { label: m(n)("create.count_label") }, {
							default: a(({ fieldId: e }) => [v("div", Bt, [T(fe, {
								id: e,
								"model-value": Q.value.count,
								label: m(n)("create.count_label"),
								min: 1,
								max: nn,
								"increment-label": m(n)("common.actions.increase"),
								"decrement-label": m(n)("common.actions.decrease"),
								"onUpdate:modelValue": t[12] ||= (e) => cn({ count: e ?? 1 })
							}, null, 8, [
								"id",
								"model-value",
								"label",
								"increment-label",
								"decrement-label"
							]), T(P, {
								icon: m(De),
								label: m(n)("create.generate_count", { n: Q.value.count }),
								variant: "primary",
								pending: ln.value,
								disabled: Q.value.positive.trim() === "",
								onClick: un
							}, null, 8, [
								"icon",
								"label",
								"pending",
								"disabled"
							])])]),
							_: 1
						}, 8, ["label"])])
					]),
					_: 1
				}, 8, ["title", "subtitle"]), R.value !== null && R.value.scenes.length > 0 ? (i(), w("div", Vt, [(i(!0), w(h, null, o(R.value.scenes, (e, t) => (i(), _(Ze, {
					key: e.id,
					scene: e,
					index: t,
					pending: m(D).pending.has(e.id),
					numbered: !1,
					layout: "list",
					source: null,
					"read-image": L,
					onRegenerate: (t) => xn(e.id),
					"onUpdate:prompt": (t) => gn(e.id, { positive_prompt: t }, !0)
				}, null, 8, [
					"scene",
					"index",
					"pending",
					"onRegenerate",
					"onUpdate:prompt"
				]))), 128))])) : d("", !0)], 64)) : d("", !0),
				R.value === null && m(D).mode === "strip" ? (i(), _(m(I), {
					key: 4,
					title: m(n)("create.mode.strip"),
					subtitle: m(n)("create.plan_strip_hint")
				}, {
					default: a(() => [ht.value || mt.value !== null ? (i(), _(me, {
						key: 0,
						status: ht.value ? "loading" : "error",
						"min-height": "160px",
						"error-message": mt.value ?? ""
					}, null, 8, ["status", "error-message"])) : (i(), w(h, { key: 1 }, [
						T(St, {
							messages: Z.value,
							from: _t.value,
							to: vt.value,
							onChange: t[13] ||= (e, t) => (_t.value = e, vt.value = t)
						}, null, 8, [
							"messages",
							"from",
							"to"
						]),
						v("div", Ht, [T(F, { label: m(n)("create.style_label") }, {
							default: a(() => [T(Pe, {
								modelValue: yt.value,
								"onUpdate:modelValue": t[14] ||= (e) => yt.value = e,
								options: xt.value,
								label: m(n)("create.style_label")
							}, null, 8, [
								"modelValue",
								"options",
								"label"
							])]),
							_: 1
						}, 8, ["label"]), T(F, { label: m(n)("create.max_panels_label") }, {
							default: a(({ fieldId: e }) => [T(fe, {
								id: e,
								"model-value": bt.value,
								label: m(n)("create.max_panels_label"),
								min: 1,
								max: 12,
								"increment-label": m(n)("common.actions.increase"),
								"decrement-label": m(n)("common.actions.decrease"),
								"onUpdate:modelValue": t[15] ||= (e) => bt.value = e ?? A.value.max_panels
							}, null, 8, [
								"id",
								"model-value",
								"label",
								"increment-label",
								"decrement-label"
							])]),
							_: 1
						}, 8, ["label"])]),
						v("div", Ut, [T(P, {
							icon: m(Ie),
							label: m(n)("create.plan_strip"),
							variant: "primary",
							pending: m(D).planning,
							disabled: Z.value.length === 0,
							onClick: t[16] ||= () => void on()
						}, null, 8, [
							"icon",
							"label",
							"pending",
							"disabled"
						])])
					], 64))]),
					_: 1
				}, 8, ["title", "subtitle"])) : d("", !0),
				R.value !== null && R.value.kind !== "prompt" && B.value === "plan" && !rt.value ? (i(), w("section", Wt, [
					v("div", Gt, [v("div", Kt, [v("h2", qt, g(R.value.kind === "strip" ? m(n)("create.panels_title") : m(n)("create.scenes_title")), 1), v("span", Jt, g(m(n)("create.scenes_selected", {
						n: dn.value,
						total: R.value.scenes.length
					})), 1)]), v("div", Yt, [
						T(P, {
							icon: m(Ce),
							label: m(n)("create.scene_add"),
							variant: "soft",
							size: "sm",
							onClick: _n
						}, null, 8, ["icon", "label"]),
						T(P, {
							icon: m(N),
							label: m(n)("create.replan"),
							variant: "ghost",
							size: "sm",
							pending: m(D).planning,
							onClick: t[17] ||= () => void dt()
						}, null, 8, [
							"icon",
							"label",
							"pending"
						]),
						Ve(R.value) ? (i(), _(P, {
							key: 0,
							label: m(n)("create.show_panels"),
							variant: "secondary",
							size: "sm",
							onClick: t[18] ||= (e) => B.value = "panels"
						}, null, 8, ["label"])) : d("", !0),
						T(P, {
							icon: m(De),
							label: m(n)("create.generate_count", { n: fn.value.length }),
							variant: "primary",
							size: "sm",
							disabled: fn.value.length === 0,
							onClick: bn
						}, null, 8, [
							"icon",
							"label",
							"disabled"
						])
					])]),
					R.value.scenes.length === 0 ? (i(), w("div", Xt, g(m(n)("create.scenes_empty")), 1)) : d("", !0),
					(i(!0), w(h, null, o(R.value.scenes, (e, t) => (i(), _(st, {
						key: e.id,
						scene: e,
						index: t,
						total: R.value.scenes.length,
						pending: m(D).pending.has(e.id),
						sizes: an.value,
						"read-image": L,
						onChange: (t, n) => gn(e.id, t, n),
						onMove: (t) => vn(e.id, t),
						onGenerate: (t) => xn(e.id),
						onRemove: (t) => yn(e.id)
					}, null, 8, [
						"scene",
						"index",
						"total",
						"pending",
						"sizes",
						"onChange",
						"onMove",
						"onGenerate",
						"onRemove"
					]))), 128))
				])) : d("", !0),
				R.value !== null && R.value.kind !== "prompt" && B.value === "panels" ? (i(), _(m(I), {
					key: 6,
					title: H(R.value.kind),
					subtitle: m(n)("create.panels_saved")
				}, {
					"header-action": a(() => [v("div", Zt, [
						v("button", {
							type: "button",
							class: y(["iw-chip", $.value && "is-active"]),
							"aria-pressed": $.value,
							onClick: t[19] ||= (e) => $.value = !$.value
						}, g(m(n)("create.show_source")), 11, Qt),
						T(P, {
							icon: m(M),
							label: m(n)("create.edit_scenes"),
							variant: "ghost",
							size: "sm",
							onClick: t[20] ||= (e) => B.value = "plan"
						}, null, 8, ["icon", "label"]),
						T(P, {
							icon: m(be),
							label: m(n)("create.export_page"),
							variant: "primary",
							size: "sm",
							pending: hn.value,
							"data-testid": "create-export-page-png",
							onClick: t[21] ||= () => void Cn()
						}, null, 8, [
							"icon",
							"label",
							"pending"
						])
					])]),
					default: a(() => [v("div", $t, [(i(!0), w(h, null, o(mn.value, (e) => (i(), w("div", {
						key: e.cells[0]?.item.id,
						class: y(["flex flex-col sm:flex-row gap-3 items-stretch", e.narrow && "sm:max-w-[50%]"]),
						"data-narrow": String(e.narrow)
					}, [(i(!0), w(h, null, o(e.cells, (e) => (i(), _(Ze, {
						key: e.item.id,
						class: "sm:[flex:var(--panel-ratio)_1_0px]",
						style: ie({ "--panel-ratio": e.ratio }),
						scene: e.item,
						index: e.index,
						pending: m(D).pending.has(e.item.id),
						numbered: !0,
						layout: "page",
						source: $.value && e.item.excerpt !== "" ? e.item.excerpt : null,
						"read-image": L,
						onRegenerate: (t) => xn(e.item.id),
						"onUpdate:prompt": (t) => gn(e.item.id, { positive_prompt: t }, !0)
					}, null, 8, [
						"style",
						"scene",
						"index",
						"pending",
						"source",
						"onRegenerate",
						"onUpdate:prompt"
					]))), 128))], 10, en))), 128))])]),
					_: 1
				}, 8, ["title", "subtitle"])) : d("", !0)
			]), T(pe, {
				open: W.value,
				title: m(n)("create.rename_title"),
				"close-label": m(n)("common.actions.close"),
				size: "sm",
				"onUpdate:open": t[24] ||= (e) => W.value = e
			}, {
				footer: a(() => [T(P, {
					label: m(n)("common.actions.cancel"),
					variant: "ghost",
					onClick: t[23] ||= (e) => W.value = !1
				}, null, 8, ["label"]), T(P, {
					label: m(n)("common.actions.save"),
					variant: "primary",
					disabled: G.value.trim() === "",
					onClick: $e
				}, null, 8, ["label", "disabled"])]),
				default: a(() => [T(F, { label: m(n)("common.labels.name") }, {
					default: a(({ fieldId: e }) => [T(we, {
						id: e,
						modelValue: G.value,
						"onUpdate:modelValue": t[22] ||= (e) => G.value = e,
						onKeydown: p(te($e, ["prevent"]), ["enter"])
					}, null, 8, [
						"id",
						"modelValue",
						"onKeydown"
					])]),
					_: 1
				}, 8, ["label"])]),
				_: 1
			}, 8, [
				"open",
				"title",
				"close-label"
			])]),
			_: 1
		}, 8, [
			"detail-open",
			"rail-aria-label",
			"back-label",
			"detail-title"
		]));
	}
});
//#endregion
export { rn as default };
