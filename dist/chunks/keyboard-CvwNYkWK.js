//#region src/ui/keyboard.ts
var e = /* @__PURE__ */ new Set();
function t(e) {
	return e.isComposing || e.keyCode === 229;
}
function n(e) {
	let t = e.composedPath()[0];
	return t instanceof HTMLElement ? t : null;
}
function r(e) {
	let t = n(e);
	return t !== null && (t.matches("input, textarea, select") || t.closest("[contenteditable=true]") !== null);
}
function i(t) {
	for (let n of [
		"keydown",
		"keypress",
		"keyup"
	]) t.addEventListener(n, (t) => {
		if (t.stopPropagation(), n === "keydown") for (let n of [...e]) n(t);
	});
}
function a(t) {
	return e.add(t), window.addEventListener("keydown", t), () => {
		e.delete(t), window.removeEventListener("keydown", t);
	};
}
//#endregion
export { a as i, r as n, i as r, t };
