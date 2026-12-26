declare const __TAVERN_CANVAS_VERSION__: string;

// Plain CSS import ensures the production build emits dist/index.css (required by assert_bundle.mjs);
// the Shadow Root receives FIRST_PARTY_STYLESHEET via create_shadow_root.ts.
import "./ui/styles/main.css";

import { bootstrap_tavern_canvas } from "./bootstrap/bootstrap.js";
import { wait_for_sillytavern_app_ready } from "./bootstrap/host_readiness.js";
import { chat_surface_mounts, register_chat_surface_participant } from "./host/chat_surface.js";
import { inkwell_generate_interceptor } from "./host/generation_interceptor.js";
import { FIRST_PARTY_STYLESHEET } from "./ui/styles/runtime_stylesheet.js";

/** TauriTavern's `chatSurface` manifest hook, awaited before the chat is first projected. */
export function register_chat_surface(): void {
  register_chat_surface_participant(globalThis, chat_surface_mounts);
}

// SillyTavern looks the interceptor named in the manifest up on the global object when it generates.
(globalThis as Record<string, unknown>)["inkwellGenerateInterceptor"] =
  inkwell_generate_interceptor;

export const bootstrap_handle = wait_for_sillytavern_app_ready(globalThis).then(() =>
  bootstrap_tavern_canvas({
    stylesheet: FIRST_PARTY_STYLESHEET,
    version: __TAVERN_CANVAS_VERSION__,
  }),
);
