import { EnvironmentProvider } from "@ark-ui/vue/environment";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";

import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import AppDialog from "./AppDialog.vue";
import PromptTagChip from "./PromptTagChip.vue";

const PRESETS = [
  { id: "a", kind: "quality", group: null, label: "First", text: "masterpiece" },
  { id: "b", kind: "quality", group: null, label: "Second", text: "very aesthetic" },
] as const;

/** Mounts the dialog inside a Shadow Root with Ark UI's EnvironmentProvider, matching AppRoot. */
async function mount_in_shadow_root() {
  const host = document.createElement("div");
  document.body.append(host);
  const root = host.attachShadow({ mode: "open" });
  const attach = document.createElement("div");
  const portal = document.createElement("div");
  root.append(attach, portal);
  const chosen: string[] = [];
  const open_updates: boolean[] = [];

  const Harness = defineComponent({
    setup() {
      return () =>
        h(
          EnvironmentProvider,
          { value: () => root },
          {
            default: () =>
              h(
                AppDialog,
                {
                  open: true,
                  title: "Illustrate",
                  closeLabel: "Close",
                  "onUpdate:open": (value: boolean) => open_updates.push(value),
                },
                {
                  default: () =>
                    h(PromptTagChip, {
                      prefix: "Quality: ",
                      choice: { enabled: true, preset_id: "a" },
                      presets: PRESETS,
                      customGroupLabel: "Custom",
                      missingLabel: "Missing",
                      enableLabel: "Enable",
                      disableLabel: "Disable",
                      "onUpdate:choice": (choice: { preset_id: string }) =>
                        chosen.push(choice.preset_id),
                    }),
                },
              ),
          },
        );
    },
  });

  const wrapper = mount(Harness, {
    attachTo: attach,
    global: { provide: { [PORTAL_TARGET_KEY as symbol]: portal } },
  });

  const settle = async (): Promise<void> => {
    await flushPromises();
    await new Promise((resolve) => setTimeout(resolve, 15));
    await flushPromises();
  };
  await settle();
  return { wrapper, portal, chosen, open_updates, settle };
}

function press(element: Element): void {
  element.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0 }),
  );
  element.dispatchEvent(
    new PointerEvent("pointerup", { bubbles: true, composed: true, button: 0 }),
  );
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("AppDialog inside a shadow root", () => {
  it("stays open while an option of a popover opened from it is pressed and chosen", async () => {
    const { wrapper, portal, chosen, open_updates, settle } = await mount_in_shadow_root();
    const trigger = portal.querySelector<HTMLElement>('[role="dialog"] button[aria-haspopup]');
    trigger?.click();
    await settle();
    const option = [
      ...portal.querySelectorAll<HTMLElement>('[data-testid="prompt-tag-list"] button'),
    ].find((button) => button.textContent.includes("Second"));
    if (option === undefined) {
      throw new Error("the preset list did not open");
    }

    press(option);
    await settle();
    option.click();
    await settle();

    expect(open_updates).toEqual([]);
    expect(chosen).toEqual(["b"]);
    wrapper.unmount();
  });

  it("closes when the backdrop behind it is pressed", async () => {
    const { wrapper, portal, open_updates, settle } = await mount_in_shadow_root();
    const backdrop = portal.querySelector(".iw-dialog-backdrop");
    if (backdrop === null) {
      throw new Error("the dialog has no backdrop");
    }

    press(backdrop);
    await settle();

    expect(open_updates).toEqual([false]);
    wrapper.unmount();
  });
});
