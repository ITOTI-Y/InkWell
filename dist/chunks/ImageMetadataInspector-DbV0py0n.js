import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { C as t, D as n, F as r, K as i, L as a, P as o, U as s, _ as c, b as l, c as u, d, g as ee, h as f, i as te, l as ne, m as p, n as m, o as re, st as h, t as g, tt as _, ut as v, v as y, x as b } from "./AppIcon-Vn82Dy5J.js";
import { C as ie, l as ae, x as oe, y as se } from "./stores-BrlPIGJT.js";
import { t as x } from "./PromptCodeEditor-TDVJ2Y1p.js";
import { n as ce, r as le, t as S } from "./AppButton-Be9aoYMm.js";
import { n as ue, t as de } from "./download-B1lMN9oS.js";
import { n as C, r as fe, t as pe } from "./AppInput-GMT-ORRY.js";
import { n as me } from "./AppTooltip-D8hNZnVR.js";
import { t as he } from "./triangle-alert-CqKWOdo0.js";
import { t as w } from "./zoom-in-DUtUxnZq.js";
import { t as ge } from "./creation_port-CiZWBydV.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/external-link.js
var _e = m("external-link", [
	["path", {
		d: "M15 3h6v6",
		key: "1q9fwt"
	}],
	["path", {
		d: "M10 14 21 3",
		key: "gplh6r"
	}],
	["path", {
		d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
		key: "a6xqqp"
	}]
]), ve = m("paintbrush", [
	["path", {
		d: "m14.622 17.897-10.68-2.913",
		key: "vj2p1u"
	}],
	["path", {
		d: "M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z",
		key: "18tc5c"
	}],
	["path", {
		d: "M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15",
		key: "ytzfxy"
	}]
]), T = m("pin-off", [
	["path", {
		d: "M12 17v5",
		key: "bb1du9"
	}],
	["path", {
		d: "M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89",
		key: "znwnzq"
	}],
	["path", {
		d: "m2 2 20 20",
		key: "1ooewy"
	}],
	["path", {
		d: "M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11",
		key: "c9qhm2"
	}]
]), ye = m("pin", [["path", {
	d: "M12 17v5",
	key: "bb1du9"
}], ["path", {
	d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
	key: "1nkz8b"
}]]), be = m("unlink", [
	["path", {
		d: "m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71",
		key: "yqzxt4"
	}],
	["path", {
		d: "m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71",
		key: "4qinb0"
	}],
	["line", {
		x1: "8",
		x2: "8",
		y1: "2",
		y2: "5",
		key: "1041cp"
	}],
	["line", {
		x1: "2",
		x2: "5",
		y1: "8",
		y2: "8",
		key: "14m1p5"
	}],
	["line", {
		x1: "16",
		x2: "16",
		y1: "19",
		y2: "22",
		key: "rzdirn"
	}],
	["line", {
		x1: "19",
		x2: "22",
		y1: "16",
		y2: "16",
		key: "ox905f"
	}]
]), E = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
function D(e) {
	let t = "";
	for (let n of e) t += String.fromCharCode(n);
	return t;
}
function O(e, t) {
	for (let n = t; n < e.length; n += 1) if (e[n] === 0) return n;
	return -1;
}
function k(e, t, n) {
	let r = O(e, t);
	return r === -1 || r >= n ? null : {
		keyword: new TextDecoder("iso-8859-1").decode(e.subarray(t, r)),
		text: new TextDecoder("iso-8859-1").decode(e.subarray(r + 1, n))
	};
}
function A(e, t, n) {
	let r = O(e, t);
	if (r === -1 || r + 2 >= n) return null;
	let i = new TextDecoder("iso-8859-1").decode(e.subarray(t, r));
	if ((e[r + 1] ?? 0) !== 0) return null;
	let a = O(e, r + 3);
	if (a === -1) return null;
	let o = O(e, a + 1);
	return o === -1 ? null : {
		keyword: i,
		text: new TextDecoder("utf-8").decode(e.subarray(o + 1, n))
	};
}
function j(e) {
	if (e.length < 8 || !E.every((t, n) => e[n] === t)) return [];
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [], r = 8;
	for (; r + 8 <= e.length;) {
		let i = t.getUint32(r, !1), a = D(e.subarray(r + 4, r + 8)), o = r + 8, s = o + i;
		if (i < 0 || s + 4 > e.length) break;
		if (a === "tEXt") {
			let t = k(e, o, s);
			t && n.push(t);
		} else if (a === "iTXt") {
			let t = A(e, o, s);
			t && n.push(t);
		} else if (a === "IEND") break;
		r = s + 4;
	}
	return n;
}
function M(e, t) {
	return e.find((e) => e.keyword.toLowerCase() === t.toLowerCase());
}
function N(e) {
	let t = M(e, "parameters");
	if (!t) return null;
	let n = t.text, r = /\r?\nNegative prompt:\s*/u.exec(n), i = r ? n.slice(0, r.index).trim() : null, a = r ? n.slice(r.index + r[0].length) : n, o = /\r?\nSteps:/u.exec(a), s = r ? (o ? a.slice(0, o.index) : a).trim() : null, c = /Seed:\s*(\d+)/u.exec(n), l = /Sampler:\s*([^,\n]+)/u.exec(n), u = /Steps:\s*(\d+)/u.exec(n), d = /Model:\s*([^,\n]+)/u.exec(n);
	return {
		source: "sd_webui",
		positive_prompt: i,
		negative_prompt: s,
		seed: c?.[1] ?? null,
		sampler: l?.[1]?.trim() ?? null,
		steps: u?.[1] ?? null,
		model: d?.[1]?.trim() ?? null,
		raw_text: n
	};
}
function P(e) {
	return typeof e == "string" ? e : typeof e == "number" ? String(e) : null;
}
function F(e) {
	let t = M(e, "Comment"), n = M(e, "Description");
	if (!t && !n) return null;
	let r = {};
	if (t) try {
		let e = JSON.parse(t.text);
		typeof e == "object" && e && (r = e);
	} catch {
		r = {};
	}
	let i = [n?.text, t?.text].filter(Boolean).join("\n");
	return {
		source: "novelai",
		positive_prompt: n?.text ?? P(r.prompt),
		negative_prompt: P(r.uc),
		seed: P(r.seed),
		sampler: P(r.sampler),
		steps: P(r.steps),
		model: null,
		raw_text: i === "" ? t?.text ?? "" : i
	};
}
function I(e) {
	let t = M(e, "prompt") ?? M(e, "workflow");
	return t ? {
		source: "comfyui",
		positive_prompt: null,
		negative_prompt: null,
		seed: /"seed"\s*:\s*(\d+)/u.exec(t.text)?.[1] ?? null,
		sampler: null,
		steps: null,
		model: null,
		raw_text: t.text
	} : null;
}
function L(e) {
	let t = j(e);
	return t.length === 0 ? null : N(t) ?? F(t) ?? I(t);
}
//#endregion
//#region src/ui/views/gallery/use_gallery_object_url.ts
function xe(e, t, n, r) {
	let i = _(null), a = _("idle"), c = _(null), l = 0;
	function u() {
		i.value !== null && (URL.revokeObjectURL(i.value), i.value = null), c.value = null;
	}
	async function d() {
		let n = l += 1;
		a.value = "loading";
		try {
			let o = await r(e.value);
			if (n !== l) return;
			u(), c.value = o, i.value = URL.createObjectURL(new Blob([new Uint8Array(o)], { type: t.value })), a.value = "ready";
		} catch {
			if (n !== l) return;
			a.value = "error";
		}
	}
	return s([e, n], ([, e]) => {
		l += 1, u(), a.value = "idle", e && d();
	}, { immediate: !0 }), o(() => {
		l += 1, u();
	}), {
		url: i,
		status: a,
		bytes: c
	};
}
//#endregion
//#region src/ui/views/gallery/ImageMetadataInspector.vue?vue&type=script&setup=true&lang.ts
var Se = {
	key: 0,
	class: "flex flex-col gap-4 min-w-0",
	"data-testid": "gallery-inspector"
}, Ce = { class: "flex items-center justify-between gap-2 shrink-0" }, we = { class: "flex items-center flex-wrap gap-1.5 min-w-0" }, Te = { class: "iw-badge" }, Ee = {
	key: 0,
	class: "iw-badge iw-badge--accent"
}, De = {
	key: 1,
	class: "iw-badge iw-badge--error"
}, Oe = {
	key: 2,
	class: "iw-badge iw-badge--warning"
}, ke = { class: "flex items-center gap-1 shrink-0" }, Ae = ["aria-label"], je = ["src"], Me = {
	key: 1,
	class: "flex items-center justify-center h-36 text-xs text-[var(--iw-text-muted)]"
}, Ne = {
	key: 2,
	class: "iw-skeleton-block w-full h-40 animate-pulse",
	"aria-hidden": "true"
}, Pe = {
	key: 3,
	class: "iw-art-pill absolute right-2.5 bottom-2.5 iw-mono"
}, Fe = {
	key: 1,
	class: "iw-card iw-card--tinted !p-3 shrink-0 border-[var(--iw-error)]/30",
	role: "status"
}, Ie = { class: "flex items-start gap-2.5" }, Le = { class: "min-w-0 text-xs leading-relaxed" }, Re = { class: "block text-[var(--iw-error)] font-semibold" }, ze = { class: "mt-0.5 text-[var(--iw-text-muted)]" }, Be = {
	key: 2,
	class: "iw-hint shrink-0"
}, Ve = { class: "grid grid-cols-2 gap-2.5 p-3.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] shrink-0 m-0" }, He = {
	key: 0,
	class: "col-span-2 flex flex-col gap-0.5 min-w-0"
}, Ue = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, We = ["title"], Ge = { class: "flex flex-col gap-0.5 min-w-0" }, Ke = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, qe = { class: "m-0 text-[13px] font-medium truncate" }, Je = {
	key: 1,
	class: "flex flex-col gap-0.5 min-w-0"
}, Ye = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, Xe = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate" }, Ze = {
	key: 2,
	class: "flex flex-col gap-0.5 min-w-0"
}, Qe = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, $e = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums" }, et = {
	key: 3,
	class: "flex flex-col gap-0.5 min-w-0"
}, tt = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, nt = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums" }, rt = {
	key: 4,
	class: "flex flex-col gap-0.5 min-w-0"
}, it = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, at = ["title"], ot = {
	key: 5,
	class: "flex flex-col gap-0.5 min-w-0"
}, st = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, ct = ["title"], lt = { class: "col-span-2 flex flex-col gap-0.5 min-w-0" }, ut = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, dt = { class: "m-0 text-[13px] font-medium truncate" }, ft = {
	key: 3,
	class: "iw-hint shrink-0"
}, pt = { class: "iw-field shrink-0" }, mt = { class: "iw-row iw-row--between" }, ht = {
	class: "iw-label",
	for: "iw-gallery-insp-note"
}, gt = ["placeholder"], _t = { class: "iw-field shrink-0" }, vt = { class: "iw-label" }, yt = {
	key: 0,
	class: "flex flex-wrap gap-1.5"
}, bt = ["aria-label", "onClick"], xt = { class: "flex items-center gap-2 min-w-0" }, St = { class: "iw-field shrink-0" }, Ct = { class: "iw-field shrink-0" }, wt = { class: "grid grid-cols-2 gap-2 shrink-0" }, Tt = { class: "pt-2 border-t border-[var(--iw-hairline)] shrink-0" }, R = /*@__PURE__*/ t({
	__name: "ImageMetadataInspector",
	props: {
		record: { default: null },
		recordId: { default: null },
		readBytes: {
			type: [Function, null],
			default: null
		},
		showPreview: {
			type: Boolean,
			default: !0
		}
	},
	emits: [
		"close",
		"open-preview",
		"redraw",
		"quick-edit"
	],
	setup(e, { emit: t }) {
		let o = e, m = t, { t: E } = te(), D = n(ge, null), O = ie() !== void 0, k = O ? ae() : null, A = O ? se() : null, j = p(() => o.record === null ? o.recordId !== null && k !== null ? k.records.find((e) => e.id === o.recordId) ?? null : k?.selected_record ?? null : o.record), M = (e) => o.readBytes === null ? k === null ? Promise.reject(/* @__PURE__ */ Error("Gallery store unavailable")) : k.read_bytes(e) : o.readBytes(e), { url: N, status: P, bytes: F } = xe(p(() => j.value?.id ?? ""), p(() => j.value?.media_type ?? "image/png"), p(() => j.value !== null), M), I = _(null);
		s(F, (e) => {
			I.value = e ? L(e) : null;
		});
		let R = _(""), z = _(""), B = _(""), V = _(""), H = _(!1), U = _(!1), W = _(!1);
		s([j, I], ([e, t], [n]) => {
			if (e === null) {
				R.value = "", B.value = "", V.value = "";
				return;
			}
			e.id === n?.id ? t !== null && (B.value === "" && t.positive_prompt && (B.value = t.positive_prompt), V.value === "" && t.negative_prompt && (V.value = t.negative_prompt)) : (R.value = e.note, z.value = "", B.value = e.positive_prompt ?? t?.positive_prompt ?? "", V.value = e.negative_prompt ?? t?.negative_prompt ?? "");
		}, { immediate: !0 });
		let G = p(() => j.value?.corrupted === !0), K = p(() => !G.value && (j.value?.detached_from_message === !0 || j.value?.quarantined === !0)), q = p(() => j.value?.model_id ?? I.value?.model ?? null), J = p(() => j.value?.seed ?? I.value?.seed ?? null), Y = p(() => {
			let e = j.value?.steps;
			return e == null ? I.value?.steps ?? null : String(e);
		}), X = p(() => {
			let e = j.value?.cfg_scale;
			return e == null ? null : String(e);
		}), Z = p(() => j.value?.sampler ?? I.value?.sampler ?? null), Q = p(() => {
			let e = j.value;
			return !e || e.width === null || e.height === null ? null : `${String(e.width)} × ${String(e.height)}`;
		}), Et = p(() => {
			let e = j.value;
			return !e || e.source_message_id === null ? E("gallery.metadata_inspector.source_unlinked") : `${e.source_chat_id ? `${e.source_chat_id} ` : ""}#${String(e.source_message_id)}`;
		}), Dt = p(() => I.value !== null || q.value !== null || J.value !== null || B.value.trim() !== ""), Ot = p(() => {
			if (I.value?.raw_text) return I.value.raw_text;
			let e = [];
			B.value.trim() && e.push(B.value.trim()), V.value.trim() && e.push(`Negative prompt: ${V.value.trim()}`);
			let t = [];
			return Y.value && t.push(`Steps: ${Y.value}`), Z.value && t.push(`Sampler: ${Z.value}`), X.value && t.push(`CFG scale: ${X.value}`), J.value && t.push(`Seed: ${J.value}`), q.value && t.push(`Model: ${q.value}`), t.length > 0 && e.push(t.join(", ")), e.join("\n");
		}), kt = {
			"image/png": "png",
			"image/jpeg": "jpg",
			"image/webp": "webp"
		};
		async function At() {
			let e = Ot.value;
			e !== "" && (await navigator.clipboard.writeText(e), W.value = !0, A?.success(E("gallery.metadata_inspector.copied_toast")), setTimeout(() => {
				W.value = !1;
			}, 2e3));
		}
		async function jt() {
			let e = j.value;
			if (!(!e || !k)) {
				H.value = !0;
				try {
					await k.update_metadata(e.id, { note: R.value.trim() }), A?.success(E("gallery.metadata_inspector.note_saved"));
				} finally {
					H.value = !1;
				}
			}
		}
		async function Mt() {
			let e = j.value, t = z.value.trim();
			if (!e || !k || t === "") return;
			let n = t.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== "");
			z.value = "";
			for (let t of n) await k.add_tag(e.id, t);
		}
		async function Nt(e) {
			let t = j.value;
			!t || !k || await k.remove_tag(t.id, e);
		}
		async function $() {
			let e = j.value;
			if (!e || !k) return;
			let t = B.value.trim() || null, n = V.value.trim() || null;
			(t !== e.positive_prompt || n !== e.negative_prompt) && await k.update_metadata(e.id, {
				positive_prompt: t,
				negative_prompt: n
			});
		}
		async function Pt() {
			let e = j.value;
			if (!e || U.value) return;
			let t = B.value.trim(), n = V.value.trim();
			if (t !== "") {
				U.value = !0;
				try {
					await $(), m("redraw", {
						record_id: e.id,
						positive_prompt: t,
						negative_prompt: n
					}), D !== null && (await D.generate({
						positive_prompt: t,
						negative_prompt: n,
						character_prompts: [],
						...e.width !== null && e.height !== null && e.width > 0 && e.height > 0 ? {
							width: e.width,
							height: e.height
						} : {}
					}), A?.success(E("gallery.metadata_inspector.redraw_started")));
				} catch (e) {
					let t = e instanceof Error ? e.message : String(e);
					A?.error(E("gallery.metadata_inspector.redraw_failed", { reason: t }));
				} finally {
					U.value = !1;
				}
			}
		}
		async function Ft() {
			let e = j.value;
			!e || !k || await k.pin(e.id, !e.pinned);
		}
		function It() {
			let e = j.value;
			e && (k?.open_preview(e.id), m("open-preview", e.id));
		}
		async function Lt() {
			let e = j.value;
			if (!e || !k) return;
			let t = await k.reveal_source(e.id);
			t === "other_chat" ? A?.info(E("gallery.metadata_inspector.source_other_chat")) : t === "not_found" && A?.info(E("gallery.metadata_inspector.source_not_found"));
		}
		function Rt() {
			let e = j.value;
			e && (k?.open_quick_edit(e.id), m("quick-edit", e.id));
		}
		async function zt() {
			let e = j.value;
			if (!e) return;
			let t = F.value ?? await M(e.id), n = kt[e.media_type] ?? "png", r = URL.createObjectURL(new Blob([new Uint8Array(t)], { type: e.media_type })), i = document.createElement("a");
			i.href = r, i.download = `${e.id}.${n}`, i.click(), URL.revokeObjectURL(r);
		}
		async function Bt() {
			let e = j.value;
			!e || !k || (await k.detach_from_message(e.id), A?.info(E("gallery.metadata_inspector.detached_toast")));
		}
		async function Vt() {
			let e = j.value;
			!e || !k || (await k.delete_record(e.id, {
				undo_label: E("app.deletion.undo"),
				failure_title: E("app.deletion.failed")
			}), m("close"));
		}
		return (t, n) => j.value ? (r(), y("div", Se, [
			f("div", Ce, [f("div", we, [
				f("span", Te, v(j.value.provider_id), 1),
				j.value.pinned ? (r(), y("span", Ee, v(h(E)("gallery.filters.status_pinned")), 1)) : c("", !0),
				G.value ? (r(), y("span", De, v(h(E)("gallery.status.corrupted")), 1)) : K.value ? (r(), y("span", Oe, v(h(E)("gallery.status.detached")), 1)) : c("", !0)
			]), f("div", ke, [b(C, {
				icon: j.value.pinned ? h(T) : h(ye),
				size: "sm",
				pressed: j.value.pinned,
				label: j.value.pinned ? h(E)("gallery.unpin_action") : h(E)("gallery.pin_action"),
				onClick: n[0] ||= () => void Ft()
			}, null, 8, [
				"icon",
				"pressed",
				"label"
			]), e.showPreview ? (r(), ee(C, {
				key: 0,
				icon: h(w),
				size: "sm",
				label: h(E)("gallery.open_preview_action"),
				onClick: It
			}, null, 8, ["icon", "label"])) : c("", !0)])]),
			e.showPreview ? (r(), y("button", {
				key: 0,
				type: "button",
				class: "relative w-full max-h-[240px] rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] p-0 cursor-zoom-in shrink-0",
				"aria-label": h(E)("gallery.open_preview_action"),
				onClick: It
			}, [h(P) === "ready" && h(N) ? (r(), y("img", {
				key: 0,
				src: h(N),
				alt: "",
				class: "block w-full max-h-[240px] object-contain",
				decoding: "async"
			}, null, 8, je)) : h(P) === "error" ? (r(), y("div", Me, v(h(E)("gallery.thumbnail_failed")), 1)) : (r(), y("div", Ne)), Q.value ? (r(), y("span", Pe, [b(g, {
				icon: h(w),
				size: 12
			}, null, 8, ["icon"]), l(" " + v(Q.value), 1)])) : c("", !0)], 8, Ae)) : c("", !0),
			G.value ? (r(), y("div", Fe, [f("div", Ie, [b(g, {
				icon: h(he),
				size: 16,
				class: "text-[var(--iw-error)] mt-0.5 shrink-0"
			}, null, 8, ["icon"]), f("div", Le, [f("strong", Re, v(h(E)("gallery.status.corrupted_title")), 1), f("p", ze, v(h(E)("gallery.status.corrupted_description")), 1)])])])) : K.value ? (r(), y("p", Be, v(h(E)("gallery.orphan_label")), 1)) : c("", !0),
			f("dl", Ve, [
				q.value ? (r(), y("div", He, [f("dt", Ue, v(h(E)("gallery.metadata_inspector.model_label")), 1), f("dd", {
					class: "m-0 text-[13px] font-medium iw-mono truncate",
					title: q.value
				}, v(q.value), 9, We)])) : c("", !0),
				f("div", Ge, [f("dt", Ke, v(h(E)("gallery.metadata_inspector.provider_label")), 1), f("dd", qe, v(j.value.provider_id), 1)]),
				Q.value ? (r(), y("div", Je, [f("dt", Ye, v(h(E)("gallery.metadata_inspector.size_label")), 1), f("dd", Xe, v(Q.value), 1)])) : c("", !0),
				Y.value ? (r(), y("div", Ze, [f("dt", Qe, v(h(E)("gallery.metadata_inspector.steps_label")), 1), f("dd", $e, v(Y.value), 1)])) : c("", !0),
				X.value ? (r(), y("div", et, [f("dt", tt, v(h(E)("gallery.metadata_inspector.cfg_label")), 1), f("dd", nt, v(X.value), 1)])) : c("", !0),
				J.value ? (r(), y("div", rt, [f("dt", it, v(h(E)("gallery.metadata_inspector.seed_label")), 1), f("dd", {
					class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate",
					title: J.value
				}, v(J.value), 9, at)])) : c("", !0),
				Z.value ? (r(), y("div", ot, [f("dt", st, v(h(E)("gallery.metadata_inspector.sampler_label")), 1), f("dd", {
					class: "m-0 text-[13px] font-medium truncate",
					title: Z.value
				}, v(Z.value), 9, ct)])) : c("", !0),
				f("div", lt, [f("dt", ut, v(h(E)("gallery.metadata_inspector.source_label")), 1), f("dd", dt, v(Et.value), 1)])
			]),
			h(P) !== "loading" && !Dt.value ? (r(), y("p", ft, v(h(E)("gallery.metadata_inspector.parameters_unavailable")), 1)) : c("", !0),
			Ot.value === "" ? c("", !0) : (r(), ee(S, {
				key: 4,
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				label: W.value ? h(E)("gallery.metadata_inspector.copied_toast") : h(E)("gallery.metadata_inspector.copy_action"),
				icon: W.value ? h(le) : h(ue),
				variant: "secondary",
				onClick: n[1] ||= () => void At()
			}, null, 8, ["label", "icon"])),
			f("div", pt, [f("div", mt, [f("label", ht, v(h(E)("gallery.metadata_inspector.note_label")), 1), b(S, {
				label: h(E)("gallery.metadata_inspector.save_note"),
				variant: "soft",
				size: "xs",
				pending: H.value,
				"data-testid": "gallery-save-note",
				onClick: n[2] ||= () => void jt()
			}, null, 8, ["label", "pending"])]), i(f("textarea", {
				id: "iw-gallery-insp-note",
				"onUpdate:modelValue": n[3] ||= (e) => R.value = e,
				rows: "2",
				class: "iw-textarea !min-h-[68px]",
				placeholder: h(E)("gallery.metadata_inspector.note_placeholder")
			}, null, 8, gt), [[re, R.value]])]),
			f("div", _t, [
				f("span", vt, v(h(E)("gallery.metadata_inspector.tags_label")), 1),
				j.value.tags.length > 0 ? (r(), y("div", yt, [(r(!0), y(d, null, a(j.value.tags, (e) => (r(), y("span", {
					key: e,
					class: "iw-chip iw-chip--tag !pr-1.5"
				}, [f("span", null, v(e), 1), f("button", {
					type: "button",
					class: "inline-grid place-items-center w-4 h-4 rounded-full hover:bg-[var(--iw-hover)]",
					"aria-label": h(E)("common.tag_input.remove", { tag: e }),
					onClick: () => void Nt(e)
				}, [b(g, {
					icon: h(oe),
					size: 11
				}, null, 8, ["icon"])], 8, bt)]))), 128))])) : c("", !0),
				f("div", xt, [b(pe, {
					modelValue: z.value,
					"onUpdate:modelValue": n[4] ||= (e) => z.value = e,
					size: "sm",
					placeholder: h(E)("gallery.metadata_inspector.tag_placeholder"),
					"aria-label": h(E)("gallery.metadata_inspector.tags_label"),
					"data-testid": "gallery-tag-input",
					onKeydown: n[5] ||= u(ne(() => void Mt(), ["prevent"]), ["enter"])
				}, null, 8, [
					"modelValue",
					"placeholder",
					"aria-label"
				]), b(S, {
					icon: h(fe),
					label: h(E)("gallery.metadata_inspector.add_tag"),
					variant: "secondary",
					size: "sm",
					disabled: z.value.trim() === "",
					"data-testid": "gallery-tag-add",
					onClick: n[6] ||= () => void Mt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])])
			]),
			f("div", St, [b(x, {
				modelValue: B.value,
				"onUpdate:modelValue": n[7] ||= (e) => B.value = e,
				mode: "danbooru",
				compact: "",
				label: h(E)("gallery.metadata_inspector.positive_prompt_label"),
				onBlur: n[8] ||= () => void $()
			}, null, 8, ["modelValue", "label"])]),
			f("div", Ct, [b(x, {
				modelValue: V.value,
				"onUpdate:modelValue": n[9] ||= (e) => V.value = e,
				mode: "danbooru",
				compact: "",
				label: h(E)("gallery.metadata_inspector.negative_prompt_label"),
				onBlur: n[10] ||= () => void $()
			}, null, 8, ["modelValue", "label"])]),
			b(S, {
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				icon: h(ce),
				label: h(E)("gallery.metadata_inspector.redraw_action"),
				variant: "primary",
				pending: U.value,
				disabled: B.value.trim() === "",
				"data-testid": "gallery-redraw-btn",
				onClick: n[11] ||= () => void Pt()
			}, null, 8, [
				"icon",
				"label",
				"pending",
				"disabled"
			]),
			f("div", wt, [
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(_e),
					label: h(E)("gallery.metadata_inspector.source_message_action"),
					variant: "secondary",
					size: "sm",
					disabled: j.value.source_message_id === null,
					onClick: n[12] ||= () => void Lt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(ve),
					label: h(E)("gallery.metadata_inspector.inpaint_action"),
					variant: "secondary",
					size: "sm",
					onClick: Rt
				}, null, 8, ["icon", "label"]),
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(de),
					label: h(E)("gallery.download_action"),
					variant: "secondary",
					size: "sm",
					onClick: n[13] ||= () => void zt()
				}, null, 8, ["icon", "label"]),
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(be),
					label: h(E)("gallery.selection.detach_action"),
					variant: "secondary",
					size: "sm",
					disabled: j.value.source_message_id === null && K.value,
					onClick: n[14] ||= () => void Bt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])
			]),
			f("div", Tt, [b(S, {
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				icon: h(me),
				label: h(E)("common.actions.delete"),
				variant: "destructive",
				"data-testid": "gallery-inspector-delete",
				onClick: n[15] ||= () => void Vt()
			}, null, 8, ["icon", "label"])])
		])) : c("", !0);
	}
}), z = /* @__PURE__ */ e({ default: () => B }), B = R;
//#endregion
export { be as a, L as i, z as n, ye as o, xe as r, T as s, B as t };
