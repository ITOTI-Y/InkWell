import {
  SwipeIllustrationsSchema,
  type IllustrationSlot,
  type ImageGenerationRequest,
  type ImageSize,
  type RequestId,
  type SwipeIllustrations,
  type Wearing,
} from "@tavern-canvas/contracts";
import type { GenerationJobSnapshot } from "@tavern-canvas/core";

import type {
  HostAdapter,
  HostGenerationEvent,
  HostPreambleMessage,
  HostSwipeLocation,
  InlineStructureStatus,
} from "../../host/index.js";
import type { CreationScene } from "../creation/creation_record.js";
import type { CharacterTags } from "../wardrobe/character_from_image.js";
import type { OutfitTags } from "../wardrobe/outfit_from_image.js";
import type { PendingWardrobeUpdate, WardrobeService } from "../wardrobe/wardrobe_service.js";
import { AnalysisParseError, AnalysisStoppedError } from "./analysis_error.js";
import { history_before, viewer_name } from "./analysis_requests.js";
import {
  AnalysisRunner,
  type AnalysisRunnerSettings,
  type PromptContextSnapshot,
  type StripMessagesResult,
} from "./analysis_runner.js";
import type { ComfyUiCharacterPromptMode } from "./character_prompts.js";
import { INLINE_FIELD, INLINE_MACRO, INLINE_STRUCTURE_ID } from "./inline_analysis.js";
import type { SlotLibrary } from "./library_match.js";
import { proposal_slots } from "./proposal_slots.js";
import {
  SingleImageRunner,
  with_character_prompts,
  type SingleImageJobPort,
} from "./single_image_runner.js";
import type { SlotEdit } from "./slot_edits.js";
import {
  insert_markers,
  paragraph_index_of,
  remove_slot_marker,
  split_paragraphs,
  type Paragraph,
} from "./slot_markers.js";
import type { StructuredAttemptLog } from "./structured_output.js";
import type {
  OpeningRequestOptions,
  SlotGenerationInput,
  StructuredRequest,
} from "./structured_types.js";
import { guidance_lines } from "./user_guidance.js";
import { CodedError, failure_code } from "../failure.js";

export type { SlotGenerationInput } from "./structured_types.js";
export type SlotPromptContext = PromptContextSnapshot;
export type IllustrationJobPort = SingleImageJobPort;

function with_size(size: ImageSize | undefined): { readonly size?: ImageSize } {
  return size === undefined ? {} : { size: { width: size.width, height: size.height } };
}

export interface IllustrationServiceDeps {
  readonly host: HostAdapter;
  /** Records which mode each structured request used, for the diagnostics timeline. */
  readonly on_attempt?: StructuredAttemptLog;
  readonly settings: () => AnalysisRunnerSettings;
  readonly auto_generation_enabled: () => boolean;
  readonly prompt_context: (chat_id: string | null) => Promise<SlotPromptContext>;
  readonly wardrobe: WardrobeService;
  /** Builds the request the active provider profile would receive for these prompts. */
  readonly build_request: (input: SlotGenerationInput) => Promise<ImageGenerationRequest>;
  /** Builds a quick-edit request for the active profile; throws when its provider cannot edit. */
  readonly build_edit_request: (edit: SlotEdit) => Promise<ImageGenerationRequest>;
  /** Whether the active provider profile supports quick edits. */
  readonly edits_available: () => boolean;
  /** Optional ComfyUI character prompt mode reader for active profile. */
  readonly comfyui_character_prompt_mode?: () => Promise<ComfyUiCharacterPromptMode>;
  /** Reads back the custom analysis API's key; throws when none is stored or the host refuses. */
  readonly resolve_analysis_key: () => Promise<string>;
  /** Queues the request and returns its request id. */
  readonly submit: (request: ImageGenerationRequest) => Promise<RequestId>;
  readonly jobs: IllustrationJobPort;
  readonly new_slot_id: () => string;
  readonly new_generation_id: () => string;
  readonly wait: (milliseconds: number) => Promise<void>;
  /** Optional shared standalone runners (created internally when omitted). */
  readonly analysis_runner?: AnalysisRunner;
  readonly single_image_runner?: SingleImageRunner;
}

export type IllustrationEvent =
  | { readonly type: "slots_changed"; readonly location: HostSwipeLocation }
  | { readonly type: "analysis_started"; readonly location: HostSwipeLocation }
  | {
      readonly type: "analysis_failed";
      readonly location: HostSwipeLocation;
      readonly message: string;
      readonly excerpt: string | null;
    }
  | { readonly type: "analysis_cancelled"; readonly location: HostSwipeLocation }
  | {
      readonly type: "wardrobe_failed";
      readonly location: HostSwipeLocation;
      readonly message: string;
    }
  | { readonly type: "wardrobe_updated"; readonly location: HostSwipeLocation };

/** The active swipe's text changed between reading it and writing the markers. */
export class MessageChangedError extends CodedError {
  constructor(message_id: number) {
    super("message_changed", `Message ${String(message_id)} changed while it was being analyzed`);
    this.name = "MessageChangedError";
  }
}

interface PendingSlotJob {
  readonly location: HostSwipeLocation;
  readonly slot_id: string;
}

/** Generation types that produce a fresh assistant reply worth illustrating. */
const ILLUSTRATED_GENERATION_TYPES: ReadonlySet<string> = new Set([
  "normal",
  "swipe",
  "regenerate",
  "continue",
]);

export class IllustrationService {
  readonly #deps: IllustrationServiceDeps;
  readonly #analysis_runner: AnalysisRunner;
  readonly #single_image_runner: SingleImageRunner;
  readonly #pending = new Map<string, PendingSlotJob>();
  readonly #listeners = new Set<(event: IllustrationEvent) => void>();
  readonly #analyzing = new Map<string, AbortController>();
  #last_generation_type: string | null = null;
  #unsubscribes: (() => void)[] = [];

  constructor(deps: IllustrationServiceDeps) {
    this.#deps = deps;
    this.#analysis_runner =
      deps.analysis_runner ??
      new AnalysisRunner({
        host: deps.host,
        settings: deps.settings,
        prompt_context: deps.prompt_context,
        resolve_analysis_key: deps.resolve_analysis_key,
        new_slot_id: deps.new_slot_id,
        new_generation_id: deps.new_generation_id,
        wait: deps.wait,
        ...(deps.on_attempt === undefined ? {} : { on_attempt: deps.on_attempt }),
      });
    this.#single_image_runner =
      deps.single_image_runner ??
      new SingleImageRunner({
        build_request: deps.build_request,
        submit: deps.submit,
        jobs: deps.jobs,
        ...(deps.comfyui_character_prompt_mode === undefined
          ? {}
          : { comfyui_character_prompt_mode: deps.comfyui_character_prompt_mode }),
      });
  }

  get analysis_runner(): AnalysisRunner {
    return this.#analysis_runner;
  }

  get single_image_runner(): SingleImageRunner {
    return this.#single_image_runner;
  }

  start(): void {
    if (this.#unsubscribes.length > 0) {
      return;
    }
    this.#unsubscribes = [
      this.#deps.host.subscribe_generation((event) => {
        this.#handle_generation(event);
      }),
      this.#deps.jobs.subscribe((job) => {
        void this.#handle_job(job);
      }),
      this.#deps.host.provide_inline_request(INLINE_MACRO, async (generation_type) => {
        try {
          await this.sync_inline_structure();
          return await this.inline_request(generation_type);
        } catch {
          return "";
        }
      }),
    ];
    void this.sync_inline_structure().catch(() => {});
  }

  sync_inline_structure(): Promise<InlineStructureStatus> {
    return this.#deps.host.sync_inline_structure(this.#deps.settings().inline_analysis, {
      structure_id: INLINE_STRUCTURE_ID,
      field: INLINE_FIELD,
      macro: INLINE_MACRO,
    });
  }

  stop(): void {
    for (const unsubscribe of this.#unsubscribes.splice(0)) {
      unsubscribe();
    }
  }

  subscribe(listener: (event: IllustrationEvent) => void): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  read(location: HostSwipeLocation): SwipeIllustrations | null {
    const parsed = SwipeIllustrationsSchema.safeParse(this.#deps.host.read_swipe_record(location));
    return parsed.success ? parsed.data : null;
  }

  is_pending(request_id: string): boolean {
    return this.#pending.has(request_id);
  }

  source_of(request_id: string): HostSwipeLocation | null {
    return this.#pending.get(request_id)?.location ?? null;
  }

  active_location(message_id: number): Promise<HostSwipeLocation> {
    const chat_id = this.#deps.host.get_active_chat_id();
    const swipe_id = chat_id === null ? null : this.#deps.host.get_active_swipe_id(message_id);
    if (chat_id === null || swipe_id === null) {
      return Promise.reject(
        new CodedError(
          "message_unavailable",
          `Message ${String(message_id)} is not in the active chat`,
        ),
      );
    }
    return Promise.resolve({ chat_id, message_id, swipe_id });
  }

  async analyze(message_id: number): Promise<SwipeIllustrations> {
    const chat = await this.#deps.host.get_active_chat();
    const message = chat.messages.find((candidate) => candidate.message_id === message_id);
    if (message?.role !== "assistant") {
      throw new CodedError(
        "not_assistant_reply",
        `Message ${String(message_id)} is not an assistant reply`,
      );
    }
    const location = { chat_id: chat.chat_id, message_id, swipe_id: message.active_swipe_id };
    const existing = this.read(location);
    if (existing !== null) {
      return existing;
    }
    return this.#while_analyzing(location, async (signal) => {
      this.#emit({ type: "analysis_started", location });
      try {
        const record = await this.#analyze_text(
          location,
          message.swipes[location.swipe_id]?.content ?? "",
          signal,
        );
        this.#emit({ type: "slots_changed", location });
        return record;
      } catch (error) {
        if (error instanceof AnalysisStoppedError && error.reason === "cancelled") {
          this.#emit({ type: "analysis_cancelled", location });
          throw error;
        }
        this.#emit({
          type: "analysis_failed",
          location,
          message: failure_code(error),
          excerpt: error instanceof AnalysisParseError ? error.excerpt : null,
        });
        throw error;
      }
    });
  }

  /** One analysis per reply at a time: each writes markers into the text the others were read from. */
  async #while_analyzing<T>(
    location: HostSwipeLocation,
    run: (signal: AbortSignal) => Promise<T>,
  ): Promise<T> {
    const key = `${location.chat_id}:${String(location.message_id)}:${String(location.swipe_id)}`;
    if (this.#analyzing.has(key)) {
      throw new CodedError(
        "already_analyzing",
        `Message ${String(location.message_id)} is already being analyzed`,
      );
    }
    const controller = new AbortController();
    this.#analyzing.set(key, controller);
    try {
      return await run(controller.signal);
    } finally {
      this.#analyzing.delete(key);
    }
  }

  cancel_analysis(message_id: number): void {
    for (const [key, controller] of this.#analyzing) {
      if (key.split(":").at(-2) === String(message_id)) {
        controller.abort();
      }
    }
  }

  async illustrate(message_id: number): Promise<void> {
    const record = await this.analyze(message_id);
    if (record.slots.length > 0) {
      await this.generate_missing(await this.active_location(message_id));
    }
  }

  auto_generation_enabled(): boolean {
    return this.#deps.auto_generation_enabled();
  }

  async #analyze_text(
    location: HostSwipeLocation,
    text: string,
    signal: AbortSignal,
  ): Promise<SwipeIllustrations> {
    const paragraphs = split_paragraphs(text);
    const settings = this.#deps.settings();
    const record: SwipeIllustrations = { schema_version: 2, slots: [] };
    if (paragraphs.length > 0) {
      const chat = await this.#deps.host.get_active_chat();
      const history = history_before(chat, location.message_id, settings.max_chat_history);
      const pending =
        this.#deps.wardrobe.read(location) === null
          ? await this.#deps.wardrobe.prepare_update(location, true)
          : null;
      const context = await this.#deps.prompt_context(location.chat_id);
      const { build_analysis_input } = await import("./analysis_prompts.js");
      const {
        analysis_json_schema,
        combined_analysis_json_schema,
        COMBINED_REPLY_FORMAT,
        COMBINED_TOOLS_FORMAT,
        ILLUSTRATIONS_TOOL,
        parse_analysis_output,
        WARDROBE_TOOL,
        wardrobe_reply_of,
      } = await import("./analysis.js");
      const { active_sizes } = await import("./size_choice.js");
      const sizes = active_sizes(settings, location.chat_id);
      const analysis_input = build_analysis_input(
        paragraphs,
        settings.max_images_per_message,
        context.library,
        settings.analysis_guidance,
        viewer_name(chat),
        sizes,
      );
      const parse_proposals = (raw: string) =>
        parse_analysis_output(raw, paragraphs.length, settings.max_images_per_message, sizes);
      const { proposals, wardrobe_reply } = await this.#analysis_runner.request(
        text,
        pending === null
          ? {
              user_input: analysis_input,
              history,
              json_schema: analysis_json_schema(sizes),
              parse: (raw) => ({ proposals: parse_proposals(raw), wardrobe_reply: null }),
            }
          : {
              user_input: [
                analysis_input,
                "",
                pending.input,
                ...guidance_lines(settings.wardrobe_guidance),
                "",
                COMBINED_REPLY_FORMAT,
              ].join("\n"),
              history,
              json_schema: combined_analysis_json_schema(
                pending.json_schema,
                analysis_json_schema(sizes),
              ),
              parse: (raw) => ({
                proposals: parse_proposals(raw),
                wardrobe_reply: wardrobe_reply_of(raw),
              }),
              tools: {
                tools: [
                  {
                    name: ILLUSTRATIONS_TOOL,
                    description: "Submit the pictures chosen for this reply.",
                    parameters: analysis_json_schema(sizes).value,
                  },
                  {
                    name: WARDROBE_TOOL,
                    description: "Submit the wardrobe update.",
                    parameters: pending.json_schema.value,
                  },
                ],
                choice: "required",
                user_input: [
                  analysis_input,
                  "",
                  pending.input,
                  ...guidance_lines(settings.wardrobe_guidance),
                  "",
                  COMBINED_TOOLS_FORMAT,
                ].join("\n"),
                parse: (calls, content) => {
                  const pictures = calls.find((call) => call.name === ILLUSTRATIONS_TOOL);
                  const wardrobe = calls.find((call) => call.name === WARDROBE_TOOL);
                  return {
                    proposals: parse_proposals(pictures?.arguments ?? content),
                    wardrobe_reply:
                      wardrobe?.arguments ??
                      (pictures === undefined ? wardrobe_reply_of(content) : null),
                  };
                },
              },
            },
        signal,
        { template_key: "analysis" },
      );
      const snapshot =
        pending === null
          ? await this.#wardrobe_snapshot(location)
          : await this.#apply_wardrobe(location, pending, wardrobe_reply);
      record.slots.push(
        ...proposal_slots(paragraphs, proposals, context, snapshot, this.#deps.new_slot_id),
      );
    }
    await this.#write_record(location, text, record);
    return record;
  }

  async #write_record(
    location: HostSwipeLocation,
    text: string,
    record: SwipeIllustrations,
  ): Promise<void> {
    await this.#deps.host.write_swipe_record(location, record);
    if (record.slots.length > 0) {
      const marked = insert_markers(
        text,
        record.slots.map((slot) => ({ paragraph: slot.paragraph, slot_id: slot.slot_id })),
      );
      if (!(await this.#deps.host.replace_message_text(location.message_id, text, marked))) {
        await this.#deps.host.write_swipe_record(location, null);
        throw new MessageChangedError(location.message_id);
      }
    }
  }

  async #swipe_text(location: HostSwipeLocation): Promise<string> {
    const chat = await this.#deps.host.get_active_chat();
    const message = chat.messages.find((candidate) => candidate.message_id === location.message_id);
    if (chat.chat_id !== location.chat_id || message?.active_swipe_id !== location.swipe_id) {
      throw new MessageChangedError(location.message_id);
    }
    return message.swipes[location.swipe_id]?.content ?? "";
  }

  async paragraph_index_of(message_id: number, rendered: string): Promise<number | null> {
    const location = await this.active_location(message_id);
    return paragraph_index_of(split_paragraphs(await this.#swipe_text(location)), rendered);
  }

  async illustrate_paragraph(message_id: number, paragraph: number): Promise<string> {
    const location = await this.active_location(message_id);
    const existing = this.read(location)?.slots.find((slot) => slot.paragraph === paragraph);
    if (existing?.pending_request_ids.some((request_id) => this.#pending.has(request_id))) {
      throw new CodedError(
        "already_generating",
        `Paragraph ${String(paragraph)} of message ${String(message_id)} is already being drawn`,
      );
    }
    const slot = existing ?? (await this.add_paragraphs(location, [paragraph]))[0];
    if (slot === undefined) {
      throw new CodedError(
        "message_changed",
        `Message ${String(message_id)} has no paragraph ${String(paragraph)}`,
      );
    }
    await this.generate(location, slot.slot_id);
    return slot.slot_id;
  }

  async open_paragraphs(location: HostSwipeLocation): Promise<readonly Paragraph[]> {
    const taken = new Set(this.read(location)?.slots.map((slot) => slot.paragraph) ?? []);
    return split_paragraphs(await this.#swipe_text(location)).filter(
      (paragraph) => !taken.has(paragraph.index),
    );
  }

  add_paragraphs(
    location: HostSwipeLocation,
    chosen: readonly number[],
  ): Promise<readonly IllustrationSlot[]> {
    return this.#while_analyzing(location, (signal) =>
      this.#add_paragraphs(location, chosen, signal),
    );
  }

  async #add_paragraphs(
    location: HostSwipeLocation,
    chosen: readonly number[],
    signal: AbortSignal,
  ): Promise<readonly IllustrationSlot[]> {
    const text = await this.#swipe_text(location);
    const paragraphs = split_paragraphs(text);
    const taken = new Set(this.read(location)?.slots.map((slot) => slot.paragraph) ?? []);
    const wanted = [...new Set(chosen)]
      .filter((index) => index < paragraphs.length && !taken.has(index))
      .sort((left, right) => left - right);
    if (wanted.length === 0) {
      return [];
    }
    const settings = this.#deps.settings();
    const snapshot = await this.#wardrobe_snapshot(location);
    const context = await this.#deps.prompt_context(location.chat_id);
    const chat = await this.#deps.host.get_active_chat();
    const { build_chosen_paragraphs_input } = await import("./analysis_prompts.js");
    const { analysis_json_schema, parse_analysis_output } = await import("./analysis.js");
    const { active_sizes } = await import("./size_choice.js");
    const sizes = active_sizes(settings, location.chat_id);
    const proposals = await this.#analysis_runner.request(
      text,
      {
        user_input: build_chosen_paragraphs_input(
          paragraphs,
          wanted,
          context.library,
          settings.analysis_guidance,
          viewer_name(chat),
          sizes,
        ),
        history: history_before(chat, location.message_id, settings.max_chat_history),
        json_schema: analysis_json_schema(sizes),
        parse: (raw) => parse_analysis_output(raw, paragraphs.length, paragraphs.length, sizes),
      },
      signal,
      { template_key: "analysis" },
    );
    const by_paragraph = new Map(proposals.map((proposal) => [proposal.paragraph, proposal]));
    const slots = proposal_slots(
      paragraphs,
      wanted.map(
        (index) =>
          by_paragraph.get(index) ?? {
            paragraph: index,
            scene: (paragraphs[index]?.text ?? "").slice(0, 120),
            caption: "",
            tags: "",
            characters: [],
          },
      ),
      context,
      snapshot,
      this.#deps.new_slot_id,
    );
    // Pictures of the other slots may have finished while the model was answering.
    const previous = this.read(location);
    await this.#deps.host.write_swipe_record(location, {
      schema_version: 2,
      slots: [...(previous?.slots ?? []), ...slots],
    });
    const marked = insert_markers(
      text,
      slots.map((slot) => ({ paragraph: slot.paragraph, slot_id: slot.slot_id })),
    );
    if (!(await this.#deps.host.replace_message_text(location.message_id, text, marked))) {
      await this.#deps.host.write_swipe_record(location, previous);
      throw new MessageChangedError(location.message_id);
    }
    this.#emit({ type: "slots_changed", location });
    return slots;
  }

  /**
   * Removes one slot from the swipe record and strips its marker from the message text.
   * Returns the removed slot so callers can offer an Undo action via `restore_slot`.
   */
  async remove_slot(
    location: HostSwipeLocation,
    slot_id: string,
  ): Promise<IllustrationSlot | null> {
    const previous = this.read(location);
    const removed = previous?.slots.find((slot) => slot.slot_id === slot_id) ?? null;
    if (previous === null || removed === null) {
      return null;
    }
    const text = await this.#swipe_text(location);
    const next_record: SwipeIllustrations = {
      ...previous,
      slots: previous.slots.filter((slot) => slot.slot_id !== slot_id),
    };
    await this.#deps.host.write_swipe_record(location, next_record);
    const stripped = remove_slot_marker(text, slot_id);
    if (stripped !== text) {
      const replaced = await this.#deps.host.replace_message_text(
        location.message_id,
        text,
        stripped,
      );
      if (!replaced) {
        await this.#deps.host.write_swipe_record(location, previous);
        throw new MessageChangedError(location.message_id);
      }
    }
    this.#emit({ type: "slots_changed", location });
    return removed;
  }

  /** Re-inserts a previously removed slot and its paragraph marker, for Undo Toast recovery. */
  async restore_slot(location: HostSwipeLocation, slot: IllustrationSlot): Promise<void> {
    const text = await this.#swipe_text(location);
    const previous = this.read(location);
    const existing = previous?.slots ?? [];
    if (existing.some((candidate) => candidate.slot_id === slot.slot_id)) {
      return;
    }
    const marked = insert_markers(text, [{ paragraph: slot.paragraph, slot_id: slot.slot_id }]);
    const restored: IllustrationSlot = {
      ...slot,
      pending_request_ids: slot.pending_request_ids.filter((id) => this.#pending.has(id)),
    };
    const next_slots = [...existing, restored].sort(
      (left, right) => left.paragraph - right.paragraph,
    );
    await this.#deps.host.write_swipe_record(location, {
      schema_version: 2,
      slots: next_slots,
    });
    if (!(await this.#deps.host.replace_message_text(location.message_id, text, marked))) {
      await this.#deps.host.write_swipe_record(location, previous);
      throw new MessageChangedError(location.message_id);
    }
    this.#emit({ type: "slots_changed", location });
  }

  preview_request(
    location: HostSwipeLocation,
    slot_id: string,
    prompt?: SlotGenerationInput,
  ): Promise<ImageGenerationRequest> {
    const slot = this.#require_slot(location, slot_id);
    const source = prompt ?? slot;
    return this.#single_image_runner.build_slot_request({
      positive_prompt: source.positive_prompt,
      negative_prompt: source.negative_prompt,
      character_prompts: source.character_prompts,
      ...with_size(source.size),
    });
  }

  generate_image(input: SlotGenerationInput): Promise<string> {
    return this.#single_image_runner.generate_image(input);
  }

  plan_story(
    story: string,
    worldbooks: readonly string[],
    max_scenes?: number,
  ): Promise<CreationScene[]> {
    return this.#analysis_runner.plan_story(story, worldbooks, max_scenes);
  }

  request_opening<T>(
    request: StructuredRequest<T>,
    options: OpeningRequestOptions,
    signal: AbortSignal,
  ): Promise<T> {
    return this.#analysis_runner.request_opening(request, options, signal);
  }

  request_lean<T>(
    request: StructuredRequest<T>,
    preamble: readonly HostPreambleMessage[],
    signal: AbortSignal,
  ): Promise<T> {
    return this.#analysis_runner.request_lean(request, preamble, signal);
  }

  strip_messages(): Promise<StripMessagesResult> {
    return this.#analysis_runner.strip_messages();
  }

  plan_strip(from: number, to: number, max_panels: number): Promise<CreationScene[]> {
    return this.#analysis_runner.plan_strip(from, to, max_panels, (location) =>
      this.#wardrobe_snapshot(location),
    );
  }

  read_outfit(image: string, signal?: AbortSignal): Promise<OutfitTags> {
    return this.#analysis_runner.read_outfit(image, signal);
  }

  read_character(image: string, signal?: AbortSignal): Promise<CharacterTags> {
    return this.#analysis_runner.read_character(
      image,
      (tags) => this.#deps.wardrobe.check_character(tags),
      signal,
    );
  }

  async generate(
    location: HostSwipeLocation,
    slot_id: string,
    prompt?: SlotGenerationInput,
  ): Promise<void> {
    const slot = this.#require_slot(location, slot_id);
    const source = prompt ?? slot;
    const input: SlotGenerationInput = {
      positive_prompt: source.positive_prompt,
      negative_prompt: source.negative_prompt,
      character_prompts: source.character_prompts,
      ...with_size(source.size),
    };
    await this.#submit_for_slot(
      location,
      slot_id,
      () => this.#single_image_runner.build_slot_request(input),
      ({ size: _replaced, ...current }) => ({
        ...current,
        ...with_size(input.size),
        positive_prompt: input.positive_prompt,
        negative_prompt: input.negative_prompt,
        character_prompts: input.character_prompts.map((character) => ({
          name: character.name,
          prompt: character.prompt,
          negative_prompt: character.negative_prompt,
          ...(character.center === undefined
            ? {}
            : { center: { x: character.center.x, y: character.center.y } }),
        })),
      }),
    );
  }

  can_edit(): boolean {
    return this.#deps.edits_available();
  }

  preview_edit(
    edit: Exclude<SlotEdit, { readonly kind: "inpaint" }>,
  ): Promise<ImageGenerationRequest> {
    return this.#deps.build_edit_request(edit);
  }

  async edit(location: HostSwipeLocation, slot_id: string, edit: SlotEdit): Promise<void> {
    const slot = this.#require_slot(location, slot_id);
    const characters =
      edit.kind === "img2img" || edit.kind === "inpaint" ? slot.character_prompts : [];
    await this.#submit_for_slot(location, slot_id, async () =>
      with_character_prompts(await this.#deps.build_edit_request(edit), characters),
    );
  }

  async #submit_for_slot(
    location: HostSwipeLocation,
    slot_id: string,
    build: () => Promise<ImageGenerationRequest>,
    update: (slot: IllustrationSlot) => IllustrationSlot = (slot) => slot,
  ): Promise<void> {
    let request_id: RequestId;
    try {
      request_id = await this.#deps.submit(await build());
    } catch (error) {
      await this.#update_slot(location, slot_id, (current) => ({
        ...update(current),
        last_error: failure_code(error),
      }));
      throw error;
    }
    this.#pending.set(request_id, { location, slot_id });
    await this.#update_slot(location, slot_id, (current) => ({
      ...update(current),
      pending_request_ids: [...current.pending_request_ids, request_id],
      last_error: null,
    }));
  }

  async generate_missing(location: HostSwipeLocation): Promise<void> {
    const record = this.read(location);
    for (const slot of record?.slots ?? []) {
      const in_flight = slot.pending_request_ids.some((request_id) =>
        this.#pending.has(request_id),
      );
      if (slot.image_ids.length === 0 && !in_flight) {
        await this.generate(location, slot.slot_id);
      }
    }
  }

  select_image(location: HostSwipeLocation, slot_id: string, image_id: string): Promise<void> {
    return this.#update_slot(location, slot_id, (slot) => {
      const active = slot.image_ids.find((candidate) => candidate === image_id);
      if (active === undefined) {
        throw new Error(`Image ${image_id} does not belong to slot ${slot_id}`);
      }
      return { ...slot, active_image_id: active };
    });
  }

  #require_slot(location: HostSwipeLocation, slot_id: string): IllustrationSlot {
    const slot = this.read(location)?.slots.find((candidate) => candidate.slot_id === slot_id);
    if (slot === undefined) {
      throw new Error(`Slot ${slot_id} is not on message ${String(location.message_id)}`);
    }
    return slot;
  }

  async #update_slot(
    location: HostSwipeLocation,
    slot_id: string,
    update: (slot: IllustrationSlot) => IllustrationSlot,
  ): Promise<void> {
    const record = this.read(location);
    if (record === null || !record.slots.some((slot) => slot.slot_id === slot_id)) {
      throw new Error(`Slot ${slot_id} is not on message ${String(location.message_id)}`);
    }
    await this.#deps.host.write_swipe_record(location, {
      ...record,
      slots: record.slots.map((slot) => (slot.slot_id === slot_id ? update(slot) : slot)),
    });
    this.#emit({ type: "slots_changed", location });
  }

  async #handle_job(job: GenerationJobSnapshot): Promise<void> {
    const pending = this.#pending.get(job.request_id);
    if (pending === undefined) {
      return;
    }
    const finished_ok = job.state === "completed";
    if (!finished_ok && job.state !== "failed" && job.state !== "cancelled") {
      return;
    }
    this.#pending.delete(job.request_id);
    const remove_pending = (slot: IllustrationSlot): IllustrationSlot => ({
      ...slot,
      pending_request_ids: slot.pending_request_ids.filter((id) => id !== job.request_id),
    });
    try {
      await this.#update_slot(pending.location, pending.slot_id, (slot) =>
        finished_ok
          ? {
              ...remove_pending(slot),
              image_ids: [...slot.image_ids, ...job.image_ids],
              active_image_id: job.image_ids.at(-1) ?? slot.active_image_id,
            }
          : {
              ...remove_pending(slot),
              last_error:
                job.state === "cancelled" ? "cancelled" : (job.error?.code ?? "generation_failed"),
            },
      );
      if (finished_ok) {
        await this.#deps.jobs.mark_attached(job.job_id);
      }
    } catch {
      if (finished_ok) {
        await this.#deps.jobs.mark_orphaned(job.job_id);
      }
    }
  }

  async inline_request(generation_type: string): Promise<string> {
    const settings = this.#deps.settings();
    if (!settings.inline_analysis || !ILLUSTRATED_GENERATION_TYPES.has(generation_type)) {
      return "";
    }
    const chat = await this.#deps.host.get_active_chat();
    const last = chat.messages.at(-1);
    const message_id =
      generation_type === "swipe" && last !== undefined ? last.message_id : chat.messages.length;
    const [context, { build_inline_illustrations }, { active_sizes }, { build_inline_request }] =
      await Promise.all([
        this.#deps.prompt_context(chat.chat_id),
        import("./analysis_prompts.js"),
        import("./size_choice.js"),
        import("./inline_analysis.js"),
      ]);
    const illustrations = build_inline_illustrations(
      settings.max_images_per_message,
      context.library,
      settings.analysis_guidance,
      viewer_name(chat),
      active_sizes(settings, chat.chat_id),
    );
    const wardrobe = await this.#deps.wardrobe.request_before_reply(message_id);
    return build_inline_request(
      illustrations,
      [wardrobe, ...guidance_lines(settings.wardrobe_guidance)].join("\n"),
    );
  }

  async #illustrate_inline(location: HostSwipeLocation): Promise<SwipeIllustrations | null> {
    const text = await this.#swipe_text(location);
    const paragraphs = split_paragraphs(text);
    const settings = this.#deps.settings();
    const [{ resolve_inline_reply }, analysis, { active_sizes }] = await Promise.all([
      import("./inline_analysis.js"),
      import("./analysis.js"),
      import("./size_choice.js"),
    ]);
    const raw = this.#deps.host.read_inline_structure(location, INLINE_STRUCTURE_ID);
    const resolved = raw === null ? null : resolve_inline_reply(raw, paragraphs);
    if (resolved === null) {
      await this.#wardrobe_snapshot(location);
      this.#emit({ type: "analysis_failed", location, message: "inline_missing", excerpt: null });
      return null;
    }
    const proposals = analysis.parse_analysis_output(
      resolved,
      paragraphs.length,
      settings.max_images_per_message,
      active_sizes(settings, location.chat_id),
    );
    const pending =
      this.#deps.wardrobe.read(location) === null
        ? await this.#deps.wardrobe.prepare_update(location, true)
        : null;
    const snapshot =
      pending === null
        ? await this.#wardrobe_snapshot(location)
        : await this.#apply_wardrobe(location, pending, analysis.wardrobe_reply_of(resolved));
    const context = await this.#deps.prompt_context(location.chat_id);
    const record: SwipeIllustrations = {
      schema_version: 2,
      slots: [...proposal_slots(paragraphs, proposals, context, snapshot, this.#deps.new_slot_id)],
    };
    await this.#write_record(location, text, record);
    this.#emit({ type: "slots_changed", location });
    return record;
  }

  #handle_generation(event: HostGenerationEvent): void {
    if (event.phase === "started") {
      this.#last_generation_type = event.dry_run ? null : event.generation_type;
      return;
    }
    if (event.phase === "stopped") {
      this.#last_generation_type = null;
      return;
    }
    const generation_type = this.#last_generation_type;
    this.#last_generation_type = null;
    if (generation_type === null || !ILLUSTRATED_GENERATION_TYPES.has(generation_type)) {
      return;
    }
    void this.active_location(event.message_id)
      .then(async (location) => {
        if (generation_type === "swipe") {
          await this.#deps.host.write_swipe_record(location, null);
          await this.#deps.host.write_swipe_wardrobe(location, null);
        }
        if (this.#deps.settings().inline_analysis) {
          const record = await this.#illustrate_inline(location);
          if (record !== null && record.slots.length > 0 && this.#deps.auto_generation_enabled()) {
            await this.generate_missing(location);
          }
          return;
        }
        if (this.#deps.auto_generation_enabled()) {
          await this.illustrate(event.message_id);
        } else {
          await this.#wardrobe_snapshot(location);
        }
      })
      .catch(() => {});
  }

  async #apply_wardrobe(
    location: HostSwipeLocation,
    pending: PendingWardrobeUpdate,
    wardrobe_reply: string | null,
  ): Promise<readonly Wearing[]> {
    try {
      if (wardrobe_reply === null) {
        throw new CodedError(
          "analysis_unparsable",
          "The analysis reply contains no wardrobe object",
        );
      }
      const snapshot = await pending.apply(wardrobe_reply);
      this.#emit({ type: "wardrobe_updated", location });
      return snapshot;
    } catch (error) {
      this.#emit({ type: "wardrobe_failed", location, message: failure_code(error) });
      return this.#deps.wardrobe.current(location.message_id);
    }
  }

  async #wardrobe_snapshot(location: HostSwipeLocation): Promise<readonly Wearing[]> {
    const own = this.#deps.wardrobe.read(location);
    if (own !== null) {
      return own;
    }
    try {
      const snapshot = await this.#deps.wardrobe.update(location.message_id);
      this.#emit({ type: "wardrobe_updated", location });
      return snapshot;
    } catch (error) {
      this.#emit({ type: "wardrobe_failed", location, message: failure_code(error) });
      return this.#deps.wardrobe.current(location.message_id);
    }
  }

  async wardrobe_view(location: HostSwipeLocation): Promise<{
    readonly library: SlotLibrary;
    readonly snapshot: readonly Wearing[];
  }> {
    const [context, snapshot] = await Promise.all([
      this.#deps.prompt_context(location.chat_id),
      this.#deps.wardrobe.current(location.message_id),
    ]);
    return { library: context.library, snapshot };
  }

  async set_wearing(location: HostSwipeLocation, wearing: Wearing): Promise<void> {
    await this.#deps.wardrobe.set_wearing(location, wearing);
    this.#emit({ type: "wardrobe_updated", location });
  }

  #emit(event: IllustrationEvent): void {
    for (const listener of this.#listeners) {
      listener(event);
    }
  }
}
