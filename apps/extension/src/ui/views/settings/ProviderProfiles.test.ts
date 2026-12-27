import type { Uuid } from "@tavern-canvas/contracts";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../../i18n/locales/en.js";
import { PORTAL_TARGET_KEY } from "../../contracts/portal_keys.js";
import type {
  AssetRecordSummary,
  GoogleImageGenerationDefaults,
  OpenAiImageGenerationDefaults,
  ProviderProfileDraft,
  ProviderProfileSummary,
  SdWebUiGenerationDefaults,
} from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { CodedError } from "../../../modules/failure.js";
import AppSelect from "../../components/AppSelect.vue";
import ProviderProfiles from "./ProviderProfiles.vue";

const PROFILE_ID = "8d0f0b5e-6f4b-4c43-9a59-1f3c5c2a9b10" as Uuid;
const SD_PROFILE_ID = "9d0f0b5e-6f4b-4c43-9a59-1f3c5c2a9b11" as Uuid;
const OPENAI_PROFILE_ID = "ad0f0b5e-6f4b-4c43-9a59-1f3c5c2a9b12" as Uuid;
const GOOGLE_PROFILE_ID = "bd0f0b5e-6f4b-4c43-9a59-1f3c5c2a9b13" as Uuid;
const WORKFLOW_ID = "2b6a1f0e-3c4d-4e5f-8a9b-0c1d2e3f4a5b" as Uuid;

const WORKFLOW = {
  "1": { class_type: "UNETLoader", inputs: { unet_name: "anima.safetensors" } },
  "2": { class_type: "CLIPLoader", inputs: { clip_name: "qwen.safetensors" } },
  "3": { class_type: "VAELoader", inputs: { vae_name: "qwen_vae.safetensors" } },
  "6": { class_type: "CLIPTextEncode", inputs: { text: "1girl", clip: ["2", 0] } },
  "7": { class_type: "CLIPTextEncode", inputs: { text: "worst quality", clip: ["2", 0] } },
  "8": { class_type: "EmptyLatentImage", inputs: { width: 832, height: 1216, batch_size: 1 } },
  "9": {
    class_type: "KSampler",
    inputs: {
      seed: 5,
      steps: 8,
      cfg: 1.5,
      sampler_name: "euler",
      scheduler: "simple",
      model: ["1", 0],
      positive: ["6", 0],
      negative: ["7", 0],
      latent_image: ["8", 0],
    },
  },
  "10": { class_type: "VAEDecode", inputs: { samples: ["9", 0], vae: ["3", 0] } },
  "11": { class_type: "PreviewImage", inputs: { images: ["10", 0] } },
};

const COMFY_PROFILE: ProviderProfileSummary = {
  id: PROFILE_ID,
  provider_id: "comfyui",
  display_name: "ComfyUI",
  model_id: "workflow",
  workflow_id: WORKFLOW_ID,
  base_url: "http://127.0.0.1:8188",
  credential_reference: null,
  novelai_defaults: null,
  comfyui_defaults: {
    character_prompt_mode: "sentence",
    loras: [{ lora_name: "turbo.safetensors", strength: 1 }],
  },
  prompt_tags: {
    quality: { enabled: false, preset_id: "novelai:v4_5_full:standard" },
    undesired_content: { enabled: false, preset_id: "novelai:v4_5_full:heavy" },
  },
  updated_at: "2026-01-01T00:00:00.000Z",
};

const SD_PROFILE: ProviderProfileSummary = {
  ...COMFY_PROFILE,
  id: SD_PROFILE_ID,
  provider_id: "sd_webui",
  display_name: "SD WebUI Local",
  model_id: "illustriousXL.safetensors",
  workflow_id: null,
  base_url: "http://127.0.0.1:7860",
  comfyui_defaults: null,
};

const OPENAI_PROFILE: ProviderProfileSummary = {
  ...COMFY_PROFILE,
  id: OPENAI_PROFILE_ID,
  provider_id: "openai_image",
  display_name: "OpenAI Image",
  model_id: "gpt-image-1.5",
  workflow_id: null,
  base_url: null,
  comfyui_defaults: null,
};

const GOOGLE_PROFILE: ProviderProfileSummary = {
  ...COMFY_PROFILE,
  id: GOOGLE_PROFILE_ID,
  provider_id: "google_image",
  display_name: "Google Image",
  model_id: "gemini-3.1-flash-image",
  workflow_id: null,
  base_url: null,
  comfyui_defaults: null,
};

const WORKFLOW_RECORD: AssetRecordSummary = {
  id: WORKFLOW_ID,
  category: "workflow",
  record_key: "anima",
  display_name: "Anima",
  updated_at: "2026-01-01T00:00:00.000Z",
  payload: { workflow_json: JSON.stringify(WORKFLOW) },
};

function create_test_i18n() {
  return createI18n({
    legacy: false,
    locale: "en",
    missingWarn: false,
    fallbackWarn: false,
    messages: { en: en_messages },
  });
}

afterEach(() => {
  document.body.innerHTML = "";
});

function mount_profiles(
  profiles: readonly ProviderProfileSummary[],
  commands: Record<string, unknown> = {},
  workflows: readonly AssetRecordSummary[] = [],
) {
  const drafts: ProviderProfileDraft[] = [];
  const controller = {
    save_provider_profile: (draft: ProviderProfileDraft) => {
      drafts.push(draft);
      return Promise.resolve(profiles[0]);
    },
    ...commands,
  } as unknown as StudioController;
  const portal_target = document.createElement("div");
  document.body.append(portal_target);
  const wrapper = mount(ProviderProfiles, {
    props: {
      profiles,
      promptTagPresets: [],
      workflows,
      activeProfileId: profiles[0]?.id ?? null,
      controller,
    },
    global: {
      plugins: [create_test_i18n()],
      provide: { [PORTAL_TARGET_KEY as unknown as string]: portal_target },
    },
    attachTo: document.body,
  });
  return { wrapper, drafts };
}

async function choose_provider(
  wrapper: ReturnType<typeof mount_profiles>["wrapper"],
  provider_id: string,
): Promise<void> {
  wrapper
    .findAllComponents(AppSelect)
    .find((select) =>
      (select.props("options") as readonly { value: string }[]).some(
        (option) => option.value === provider_id,
      ),
    )
    ?.vm.$emit("update:modelValue", provider_id);
  await flushPromises();
}

describe("ProviderProfiles", () => {
  it("saves numbers and character_prompt_mode in the inline ComfyUI editor panel", async () => {
    const saved: ProviderProfileDraft[] = [];
    const controller = {
      save_provider_profile: vi.fn((draft: ProviderProfileDraft) => {
        saved.push(draft);
        return Promise.resolve(COMFY_PROFILE);
      }),
    } as unknown as StudioController;
    const portal_target = document.createElement("div");
    document.body.append(portal_target);
    const wrapper = mount(ProviderProfiles, {
      props: {
        profiles: [COMFY_PROFILE],
        promptTagPresets: [],
        workflows: [WORKFLOW_RECORD],
        activeProfileId: PROFILE_ID,
        controller,
      },
      global: {
        plugins: [create_test_i18n()],
        provide: { [PORTAL_TARGET_KEY as unknown as string]: portal_target },
      },
      attachTo: document.body,
    });

    const cfg = wrapper.get<HTMLInputElement>('[data-testid="comfyui-default-cfg"]');
    const steps = wrapper.get<HTMLInputElement>('[data-testid="comfyui-default-steps"]');
    await cfg.setValue("2");
    await steps.setValue("12");
    const strength = wrapper.get<HTMLInputElement>(
      '[data-testid="comfyui-loras"] input[type="number"]',
    );
    await strength.setValue("0.8");
    await wrapper.get('[data-testid="comfyui-save"]').trigger("click");
    await flushPromises();

    expect(saved).toHaveLength(1);
    expect(saved[0]?.comfyui_defaults).toEqual({
      character_prompt_mode: "sentence",
      cfg: 2,
      steps: 12,
      loras: [{ lora_name: "turbo.safetensors", strength: 0.8 }],
    });
    wrapper.unmount();
  });

  it("refreshes server models and saves SD WebUI, OpenAI Image, and Google Image defaults", async () => {
    const sd_saved: SdWebUiGenerationDefaults[] = [];
    const openai_saved: OpenAiImageGenerationDefaults[] = [];
    const google_saved: GoogleImageGenerationDefaults[] = [];
    const list_provider_models = vi.fn(() =>
      Promise.resolve({
        models: [{ id: "custom-model-v2", label: "custom-model-v2" }],
        samplers: ["DPM++ 2M", "Euler a"],
        schedulers: ["Karras", "Automatic"],
        vaes: ["sdxl_vae.safetensors"],
      }),
    );
    const controller = {
      list_provider_models,
      save_provider_profile: vi.fn(() => Promise.resolve(SD_PROFILE)),
      save_sd_webui_defaults: vi.fn((_id: Uuid, defaults: SdWebUiGenerationDefaults) => {
        sd_saved.push(defaults);
        return Promise.resolve(SD_PROFILE);
      }),
      save_openai_defaults: vi.fn((_id: Uuid, defaults: OpenAiImageGenerationDefaults) => {
        openai_saved.push(defaults);
        return Promise.resolve(OPENAI_PROFILE);
      }),
      save_google_defaults: vi.fn((_id: Uuid, defaults: GoogleImageGenerationDefaults) => {
        google_saved.push(defaults);
        return Promise.resolve(GOOGLE_PROFILE);
      }),
    } as unknown as StudioController;

    const portal_target = document.createElement("div");
    document.body.append(portal_target);
    const wrapper = mount(ProviderProfiles, {
      props: {
        profiles: [SD_PROFILE, OPENAI_PROFILE, GOOGLE_PROFILE],
        promptTagPresets: [],
        workflows: [],
        activeProfileId: SD_PROFILE_ID,
        controller,
      },
      global: {
        plugins: [create_test_i18n()],
        provide: { [PORTAL_TARGET_KEY as unknown as string]: portal_target },
      },
      attachTo: document.body,
    });

    await wrapper.get('[data-testid="refresh-server-models"]').trigger("click");
    await flushPromises();
    expect(list_provider_models).toHaveBeenCalledWith(SD_PROFILE_ID);

    await wrapper.get('[data-testid="sd-webui-save"]').trigger("click");
    await flushPromises();
    expect(sd_saved).toHaveLength(1);
    expect(sd_saved[0]?.width).toBe(1024);
    expect(sd_saved[0]?.height).toBe(1024);

    const rows = wrapper.findAll('[data-testid="provider-profile-row"]');
    await rows[1]?.trigger("click");
    await flushPromises();
    await wrapper.get('[data-testid="openai-image-save"]').trigger("click");
    await flushPromises();
    expect(openai_saved).toHaveLength(1);
    expect(openai_saved[0]?.output_format).toBe("png");
    expect(openai_saved[0]?.compression).toBeUndefined();

    await rows[2]?.trigger("click");
    await flushPromises();
    await wrapper.get('[data-testid="google-image-save"]').trigger("click");
    await flushPromises();
    expect(google_saved).toHaveLength(1);
    expect(google_saved[0]?.aspect_ratio).toBe("1:1");
    wrapper.unmount();
  });

  it("changes a profile to ComfyUI with the first workflow and ComfyUI's default address", async () => {
    const { wrapper, drafts } = mount_profiles([SD_PROFILE], {}, [WORKFLOW_RECORD]);
    await choose_provider(wrapper, "comfyui");
    await wrapper.get('[data-testid="save-provider-header"]').trigger("click");
    await flushPromises();

    expect(drafts[0]).toMatchObject({
      provider_id: "comfyui",
      workflow_id: WORKFLOW_ID,
      base_url: "http://127.0.0.1:8188",
    });
    wrapper.unmount();
  });

  it("explains where to import a workflow instead of saving a ComfyUI profile without one", async () => {
    const { wrapper, drafts } = mount_profiles([SD_PROFILE]);
    await choose_provider(wrapper, "comfyui");
    const save = wrapper.get('[data-testid="save-provider-header"]');
    await save.trigger("click");
    await flushPromises();

    expect(drafts).toEqual([]);
    expect(save.attributes("disabled")).toBeDefined();
    expect(wrapper.text()).toContain(en_messages.settings.provider_profiles.comfyui.no_workflows);
    wrapper.unmount();
  });

  it("keeps an unsaved name when the profile is replaced by another save", async () => {
    const { wrapper } = mount_profiles([SD_PROFILE]);
    const name = wrapper.get<HTMLInputElement>('[data-testid="provider-edit-name-input"]');
    await name.setValue("Workstation");
    await wrapper.setProps({
      profiles: [{ ...SD_PROFILE, updated_at: "2026-02-01T00:00:00.000Z" }],
    });

    expect(name.element.value).toBe("Workstation");
    wrapper.unmount();
  });

  it("tests and refreshes only while the form matches the stored profile", async () => {
    const { wrapper } = mount_profiles([SD_PROFILE]);
    const disabled = () =>
      ["test-connection", "refresh-server-models"].map(
        (id) => wrapper.get(`[data-testid="${id}"]`).attributes("disabled") !== undefined,
      );
    expect(disabled()).toEqual([false, false]);

    await wrapper.get('[data-testid="sd-webui-base-url-input"]').setValue("http://127.0.0.1:7861");
    expect(disabled()).toEqual([true, true]);
    expect(wrapper.find('[data-testid="provider-unsaved-hint"]').exists()).toBe(true);
    wrapper.unmount();
  });

  it("makes one named copy when Duplicate is pressed twice", async () => {
    const duplicate_provider_profile = vi.fn(() => Promise.resolve(SD_PROFILE));
    const { wrapper } = mount_profiles([SD_PROFILE], { duplicate_provider_profile });
    const duplicate = wrapper
      .findAll("button")
      .find((button) => button.text().trim() === "Duplicate");
    void duplicate?.trigger("click");
    void duplicate?.trigger("click");
    await flushPromises();

    expect(duplicate_provider_profile.mock.calls).toEqual([[SD_PROFILE_ID, "SD WebUI Local copy"]]);
    wrapper.unmount();
  });

  it("keeps the typed key and shows the reason when the key cannot be saved", async () => {
    const { wrapper } = mount_profiles([OPENAI_PROFILE], {
      set_provider_profile_credential: () =>
        Promise.reject(new CodedError("key_store_locked", "locked")),
    });
    await wrapper.get('[data-testid="set-credential-button"]').trigger("click");
    await flushPromises();
    const input = document.querySelector<HTMLInputElement>(
      '[data-testid="provider-credential-input"]',
    );
    if (input === null) {
      throw new Error("The key field is missing");
    }
    input.value = "sk-typed";
    input.dispatchEvent(new Event("input"));
    await flushPromises();
    Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'))
      .find((button) => button.textContent.trim() === "Save")
      ?.click();
    await flushPromises();

    expect(input.value).toBe("sk-typed");
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain(
      en_messages.errors.key_store_locked,
    );
    wrapper.unmount();
  });

  it("asks before another profile replaces unsaved edits", async () => {
    const { wrapper } = mount_profiles([SD_PROFILE, OPENAI_PROFILE]);
    const name = () =>
      wrapper.get<HTMLInputElement>('[data-testid="provider-edit-name-input"]').element.value;
    const open_second = async () => {
      await wrapper.findAll('[data-testid="provider-profile-row"]')[1]?.trigger("click");
      await flushPromises();
    };
    const address = wrapper.get('[data-testid="sd-webui-base-url-input"]');
    await address.setValue("http://127.0.0.1:7861");
    await open_second();
    expect(name()).toBe(SD_PROFILE.display_name);
    expect(document.body.textContent).toContain(en_messages.confirmations.discard_unsaved.title);

    [...document.querySelectorAll("button")]
      .find(
        (button) =>
          button.textContent.trim() === en_messages.confirmations.discard_unsaved.discard_action,
      )
      ?.click();
    await flushPromises();
    expect(name()).toBe(OPENAI_PROFILE.display_name);
    wrapper.unmount();
  });

  it("reads the NovelAI account of the profile on screen and drops it for the next one", async () => {
    const first = { ...OPENAI_PROFILE, provider_id: "novelai", model_id: "nai-diffusion-5-full" };
    const profiles = [first, { ...first, id: GOOGLE_PROFILE_ID }] as ProviderProfileSummary[];
    const load_novelai_account = vi.fn(() =>
      Promise.resolve({ tier: "opus", anlas: 4321, expires_at: null }),
    );
    const { wrapper } = mount_profiles(profiles, { load_novelai_account });
    const refresh_account = () =>
      wrapper
        .get('[data-testid="novelai-settings"]')
        .findAll("button")
        .find((button) => button.text().trim() === en_messages.settings.novelai.refresh_account)
        ?.trigger("click");
    await refresh_account();
    await flushPromises();
    expect(wrapper.find('[data-testid="novelai-account"]').exists()).toBe(true);

    await wrapper.findAll('[data-testid="provider-profile-row"]')[1]?.trigger("click");
    await flushPromises();
    expect(wrapper.find('[data-testid="novelai-account"]').exists()).toBe(false);
    await refresh_account();
    expect(load_novelai_account.mock.calls).toEqual([[OPENAI_PROFILE_ID], [GOOGLE_PROFILE_ID]]);
    wrapper.unmount();
  });
});
