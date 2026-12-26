import type { AnalysisWorldInfo } from "@tavern-canvas/contracts";

import type {
  HostAdapter,
  HostChatSnapshot,
  HostHistoryMessage,
  HostJsonSchema,
  HostPreambleMessage,
} from "../../host/index.js";
import type { PromptTemplateKey } from "./default_prompt_templates.js";
import { strip_slot_markers } from "./slot_markers.js";
import {
  legacy_tool_memory,
  type StructuredAttemptLog,
  type ToolPlan,
} from "./structured_output.js";
import {
  StructuredRequestRunner,
  type TunableIllustrationSettings,
} from "./structured_request_runner.js";
import { guidance_lines } from "./user_guidance.js";

export { builtin_postscript } from "./structured_request_runner.js";

/**
 * The chat as it stood when this message was written: the `count` latest messages up to and
 * including it, without the message itself, which the request carries in its own input.
 */
export function history_before(
  chat: HostChatSnapshot,
  message_id: number,
  count: number,
): readonly HostHistoryMessage[] {
  if (count <= 1) {
    return [];
  }
  return chat.messages
    .filter(
      (message) =>
        message.message_id < message_id && !message.is_hidden && message.role !== "system",
    )
    .slice(-(count - 1))
    .map((message) => ({
      role: message.role === "user" ? ("user" as const) : ("assistant" as const),
      content: strip_slot_markers(
        message.swipes.find((swipe) => swipe.swipe_id === message.active_swipe_id)?.content ?? "",
      ),
    }));
}

/** The name of the user's character, whom the story calls "you"; `null` before the user has spoken. */
export function viewer_name(chat: HostChatSnapshot): string | null {
  const name = chat.messages.findLast((message) => message.role === "user")?.name.trim() ?? "";
  return name === "" ? null : name;
}

export interface WardrobeRunnerDeps {
  readonly host: HostAdapter;
  readonly settings: () => TunableIllustrationSettings;
  readonly resolve_analysis_key: () => Promise<string>;
  readonly new_generation_id: () => string;
  readonly wait?: (milliseconds: number) => Promise<void>;
  readonly on_attempt?: StructuredAttemptLog;
  readonly tool_memory?: Set<string>;
}

/**
 * Runs a wardrobe request through the unified structured runner, with the chosen wardrobe model
 * where the connection names one, full AbortSignal support, timeout, and retry policy.
 */
export async function run_wardrobe_request(
  deps: WardrobeRunnerDeps,
  input: string,
  json_schema: HostJsonSchema,
  image: string | null,
  signal?: AbortSignal,
): Promise<string> {
  const settings = deps.settings();
  const model = settings.wardrobe_model;
  const connection_override =
    model === null || settings.connection.kind === "current"
      ? settings.connection
      : { ...settings.connection, model };
  const runner = new StructuredRequestRunner(deps, deps.tool_memory ?? legacy_tool_memory());
  return runner.run({
    text: "",
    user_input: input,
    history: [],
    json_schema,
    parse: (raw) => raw,
    world_info: { mode: "off" },
    image,
    template_key: "wardrobe",
    connection_override,
    ...(signal === undefined ? {} : { signal }),
  });
}

export function create_wardrobe_runner(
  deps: WardrobeRunnerDeps,
): (input: string, json_schema: HostJsonSchema, signal?: AbortSignal) => Promise<string> {
  const memory = deps.tool_memory ?? new Set<string>();
  const runner = new StructuredRequestRunner(deps, memory);
  return (input, json_schema, signal) => {
    const settings = deps.settings();
    const model = settings.wardrobe_model;
    const connection_override =
      model === null || settings.connection.kind === "current"
        ? settings.connection
        : { ...settings.connection, model };
    return runner.run({
      text: "",
      user_input: [input, ...guidance_lines(settings.wardrobe_guidance)].join("\n"),
      history: [],
      json_schema,
      parse: (raw) => raw,
      world_info: { mode: "off" },
      image: null,
      template_key: "wardrobe",
      connection_override,
      ...(signal === undefined ? {} : { signal }),
    });
  };
}

export interface AnalysisRequestDeps {
  readonly host: HostAdapter;
  readonly settings: () => TunableIllustrationSettings;
  readonly resolve_analysis_key: () => Promise<string>;
  readonly new_generation_id: () => string;
  readonly wait: (milliseconds: number) => Promise<void>;
  readonly on_attempt?: StructuredAttemptLog;
  readonly tool_memory?: Set<string>;
}

/**
 * Sends one analysis request and parses its reply, retrying both together: a failed request and a
 * reply cut off mid-JSON usually succeed on another try.
 */
export interface AnalysisRequest<T> {
  readonly user_input: string;
  /** Oldest first; build it with `history_before` so the analysed message is not sent twice. */
  readonly history: readonly HostHistoryMessage[];
  readonly json_schema: HostJsonSchema;
  readonly parse: (raw: string) => T;
  /** Defaults to one submit tool taking `json_schema`, parsed with `parse`. */
  readonly tools?: ToolPlan<T>;
}

/** Replaces the analysis settings' world info, or its preset with a built-in preamble, for one request. */
export interface AnalysisOverrides {
  readonly world_info?: AnalysisWorldInfo;
  readonly preamble?: readonly HostPreambleMessage[];
  readonly template_key?: PromptTemplateKey;
}

export async function request_analysis<T>(
  deps: AnalysisRequestDeps,
  text: string,
  request: AnalysisRequest<T>,
  signal: AbortSignal,
  overrides: AnalysisOverrides = {},
): Promise<T> {
  const runner = new StructuredRequestRunner(deps, deps.tool_memory ?? legacy_tool_memory());
  return runner.run({
    text,
    user_input: request.user_input,
    history: request.history,
    json_schema: request.json_schema,
    parse: request.parse,
    signal,
    ...(request.tools === undefined ? {} : { tools: request.tools }),
    ...(overrides.world_info === undefined ? {} : { world_info: overrides.world_info }),
    ...(overrides.preamble === undefined ? {} : { preamble: overrides.preamble }),
    ...(overrides.template_key === undefined ? {} : { template_key: overrides.template_key }),
  });
}
