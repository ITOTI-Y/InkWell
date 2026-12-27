import { C as e, D as t, F as n, H as r, K as i, L as a, M as o, N as s, P as c, R as l, W as u, _ as d, b as f, c as p, ct as m, d as h, dt as g, f as _, g as v, h as y, i as b, l as x, lt as S, m as C, n as w, nt as T, rt as E, t as D, ut as O, v as k, x as A } from "./AppIcon-C7UkzpEV.js";
import { D as j, T as ee, h as M, w as N, y as P } from "./stores-BU_oCCS7.js";
import { n as F } from "./create_i18n-D0gNO6sG.js";
import { t as I } from "./error_label-CYPxmRox.js";
import { a as te, c as ne, d as re, i as ie, l as ae, n as L, o as oe, p as se, s as ce, t as le, u as ue } from "./StateSurface-BBic8gqj.js";
import { t as de } from "./chevron-left-qfeHRLcb.js";
import { A as R } from "./PromptCodeEditor-DBpS8h1G.js";
import { n as fe, t as pe } from "./zoom-out-Dy5R3enL.js";
import { t as me } from "./download-D3PJU17w.js";
import { a as z, c as he, i as ge, l as _e, o as ve, r as ye, s as be, t as xe, u as Se } from "./ImageMetadataInspector-BHvSWt2j.js";
import { n as B, t as V } from "./AppInput-2_uuhLvA.js";
import { t as H } from "./AppButton-9DvIzQbJ.js";
import { n as U, r as Ce, t as we } from "./PageHeader-BRi4r8Mh.js";
import { n as Te } from "./AppTooltip-DC7LdgfF.js";
import { r as Ee } from "./provider_labels-CH-Mlgdn.js";
import { t as De } from "./upload-DR5xB6Qg.js";
import { t as W } from "./zoom-in-0GJXCsoI.js";
import { o as Oe, r as G } from "./portal_keys-BL5sF4dO.js";
import { i as ke, n as Ae } from "./keyboard-CvwNYkWK.js";
import { t as je } from "./AppSwitch-CrrTNKDw.js";
import { t as Me } from "./keep_open_for_toasts-DMlfDI3l.js";
import { n as Ne } from "./use_portal_target-Dx9fTZMf.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/image-off.js
var Pe = w("image-off", [
	["line", {
		x1: "2",
		x2: "22",
		y1: "2",
		y2: "22",
		key: "a6p6uj"
	}],
	["path", {
		d: "M10.41 10.41a2 2 0 1 1-2.83-2.83",
		key: "1bzlo9"
	}],
	["line", {
		x1: "13.5",
		x2: "6",
		y1: "13.5",
		y2: "21",
		key: "1q0aeu"
	}],
	["line", {
		x1: "18",
		x2: "21",
		y1: "12",
		y2: "15",
		key: "5mozeu"
	}],
	["path", {
		d: "M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",
		key: "mmje98"
	}],
	["path", {
		d: "M21 15V5a2 2 0 0 0-2-2H9",
		key: "43el77"
	}]
]), Fe = w("panel-right", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}], ["path", {
	d: "M15 3v18",
	key: "14nvp0"
}]]), Ie = w("tag", [["path", {
	d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
	key: "vktsd0"
}], ["circle", {
	cx: "7.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor",
	key: "kqv944"
}]]), Le = ["aria-hidden", "aria-label"], Re = { class: "iw-inspector-head" }, ze = { class: "min-w-0 flex-1" }, Be = { class: "iw-card-title truncate" }, Ve = {
	key: 0,
	class: "iw-hint truncate"
}, K = { class: "iw-row shrink-0" }, q = ["aria-label"], J = { class: "iw-inspector-body" }, He = {
	key: 0,
	class: "iw-inspector-foot"
}, Ue = /* @__PURE__ */ e({
	__name: "EntityInspector",
	props: {
		open: { type: Boolean },
		title: {},
		subtitle: { default: void 0 },
		closeLabel: { default: void 0 },
		width: { default: void 0 }
	},
	emits: ["update:open", "close"],
	setup(e, { emit: t }) {
		let i = e, a = t, s = r(), { t: c } = b(), u = C(() => i.width === void 0 ? void 0 : { "--iw-inspector-w": `${String(i.width)}px` });
		function f() {
			a("update:open", !1), a("close");
		}
		function p(e) {
			i.open && e.key === "Escape" && !e.defaultPrevented && f();
		}
		return o(ke(p)), (t, r) => (n(), k(h, null, [y("div", {
			class: S(["iw-sheet-backdrop", e.open && "is-open"]),
			"aria-hidden": "true",
			onClick: f
		}, null, 2), y("aside", {
			class: S(["iw-inspector", e.open && "is-open"]),
			style: O(u.value),
			"aria-hidden": !e.open,
			"aria-label": e.title
		}, [
			r[0] ||= y("span", {
				class: "iw-sheet-handle",
				"aria-hidden": "true"
			}, null, -1),
			y("header", Re, [y("div", ze, [y("h2", Be, g(e.title), 1), e.subtitle ? (n(), k("p", Ve, g(e.subtitle), 1)) : d("", !0)]), y("div", K, [l(t.$slots, "header-actions"), y("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": e.closeLabel ?? m(c)("common.actions.close"),
				onClick: f
			}, [A(D, {
				icon: m(j),
				size: 16
			}, null, 8, ["icon"])], 8, q)])]),
			y("div", J, [l(t.$slots, "default")]),
			m(s).footer ? (n(), k("footer", He, [l(t.$slots, "footer")])) : d("", !0)
		], 14, Le)], 64));
	}
}), Y = ["aria-label"], X = { class: "iw-badge iw-badge--accent iw-badge--pill iw-num tc-tabular-nums" }, We = { class: "hidden sm:flex items-center gap-1.5" }, Ge = { class: "flex sm:hidden items-center gap-1" }, Ke = /* @__PURE__ */ e({
	__name: "BulkActionBar",
	props: {
		selectedCountLabel: {},
		selectAllLabel: {},
		allSelected: { type: Boolean },
		tagLabel: {},
		downloadLabel: {},
		deleteLabel: {},
		detachLabel: {},
		clearLabel: {},
		canDetach: { type: Boolean },
		pending: { type: Boolean }
	},
	emits: [
		"select-all",
		"tag",
		"download",
		"delete",
		"detach",
		"clear"
	],
	setup(e, { emit: t }) {
		let r = t;
		return (t, i) => (n(), k("div", {
			class: "iw-bulk-bar is-visible",
			role: "region",
			"aria-label": e.selectedCountLabel,
			"data-testid": "gallery-bulk-bar"
		}, [
			y("span", X, g(e.selectedCountLabel), 1),
			e.allSelected ? d("", !0) : (n(), v(H, {
				key: 0,
				label: e.selectAllLabel,
				variant: "ghost",
				size: "sm",
				"data-testid": "gallery-select-all",
				onClick: i[0] ||= (e) => r("select-all")
			}, null, 8, ["label"])),
			y("div", We, [
				A(H, {
					label: e.tagLabel,
					icon: m(Ie),
					variant: "soft",
					size: "sm",
					"data-testid": "gallery-bulk-tag",
					onClick: i[1] ||= (e) => r("tag")
				}, null, 8, ["label", "icon"]),
				A(H, {
					label: e.downloadLabel,
					icon: m(me),
					variant: "secondary",
					size: "sm",
					onClick: i[2] ||= (e) => r("download")
				}, null, 8, ["label", "icon"]),
				A(H, {
					label: e.detachLabel,
					icon: m(he),
					variant: "secondary",
					size: "sm",
					disabled: !e.canDetach,
					onClick: i[3] ||= (e) => r("detach")
				}, null, 8, [
					"label",
					"icon",
					"disabled"
				]),
				A(H, {
					label: e.deleteLabel,
					icon: m(Te),
					variant: "destructive",
					size: "sm",
					pending: e.pending,
					onClick: i[4] ||= (e) => r("delete")
				}, null, 8, [
					"label",
					"icon",
					"pending"
				])
			]),
			y("div", Ge, [
				A(B, {
					icon: m(Ie),
					size: "sm",
					label: e.tagLabel,
					onClick: i[5] ||= (e) => r("tag")
				}, null, 8, ["icon", "label"]),
				A(B, {
					icon: m(me),
					size: "sm",
					label: e.downloadLabel,
					onClick: i[6] ||= (e) => r("download")
				}, null, 8, ["icon", "label"]),
				A(B, {
					icon: m(he),
					size: "sm",
					label: e.detachLabel,
					disabled: !e.canDetach,
					onClick: i[7] ||= (e) => r("detach")
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				A(B, {
					icon: m(Te),
					size: "sm",
					destructive: "",
					label: e.deleteLabel,
					onClick: i[8] ||= (e) => r("delete")
				}, null, 8, ["icon", "label"])
			]),
			A(B, {
				icon: m(j),
				size: "sm",
				label: e.clearLabel,
				onClick: i[9] ||= (e) => r("clear")
			}, null, 8, ["icon", "label"])
		], 8, Y));
	}
}), Z = 6, Q = "data-select-id";
function qe(e, t, n, r, i) {
	return e.left < r && e.right > t && e.top < i && e.bottom > n;
}
function Je(e, t) {
	let n = T(null), r = T(null), i = T(!1), a = !1, s = C(() => {
		let t = e.value;
		if (!i.value || n.value === null || r.value === null || t === null) return null;
		let a = t.getBoundingClientRect(), o = Math.min(n.value.x, r.value.x), s = Math.min(n.value.y, r.value.y);
		return {
			left: o - a.left,
			top: s - a.top,
			width: Math.abs(r.value.x - n.value.x),
			height: Math.abs(r.value.y - n.value.y)
		};
	});
	function c() {
		let t = e.value;
		if (t === null || n.value === null || r.value === null) return [];
		let i = Math.min(n.value.x, r.value.x), a = Math.max(n.value.x, r.value.x), o = Math.min(n.value.y, r.value.y), s = Math.max(n.value.y, r.value.y);
		return [...t.querySelectorAll(`[${Q}]`)].filter((e) => qe(e.getBoundingClientRect(), i, o, a, s)).map((e) => e.getAttribute("data-select-id") ?? "").filter((e) => e !== "");
	}
	function l() {
		let e = (e) => {
			e.preventDefault(), e.stopPropagation();
		};
		window.addEventListener("click", e, {
			capture: !0,
			once: !0
		}), setTimeout(() => {
			window.removeEventListener("click", e, { capture: !0 });
		}, 0);
	}
	function u(e) {
		n.value !== null && (r.value = {
			x: e.clientX,
			y: e.clientY
		}, !i.value && Math.hypot(e.clientX - n.value.x, e.clientY - n.value.y) >= Z && (i.value = !0), i.value && e.preventDefault());
	}
	function d() {
		window.removeEventListener("pointermove", u), window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", d), n.value = null, r.value = null, i.value = !1;
	}
	function f() {
		i.value && (t.on_select(c(), a ? "add" : "replace"), l()), d();
	}
	function p(e) {
		if (e.button !== 0 || e.pointerType === "touch") return;
		let i = e.target, o = t.start_on_items ? "input, textarea, select, [role='checkbox'], [aria-pressed]" : `input, textarea, select, button, a, [role='checkbox'], [${Q}]`;
		i?.closest(o) ?? (a = e.ctrlKey || e.metaKey || e.shiftKey, n.value = {
			x: e.clientX,
			y: e.clientY
		}, r.value = n.value, window.addEventListener("pointermove", u), window.addEventListener("pointerup", f), window.addEventListener("pointercancel", d));
	}
	return o(d), {
		box: s,
		on_pointerdown: p
	};
}
//#endregion
//#region src/ui/views/gallery/image_layout.ts
var Ye = 1, Xe = .35, Ze = 3.5;
function Qe(e) {
	if (e.width === null || e.height === null || e.width <= 0 || e.height <= 0) return Ye;
	let t = e.width / e.height;
	return Math.min(Ze, Math.max(Xe, t));
}
function $e(e, t) {
	let n = Math.max(1, Math.floor(t)), r = Array.from({ length: n }, () => []), i = Array.from({ length: n }, () => 0);
	for (let t of e) {
		let e = 0;
		for (let t = 1; t < n; t += 1) (i[t] ?? 0) < (i[e] ?? 0) && (e = t);
		r[e]?.push(t), i[e] = (i[e] ?? 0) + 1 / Qe(t);
	}
	return r;
}
function et(e, t, n) {
	let r = [], i = 0;
	for (let a of e) {
		let e = t / Qe(a);
		r.push({
			item: a,
			top: i,
			height: e
		}), i += e + n;
	}
	return {
		tiles: r,
		height: Math.max(0, i - n)
	};
}
//#endregion
//#region src/ui/views/gallery/GalleryTile.vue?vue&type=script&setup=true&lang.ts
var tt = [
	"data-select-id",
	"data-selected",
	"data-failed",
	"data-corrupted"
], nt = ["aria-label"], rt = ["src", "data-decoded"], it = {
	key: 1,
	class: "flex flex-col items-center justify-center gap-2 w-full h-full p-4 text-center text-xs text-[var(--iw-text-muted)]"
}, at = {
	key: 2,
	class: "block w-full h-full bg-[var(--iw-raised)] animate-pulse",
	"aria-hidden": "true"
}, ot = {
	key: 0,
	class: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-4 text-center bg-[rgba(18,12,14,0.68)] backdrop-blur-xs text-[#f7ecea]"
}, st = { class: "text-xs font-semibold" }, ct = { class: "iw-art-overlay-top flex-wrap pointer-events-none" }, lt = { class: "flex items-center gap-1.5 pointer-events-auto" }, ut = ["aria-pressed", "aria-label"], dt = ["aria-label"], ft = { class: "ml-auto flex items-center justify-end gap-1 flex-wrap pointer-events-none" }, pt = ["aria-label"], mt = ["aria-label"], ht = { class: "max-md:hidden" }, gt = ["aria-label"], _t = { class: "max-md:hidden" }, vt = { class: "iw-art-scrim pointer-events-none" }, yt = { class: "min-w-0 flex flex-col gap-0.5" }, bt = { class: "text-[13px] font-medium leading-tight truncate" }, xt = { class: "iw-mono text-[11px] text-white/75 truncate" }, St = {
	key: 0,
	class: "iw-art-pill shrink-0 whitespace-nowrap max-md:hidden"
}, Ct = /* @__PURE__ */ e({
	__name: "GalleryTile",
	props: {
		record: {},
		selected: { type: Boolean },
		active: {
			type: Boolean,
			default: !1
		},
		hasSelection: {
			type: Boolean,
			default: !1
		},
		readImage: {},
		thumbnailFailedLabel: {},
		pinnedLabel: {},
		detachedLabel: {},
		corruptedLabel: {},
		corruptedTitle: {},
		selectLabel: {},
		openLabel: {},
		previewLabel: {}
	},
	emits: [
		"open",
		"preview",
		"toggle-select"
	],
	setup(e, { emit: t }) {
		let r = e, i = t, a = T(null), c = T(!1), l = T(!1), u = !1, f = C(() => {
			let { width: e, height: t } = r.record;
			return e !== null && t !== null && e > 0 && t > 0 ? `${String(e)} / ${String(t)}` : "1 / 1";
		}), p = C(() => r.record.corrupted), h = C(() => !p.value && (r.record.detached_from_message || r.record.quarantined)), _ = C(() => {
			let e = r.record.note.trim();
			if (e) return e.split(/\r?\n/u)[0] ?? e;
			let t = r.record.positive_prompt?.trim();
			return t ? t.slice(0, 48) : r.record.id.slice(0, 8);
		}), { t: w } = b(), E = C(() => {
			let { width: e, height: t } = r.record;
			return `${e !== null && t !== null && e > 0 && t > 0 ? `${String(e)}×${String(t)} · ` : ""}${be(w, r.record.provider_id)}`;
		}), j = C(() => r.record.tags[0] ?? null);
		async function ee() {
			try {
				let e = await r.readImage(r.record);
				u || (a.value = URL.createObjectURL(e));
			} catch {
				c.value = !0;
			}
		}
		return s(() => {
			ee();
		}), o(() => {
			u = !0, a.value !== null && URL.revokeObjectURL(a.value);
		}), (t, r) => (n(), k("li", {
			class: S(["iw-art-tile group list-none absolute inset-x-0", [e.active && "is-selected", e.selected && "ring-2 ring-[var(--iw-accent)]"]]),
			style: O({ aspectRatio: f.value }),
			"data-select-id": e.record.id,
			"data-selected": e.selected ? "" : null,
			"data-failed": c.value ? "" : null,
			"data-corrupted": p.value ? "" : null
		}, [
			y("button", {
				type: "button",
				class: "block w-full h-full p-0 border-0 bg-transparent text-left cursor-pointer",
				"aria-label": `${e.openLabel}: ${e.record.id}`,
				onClick: r[1] ||= (e) => i("open"),
				onDblclick: r[2] ||= x((e) => i("preview"), ["stop"])
			}, [a.value === null ? c.value ? (n(), k("span", it, [A(D, {
				icon: m(Pe),
				size: 20
			}, null, 8, ["icon"]), y("span", null, g(e.thumbnailFailedLabel), 1)])) : (n(), k("span", at)) : (n(), k("img", {
				key: 0,
				src: a.value,
				decoding: "async",
				alt: "",
				draggable: "false",
				class: S(["block w-full h-full object-cover transition-opacity duration-200", l.value ? "opacity-100" : "opacity-90"]),
				"data-decoded": l.value ? "" : null,
				onLoad: r[0] ||= (e) => l.value = !0
			}, null, 42, rt))], 40, nt),
			p.value ? (n(), k("div", ot, [A(D, {
				icon: m(Ee),
				size: 20,
				class: "text-[#ff9b92]"
			}, null, 8, ["icon"]), y("strong", st, g(e.corruptedTitle), 1)])) : d("", !0),
			y("div", ct, [y("div", lt, [y("button", {
				type: "button",
				class: S(["inline-grid place-items-center w-7 h-7 max-md:w-9 max-md:h-9 rounded-[9px] border backdrop-blur-md transition-opacity", [e.selected ? "opacity-100 bg-[var(--iw-accent)] border-[var(--iw-accent)] text-[var(--iw-on-accent)]" : e.hasSelection ? "opacity-100 bg-[rgba(14,14,20,0.56)] border-white/25 text-white" : "opacity-0 max-md:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 bg-[rgba(14,14,20,0.56)] border-white/25 text-white"]]),
				"aria-pressed": e.selected,
				"aria-label": `${e.selectLabel}: ${e.record.id}`,
				onClick: r[3] ||= x((e) => i("toggle-select"), ["stop"])
			}, [e.selected ? (n(), v(D, {
				key: 0,
				icon: m(se),
				size: 14
			}, null, 8, ["icon"])) : d("", !0)], 10, ut), y("button", {
				type: "button",
				class: "inline-grid place-items-center w-7 h-7 max-md:w-9 max-md:h-9 rounded-[9px] border border-white/20 bg-[rgba(14,14,20,0.56)] text-[#f5f3ee] backdrop-blur-md opacity-0 max-md:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[rgba(14,14,20,0.82)] transition-opacity",
				"aria-label": `${e.previewLabel}: ${e.record.id}`,
				"data-action": "zoom",
				onClick: r[4] ||= x((e) => i("preview"), ["stop"])
			}, [A(D, {
				icon: m(W),
				size: 14
			}, null, 8, ["icon"])], 8, dt)]), y("div", ft, [e.record.pinned ? (n(), k("span", {
				key: 0,
				role: "img",
				class: "iw-art-pill shrink-0 whitespace-nowrap !bg-[var(--iw-accent)] !text-[var(--iw-on-accent)] !border-transparent",
				"aria-label": e.pinnedLabel
			}, [A(D, {
				icon: m(_e),
				size: 12
			}, null, 8, ["icon"])], 8, pt)) : d("", !0), p.value ? (n(), k("span", {
				key: 1,
				role: "img",
				class: "iw-art-pill shrink-0 whitespace-nowrap !bg-[rgba(182,46,42,0.86)] !text-[#fff6f5]",
				"aria-label": e.corruptedLabel
			}, [A(D, {
				icon: m(Ee),
				size: 12,
				class: "md:hidden"
			}, null, 8, ["icon"]), y("span", ht, g(e.corruptedLabel), 1)], 8, mt)) : h.value ? (n(), k("span", {
				key: 2,
				role: "img",
				class: "iw-art-pill shrink-0 whitespace-nowrap",
				"aria-label": e.detachedLabel
			}, [A(D, {
				icon: m(he),
				size: 12,
				class: "md:hidden"
			}, null, 8, ["icon"]), y("span", _t, g(e.detachedLabel), 1)], 8, gt)) : d("", !0)])]),
			y("div", vt, [y("div", yt, [y("span", bt, g(_.value), 1), y("span", xt, g(E.value), 1)]), j.value === null ? d("", !0) : (n(), k("span", St, g(j.value), 1))])
		], 14, tt));
	}
}), wt = ["aria-label", "data-marquee"], Tt = 12, Et = 2, Dt = 640, Ot = 800, kt = /* @__PURE__ */ e({
	__name: "ImageGrid",
	props: {
		records: {},
		selectedIds: {},
		activeId: { default: null },
		readImage: {},
		thumbnailFailedLabel: {},
		pinnedLabel: {},
		detachedLabel: {},
		corruptedLabel: {},
		corruptedTitle: {},
		selectLabel: {},
		openLabel: {},
		previewLabel: {},
		gridLabel: {},
		widthOverride: { default: null }
	},
	emits: [
		"open",
		"preview",
		"toggle-select",
		"select-ids"
	],
	setup(e, { emit: t }) {
		let r = e, i = t, o = T(null), l = Ne(), u = T(0), f = T({
			top: 0,
			bottom: 0
		}), p = null, g = null, _ = Je(o, {
			start_on_items: !0,
			on_select: (e, t) => {
				i("select-ids", e, t);
			}
		});
		function y() {
			g = null;
			let e = o.value;
			if (e === null) return;
			let t = -e.getBoundingClientRect().top;
			f.value = {
				top: t,
				bottom: t + window.innerHeight
			};
		}
		function b() {
			g ??= requestAnimationFrame(y);
		}
		s(() => {
			y(), l.addEventListener("scroll", b, {
				capture: !0,
				passive: !0
			}), window.addEventListener("resize", b, { passive: !0 }), !(!o.value || typeof ResizeObserver > "u") && (p = new ResizeObserver((e) => {
				let t = e[0];
				t && (u.value = t.contentRect.width, b());
			}), p.observe(o.value), u.value = o.value.clientWidth);
		}), c(() => {
			p?.disconnect(), l.removeEventListener("scroll", b, { capture: !0 }), window.removeEventListener("resize", b), g !== null && cancelAnimationFrame(g);
		});
		let x = C(() => r.widthOverride ?? u.value), S = C(() => r.selectedIds.size > 0), w = C(() => x.value <= Dt ? Et : Math.max(2, Math.floor((x.value + Tt) / 200))), E = C(() => {
			let e = w.value, t = Math.max(0, (x.value - Tt * (e - 1)) / e);
			return $e(r.records, e).map((e) => et(e, t, Tt));
		}), D = C(() => Math.max(0, ...E.value.map((e) => e.height))), A = C(() => {
			let e = f.value.top - Ot, t = f.value.bottom + Ot;
			return E.value.map((n) => n.tiles.filter((n) => n.top + n.height >= e && n.top <= t));
		});
		return (t, r) => (n(), k("div", {
			ref_key: "container",
			ref: o,
			class: "relative flex w-full min-w-0 select-none",
			style: O({
				height: `${String(D.value)}px`,
				gap: `${Tt}px`
			}),
			role: "list",
			"aria-label": e.gridLabel,
			"data-marquee": m(_).box.value === null ? null : "",
			onPointerdown: r[0] ||= (...e) => m(_).on_pointerdown && m(_).on_pointerdown(...e)
		}, [m(_).box.value === null ? d("", !0) : (n(), k("div", {
			key: 0,
			class: "pointer-events-none absolute z-20 rounded-[8px] border border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]",
			"aria-hidden": "true",
			style: O({
				left: `${String(m(_).box.value.left)}px`,
				top: `${String(m(_).box.value.top)}px`,
				width: `${String(m(_).box.value.width)}px`,
				height: `${String(m(_).box.value.height)}px`
			})
		}, null, 4)), (n(!0), k(h, null, a(A.value, (t, r) => (n(), k("ul", {
			key: r,
			class: "relative flex-1 min-w-0 m-0 p-0 list-none",
			role: "none"
		}, [(n(!0), k(h, null, a(t, (t) => (n(), v(Ct, {
			key: t.item.id,
			role: "listitem",
			style: O({
				top: `${String(t.top)}px`,
				height: `${String(t.height)}px`
			}),
			record: t.item,
			selected: e.selectedIds.has(t.item.id),
			active: e.activeId === t.item.id,
			"has-selection": S.value,
			"read-image": e.readImage,
			"thumbnail-failed-label": e.thumbnailFailedLabel,
			"pinned-label": e.pinnedLabel,
			"detached-label": e.detachedLabel,
			"corrupted-label": e.corruptedLabel,
			"corrupted-title": e.corruptedTitle,
			"select-label": e.selectLabel,
			"open-label": e.openLabel,
			"preview-label": e.previewLabel,
			onOpen: (e) => i("open", t.item.id),
			onPreview: (e) => i("preview", t.item.id),
			onToggleSelect: (e) => i("toggle-select", t.item.id)
		}, null, 8, [
			"style",
			"record",
			"selected",
			"active",
			"has-selection",
			"read-image",
			"thumbnail-failed-label",
			"pinned-label",
			"detached-label",
			"corrupted-label",
			"corrupted-title",
			"select-label",
			"open-label",
			"preview-label",
			"onOpen",
			"onPreview",
			"onToggleSelect"
		]))), 128))]))), 128))], 44, wt));
	}
}), At = { class: "flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 shrink-0" }, jt = { class: "flex items-center gap-2.5 min-w-0" }, Mt = { class: "text-sm font-semibold truncate max-sm:hidden" }, Nt = {
	key: 0,
	class: "iw-badge iw-mono !bg-white/12 !text-[#f4f2ec]"
}, Pt = { class: "flex items-center gap-1.5 flex-wrap justify-end shrink-0" }, Ft = ["aria-label", "disabled"], It = ["aria-label"], Lt = ["aria-label", "disabled"], Rt = ["aria-label", "aria-pressed"], zt = { class: "hidden sm:inline" }, Bt = ["aria-label"], Vt = ["aria-pressed", "aria-label"], Ht = { class: "flex flex-1 min-h-0 overflow-hidden" }, Ut = ["aria-label"], Wt = ["src"], Gt = {
	key: 1,
	class: "flex flex-col items-center justify-center gap-2 p-8 rounded-[var(--iw-r-card)] bg-white/5 text-white/75 text-sm"
}, Kt = {
	key: 2,
	class: "iw-skeleton-block w-64 h-64 rounded-[var(--iw-r-art)] animate-pulse",
	"data-testid": "preview-skeleton",
	"aria-hidden": "true"
}, qt = ["aria-label"], Jt = {
	key: 0,
	class: "hidden md:flex flex-col w-[360px] shrink-0 border-l border-[var(--iw-hairline)] bg-[var(--iw-surface)] text-[var(--iw-text)] overflow-y-auto p-4"
}, $ = 1, Yt = 4, Xt = .25, Zt = /* @__PURE__ */ e({
	__name: "ImagePreviewDialog",
	props: {
		open: { type: Boolean },
		record: {},
		currentIndex: { default: 0 },
		totalCount: { default: 0 },
		hasPrevious: { type: Boolean },
		hasNext: { type: Boolean },
		readBytes: {}
	},
	emits: [
		"update:open",
		"previous",
		"next",
		"toggle-pin",
		"download"
	],
	setup(e, { emit: r }) {
		let a = e, s = r, { t: c } = b(), l = t(G, void 0), p = C(() => a.record?.id ?? ""), x = C(() => a.record?.media_type ?? "image/png"), w = C(() => a.open && a.record !== null), { url: E, status: ee } = ye(p, x, w, a.readBytes), M = T($), N = T(0), P = T(0), F = T(!1), I = T(!0), ie = 0, L = 0, se = 0, le = 0;
		function R() {
			M.value = $, N.value = 0, P.value = 0, F.value = !1;
		}
		function z(e) {
			let t = Math.min(Yt, Math.max($, Math.round(e * 100) / 100));
			M.value = t, t <= $ && (N.value = 0, P.value = 0);
		}
		u(() => [a.open, a.record?.id], () => {
			R();
		});
		function he(e) {
			a.open && (e.preventDefault(), z(M.value + (e.deltaY < 0 ? Xt : -.25)));
		}
		function ge(e) {
			if (M.value <= $ || e.button !== 0) return;
			F.value = !0, ie = e.clientX, L = e.clientY, se = N.value, le = P.value;
			let t = e.currentTarget;
			t !== null && typeof t.setPointerCapture == "function" && t.setPointerCapture(e.pointerId);
		}
		function ve(e) {
			F.value && (N.value = se + (e.clientX - ie), P.value = le + (e.clientY - L));
		}
		function be() {
			F.value = !1;
		}
		function B(e) {
			!a.open || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || Ae(e) || (e.key === "ArrowLeft" && a.hasPrevious ? (e.preventDefault(), s("previous")) : e.key === "ArrowRight" && a.hasNext ? (e.preventDefault(), s("next")) : e.key === "+" || e.key === "=" ? (e.preventDefault(), z(M.value + Xt)) : e.key === "-" ? (e.preventDefault(), z(M.value - Xt)) : e.key === "0" && (e.preventDefault(), R()));
		}
		o(ke(B));
		let V = C(() => `${String(Math.round(M.value * 100))}%`), H = C(() => ({ transform: `translate3d(${String(N.value)}px, ${String(P.value)}px, 0) scale(${String(M.value)})` })), U = C(() => a.currentIndex < 0 || a.totalCount <= 0 ? "" : `${String(a.currentIndex + 1)} / ${String(a.totalCount)}`), Ce = C(() => {
			let e = a.record?.note.trim();
			return e ? e.split(/\r?\n/u)[0] ?? e : a.record?.id.slice(0, 8) ?? c("gallery.open_preview_action");
		});
		function we(e) {
			s("update:open", e);
		}
		return (t, r) => (n(), v(m(oe), {
			open: e.open,
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": we,
			onInteractOutside: m(Me)
		}, {
			default: i(() => [(n(), v(_, {
				to: m(l),
				disabled: !m(l)
			}, [A(m(re), { class: "iw-dialog-backdrop !bg-[rgba(8,9,14,0.88)] !backdrop-blur-xl" }), A(m(ce), { class: "iw-dialog-positioner !p-0" }, {
				default: i(() => [A(m(ae), {
					class: "pointer-events-auto flex flex-col w-full h-[100dvh] bg-[rgba(10,11,16,0.94)] text-[#f5f3ee] outline-none overflow-hidden",
					"data-testid": "gallery-preview-dialog"
				}, {
					default: i(() => [
						A(m(te), { class: "iw-sr-only" }, {
							default: i(() => [f(g(Ce.value), 1)]),
							_: 1
						}),
						A(m(ne), { class: "iw-sr-only" }, {
							default: i(() => [f(g(m(c)("gallery.metadata_inspector.title")), 1)]),
							_: 1
						}),
						e.record ? (n(), k(h, { key: 0 }, [y("header", At, [y("div", jt, [y("strong", Mt, g(Ce.value), 1), U.value === "" ? d("", !0) : (n(), k("span", Nt, g(U.value), 1))]), y("div", Pt, [
							y("button", {
								type: "button",
								class: "inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors",
								"aria-label": m(c)("gallery.preview.zoom_out"),
								disabled: M.value <= $,
								onClick: r[0] ||= (e) => z(M.value - Xt)
							}, [A(D, {
								icon: m(pe),
								size: 15
							}, null, 8, ["icon"])], 8, Ft),
							y("button", {
								type: "button",
								class: "inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 iw-mono text-xs font-medium transition-colors",
								"aria-label": m(c)("gallery.preview.zoom_reset"),
								onClick: R
							}, g(V.value), 9, It),
							y("button", {
								type: "button",
								class: "inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors",
								"aria-label": m(c)("gallery.preview.zoom_in"),
								disabled: M.value >= Yt,
								onClick: r[1] ||= (e) => z(M.value + Xt)
							}, [A(D, {
								icon: m(W),
								size: 15
							}, null, 8, ["icon"])], 8, Lt),
							y("button", {
								type: "button",
								class: S(["inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors", e.record.pinned ? "bg-[var(--iw-accent)] text-[var(--iw-on-accent)] border-transparent" : "border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16"]),
								"aria-label": e.record.pinned ? m(c)("gallery.unpin_action") : m(c)("gallery.pin_action"),
								"aria-pressed": e.record.pinned,
								onClick: r[2] ||= (e) => s("toggle-pin")
							}, [A(D, {
								icon: e.record.pinned ? m(Se) : m(_e),
								size: 15
							}, null, 8, ["icon"]), y("span", zt, g(e.record.pinned ? m(c)("gallery.unpin_action") : m(c)("gallery.pin_action")), 1)], 10, Rt),
							y("button", {
								type: "button",
								class: "hidden sm:inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 text-xs font-medium transition-colors",
								"aria-label": m(c)("gallery.download_action"),
								onClick: r[3] ||= (e) => s("download")
							}, [A(D, {
								icon: m(me),
								size: 15
							}, null, 8, ["icon"]), y("span", null, g(m(c)("gallery.download_action")), 1)], 8, Bt),
							y("button", {
								type: "button",
								class: S(["hidden md:inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors", I.value ? "bg-white/20 border-white/30 text-white" : "border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16"]),
								"aria-pressed": I.value,
								"aria-label": m(c)("gallery.preview.toggle_inspector"),
								onClick: r[4] ||= (e) => I.value = !I.value
							}, [A(D, {
								icon: m(Fe),
								size: 15
							}, null, 8, ["icon"]), y("span", null, g(m(c)("gallery.preview.toggle_inspector")), 1)], 10, Vt),
							A(m(ue), {
								class: "inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors",
								"aria-label": m(c)("common.actions.close")
							}, {
								default: i(() => [A(D, {
									icon: m(j),
									size: 16
								}, null, 8, ["icon"])]),
								_: 1
							}, 8, ["aria-label"])
						])]), y("div", Ht, [y("div", {
							class: "relative flex-1 min-w-0 flex items-center justify-center overflow-hidden p-4 select-none",
							onWheel: he
						}, [
							e.hasPrevious ? (n(), k("button", {
								key: 0,
								type: "button",
								class: "absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-grid place-items-center w-11 h-11 rounded-full border border-white/20 bg-[rgba(18,18,24,0.72)] text-[#f6f4ee] backdrop-blur-md hover:bg-[rgba(34,34,46,0.92)] transition-colors",
								"aria-label": m(c)("chat.slot.previous"),
								onClick: r[5] ||= (e) => s("previous")
							}, [A(D, {
								icon: m(de),
								size: 20
							}, null, 8, ["icon"])], 8, Ut)) : d("", !0),
							y("div", {
								class: S(["max-w-full max-h-full flex items-center justify-center", [M.value > $ ? F.value ? "cursor-grabbing" : "cursor-grab" : "cursor-zoom-in", !F.value && "transition-transform duration-150"]]),
								style: O(H.value),
								onPointerdown: ge,
								onPointermove: ve,
								onPointerup: be,
								onPointercancel: be,
								onDblclick: r[6] ||= (e) => M.value > $ ? R() : z(2)
							}, [m(ee) === "ready" && m(E) ? (n(), k("img", {
								key: 0,
								src: m(E),
								alt: "",
								draggable: "false",
								class: "max-w-[min(86vw,1080px)] max-h-[82dvh] object-contain rounded-[var(--iw-r-art)] shadow-2xl",
								decoding: "async"
							}, null, 8, Wt)) : m(ee) === "error" ? (n(), k("div", Gt, [A(D, {
								icon: m(Pe),
								size: 24
							}, null, 8, ["icon"]), y("span", null, g(m(c)("gallery.thumbnail_failed")), 1)])) : (n(), k("div", Kt))], 38),
							e.hasNext ? (n(), k("button", {
								key: 1,
								type: "button",
								class: "absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-grid place-items-center w-11 h-11 rounded-full border border-white/20 bg-[rgba(18,18,24,0.72)] text-[#f6f4ee] backdrop-blur-md hover:bg-[rgba(34,34,46,0.92)] transition-colors",
								"aria-label": m(c)("chat.slot.next"),
								onClick: r[7] ||= (e) => s("next")
							}, [A(D, {
								icon: m(fe),
								size: 20
							}, null, 8, ["icon"])], 8, qt)) : d("", !0)
						], 32), I.value ? (n(), k("aside", Jt, [A(xe, {
							record: e.record,
							"read-bytes": e.readBytes,
							"show-preview": !1,
							onClose: r[8] ||= (e) => we(!1)
						}, null, 8, ["record", "read-bytes"])])) : d("", !0)])], 64)) : d("", !0)
					]),
					_: 1
				})]),
				_: 1
			})], 8, ["to", "disabled"]))]),
			_: 1
		}, 8, ["open", "onInteractOutside"]));
	}
}), Qt = {
	class: "iw-gallery-shell",
	"data-testid": "gallery-view"
}, $t = { class: "iw-gallery-canvas" }, en = ["aria-label"], tn = { class: "flex items-center flex-wrap gap-2.5 min-w-0" }, nn = { class: "flex-1 basis-[220px] min-w-[160px] max-md:basis-full" }, rn = { class: "w-[152px] max-md:flex-1 max-md:basis-[calc(50%-5px)] min-w-[124px]" }, an = { class: "w-[144px] max-md:flex-1 max-md:basis-[calc(50%-5px)] min-w-[120px]" }, on = { class: "w-[156px] max-md:flex-1 max-md:basis-full min-w-[126px]" }, sn = { class: "flex items-center justify-between flex-wrap gap-2.5 min-w-0" }, cn = { class: "flex items-center flex-wrap gap-2 min-w-0" }, ln = ["aria-pressed"], un = { class: "iw-badge iw-badge--pill iw-num tc-tabular-nums" }, dn = {
	key: 0,
	class: "flex items-center gap-3 px-3 py-1.5 rounded-[var(--iw-r-control)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] max-md:w-full max-md:flex-wrap max-md:justify-between max-md:gap-y-1.5 min-w-0",
	"data-testid": "gallery-cache-meter"
}, fn = { class: "text-xs text-[var(--iw-text-muted)] whitespace-nowrap" }, pn = {
	class: "iw-meter-track w-24 max-md:order-last max-md:w-full shrink-0",
	"aria-hidden": "true"
}, mn = { class: "text-xs font-semibold text-[var(--iw-text-secondary)] iw-mono tc-tabular-nums whitespace-nowrap" }, hn = {
	class: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full",
	"aria-hidden": "true"
}, gn = { class: "iw-row justify-center" }, _n = { class: "iw-stack iw-stack--sm" }, vn = { class: "flex items-center justify-between flex-wrap gap-3 p-4 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-dashed border-[var(--iw-border-hover)]" }, yn = { class: "min-w-0" }, bn = { class: "block text-[13.5px] font-medium text-[var(--iw-text)]" }, xn = "all", Sn = /* @__PURE__ */ e({
	__name: "GalleryView",
	props: {
		state: {},
		controller: {},
		gridWidthOverride: {}
	},
	setup(e) {
		let r = e, { t: o, locale: s } = b(), c = M(), l = P(), _ = N(), w = ee(), j = ge(), te = t(Oe, !1), ne = C(() => [{
			value: xn,
			label: o("gallery.filters.all_providers")
		}, ...c.available_providers.map((e) => ({
			value: e,
			label: be(o, e === "imported" ? null : e)
		}))]), re = C(() => [
			{
				value: "all",
				label: o("gallery.filters.range_all")
			},
			{
				value: "today",
				label: o("gallery.filters.range_today")
			},
			{
				value: "week",
				label: o("gallery.filters.range_week")
			},
			{
				value: "month",
				label: o("gallery.filters.range_month")
			}
		]), ae = C(() => [
			{
				value: "all",
				label: o("gallery.filters.status_all")
			},
			{
				value: "pinned",
				label: o("gallery.filters.status_pinned")
			},
			{
				value: "detached",
				label: o("gallery.filters.status_detached")
			},
			{
				value: "corrupted",
				label: o("gallery.filters.status_corrupted")
			}
		]), oe = C(() => c.search_query.trim() !== "" || c.provider_filter !== xn || c.time_filter !== "all" || c.status_filter !== "all"), se = C(() => c.records.filter((e) => e.pinned).length), ce = C(() => c.records.filter((e) => e.corrupted).length), ue = C(() => c.records.filter((e) => !e.corrupted && (e.detached_from_message || e.quarantined)).length), de = C(() => o("gallery.summary", {
			total: c.records.length,
			pinned: se.value,
			detached: ue.value,
			corrupted: ce.value
		})), fe = C(() => s.value === "zh-CN" ? "zh-CN" : "en"), pe = C(() => {
			let e = _.snapshot ?? r.state?.diagnostics.snapshot ?? null;
			if (!e || e.storage_usage_bytes === null || e.storage_quota_bytes === null) return null;
			let t = e.storage_quota_bytes;
			return {
				label: o("gallery.cache_occupancy.description", {
					used: F(e.storage_usage_bytes, fe.value),
					limit: F(t, fe.value)
				}),
				fraction: t > 0 ? Math.min(1, e.storage_usage_bytes / t) : 0
			};
		}), me = C(() => c.filtered_records.length > 0 && c.filtered_records.every((e) => c.checked_ids.has(e.id))), he = C(() => o("gallery.selection.selected_count", c.checked_ids.size));
		function ye() {
			c.status_filter = c.status_filter === "pinned" ? "all" : "pinned";
		}
		function Se() {
			if (l.inspector_open) {
				l.close_inspector();
				return;
			}
			let e = c.selected_record ?? c.filtered_records[0] ?? c.records[0];
			e ? c.select_record(e.id, !0) : l.open_inspector();
		}
		function B(e) {
			c.select_record(e, !0);
		}
		function Te(e) {
			c.select_record(e, !1), c.open_preview(e);
		}
		let Ee = E([]);
		u(() => c.preview_record_id, (e, t) => {
			if (e !== null && (t ?? null) === null) {
				let t = c.filtered_records.map((e) => e.id);
				Ee.value = t.includes(e) ? t : [e];
			}
		}, { immediate: !0 });
		let W = C(() => {
			let e = new Set(c.records.map((e) => e.id));
			return Ee.value.filter((t) => e.has(t));
		}), G = C(() => c.preview_record_id === null ? -1 : W.value.indexOf(c.preview_record_id)), ke = C(() => G.value > 0), Ae = C(() => G.value >= 0 && G.value < W.value.length - 1);
		function Me(e) {
			let t = W.value[G.value + e];
			t !== void 0 && c.open_preview(t);
		}
		let Ne = {
			"image/png": "png",
			"image/jpeg": "jpg",
			"image/webp": "webp"
		};
		async function Pe(e) {
			let t = await c.read_bytes(e.id), n = Ne[e.media_type] ?? "png", r = URL.createObjectURL(new Blob([new Uint8Array(t)], { type: e.media_type })), i = document.createElement("a");
			i.href = r, i.download = `${e.id}.${n}`, i.click(), URL.revokeObjectURL(r);
		}
		function Ie() {
			let e = c.preview_record;
			e !== null && j(() => Pe(e));
		}
		function Le() {
			let e = c.preview_record;
			e !== null && j(() => c.pin(e.id, !e.pinned));
		}
		async function Re() {
			let e = c.records.filter((e) => c.checked_ids.has(e.id)), t = [];
			for (let n of e) try {
				await Pe(n);
			} catch (e) {
				t.push(e);
			}
			t.length > 0 && w.error(o("gallery.selection.download_failed", {
				n: t.length,
				reason: I(o, t[0])
			}));
		}
		async function ze() {
			let e = [...c.checked_ids];
			e.length !== 0 && await c.bulk_delete(e, {
				undo_label: o("app.deletion.undo"),
				failure_title: o("app.deletion.failed")
			});
		}
		let Be = C(() => c.records.filter((e) => c.checked_ids.has(e.id) && e.source_message_id !== null).map((e) => e.id));
		async function Ve() {
			await j(() => c.bulk_detach(Be.value)) && (c.clear_checked(), w.info(o("gallery.metadata_inspector.detached_toast")));
		}
		let K = T(!1), q = T(""), J = T(!1);
		async function He() {
			let e = [...c.checked_ids], t = q.value.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== "");
			if (e.length === 0 || t.length === 0 || J.value) return;
			J.value = !0;
			let n = await j(async () => {
				for (let n of t) await c.bulk_add_tag(e, n);
			});
			J.value = !1, n && (K.value = !1, q.value = "", w.success(o("gallery.selection.tag_applied", { n: e.length })));
		}
		let Y = T(!1), X = T(null), We = T(""), Ge = T(""), Z = T(!1), Q = T(!1), qe = T(null);
		function Je(e) {
			let t = e.target;
			X.value = t.files?.[0] ?? null;
		}
		function Ye() {
			X.value = null, We.value = "", Ge.value = "", Z.value = !1, Y.value = !0;
		}
		async function Xe() {
			let e = X.value;
			if (!(!e || Q.value)) {
				Q.value = !0;
				try {
					let t = await e.arrayBuffer(), n = new Uint8Array(t), r = ve(n);
					if (r === null) {
						w.error(o("gallery.import.failed", { reason: o("gallery.import.unsupported") }));
						return;
					}
					let i = z(n), a = Ge.value.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== ""), s = i?.steps ? Number.parseInt(i.steps, 10) : null, l = await c.import_image({
						bytes: n,
						media_type: r,
						...i === null ? {} : { provider_id: i.source },
						note: We.value.trim(),
						tags: a,
						positive_prompt: i?.positive_prompt ?? null,
						negative_prompt: i?.negative_prompt ?? null,
						model_id: i?.model ?? null,
						seed: i?.seed ?? null,
						steps: s !== null && Number.isFinite(s) ? s : null,
						sampler: i?.sampler ?? null
					});
					Z.value && await c.pin(l.id, !0), Y.value = !1, c.select_record(l.id, !0), w.success(o("gallery.import.success"));
				} catch (e) {
					w.error(o("gallery.import.failed", { reason: I(o, e) }));
				} finally {
					Q.value = !1;
				}
			}
		}
		async function Ze(e) {
			try {
				let t = await c.read_thumbnail(e.id);
				return new Blob([new Uint8Array(t)], { type: "image/webp" });
			} catch {
				let t = await c.read_bytes(e.id);
				return new Blob([new Uint8Array(t)], { type: e.media_type });
			}
		}
		let Qe = C(() => l.loading.has("gallery") || r.state?.loading.has("gallery") === !0), $e = C(() => Qe.value ? "loading" : c.filtered_records.length === 0 ? "empty" : "ready");
		return (t, r) => (n(), k("div", Qt, [
			y("div", $t, [
				A(m(we), {
					title: m(o)("nav.gallery"),
					subtitle: de.value
				}, {
					actions: i(() => [A(H, {
						icon: m(De),
						label: m(o)("gallery.import.action"),
						variant: "soft",
						size: "sm",
						"data-testid": "gallery-import-open",
						onClick: Ye
					}, null, 8, ["icon", "label"]), A(H, {
						icon: m(Fe),
						label: m(o)("common.inspector.title"),
						variant: m(l).inspector_open ? "soft" : "ghost",
						size: "sm",
						"data-testid": "gallery-inspector-toggle",
						onClick: Se
					}, null, 8, [
						"icon",
						"label",
						"variant"
					])]),
					_: 1
				}, 8, ["title", "subtitle"]),
				y("section", {
					class: "iw-card !p-3.5 !gap-3 shrink-0",
					"aria-label": m(o)("gallery.filters.title")
				}, [y("div", tn, [
					y("div", nn, [A(V, {
						modelValue: m(c).search_query,
						"onUpdate:modelValue": r[0] ||= (e) => m(c).search_query = e,
						type: "search",
						"leading-icon": m(Ce),
						placeholder: m(o)("gallery.filters.search_placeholder"),
						"aria-label": m(o)("gallery.filters.search_placeholder"),
						"data-testid": "gallery-search"
					}, null, 8, [
						"modelValue",
						"leading-icon",
						"placeholder",
						"aria-label"
					])]),
					y("div", rn, [(n(), v(L, {
						key: `provider-${m(s)}`,
						"model-value": m(c).provider_filter,
						options: ne.value,
						placeholder: m(o)("gallery.filters.provider_label"),
						"aria-label": m(o)("gallery.filters.provider_label"),
						"data-testid": "gallery-provider-filter",
						"onUpdate:modelValue": r[1] ||= (e) => {
							m(c).provider_filter = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"placeholder",
						"aria-label"
					]))]),
					y("div", an, [(n(), v(L, {
						key: `time-${m(s)}`,
						"model-value": m(c).time_filter,
						options: re.value,
						placeholder: m(o)("gallery.filters.date_range_label"),
						"aria-label": m(o)("gallery.filters.date_range_label"),
						"data-testid": "gallery-range",
						"onUpdate:modelValue": r[2] ||= (e) => {
							m(c).time_filter = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"placeholder",
						"aria-label"
					]))]),
					y("div", on, [(n(), v(L, {
						key: `status-${m(s)}`,
						"model-value": m(c).status_filter,
						options: ae.value,
						placeholder: m(o)("gallery.filters.status_label"),
						"aria-label": m(o)("gallery.filters.status_label"),
						"data-testid": "gallery-status-filter",
						"onUpdate:modelValue": r[3] ||= (e) => {
							m(c).status_filter = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"placeholder",
						"aria-label"
					]))])
				]), y("div", sn, [y("div", cn, [
					y("button", {
						type: "button",
						class: S(["iw-chip", m(c).status_filter === "pinned" && "is-active"]),
						"aria-pressed": m(c).status_filter === "pinned",
						"data-testid": "gallery-pinned-only",
						onClick: ye
					}, [A(D, {
						icon: m(_e),
						size: 14
					}, null, 8, ["icon"]), f(" " + g(m(o)("gallery.filters.pinned_only_label")), 1)], 10, ln),
					y("span", un, g(m(o)("gallery.filters.summary", {
						shown: m(c).filtered_records.length,
						total: m(c).records.length
					})), 1),
					oe.value ? (n(), v(H, {
						key: 0,
						icon: m(R),
						label: m(o)("gallery.filters.reset"),
						variant: "ghost",
						size: "xs",
						"data-testid": "gallery-reset-filters",
						onClick: r[4] ||= (e) => m(c).reset_filters()
					}, null, 8, ["icon", "label"])) : d("", !0)
				]), pe.value ? (n(), k("div", dn, [
					y("span", fn, g(m(o)("gallery.cache_occupancy.label")), 1),
					y("div", pn, [y("div", {
						class: "iw-meter-fill",
						style: O({ width: `${String(Math.max(2, Math.round(pe.value.fraction * 100)))}%` })
					}, null, 4)]),
					y("span", mn, g(pe.value.label), 1)
				])) : d("", !0)])], 8, en),
				A(le, {
					status: $e.value,
					"empty-title": m(c).records.length === 0 ? m(o)("gallery.empty_title") : m(o)("common.labels.no_match"),
					"empty-message": m(c).records.length === 0 ? m(o)("gallery.empty_description") : m(o)("gallery.filters.no_match_hint"),
					"min-height": "240px"
				}, {
					skeleton: i(() => [y("div", hn, [(n(), k(h, null, a(12, (e) => y("div", {
						key: e,
						class: "iw-skeleton-block aspect-[3/4] rounded-[var(--iw-r-art)] animate-pulse",
						"data-testid": "gallery-skeleton-tile"
					})), 64))])]),
					action: i(() => [y("div", gn, [oe.value ? (n(), v(H, {
						key: 0,
						icon: m(R),
						label: m(o)("gallery.filters.reset"),
						variant: "soft",
						size: "sm",
						onClick: r[5] ||= (e) => m(c).reset_filters()
					}, null, 8, ["icon", "label"])) : d("", !0), A(H, {
						icon: m(De),
						label: m(o)("gallery.import.action"),
						variant: "primary",
						size: "sm",
						onClick: Ye
					}, null, 8, ["icon", "label"])])]),
					default: i(() => [A(kt, {
						records: m(c).filtered_records,
						"selected-ids": m(c).checked_ids,
						"active-id": m(l).inspector_open ? m(c).selected_record_id : null,
						"read-image": Ze,
						"thumbnail-failed-label": m(o)("gallery.thumbnail_failed"),
						"pinned-label": m(o)("gallery.filters.status_pinned"),
						"detached-label": m(o)("gallery.status.detached"),
						"corrupted-label": m(o)("gallery.status.corrupted"),
						"corrupted-title": m(o)("gallery.status.corrupted_title"),
						"select-label": m(o)("gallery.select_image_action"),
						"open-label": m(o)("gallery.open_preview_action"),
						"preview-label": m(o)("common.actions.enlarge"),
						"grid-label": m(o)("nav.gallery"),
						"width-override": e.gridWidthOverride ?? null,
						onOpen: B,
						onPreview: Te,
						onToggleSelect: r[6] ||= (e) => m(c).toggle_checked(e),
						onSelectIds: r[7] ||= (e, t) => m(c).set_checked(e, t)
					}, null, 8, [
						"records",
						"selected-ids",
						"active-id",
						"thumbnail-failed-label",
						"pinned-label",
						"detached-label",
						"corrupted-label",
						"corrupted-title",
						"select-label",
						"open-label",
						"preview-label",
						"grid-label",
						"width-override"
					])]),
					_: 1
				}, 8, [
					"status",
					"empty-title",
					"empty-message"
				])
			]),
			m(te) ? d("", !0) : (n(), v(m(Ue), {
				key: 0,
				open: m(l).inspector_open && m(c).selected_record !== null,
				title: m(o)("common.inspector.title"),
				"close-label": m(o)("common.actions.close"),
				"onUpdate:open": r[9] ||= (e) => !e && m(l).close_inspector(),
				onClose: r[10] ||= (e) => m(l).close_inspector()
			}, {
				default: i(() => [m(c).selected_record ? (n(), v(xe, {
					key: 0,
					record: m(c).selected_record,
					"show-preview": !0,
					onClose: r[8] ||= (e) => m(l).close_inspector(),
					onOpenPreview: Te
				}, null, 8, ["record"])) : d("", !0)]),
				_: 1
			}, 8, [
				"open",
				"title",
				"close-label"
			])),
			m(c).checked_ids.size > 0 ? (n(), v(Ke, {
				key: 1,
				"selected-count-label": he.value,
				"select-all-label": m(o)("common.actions.select_all"),
				"all-selected": me.value,
				"tag-label": m(o)("gallery.selection.tag_action"),
				"download-label": m(o)("gallery.selection.download_action"),
				"delete-label": m(o)("gallery.selection.delete_action"),
				"detach-label": m(o)("gallery.selection.detach_action"),
				"clear-label": m(o)("common.actions.deselect_all"),
				"can-detach": Be.value.length > 0,
				onSelectAll: r[11] ||= (e) => m(c).toggle_select_all_visible(),
				onTag: r[12] ||= (e) => K.value = !0,
				onDownload: r[13] ||= () => void Re(),
				onDelete: r[14] ||= () => void ze(),
				onDetach: r[15] ||= () => void Ve(),
				onClear: r[16] ||= (e) => m(c).clear_checked()
			}, null, 8, [
				"selected-count-label",
				"select-all-label",
				"all-selected",
				"tag-label",
				"download-label",
				"delete-label",
				"detach-label",
				"clear-label",
				"can-detach"
			])) : d("", !0),
			A(Zt, {
				open: m(c).preview_record !== null,
				record: m(c).preview_record,
				"current-index": G.value,
				"total-count": W.value.length,
				"has-previous": ke.value,
				"has-next": Ae.value,
				"read-bytes": (e) => m(c).read_bytes(e),
				"onUpdate:open": r[17] ||= (e) => !e && m(c).close_preview(),
				onPrevious: r[18] ||= (e) => Me(-1),
				onNext: r[19] ||= (e) => Me(1),
				onTogglePin: Le,
				onDownload: Ie
			}, null, 8, [
				"open",
				"record",
				"current-index",
				"total-count",
				"has-previous",
				"has-next",
				"read-bytes"
			]),
			A(ie, {
				open: K.value,
				title: m(o)("gallery.selection.tag_dialog_title"),
				description: m(o)("gallery.selection.tag_dialog_description", { n: m(c).checked_ids.size }),
				"close-label": m(o)("common.actions.close"),
				size: "sm",
				"onUpdate:open": r[24] ||= (e) => K.value = e
			}, {
				footer: i(() => [A(H, {
					label: m(o)("common.actions.cancel"),
					variant: "ghost",
					onClick: r[22] ||= (e) => K.value = !1
				}, null, 8, ["label"]), A(H, {
					label: m(o)("gallery.selection.tag_apply"),
					variant: "primary",
					pending: J.value,
					disabled: q.value.trim() === "",
					onClick: r[23] ||= () => void He()
				}, null, 8, [
					"label",
					"pending",
					"disabled"
				])]),
				default: i(() => [A(U, { label: m(o)("gallery.import.tags_label") }, {
					default: i(({ fieldId: e }) => [A(V, {
						id: e,
						modelValue: q.value,
						"onUpdate:modelValue": r[20] ||= (e) => q.value = e,
						placeholder: m(o)("gallery.import.tags_placeholder"),
						onKeydown: r[21] ||= p(x(() => void He(), ["prevent"]), ["enter"])
					}, null, 8, [
						"id",
						"modelValue",
						"placeholder"
					])]),
					_: 1
				}, 8, ["label"])]),
				_: 1
			}, 8, [
				"open",
				"title",
				"description",
				"close-label"
			]),
			A(ie, {
				open: Y.value,
				title: m(o)("gallery.import.title"),
				description: m(o)("gallery.import.description"),
				"close-label": m(o)("common.actions.close"),
				"onUpdate:open": r[31] ||= (e) => Y.value = e
			}, {
				footer: i(() => [A(H, {
					label: m(o)("common.actions.cancel"),
					variant: "ghost",
					onClick: r[29] ||= (e) => Y.value = !1
				}, null, 8, ["label"]), A(H, {
					label: m(o)("gallery.import.confirm"),
					variant: "primary",
					pending: Q.value,
					disabled: X.value === null,
					onClick: r[30] ||= () => void Xe()
				}, null, 8, [
					"label",
					"pending",
					"disabled"
				])]),
				default: i(() => [y("div", _n, [
					y("div", vn, [
						y("div", yn, [y("strong", bn, g(X.value?.name ?? m(o)("gallery.import.no_file")), 1), r[32] ||= y("span", { class: "iw-hint" }, "PNG / WebP / JPEG", -1)]),
						y("input", {
							ref_key: "import_file_input",
							ref: qe,
							type: "file",
							accept: "image/png,image/jpeg,image/webp",
							class: "hidden",
							onChange: Je
						}, null, 544),
						A(H, {
							icon: m(De),
							label: m(o)("gallery.import.choose_file"),
							variant: "soft",
							size: "sm",
							onClick: r[25] ||= (e) => qe.value?.click()
						}, null, 8, ["icon", "label"])
					]),
					A(U, { label: m(o)("gallery.import.note_label") }, {
						default: i(({ fieldId: e }) => [A(V, {
							id: e,
							modelValue: We.value,
							"onUpdate:modelValue": r[26] ||= (e) => We.value = e,
							placeholder: m(o)("gallery.import.note_placeholder")
						}, null, 8, [
							"id",
							"modelValue",
							"placeholder"
						])]),
						_: 1
					}, 8, ["label"]),
					A(U, { label: m(o)("gallery.import.tags_label") }, {
						default: i(({ fieldId: e }) => [A(V, {
							id: e,
							modelValue: Ge.value,
							"onUpdate:modelValue": r[27] ||= (e) => Ge.value = e,
							placeholder: m(o)("gallery.import.tags_placeholder")
						}, null, 8, [
							"id",
							"modelValue",
							"placeholder"
						])]),
						_: 1
					}, 8, ["label"]),
					A(je, {
						modelValue: Z.value,
						"onUpdate:modelValue": r[28] ||= (e) => Z.value = e,
						label: m(o)("gallery.import.pin_label")
					}, null, 8, ["modelValue", "label"])
				])]),
				_: 1
			}, 8, [
				"open",
				"title",
				"description",
				"close-label"
			])
		]));
	}
});
//#endregion
export { Sn as default };
