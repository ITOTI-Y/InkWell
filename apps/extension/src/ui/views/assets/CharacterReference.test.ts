import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { createI18n } from "vue-i18n";

import { en_messages } from "../../../i18n/locales/en.js";
import { REFERENCE_IMAGE_KEY, type ReferenceImagePort } from "../../contracts/portal_keys.js";
import CharacterReference from "./CharacterReference.vue";

vi.mock("./reference_image.js", () => ({
  read_reference_image: () => Promise.resolve("data:image/jpeg;base64,AAAA"),
}));

function mount_reference(
  generator: ReferenceImagePort | null,
  overrides: Partial<{
    image: string | null;
    send: boolean;
    mode: "vibe" | "img2img" | "precise";
  }> = {},
) {
  const i18n = createI18n({ legacy: false, locale: "en", messages: { en: en_messages } });
  return mount(CharacterReference, {
    props: {
      image: overrides.image ?? null,
      send: overrides.send ?? false,
      mode: overrides.mode ?? "vibe",
      defaultPrompt: { positive_prompt: "1girl, solo, pink hair", negative_prompt: "pointy ears" },
    },
    global: { plugins: [i18n], provide: { [REFERENCE_IMAGE_KEY as symbol]: generator } },
  });
}

describe("CharacterReference", () => {
  it("generates a reference from the edited default prompt and offers it as the image", async () => {
    const generate = vi.fn(() => Promise.resolve(new Blob([new Uint8Array([1])])));
    const wrapper = mount_reference({ generate, read_outfit: vi.fn(), read_character: vi.fn() });

    await wrapper.get('[data-testid="character-reference-generate"]').trigger("click");
    const [positive, negative] = wrapper.findAll("textarea");
    expect(positive?.element.value).toBe("1girl, solo, pink hair");
    expect(negative?.element.value).toBe("pointy ears");
    await positive?.setValue("1girl, solo, pink hair, smile");
    await wrapper.get('[data-testid="character-reference-submit"]').trigger("click");
    await flushPromises();

    expect(generate).toHaveBeenCalledWith({
      positive_prompt: "1girl, solo, pink hair, smile",
      negative_prompt: "pointy ears",
    });
    expect(wrapper.emitted("update:image")).toEqual([["data:image/jpeg;base64,AAAA"]]);
    expect(wrapper.emitted("generated")).toEqual([["data:image/jpeg;base64,AAAA"]]);
    expect(wrapper.find("textarea").exists()).toBe(false);
  });

  it("reports an uploaded file as the image and as an upload", async () => {
    const wrapper = mount_reference(null);
    const input = wrapper.get<HTMLInputElement>('[data-testid="character-reference-input"]');
    const file = new File([new Uint8Array([1])], "kaede.png", { type: "image/png" });
    Object.defineProperty(input.element, "files", { value: [file], configurable: true });
    await input.trigger("change");
    await flushPromises();

    expect(wrapper.emitted("update:image")).toEqual([["data:image/jpeg;base64,AAAA"]]);
    expect(wrapper.emitted("uploaded")).toEqual([["data:image/jpeg;base64,AAAA"]]);
  });

  it("offers only uploading when no generator is available", () => {
    const wrapper = mount_reference(null);
    expect(wrapper.find('[data-testid="character-reference-generate"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("Upload image");
  });

  it("emits read-character when clicking the read from image button", async () => {
    const wrapper = mount_reference(
      { generate: vi.fn(), read_outfit: vi.fn(), read_character: vi.fn() },
      { image: "data:image/jpeg;base64,AAAA", send: true, mode: "vibe" },
    );
    await wrapper.get('[data-testid="character-reference-read"]').trigger("click");
    expect(wrapper.emitted("read-character")).toEqual([["data:image/jpeg;base64,AAAA"]]);
  });

  it("renders mode-specific strength sliders for vibe, img2img, and precise modes", () => {
    const vibe = mount_reference(null, {
      image: "data:image/jpeg;base64,AAAA",
      send: true,
      mode: "vibe",
    });
    expect(vibe.text()).toContain("Vibe reference strength");
    expect(vibe.text()).toContain("Information extracted");

    const img2img = mount_reference(null, {
      image: "data:image/jpeg;base64,AAAA",
      send: true,
      mode: "img2img",
    });
    expect(img2img.text()).toContain("Image to image strength");
    expect(img2img.text()).toContain("Additional noise");

    const precise = mount_reference(null, {
      image: "data:image/jpeg;base64,AAAA",
      send: true,
      mode: "precise",
    });
    expect(precise.text()).toContain("Reference fidelity");
    expect(precise.text()).toContain("Reference strength");
  });
});
