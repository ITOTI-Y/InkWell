import {
  RequestIdSchema,
  type IllustrationSlot,
  type ImageGenerationRequest,
  type SwipeIllustrations,
} from "@tavern-canvas/contracts";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { createPinia } from "pinia";
import { afterEach, describe, expect, it, vi } from "vitest";
import { markRaw } from "vue";
import { createI18n } from "vue-i18n";

import type { HostAdapter } from "../../host/index.js";
import { en_messages } from "../../i18n/locales/en.js";
import { IllustrationService } from "../../modules/illustration/illustration_service.js";
import { WardrobeService } from "../../modules/wardrobe/wardrobe_service.js";
import type {
  GalleryCapability,
  NovelAiCapability,
  ProviderProfileSummary,
} from "../contracts/ui_capabilities.js";
import { useProvidersStore, useToastStore } from "../stores/index.js";
import InpaintDialog from "../dialogs/InpaintDialog.vue";
import ChatLayer from "./ChatLayer.vue";
import SlotCard from "./SlotCard.vue";

const IMAGE_ID = "01906f4e-5f1c-7a2a-8d73-cc3a51abf1ed";
const REQUEST_ID = "550e8400-e29b-41d4-a716-446655440000";

const SLOT: IllustrationSlot = {
  slot_id: "slot_0001",
  paragraph: 0,
  anchor: "She opened the door.",
  scene: "a girl opening a door",
  characters: [],
  positive_prompt: "1girl, door",
  negative_prompt: "lowres",
  character_prompts: [],
  image_ids: [IMAGE_ID],
  active_image_id: IMAGE_ID,
  pending_request_ids: [],
  last_error: null,
};

const mounted_wrappers: VueWrapper[] = [];

function render_chat(): HTMLElement {
  document.body.innerHTML = `
    <div id="chat">
      <div class="mes" mesid="3">
        <div class="mes_buttons"><div class="extraMesButtons"></div></div>
        <div class="mes_text"><p>She opened the door.</p><div data-tc-slot="slot_0001"></div></div>
      </div>
    </div>`;
  const text = document.querySelector<HTMLElement>(".mes_text");
  if (text === null) {
    throw new Error("fixture is missing .mes_text");
  }
  return text;
}

function create_host(text_element: HTMLElement, slot: IllustrationSlot = SLOT): HostAdapter {
  let record: SwipeIllustrations | null = { schema_version: 2, slots: [slot] };
  return {
    capabilities: {},
    get_locale: () => "en",
    get_active_chat_id: () => "chat-1",
    get_active_swipe_id: (message_id: number) => (message_id === 3 ? 0 : null),
    get_active_chat: () =>
      Promise.resolve({
        chat_id: "chat-1",
        messages: [
          {
            message_id: 3,
            name: "Alice",
            role: "assistant",
            is_hidden: false,
            active_swipe_id: 0,
            swipes: [{ swipe_id: 0, content: "She opened the door.\n<!--tc-image:slot_0001-->" }],
          },
        ],
      }),
    subscribe_generation: () => () => undefined,
    subscribe_chat_change: () => () => undefined,
    subscribe_message_rendered: () => () => undefined,
    subscribe_message_released: () => () => undefined,
    subscribe_chat_rendered: () => () => undefined,
    find_message_element: (message_id) => (message_id === 3 ? text_element : null),
    read_swipe_record: () => record,
    write_swipe_record: (_location, next) => {
      record = next as SwipeIllustrations | null;
      return Promise.resolve();
    },
    replace_message_text: () => Promise.resolve(true),
    generate_with_preset: vi.fn(() => Promise.reject(new Error("not expected"))),
    stop_generation: () => undefined,
    sync_regex_scripts: () => Promise.resolve(false),
    list_worldbooks: () => [],
    prevent_world_info_recursion: () => () => {},
    inject_world_info_slims: () => () => {},
    sync_inline_structure: () => Promise.resolve("off" as const),
    read_inline_structure: () => null,
    provide_inline_request: () => () => {},
    read_worldbook: () => Promise.resolve([]),
    translate_deepl: () => Promise.reject(new Error("not used")),
    read_swipe_wardrobe: () => null,
    read_story_status: () => null,
    write_swipe_wardrobe: () => Promise.resolve(),
  };
}

function mount_layer(
  options: {
    readonly edits?: boolean | (() => boolean);
    readonly slot?: IllustrationSlot;
    readonly with_pinia?: boolean;
  } = {},
) {
  const text_element = render_chat();
  const host = create_host(text_element, options.slot ?? SLOT);
  const submit = vi.fn(() => Promise.resolve(RequestIdSchema.parse(REQUEST_ID)));
  const edits_option = options.edits;
  const edits_available: () => boolean =
    typeof edits_option === "function" ? edits_option : () => edits_option ?? false;
  const service = new IllustrationService({
    host,
    settings: () => ({
      preset_source: "sillytavern",
      preset_name: "in_use",
      connection: { kind: "current" },
      max_chat_history: 4,
      max_images_per_message: 2,
      prompt_preset_id: null,
      world_info: { mode: "chat" },
      wardrobe_model: null,
      analysis_guidance: "",
      wardrobe_guidance: "",
      strip: {
        style: "strip",
        max_panels: 6,
        style_tags: "",
        no_text_tags: "",
        symbol_bubbles: true,
      },
      size_sets: [],
      size_set_id: null,
      size_set_by_chat: {},
      structured_output: "auto",
      analysis_reasoning: "preset",
      skip_thought: true,
      inline_analysis: false,
      story_max_scenes: 6,
      opening_default_depth: 4,
      analysis_timeout_ms: 180_000,
      analysis_retry_attempts: 3,
      analysis_retry_delay_ms: 2_000,
      reference_vibe_strength: 0.6,
      reference_img2img_strength: 0.7,
      reference_composition_prompt: "",
      outfit_preview_composition_prompt: "",
      custom_prompt_templates: { analysis: "", wardrobe: "", storyboard: "", slim: "" },
    }),
    auto_generation_enabled: () => false,
    prompt_context: () =>
      Promise.resolve({ preset: null, library: { characters: [], outfits: [], loras: [] } }),
    wardrobe: new WardrobeService({
      host,
      library: {
        load: () => Promise.resolve({ characters: [], outfits: [] }),
        create_character: () => Promise.resolve(),
        create_outfit: () => Promise.resolve(),
        add_appearance: () => Promise.resolve(),
      },
      run: () => Promise.resolve(JSON.stringify({ characters: [] })),
      character_tags: (proposed) => Promise.resolve(proposed),
      new_id: () => "id-1",
    }),
    build_request: () => Promise.reject(new Error("no provider profile")),
    build_edit_request: (edit) =>
      Promise.resolve({ provider_id: "sd_webui", prompt: edit.kind } as ImageGenerationRequest),
    edits_available,
    resolve_analysis_key: () => Promise.resolve("analysis-key"),
    submit,
    jobs: {
      subscribe: () => () => undefined,
      mark_attached: () => Promise.resolve(),
      mark_orphaned: () => Promise.resolve(),
    },
    new_slot_id: () => "slot_0002",
    new_generation_id: () => "generation-1",
    wait: () => Promise.resolve(),
  });
  const gallery = {
    read_bytes: vi.fn(() => Promise.resolve(new Uint8Array([1, 2, 3]))),
  } as unknown as GalleryCapability;
  const i18n = createI18n({ legacy: false, locale: "en", messages: { en: en_messages } });
  const pinia = options.with_pinia ? createPinia() : null;
  const plugins = pinia !== null ? [pinia, i18n] : [i18n];
  const wrapper = mount(ChatLayer, {
    props: {
      host,
      service: markRaw(service),
      gallery,
      novelai: {} as NovelAiCapability,
      promptTags: { profile: null, custom_presets: [], save: () => Promise.resolve() },
      translator: {
        to_tags: (prompt: string) => Promise.resolve(`${prompt}, smile`),
        read_in_chinese: () => Promise.resolve("一个女孩，门"),
        suggest: () => Promise.resolve([]),
        prepare: () => Promise.resolve(),
      },
    },
    global: { plugins },
    attachTo: document.body,
  });
  mounted_wrappers.push(wrapper);
  return { wrapper, host, service, gallery, submit, pinia };
}

afterEach(() => {
  for (const wrapper of mounted_wrappers.splice(0)) {
    wrapper.unmount();
  }
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("ChatLayer", () => {
  it("renders the slot's active image inside its marker element", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const { gallery } = mount_layer();
    await flushPromises();

    const image = document.querySelector<HTMLImageElement>('[data-tc-slot="slot_0001"] img');
    expect(image?.getAttribute("src")).toBe("blob:slot-image");
    expect(image?.alt).toBe("a girl opening a door");
    expect(gallery.read_bytes).toHaveBeenCalledWith(IMAGE_ID);
  });

  it("adds an illustrate button that opens the dialog with CodeMirror 6 prompt editors", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const { wrapper, host } = mount_layer();
    await flushPromises();

    const button = document.querySelector<HTMLElement>(".extraMesButtons [data-tc-illustrate]");
    expect(button?.title).toBe("Illustrate this reply");
    button?.click();
    await flushPromises();

    const prompts = [...document.querySelectorAll('[role="dialog"] .cm-content')].map((element) =>
      element.textContent?.trim(),
    );
    expect(prompts).toEqual(["1girl, door", "lowres"]);
    expect(host.generate_with_preset).not.toHaveBeenCalled();

    document
      .querySelector<HTMLButtonElement>('[role="dialog"] [data-testid="translate-to-tags"]')
      ?.click();
    await flushPromises();
    expect(document.querySelector('[role="dialog"] .cm-content')?.textContent?.trim()).toBe(
      "1girl, door, smile",
    );

    wrapper.unmount();
    expect(document.querySelector("[data-tc-illustrate]")).toBeNull();
  });

  it("illustrates a hovered paragraph and supports editing its prompt from the floating bar", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const illustrate = vi
      .spyOn(IllustrationService.prototype, "illustrate_paragraph")
      .mockResolvedValue("slot_0001");
    mount_layer();
    await flushPromises();

    document
      .querySelector(".mes_text > p")
      ?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    await flushPromises();
    expect(document.querySelector('[data-testid="paragraph-edit-prompt"]')).not.toBeNull();
    document.querySelector<HTMLButtonElement>('[data-testid="paragraph-illustrate"]')?.click();
    await flushPromises();

    expect(illustrate).toHaveBeenCalledWith(3, 0);
  });

  it("shows no paragraph button while no chat is open", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const { host } = mount_layer();
    await flushPromises();
    host.get_active_chat_id = () => null;

    document
      .querySelector(".mes_text > p")
      ?.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    await flushPromises();

    expect(document.querySelector('[data-testid="paragraph-illustrate"]')).toBeNull();
  });

  it("updates canEdit reactively when the active provider profile changes in useProvidersStore", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    let supports_edit = false;
    const { pinia } = mount_layer({ edits: () => supports_edit, with_pinia: true });
    await flushPromises();

    expect(document.querySelector('button[aria-label="More actions"]')).toBeNull();

    const providers = useProvidersStore(pinia ?? undefined);
    const novelai_profile: ProviderProfileSummary = {
      id: "11111111-1111-4111-8111-111111111111",
      provider_id: "novelai",
      display_name: "NovelAI",
      model_id: "nai-diffusion-4-5-full",
      workflow_id: null,
      credential_reference: null,
      updated_at: "2026-12-27T00:00:00.000Z",
      novelai_defaults: null,
      prompt_tags: null,
    };
    supports_edit = true;
    providers.set_profiles([novelai_profile]);
    await flushPromises();

    expect(document.querySelector('button[aria-label="More actions"]')).not.toBeNull();
  });

  it("removes a deleted slot from the chat at once and puts it back on Undo", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const { host, pinia } = mount_layer({ with_pinia: true });
    await flushPromises();
    const stored = () =>
      (host.read_swipe_record({ chat_id: "chat-1", message_id: 3, swipe_id: 0 }) ??
        null) as SwipeIllustrations | null;

    document.querySelector<HTMLButtonElement>('[data-testid="slot-delete"]')?.click();
    await flushPromises();
    expect(document.querySelector("[data-tc-slot-card]")).toBeNull();
    expect(stored()?.slots ?? []).toEqual([]);

    const toasts = useToastStore(pinia ?? undefined);
    expect(toasts.visible_toasts.length).toBe(1);
    await toasts.visible_toasts[0]?.action?.on_click();
    await flushPromises();
    expect(document.querySelector("[data-tc-slot-card]")).not.toBeNull();
    expect(stored()?.slots).toMatchObject([{ slot_id: "slot_0001", image_ids: [IMAGE_ID] }]);
  });

  it("submits once when the redraw button is tapped twice", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const generate = vi
      .spyOn(IllustrationService.prototype, "generate")
      .mockReturnValue(new Promise<never>(() => undefined));
    mount_layer({
      slot: { ...SLOT, image_ids: [], active_image_id: null, last_error: "rate_limited" },
    });
    await flushPromises();

    const retry = document.querySelector<HTMLButtonElement>('[data-testid="slot-retry"]');
    retry?.click();
    retry?.click();
    await flushPromises();

    expect(generate).toHaveBeenCalledTimes(1);
  });

  it("keeps the inpaint dialog and its mask when the submission fails", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(() => Promise.resolve({ width: 64, height: 64, close: vi.fn() })),
    );
    vi.spyOn(IllustrationService.prototype, "edit").mockRejectedValue(new Error("offline"));
    const { wrapper } = mount_layer({ edits: true });
    await flushPromises();
    wrapper.findComponent(SlotCard).vm.$emit("quick-edit", "inpaint", IMAGE_ID);
    await flushPromises();
    const dialog = wrapper.findComponent(InpaintDialog);
    dialog.vm.$emit("submit", {
      mask: new Uint8ClampedArray(64 * 64),
      positivePrompt: "1girl",
      negativePrompt: "",
      denoiseStrength: 0.6,
    });
    await vi.waitFor(() => expect(dialog.props("error")).not.toBeNull());

    expect(wrapper.findComponent(InpaintDialog).exists()).toBe(true);
    expect(dialog.props("pending")).toBe(false);
  });

  it("offers quick edits with Ark UI tabs, 7 Director tools, and 24 emotions, and queues upscale", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const without = mount_layer();
    await flushPromises();
    expect(document.querySelector('button[aria-label="More actions"]')).toBeNull();
    without.wrapper.unmount();

    vi.stubGlobal(
      "createImageBitmap",
      vi.fn(() => Promise.resolve({ width: 832, height: 1216, close: vi.fn() })),
    );
    const { submit } = mount_layer({ edits: true });
    await flushPromises();
    document.querySelector<HTMLButtonElement>('button[aria-label="More actions"]')?.click();
    await flushPromises();
    const director_item = [...document.querySelectorAll('[role="menuitem"]')].find(
      (button) => button.textContent?.trim() === "Director tools",
    ) as HTMLButtonElement | undefined;
    director_item?.click();
    await flushPromises();

    // Verify side-by-side aligned cards and all 7 Director tools + 24 emotions.
    const grid = document.querySelector('[role="dialog"] .iw-grid-asymmetric');
    expect(grid?.querySelectorAll(":scope > .iw-card").length).toBe(2);
    const tool_buttons = document.querySelectorAll(
      '[data-testid="director-tool-grid"] [role="radio"]',
    );
    expect(tool_buttons.length).toBe(7);

    const emotion_tool = [...tool_buttons].find(
      (btn) => btn.textContent?.trim() === "Change emotion",
    ) as HTMLButtonElement | undefined;
    emotion_tool?.click();
    await flushPromises();
    expect(document.querySelectorAll('[data-testid="director-emotion-grid"] button').length).toBe(
      24,
    );

    // Switch via Ark UI AppTabs to Upscale and submit.
    const upscale_tab = [...document.querySelectorAll('[role="dialog"] [role="tab"]')].find(
      (tab) => tab.textContent?.trim() === "Upscale",
    ) as HTMLButtonElement | undefined;
    upscale_tab?.click();
    await flushPromises();

    const confirm = [...document.querySelectorAll('[role="dialog"] button')].find(
      (button) => button.textContent?.trim() === "Generate",
    ) as HTMLButtonElement | undefined;
    confirm?.click();

    await vi.waitFor(() => {
      expect(submit).toHaveBeenCalledWith({ provider_id: "sd_webui", prompt: "upscale" });
    });
  });

  it("renders a clear error state with Retry and Edit prompt actions on failed slots", async () => {
    const failed_slot: IllustrationSlot = {
      ...SLOT,
      image_ids: [],
      active_image_id: null,
      last_error: "rate_limited",
    };
    const generate_spy = vi.spyOn(IllustrationService.prototype, "generate").mockResolvedValue();
    mount_layer({ slot: failed_slot });
    await flushPromises();

    expect(document.querySelector('[data-testid="slot-error"]')).not.toBeNull();
    expect(document.querySelector('[data-testid="slot-error-edit"]')).not.toBeNull();
    document.querySelector<HTMLButtonElement>('[data-testid="slot-retry"]')?.click();
    await flushPromises();

    expect(generate_spy).toHaveBeenCalledTimes(1);
  });

  it("does not submit a slot again after a later slot in the same confirm failed", async () => {
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:slot-image");
    const second = {
      ...SLOT,
      slot_id: "slot_0002",
      scene: "a cat",
      image_ids: [],
      active_image_id: null,
    };
    vi.spyOn(IllustrationService.prototype, "analyze").mockResolvedValue({
      schema_version: 2,
      slots: [{ ...SLOT, image_ids: [], active_image_id: null }, second],
    });
    const generate = vi
      .spyOn(IllustrationService.prototype, "generate")
      .mockResolvedValueOnce()
      .mockRejectedValueOnce(new Error("upstream 502"))
      .mockResolvedValue();
    mount_layer();
    await flushPromises();
    document.querySelector<HTMLElement>(".extraMesButtons [data-tc-illustrate]")?.click();
    await flushPromises();
    const confirm = (): HTMLButtonElement | undefined =>
      [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((button) =>
        button.textContent?.trim().startsWith("Generate"),
      );

    confirm()?.click();
    await flushPromises();
    expect(document.body.textContent).toContain("Submitted 1 of 2");
    confirm()?.click();
    await flushPromises();

    expect(generate.mock.calls.map((call) => call[1])).toEqual([
      "slot_0001",
      "slot_0002",
      "slot_0002",
    ]);
  });
});
