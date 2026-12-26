import {
  ComfyUiRequestSchema,
  GoogleImageRequestSchema,
  OpenAiImageRequestSchema,
  SdWebuiRequestSchema,
} from "@tavern-canvas/contracts";
import { describe, expect, it } from "vitest";

import { read_mapped_workflow, WorkflowMappingError } from "../comfyui/workflow_mapping.js";
import {
  build_provider_request,
  ComfyUiWorkflowMissingError,
  map_size_to_google_aspect_ratio,
  map_size_to_openai_size,
  type GenerationDraftInput,
} from "./build_generation_request.js";

const REQUEST_ID = "22222222-2222-4222-8222-222222222222";
const WORKFLOW_ID = "11111111-1111-4111-8111-111111111111";
const ANCHOR = "a".repeat(64);

function workflow(negative: boolean): string {
  return JSON.stringify({
    "1": { class_type: "CLIPTextEncode", inputs: { text: "a cat" } },
    "2": { class_type: "CLIPTextEncode", inputs: { text: "blurry" } },
    "3": { class_type: "EmptyLatentImage", inputs: { width: 832, height: 1216, batch_size: 1 } },
    "4": {
      class_type: "KSampler",
      inputs: {
        seed: 7,
        steps: 8,
        model: ["6", 0],
        positive: ["1", 0],
        negative: negative ? ["2", 0] : ["1", 0],
        latent_image: ["3", 0],
      },
    },
    "5": { class_type: "SaveImage", inputs: { images: ["4", 0] } },
    "6": { class_type: "UNETLoader", inputs: { unet_name: "anima.safetensors" } },
  });
}

function draft(workflow_json: string): GenerationDraftInput {
  return {
    provider_id: "comfyui",
    positive_prompt: "1girl, park",
    negative_prompt: "lowres",
    image_count: 2,
    references: [],
    comfyui: {
      workflow_id: WORKFLOW_ID,
      mapped: read_mapped_workflow({ workflow_json }),
      defaults: { steps: 12, loras: [{ lora_name: "style.safetensors", strength: 0.8 }] },
    },
  };
}

describe("build_provider_request for ComfyUI", () => {
  it("sends the prompts, a seed, the workflow's canvas and the profile's defaults", () => {
    const request = build_provider_request(draft(workflow(true)), REQUEST_ID, ANCHOR);

    expect(ComfyUiRequestSchema.parse(request)).toEqual(request);
    expect(request).toMatchObject({
      provider_id: "comfyui",
      prompt: "1girl, park",
      negative_prompt: "lowres",
      output_count: 2,
      workflow_id: WORKFLOW_ID,
      placeholder_values: { width: 832, height: 1216, steps: 12 },
      output_node_ids: ["5"],
      loras: [{ lora_name: "style.safetensors", strength: 0.8 }],
    });
    expect("seed" in request && Number.isInteger(request.seed)).toBe(true);
  });

  it("leaves the negative prompt out when the workflow maps none", () => {
    const input = draft(workflow(true));
    const mapped = input.comfyui?.mapped;
    if (mapped === undefined) {
      throw new Error("draft has no workflow");
    }
    const { negative_prompt: _unmapped, ...inputs } = mapped.mapping.inputs;
    const request = build_provider_request(
      {
        ...input,
        comfyui: {
          workflow_id: WORKFLOW_ID,
          defaults: {},
          mapped: { ...mapped, mapping: { ...mapped.mapping, inputs } },
        },
      },
      REQUEST_ID,
      ANCHOR,
    );

    expect("negative_prompt" in request).toBe(false);
  });

  it("names the missing workflow of a profile that has none", () => {
    const { comfyui: _none, ...without_workflow } = draft(workflow(true));

    expect(() => build_provider_request(without_workflow, REQUEST_ID, ANCHOR)).toThrowError(
      ComfyUiWorkflowMissingError,
    );
  });

  it("names what a workflow without an image output still has to map", () => {
    const input = draft(
      JSON.stringify({ "1": { class_type: "CLIPTextEncode", inputs: { text: "a cat" } } }),
    );

    expect(() => build_provider_request(input, REQUEST_ID, ANCHOR)).toThrowError(
      WorkflowMappingError,
    );
  });
});

describe("build_provider_request for SD WebUI, OpenAI Image, and Google Image", () => {
  it("reads sd_webui_defaults instead of hardcoding 512x512 / euler_a / 20 steps", () => {
    const request = build_provider_request(
      {
        provider_id: "sd_webui",
        positive_prompt: "1girl, sunset",
        negative_prompt: "lowres",
        image_count: 1,
        references: [],
        sd_webui_defaults: {
          vae_id: "sdxl_vae.safetensors",
          sampler: "DPM++ 2M",
          scheduler: "Karras",
          steps: 28,
          cfg_scale: 5.5,
          width: 832,
          height: 1216,
          denoise_strength: 0.7,
          hires_fix: {
            upscaler_id: "R-ESRGAN 4x+ Anime6B",
            scale: 1.5,
            denoise_strength: 0.45,
            steps: 14,
          },
          lora_tokens: [{ lora_id: "detail_v2", weight: 0.7 }],
        },
      },
      REQUEST_ID,
      ANCHOR,
    );

    expect(SdWebuiRequestSchema.parse(request)).toEqual(request);
    expect(request).toMatchObject({
      provider_id: "sd_webui",
      width: 832,
      height: 1216,
      steps: 28,
      cfg_scale: 5.5,
      sampler: "DPM++ 2M",
      scheduler: "Karras",
      vae_id: "sdxl_vae.safetensors",
      hires_fix: {
        upscaler_id: "R-ESRGAN 4x+ Anime6B",
        scale: 1.5,
        denoise_strength: 0.45,
        steps: 14,
      },
      lora_tokens: [{ lora_id: "detail_v2", weight: 0.7 }],
    });
  });

  it("preserves arbitrary OpenAI custom model IDs and maps size_sets to OpenAI sizes", () => {
    expect(map_size_to_openai_size({ width: 1216, height: 832 })).toBe("1536x1024");
    expect(map_size_to_openai_size({ width: 832, height: 1216 })).toBe("1024x1536");
    expect(map_size_to_openai_size({ width: 1024, height: 1024 })).toBe("1024x1024");

    const request = build_provider_request(
      {
        provider_id: "openai_image",
        positive_prompt: "a watercolor harbor",
        negative_prompt: "",
        image_count: 1,
        references: [],
        model_id: "gpt-image-2-custom-preview",
        size: { width: 1216, height: 832 },
        openai_defaults: {
          quality: "high",
          background: "transparent",
          output_format: "webp",
          compression: 90,
        },
      },
      REQUEST_ID,
      ANCHOR,
    );

    expect(OpenAiImageRequestSchema.parse(request)).toEqual(request);
    expect(request).toMatchObject({
      provider_id: "openai_image",
      model_id: "gpt-image-2-custom-preview",
      size: "1536x1024",
      quality: "high",
      background: "transparent",
      output_format: "webp",
      compression: 90,
    });
  });

  it("preserves arbitrary Google custom model IDs and maps size_sets to aspect ratios", () => {
    expect(map_size_to_google_aspect_ratio({ width: 1216, height: 832 })).toBe("3:2");
    expect(map_size_to_google_aspect_ratio({ width: 832, height: 1216 })).toBe("2:3");
    expect(map_size_to_google_aspect_ratio({ width: 1920, height: 1080 })).toBe("16:9");

    const request = build_provider_request(
      {
        provider_id: "google_image",
        positive_prompt: "mountain sunrise",
        negative_prompt: "",
        image_count: 2,
        references: [],
        model_id: "imagen-4.0-custom-ultra",
        size: { width: 832, height: 1216 },
        google_defaults: {
          image_size: "2K",
          output_mime_type: "image/webp",
        },
      },
      REQUEST_ID,
      ANCHOR,
    );

    expect(GoogleImageRequestSchema.parse(request)).toEqual(request);
    expect(request).toMatchObject({
      provider_id: "google_image",
      model_id: "imagen-4.0-custom-ultra",
      aspect_ratio: "2:3",
      image_size: "2K",
      output_mime_type: "image/webp",
      output_count: 2,
    });
  });
});
