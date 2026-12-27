//#region src/ui/components/keep_open_for_toasts.ts
function e(e) {
	let { originalEvent: t } = e.detail;
	t.composedPath().some((e) => e instanceof Element && e.classList.contains("iw-toast-stack")) && e.preventDefault();
}
//#endregion
export { e as t };
