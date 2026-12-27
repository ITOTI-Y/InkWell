import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { C as t, D as n, F as r, K as i, L as a, P as o, U as s, _ as c, b as l, c as u, d, g as ee, h as f, i as te, l as ne, m as p, n as m, o as re, st as h, t as g, tt as _, ut as v, v as y, x as b } from "./AppIcon-Vn82Dy5J.js";
import { C as ie, l as ae, x as oe, y as se } from "./stores-MKWzS2ev.js";
import { t as x } from "./PromptCodeEditor-BAQq5g1C.js";
import { n as ce, r as le, t as S } from "./AppButton-Be9aoYMm.js";
import { n as ue, t as de } from "./download-B1lMN9oS.js";
import { n as fe, r as pe, t as me } from "./AppInput-GMT-ORRY.js";
import { n as he } from "./AppTooltip-D8hNZnVR.js";
import { n as ge, r as _e } from "./provider_labels-DetTfI3p.js";
import { t as ve } from "./zoom-in-DUtUxnZq.js";
import { t as ye } from "./creation_port-CiZWBydV.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/external-link.js
var be = m("external-link", [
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
]), xe = m("paintbrush", [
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
]), Se = m("pin-off", [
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
]), Ce = m("pin", [["path", {
	d: "M12 17v5",
	key: "bb1du9"
}], ["path", {
	d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
	key: "1nkz8b"
}]]), we = m("unlink", [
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
]), C = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
function w(e) {
	let t = "";
	for (let n of e) t += String.fromCharCode(n);
	return t;
}
function T(e, t) {
	for (let n = t; n < e.length; n += 1) if (e[n] === 0) return n;
	return -1;
}
function E(e, t, n) {
	let r = T(e, t);
	return r === -1 || r >= n ? null : {
		keyword: new TextDecoder("iso-8859-1").decode(e.subarray(t, r)),
		text: new TextDecoder("iso-8859-1").decode(e.subarray(r + 1, n))
	};
}
function D(e, t, n) {
	let r = T(e, t);
	if (r === -1 || r + 2 >= n) return null;
	let i = new TextDecoder("iso-8859-1").decode(e.subarray(t, r));
	if ((e[r + 1] ?? 0) !== 0) return null;
	let a = T(e, r + 3);
	if (a === -1) return null;
	let o = T(e, a + 1);
	return o === -1 ? null : {
		keyword: i,
		text: new TextDecoder("utf-8").decode(e.subarray(o + 1, n))
	};
}
function O(e) {
	if (e.length < 8 || !C.every((t, n) => e[n] === t)) return [];
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [], r = 8;
	for (; r + 8 <= e.length;) {
		let i = t.getUint32(r, !1), a = w(e.subarray(r + 4, r + 8)), o = r + 8, s = o + i;
		if (i < 0 || s + 4 > e.length) break;
		if (a === "tEXt") {
			let t = E(e, o, s);
			t && n.push(t);
		} else if (a === "iTXt") {
			let t = D(e, o, s);
			t && n.push(t);
		} else if (a === "IEND") break;
		r = s + 4;
	}
	return n;
}
function k(e, t) {
	return e.find((e) => e.keyword.toLowerCase() === t.toLowerCase());
}
function A(e) {
	let t = k(e, "parameters");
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
function j(e) {
	return typeof e == "string" ? e : typeof e == "number" ? String(e) : null;
}
function M(e) {
	let t = k(e, "Comment"), n = k(e, "Description");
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
		positive_prompt: n?.text ?? j(r.prompt),
		negative_prompt: j(r.uc),
		seed: j(r.seed),
		sampler: j(r.sampler),
		steps: j(r.steps),
		model: null,
		raw_text: i === "" ? t?.text ?? "" : i
	};
}
function N(e) {
	let t = k(e, "prompt") ?? k(e, "workflow");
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
function P(e) {
	let t = O(e);
	return t.length === 0 ? null : A(t) ?? M(t) ?? N(t);
}
//#endregion
//#region src/ui/views/gallery/use_gallery_object_url.ts
function F(e, t, n, r) {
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
var Te = {
	key: 0,
	class: "flex flex-col gap-4 min-w-0",
	"data-testid": "gallery-inspector"
}, Ee = { class: "flex items-center justify-between gap-2 shrink-0" }, De = { class: "flex items-center flex-wrap gap-1.5 min-w-0" }, Oe = { class: "iw-badge" }, ke = {
	key: 0,
	class: "iw-badge iw-badge--accent"
}, Ae = {
	key: 1,
	class: "iw-badge iw-badge--error"
}, je = {
	key: 2,
	class: "iw-badge iw-badge--warning"
}, Me = { class: "flex items-center gap-1 shrink-0" }, Ne = ["aria-label"], Pe = ["src"], Fe = {
	key: 1,
	class: "flex items-center justify-center h-36 text-xs text-[var(--iw-text-muted)]"
}, Ie = {
	key: 2,
	class: "iw-skeleton-block w-full h-40 animate-pulse",
	"aria-hidden": "true"
}, Le = {
	key: 3,
	class: "iw-art-pill absolute right-2.5 bottom-2.5 iw-mono"
}, Re = {
	key: 1,
	class: "iw-card iw-card--tinted !p-3 shrink-0 border-[var(--iw-error)]/30",
	role: "status"
}, ze = { class: "flex items-start gap-2.5" }, Be = { class: "min-w-0 text-xs leading-relaxed" }, Ve = { class: "block text-[var(--iw-error)] font-semibold" }, He = { class: "mt-0.5 text-[var(--iw-text-muted)]" }, Ue = {
	key: 2,
	class: "iw-hint shrink-0"
}, We = { class: "grid grid-cols-2 gap-2.5 p-3.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] shrink-0 m-0" }, Ge = {
	key: 0,
	class: "col-span-2 flex flex-col gap-0.5 min-w-0"
}, Ke = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, qe = ["title"], Je = { class: "flex flex-col gap-0.5 min-w-0" }, Ye = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, Xe = { class: "m-0 text-[13px] font-medium truncate" }, Ze = {
	key: 1,
	class: "flex flex-col gap-0.5 min-w-0"
}, Qe = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, $e = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate" }, et = {
	key: 2,
	class: "flex flex-col gap-0.5 min-w-0"
}, tt = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, nt = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums" }, rt = {
	key: 3,
	class: "flex flex-col gap-0.5 min-w-0"
}, it = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, at = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums" }, ot = {
	key: 4,
	class: "flex flex-col gap-0.5 min-w-0"
}, st = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, ct = ["title"], lt = {
	key: 5,
	class: "flex flex-col gap-0.5 min-w-0"
}, ut = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, dt = ["title"], ft = { class: "col-span-2 flex flex-col gap-0.5 min-w-0" }, pt = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, mt = { class: "m-0 text-[13px] font-medium truncate" }, ht = {
	key: 3,
	class: "iw-hint shrink-0"
}, gt = { class: "iw-field shrink-0" }, _t = { class: "iw-row iw-row--between" }, vt = {
	class: "iw-label",
	for: "iw-gallery-insp-note"
}, yt = ["placeholder"], bt = { class: "iw-field shrink-0" }, xt = { class: "iw-label" }, St = {
	key: 0,
	class: "flex flex-wrap gap-1.5"
}, Ct = ["aria-label", "onClick"], wt = { class: "flex items-center gap-2 min-w-0" }, Tt = { class: "iw-field shrink-0" }, Et = { class: "iw-field shrink-0" }, Dt = { class: "grid grid-cols-2 gap-2 shrink-0" }, Ot = { class: "pt-2 border-t border-[var(--iw-hairline)] shrink-0" }, I = /*@__PURE__*/ t({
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
		let o = e, m = t, { t: C } = te(), w = n(ye, null), T = ie() !== void 0, E = T ? ae() : null, D = T ? se() : null, O = p(() => o.record === null ? o.recordId !== null && E !== null ? E.records.find((e) => e.id === o.recordId) ?? null : E?.selected_record ?? null : o.record), k = (e) => o.readBytes === null ? E === null ? Promise.reject(/* @__PURE__ */ Error("Gallery store unavailable")) : E.read_bytes(e) : o.readBytes(e), { url: A, status: j, bytes: M } = F(p(() => O.value?.id ?? ""), p(() => O.value?.media_type ?? "image/png"), p(() => O.value !== null), k), N = _(null);
		s(M, (e) => {
			N.value = e ? P(e) : null;
		});
		let I = _(""), L = _(""), R = _(""), z = _(""), B = _(!1), V = _(!1), H = _(!1);
		s([O, N], ([e, t], [n]) => {
			if (e === null) {
				I.value = "", R.value = "", z.value = "";
				return;
			}
			e.id === n?.id ? t !== null && (R.value === "" && t.positive_prompt && (R.value = t.positive_prompt), z.value === "" && t.negative_prompt && (z.value = t.negative_prompt)) : (I.value = e.note, L.value = "", R.value = e.positive_prompt ?? t?.positive_prompt ?? "", z.value = e.negative_prompt ?? t?.negative_prompt ?? "");
		}, { immediate: !0 });
		let U = p(() => O.value?.corrupted === !0), W = p(() => !U.value && (O.value?.detached_from_message === !0 || O.value?.quarantined === !0)), G = p(() => O.value?.model_id ?? N.value?.model ?? null), K = p(() => O.value?.seed ?? N.value?.seed ?? null), q = p(() => {
			let e = O.value?.steps;
			return e == null ? N.value?.steps ?? null : String(e);
		}), J = p(() => {
			let e = O.value?.cfg_scale;
			return e == null ? null : String(e);
		}), Y = p(() => O.value?.sampler ?? N.value?.sampler ?? null), X = p(() => {
			let e = O.value;
			return !e || e.width === null || e.height === null ? null : `${String(e.width)} × ${String(e.height)}`;
		}), kt = p(() => {
			let e = O.value;
			return !e || e.source_message_id === null ? C("gallery.metadata_inspector.source_unlinked") : `${e.source_chat_id ? `${e.source_chat_id} ` : ""}#${String(e.source_message_id)}`;
		}), At = p(() => N.value !== null || G.value !== null || K.value !== null || R.value.trim() !== ""), jt = p(() => {
			if (N.value?.raw_text) return N.value.raw_text;
			let e = [];
			R.value.trim() && e.push(R.value.trim()), z.value.trim() && e.push(`Negative prompt: ${z.value.trim()}`);
			let t = [];
			return q.value && t.push(`Steps: ${q.value}`), Y.value && t.push(`Sampler: ${Y.value}`), J.value && t.push(`CFG scale: ${J.value}`), K.value && t.push(`Seed: ${K.value}`), G.value && t.push(`Model: ${G.value}`), t.length > 0 && e.push(t.join(", ")), e.join("\n");
		}), Mt = {
			"image/png": "png",
			"image/jpeg": "jpg",
			"image/webp": "webp"
		};
		async function Nt() {
			let e = jt.value;
			e !== "" && (await navigator.clipboard.writeText(e), H.value = !0, D?.success(C("gallery.metadata_inspector.copied_toast")), setTimeout(() => {
				H.value = !1;
			}, 2e3));
		}
		async function Pt() {
			let e = O.value;
			if (!(!e || !E)) {
				B.value = !0;
				try {
					await E.update_metadata(e.id, { note: I.value.trim() }), D?.success(C("gallery.metadata_inspector.note_saved"));
				} finally {
					B.value = !1;
				}
			}
		}
		async function Z() {
			let e = O.value, t = L.value.trim();
			if (!e || !E || t === "") return;
			let n = t.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== "");
			L.value = "";
			for (let t of n) await E.add_tag(e.id, t);
		}
		async function Ft(e) {
			let t = O.value;
			!t || !E || await E.remove_tag(t.id, e);
		}
		async function Q() {
			let e = O.value;
			if (!e || !E) return;
			let t = R.value.trim() || null, n = z.value.trim() || null;
			(t !== e.positive_prompt || n !== e.negative_prompt) && await E.update_metadata(e.id, {
				positive_prompt: t,
				negative_prompt: n
			});
		}
		async function It() {
			let e = O.value;
			if (!e || V.value) return;
			let t = R.value.trim(), n = z.value.trim();
			if (t !== "") {
				V.value = !0;
				try {
					await Q(), m("redraw", {
						record_id: e.id,
						positive_prompt: t,
						negative_prompt: n
					}), w !== null && (await w.generate({
						positive_prompt: t,
						negative_prompt: n,
						character_prompts: [],
						...e.width !== null && e.height !== null && e.width > 0 && e.height > 0 ? {
							width: e.width,
							height: e.height
						} : {}
					}), D?.success(C("gallery.metadata_inspector.redraw_started")));
				} catch (e) {
					let t = e instanceof Error ? e.message : String(e);
					D?.error(C("gallery.metadata_inspector.redraw_failed", { reason: t }));
				} finally {
					V.value = !1;
				}
			}
		}
		async function Lt() {
			let e = O.value;
			!e || !E || await E.pin(e.id, !e.pinned);
		}
		function $() {
			let e = O.value;
			e && (E?.open_preview(e.id), m("open-preview", e.id));
		}
		async function Rt() {
			let e = O.value;
			if (!e || !E) return;
			let t = await E.reveal_source(e.id);
			t === "other_chat" ? D?.info(C("gallery.metadata_inspector.source_other_chat")) : t === "not_found" && D?.info(C("gallery.metadata_inspector.source_not_found"));
		}
		function zt() {
			let e = O.value;
			e && (E?.open_quick_edit(e.id), m("quick-edit", e.id));
		}
		async function Bt() {
			let e = O.value;
			if (!e) return;
			let t = M.value ?? await k(e.id), n = Mt[e.media_type] ?? "png", r = URL.createObjectURL(new Blob([new Uint8Array(t)], { type: e.media_type })), i = document.createElement("a");
			i.href = r, i.download = `${e.id}.${n}`, i.click(), URL.revokeObjectURL(r);
		}
		async function Vt() {
			let e = O.value;
			!e || !E || (await E.detach_from_message(e.id), D?.info(C("gallery.metadata_inspector.detached_toast")));
		}
		async function Ht() {
			let e = O.value;
			!e || !E || (await E.delete_record(e.id, {
				undo_label: C("app.deletion.undo"),
				failure_title: C("app.deletion.failed")
			}), m("close"));
		}
		return (t, n) => O.value ? (r(), y("div", Te, [
			f("div", Ee, [f("div", De, [
				f("span", Oe, v(h(ge)(h(C), O.value.provider_id)), 1),
				O.value.pinned ? (r(), y("span", ke, v(h(C)("gallery.filters.status_pinned")), 1)) : c("", !0),
				U.value ? (r(), y("span", Ae, v(h(C)("gallery.status.corrupted")), 1)) : W.value ? (r(), y("span", je, v(h(C)("gallery.status.detached")), 1)) : c("", !0)
			]), f("div", Me, [b(fe, {
				icon: O.value.pinned ? h(Se) : h(Ce),
				size: "sm",
				pressed: O.value.pinned,
				label: O.value.pinned ? h(C)("gallery.unpin_action") : h(C)("gallery.pin_action"),
				onClick: n[0] ||= () => void Lt()
			}, null, 8, [
				"icon",
				"pressed",
				"label"
			]), e.showPreview ? (r(), ee(fe, {
				key: 0,
				icon: h(ve),
				size: "sm",
				label: h(C)("gallery.open_preview_action"),
				onClick: $
			}, null, 8, ["icon", "label"])) : c("", !0)])]),
			e.showPreview ? (r(), y("button", {
				key: 0,
				type: "button",
				class: "relative w-full max-h-[240px] rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] p-0 cursor-zoom-in shrink-0",
				"aria-label": h(C)("gallery.open_preview_action"),
				onClick: $
			}, [h(j) === "ready" && h(A) ? (r(), y("img", {
				key: 0,
				src: h(A),
				alt: "",
				class: "block w-full max-h-[240px] object-contain",
				decoding: "async"
			}, null, 8, Pe)) : h(j) === "error" ? (r(), y("div", Fe, v(h(C)("gallery.thumbnail_failed")), 1)) : (r(), y("div", Ie)), X.value ? (r(), y("span", Le, [b(g, {
				icon: h(ve),
				size: 12
			}, null, 8, ["icon"]), l(" " + v(X.value), 1)])) : c("", !0)], 8, Ne)) : c("", !0),
			U.value ? (r(), y("div", Re, [f("div", ze, [b(g, {
				icon: h(_e),
				size: 16,
				class: "text-[var(--iw-error)] mt-0.5 shrink-0"
			}, null, 8, ["icon"]), f("div", Be, [f("strong", Ve, v(h(C)("gallery.status.corrupted_title")), 1), f("p", He, v(h(C)("gallery.status.corrupted_description")), 1)])])])) : W.value ? (r(), y("p", Ue, v(h(C)("gallery.orphan_label")), 1)) : c("", !0),
			f("dl", We, [
				G.value ? (r(), y("div", Ge, [f("dt", Ke, v(h(C)("gallery.metadata_inspector.model_label")), 1), f("dd", {
					class: "m-0 text-[13px] font-medium iw-mono truncate",
					title: G.value
				}, v(G.value), 9, qe)])) : c("", !0),
				f("div", Je, [f("dt", Ye, v(h(C)("gallery.metadata_inspector.provider_label")), 1), f("dd", Xe, v(h(ge)(h(C), O.value.provider_id)), 1)]),
				X.value ? (r(), y("div", Ze, [f("dt", Qe, v(h(C)("gallery.metadata_inspector.size_label")), 1), f("dd", $e, v(X.value), 1)])) : c("", !0),
				q.value ? (r(), y("div", et, [f("dt", tt, v(h(C)("gallery.metadata_inspector.steps_label")), 1), f("dd", nt, v(q.value), 1)])) : c("", !0),
				J.value ? (r(), y("div", rt, [f("dt", it, v(h(C)("gallery.metadata_inspector.cfg_label")), 1), f("dd", at, v(J.value), 1)])) : c("", !0),
				K.value ? (r(), y("div", ot, [f("dt", st, v(h(C)("gallery.metadata_inspector.seed_label")), 1), f("dd", {
					class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate",
					title: K.value
				}, v(K.value), 9, ct)])) : c("", !0),
				Y.value ? (r(), y("div", lt, [f("dt", ut, v(h(C)("gallery.metadata_inspector.sampler_label")), 1), f("dd", {
					class: "m-0 text-[13px] font-medium truncate",
					title: Y.value
				}, v(Y.value), 9, dt)])) : c("", !0),
				f("div", ft, [f("dt", pt, v(h(C)("gallery.metadata_inspector.source_label")), 1), f("dd", mt, v(kt.value), 1)])
			]),
			h(j) !== "loading" && !At.value ? (r(), y("p", ht, v(h(C)("gallery.metadata_inspector.parameters_unavailable")), 1)) : c("", !0),
			jt.value === "" ? c("", !0) : (r(), ee(S, {
				key: 4,
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				label: H.value ? h(C)("gallery.metadata_inspector.copied_toast") : h(C)("gallery.metadata_inspector.copy_action"),
				icon: H.value ? h(le) : h(ue),
				variant: "secondary",
				onClick: n[1] ||= () => void Nt()
			}, null, 8, ["label", "icon"])),
			f("div", gt, [f("div", _t, [f("label", vt, v(h(C)("gallery.metadata_inspector.note_label")), 1), b(S, {
				label: h(C)("gallery.metadata_inspector.save_note"),
				variant: "soft",
				size: "xs",
				pending: B.value,
				"data-testid": "gallery-save-note",
				onClick: n[2] ||= () => void Pt()
			}, null, 8, ["label", "pending"])]), i(f("textarea", {
				id: "iw-gallery-insp-note",
				"onUpdate:modelValue": n[3] ||= (e) => I.value = e,
				rows: "2",
				class: "iw-textarea !min-h-[68px]",
				placeholder: h(C)("gallery.metadata_inspector.note_placeholder")
			}, null, 8, yt), [[re, I.value]])]),
			f("div", bt, [
				f("span", xt, v(h(C)("gallery.metadata_inspector.tags_label")), 1),
				O.value.tags.length > 0 ? (r(), y("div", St, [(r(!0), y(d, null, a(O.value.tags, (e) => (r(), y("span", {
					key: e,
					class: "iw-chip iw-chip--tag !pr-1.5"
				}, [f("span", null, v(e), 1), f("button", {
					type: "button",
					class: "inline-grid place-items-center w-4 h-4 rounded-full hover:bg-[var(--iw-hover)]",
					"aria-label": h(C)("common.tag_input.remove", { tag: e }),
					onClick: () => void Ft(e)
				}, [b(g, {
					icon: h(oe),
					size: 11
				}, null, 8, ["icon"])], 8, Ct)]))), 128))])) : c("", !0),
				f("div", wt, [b(me, {
					modelValue: L.value,
					"onUpdate:modelValue": n[4] ||= (e) => L.value = e,
					size: "sm",
					placeholder: h(C)("gallery.metadata_inspector.tag_placeholder"),
					"aria-label": h(C)("gallery.metadata_inspector.tags_label"),
					"data-testid": "gallery-tag-input",
					onKeydown: n[5] ||= u(ne(() => void Z(), ["prevent"]), ["enter"])
				}, null, 8, [
					"modelValue",
					"placeholder",
					"aria-label"
				]), b(S, {
					icon: h(pe),
					label: h(C)("gallery.metadata_inspector.add_tag"),
					variant: "secondary",
					size: "sm",
					disabled: L.value.trim() === "",
					"data-testid": "gallery-tag-add",
					onClick: n[6] ||= () => void Z()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])])
			]),
			f("div", Tt, [b(x, {
				modelValue: R.value,
				"onUpdate:modelValue": n[7] ||= (e) => R.value = e,
				mode: "danbooru",
				compact: "",
				label: h(C)("gallery.metadata_inspector.positive_prompt_label"),
				onBlur: n[8] ||= () => void Q()
			}, null, 8, ["modelValue", "label"])]),
			f("div", Et, [b(x, {
				modelValue: z.value,
				"onUpdate:modelValue": n[9] ||= (e) => z.value = e,
				mode: "danbooru",
				compact: "",
				label: h(C)("gallery.metadata_inspector.negative_prompt_label"),
				onBlur: n[10] ||= () => void Q()
			}, null, 8, ["modelValue", "label"])]),
			b(S, {
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				icon: h(ce),
				label: h(C)("gallery.metadata_inspector.redraw_action"),
				variant: "primary",
				pending: V.value,
				disabled: R.value.trim() === "",
				"data-testid": "gallery-redraw-btn",
				onClick: n[11] ||= () => void It()
			}, null, 8, [
				"icon",
				"label",
				"pending",
				"disabled"
			]),
			f("div", Dt, [
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(be),
					label: h(C)("gallery.metadata_inspector.source_message_action"),
					variant: "secondary",
					size: "sm",
					disabled: O.value.source_message_id === null,
					onClick: n[12] ||= () => void Rt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(xe),
					label: h(C)("gallery.metadata_inspector.inpaint_action"),
					variant: "secondary",
					size: "sm",
					onClick: zt
				}, null, 8, ["icon", "label"]),
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(de),
					label: h(C)("gallery.download_action"),
					variant: "secondary",
					size: "sm",
					onClick: n[13] ||= () => void Bt()
				}, null, 8, ["icon", "label"]),
				b(S, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: h(we),
					label: h(C)("gallery.selection.detach_action"),
					variant: "secondary",
					size: "sm",
					disabled: O.value.source_message_id === null && W.value,
					onClick: n[14] ||= () => void Vt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])
			]),
			f("div", Ot, [b(S, {
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				icon: h(he),
				label: h(C)("common.actions.delete"),
				variant: "destructive",
				"data-testid": "gallery-inspector-delete",
				onClick: n[15] ||= () => void Ht()
			}, null, 8, ["icon", "label"])])
		])) : c("", !0);
	}
}), L = /* @__PURE__ */ e({ default: () => R }), R = I;
//#endregion
export { we as a, P as i, L as n, Ce as o, F as r, Se as s, R as t };
