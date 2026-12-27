import { n as e } from "./rolldown-runtime-B0aSnxlc.js";
import { C as t, D as n, F as r, L as i, P as a, W as o, Z as s, _ as c, b as l, c as u, ct as d, d as ee, dt as f, g as te, h as p, i as ne, l as re, m, n as h, nt as g, o as ie, q as ae, t as _, v, x as y } from "./AppIcon-C7UkzpEV.js";
import { D as oe, T as se, h as ce, y as le } from "./stores-BU_oCCS7.js";
import { t as b } from "./error_label-CYPxmRox.js";
import { t as x } from "./PromptCodeEditor-DBpS8h1G.js";
import { n as ue, t as de } from "./download-D3PJU17w.js";
import { n as S, r as fe, t as pe } from "./AppInput-2_uuhLvA.js";
import { n as me, t as C } from "./AppButton-9DvIzQbJ.js";
import { n as he } from "./AppTooltip-DC7LdgfF.js";
import { n as w, r as ge } from "./provider_labels-CH-Mlgdn.js";
import { t as _e } from "./zoom-in-0GJXCsoI.js";
import { t as ve } from "./creation_port-CiZWBydV.js";
import { t as ye } from "./clipboard-BJyuV5K_.js";
//#region ../../node_modules/.pnpm/lucide-vue-next@1.0.0_vue@3.5.40_typescript@6.0.3_/node_modules/lucide-vue-next/dist/esm/icons/external-link.js
var be = h("external-link", [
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
]), xe = h("pin-off", [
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
]), Se = h("pin", [["path", {
	d: "M12 17v5",
	key: "bb1du9"
}], ["path", {
	d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
	key: "1nkz8b"
}]]), Ce = h("unlink", [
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
]);
//#endregion
//#region src/ui/views/gallery/gallery_provider_label.ts
function T(e, t) {
	return t === null ? e("gallery.imported_label") : w(e, t);
}
//#endregion
//#region src/ui/views/gallery/image_metadata.ts
var E = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
], D = [
	255,
	216,
	255
];
function O(e) {
	let t = "";
	for (let n of e) t += String.fromCharCode(n);
	return t;
}
function k(e, t) {
	for (let n = t; n < e.length; n += 1) if (e[n] === 0) return n;
	return -1;
}
function A(e, t, n) {
	let r = k(e, t);
	return r === -1 || r >= n ? null : {
		keyword: new TextDecoder("iso-8859-1").decode(e.subarray(t, r)),
		text: new TextDecoder("iso-8859-1").decode(e.subarray(r + 1, n))
	};
}
function j(e, t, n) {
	let r = k(e, t);
	if (r === -1 || r + 2 >= n) return null;
	let i = new TextDecoder("iso-8859-1").decode(e.subarray(t, r));
	if ((e[r + 1] ?? 0) !== 0) return null;
	let a = k(e, r + 3);
	if (a === -1) return null;
	let o = k(e, a + 1);
	return o === -1 ? null : {
		keyword: i,
		text: new TextDecoder("utf-8").decode(e.subarray(o + 1, n))
	};
}
function M(e) {
	return E.every((t, n) => e[n] === t) ? "image/png" : D.every((t, n) => e[n] === t) ? "image/jpeg" : O(e.subarray(0, 4)) === "RIFF" && O(e.subarray(8, 12)) === "WEBP" ? "image/webp" : null;
}
function N(e) {
	if (M(e) !== "image/png") return [];
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = [], r = 8;
	for (; r + 8 <= e.length;) {
		let i = t.getUint32(r, !1), a = O(e.subarray(r + 4, r + 8)), o = r + 8, s = o + i;
		if (i < 0 || s + 4 > e.length) break;
		if (a === "tEXt") {
			let t = A(e, o, s);
			t && n.push(t);
		} else if (a === "iTXt") {
			let t = j(e, o, s);
			t && n.push(t);
		} else if (a === "IEND") break;
		r = s + 4;
	}
	return n;
}
function P(e, t) {
	return e.find((e) => e.keyword.toLowerCase() === t.toLowerCase());
}
function F(e) {
	let t = P(e, "parameters");
	if (!t) return null;
	let n = t.text, r = /(?:^|\n)Steps:\s*\d/u.exec(n)?.index ?? n.length, i = n.slice(0, r), a = /(?:^|\n)Negative prompt:/u.exec(i), o = i.slice(0, a?.index).trim() || null, s = a === null ? null : i.slice(a.index + a[0].length).trim(), c = /Seed:\s*(\d+)/u.exec(n), l = /Sampler:\s*([^,\n]+)/u.exec(n), u = /Steps:\s*(\d+)/u.exec(n), d = /Model:\s*([^,\n]+)/u.exec(n);
	return {
		source: "sd_webui",
		positive_prompt: o,
		negative_prompt: s,
		seed: c?.[1] ?? null,
		sampler: l?.[1]?.trim() ?? null,
		steps: u?.[1] ?? null,
		model: d?.[1]?.trim() ?? null,
		raw_text: n
	};
}
function I(e) {
	return typeof e == "string" ? e : typeof e == "number" ? String(e) : null;
}
function L(e) {
	let t = P(e, "Comment"), n = P(e, "Description");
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
		positive_prompt: n?.text ?? I(r.prompt),
		negative_prompt: I(r.uc),
		seed: I(r.seed),
		sampler: I(r.sampler),
		steps: I(r.steps),
		model: null,
		raw_text: i === "" ? t?.text ?? "" : i
	};
}
function R(e) {
	let t = P(e, "prompt") ?? P(e, "workflow");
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
function we(e) {
	let t = N(e);
	return t.length === 0 ? null : F(t) ?? L(t) ?? R(t);
}
//#endregion
//#region src/ui/views/gallery/use_gallery_action.ts
function Te() {
	let { t: e } = ne(), t = se();
	return async (n) => {
		try {
			return await n(), !0;
		} catch (n) {
			return t.error(e("gallery.action_failed", { reason: b(e, n) })), !1;
		}
	};
}
//#endregion
//#region src/ui/views/gallery/use_gallery_object_url.ts
function Ee(e, t, n, r) {
	let i = g(null), s = g("idle"), c = g(null), l = 0;
	function u() {
		i.value !== null && (URL.revokeObjectURL(i.value), i.value = null), c.value = null;
	}
	async function d() {
		let n = l += 1;
		s.value = "loading";
		try {
			let a = await r(e.value);
			if (n !== l) return;
			u(), c.value = a, i.value = URL.createObjectURL(new Blob([new Uint8Array(a)], { type: t.value })), s.value = "ready";
		} catch {
			if (n !== l) return;
			s.value = "error";
		}
	}
	return o([e, n], ([, e]) => {
		l += 1, u(), s.value = "idle", e && d();
	}, { immediate: !0 }), a(() => {
		l += 1, u();
	}), {
		url: i,
		status: s,
		bytes: c
	};
}
//#endregion
//#region src/ui/views/gallery/ImageMetadataInspector.vue?vue&type=script&setup=true&lang.ts
var De = {
	key: 0,
	class: "flex flex-col gap-4 min-w-0",
	"data-testid": "gallery-inspector"
}, Oe = { class: "flex items-center justify-between gap-2 shrink-0" }, ke = { class: "flex items-center flex-wrap gap-1.5 min-w-0" }, Ae = { class: "iw-badge" }, je = {
	key: 0,
	class: "iw-badge iw-badge--accent"
}, Me = {
	key: 1,
	class: "iw-badge iw-badge--error"
}, Ne = {
	key: 2,
	class: "iw-badge iw-badge--warning"
}, Pe = { class: "flex items-center gap-1 shrink-0" }, Fe = ["aria-label"], Ie = ["src"], Le = {
	key: 1,
	class: "flex items-center justify-center h-36 text-xs text-[var(--iw-text-muted)]"
}, Re = {
	key: 2,
	class: "iw-skeleton-block w-full h-40 animate-pulse",
	"aria-hidden": "true"
}, ze = {
	key: 3,
	class: "iw-art-pill absolute right-2.5 bottom-2.5 iw-mono"
}, Be = {
	key: 1,
	class: "iw-card iw-card--tinted !p-3 shrink-0 border-[var(--iw-error)]/30",
	role: "status"
}, Ve = { class: "flex items-start gap-2.5" }, He = { class: "min-w-0 text-xs leading-relaxed" }, Ue = { class: "block text-[var(--iw-error)] font-semibold" }, We = { class: "mt-0.5 text-[var(--iw-text-muted)]" }, Ge = {
	key: 2,
	class: "iw-hint shrink-0"
}, Ke = { class: "grid grid-cols-2 gap-2.5 p-3.5 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] shrink-0 m-0" }, qe = {
	key: 0,
	class: "col-span-2 flex flex-col gap-0.5 min-w-0"
}, Je = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, Ye = ["title"], Xe = { class: "flex flex-col gap-0.5 min-w-0" }, Ze = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, Qe = { class: "m-0 text-[13px] font-medium truncate" }, $e = {
	key: 1,
	class: "flex flex-col gap-0.5 min-w-0"
}, et = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, tt = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate" }, nt = {
	key: 2,
	class: "flex flex-col gap-0.5 min-w-0"
}, rt = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, it = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums" }, at = {
	key: 3,
	class: "flex flex-col gap-0.5 min-w-0"
}, ot = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, st = { class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums" }, ct = {
	key: 4,
	class: "flex flex-col gap-0.5 min-w-0"
}, lt = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, ut = ["title"], dt = {
	key: 5,
	class: "flex flex-col gap-0.5 min-w-0"
}, ft = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, pt = ["title"], mt = { class: "col-span-2 flex flex-col gap-0.5 min-w-0" }, ht = { class: "text-[11.5px] text-[var(--iw-text-muted)]" }, gt = { class: "m-0 text-[13px] font-medium truncate" }, _t = {
	key: 3,
	class: "iw-hint shrink-0"
}, vt = { class: "iw-field shrink-0" }, yt = { class: "iw-row iw-row--between" }, bt = {
	class: "iw-label",
	for: "iw-gallery-insp-note"
}, xt = ["placeholder"], St = { class: "iw-field shrink-0" }, Ct = { class: "iw-label" }, wt = {
	key: 0,
	class: "flex flex-wrap gap-1.5"
}, Tt = ["aria-label", "onClick"], Et = { class: "flex items-center gap-2 min-w-0" }, Dt = { class: "iw-field shrink-0" }, Ot = { class: "iw-field shrink-0" }, kt = { class: "grid grid-cols-2 gap-2 shrink-0" }, At = { class: "pt-2 border-t border-[var(--iw-hairline)] shrink-0" }, z = /*@__PURE__*/ t({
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
	emits: ["close", "open-preview"],
	setup(e, { emit: t }) {
		let a = e, h = t, { t: w } = ne(), E = n(ve, null), D = ce(), O = le(), k = se(), A = Te(), j = m(() => a.record === null ? a.recordId === null ? D.selected_record : D.records.find((e) => e.id === a.recordId) ?? null : a.record), M = (e) => a.readBytes === null ? D.read_bytes(e) : a.readBytes(e), N = m(() => j.value?.id ?? ""), { url: P, status: F, bytes: I } = Ee(N, m(() => j.value?.media_type ?? "image/png"), m(() => j.value !== null), M), L = m(() => I.value === null ? null : we(I.value)), R = m(() => j.value?.positive_prompt ?? L.value?.positive_prompt ?? ""), z = m(() => j.value?.negative_prompt ?? L.value?.negative_prompt ?? "");
		function B(e) {
			let t = g(e());
			return o([N, e], ([e, n], [r, i]) => {
				(e !== r || t.value === i) && (t.value = n);
			}), t;
		}
		let V = B(() => j.value?.note ?? ""), H = B(() => R.value), U = B(() => z.value), W = g(""), G = g(!1), jt = m(() => D.redrawing_ids.has(N.value));
		o(N, () => {
			W.value = "";
		});
		let K = m(() => j.value?.corrupted === !0), Mt = m(() => !K.value && (j.value?.detached_from_message === !0 || j.value?.quarantined === !0)), q = m(() => j.value?.model_id ?? L.value?.model ?? null), J = m(() => j.value?.seed ?? L.value?.seed ?? null), Y = m(() => {
			let e = j.value?.steps;
			return e == null ? L.value?.steps ?? null : String(e);
		}), X = m(() => {
			let e = j.value?.cfg_scale;
			return e == null ? null : String(e);
		}), Z = m(() => j.value?.sampler ?? L.value?.sampler ?? null), Q = m(() => {
			let e = j.value;
			return !e || e.width === null || e.height === null ? null : `${String(e.width)} × ${String(e.height)}`;
		}), Nt = m(() => {
			let e = j.value;
			return !e || e.source_message_id === null ? w("gallery.metadata_inspector.source_unlinked") : `${e.source_chat_id ? `${e.source_chat_id} ` : ""}#${String(e.source_message_id)}`;
		}), Pt = m(() => L.value !== null || q.value !== null || J.value !== null || H.value.trim() !== ""), Ft = m(() => {
			if (L.value?.raw_text) return L.value.raw_text;
			let e = [];
			H.value.trim() && e.push(H.value.trim()), U.value.trim() && e.push(`Negative prompt: ${U.value.trim()}`);
			let t = [];
			return Y.value && t.push(`Steps: ${Y.value}`), Z.value && t.push(`Sampler: ${Z.value}`), X.value && t.push(`CFG scale: ${X.value}`), J.value && t.push(`Seed: ${J.value}`), q.value && t.push(`Model: ${q.value}`), t.length > 0 && e.push(t.join(", ")), e.join("\n");
		}), It = {
			"image/png": "png",
			"image/jpeg": "jpg",
			"image/webp": "webp"
		};
		async function Lt() {
			await A(() => ye(Ft.value)) && k.success(w("gallery.metadata_inspector.copied_toast"));
		}
		async function Rt() {
			let e = j.value;
			e && (G.value = !0, await A(() => D.update_metadata(e.id, { note: V.value.trim() })) && k.success(w("gallery.metadata_inspector.note_saved")), G.value = !1);
		}
		async function zt() {
			let e = j.value, t = W.value, n = t.split(/[,，、]/u).map((e) => e.trim()).filter((e) => e !== "");
			!e || n.length === 0 || await A(() => D.update_metadata(e.id, { tags: [.../* @__PURE__ */ new Set([...e.tags, ...n])] })) && W.value === t && (W.value = "");
		}
		async function Bt(e) {
			let t = j.value;
			t && await A(() => D.remove_tag(t.id, e));
		}
		async function $() {
			let e = j.value;
			if (!e) return;
			let t = H.value.trim(), n = U.value.trim(), r = {
				...t === R.value.trim() ? {} : { positive_prompt: t },
				...n === z.value.trim() ? {} : { negative_prompt: n }
			};
			Object.keys(r).length > 0 && await D.update_metadata(e.id, r);
		}
		async function Vt() {
			let e = j.value, t = H.value.trim(), n = U.value.trim();
			!e || E === null || t === "" || await D.while_redrawing(e.id, async () => {
				try {
					await $(), await E.generate({
						positive_prompt: t,
						negative_prompt: n,
						character_prompts: []
					}), k.success(w("gallery.metadata_inspector.redraw_started"));
				} catch (e) {
					k.error(w("gallery.metadata_inspector.redraw_failed", { reason: b(w, e) }));
				}
			});
		}
		async function Ht() {
			let e = j.value;
			e && await A(() => D.pin(e.id, !e.pinned));
		}
		function Ut() {
			let e = j.value;
			e && (D.open_preview(e.id), h("open-preview", e.id));
		}
		async function Wt() {
			let e = j.value;
			e && await A(async () => {
				let t = await D.reveal_source(e.id);
				t === "revealed" ? (D.close_preview(), O.close_studio()) : t === "other_chat" ? k.info(w("gallery.metadata_inspector.source_other_chat")) : k.info(w("gallery.metadata_inspector.source_not_found"));
			});
		}
		async function Gt() {
			let e = j.value;
			e && await A(async () => {
				let t = I.value ?? await M(e.id), n = It[e.media_type] ?? "png", r = URL.createObjectURL(new Blob([new Uint8Array(t)], { type: e.media_type })), i = document.createElement("a");
				i.href = r, i.download = `${e.id}.${n}`, i.click(), URL.revokeObjectURL(r);
			});
		}
		async function Kt() {
			let e = j.value;
			e && await A(() => D.detach_from_message(e.id)) && k.info(w("gallery.metadata_inspector.detached_toast"));
		}
		async function qt() {
			let e = j.value;
			e && (await D.delete_record(e.id, {
				undo_label: w("app.deletion.undo"),
				failure_title: w("app.deletion.failed")
			}), h("close"));
		}
		return (t, n) => j.value ? (r(), v("div", De, [
			p("div", Oe, [p("div", ke, [
				p("span", Ae, f(d(T)(d(w), j.value.provider_id)), 1),
				j.value.pinned ? (r(), v("span", je, f(d(w)("gallery.filters.status_pinned")), 1)) : c("", !0),
				K.value ? (r(), v("span", Me, f(d(w)("gallery.status.corrupted")), 1)) : Mt.value ? (r(), v("span", Ne, f(d(w)("gallery.status.detached")), 1)) : c("", !0)
			]), p("div", Pe, [y(S, {
				icon: j.value.pinned ? d(xe) : d(Se),
				size: "sm",
				pressed: j.value.pinned,
				label: j.value.pinned ? d(w)("gallery.unpin_action") : d(w)("gallery.pin_action"),
				onClick: n[0] ||= () => void Ht()
			}, null, 8, [
				"icon",
				"pressed",
				"label"
			]), e.showPreview ? (r(), te(S, {
				key: 0,
				icon: d(_e),
				size: "sm",
				label: d(w)("gallery.open_preview_action"),
				onClick: Ut
			}, null, 8, ["icon", "label"])) : c("", !0)])]),
			e.showPreview ? (r(), v("button", {
				key: 0,
				type: "button",
				class: "relative w-full max-h-[240px] rounded-[var(--iw-r-art)] overflow-hidden bg-[var(--iw-sunken)] border border-[var(--iw-hairline)] p-0 cursor-zoom-in shrink-0",
				"aria-label": d(w)("gallery.open_preview_action"),
				onClick: Ut
			}, [d(F) === "ready" && d(P) ? (r(), v("img", {
				key: 0,
				src: d(P),
				alt: "",
				class: "block w-full max-h-[240px] object-contain",
				decoding: "async"
			}, null, 8, Ie)) : d(F) === "error" ? (r(), v("div", Le, f(d(w)("gallery.thumbnail_failed")), 1)) : (r(), v("div", Re)), Q.value ? (r(), v("span", ze, [y(_, {
				icon: d(_e),
				size: 12
			}, null, 8, ["icon"]), l(" " + f(Q.value), 1)])) : c("", !0)], 8, Fe)) : c("", !0),
			K.value ? (r(), v("div", Be, [p("div", Ve, [y(_, {
				icon: d(ge),
				size: 16,
				class: "text-[var(--iw-error)] mt-0.5 shrink-0"
			}, null, 8, ["icon"]), p("div", He, [p("strong", Ue, f(d(w)("gallery.status.corrupted_title")), 1), p("p", We, f(d(w)("gallery.status.corrupted_description")), 1)])])])) : Mt.value ? (r(), v("p", Ge, f(d(w)("gallery.orphan_label")), 1)) : c("", !0),
			p("dl", Ke, [
				q.value ? (r(), v("div", qe, [p("dt", Je, f(d(w)("gallery.metadata_inspector.model_label")), 1), p("dd", {
					class: "m-0 text-[13px] font-medium iw-mono truncate",
					title: q.value
				}, f(q.value), 9, Ye)])) : c("", !0),
				p("div", Xe, [p("dt", Ze, f(d(w)("gallery.metadata_inspector.provider_label")), 1), p("dd", Qe, f(d(T)(d(w), j.value.provider_id)), 1)]),
				Q.value ? (r(), v("div", $e, [p("dt", et, f(d(w)("gallery.metadata_inspector.size_label")), 1), p("dd", tt, f(Q.value), 1)])) : c("", !0),
				Y.value ? (r(), v("div", nt, [p("dt", rt, f(d(w)("gallery.metadata_inspector.steps_label")), 1), p("dd", it, f(Y.value), 1)])) : c("", !0),
				X.value ? (r(), v("div", at, [p("dt", ot, f(d(w)("gallery.metadata_inspector.cfg_label")), 1), p("dd", st, f(X.value), 1)])) : c("", !0),
				J.value ? (r(), v("div", ct, [p("dt", lt, f(d(w)("gallery.metadata_inspector.seed_label")), 1), p("dd", {
					class: "m-0 text-[13px] font-medium iw-mono tc-tabular-nums truncate",
					title: J.value
				}, f(J.value), 9, ut)])) : c("", !0),
				Z.value ? (r(), v("div", dt, [p("dt", ft, f(d(w)("gallery.metadata_inspector.sampler_label")), 1), p("dd", {
					class: "m-0 text-[13px] font-medium truncate",
					title: Z.value
				}, f(Z.value), 9, pt)])) : c("", !0),
				p("div", mt, [p("dt", ht, f(d(w)("gallery.metadata_inspector.source_label")), 1), p("dd", gt, f(Nt.value), 1)])
			]),
			d(F) !== "loading" && !Pt.value ? (r(), v("p", _t, f(d(w)("gallery.metadata_inspector.parameters_unavailable")), 1)) : c("", !0),
			Ft.value === "" ? c("", !0) : (r(), te(C, {
				key: 4,
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				label: d(w)("gallery.metadata_inspector.copy_action"),
				icon: d(ue),
				variant: "secondary",
				onClick: n[1] ||= () => void Lt()
			}, null, 8, ["label", "icon"])),
			p("div", vt, [p("div", yt, [p("label", bt, f(d(w)("gallery.metadata_inspector.note_label")), 1), y(C, {
				label: d(w)("gallery.metadata_inspector.save_note"),
				variant: "soft",
				size: "xs",
				pending: G.value,
				"data-testid": "gallery-save-note",
				onClick: n[2] ||= () => void Rt()
			}, null, 8, ["label", "pending"])]), ae(p("textarea", {
				id: "iw-gallery-insp-note",
				"onUpdate:modelValue": n[3] ||= (e) => s(V) ? V.value = e : null,
				rows: "2",
				class: "iw-textarea !min-h-[68px]",
				placeholder: d(w)("gallery.metadata_inspector.note_placeholder")
			}, null, 8, xt), [[ie, d(V)]])]),
			p("div", St, [
				p("span", Ct, f(d(w)("gallery.metadata_inspector.tags_label")), 1),
				j.value.tags.length > 0 ? (r(), v("div", wt, [(r(!0), v(ee, null, i(j.value.tags, (e) => (r(), v("span", {
					key: e,
					class: "iw-chip iw-chip--tag !pr-1.5"
				}, [p("span", null, f(e), 1), p("button", {
					type: "button",
					class: "inline-grid place-items-center w-4 h-4 rounded-full hover:bg-[var(--iw-hover)]",
					"aria-label": d(w)("common.tag_input.remove", { tag: e }),
					onClick: () => void Bt(e)
				}, [y(_, {
					icon: d(oe),
					size: 11
				}, null, 8, ["icon"])], 8, Tt)]))), 128))])) : c("", !0),
				p("div", Et, [y(pe, {
					modelValue: W.value,
					"onUpdate:modelValue": n[4] ||= (e) => W.value = e,
					size: "sm",
					placeholder: d(w)("gallery.metadata_inspector.tag_placeholder"),
					"aria-label": d(w)("gallery.metadata_inspector.tags_label"),
					"data-testid": "gallery-tag-input",
					onKeydown: n[5] ||= u(re(() => void zt(), ["prevent"]), ["enter"])
				}, null, 8, [
					"modelValue",
					"placeholder",
					"aria-label"
				]), y(C, {
					icon: d(fe),
					label: d(w)("gallery.metadata_inspector.add_tag"),
					variant: "secondary",
					size: "sm",
					disabled: W.value.trim() === "",
					"data-testid": "gallery-tag-add",
					onClick: n[6] ||= () => void zt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])])
			]),
			p("div", Dt, [y(x, {
				modelValue: d(H),
				"onUpdate:modelValue": n[7] ||= (e) => s(H) ? H.value = e : null,
				mode: "danbooru",
				compact: "",
				label: d(w)("gallery.metadata_inspector.positive_prompt_label"),
				onBlur: n[8] ||= () => void d(A)($)
			}, null, 8, ["modelValue", "label"])]),
			p("div", Ot, [y(x, {
				modelValue: d(U),
				"onUpdate:modelValue": n[9] ||= (e) => s(U) ? U.value = e : null,
				mode: "danbooru",
				compact: "",
				label: d(w)("gallery.metadata_inspector.negative_prompt_label"),
				onBlur: n[10] ||= () => void d(A)($)
			}, null, 8, ["modelValue", "label"])]),
			y(C, {
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				icon: d(me),
				label: d(w)("gallery.metadata_inspector.redraw_action"),
				variant: "primary",
				pending: jt.value,
				disabled: d(E) === null || d(H).trim() === "",
				"data-testid": "gallery-redraw-btn",
				onClick: n[11] ||= () => void Vt()
			}, null, 8, [
				"icon",
				"label",
				"pending",
				"disabled"
			]),
			p("div", kt, [
				y(C, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: d(be),
					label: d(w)("gallery.metadata_inspector.source_message_action"),
					variant: "secondary",
					size: "sm",
					disabled: j.value.source_message_id === null,
					onClick: n[12] ||= () => void Wt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				]),
				y(C, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: d(de),
					label: d(w)("gallery.download_action"),
					variant: "secondary",
					size: "sm",
					onClick: n[13] ||= () => void Gt()
				}, null, 8, ["icon", "label"]),
				y(C, {
					class: "shrink-0 min-h-[var(--iw-ctrl-h-sm)]",
					icon: d(Ce),
					label: d(w)("gallery.selection.detach_action"),
					variant: "secondary",
					size: "sm",
					disabled: j.value.source_message_id === null,
					onClick: n[14] ||= () => void Kt()
				}, null, 8, [
					"icon",
					"label",
					"disabled"
				])
			]),
			p("div", At, [y(C, {
				class: "w-full shrink-0 min-h-[var(--iw-ctrl-h)]",
				icon: d(he),
				label: d(w)("common.actions.delete"),
				variant: "destructive",
				"data-testid": "gallery-inspector-delete",
				onClick: n[15] ||= () => void qt()
			}, null, 8, ["icon", "label"])])
		])) : c("", !0);
	}
}), B = /* @__PURE__ */ e({ default: () => V }), V = z;
//#endregion
export { we as a, Ce as c, Te as i, Se as l, B as n, M as o, Ee as r, T as s, V as t, xe as u };
