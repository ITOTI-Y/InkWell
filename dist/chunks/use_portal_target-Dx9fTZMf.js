import { D as e } from "./AppIcon-C7UkzpEV.js";
import { a as t, r as n } from "./portal_keys-BL5sF4dO.js";
//#region src/ui/shell/use_portal_target.ts
function r() {
	let t = e(n);
	if (t === void 0) throw Error("No portal target was provided: every portal must render inside the Shadow Root's dedicated portal element (see contracts/portal_keys.ts). Wrap this component tree in <PortalProvider>.");
	return t;
}
function i() {
	return e(t, document);
}
//#endregion
export { i as n, r as t };
