import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h, inject } from "vue";

import AppDialog from "../components/AppDialog.vue";
import { PORTAL_TARGET_KEY, SHADOW_ROOT_KEY } from "../contracts/portal_keys.js";
import PortalProvider from "./PortalProvider.vue";

const InjectProbe = defineComponent({
  setup() {
    const target = inject(PORTAL_TARGET_KEY, null);
    const root = inject(SHADOW_ROOT_KEY, null);
    return () =>
      h("div", [
        h("span", { "data-testid": "probe" }, target?.dataset.shadowRole ?? "none"),
        h("span", { "data-testid": "root-probe" }, root === null ? "none" : "present"),
      ]);
  },
});

function make_portal_element(): HTMLElement {
  const element = document.createElement("div");
  element.dataset.shadowRole = "portal";
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("PortalProvider", () => {
  it("provides the given portal target element and shadow root to every descendant", () => {
    const target = make_portal_element();
    const wrapper = mount(PortalProvider, {
      props: { portalTarget: target },
      slots: { default: () => h(InjectProbe) },
    });

    expect(wrapper.get('[data-testid="probe"]').text()).toBe("portal");
    expect(wrapper.get('[data-testid="root-probe"]').text()).toBe("present");
  });

  it("refuses document.body as the portal target", () => {
    expect(() =>
      mount(PortalProvider, {
        props: { portalTarget: document.body },
        slots: { default: () => h("div") },
      }),
    ).toThrow(/document\.body/u);
  });

  it("renders a real Ark UI Dialog inside the provided portal target, never document.body directly", async () => {
    const target = make_portal_element();
    const host = document.createElement("div");
    document.body.append(host);

    mount(PortalProvider, {
      props: { portalTarget: target },
      slots: {
        default: () =>
          h(
            AppDialog,
            { open: true, title: "Portal proof", closeLabel: "Close" },
            { default: () => h("div", { "data-testid": "portal-content" }, "content") },
          ),
      },
      attachTo: host,
    });
    await flushPromises();
    await new Promise((resolve) => setTimeout(resolve, 15));
    await flushPromises();

    const rendered = target.querySelector('[data-testid="portal-content"]');
    expect(rendered).not.toBeNull();
    expect(rendered?.closest('[data-shadow-role="portal"]')).toBe(target);
    expect(Array.from(document.body.children)).not.toContain(rendered);
  });
});
