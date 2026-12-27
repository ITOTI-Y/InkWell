/** A failure the interface has its own text for. `detail` names what is missing or wrong, for texts that show it. */
export class CodedError extends Error {
  readonly code: string;
  readonly detail: string;

  constructor(code: string, message: string, detail = "") {
    super(message);
    this.name = "CodedError";
    this.code = code;
    this.detail = detail;
  }
}

const NETWORK_MESSAGES = /^(?:Failed to fetch|Load failed|NetworkError when attempting)/u;
const CODE_PATTERN = /^[a-z][a-z0-9_]*$/u;
const MAX_MESSAGE_LENGTH = 500;

function own_code(error: Error): string | null {
  const { code, provider_error } = error as {
    readonly code?: unknown;
    readonly provider_error?: { readonly code?: unknown };
  };
  const found = provider_error?.code ?? code;
  if (found === "configuration") {
    return "not_configured";
  }
  return typeof found === "string" && CODE_PATTERN.test(found) ? found : null;
}

/** The error's code with its detail, else its message. The result may be stored in the chat file. */
export function failure_code(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error).slice(0, MAX_MESSAGE_LENGTH);
  }
  if (error instanceof CodedError && error.detail !== "") {
    return `${error.code}: ${error.detail}`.slice(0, MAX_MESSAGE_LENGTH);
  }
  const code = own_code(error);
  if (code !== null) {
    return code;
  }
  switch (error.name) {
    case "AbortError":
      return "cancelled";
    case "TimeoutError":
      return "timed_out";
    case "QuotaExceededError":
      return "storage_failed";
    case "ZodError":
      return "invalid_value";
  }
  if (NETWORK_MESSAGES.test(error.message)) {
    return "network_failed";
  }
  return (error.message === "" ? error.name : error.message).slice(0, MAX_MESSAGE_LENGTH);
}
