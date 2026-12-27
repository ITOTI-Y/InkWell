import { n as e, t } from "./prompt_tags-BY-qZXVd.js";
import { C as n, D as r, F as i, K as a, L as o, _ as s, b as c, ct as l, d as u, dt as d, f, g as p, h as m, i as h, lt as g, m as _, nt as v, t as y, v as b, x } from "./AppIcon-C7UkzpEV.js";
import { p as S } from "./StateSurface-BBic8gqj.js";
import { i as C, n as w, r as T, t as E } from "./popover-trigger2.vue-BfmDK_mV.js";
import { r as D } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/components/PromptTagChip.vue?vue&type=script&setup=true&lang.ts
var O = ["data-enabled"], k = { class: "flex flex-col gap-3" }, A = { class: "iw-rail-label px-2" }, j = [
	"data-state",
	"aria-pressed",
	"onClick"
], M = { class: "flex w-full items-center justify-between gap-2 font-medium" }, N = ["aria-pressed", "aria-label"], P = /* @__PURE__ */ n({
	__name: "PromptTagChip",
	props: {
		prefix: {},
		choice: {},
		presets: {},
		customGroupLabel: {},
		missingLabel: {},
		enableLabel: {},
		disableLabel: {}
	},
	emits: ["update:choice"],
	setup(e, { emit: t }) {
		let n = e, h = t, P = r(D, void 0), F = v(!1), I = _(() => n.presets.find((e) => e.id === n.choice.preset_id)), L = _(() => {
			let e = I.value;
			return e === void 0 ? n.missingLabel : e.group === null ? e.label : `${e.label} · ${e.group}`;
		}), R = _(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of n.presets) {
				let r = t.group ?? n.customGroupLabel;
				e.set(r, [...e.get(r) ?? [], t]);
			}
			return [...e.entries()].map(([e, t]) => ({
				label: e,
				presets: t
			}));
		});
		function z(e) {
			h("update:choice", {
				enabled: !0,
				preset_id: e.id
			}), F.value = !1;
		}
		function B() {
			h("update:choice", {
				...n.choice,
				enabled: !n.choice.enabled
			});
		}
		return (t, n) => (i(), b("div", {
			class: "iw-prompt-tag-chip",
			"data-enabled": e.choice.enabled ? "" : void 0
		}, [x(l(w), {
			open: F.value,
			"onUpdate:open": n[0] ||= (e) => F.value = e,
			positioning: {
				placement: "bottom-end",
				gutter: 6
			},
			"lazy-mount": "",
			"unmount-on-exit": ""
		}, {
			default: a(() => [x(l(E), { class: "iw-prompt-tag-trigger" }, {
				default: a(() => [c(d(e.prefix) + d(L.value), 1)]),
				_: 1
			}), (i(), p(f, {
				to: l(P),
				disabled: !l(P)
			}, [x(l(T), { class: "iw-popover-positioner" }, {
				default: a(() => [x(l(C), {
					class: "iw-popover-content",
					"data-testid": "prompt-tag-list"
				}, {
					default: a(() => [m("div", k, [(i(!0), b(u, null, o(R.value, (t) => (i(), b("section", {
						key: t.label,
						class: "flex flex-col gap-1"
					}, [m("h4", A, d(t.label), 1), (i(!0), b(u, null, o(t.presets, (t) => (i(), b("button", {
						key: t.id,
						type: "button",
						class: "iw-select-item flex-col items-start gap-1 text-left",
						"data-state": t.id === e.choice.preset_id ? "checked" : void 0,
						"aria-pressed": t.id === e.choice.preset_id,
						onClick: (e) => z(t)
					}, [m("span", M, [m("span", null, d(t.label), 1), t.id === e.choice.preset_id ? (i(), p(y, {
						key: 0,
						icon: l(S),
						size: 14
					}, null, 8, ["icon"])) : s("", !0)]), m("span", { class: g(["iw-hint iw-mono text-[11.5px] break-words", t.kind === "undesired_content" && "line-clamp-2"]) }, d(t.text), 3)], 8, j))), 128))]))), 128))])]),
					_: 1
				})]),
				_: 1
			})], 8, ["to", "disabled"]))]),
			_: 1
		}, 8, ["open"]), m("button", {
			type: "button",
			class: "iw-prompt-tag-toggle",
			"aria-pressed": e.choice.enabled,
			"aria-label": e.choice.enabled ? e.disableLabel : e.enableLabel,
			onClick: B
		}, [x(y, {
			icon: l(S),
			size: 14
		}, null, 8, ["icon"])], 8, N)], 8, O));
	}
}), F = /* @__PURE__ */ n({
	__name: "PromptTagChips",
	props: {
		port: {},
		kind: {}
	},
	setup(n) {
		let r = n, { t: a } = h(), o = _(() => e(r.port.custom_presets).filter((e) => e.kind === r.kind)), c = _(() => r.port.profile === null ? null : t(r.port.profile));
		function u(e) {
			let t = r.port.profile;
			t !== null && c.value !== null && r.port.save(t.id, {
				...c.value,
				[r.kind]: e
			});
		}
		return (e, t) => c.value === null ? s("", !0) : (i(), p(P, {
			key: 0,
			prefix: n.kind === "quality" ? l(a)("prompt_tags.quality_prefix") : l(a)("prompt_tags.undesired_prefix"),
			choice: c.value[n.kind],
			presets: o.value,
			"custom-group-label": l(a)("prompt_tags.custom_group"),
			"missing-label": l(a)("prompt_tags.missing"),
			"enable-label": l(a)("prompt_tags.enable"),
			"disable-label": l(a)("prompt_tags.disable"),
			"data-testid": `prompt-tag-chip-${n.kind}`,
			"onUpdate:choice": u
		}, null, 8, [
			"prefix",
			"choice",
			"presets",
			"custom-group-label",
			"missing-label",
			"enable-label",
			"disable-label",
			"data-testid"
		]));
	}
});
//#endregion
export { F as t };
