# Development

`pnpm build` writes the shipped runtime into `dist/`, which SillyTavern and TauriTavern load. Rebuilding
after every edit is the wrong loop for UI work: it discards the running Studio's state, so any
change to a dialog, a scrolled list, or a half-filled form costs a rebuild plus the clicks to get
back to where you were.

Three dev servers replace that loop. Each serves the real, unmodified production component tree
through Vite's dev server, so a saved file reaches the running Studio over HMR instead of a
rebuild.

| Command              | Port | What it boots                                                          | Needs SillyTavern |
| -------------------- | ---- | ---------------------------------------------------------------------- | ----------------- |
| `pnpm dev`           | 5180 | `AppRoot.vue` in a real Shadow Root, wired to deterministic mock ports | No                |
| `pnpm dev:host`      | 5181 | The real`bootstrap.ts` against a fake SillyTavern/TavernHelper globals | No                |
| `pnpm dev:extension` | 5182 | The real`bootstrap.ts` inside your actual running SillyTavern          | Yes               |

`pnpm dev` is an alias for `pnpm dev:studio`.

## Choosing one

**`pnpm dev`** covers component work, layout, styling, and interaction. It mounts the same
`AppRoot.vue` that production mounts, in a real Shadow Root, with the same stylesheet — the one
substitution is `capabilities`, which comes from `tests/harness/src/mock_capabilities.ts` instead
of the real composition root. Open http://localhost:5180/studio_host.html.

Two query parameters select state, the same way the Playwright suite does:

```text
?scenario=full|empty|loading|partial|error    # default: full
&locale=en|zh-CN                              # default: en
```

**`pnpm dev:host`** covers host adapters, the capability probe, the composition root, and storage.
It boots the shipped `bootstrap_tavern_canvas` against the fake host global object graph in
`tests/harness/src/all_host_environment.ts`, backed by a real IndexedDB. Open
http://localhost:5181/sillytavern_host.html for the Studio, or `chat_demo.html` for the chat
illustration slots.

Its query parameters are read in `tests/harness/src/all_host_boot.ts`: `?reset=1` starts from a
clean database, `?helper=missing` shows the blocked-startup screen, and `?secrets=sealed` simulates
a host that refuses to reveal stored credentials.

**`pnpm dev:extension`** is the only one that exercises a real chat, a real TavernHelper, and real
provider traffic. It is also the slowest loop to set up, so reach for it when the other two cannot
answer the question.

## Loading the dev server into a real SillyTavern

`tools/dev_loader/` is a small SillyTavern extension whose entire job is to import the extension
from the dev server rather than from a built file. Install it once:

1. Copy `tools/dev_loader/` into SillyTavern's third-party extension directory as its own folder,
   e.g. `<SillyTavern>/data/<user>/extensions/tavern-canvas-dev/` — or symlink it, so edits to the
   loader itself do not need re-copying.
2. Disable or remove the installed Inkwell extension. Both bootstrap into
   `#tavern-canvas-root`, and the second one to load silently replaces the first one's element
   while the first one's Vue app, subscriptions, and database handles keep running.
3. Run `pnpm dev:extension` in this repository.
4. Reload SillyTavern.

If the dev server is not running, the loader logs a single explanatory error to the console and
SillyTavern starts normally without the extension.

The loader points at `http://localhost:5182`. Under WSL that address usually works unchanged from
the Windows side; the dev server binds every interface, so if it does not, substitute the address
Vite prints as `Network:` in both `tools/dev_loader/loader.js` and `DEV_ORIGIN` in
`apps/extension/vite.config.dev.ts`. They must agree: the second one is what makes the Shadow Root
stylesheet's font URL absolute.

Nothing about this touches `dist/`, which `pnpm verify:dist` requires to stay byte-identical to
what is committed.

## What hot reloads

Vue components hot reload in place, keeping application state.

CSS hot reloads too, which needs an explanation, because it does not work by default here. All
Shadow Root Studio styles live in `apps/extension/src/ui/styles/main.css` (Tailwind CSS 4 tokens,
moods, and shared `.iw-*` component classes), imported as plain text via `?inline` in
`apps/extension/src/ui/styles/runtime_stylesheet.ts`. Because Chromium ignores `@property` and
`@font-face` rules scoped inside a Shadow Root, `split_shadow_stylesheet()` hoists those blocks into
a ref-counted `<style id="tavern-canvas-tw-properties">` in `document.head`, while the remaining
rules live inside the Shadow Root's own `<style>` element. An `?inline` import is a JS module
exporting text, so it never self-accepts the way a normal `import "./x.css"` does, and invalidation
would walk up to the entry and fall back to a full page reload.
`apps/extension/src/dev/stylesheet_hmr.ts` stops that walk: it accepts the dependency and pushes the
updated text to every subscriber, rewriting both the Shadow Root stylesheet and the hoisted
document-head block in place. Entries import the stylesheet from that module instead of from
`runtime_stylesheet.ts` directly, keeping it the single importer.

Only the chat slot overlay (`apps/extension/src/ui/chat/chat.module.css`) uses a CSS Module, because
chat slots mount into SillyTavern's light DOM and inherit the active host theme.

`import.meta.hot` is statically undefined in a production build, so that whole module drops out of
`dist/` through tree shaking.

Editing an entry file itself (`studio_host.ts`, `all_host_boot.ts`, `dev_entry.ts`) reloads the
page, as does editing a Vite config.

## How the dev servers differ from the shipped build

Worth knowing before concluding that something is broken in production, or fixed:

- **Vue runs its development build.** `apps/extension/vite.config.ts` defines
  `process.env.NODE_ENV` as `"production"`; the dev configs do not. You get Vue's runtime warnings
  and devtools support, and slightly different performance characteristics.
- **Asset URLs are absolute through a different mechanism.** The shipped build emits
  `__TAVERN_CANVAS_ASSET_URL__` markers that `runtime_stylesheet.ts` substitutes at runtime from
  `import.meta.url`. The dev server has no build step to emit markers, so
  `vite.config.dev.ts` sets `server.origin` and Vite writes absolute URLs directly. The effect is
  the same; the code path is not.
- **Light-DOM chat styles and hoisted `@property`/`@font-face` live in `<head>`.** The Shadow Root
  Studio stylesheet (`main.css`) stays inside the Shadow Root except for its hoisted `@property` and
  `@font-face` declarations in `#tavern-canvas-tw-properties`. The light-DOM chat overlay
  (`chat.module.css`) is scoped to its own generated class names so it does not affect SillyTavern's
  own styling.
- **Web Workers cannot start under `pnpm dev:extension`.** A Worker script must be same-origin,
  and there the page is SillyTavern's while the modules come from the dev server, so
  `new Worker(new URL(..., import.meta.url))` throws `SecurityError`. `dev_entry.ts` therefore
  declines the vocabulary worker up front, which turns it into that capability's own designed
  unavailable state with a reason visible in **Settings > General** (Diagnostics). The worker runs
  normally under `pnpm dev` and `pnpm dev:host`, where the page and the modules share an origin;
  debug vocabulary search there.
- **No bundle gates run.** `assert_bundle.mjs`, the bundle budget, and the first-party source
  policy all read `dist/`, which no dev server writes. Run `pnpm check` before trusting a change.

## Updating the NovelAI model list

The model list ships with the extension. Regenerate it with:

```bash
pnpm exec tsx packages/contracts/scripts/update_novelai_model_ids.ts
```

## Before opening a PR

```bash
pnpm check            # lint, format, typecheck, unit tests, build, and the source policy gates
pnpm test:e2e         # Playwright end to end tests
```

`pnpm check` runs `pnpm build`, which rewrites `dist/`. Commit that change with the rest.

Tests run locally; no GitHub workflow repeats them. Before pushing to `main`, run the whole gate,
which adds the end to end tests, the release archive audit and the comparison of the committed
`dist/` with the build:

```bash
pnpm exec playwright install --with-deps --only-shell chromium # once per Playwright version
pnpm verify:release
```

The Studio visual tests compare against the `*-linux.png` baselines in
`tests/e2e/studio_visual.spec.ts-snapshots/`, rendered on Ubuntu with Playwright's own Chromium and
Noto Sans CJK SC as the Chinese font. Another browser or Chinese font renders the text differently
and fails them. After a change to the Studio's look, render them again, look at the changed images
and commit them:

```bash
pnpm test:e2e:playwright tests/e2e/studio_visual.spec.ts --project=studio --update-snapshots
```
