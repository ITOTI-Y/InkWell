import { describe, expect, it } from "vitest";

import { CodedError, failure_code } from "../modules/failure.js";
import { error_label } from "./error_label.js";

const t = (key: string, named?: Record<string, string>): string =>
  named === undefined ? `t:${key}` : `t:${key}(${named.detail ?? ""})`;

describe("error_label", () => {
  it.each([
    ["not_configured", "t:errors.not_configured"],
    ["analysis_unparsable", "t:errors.analysis_unparsable"],
    ["message_changed", "t:errors.message_changed"],
    ["timed_out", "t:errors.timed_out"],
  ])("translates the code %s", (code, label) => {
    expect(error_label(t, code)).toBe(label);
  });

  it("keeps the detail of a failure stored as text", () => {
    const stored = failure_code(new CodedError("workflow_nodes_missing", "missing", "A, B"));
    expect(error_label(t, stored)).toBe("t:errors.workflow_nodes_missing(A, B)");
  });

  it("recognizes a request that never reached the server", () => {
    expect(error_label(t, new TypeError("Failed to fetch"))).toBe("t:errors.network_failed");
  });

  it("puts a failure without a code inside a sentence of its own", () => {
    expect(error_label(t, new Error("upstream 502"))).toBe("t:errors.unknown(upstream 502)");
  });
});
