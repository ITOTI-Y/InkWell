import type {
  AnalysisConnection,
  AnalysisWorldInfo,
  IllustrationSettings,
} from "@tavern-canvas/contracts";

import type {
  HostAdapter,
  HostGenerationConnection,
  HostGenerationPreset,
  HostHistoryMessage,
  HostJsonSchema,
  HostPreambleMessage,
  HostWorldInfo,
} from "../../host/index.js";
import { AnalysisStoppedError } from "./analysis_error.js";
import {
  DEFAULT_ANALYSIS_RETRY_ATTEMPTS,
  DEFAULT_ANALYSIS_RETRY_DELAY_MS,
  DEFAULT_ANALYSIS_TIMEOUT_MS,
  DEFAULT_PROMPT_TEMPLATES,
  resolve_prompt_template,
  type CustomPromptTemplatesLike,
  type PromptTemplateKey,
} from "./default_prompt_templates.js";
import { CLOSING_PROMPT, SKIP_THOUGHT_PROMPT } from "./skip_thought.js";
import {
  submit_tool,
  tool_key,
  tool_request,
  type StructuredAttemptLog,
  type ToolPlan,
} from "./structured_output.js";
import { activate_worldbook } from "./worldbook.js";

type V4TunableIllustrationKeys =
  | "story_max_scenes"
  | "opening_default_depth"
  | "analysis_timeout_ms"
  | "analysis_retry_attempts"
  | "analysis_retry_delay_ms"
  | "reference_vibe_strength"
  | "reference_img2img_strength"
  | "reference_composition_prompt"
  | "outfit_preview_composition_prompt"
  | "custom_prompt_templates";

/** Accepts full v4 `IllustrationSettings` as well as minimal fixtures omitting optional v4 tuning keys. */
export type TunableIllustrationSettings = Omit<IllustrationSettings, V4TunableIllustrationKeys> &
  Partial<Pick<IllustrationSettings, V4TunableIllustrationKeys>> & {
    readonly custom_prompt_templates?: CustomPromptTemplatesLike;
  };

export interface StructuredRunnerDeps {
  readonly host: HostAdapter;
  readonly settings: () => TunableIllustrationSettings;
  readonly resolve_analysis_key: () => Promise<string>;
  readonly new_generation_id: () => string;
  readonly wait?: (milliseconds: number) => Promise<void>;
  readonly on_attempt?: StructuredAttemptLog;
}

export interface StructuredRunOptions<T> {
  readonly text: string;
  readonly user_input: string;
  readonly history: readonly HostHistoryMessage[];
  readonly json_schema: HostJsonSchema;
  readonly parse: (raw: string) => T;
  readonly tools?: ToolPlan<T>;
  readonly signal?: AbortSignal;
  readonly image?: string | null;
  readonly world_info?: AnalysisWorldInfo;
  readonly preamble?: readonly HostPreambleMessage[];
  /** Selects which built-in/custom system prompt template applies when `preset_source === "builtin"`. */
  readonly template_key?: PromptTemplateKey;
  /** Optional connection override (for example, wardrobe model override or opening draft connection). */
  readonly connection_override?: AnalysisConnection;
  /** Optional settings override for this call. */
  readonly settings_override?: TunableIllustrationSettings;
  /** Override max attempts (defaults to `settings.analysis_retry_attempts`). */
  readonly max_attempts?: number;
}

/**
 * What a built-in preset sends after the last user message: Advanced Preset's skip-thought
 * instruction, then its closing instruction.
 */
export function builtin_postscript(
  settings: Pick<IllustrationSettings, "skip_thought">,
): readonly HostPreambleMessage[] {
  return settings.skip_thought
    ? [
        { role: "system", content: SKIP_THOUGHT_PROMPT },
        { role: "system", content: CLOSING_PROMPT },
      ]
    : [];
}

function closing_input(plan: ToolPlan<unknown> | null): string {
  if (plan === null) {
    return "Answer the request above with only the JSON object it asks for.";
  }
  return plan.choice === "required"
    ? "Answer the request above by calling the provided tools."
    : `Answer the request above by calling ${plan.choice.name}.`;
}

function system_prompt_for(
  settings: TunableIllustrationSettings,
  template_key: PromptTemplateKey,
): string {
  const custom = settings.custom_prompt_templates?.[template_key];
  return resolve_prompt_template(custom, DEFAULT_PROMPT_TEMPLATES[template_key]);
}

function to_host_preset(
  settings: TunableIllustrationSettings,
  postscript: readonly HostPreambleMessage[],
  template_key: PromptTemplateKey,
): HostGenerationPreset {
  return settings.preset_source === "builtin"
    ? {
        kind: "builtin",
        preamble: [{ role: "system", content: system_prompt_for(settings, template_key) }],
        postscript,
      }
    : { kind: "sillytavern", name: settings.preset_name };
}

async function to_host_connection(
  connection: AnalysisConnection,
  resolve_key: () => Promise<string>,
): Promise<HostGenerationConnection> {
  switch (connection.kind) {
    case "current":
      return { kind: "current" };
    case "proxy_preset":
      return {
        kind: "proxy_preset",
        proxy_preset: connection.proxy_preset,
        model: connection.model,
      };
    case "custom":
      return {
        kind: "custom",
        api_url: connection.api_url,
        api_key: await resolve_key(),
        model: connection.model,
        source: "openai",
      };
  }
}

async function to_host_world_info(
  world_info: AnalysisWorldInfo,
  text: string,
  host: HostAdapter,
): Promise<HostWorldInfo> {
  switch (world_info.mode) {
    case "chat":
      return { kind: "chat" };
    case "off":
      return { kind: "replace", text: "" };
    case "worldbook": {
      const books = await Promise.all(
        world_info.worldbooks.map((name) => host.read_worldbook(name)),
      );
      return { kind: "replace", text: activate_worldbook(books.flat(), text) };
    }
  }
}

/** Settles with the generation, or stops it on the host when `signal` aborts or the time limit passes. */
async function generate_until_stopped<T>(
  host: HostAdapter,
  generation_id: string,
  generation: Promise<T>,
  signal: AbortSignal,
  timeout_ms: number,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let on_abort = (): void => {};
  const stopped = new Promise<never>((_resolve, reject) => {
    const stop = (reason: "cancelled" | "timed_out"): void => {
      host.stop_generation(generation_id);
      reject(new AnalysisStoppedError(reason));
    };
    on_abort = () => {
      stop("cancelled");
    };
    timer = setTimeout(() => {
      stop("timed_out");
    }, timeout_ms);
    signal.addEventListener("abort", on_abort, { once: true });
  });
  try {
    return await Promise.race([generation, stopped]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", on_abort);
  }
}

/**
 * Unified parameterized structured request runner for analysis, wardrobe, storyboard, and opening
 * requests. Keeps tool-fallback memory scoped per instance instead of module-global mutable state.
 */
export class StructuredRequestRunner {
  readonly #deps: StructuredRunnerDeps;
  readonly #wait: (milliseconds: number) => Promise<void>;
  readonly #no_tools: Set<string>;

  constructor(deps: StructuredRunnerDeps, tool_memory?: Set<string>) {
    this.#deps = deps;
    this.#wait =
      deps.wait ?? ((milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)));
    this.#no_tools = tool_memory ?? new Set<string>();
  }

  reset_tool_memory(): void {
    this.#no_tools.clear();
  }

  #uses_tools(mode: IllustrationSettings["structured_output"], key: string | null): boolean {
    return mode === "tools" || (key !== null && !this.#no_tools.has(key));
  }

  #forget_tools(key: string | null): void {
    if (key !== null) {
      this.#no_tools.add(key);
    }
  }

  async run<T>(options: StructuredRunOptions<T>): Promise<T> {
    const settings = options.settings_override ?? this.#deps.settings();
    const signal = options.signal ?? new AbortController().signal;
    const timeout_ms = settings.analysis_timeout_ms ?? DEFAULT_ANALYSIS_TIMEOUT_MS;
    const max_attempts = Math.max(
      1,
      options.max_attempts ?? settings.analysis_retry_attempts ?? DEFAULT_ANALYSIS_RETRY_ATTEMPTS,
    );
    const retry_delay_ms = settings.analysis_retry_delay_ms ?? DEFAULT_ANALYSIS_RETRY_DELAY_MS;
    const connection = await to_host_connection(
      options.connection_override ?? settings.connection,
      this.#deps.resolve_analysis_key,
    );
    const world_info = await to_host_world_info(
      options.world_info ?? settings.world_info,
      options.text,
      this.#deps.host,
    );
    const key = tool_key(this.#deps.host, connection);
    const plan = options.tools ?? submit_tool(options.json_schema, options.parse);
    const postscript = builtin_postscript(settings);
    const template_key = options.template_key ?? "analysis";
    const preset: HostGenerationPreset =
      options.preamble === undefined
        ? to_host_preset(settings, postscript, template_key)
        : { kind: "builtin", preamble: options.preamble, postscript };

    let switched = false;
    for (let attempt = 1; ;) {
      if (signal.aborted) {
        throw new AnalysisStoppedError("cancelled");
      }
      const tools = !switched && this.#uses_tools(settings.structured_output, key);
      const mode = tools ? "tools" : "json_schema";
      const generation_id = this.#deps.new_generation_id();
      try {
        const result = await generate_until_stopped(
          this.#deps.host,
          generation_id,
          this.#deps.host.generate_with_preset({
            generation_id,
            preset,
            instructions: tools ? (plan.user_input ?? options.user_input) : options.user_input,
            user_input: closing_input(tools ? plan : null),
            chat_history: options.history,
            connection,
            json_schema: tools ? null : options.json_schema,
            ...(tools ? { tools: tool_request(plan) } : {}),
            world_info,
            image: options.image ?? null,
            reasoning: settings.analysis_reasoning,
          }),
          signal,
          timeout_ms,
        );
        const value = tools
          ? plan.parse(result.tool_calls ?? [], result.content)
          : options.parse(result.content);
        if (switched) {
          this.#forget_tools(key);
        }
        this.#deps.on_attempt?.(mode, "ok", generation_id);
        return value;
      } catch (error) {
        if (error instanceof AnalysisStoppedError) {
          throw error;
        }
        if (tools && settings.structured_output === "auto") {
          switched = true;
          this.#deps.on_attempt?.(mode, "fallback", generation_id);
          continue;
        }
        this.#deps.on_attempt?.(mode, "failed", generation_id);
        if (attempt >= max_attempts) {
          throw error;
        }
        await this.#wait(retry_delay_ms * attempt);
        attempt += 1;
      }
    }
  }
}
