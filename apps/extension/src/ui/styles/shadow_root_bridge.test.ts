import { afterEach, describe, expect, it } from "vitest";

import {
  create_shadow_root,
  DOCUMENT_PROPERTIES_STYLE_ID,
  update_shadow_root_stylesheet,
} from "../create_shadow_root.js";
import { split_shadow_stylesheet } from "./runtime_stylesheet.js";

afterEach(() => {
  document.getElementById("tavern-canvas-root")?.remove();
  document.getElementById(DOCUMENT_PROPERTIES_STYLE_ID)?.remove();
});

describe("Tailwind v4 Shadow DOM stylesheet bridge", () => {
  it("extracts @property and @font-face blocks and maps standalone :root to :host", () => {
    const raw = `
@font-face {
  font-family: "Geist";
  src: url("geist_variable.woff2") format("woff2");
}
@property --tw-shadow {
  syntax: "*";
  inherits: false;
  initial-value: 0 0 #0000;
}
:root, :host { --spacing: 4px; }
:root { --color-demo: #fff; }
@property --tw-border-style { syntax: "*"; inherits: false; initial-value: solid; }
.iw-card { color: var(--iw-text); }
`;
    const result = split_shadow_stylesheet(raw);
    expect(result.document_properties_css).toContain("@font-face");
    expect(result.document_properties_css).toContain("geist_variable.woff2");
    expect(result.document_properties_css).toContain("@property --tw-shadow");
    expect(result.document_properties_css).toContain("@property --tw-border-style");
    expect(result.shadow_css).not.toContain("@font-face");
    expect(result.shadow_css).not.toContain("@property");
    expect(result.shadow_css).not.toContain(":root");
    expect(result.shadow_css).toContain(":host { --spacing: 4px; }");
    expect(result.shadow_css).toContain(":host { --color-demo: #fff; }");
    expect(result.shadow_css).toContain(".iw-card { color: var(--iw-text); }");
  });

  it("mounts @property rules in document.head and removes them when the last shadow host unmounts", () => {
    const css = `
@property --tw-ring-color { syntax: "*"; inherits: false; }
:root { --iw-text: #f5f3ee; }
`;
    const surface = create_shadow_root(document, css);
    const prop_style = document.getElementById(DOCUMENT_PROPERTIES_STYLE_ID);
    expect(prop_style).not.toBeNull();
    expect(prop_style?.textContent).toContain("@property --tw-ring-color");

    const shadow_style = surface.shadow_root.querySelector("style");
    expect(shadow_style?.textContent).toContain(":host { --iw-text: #f5f3ee; }");
    expect(shadow_style?.textContent).not.toContain("@property");

    update_shadow_root_stylesheet(
      surface.shadow_root,
      "@property --tw-scale-x { syntax: '*'; inherits: false; }\n.iw-btn { opacity: 1; }",
    );
    expect(document.getElementById(DOCUMENT_PROPERTIES_STYLE_ID)?.textContent).toContain(
      "@property --tw-scale-x",
    );
    expect(shadow_style?.textContent).toContain(".iw-btn { opacity: 1; }");

    surface.remove();
    expect(document.getElementById(DOCUMENT_PROPERTIES_STYLE_ID)).toBeNull();
  });
});
