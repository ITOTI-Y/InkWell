import { r as e } from "./settings-BWADi-uM.js";
import { B as t, C as n, D as r, F as i, G as a, K as o, L as s, M as c, N as l, U as u, _ as d, b as f, c as p, ct as m, d as h, g, h as _, i as ee, l as v, lt as te, m as y, n as b, o as ne, st as x, t as S, tt as C, ut as w, v as T, x as E, y as re } from "./AppIcon-Vn82Dy5J.js";
import { l as ie, m as ae, s as oe, y as se } from "./stores-BrlPIGJT.js";
import { z as ce } from "./get-styles-CUARyw1E.js";
import { t as le } from "./NumberStepper-BRn8PiKo.js";
import { i as ue, n as D, t as de } from "./StateSurface-DD8F4Gih.js";
import { i as O, n as fe, r as pe, t as me } from "./CrudRail-Dns8c9zB.js";
import { t as he } from "./PromptCodeEditor-TDVJ2Y1p.js";
import { n as ge, t as k } from "./AppButton-Be9aoYMm.js";
import { n as _e, t as ve } from "./download-B1lMN9oS.js";
import { t as A } from "./image-BqLGEfRg.js";
import { i as j, t as ye } from "./ImageSizeField-JmSTkx0G.js";
import { n as M, r as be, t as xe } from "./AppInput-GMT-ORRY.js";
import { r as N, t as P } from "./AppCheckbox-DSB_p9z_.js";
import { n as F, t as Se } from "./PageHeader-Biszs1vO.js";
import { t as Ce } from "./sparkles-DhbDkJnZ.js";
import { n as we } from "./AppTooltip-D8hNZnVR.js";
import { t as Te } from "./portal_keys-BL5sF4dO.js";
import { t as Ee } from "./creation_port-CiZWBydV.js";
import { t as De } from "./size_choice-BAuN1-V0.js";
import { t as I } from "./creation_planning-DRK06N-L.js";
import { t as Oe } from "./ZoomableImage-DJFHaDzO.js";
import { n as ke, t as L } from "./SectionCard-CsKcond8.js";
import { t as Ae } from "./SplitWorkspace-YKNANvVN.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/layout-panel-top.js
var je = b("layout-panel-top", [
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
]), Me = b("message-circle", [["path", {
	d: "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",
	key: "1sd12s"
}]]), Ne = b("tags", [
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
]), R = 2.2;
function Pe(e) {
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
		n === null ? n = e : n.ratio + e.ratio <= R ? (r([n, e]), n = null) : (r([n]), n = e);
	}
	return n !== null && r([n]), t;
}
//#endregion
//#region src/ui/views/create/CreationImage.vue?vue&type=script&setup=true&lang.ts
var Fe = ["src", "alt"], Ie = /* @__PURE__ */ n({
	__name: "CreationImage",
	props: {
		imageId: {},
		alt: {},
		readImage: { type: Function },
		imageClass: {},
		zoomable: { type: Boolean }
	},
	emits: ["failed"],
	setup(e, { emit: t }) {
		let n = e, r = t, a = C(null), o = 0;
		function s() {
			a.value !== null && (URL.revokeObjectURL(a.value), a.value = null);
		}
		return u(() => n.imageId, async (e) => {
			let t = o += 1;
			s();
			try {
				let r = await n.readImage(e);
				t === o && (a.value = URL.createObjectURL(r));
			} catch {
				t === o && r("failed");
			}
		}, { immediate: !0 }), c(() => {
			o += 1, s();
		}), (t, n) => a.value === null ? d("", !0) : (i(), T(h, { key: 0 }, [e.zoomable ? (i(), g(Oe, {
			key: 0,
			src: a.value,
			alt: e.alt,
			"image-class": e.imageClass
		}, null, 8, [
			"src",
			"alt",
			"image-class"
		])) : (i(), T("img", {
			key: 1,
			src: a.value,
			alt: e.alt,
			class: m(e.imageClass)
		}, null, 10, Fe))], 64));
	}
}), z = ["data-layout"], Le = {
	key: 0,
	class: "flex flex-col items-center justify-center gap-2.5 w-full h-full p-4 text-center text-xs text-[var(--iw-text-muted)]",
	"data-testid": "panel-pending-state"
}, B = {
	class: "inline-flex animate-spin text-[var(--iw-accent)]",
	"aria-hidden": "true"
}, V = { class: "font-medium text-[var(--iw-text-secondary)]" }, H = ["data-error"], U = {
	key: 3,
	class: "absolute top-2 left-2 z-10 inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full bg-[rgba(14,14,20,0.76)] backdrop-blur-md text-[#f5f3ee] iw-mono text-xs font-semibold"
}, Re = {
	key: 4,
	class: "absolute top-2 right-2 z-10 inline-flex items-center gap-1 p-1 rounded-[10px] bg-[rgba(14,14,20,0.68)] backdrop-blur-md text-[#f5f3ee]"
}, ze = ["title"], W = {
	key: 1,
	class: "flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--iw-surface)] border-t border-[var(--iw-hairline)] mt-auto"
}, Be = { class: "text-xs text-[var(--iw-text-secondary)] truncate min-w-0 flex-1" }, Ve = { class: "hidden sm:flex items-center gap-1 shrink-0" }, G = { class: "flex sm:hidden items-center gap-1 shrink-0" }, He = {
	key: 2,
	class: "p-3 border-t border-[var(--iw-hairline)] bg-[var(--iw-surface)]"
}, Ue = /* @__PURE__ */ n({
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
		let r = e, a = n, { t: o } = ee(), s = C(!1), c = C(!1), l = t();
		u(() => r.scene.active_image_id, () => {
			c.value = !1;
		});
		let f = y(() => `${String(r.scene.size.width)} / ${String(r.scene.size.height)}`), p = y(() => r.scene.scene || r.scene.positive_prompt), h = y(() => r.scene.last_error !== null || c.value);
		return (t, n) => (i(), T("figure", {
			class: "iw-card iw-card--flush m-0 min-w-0",
			"data-layout": e.layout,
			"data-testid": "panel-figure"
		}, [
			_("div", {
				class: "relative w-full overflow-hidden bg-[var(--iw-sunken)]",
				style: te({ aspectRatio: f.value })
			}, [
				e.pending ? (i(), T("div", Le, [_("span", B, [E(S, {
					icon: x(ce),
					size: 20
				}, null, 8, ["icon"])]), _("span", V, w(x(o)("create.panel_pending")), 1)])) : e.scene.active_image_id !== null && !c.value ? (i(), g(Ie, {
					key: e.scene.active_image_id,
					"image-id": e.scene.active_image_id,
					alt: p.value,
					"read-image": e.readImage,
					"image-class": "block w-full h-full object-cover",
					zoomable: "",
					onFailed: n[0] ||= (e) => c.value = !0
				}, null, 8, [
					"image-id",
					"alt",
					"read-image"
				])) : (i(), T("div", {
					key: 2,
					class: m(["flex flex-col items-center justify-center gap-1.5 w-full h-full p-4 text-center text-xs", h.value ? "text-[var(--iw-error)]" : "text-[var(--iw-text-muted)]"]),
					"data-error": String(h.value)
				}, w(c.value ? x(o)("create.panel_missing") : e.scene.last_error === null ? x(o)("create.panel_empty") : x(o)("create.scene_failed", { reason: e.scene.last_error })), 11, H)),
				e.numbered ? (i(), T("span", U, w(e.index + 1), 1)) : d("", !0),
				e.layout === "page" ? (i(), T("span", Re, [E(M, {
					icon: x(ge),
					size: "sm",
					label: x(o)("create.panel_regenerate"),
					disabled: e.pending,
					onClick: n[1] ||= (e) => a("regenerate")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), E(M, {
					icon: x(N),
					size: "sm",
					label: x(o)("create.panel_edit_prompt"),
					pressed: s.value,
					onClick: n[2] ||= (e) => s.value = !s.value
				}, null, 8, [
					"icon",
					"label",
					"pressed"
				])])) : d("", !0)
			], 4),
			e.source === null ? d("", !0) : (i(), T("figcaption", {
				key: 0,
				class: "px-3 py-2 text-xs text-[var(--iw-text-secondary)] bg-[var(--iw-surface)] border-t border-[var(--iw-hairline)] line-clamp-2",
				title: e.source
			}, w(e.source), 9, ze)),
			e.layout === "list" ? (i(), T("figcaption", W, [
				_("span", Be, w(p.value), 1),
				_("div", Ve, [E(k, {
					icon: x(ge),
					label: x(o)("create.panel_regenerate"),
					variant: "ghost",
					size: "xs",
					disabled: e.pending,
					onClick: n[3] ||= (e) => a("regenerate")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), E(k, {
					icon: x(N),
					label: x(o)("create.panel_edit_prompt"),
					variant: "ghost",
					size: "xs",
					onClick: n[4] ||= (e) => s.value = !s.value
				}, null, 8, ["icon", "label"])]),
				_("div", G, [E(M, {
					icon: x(ge),
					size: "sm",
					label: x(o)("create.panel_regenerate"),
					disabled: e.pending,
					onClick: n[5] ||= (e) => a("regenerate")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]), E(M, {
					icon: x(N),
					size: "sm",
					label: x(o)("create.panel_edit_prompt"),
					pressed: s.value,
					onClick: n[6] ||= (e) => s.value = !s.value
				}, null, 8, [
					"icon",
					"label",
					"pressed"
				])])
			])) : d("", !0),
			s.value ? (i(), T("div", He, [E(he, {
				id: x(l),
				mode: "danbooru",
				compact: "",
				label: x(o)("create.scene_tags_label"),
				"model-value": e.scene.positive_prompt,
				"onUpdate:modelValue": n[7] ||= (e) => a("update:prompt", e)
			}, null, 8, [
				"id",
				"label",
				"model-value"
			])])) : d("", !0)
		], 8, z));
	}
}), We = ["data-disabled"], Ge = { class: "grid grid-cols-1 sm:grid-cols-[152px_minmax(0,1fr)] gap-4 items-start" }, Ke = { class: "absolute top-2 left-2 z-10 inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[rgba(14,14,20,0.76)] backdrop-blur-md text-[#f5f3ee] iw-mono text-[11.5px] font-semibold" }, qe = {
	key: 0,
	class: "flex flex-col items-center justify-center gap-2 w-full h-full p-3 text-center text-xs text-[var(--iw-text-muted)]"
}, Je = {
	class: "inline-flex animate-spin text-[var(--iw-accent)]",
	"aria-hidden": "true"
}, K = {
	key: 2,
	class: "flex flex-col items-center justify-center gap-1.5 w-full h-full p-3 text-center text-xs text-[var(--iw-text-muted)]"
}, q = { class: "iw-stack iw-stack--sm min-w-0" }, J = { class: "iw-row iw-row--between" }, Ye = { class: "iw-row flex-wrap gap-1.5" }, Xe = {
	key: 0,
	class: "min-w-[144px]"
}, Ze = { class: "iw-row gap-1 shrink-0" }, Qe = ["value", "aria-label"], Y = {
	key: 0,
	class: "px-3 py-2 rounded-[10px] bg-[var(--iw-sunken)] text-[12.5px] text-[var(--iw-text-secondary)] leading-relaxed border-l-[2.5px] border-l-[var(--iw-accent)]"
}, X = {
	key: 1,
	class: "iw-field-error",
	role: "alert"
}, $e = /* @__PURE__ */ n({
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
		let r = e, a = n, { t: o } = ee(), c = y(() => {
			let { width: e, height: t } = r.scene.size;
			return e === t ? "square" : e > t ? "landscape" : "portrait";
		}), l = y(() => [
			{
				value: "portrait",
				label: o("create.frame.portrait")
			},
			{
				value: "landscape",
				label: o("create.frame.landscape")
			},
			{
				value: "square",
				label: o("create.frame.square")
			}
		]), u = t(), f = y(() => String(r.index + 1).padStart(2, "0")), p = y(() => `${String(r.scene.size.width)} / ${String(r.scene.size.height)}`), v = (e) => `${String(e.width)}x${String(e.height)}`, b = y(() => (r.sizes.some((e) => v(e) === v(r.scene.size)) ? r.sizes : [r.scene.size, ...r.sizes]).map((e) => ({
			value: v(e),
			label: `${j(e)} · ${String(e.width)} × ${String(e.height)}`
		})));
		function ne(e) {
			let t = r.sizes.find((t) => v(t) === e);
			t !== void 0 && a("change", { size: { ...t } }, !1);
		}
		function C(e) {
			let t = I[e];
			a("change", { size: { ...t } }, !1);
		}
		return (t, n) => (i(), T("article", {
			class: m(["iw-card !p-4 transition-opacity", !e.scene.enabled && "opacity-60"]),
			"data-disabled": String(!e.scene.enabled)
		}, [_("div", Ge, [_("div", {
			class: "relative rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] max-sm:max-w-[220px]",
			style: te({ aspectRatio: p.value })
		}, [_("div", Ke, [E(P, {
			"model-value": e.scene.enabled,
			label: x(o)("create.scene_enabled", { n: e.index + 1 }),
			"label-hidden": "",
			"onUpdate:modelValue": n[0] ||= (e) => a("change", { enabled: e === !0 }, !1)
		}, null, 8, ["model-value", "label"]), _("span", null, w(f.value), 1)]), e.pending ? (i(), T("div", qe, [_("span", Je, [E(S, {
			icon: x(ce),
			size: 18
		}, null, 8, ["icon"])]), _("span", null, w(x(o)("create.panel_pending")), 1)])) : e.scene.active_image_id !== null && e.readImage !== void 0 ? (i(), g(Ie, {
			key: e.scene.active_image_id,
			"image-id": e.scene.active_image_id,
			alt: e.scene.scene || e.scene.positive_prompt,
			"read-image": e.readImage,
			"image-class": "block w-full h-full object-cover",
			zoomable: ""
		}, null, 8, [
			"image-id",
			"alt",
			"read-image"
		])) : (i(), T("div", K, [E(S, {
			icon: x(A),
			size: 20
		}, null, 8, ["icon"]), _("span", null, w(x(o)("create.panel_empty")), 1)]))], 4), _("div", q, [
			_("div", J, [_("div", Ye, [(i(!0), T(h, null, s(e.scene.characters, (e) => (i(), T("span", {
				key: e,
				class: "iw-badge iw-badge--accent"
			}, w(e), 1))), 128)), e.sizes.length > 0 ? (i(), T("div", Xe, [E(D, {
				size: "sm",
				"model-value": v(e.scene.size),
				options: b.value,
				placeholder: x(o)("create.frame_label"),
				"aria-label": x(o)("create.frame_label"),
				"onUpdate:modelValue": ne
			}, null, 8, [
				"model-value",
				"options",
				"placeholder",
				"aria-label"
			])])) : (i(), g(ke, {
				key: 1,
				"model-value": c.value,
				options: l.value,
				label: x(o)("create.frame_label"),
				"onUpdate:modelValue": C
			}, null, 8, [
				"model-value",
				"options",
				"label"
			]))]), _("div", Ze, [
				E(k, {
					icon: x(ge),
					label: e.scene.active_image_id === null ? x(o)("create.scene_generate") : x(o)("create.panel_regenerate"),
					variant: "soft",
					size: "xs",
					pending: e.pending,
					disabled: e.pending,
					onClick: n[1] ||= (e) => a("generate")
				}, null, 8, [
					"icon",
					"label",
					"pending",
					"disabled"
				]),
				E(M, {
					icon: x(pe),
					size: "sm",
					label: x(o)("create.scene_move_up"),
					disabled: e.index === 0,
					onClick: n[2] ||= (e) => a("move", -1)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				E(M, {
					icon: x(O),
					size: "sm",
					label: x(o)("create.scene_move_down"),
					disabled: e.index >= e.total - 1,
					onClick: n[3] ||= (e) => a("move", 1)
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				E(M, {
					icon: x(we),
					size: "sm",
					destructive: "",
					label: x(o)("create.scene_remove"),
					onClick: n[4] ||= (e) => a("remove")
				}, null, 8, ["icon", "label"])
			])]),
			_("textarea", {
				class: "iw-textarea !min-h-[62px]",
				rows: "2",
				value: e.scene.scene,
				"aria-label": x(o)("create.scene_text_label", { n: e.index + 1 }),
				onInput: n[5] ||= (e) => a("change", { scene: e.target.value }, !0)
			}, null, 40, Qe),
			e.scene.excerpt === "" ? d("", !0) : (i(), T("div", Y, w(e.scene.excerpt), 1)),
			E(he, {
				id: x(u),
				mode: "danbooru",
				compact: "",
				label: x(o)("create.scene_tags_label"),
				"model-value": e.scene.positive_prompt,
				"onUpdate:modelValue": n[6] ||= (e) => a("change", { positive_prompt: e }, !0)
			}, null, 8, [
				"id",
				"label",
				"model-value"
			]),
			e.scene.last_error === null ? d("", !0) : (i(), T("p", X, w(x(o)("create.scene_failed", { reason: e.scene.last_error })), 1))
		])])], 10, We));
	}
}), Z = { class: "iw-stack iw-stack--sm" }, et = { class: "iw-row iw-row--between" }, tt = { class: "iw-row gap-2" }, nt = { class: "text-[13.5px] font-medium text-[var(--iw-text)]" }, rt = { class: "iw-hint m-0" }, it = ["aria-label"], at = [
	"data-in-range",
	"data-edge",
	"data-user",
	"aria-pressed",
	"onClick"
], ot = { class: "w-8 shrink-0 flex justify-center pt-0.5" }, st = {
	key: 0,
	class: "iw-badge iw-badge--accent"
}, ct = {
	key: 1,
	class: "iw-mono text-[11.5px] text-[var(--iw-text-muted)]"
}, lt = { class: "min-w-0 flex-1 flex flex-col gap-0.5" }, ut = { class: "flex items-center gap-1.5" }, dt = { class: "text-[13px] font-semibold text-[var(--iw-text)]" }, ft = { class: "iw-mono text-[11.5px] text-[var(--iw-text-muted)]" }, pt = { class: "text-[12.5px] leading-snug line-clamp-2" }, Q = 40, mt = /* @__PURE__ */ n({
	__name: "StripRange",
	props: {
		messages: {},
		from: {},
		to: {}
	},
	emits: ["change"],
	setup(e, { emit: t }) {
		let n = e, r = t, { t: a } = ee(), o = C(Q), c = y(() => n.messages.slice(-o.value)), l = y(() => n.messages.filter((e) => e.message_id >= n.from && e.message_id <= n.to).length), u = C(null);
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
		function v(e) {
			return e === n.from && e === n.to || e === n.from ? a("create.range_from") : e === n.to ? a("create.range_to") : "";
		}
		function te(e) {
			return e.slice(0, 400).replace(/\s+/gu, " ").trim();
		}
		return (t, n) => (i(), T("div", Z, [
			_("div", et, [_("div", tt, [E(S, {
				icon: x(Me),
				size: 16,
				class: "text-[var(--iw-accent)]"
			}, null, 8, ["icon"]), _("span", nt, w(x(a)("create.range_summary", {
				from: `#${e.from}`,
				to: `#${e.to}`,
				n: l.value
			})), 1)]), E(k, {
				label: x(a)("create.range_latest"),
				variant: "soft",
				size: "xs",
				onClick: p
			}, null, 8, ["label"])]),
			_("p", rt, w(u.value === null ? x(a)("create.range_hint_start") : x(a)("create.range_hint_end")), 1),
			_("div", {
				class: "flex flex-col gap-1.5 max-h-[290px] overflow-y-auto p-1.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)]",
				role: "group",
				"aria-label": x(a)("create.range_label")
			}, [c.value.length < e.messages.length ? (i(), g(k, {
				key: 0,
				label: x(a)("create.range_more"),
				variant: "ghost",
				size: "sm",
				onClick: n[0] ||= (e) => o.value += Q
			}, null, 8, ["label"])) : d("", !0), (i(!0), T(h, null, s(c.value, (t) => (i(), T("button", {
				key: t.message_id,
				type: "button",
				class: m(["w-full px-3 py-2.5 rounded-[11px] border text-left flex items-start gap-2.5 transition-colors", [t.message_id >= e.from && t.message_id <= e.to ? "bg-[var(--iw-accent-soft)] text-[var(--iw-text)]" : "bg-transparent text-[var(--iw-text-secondary)] hover:bg-[var(--iw-hover)]", t.message_id === e.from || t.message_id === e.to ? "border-[var(--iw-accent)]/45" : "border-transparent"]]),
				"data-in-range": String(t.message_id >= e.from && t.message_id <= e.to),
				"data-edge": String(t.message_id === e.from || t.message_id === e.to),
				"data-user": String(t.is_user),
				"aria-pressed": t.message_id >= e.from && t.message_id <= e.to,
				onClick: (e) => f(t.message_id)
			}, [_("span", ot, [v(t.message_id) === "" ? (i(), T("span", ct, " #" + w(t.message_id), 1)) : (i(), T("span", st, w(v(t.message_id)), 1))]), _("span", lt, [_("span", ut, [_("strong", dt, w(t.name), 1), _("span", ft, " #" + w(t.message_id), 1)]), _("span", pt, w(te(t.text)), 1)])], 10, at))), 128))], 8, it)
		]));
	}
}), ht = {
	key: 0,
	class: "flex flex-col gap-1.5 p-3 rounded-[13px] bg-[var(--iw-accent-soft)] border border-[var(--iw-accent)]/25",
	"data-testid": "create-pinia-queue-card"
}, gt = { class: "flex items-center justify-between gap-2 text-xs font-semibold text-[var(--iw-accent-text)]" }, _t = { class: "inline-flex items-center gap-1.5" }, vt = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, yt = { class: "iw-rail-thumb inline-grid place-items-center text-[var(--iw-text-muted)]" }, bt = { class: "iw-main-inner" }, xt = { class: "iw-row iw-row--between" }, St = {
	key: 1,
	class: "iw-badge iw-badge--accent iw-badge--pill"
}, Ct = {
	key: 0,
	class: "iw-field-error",
	role: "alert"
}, wt = { class: "iw-badge iw-mono tc-tabular-nums" }, Tt = ["placeholder", "aria-label"], Et = { class: "iw-grid-asymmetric" }, Dt = { class: "iw-row flex-wrap gap-2" }, Ot = ["aria-pressed", "onClick"], kt = { class: "iw-row gap-3" }, At = { class: "m-0 text-[13px] text-[var(--iw-text-secondary)] leading-relaxed line-clamp-3" }, jt = { class: "iw-grid-asymmetric" }, Mt = { class: "iw-row gap-3" }, Nt = {
	key: 0,
	class: "iw-grid-2"
}, Pt = { class: "iw-grid-2" }, Ft = { class: "iw-row iw-row--between" }, It = { class: "iw-hint" }, Lt = {
	key: 5,
	class: "iw-stack iw-stack--sm"
}, Rt = { class: "iw-row iw-row--between" }, zt = { class: "iw-row gap-2" }, Bt = { class: "iw-card-title" }, Vt = { class: "iw-badge iw-badge--pill" }, Ht = { class: "iw-row gap-2" }, Ut = {
	key: 0,
	class: "iw-empty"
}, Wt = { class: "iw-row gap-2" }, Gt = ["aria-pressed"], Kt = { class: "flex flex-col gap-3 p-3 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)]" }, qt = ["data-narrow"], Jt = 4e3, Yt = 4, Xt = /* @__PURE__ */ n({
	__name: "CreateView",
	props: {
		state: {},
		controller: {}
	},
	setup(t) {
		let { t: n, locale: c } = ee(), b = r(Ee, null), ce = r(Te, C(null)), D = oe(), O = ae(), pe = ie(), A = se(), j = y(() => O.settings?.illustration.strip ?? e), M = y(() => O.settings?.illustration.story_max_scenes ?? 6), P = C(M.value);
		u(M, (e) => {
			P.value = e;
		});
		let I = C(null), Oe = C(!0), Me = C("");
		function R(e) {
			return e instanceof Error ? e.message : String(e);
		}
		function Fe(e) {
			return pe.records.find((t) => t.id === e)?.media_type ?? "image/png";
		}
		async function z(e) {
			let t = await pe.read_bytes(e);
			return new Blob([new Uint8Array(t)], { type: Fe(e) });
		}
		async function Le(e) {
			let t = await pe.read_thumbnail(e);
			return new Blob([new Uint8Array(t)], { type: "image/webp" });
		}
		let B = y(() => D.selected), V = C("plan"), H = C(!1), U = C("story"), Re = y(() => B.value?.kind ?? U.value);
		function ze(e) {
			return e.scenes.some((e) => e.active_image_id !== null);
		}
		function W(e) {
			I.value = null, H.value = !1, D.select(e), Oe.value = !0;
			let t = e === null ? null : D.get(e);
			if (V.value = t !== null && ze(t) ? "panels" : "plan", t?.kind === "prompt") {
				let e = t.scenes[0];
				e !== void 0 && ($.value = e.positive_prompt, en.value = e.negative_prompt, tn.value = { ...e.size });
			}
		}
		let Be = y(() => [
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
		]), Ve = y(() => new Intl.DateTimeFormat(c.value, {
			month: "numeric",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		}));
		function G(e) {
			switch (e) {
				case "story": return n("create.mode.story");
				case "prompt": return n("create.mode.prompt");
				case "strip": return n("create.mode.strip");
			}
		}
		function He(e) {
			switch (e) {
				case "story": return fe;
				case "prompt": return Ne;
				case "strip": return je;
			}
		}
		function We(e) {
			return e.scenes.filter((e) => e.active_image_id !== null).length;
		}
		function Ge(e) {
			let t = We(e), r = e.kind === "strip" ? n("create.panel_count", t) : n("create.picture_count", t);
			return `${G(e.kind)} · ${r} · ${Ve.value.format(new Date(e.created_at))}`;
		}
		function Ke(e) {
			return e.scenes.find((e) => e.active_image_id !== null)?.active_image_id ?? null;
		}
		let qe = y(() => {
			let e = Me.value.trim().toLowerCase();
			return e === "" ? D.list : D.list.filter((t) => t.display_name.toLowerCase().includes(e) || t.story.toLowerCase().includes(e) || G(t.kind).toLowerCase().includes(e));
		}), Je = y(() => qe.value.map((e) => ({
			id: e.id,
			title: e.display_name,
			subtitle: Ge(e)
		})));
		function K(e) {
			return D.list.find((t) => t.id === e);
		}
		let q = C(!1), J = C("");
		function Ye() {
			B.value !== null && (J.value = B.value.display_name, q.value = !0);
		}
		function Xe() {
			let e = B.value, t = J.value.trim();
			e !== null && t !== "" && (D.edit(e.id, (e) => {
				e.display_name = t;
			}), q.value = !1);
		}
		async function Ze() {
			let e = B.value;
			if (e === null) return;
			let t = await D.duplicate(e.id);
			t !== null && (W(t.id), A.success(n("create.duplicated")));
		}
		function Qe() {
			let e = B.value;
			if (e === null) return;
			let t = JSON.parse(JSON.stringify(e)), r = e.id;
			W(null), D.remove(r).catch((e) => {
				I.value = n("create.save_failed", { reason: R(e) });
			}), A.push({
				title: n("app.deletion.deleted_named", { name: t.display_name }),
				tone: "warning",
				duration_ms: 8e3,
				action: {
					label: n("app.deletion.undo"),
					on_click: async () => {
						await D.add(t), W(t.id);
					}
				}
			});
		}
		let Y = C(""), X = C([]), Z = C([]);
		l(async () => {
			try {
				X.value = await O.list_worldbooks();
			} catch {
				X.value = [];
			}
		});
		function et(e) {
			Z.value = Z.value.includes(e) ? Z.value.filter((t) => t !== e) : [...Z.value, e];
		}
		function tt(e) {
			let t = e.trim().split(/\r?\n/u)[0]?.trim() ?? "";
			return t.length > 28 ? `${t.slice(0, 28)}...` : t;
		}
		function nt(e, t) {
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
				style: j.value.style,
				scenes: []
			};
		}
		async function rt() {
			let e = Y.value.trim();
			if (b === null || e === "" || D.planning) return;
			I.value = null;
			let t = Math.min(12, Math.max(1, Math.round(P.value)));
			try {
				let n = await D.plan_story(b, e, Z.value, t), r = B.value;
				if (r !== null && r.kind === "story") D.edit(r.id, (t) => {
					t.story = e, t.worldbooks = [...Z.value], t.display_name = tt(e), t.scenes = [...n];
				});
				else {
					let t = nt("story", tt(e));
					t.story = e, t.worldbooks = [...Z.value], t.scenes = [...n], await D.add(t), D.select(t.id);
				}
				H.value = !1, Y.value = "", Z.value = [], V.value = "plan";
			} catch (e) {
				I.value = n("create.plan_failed", { reason: R(e) });
			}
		}
		function it() {
			let e = B.value;
			e !== null && (Y.value = e.story, Z.value = e.worldbooks.filter((e) => X.value.includes(e)), H.value = !0);
		}
		async function at() {
			let e = B.value;
			e !== null && (e.kind === "story" ? (Y.value = e.story, Z.value = [...e.worldbooks], await rt()) : e.kind === "strip" && await $t());
		}
		let ot = y(() => Re.value === "story" && (B.value === null || H.value)), st = C(null), ct = C([]), lt = C(null), ut = C(!1), dt = C(0), ft = C(0), pt = C(j.value.style), Q = C(j.value.max_panels), Xt = y(() => [{
			value: "strip",
			label: n("create.style.strip")
		}, {
			value: "default",
			label: n("create.style.default")
		}]);
		async function Zt() {
			if (b !== null) {
				ut.value = !0, lt.value = null;
				try {
					let { chat_id: e, messages: t } = await b.strip_messages();
					st.value = e, ct.value = t;
					let n = t.findLast((e) => !e.is_user) ?? t.at(-1);
					dt.value = n?.message_id ?? 0, ft.value = n?.message_id ?? 0;
				} catch {
					lt.value = n("create.strip_no_chat"), ct.value = [];
				} finally {
					ut.value = !1;
				}
			}
		}
		let Qt = y(() => {
			let e = O.settings?.illustration;
			return e === void 0 ? [] : De(e, B.value?.kind === "strip" ? ce.value : null);
		});
		u(() => [B.value === null && U.value === "strip", ce.value], ([e]) => {
			e && (pt.value = j.value.style, Q.value = j.value.max_panels, Zt());
		});
		async function $t() {
			if (b === null || D.planning) return;
			let e = B.value, t = e?.from_message ?? dt.value, r = e?.to_message ?? ft.value;
			I.value = null;
			try {
				if (e !== null) {
					let { chat_id: t } = await b.strip_messages();
					if (t !== e.chat_id) throw Error(n("create.strip_other_chat"));
				}
				let i = e === null ? Q.value : j.value.max_panels, a = await D.plan_strip(b, t, r, i);
				if (e !== null) D.edit(e.id, (e) => {
					e.scenes = [...a];
				});
				else {
					let e = nt("strip", n("create.strip_title", {
						from: String(t),
						to: String(r)
					}));
					e.chat_id = st.value, e.from_message = t, e.to_message = r, e.style = pt.value, e.scenes = [...a], await D.add(e), D.select(e.id);
				}
				V.value = "plan";
			} catch (e) {
				I.value = n("create.plan_failed", { reason: R(e) });
			}
		}
		let $ = C(""), en = C(""), tn = C({
			width: 832,
			height: 1216
		}), nn = C(1);
		async function rn() {
			if (b === null || $.value.trim() === "") return;
			I.value = null;
			let e = Array.from({ length: nn.value }, () => ({
				id: crypto.randomUUID(),
				enabled: !0,
				scene: "",
				excerpt: "",
				characters: [],
				size: { ...tn.value },
				positive_prompt: $.value,
				negative_prompt: en.value,
				character_prompts: [],
				image_ids: [],
				active_image_id: null,
				last_error: null
			})), t = B.value, n;
			if (t !== null && t.kind === "prompt") n = t.id, D.edit(n, (t) => {
				t.scenes.push(...e);
			});
			else {
				let t = nt("prompt", tt($.value));
				t.scenes = e, await D.add(t), D.select(t.id), n = t.id;
			}
			await D.generate(b, n, e.map((e) => e.id));
		}
		let an = y(() => B.value?.scenes.filter((e) => e.enabled).length ?? 0), on = y(() => B.value?.scenes.filter((e) => e.enabled && e.active_image_id === null && !D.pending.has(e.id)) ?? []), sn = y(() => B.value?.scenes.filter((e) => e.enabled || e.active_image_id !== null || D.pending.has(e.id)) ?? []), cn = C(!1), ln = y(() => Pe(sn.value)), un = C(!1);
		function dn(e, t, n) {
			let r = B.value;
			r !== null && D.edit(r.id, (n) => {
				let r = n.scenes.find((t) => t.id === e);
				r !== void 0 && Object.assign(r, t);
			}, { debounce: n });
		}
		function fn() {
			let e = B.value;
			if (e === null) return;
			let t = Qt.value[0] ?? {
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
		function pn(e, t) {
			let n = B.value;
			n !== null && D.edit(n.id, (n) => {
				let r = n.scenes.findIndex((t) => t.id === e), i = r + t;
				if (r < 0 || i < 0 || i >= n.scenes.length) return;
				let [a] = n.scenes.splice(r, 1);
				a !== void 0 && n.scenes.splice(i, 0, a);
			});
		}
		function mn(e) {
			let t = B.value;
			if (t === null) return;
			let r = t.scenes.findIndex((t) => t.id === e), i = r >= 0 ? t.scenes[r] : void 0;
			if (i === void 0) return;
			let a = JSON.parse(JSON.stringify(i)), o = t.id;
			D.edit(o, (t) => {
				t.scenes = t.scenes.filter((t) => t.id !== e);
			}), A.push({
				title: n("app.deletion.deleted_named", { name: a.scene || `#${String(r + 1)}` }),
				tone: "warning",
				duration_ms: 8e3,
				action: {
					label: n("app.deletion.undo"),
					on_click: () => {
						D.edit(o, (e) => {
							e.scenes.some((e) => e.id === a.id) || e.scenes.splice(Math.min(r, e.scenes.length), 0, a);
						});
					}
				}
			});
		}
		function hn() {
			let e = B.value;
			if (b === null || e === null) return;
			let t = on.value.map((e) => e.id);
			V.value = "panels", D.generate(b, e.id, t);
		}
		function gn(e) {
			let t = B.value;
			b !== null && t !== null && D.generate(b, t.id, [e]);
		}
		async function _n(e) {
			let t = URL.createObjectURL(e);
			try {
				return await new Promise((e, n) => {
					let r = new Image();
					r.onload = () => {
						e(r);
					}, r.onerror = () => {
						n(/* @__PURE__ */ Error("Failed to decode panel image"));
					}, r.src = t;
				});
			} finally {
				URL.revokeObjectURL(t);
			}
		}
		async function vn() {
			let e = B.value;
			if (e === null || un.value) return;
			let t = Pe(sn.value.filter((e) => e.active_image_id !== null));
			if (t.length === 0) {
				A.warning(n("create.export_page_empty"));
				return;
			}
			un.value = !0;
			try {
				let r = 1392, i = /* @__PURE__ */ new Map();
				for (let e of t) for (let t of e.cells) {
					let e = t.item.active_image_id;
					if (e !== null && !i.has(e)) {
						let t = await z(e);
						i.set(e, await _n(t));
					}
				}
				let a = t.map((e) => {
					let t = e.cells.reduce((e, t) => e + t.ratio, 0), n = e.narrow ? r * .5 : r - 16 * Math.max(0, e.cells.length - 1);
					return Math.round(n / Math.max(.2, t));
				}), o = 48 + a.reduce((e, t) => e + t, 0) + 16 * Math.max(0, t.length - 1), s = document.createElement("canvas");
				s.width = 1440, s.height = o;
				let c = s.getContext("2d");
				if (c === null) return;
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
				if (u !== null) {
					let t = URL.createObjectURL(u), r = document.createElement("a");
					r.href = t, r.download = `${e.display_name || "inkwell-comic"}.png`, r.click(), URL.revokeObjectURL(t), A.success(n("create.export_page_done"));
				}
			} catch (e) {
				A.error(n("create.save_failed", { reason: R(e) }));
			} finally {
				un.value = !1;
			}
		}
		let yn = y(() => B.value?.display_name ?? n("create.title")), bn = y(() => {
			let e = B.value;
			if (e === null) switch (U.value) {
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
		}), xn = y(() => I.value ?? D.last_error);
		return (e, t) => x(b) === null ? (i(), g(de, {
			key: 0,
			status: "empty",
			"empty-title": x(n)("create.unavailable_title"),
			"empty-message": x(n)("create.unavailable_message")
		}, null, 8, ["empty-title", "empty-message"])) : (i(), g(x(Ae), {
			key: 1,
			"detail-open": Oe.value,
			"onUpdate:detailOpen": t[27] ||= (e) => Oe.value = e,
			mode: "drawer",
			"rail-aria-label": x(n)("create.history_label"),
			"back-label": x(n)("create.history_label"),
			"detail-title": yn.value
		}, {
			rail: a(() => [E(x(me), {
				title: x(n)("create.history_recent"),
				items: Je.value,
				"selected-id": B.value?.id ?? null,
				"search-query": Me.value,
				"search-placeholder": x(n)("create.search_placeholder"),
				"new-label": x(n)("create.new"),
				"empty-text": x(n)("create.history_empty"),
				"onUpdate:searchQuery": t[0] ||= (e) => Me.value = e,
				onSelect: t[1] ||= (e) => W(e),
				onCreate: t[2] ||= (e) => W(null)
			}, {
				filters: a(() => [x(D).active_queue_count > 0 ? (i(), T("div", ht, [
					_("div", gt, [_("span", _t, [t[28] ||= _("span", { class: "iw-dot iw-dot--pulse" }, null, -1), _("span", null, w(x(n)("create.queue_active", { n: x(D).active_queue_count })), 1)])]),
					t[29] ||= _("div", { class: "iw-meter-track" }, [_("div", { class: "iw-meter-fill w-2/3 animate-pulse" })], -1),
					_("span", vt, w(x(n)("create.queue_persists_hint")), 1)
				])) : d("", !0)]),
				"item-leading": a(({ item: e }) => [_("span", yt, [K(e.id) && Ke(K(e.id)) !== null ? (i(), g(Ie, {
					key: 0,
					"image-id": Ke(K(e.id)) ?? "",
					alt: "",
					"image-class": "w-full h-full object-cover",
					"read-image": Le
				}, null, 8, ["image-id"])) : K(e.id) ? (i(), g(S, {
					key: 1,
					icon: He(K(e.id).kind),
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
			"drawer-actions": a(() => [E(k, {
				icon: x(be),
				label: x(n)("create.new"),
				variant: "soft",
				size: "xs",
				onClick: t[3] ||= (e) => W(null)
			}, null, 8, ["icon", "label"])]),
			default: a(() => [_("div", bt, [
				E(x(Se), {
					title: yn.value,
					subtitle: bn.value,
					badge: G(Re.value),
					"badge-variant": "accent"
				}, re({ _: 2 }, [B.value === null ? void 0 : {
					name: "actions",
					fn: a(() => [
						E(k, {
							icon: x(N),
							label: x(n)("create.rename"),
							variant: "ghost",
							size: "sm",
							onClick: Ye
						}, null, 8, ["icon", "label"]),
						E(k, {
							icon: x(_e),
							label: x(n)("create.duplicate"),
							variant: "ghost",
							size: "sm",
							onClick: t[4] ||= () => void Ze()
						}, null, 8, ["icon", "label"]),
						E(k, {
							icon: x(we),
							label: x(n)("create.delete"),
							variant: "destructive",
							size: "sm",
							onClick: Qe
						}, null, 8, ["icon", "label"])
					]),
					key: "0"
				}]), 1032, [
					"title",
					"subtitle",
					"badge"
				]),
				_("div", xt, [B.value === null ? (i(), g(ke, {
					key: 0,
					modelValue: U.value,
					"onUpdate:modelValue": t[5] ||= (e) => U.value = e,
					options: Be.value,
					label: x(n)("create.mode_label")
				}, null, 8, [
					"modelValue",
					"options",
					"label"
				])) : d("", !0), x(D).active_queue_count > 0 ? (i(), T("span", St, [t[30] ||= _("span", { class: "iw-dot iw-dot--pulse" }, null, -1), f(" " + w(x(n)("create.queue_active", { n: x(D).active_queue_count })), 1)])) : d("", !0)]),
				xn.value === null ? d("", !0) : (i(), T("p", Ct, w(xn.value), 1)),
				ot.value ? (i(), g(x(L), {
					key: 1,
					title: x(n)("create.story_label"),
					subtitle: x(n)("create.plan_story_hint", { n: P.value })
				}, {
					"header-action": a(() => [_("span", wt, w(Y.value.length) + " / " + w(Jt), 1)]),
					default: a(() => [o(_("textarea", {
						"onUpdate:modelValue": t[6] ||= (e) => Y.value = e,
						class: "iw-textarea !min-h-[120px]",
						maxlength: Jt,
						placeholder: x(n)("create.story_placeholder"),
						"aria-label": x(n)("create.story_label")
					}, null, 8, Tt), [[ne, Y.value]]), _("div", Et, [X.value.length > 0 ? (i(), g(F, {
						key: 0,
						label: x(n)("create.worldbooks_label"),
						hint: x(n)("create.worldbooks_hint")
					}, {
						default: a(() => [_("div", Dt, [(i(!0), T(h, null, s(X.value, (e) => (i(), T("button", {
							key: e,
							type: "button",
							class: m(["iw-chip", Z.value.includes(e) && "is-active"]),
							"aria-pressed": Z.value.includes(e),
							onClick: (t) => et(e)
						}, [E(S, {
							icon: x(fe),
							size: 14
						}, null, 8, ["icon"]), f(" " + w(e), 1)], 10, Ot))), 128))])]),
						_: 1
					}, 8, ["label", "hint"])) : d("", !0), E(F, { label: x(n)("create.max_scenes_label") }, {
						default: a(({ fieldId: e }) => [_("div", kt, [
							E(le, {
								id: e,
								"model-value": P.value,
								label: x(n)("create.max_scenes_label"),
								min: 1,
								max: 12,
								"increment-label": x(n)("common.actions.increase"),
								"decrement-label": x(n)("common.actions.decrease"),
								"data-testid": "create-story-max-scenes",
								"onUpdate:modelValue": t[7] ||= (e) => P.value = e ?? 6
							}, null, 8, [
								"id",
								"model-value",
								"label",
								"increment-label",
								"decrement-label"
							]),
							E(k, {
								icon: x(Ce),
								label: x(n)("create.plan_story"),
								variant: "primary",
								pending: x(D).planning,
								disabled: Y.value.trim() === "",
								onClick: t[8] ||= () => void rt()
							}, null, 8, [
								"icon",
								"label",
								"pending",
								"disabled"
							]),
							H.value ? (i(), g(k, {
								key: 0,
								label: x(n)("common.actions.cancel"),
								variant: "ghost",
								onClick: t[9] ||= (e) => H.value = !1
							}, null, 8, ["label"])) : d("", !0)
						])]),
						_: 1
					}, 8, ["label"])])]),
					_: 1
				}, 8, ["title", "subtitle"])) : B.value !== null && B.value.kind === "story" ? (i(), g(x(L), {
					key: 2,
					variant: "tinted",
					title: B.value.worldbooks.length > 0 ? x(n)("create.story_summary_books", {
						n: B.value.story.length,
						books: B.value.worldbooks.join("、")
					}) : x(n)("create.story_summary", { n: B.value.story.length })
				}, {
					"header-action": a(() => [E(k, {
						icon: x(N),
						label: x(n)("create.edit_story"),
						variant: "ghost",
						size: "sm",
						onClick: it
					}, null, 8, ["icon", "label"])]),
					default: a(() => [_("p", At, w(B.value.story), 1)]),
					_: 1
				}, 8, ["title"])) : d("", !0),
				Re.value === "prompt" ? (i(), T(h, { key: 3 }, [E(x(L), {
					title: x(n)("create.mode.prompt"),
					subtitle: x(n)("create.generate_hint")
				}, {
					default: a(() => [
						E(he, {
							modelValue: $.value,
							"onUpdate:modelValue": t[10] ||= (e) => $.value = e,
							mode: "danbooru",
							label: x(n)("create.positive_label"),
							placeholder: x(n)("create.positive_hint")
						}, null, 8, [
							"modelValue",
							"label",
							"placeholder"
						]),
						E(he, {
							modelValue: en.value,
							"onUpdate:modelValue": t[11] ||= (e) => en.value = e,
							mode: "danbooru",
							compact: "",
							label: x(n)("create.negative_label")
						}, null, 8, ["modelValue", "label"]),
						_("div", jt, [E(ye, {
							modelValue: tn.value,
							"onUpdate:modelValue": t[12] ||= (e) => tn.value = e
						}, null, 8, ["modelValue"]), E(F, { label: x(n)("create.count_label") }, {
							default: a(({ fieldId: e }) => [_("div", Mt, [E(le, {
								id: e,
								"model-value": nn.value,
								label: x(n)("create.count_label"),
								min: 1,
								max: Yt,
								"increment-label": x(n)("common.actions.increase"),
								"decrement-label": x(n)("common.actions.decrease"),
								"onUpdate:modelValue": t[13] ||= (e) => nn.value = e ?? 1
							}, null, 8, [
								"id",
								"model-value",
								"label",
								"increment-label",
								"decrement-label"
							]), E(k, {
								icon: x(Ce),
								label: x(n)("create.generate_count", { n: nn.value }),
								variant: "primary",
								disabled: $.value.trim() === "",
								onClick: t[14] ||= () => void rn()
							}, null, 8, [
								"icon",
								"label",
								"disabled"
							])])]),
							_: 1
						}, 8, ["label"])])
					]),
					_: 1
				}, 8, ["title", "subtitle"]), B.value !== null && B.value.scenes.length > 0 ? (i(), T("div", Nt, [(i(!0), T(h, null, s(B.value.scenes, (e, t) => (i(), g(Ue, {
					key: e.id,
					scene: e,
					index: t,
					pending: x(D).pending.has(e.id),
					numbered: !1,
					layout: "list",
					source: null,
					"read-image": z,
					onRegenerate: (t) => gn(e.id),
					"onUpdate:prompt": (t) => dn(e.id, { positive_prompt: t }, !0)
				}, null, 8, [
					"scene",
					"index",
					"pending",
					"onRegenerate",
					"onUpdate:prompt"
				]))), 128))])) : d("", !0)], 64)) : d("", !0),
				B.value === null && U.value === "strip" ? (i(), g(x(L), {
					key: 4,
					title: x(n)("create.mode.strip"),
					subtitle: x(n)("create.plan_strip_hint")
				}, {
					default: a(() => [ut.value || lt.value !== null ? (i(), g(de, {
						key: 0,
						status: ut.value ? "loading" : "error",
						"min-height": "160px",
						"error-message": lt.value ?? ""
					}, null, 8, ["status", "error-message"])) : (i(), T(h, { key: 1 }, [
						E(mt, {
							messages: ct.value,
							from: dt.value,
							to: ft.value,
							onChange: t[15] ||= (e, t) => (dt.value = e, ft.value = t)
						}, null, 8, [
							"messages",
							"from",
							"to"
						]),
						_("div", Pt, [E(F, { label: x(n)("create.style_label") }, {
							default: a(() => [E(ke, {
								modelValue: pt.value,
								"onUpdate:modelValue": t[16] ||= (e) => pt.value = e,
								options: Xt.value,
								label: x(n)("create.style_label")
							}, null, 8, [
								"modelValue",
								"options",
								"label"
							])]),
							_: 1
						}, 8, ["label"]), E(F, { label: x(n)("create.max_panels_label") }, {
							default: a(({ fieldId: e }) => [E(le, {
								id: e,
								"model-value": Q.value,
								label: x(n)("create.max_panels_label"),
								min: 1,
								max: 12,
								"increment-label": x(n)("common.actions.increase"),
								"decrement-label": x(n)("common.actions.decrease"),
								"onUpdate:modelValue": t[17] ||= (e) => Q.value = e ?? j.value.max_panels
							}, null, 8, [
								"id",
								"model-value",
								"label",
								"increment-label",
								"decrement-label"
							])]),
							_: 1
						}, 8, ["label"])]),
						_("div", Ft, [_("span", It, w(x(n)("create.plan_strip_hint")), 1), E(k, {
							icon: x(je),
							label: x(n)("create.plan_strip"),
							variant: "primary",
							pending: x(D).planning,
							disabled: ct.value.length === 0,
							onClick: t[18] ||= () => void $t()
						}, null, 8, [
							"icon",
							"label",
							"pending",
							"disabled"
						])])
					], 64))]),
					_: 1
				}, 8, ["title", "subtitle"])) : d("", !0),
				B.value !== null && B.value.kind !== "prompt" && V.value === "plan" && !H.value ? (i(), T("section", Lt, [
					_("div", Rt, [_("div", zt, [_("h2", Bt, w(B.value.kind === "strip" ? x(n)("create.panels_title") : x(n)("create.scenes_title")), 1), _("span", Vt, w(x(n)("create.scenes_selected", {
						n: an.value,
						total: B.value.scenes.length
					})), 1)]), _("div", Ht, [
						E(k, {
							icon: x(be),
							label: x(n)("create.scene_add"),
							variant: "soft",
							size: "sm",
							onClick: fn
						}, null, 8, ["icon", "label"]),
						E(k, {
							icon: x(ge),
							label: x(n)("create.replan"),
							variant: "ghost",
							size: "sm",
							pending: x(D).planning,
							onClick: t[19] ||= () => void at()
						}, null, 8, [
							"icon",
							"label",
							"pending"
						]),
						ze(B.value) ? (i(), g(k, {
							key: 0,
							label: x(n)("create.show_panels"),
							variant: "secondary",
							size: "sm",
							onClick: t[20] ||= (e) => V.value = "panels"
						}, null, 8, ["label"])) : d("", !0),
						E(k, {
							icon: x(Ce),
							label: x(n)("create.generate_count", { n: on.value.length }),
							variant: "primary",
							size: "sm",
							disabled: on.value.length === 0,
							onClick: hn
						}, null, 8, [
							"icon",
							"label",
							"disabled"
						])
					])]),
					B.value.scenes.length === 0 ? (i(), T("div", Ut, w(x(n)("create.scenes_empty")), 1)) : d("", !0),
					(i(!0), T(h, null, s(B.value.scenes, (e, t) => (i(), g($e, {
						key: e.id,
						scene: e,
						index: t,
						total: B.value.scenes.length,
						pending: x(D).pending.has(e.id),
						sizes: Qt.value,
						"read-image": z,
						onChange: (t, n) => dn(e.id, t, n),
						onMove: (t) => pn(e.id, t),
						onGenerate: (t) => gn(e.id),
						onRemove: (t) => mn(e.id)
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
				B.value !== null && B.value.kind !== "prompt" && V.value === "panels" ? (i(), g(x(L), {
					key: 6,
					title: G(B.value.kind),
					subtitle: x(n)("create.panels_saved")
				}, {
					"header-action": a(() => [_("div", Wt, [
						_("button", {
							type: "button",
							class: m(["iw-chip", cn.value && "is-active"]),
							"aria-pressed": cn.value,
							onClick: t[21] ||= (e) => cn.value = !cn.value
						}, w(x(n)("create.show_source")), 11, Gt),
						E(k, {
							icon: x(N),
							label: x(n)("create.edit_scenes"),
							variant: "ghost",
							size: "sm",
							onClick: t[22] ||= (e) => V.value = "plan"
						}, null, 8, ["icon", "label"]),
						E(k, {
							icon: x(ve),
							label: x(n)("create.export_page"),
							variant: "primary",
							size: "sm",
							pending: un.value,
							"data-testid": "create-export-page-png",
							onClick: t[23] ||= () => void vn()
						}, null, 8, [
							"icon",
							"label",
							"pending"
						])
					])]),
					default: a(() => [_("div", Kt, [(i(!0), T(h, null, s(ln.value, (e) => (i(), T("div", {
						key: e.cells[0]?.item.id,
						class: m(["flex flex-col sm:flex-row gap-3 items-stretch", e.narrow && "sm:max-w-[50%]"]),
						"data-narrow": String(e.narrow)
					}, [(i(!0), T(h, null, s(e.cells, (e) => (i(), g(Ue, {
						key: e.item.id,
						style: te({ flex: `${String(e.ratio)} 1 0` }),
						scene: e.item,
						index: e.index,
						pending: x(D).pending.has(e.item.id),
						numbered: !0,
						layout: "page",
						source: cn.value && e.item.excerpt !== "" ? e.item.excerpt : null,
						"read-image": z,
						onRegenerate: (t) => gn(e.item.id),
						"onUpdate:prompt": (t) => dn(e.item.id, { positive_prompt: t }, !0)
					}, null, 8, [
						"style",
						"scene",
						"index",
						"pending",
						"source",
						"onRegenerate",
						"onUpdate:prompt"
					]))), 128))], 10, qt))), 128))])]),
					_: 1
				}, 8, ["title", "subtitle"])) : d("", !0)
			]), E(ue, {
				open: q.value,
				title: x(n)("create.rename_title"),
				"close-label": x(n)("common.actions.close"),
				size: "sm",
				"onUpdate:open": t[26] ||= (e) => q.value = e
			}, {
				footer: a(() => [E(k, {
					label: x(n)("common.actions.cancel"),
					variant: "ghost",
					onClick: t[25] ||= (e) => q.value = !1
				}, null, 8, ["label"]), E(k, {
					label: x(n)("common.actions.save"),
					variant: "primary",
					disabled: J.value.trim() === "",
					onClick: Xe
				}, null, 8, ["label", "disabled"])]),
				default: a(() => [E(F, { label: x(n)("common.labels.name") }, {
					default: a(({ fieldId: e }) => [E(xe, {
						id: e,
						modelValue: J.value,
						"onUpdate:modelValue": t[24] ||= (e) => J.value = e,
						onKeydown: p(v(Xe, ["prevent"]), ["enter"])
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
export { Xt as default };
