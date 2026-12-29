import { t as e } from "./failure-S2VrEOWI.js";
//#region src/ui/clipboard.ts
function t() {
	let e = document.activeElement;
	for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
	return e instanceof HTMLElement ? e : null;
}
async function n(n) {
	let r = navigator.clipboard;
	if (r !== void 0) try {
		await r.writeText(n);
		return;
	} catch (e) {
		if (!(e instanceof DOMException && e.name === "NotAllowedError")) throw e;
	}
	let i = t(), a = document.createElement("textarea");
	a.value = n, a.readOnly = !0, a.style.cssText = "position:fixed;top:0;left:0;opacity:0", (i?.parentElement ?? document.body).append(a), a.select();
	let o = document.execCommand("copy");
	if (a.remove(), i?.focus(), !o) throw new e("copy_blocked", "The browser refused to copy the text");
}
//#endregion
export { n as t };
