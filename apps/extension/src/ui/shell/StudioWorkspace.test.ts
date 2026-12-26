import { flushPromises, mount } from "@vue/test-utils";
import { createPinia } from "pinia";
import { afterEach, describe, expect, it } from "vitest";
import { markRaw } from "vue";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../i18n/locales/en.js";
import { zh_cn_messages } from "../../i18n/locales/zh_cn.js";
import { PORTAL_TARGET_KEY } from "../contracts/portal_keys.js";
import type { LegacySettingsSection, StudioRoute } from "../contracts/view_models.js";
import { create_studio_controller } from "../controllers/studio_controller.js";
import { create_unavailable_capabilities } from "../controllers/unavailable_capabilities.js";
import { useAssetsStore, useShellStore } from "../stores/index.js";
import StudioWorkspace from "./StudioWorkspace.vue";

async function mount_workspace(route: StudioRoute, section: LegacySettingsSection | null = null) {
  const pinia = createPinia();
  const controller = markRaw(
    create_studio_controller({
      capabilities: create_unavailable_capabilities(),
      initial_route: route,
      pinia,
    }),
  );
  await controller.start();
  if (section !== null) {
    controller.set_settings_section(section);
  }

  const i18n = createI18n({
    legacy: false,
    locale: "en",
    fallbackLocale: "en",
    messages: { en: en_messages, "zh-CN": zh_cn_messages },
  });
  const portal_target = document.createElement("div");
  document.body.append(portal_target);
  const host = document.createElement("div");
  document.body.append(host);

  const wrapper = mount(StudioWorkspace, {
    props: { state: controller.state, controller },
    global: {
      plugins: [pinia, i18n],
      provide: { [PORTAL_TARGET_KEY]: portal_target },
      stubs: {
        GalleryView: { template: '<div data-testid="route-gallery" />' },
        AssetsView: { template: '<div data-testid="route-library" />' },
        CreateView: { template: '<div data-testid="route-create" />' },
        OpeningView: { template: '<div data-testid="route-opening" />' },
        SettingsView: { template: '<div data-testid="route-settings" />' },
      },
    },
    attachTo: host,
  });
  controller.on_change(() => {
    void wrapper.setProps({ state: controller.state });
  });
  await flushPromises();
  return { wrapper, controller, pinia };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("StudioWorkspace", () => {
  it.each([
    ["opening", '[data-testid="route-opening"]'],
    ["create", '[data-testid="route-create"]'],
    ["library", '[data-testid="route-library"]'],
    ["gallery", '[data-testid="route-gallery"]'],
    ["settings", '[data-testid="route-settings"]'],
  ] as const)("mounts the active view for the %s route", async (route, selector) => {
    const { wrapper } = await mount_workspace(route);
    expect(wrapper.find(selector).exists()).toBe(true);
  });

  it("maps legacy prompts section to Library prompt_preset tab and diagnostics to General", async () => {
    const { wrapper, controller, pinia } = await mount_workspace("settings");
    const shell = useShellStore(pinia);
    const assets = useAssetsStore(pinia);

    controller.set_settings_section("prompts");
    await flushPromises();
    expect(wrapper.find('[data-testid="route-library"]').exists()).toBe(true);
    expect(assets.active_tab).toBe("prompt_preset");

    controller.set_settings_section("diagnostics");
    await flushPromises();
    expect(wrapper.find('[data-testid="route-settings"]').exists()).toBe(true);
    expect(shell.settings_section).toBe("general");
    expect(shell.settings_anchor).toBe("diagnostics");
  });
});
