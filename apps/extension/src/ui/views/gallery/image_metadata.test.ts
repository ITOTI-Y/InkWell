import { describe, expect, it } from "vitest";

import { extract_generation_parameters, image_media_type } from "./image_metadata.js";

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function png_with_text(keyword: string, text: string): Uint8Array {
  const data = new TextEncoder().encode(`${keyword}\0${text}`);
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, data.length);
  return Uint8Array.from([
    ...SIGNATURE,
    ...length,
    ...new TextEncoder().encode("tEXt"),
    ...data,
    0,
    0,
    0,
    0,
  ]);
}

describe("extract_generation_parameters", () => {
  it("reads the positive prompt of a Stable Diffusion WebUI image without a negative prompt", () => {
    const bytes = png_with_text(
      "parameters",
      "1girl, harbor\nsunset\nSteps: 28, Sampler: Euler a, Seed: 42",
    );

    expect(extract_generation_parameters(bytes)).toMatchObject({
      source: "sd_webui",
      positive_prompt: "1girl, harbor\nsunset",
      negative_prompt: null,
      seed: "42",
    });
  });
});

describe("image_media_type", () => {
  it("goes by the file's signature and rejects other files", () => {
    expect(image_media_type(Uint8Array.from(SIGNATURE))).toBe("image/png");
    expect(image_media_type(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(image_media_type(new TextEncoder().encode("RIFF0000WEBP"))).toBe("image/webp");
    expect(image_media_type(new TextEncoder().encode("GIF89a"))).toBeNull();
  });
});
