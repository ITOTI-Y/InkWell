import { C as e, D as t, F as n, G as r, H as i, L as a, M as o, N as s, P as c, R as l, U as u, _ as d, b as f, c as p, ct as m, d as h, f as g, g as _, h as v, i as y, l as b, lt as x, m as S, n as C, st as w, t as T, tt as E, ut as D, v as O, x as k } from "./AppIcon-Vn82Dy5J.js";
import { l as ee, p as te, v as ne, x as re, y as A } from "./stores-BrlPIGJT.js";
import { n as j } from "./create_i18n-CZ8ad4Np.js";
import { a as ie, c as ae, d as oe, i as M, l as se, n as N, o as ce, s as le, t as P, u as ue } from "./StateSurface-DD8F4Gih.js";
import { t as de } from "./chevron-left-CdYC6Jv-.js";
import { A as fe } from "./PromptCodeEditor-TDVJ2Y1p.js";
import { r as F, t as I } from "./AppButton-Be9aoYMm.js";
import { n as pe, t as me } from "./zoom-out-BCN1DGsG.js";
import { t as L } from "./download-B1lMN9oS.js";
import { a as R, i as z, o as he, r as ge, s as _e, t as ve } from "./ImageMetadataInspector-DbV0py0n.js";
import { n as B, t as V } from "./AppInput-GMT-ORRY.js";
import { n as ye, r as be, t as xe } from "./PageHeader-Biszs1vO.js";
import { n as H } from "./AppTooltip-D8hNZnVR.js";
import { t as Se } from "./triangle-alert-CqKWOdo0.js";
import { t as Ce } from "./upload-CmfKTpn4.js";
import { t as we } from "./zoom-in-DUtUxnZq.js";
import { o as Te, r as Ee } from "./portal_keys-BL5sF4dO.js";
import { t as De } from "./AppSwitch-Cuk2E-If.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/image-off.js
var Oe = C("image-off", [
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
]), ke = C("panel-right", [["rect", {
	width: "18",
	height: "18",
	x: "3",
	y: "3",
	rx: "2",
	key: "afitv7"
}], ["path", {
	d: "M15 3v18",
	key: "14nvp0"
}]]), U = C("tag", [["path", {
	d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
	key: "vktsd0"
}], ["circle", {
	cx: "7.5",
	cy: "7.5",
	r: ".5",
	fill: "currentColor",
	key: "kqv944"
}]]), Ae = ["aria-hidden", "aria-label"], je = { class: "iw-inspector-head" }, W = { class: "min-w-0 flex-1" }, G = { class: "iw-card-title truncate" }, Me = {
	key: 0,
	class: "iw-hint truncate"
}, Ne = { class: "iw-row shrink-0" }, K = ["aria-label"], q = { class: "iw-inspector-body" }, J = {
	key: 0,
	class: "iw-inspector-foot"
}, Pe = /* @__PURE__ */ e({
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
		let r = e, a = t, c = i(), { t: u } = y(), f = S(() => r.width === void 0 ? void 0 : { "--iw-inspector-w": `${String(r.width)}px` });
		function p() {
			a("update:open", !1), a("close");
		}
		function g(e) {
			r.open && e.key === "Escape" && p();
		}
		return s(() => {
			window.addEventListener("keydown", g);
		}), o(() => {
			window.removeEventListener("keydown", g);
		}), (t, r) => (n(), O(h, null, [v("div", {
			class: m(["iw-sheet-backdrop", e.open && "is-open"]),
			"aria-hidden": "true",
			onClick: p
		}, null, 2), v("aside", {
			class: m(["iw-inspector", e.open && "is-open"]),
			style: x(f.value),
			"aria-hidden": !e.open,
			"aria-label": e.title
		}, [
			r[0] ||= v("span", {
				class: "iw-sheet-handle",
				"aria-hidden": "true"
			}, null, -1),
			v("header", je, [v("div", W, [v("h2", G, D(e.title), 1), e.subtitle ? (n(), O("p", Me, D(e.subtitle), 1)) : d("", !0)]), v("div", Ne, [l(t.$slots, "header-actions"), v("button", {
				type: "button",
				class: "iw-icon-btn iw-icon-btn--sm",
				"aria-label": e.closeLabel ?? w(u)("common.actions.close"),
				onClick: p
			}, [k(T, {
				icon: w(re),
				size: 16
			}, null, 8, ["icon"])], 8, K)])]),
			v("div", q, [l(t.$slots, "default")]),
			w(c).footer ? (n(), O("footer", J, [l(t.$slots, "footer")])) : d("", !0)
		], 14, Ae)], 64));
	}
}), Y = ["aria-label"], X = { class: "iw-badge iw-badge--accent iw-badge--pill iw-num tc-tabular-nums" }, Z = { class: "hidden sm:flex items-center gap-1.5" }, Fe = { class: "flex sm:hidden items-center gap-1" }, Ie = /* @__PURE__ */ e({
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
		return (t, i) => (n(), O("div", {
			class: "iw-bulk-bar is-visible",
			role: "region",
			"aria-label": e.selectedCountLabel,
			"data-testid": "gallery-bulk-bar"
		}, [
			v("span", X, D(e.selectedCountLabel), 1),
			e.allSelected ? d("", !0) : (n(), _(I, {
				key: 0,
				label: e.selectAllLabel,
				variant: "ghost",
				size: "sm",
				"data-testid": "gallery-select-all",
				onClick: i[0] ||= (e) => r("select-all")
			}, null, 8, ["label"])),
			v("div", Z, [
				k(I, {
					label: e.tagLabel,
					icon: w(U),
					variant: "soft",
					size: "sm",
					"data-testid": "gallery-bulk-tag",
					onClick: i[1] ||= (e) => r("tag")
				}, null, 8, ["label", "icon"]),
				k(I, {
					label: e.downloadLabel,
					icon: w(L),
					variant: "secondary",
					size: "sm",
					onClick: i[2] ||= (e) => r("download")
				}, null, 8, ["label", "icon"]),
				k(I, {
					label: e.detachLabel,
					icon: w(R),
					variant: "secondary",
					size: "sm",
					onClick: i[3] ||= (e) => r("detach")
				}, null, 8, ["label", "icon"]),
				k(I, {
					label: e.deleteLabel,
					icon: w(H),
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
			v("div", Fe, [
				k(B, {
					icon: w(U),
					size: "sm",
					label: e.tagLabel,
					onClick: i[5] ||= (e) => r("tag")
				}, null, 8, ["icon", "label"]),
				k(B, {
					icon: w(L),
					size: "sm",
					label: e.downloadLabel,
					onClick: i[6] ||= (e) => r("download")
				}, null, 8, ["icon", "label"]),
				k(B, {
					icon: w(R),
					size: "sm",
					label: e.detachLabel,
					onClick: i[7] ||= (e) => r("detach")
				}, null, 8, ["icon", "label"]),
				k(B, {
					icon: w(H),
					size: "sm",
					destructive: "",
					label: e.deleteLabel,
					onClick: i[8] ||= (e) => r("delete")
				}, null, 8, ["icon", "label"])
			]),
			k(B, {
				icon: w(re),
				size: "sm",
				label: e.clearLabel,
				onClick: i[9] ||= (e) => r("clear")
			}, null, 8, ["icon", "label"])
		], 8, Y));
	}
}), Le = 6, Re = "data-select-id";
function ze(e, t, n, r, i) {
	return e.left < r && e.right > t && e.top < i && e.bottom > n;
}
function Be(e, t) {
	let n = E(null), r = E(null), i = E(!1), a = !1, s = S(() => {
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
		return [...t.querySelectorAll(`[${Re}]`)].filter((e) => ze(e.getBoundingClientRect(), i, o, a, s)).map((e) => e.getAttribute("data-select-id") ?? "").filter((e) => e !== "");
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
		}, !i.value && Math.hypot(e.clientX - n.value.x, e.clientY - n.value.y) >= Le && (i.value = !0), i.value && e.preventDefault());
	}
	function d() {
		window.removeEventListener("pointermove", u), window.removeEventListener("pointerup", f), window.removeEventListener("pointercancel", d), n.value = null, r.value = null, i.value = !1;
	}
	function f() {
		i.value && (t.on_select(c(), a ? "add" : "replace"), l()), d();
	}
	function p(e) {
		if (e.button !== 0 || e.pointerType === "touch") return;
		let i = e.target, o = t.start_on_items ? "input, textarea, select, [role='checkbox'], [aria-pressed]" : `input, textarea, select, button, a, [role='checkbox'], [${Re}]`;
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
var Ve = 1, He = .35, Ue = 3.5;
function We(e) {
	if (e.width === null || e.height === null || e.width <= 0 || e.height <= 0) return Ve;
	let t = e.width / e.height;
	return Math.min(Ue, Math.max(He, t));
}
function Ge(e, t) {
	let n = Math.max(1, Math.floor(t)), r = Array.from({ length: n }, () => []), i = Array.from({ length: n }, () => 0);
	for (let t of e) {
		let e = 0;
		for (let t = 1; t < n; t += 1) (i[t] ?? 0) < (i[e] ?? 0) && (e = t);
		r[e]?.push(t), i[e] = (i[e] ?? 0) + 1 / We(t);
	}
	return r;
}
function Ke(e, t, n) {
	let r = [], i = 0;
	for (let a of e) {
		let e = t / We(a);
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
var qe = [
	"data-select-id",
	"data-selected",
	"data-failed",
	"data-corrupted"
], Je = ["aria-label"], Ye = ["src", "data-decoded"], Xe = {
	key: 1,
	class: "flex flex-col items-center justify-center gap-2 w-full h-full p-4 text-center text-xs text-[var(--iw-text-muted)]"
}, Ze = {
	key: 2,
	class: "block w-full h-full bg-[var(--iw-raised)] animate-pulse",
	"aria-hidden": "true"
}, Qe = {
	key: 0,
	class: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-4 text-center bg-[rgba(18,12,14,0.68)] backdrop-blur-xs text-[#f7ecea]"
}, $e = { class: "text-xs font-semibold" }, et = { class: "iw-art-overlay-top pointer-events-none" }, tt = { class: "flex items-center gap-1.5 pointer-events-auto" }, nt = ["aria-pressed", "aria-label"], rt = ["aria-label"], it = { class: "flex items-center justify-end gap-1 flex-wrap pointer-events-none" }, at = ["aria-label"], ot = {
	key: 1,
	class: "iw-art-pill shrink-0 whitespace-nowrap !bg-[rgba(182,46,42,0.86)] !text-[#fff6f5]"
}, st = {
	key: 2,
	class: "iw-art-pill shrink-0 whitespace-nowrap"
}, ct = { class: "iw-art-scrim pointer-events-none" }, lt = { class: "min-w-0 flex flex-col gap-0.5" }, ut = { class: "text-[13px] font-medium leading-tight truncate" }, dt = { class: "iw-mono text-[11px] text-white/75 truncate" }, ft = {
	key: 0,
	class: "iw-art-pill shrink-0 whitespace-nowrap max-md:hidden"
}, pt = /* @__PURE__ */ e({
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
		detachedLabel: { default: "Detached" },
		corruptedLabel: { default: "Corrupted" },
		corruptedTitle: { default: "Corrupted" },
		selectLabel: {},
		openLabel: {},
		previewLabel: { default: "Preview" }
	},
	emits: [
		"open",
		"preview",
		"toggle-select"
	],
	setup(e, { emit: t }) {
		let r = e, i = t, a = E(null), c = E(!1), l = E(!1), u = !1, f = S(() => {
			let { width: e, height: t } = r.record;
			return e !== null && t !== null && e > 0 && t > 0 ? `${String(e)} / ${String(t)}` : "1 / 1";
		}), p = S(() => r.record.corrupted), h = S(() => !p.value && (r.record.detached_from_message || r.record.quarantined)), g = S(() => {
			let e = r.record.note.trim();
			if (e) return e.split(/\r?\n/u)[0] ?? e;
			let t = r.record.positive_prompt?.trim();
			return t ? t.slice(0, 48) : r.record.id.slice(0, 8);
		}), y = S(() => {
			let { width: e, height: t } = r.record;
			return `${e !== null && t !== null && e > 0 && t > 0 ? `${String(e)}×${String(t)} · ` : ""}${r.record.provider_id}`;
		}), C = S(() => r.record.tags[0] ?? null);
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
		}), (t, r) => (n(), O("li", {
			class: m(["iw-art-tile group list-none absolute inset-x-0", [e.active && "is-selected", e.selected && "ring-2 ring-[var(--iw-accent)]"]]),
			style: x({ aspectRatio: f.value }),
			"data-select-id": e.record.id,
			"data-selected": e.selected ? "" : null,
			"data-failed": c.value ? "" : null,
			"data-corrupted": p.value ? "" : null
		}, [
			v("button", {
				type: "button",
				class: "block w-full h-full p-0 border-0 bg-transparent text-left cursor-pointer",
				"aria-label": `${e.openLabel}: ${e.record.id}`,
				onClick: r[1] ||= (e) => i("open"),
				onDblclick: r[2] ||= b((e) => i("preview"), ["stop"])
			}, [a.value === null ? c.value ? (n(), O("span", Xe, [k(T, {
				icon: w(Oe),
				size: 20
			}, null, 8, ["icon"]), v("span", null, D(e.thumbnailFailedLabel), 1)])) : (n(), O("span", Ze)) : (n(), O("img", {
				key: 0,
				src: a.value,
				decoding: "async",
				alt: "",
				draggable: "false",
				class: m(["block w-full h-full object-cover transition-opacity duration-200", l.value ? "opacity-100" : "opacity-90"]),
				"data-decoded": l.value ? "" : null,
				onLoad: r[0] ||= (e) => l.value = !0
			}, null, 42, Ye))], 40, Je),
			p.value ? (n(), O("div", Qe, [k(T, {
				icon: w(Se),
				size: 20,
				class: "text-[#ff9b92]"
			}, null, 8, ["icon"]), v("strong", $e, D(e.corruptedTitle), 1)])) : d("", !0),
			v("div", et, [v("div", tt, [v("button", {
				type: "button",
				class: m(["inline-grid place-items-center w-7 h-7 max-md:w-9 max-md:h-9 rounded-[9px] border backdrop-blur-md transition-opacity", [e.selected ? "opacity-100 bg-[var(--iw-accent)] border-[var(--iw-accent)] text-[var(--iw-on-accent)]" : e.hasSelection ? "opacity-100 bg-[rgba(14,14,20,0.56)] border-white/25 text-white" : "opacity-0 max-md:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 bg-[rgba(14,14,20,0.56)] border-white/25 text-white"]]),
				"aria-pressed": e.selected,
				"aria-label": `${e.selectLabel}: ${e.record.id}`,
				onClick: r[3] ||= b((e) => i("toggle-select"), ["stop"])
			}, [e.selected ? (n(), _(T, {
				key: 0,
				icon: w(F),
				size: 14
			}, null, 8, ["icon"])) : d("", !0)], 10, nt), v("button", {
				type: "button",
				class: "inline-grid place-items-center w-7 h-7 max-md:w-9 max-md:h-9 rounded-[9px] border border-white/20 bg-[rgba(14,14,20,0.56)] text-[#f5f3ee] backdrop-blur-md opacity-0 max-md:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-[rgba(14,14,20,0.82)] transition-opacity",
				"aria-label": `${e.previewLabel}: ${e.record.id}`,
				"data-action": "zoom",
				onClick: r[4] ||= b((e) => i("preview"), ["stop"])
			}, [k(T, {
				icon: w(we),
				size: 14
			}, null, 8, ["icon"])], 8, rt)]), v("div", it, [e.record.pinned ? (n(), O("span", {
				key: 0,
				role: "img",
				class: "iw-art-pill shrink-0 whitespace-nowrap !bg-[var(--iw-accent)] !text-[var(--iw-on-accent)] !border-transparent",
				"aria-label": e.pinnedLabel
			}, [k(T, {
				icon: w(he),
				size: 12
			}, null, 8, ["icon"])], 8, at)) : d("", !0), p.value ? (n(), O("span", ot, D(e.corruptedLabel), 1)) : h.value ? (n(), O("span", st, D(e.detachedLabel), 1)) : d("", !0)])]),
			v("div", ct, [v("div", lt, [v("span", ut, D(g.value), 1), v("span", dt, D(y.value), 1)]), C.value === null ? d("", !0) : (n(), O("span", ft, D(C.value), 1))])
		], 14, qe));
	}
}), mt = ["aria-label", "data-marquee"], ht = 12, gt = 2, _t = 640, vt = 800, yt = /* @__PURE__ */ e({
	__name: "ImageGrid",
	props: {
		records: {},
		selectedIds: {},
		activeId: { default: null },
		readImage: {},
		thumbnailFailedLabel: {},
		pinnedLabel: {},
		detachedLabel: { default: "Detached" },
		corruptedLabel: { default: "Corrupted" },
		corruptedTitle: { default: "Corrupted" },
		selectLabel: {},
		openLabel: {},
		previewLabel: { default: "Preview" },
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
		let r = e, i = t, o = E(null), l = E(0), u = E({
			top: 0,
			bottom: 0
		}), f = null, p = null, m = Be(o, {
			start_on_items: !0,
			on_select: (e, t) => {
				i("select-ids", e, t);
			}
		});
		function g() {
			p = null;
			let e = o.value;
			if (e === null) return;
			let t = -e.getBoundingClientRect().top;
			u.value = {
				top: t,
				bottom: t + window.innerHeight
			};
		}
		function v() {
			p ??= requestAnimationFrame(g);
		}
		s(() => {
			g(), window.addEventListener("scroll", v, {
				capture: !0,
				passive: !0
			}), window.addEventListener("resize", v, { passive: !0 }), !(!o.value || typeof ResizeObserver > "u") && (f = new ResizeObserver((e) => {
				let t = e[0];
				t && (l.value = t.contentRect.width, v());
			}), f.observe(o.value), l.value = o.value.clientWidth);
		}), c(() => {
			f?.disconnect(), window.removeEventListener("scroll", v, { capture: !0 }), window.removeEventListener("resize", v), p !== null && cancelAnimationFrame(p);
		});
		let y = S(() => r.widthOverride ?? l.value), b = S(() => r.selectedIds.size > 0), C = S(() => y.value <= _t ? gt : Math.max(2, Math.floor((y.value + ht) / 200))), T = S(() => {
			let e = C.value, t = Math.max(0, (y.value - ht * (e - 1)) / e);
			return Ge(r.records, e).map((e) => Ke(e, t, ht));
		}), D = S(() => Math.max(0, ...T.value.map((e) => e.height))), k = S(() => {
			let e = u.value.top - vt, t = u.value.bottom + vt;
			return T.value.map((n) => n.tiles.filter((n) => n.top + n.height >= e && n.top <= t));
		});
		return (t, r) => (n(), O("div", {
			ref_key: "container",
			ref: o,
			class: "relative flex gap-3 max-md:gap-2.5 w-full min-w-0 select-none",
			style: x({ height: `${String(D.value)}px` }),
			role: "list",
			"aria-label": e.gridLabel,
			"data-marquee": w(m).box.value === null ? null : "",
			onPointerdown: r[0] ||= (...e) => w(m).on_pointerdown && w(m).on_pointerdown(...e)
		}, [w(m).box.value === null ? d("", !0) : (n(), O("div", {
			key: 0,
			class: "pointer-events-none absolute z-20 rounded-[8px] border border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]",
			"aria-hidden": "true",
			style: x({
				left: `${String(w(m).box.value.left)}px`,
				top: `${String(w(m).box.value.top)}px`,
				width: `${String(w(m).box.value.width)}px`,
				height: `${String(w(m).box.value.height)}px`
			})
		}, null, 4)), (n(!0), O(h, null, a(k.value, (t, r) => (n(), O("ul", {
			key: r,
			class: "relative flex-1 min-w-0 m-0 p-0 list-none",
			role: "none"
		}, [(n(!0), O(h, null, a(t, (t) => (n(), _(pt, {
			key: t.item.id,
			role: "listitem",
			style: x({
				top: `${String(t.top)}px`,
				height: `${String(t.height)}px`
			}),
			record: t.item,
			selected: e.selectedIds.has(t.item.id),
			active: e.activeId === t.item.id,
			"has-selection": b.value,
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
		]))), 128))]))), 128))], 44, mt));
	}
}), bt = { class: "flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 shrink-0" }, xt = { class: "flex items-center gap-2.5 min-w-0" }, St = { class: "text-sm font-semibold truncate" }, Ct = {
	key: 0,
	class: "iw-badge iw-mono !bg-white/12 !text-[#f4f2ec]"
}, wt = { class: "flex items-center gap-1.5 flex-wrap justify-end shrink-0" }, Tt = ["aria-label", "disabled"], Et = ["aria-label"], Dt = ["aria-label", "disabled"], Ot = ["aria-label", "aria-pressed"], kt = { class: "hidden sm:inline" }, At = ["aria-label"], jt = ["aria-pressed", "aria-label"], Mt = { class: "hidden sm:inline" }, Nt = { class: "flex flex-1 min-h-0 overflow-hidden" }, Pt = ["aria-label"], Ft = ["src"], It = {
	key: 1,
	class: "flex flex-col items-center justify-center gap-2 p-8 rounded-[var(--iw-r-card)] bg-white/5 text-white/75 text-sm"
}, Lt = {
	key: 2,
	class: "iw-skeleton-block w-64 h-64 rounded-[var(--iw-r-art)] animate-pulse",
	"data-testid": "preview-skeleton",
	"aria-hidden": "true"
}, Rt = ["aria-label"], zt = {
	key: 0,
	class: "hidden md:flex flex-col w-[360px] shrink-0 border-l border-[var(--iw-hairline)] bg-[var(--iw-surface)] text-[var(--iw-text)] overflow-y-auto p-4"
}, Q = 1, Bt = 4, $ = .25, Vt = /* @__PURE__ */ e({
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
		"download",
		"quick-edit"
	],
	setup(e, { emit: i }) {
		let a = e, c = i, { t: l } = y(), p = t(Ee, void 0), b = S(() => a.record?.id ?? ""), C = S(() => a.record?.media_type ?? "image/png"), ee = S(() => a.open && a.record !== null), { url: te, status: ne } = ge(b, C, ee, a.readBytes), A = E(Q), j = E(0), M = E(0), N = E(!1), P = E(!0), fe = 0, F = 0, I = 0, R = 0;
		function z() {
			A.value = Q, j.value = 0, M.value = 0, N.value = !1;
		}
		function B(e) {
			let t = Math.min(Bt, Math.max(Q, Math.round(e * 100) / 100));
			A.value = t, t <= Q && (j.value = 0, M.value = 0);
		}
		u(() => [a.open, a.record?.id], () => {
			z();
		});
		function V(e) {
			a.open && (e.preventDefault(), B(A.value + (e.deltaY < 0 ? $ : -.25)));
		}
		function ye(e) {
			if (A.value <= Q || e.button !== 0) return;
			N.value = !0, fe = e.clientX, F = e.clientY, I = j.value, R = M.value;
			let t = e.currentTarget;
			t !== null && typeof t.setPointerCapture == "function" && t.setPointerCapture(e.pointerId);
		}
		function be(e) {
			N.value && (j.value = I + (e.clientX - fe), M.value = R + (e.clientY - F));
		}
		function xe() {
			N.value = !1;
		}
		function H(e) {
			if (!a.open) return;
			let t = e.target;
			t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) || (e.key === "ArrowLeft" && a.hasPrevious ? (e.preventDefault(), c("previous")) : e.key === "ArrowRight" && a.hasNext ? (e.preventDefault(), c("next")) : e.key === "+" || e.key === "=" ? (e.preventDefault(), B(A.value + $)) : e.key === "-" ? (e.preventDefault(), B(A.value - $)) : e.key === "0" && (e.preventDefault(), z()));
		}
		s(() => {
			window.addEventListener("keydown", H);
		}), o(() => {
			window.removeEventListener("keydown", H);
		});
		let Se = S(() => `${String(Math.round(A.value * 100))}%`), Ce = S(() => ({ transform: `translate3d(${String(j.value)}px, ${String(M.value)}px, 0) scale(${String(A.value)})` })), Te = S(() => a.totalCount <= 0 ? "" : `${String(a.currentIndex + 1)} / ${String(a.totalCount)}`), De = S(() => {
			let e = a.record?.note.trim();
			return e ? e.split(/\r?\n/u)[0] ?? e : a.record?.id.slice(0, 8) ?? l("gallery.open_preview_action");
		});
		function U(e) {
			c("update:open", e);
		}
		return (t, i) => (n(), _(w(ce), {
			open: e.open,
			"lazy-mount": "",
			"unmount-on-exit": "",
			"onUpdate:open": U
		}, {
			default: r(() => [(n(), _(g, {
				to: w(p),
				disabled: !w(p)
			}, [k(w(oe), { class: "iw-dialog-backdrop !bg-[rgba(8,9,14,0.88)] !backdrop-blur-xl" }), k(w(le), { class: "iw-dialog-positioner !p-0" }, {
				default: r(() => [k(w(se), {
					class: "pointer-events-auto flex flex-col w-full h-[100dvh] bg-[rgba(10,11,16,0.94)] text-[#f5f3ee] outline-none overflow-hidden",
					"data-testid": "gallery-preview-dialog"
				}, {
					default: r(() => [
						k(w(ie), { class: "iw-sr-only" }, {
							default: r(() => [f(D(De.value), 1)]),
							_: 1
						}),
						k(w(ae), { class: "iw-sr-only" }, {
							default: r(() => [f(D(w(l)("gallery.metadata_inspector.title")), 1)]),
							_: 1
						}),
						e.record ? (n(), O(h, { key: 0 }, [v("header", bt, [v("div", xt, [v("strong", St, D(De.value), 1), Te.value === "" ? d("", !0) : (n(), O("span", Ct, D(Te.value), 1))]), v("div", wt, [
							v("button", {
								type: "button",
								class: "inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors",
								"aria-label": w(l)("gallery.preview.zoom_out"),
								disabled: A.value <= Q,
								onClick: i[0] ||= (e) => B(A.value - $)
							}, [k(T, {
								icon: w(me),
								size: 15
							}, null, 8, ["icon"])], 8, Tt),
							v("button", {
								type: "button",
								class: "inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 iw-mono text-xs font-medium transition-colors",
								"aria-label": w(l)("gallery.preview.zoom_reset"),
								onClick: z
							}, D(Se.value), 9, Et),
							v("button", {
								type: "button",
								class: "inline-flex items-center justify-center h-9 px-2.5 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors",
								"aria-label": w(l)("gallery.preview.zoom_in"),
								disabled: A.value >= Bt,
								onClick: i[1] ||= (e) => B(A.value + $)
							}, [k(T, {
								icon: w(we),
								size: 15
							}, null, 8, ["icon"])], 8, Dt),
							v("button", {
								type: "button",
								class: m(["inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors", e.record.pinned ? "bg-[var(--iw-accent)] text-[var(--iw-on-accent)] border-transparent" : "border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16"]),
								"aria-label": e.record.pinned ? w(l)("gallery.unpin_action") : w(l)("gallery.pin_action"),
								"aria-pressed": e.record.pinned,
								onClick: i[2] ||= (e) => c("toggle-pin")
							}, [k(T, {
								icon: e.record.pinned ? w(_e) : w(he),
								size: 15
							}, null, 8, ["icon"]), v("span", kt, D(e.record.pinned ? w(l)("gallery.unpin_action") : w(l)("gallery.pin_action")), 1)], 10, Ot),
							v("button", {
								type: "button",
								class: "hidden sm:inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 text-xs font-medium transition-colors",
								"aria-label": w(l)("gallery.download_action"),
								onClick: i[3] ||= (e) => c("download")
							}, [k(T, {
								icon: w(L),
								size: 15
							}, null, 8, ["icon"]), v("span", null, D(w(l)("gallery.download_action")), 1)], 8, At),
							v("button", {
								type: "button",
								class: m(["inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[10px] border text-xs font-medium transition-colors", P.value ? "bg-white/20 border-white/30 text-white" : "border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16"]),
								"aria-pressed": P.value,
								"aria-label": w(l)("gallery.preview.toggle_inspector"),
								onClick: i[4] ||= (e) => P.value = !P.value
							}, [k(T, {
								icon: w(ke),
								size: 15
							}, null, 8, ["icon"]), v("span", Mt, D(w(l)("gallery.preview.toggle_inspector")), 1)], 10, jt),
							k(w(ue), {
								class: "inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-white/15 bg-white/8 text-[#f5f3ee] hover:bg-white/16 transition-colors",
								"aria-label": w(l)("common.actions.close")
							}, {
								default: r(() => [k(T, {
									icon: w(re),
									size: 16
								}, null, 8, ["icon"])]),
								_: 1
							}, 8, ["aria-label"])
						])]), v("div", Nt, [v("div", {
							class: "relative flex-1 min-w-0 flex items-center justify-center overflow-hidden p-4 select-none",
							onWheel: V
						}, [
							e.hasPrevious ? (n(), O("button", {
								key: 0,
								type: "button",
								class: "absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-grid place-items-center w-11 h-11 rounded-full border border-white/20 bg-[rgba(18,18,24,0.72)] text-[#f6f4ee] backdrop-blur-md hover:bg-[rgba(34,34,46,0.92)] transition-colors",
								"aria-label": w(l)("common.actions.back"),
								onClick: i[5] ||= (e) => c("previous")
							}, [k(T, {
								icon: w(de),
								size: 20
							}, null, 8, ["icon"])], 8, Pt)) : d("", !0),
							v("div", {
								class: m(["max-w-full max-h-full flex items-center justify-center", [A.value > Q ? N.value ? "cursor-grabbing" : "cursor-grab" : "cursor-zoom-in", !N.value && "transition-transform duration-150"]]),
								style: x(Ce.value),
								onPointerdown: ye,
								onPointermove: be,
								onPointerup: xe,
								onPointercancel: xe,
								onDblclick: i[6] ||= (e) => A.value > Q ? z() : B(2)
							}, [w(ne) === "ready" && w(te) ? (n(), O("img", {
								key: 0,
								src: w(te),
								alt: "",
								draggable: "false",
								class: "max-w-[min(86vw,1080px)] max-h-[82dvh] object-contain rounded-[var(--iw-r-art)] shadow-2xl",
								decoding: "async"
							}, null, 8, Ft)) : w(ne) === "error" ? (n(), O("div", It, [k(T, {
								icon: w(Oe),
								size: 24
							}, null, 8, ["icon"]), v("span", null, D(w(l)("gallery.thumbnail_failed")), 1)])) : (n(), O("div", Lt))], 38),
							e.hasNext ? (n(), O("button", {
								key: 1,
								type: "button",
								class: "absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-grid place-items-center w-11 h-11 rounded-full border border-white/20 bg-[rgba(18,18,24,0.72)] text-[#f6f4ee] backdrop-blur-md hover:bg-[rgba(34,34,46,0.92)] transition-colors",
								"aria-label": w(l)("common.actions.next"),
								onClick: i[7] ||= (e) => c("next")
							}, [k(T, {
								icon: w(pe),
								size: 20
							}, null, 8, ["icon"])], 8, Rt)) : d("", !0)
						], 32), P.value ? (n(), O("aside", zt, [k(ve, {
							record: e.record,
							"read-bytes": e.readBytes,
							"show-preview": !1,
							onClose: i[8] ||= (e) => U(!1),
							onQuickEdit: i[9] ||= (e) => c("quick-edit", e)
						}, null, 8, ["record", "read-bytes"])])) : d("", !0)])], 64)) : d("", !0)
					]),
					_: 1
				})]),
				_: 1
			})], 8, ["to", "disabled"]))]),
			_: 1
		}, 8, ["open"]));
	}
}), Ht = {
	class: "iw-gallery-shell",
	"data-testid": "gallery-view"
}, Ut = { class: "iw-gallery-canvas" }, Wt = ["aria-label"], Gt = { class: "flex items-center flex-wrap gap-2.5 min-w-0" }, Kt = { class: "flex-1 basis-[220px] min-w-[160px] max-md:basis-full" }, qt = { class: "w-[152px] max-md:flex-1 max-md:basis-[calc(50%-5px)] min-w-[124px]" }, Jt = { class: "w-[144px] max-md:flex-1 max-md:basis-[calc(50%-5px)] min-w-[120px]" }, Yt = { class: "w-[156px] max-md:flex-1 max-md:basis-full min-w-[126px]" }, Xt = { class: "flex items-center justify-between flex-wrap gap-2.5 min-w-0" }, Zt = { class: "flex items-center flex-wrap gap-2 min-w-0" }, Qt = ["aria-pressed"], $t = { class: "iw-badge iw-badge--pill iw-num tc-tabular-nums" }, en = {
	key: 0,
	class: "flex items-center gap-3 px-3 py-1.5 rounded-[var(--iw-r-control)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] max-md:w-full max-md:justify-between min-w-0",
	"data-testid": "gallery-cache-meter"
}, tn = { class: "text-xs text-[var(--iw-text-muted)] whitespace-nowrap" }, nn = {
	class: "iw-meter-track w-24 max-md:flex-1 shrink-0",
	"aria-hidden": "true"
}, rn = { class: "text-xs font-semibold text-[var(--iw-text-secondary)] iw-mono tc-tabular-nums whitespace-nowrap" }, an = {
	class: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full",
	"aria-hidden": "true"
}, on = { class: "iw-row justify-center" }, sn = { class: "iw-stack iw-stack--sm" }, cn = { class: "flex items-center justify-between flex-wrap gap-3 p-4 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-dashed border-[var(--iw-border-hover)]" }, ln = { class: "min-w-0" }, un = { class: "block text-[13.5px] font-medium text-[var(--iw-text)]" }, dn = "all", fn = /* @__PURE__ */ e({
	__name: "GalleryView",
	props: {
		state: {},
		controller: {},
		gridWidthOverride: {}
	},
	setup(e) {
		let i = e, { t: o, locale: s } = y(), c = ee(), l = te(), u = ne(), g = A(), C = t(Te, !1), re = S(() => [{
			value: dn,
			label: o("gallery.filters.all_providers")
		}, ...c.available_providers.map((e) => ({
			value: e,
			label: e
		}))]), ie = S(() => [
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
		]), ae = S(() => [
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
		]), oe = S(() => c.search_query.trim() !== "" || c.provider_filter !== dn || c.time_filter !== "all" || c.status_filter !== "all"), se = S(() => c.records.filter((e) => e.pinned).length), ce = S(() => c.records.filter((e) => e.corrupted).length), le = S(() => c.records.filter((e) => !e.corrupted && (e.detached_from_message || e.quarantined)).length), ue = S(() => o("gallery.summary", {
			total: c.records.length,
			pinned: se.value,
			detached: le.value,
			corrupted: ce.value
		})), de = S(() => s.value === "zh-CN" ? "zh-CN" : "en"), F = S(() => {
			let e = u.snapshot ?? i.state?.diagnostics.snapshot ?? null;
			if (!e || e.storage_usage_bytes === null || e.storage_quota_bytes === null) return null;
			let t = e.storage_quota_bytes;
			return {
				label: o("gallery.cache_occupancy.description", {
					used: j(e.storage_usage_bytes, de.value),
					limit: j(t, de.value)
				}),
				fraction: t > 0 ? Math.min(1, e.storage_usage_bytes / t) : 0
			};
		}), pe = S(() => c.filtered_records.length > 0 && c.filtered_records.every((e) => c.checked_ids.has(e.id))), me = S(() => o("gallery.selection.selected_count", c.checked_ids.size));
		function L() {
			c.status_filter = c.status_filter === "pinned" ? "all" : "pinned";
		}
		function R() {
			if (l.inspector_open) {
				l.close_inspector();
				return;
			}
			let e = c.selected_record ?? c.filtered_records[0] ?? c.records[0];
			e ? c.select_record(e.id, !0) : l.open_inspector();
		}
		function ge(e) {
			c.select_record(e, !0);
		}
		function _e(e) {
			c.select_record(e, !1), c.open_preview(e);
		}
		let B = S(() => c.filtered_records.findIndex((e) => e.id === c.preview_record_id)), H = S(() => B.value > 0), Se = S(() => B.value >= 0 && B.value < c.filtered_records.length - 1);
		function we(e) {
			let t = c.filtered_records[B.value + e];
			t && c.open_preview(t.id);
		}
		let Ee = {
			"image/png": "png",
			"image/jpeg": "jpg",
			"image/webp": "webp"
		};
		async function Oe(e) {
			let t = await c.read_bytes(e.id), n = Ee[e.media_type] ?? "png", r = URL.createObjectURL(new Blob([new Uint8Array(t)], { type: e.media_type })), i = document.createElement("a");
			i.href = r, i.download = `${e.id}.${n}`, i.click(), URL.revokeObjectURL(r);
		}
		async function U() {
			let e = c.filtered_records.filter((e) => c.checked_ids.has(e.id));
			for (let t of e) await Oe(t);
		}
		async function Ae() {
			let e = [...c.checked_ids];
			e.length !== 0 && await c.bulk_delete(e, {
				undo_label: o("app.deletion.undo"),
				failure_title: o("app.deletion.failed")
			});
		}
		async function je() {
			let e = [...c.checked_ids];
			e.length !== 0 && (await c.bulk_detach(e), c.clear_checked(), g.info(o("gallery.metadata_inspector.detached_toast")));
		}
		let W = E(!1), G = E(""), Me = E(!1);
		async function Ne() {
			let e = [...c.checked_ids], t = G.value.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== "");
			if (e.length !== 0 && t.length !== 0) {
				Me.value = !0;
				try {
					for (let n of t) await c.bulk_add_tag(e, n);
					W.value = !1, G.value = "", g.success(o("gallery.selection.tag_applied", { n: e.length }));
				} finally {
					Me.value = !1;
				}
			}
		}
		let K = E(!1), q = E(null), J = E(""), Y = E(""), X = E(!1), Z = E(!1), Fe = E(null);
		function Le(e) {
			if (e.type === "image/jpeg" || e.type === "image/webp" || e.type === "image/png") return e.type;
			let t = e.name.toLowerCase();
			return t.endsWith(".jpg") || t.endsWith(".jpeg") ? "image/jpeg" : t.endsWith(".webp") ? "image/webp" : "image/png";
		}
		function Re(e) {
			let t = e.target;
			q.value = t.files?.[0] ?? null;
		}
		function ze() {
			q.value = null, J.value = "", Y.value = "", X.value = !1, K.value = !0;
		}
		async function Be() {
			let e = q.value;
			if (!(!e || Z.value)) {
				Z.value = !0;
				try {
					let t = await e.arrayBuffer(), n = new Uint8Array(t), r = z(n), i = Y.value.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== ""), a = r?.steps ? Number.parseInt(r.steps, 10) : null, s = await c.import_image({
						bytes: n,
						media_type: Le(e),
						note: J.value.trim(),
						tags: i,
						positive_prompt: r?.positive_prompt ?? null,
						negative_prompt: r?.negative_prompt ?? null,
						model_id: r?.model ?? null,
						seed: r?.seed ?? null,
						steps: a !== null && Number.isFinite(a) ? a : null,
						sampler: r?.sampler ?? null
					});
					X.value && await c.pin(s.id, !0), K.value = !1, c.select_record(s.id, !0), g.success(o("gallery.import.success"));
				} catch (e) {
					let t = e instanceof Error ? e.message : String(e);
					g.error(o("gallery.import.failed", { reason: t }));
				} finally {
					Z.value = !1;
				}
			}
		}
		async function Ve(e) {
			try {
				let t = await c.read_thumbnail(e.id);
				return new Blob([new Uint8Array(t)], { type: "image/webp" });
			} catch {
				let t = await c.read_bytes(e.id);
				return new Blob([new Uint8Array(t)], { type: e.media_type });
			}
		}
		let He = S(() => l.loading.has("gallery") || i.state?.loading.has("gallery") === !0), Ue = S(() => He.value ? "loading" : c.filtered_records.length === 0 ? "empty" : "ready");
		return (t, i) => (n(), O("div", Ht, [
			v("div", Ut, [
				k(w(xe), {
					title: w(o)("nav.gallery"),
					subtitle: ue.value
				}, {
					actions: r(() => [k(I, {
						icon: w(Ce),
						label: w(o)("gallery.import.action"),
						variant: "soft",
						size: "sm",
						"data-testid": "gallery-import-open",
						onClick: ze
					}, null, 8, ["icon", "label"]), k(I, {
						icon: w(ke),
						label: w(o)("common.inspector.title"),
						variant: w(l).inspector_open ? "soft" : "ghost",
						size: "sm",
						"data-testid": "gallery-inspector-toggle",
						onClick: R
					}, null, 8, [
						"icon",
						"label",
						"variant"
					])]),
					_: 1
				}, 8, ["title", "subtitle"]),
				v("section", {
					class: "iw-card !p-3.5 !gap-3 shrink-0",
					"aria-label": w(o)("gallery.filters.title")
				}, [v("div", Gt, [
					v("div", Kt, [k(V, {
						modelValue: w(c).search_query,
						"onUpdate:modelValue": i[0] ||= (e) => w(c).search_query = e,
						type: "search",
						"leading-icon": w(be),
						placeholder: w(o)("gallery.filters.search_placeholder"),
						"aria-label": w(o)("gallery.filters.search_placeholder"),
						"data-testid": "gallery-search"
					}, null, 8, [
						"modelValue",
						"leading-icon",
						"placeholder",
						"aria-label"
					])]),
					v("div", qt, [(n(), _(N, {
						key: `provider-${w(s)}`,
						"model-value": w(c).provider_filter,
						options: re.value,
						placeholder: w(o)("gallery.filters.provider_label"),
						"aria-label": w(o)("gallery.filters.provider_label"),
						"data-testid": "gallery-provider-filter",
						"onUpdate:modelValue": i[1] ||= (e) => {
							w(c).provider_filter = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"placeholder",
						"aria-label"
					]))]),
					v("div", Jt, [(n(), _(N, {
						key: `time-${w(s)}`,
						"model-value": w(c).time_filter,
						options: ie.value,
						placeholder: w(o)("gallery.filters.date_range_label"),
						"aria-label": w(o)("gallery.filters.date_range_label"),
						"data-testid": "gallery-range",
						"onUpdate:modelValue": i[2] ||= (e) => {
							w(c).time_filter = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"placeholder",
						"aria-label"
					]))]),
					v("div", Yt, [(n(), _(N, {
						key: `status-${w(s)}`,
						"model-value": w(c).status_filter,
						options: ae.value,
						placeholder: w(o)("gallery.filters.status_label"),
						"aria-label": w(o)("gallery.filters.status_label"),
						"data-testid": "gallery-status-filter",
						"onUpdate:modelValue": i[3] ||= (e) => {
							w(c).status_filter = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"placeholder",
						"aria-label"
					]))])
				]), v("div", Xt, [v("div", Zt, [
					v("button", {
						type: "button",
						class: m(["iw-chip", w(c).status_filter === "pinned" && "is-active"]),
						"aria-pressed": w(c).status_filter === "pinned",
						"data-testid": "gallery-pinned-only",
						onClick: L
					}, [k(T, {
						icon: w(he),
						size: 14
					}, null, 8, ["icon"]), f(" " + D(w(o)("gallery.filters.pinned_only_label")), 1)], 10, Qt),
					v("span", $t, D(w(o)("gallery.filters.summary", {
						shown: w(c).filtered_records.length,
						total: w(c).records.length
					})), 1),
					oe.value ? (n(), _(I, {
						key: 0,
						icon: w(fe),
						label: w(o)("gallery.filters.reset"),
						variant: "ghost",
						size: "xs",
						"data-testid": "gallery-reset-filters",
						onClick: i[4] ||= (e) => w(c).reset_filters()
					}, null, 8, ["icon", "label"])) : d("", !0)
				]), F.value ? (n(), O("div", en, [
					v("span", tn, D(w(o)("gallery.cache_occupancy.label")), 1),
					v("div", nn, [v("div", {
						class: "iw-meter-fill",
						style: x({ width: `${String(Math.max(2, Math.round(F.value.fraction * 100)))}%` })
					}, null, 4)]),
					v("span", rn, D(F.value.label), 1)
				])) : d("", !0)])], 8, Wt),
				k(P, {
					status: Ue.value,
					"empty-title": w(o)("gallery.empty_title"),
					"empty-message": w(o)("gallery.empty_description"),
					"min-height": "240px"
				}, {
					skeleton: r(() => [v("div", an, [(n(), O(h, null, a(12, (e) => v("div", {
						key: e,
						class: "iw-skeleton-block aspect-[3/4] rounded-[var(--iw-r-art)] animate-pulse",
						"data-testid": "gallery-skeleton-tile"
					})), 64))])]),
					action: r(() => [v("div", on, [oe.value ? (n(), _(I, {
						key: 0,
						icon: w(fe),
						label: w(o)("gallery.filters.reset"),
						variant: "soft",
						size: "sm",
						onClick: i[5] ||= (e) => w(c).reset_filters()
					}, null, 8, ["icon", "label"])) : d("", !0), k(I, {
						icon: w(Ce),
						label: w(o)("gallery.import.action"),
						variant: "primary",
						size: "sm",
						onClick: ze
					}, null, 8, ["icon", "label"])])]),
					default: r(() => [k(yt, {
						records: w(c).filtered_records,
						"selected-ids": w(c).checked_ids,
						"active-id": w(l).inspector_open ? w(c).selected_record_id : null,
						"read-image": Ve,
						"thumbnail-failed-label": w(o)("gallery.thumbnail_failed"),
						"pinned-label": w(o)("gallery.pin_action"),
						"detached-label": w(o)("gallery.status.detached"),
						"corrupted-label": w(o)("gallery.status.corrupted"),
						"corrupted-title": w(o)("gallery.status.corrupted_title"),
						"select-label": w(o)("gallery.select_image_action"),
						"open-label": w(o)("gallery.open_preview_action"),
						"preview-label": w(o)("common.actions.enlarge"),
						"grid-label": w(o)("nav.gallery"),
						"width-override": e.gridWidthOverride ?? null,
						onOpen: ge,
						onPreview: _e,
						onToggleSelect: i[6] ||= (e) => w(c).toggle_checked(e),
						onSelectIds: i[7] ||= (e, t) => w(c).set_checked(e, t)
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
			w(C) ? d("", !0) : (n(), _(w(Pe), {
				key: 0,
				open: w(l).inspector_open && w(c).selected_record !== null,
				title: w(o)("common.inspector.title"),
				"close-label": w(o)("common.actions.close"),
				"onUpdate:open": i[9] ||= (e) => !e && w(l).close_inspector(),
				onClose: i[10] ||= (e) => w(l).close_inspector()
			}, {
				default: r(() => [w(c).selected_record ? (n(), _(ve, {
					key: 0,
					record: w(c).selected_record,
					"show-preview": !0,
					onClose: i[8] ||= (e) => w(l).close_inspector(),
					onOpenPreview: _e
				}, null, 8, ["record"])) : d("", !0)]),
				_: 1
			}, 8, [
				"open",
				"title",
				"close-label"
			])),
			w(c).checked_ids.size > 0 ? (n(), _(Ie, {
				key: 1,
				"selected-count-label": me.value,
				"select-all-label": w(o)("common.actions.select_all"),
				"all-selected": pe.value,
				"tag-label": w(o)("gallery.selection.tag_action"),
				"download-label": w(o)("gallery.selection.download_action"),
				"delete-label": w(o)("gallery.selection.delete_action"),
				"detach-label": w(o)("gallery.selection.detach_action"),
				"clear-label": w(o)("common.actions.deselect_all"),
				onSelectAll: i[11] ||= (e) => w(c).toggle_select_all_visible(),
				onTag: i[12] ||= (e) => W.value = !0,
				onDownload: i[13] ||= () => void U(),
				onDelete: i[14] ||= () => void Ae(),
				onDetach: i[15] ||= () => void je(),
				onClear: i[16] ||= (e) => w(c).clear_checked()
			}, null, 8, [
				"selected-count-label",
				"select-all-label",
				"all-selected",
				"tag-label",
				"download-label",
				"delete-label",
				"detach-label",
				"clear-label"
			])) : d("", !0),
			k(Vt, {
				open: w(c).preview_record !== null,
				record: w(c).preview_record,
				"current-index": B.value,
				"total-count": w(c).filtered_records.length,
				"has-previous": H.value,
				"has-next": Se.value,
				"read-bytes": (e) => w(c).read_bytes(e),
				"onUpdate:open": i[17] ||= (e) => !e && w(c).close_preview(),
				onPrevious: i[18] ||= (e) => we(-1),
				onNext: i[19] ||= (e) => we(1),
				onTogglePin: i[20] ||= () => w(c).preview_record && void w(c).pin(w(c).preview_record.id, !w(c).preview_record.pinned),
				onDownload: i[21] ||= () => w(c).preview_record && void Oe(w(c).preview_record)
			}, null, 8, [
				"open",
				"record",
				"current-index",
				"total-count",
				"has-previous",
				"has-next",
				"read-bytes"
			]),
			k(M, {
				open: W.value,
				title: w(o)("gallery.selection.tag_dialog_title"),
				description: w(o)("gallery.selection.tag_dialog_description", { n: w(c).checked_ids.size }),
				"close-label": w(o)("common.actions.close"),
				size: "sm",
				"onUpdate:open": i[26] ||= (e) => W.value = e
			}, {
				footer: r(() => [k(I, {
					label: w(o)("common.actions.cancel"),
					variant: "ghost",
					onClick: i[24] ||= (e) => W.value = !1
				}, null, 8, ["label"]), k(I, {
					label: w(o)("gallery.selection.tag_apply"),
					variant: "primary",
					pending: Me.value,
					disabled: G.value.trim() === "",
					onClick: i[25] ||= () => void Ne()
				}, null, 8, [
					"label",
					"pending",
					"disabled"
				])]),
				default: r(() => [k(ye, { label: w(o)("gallery.import.tags_label") }, {
					default: r(({ fieldId: e }) => [k(V, {
						id: e,
						modelValue: G.value,
						"onUpdate:modelValue": i[22] ||= (e) => G.value = e,
						placeholder: w(o)("gallery.import.tags_placeholder"),
						onKeydown: i[23] ||= p(b(() => void Ne(), ["prevent"]), ["enter"])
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
			k(M, {
				open: K.value,
				title: w(o)("gallery.import.title"),
				description: w(o)("gallery.import.description"),
				"close-label": w(o)("common.actions.close"),
				"onUpdate:open": i[33] ||= (e) => K.value = e
			}, {
				footer: r(() => [k(I, {
					label: w(o)("common.actions.cancel"),
					variant: "ghost",
					onClick: i[31] ||= (e) => K.value = !1
				}, null, 8, ["label"]), k(I, {
					label: w(o)("gallery.import.confirm"),
					variant: "primary",
					pending: Z.value,
					disabled: q.value === null,
					onClick: i[32] ||= () => void Be()
				}, null, 8, [
					"label",
					"pending",
					"disabled"
				])]),
				default: r(() => [v("div", sn, [
					v("div", cn, [
						v("div", ln, [v("strong", un, D(q.value?.name ?? w(o)("gallery.import.no_file")), 1), i[34] ||= v("span", { class: "iw-hint" }, "PNG / WebP / JPEG", -1)]),
						v("input", {
							ref_key: "import_file_input",
							ref: Fe,
							type: "file",
							accept: "image/png,image/jpeg,image/webp",
							class: "hidden",
							onChange: Re
						}, null, 544),
						k(I, {
							icon: w(Ce),
							label: w(o)("gallery.import.choose_file"),
							variant: "soft",
							size: "sm",
							onClick: i[27] ||= (e) => Fe.value?.click()
						}, null, 8, ["icon", "label"])
					]),
					k(ye, { label: w(o)("gallery.import.note_label") }, {
						default: r(({ fieldId: e }) => [k(V, {
							id: e,
							modelValue: J.value,
							"onUpdate:modelValue": i[28] ||= (e) => J.value = e,
							placeholder: w(o)("gallery.import.note_placeholder")
						}, null, 8, [
							"id",
							"modelValue",
							"placeholder"
						])]),
						_: 1
					}, 8, ["label"]),
					k(ye, { label: w(o)("gallery.import.tags_label") }, {
						default: r(({ fieldId: e }) => [k(V, {
							id: e,
							modelValue: Y.value,
							"onUpdate:modelValue": i[29] ||= (e) => Y.value = e,
							placeholder: w(o)("gallery.import.tags_placeholder")
						}, null, 8, [
							"id",
							"modelValue",
							"placeholder"
						])]),
						_: 1
					}, 8, ["label"]),
					k(De, {
						modelValue: X.value,
						"onUpdate:modelValue": i[30] ||= (e) => X.value = e,
						label: w(o)("gallery.import.pin_label")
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
export { fn as default };
