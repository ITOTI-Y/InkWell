import { describe, expect, it } from "vitest";

import { entry_label, entry_outcome, module_label } from "./timeline_labels.js";

const t = (key: string): string => `[${key}]`;

describe("timeline labels", () => {
  it("names recorded events and sources, and explains an error code", () => {
    expect(entry_label(t, { event_code: "analysis.tools.fallback", error_code: null })).toBe(
      "[diagnostics.task_timeline.events.tools_fallback]",
    );
    expect(entry_label(t, { event_code: "generation.failed", error_code: "timed_out" })).toBe(
      "[diagnostics.task_timeline.events.failed][diagnostics.task_timeline.error_separator][errors.timed_out]",
    );
    expect(module_label(t, "generation")).toBe("[diagnostics.task_timeline.modules.generation]");
  });

  it("counts a failed model request without an error code as an error", () => {
    const outcome = (event_code: string, error_code: string | null = null) =>
      entry_outcome({ event_code, error_code });
    expect(outcome("analysis.json_schema.failed")).toBe("error");
    expect(outcome("generation.failed", "timed_out")).toBe("error");
    expect(outcome("generation.completed")).toBe("success");
    expect(outcome("analysis.tools.ok")).toBe("success");
    expect(outcome("generation.queued")).toBeNull();
    expect(outcome("generation.cancelled", "cancelled")).toBeNull();
  });

  it("shows an unknown code as recorded", () => {
    expect(entry_label(t, { event_code: "other.event", error_code: null })).toBe("other.event");
    expect(module_label(t, "other")).toBe("other");
  });
});
