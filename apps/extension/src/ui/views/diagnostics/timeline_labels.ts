import type { TaskTimelineEntry } from "../../contracts/ui_capabilities.js";
import { slot_error_label } from "../../chat/slot_error_label.js";
import type { Translate } from "../settings/provider_labels.js";

/** An event's plain name; a code this build does not know is shown as it was recorded. */
function event_label(t: Translate, event_code: string): string {
  switch (event_code) {
    case "generation.queued":
      return t("diagnostics.task_timeline.events.queued");
    case "generation.preparing":
      return t("diagnostics.task_timeline.events.preparing");
    case "generation.submitting":
      return t("diagnostics.task_timeline.events.submitting");
    case "generation.running":
      return t("diagnostics.task_timeline.events.running");
    case "generation.completed":
      return t("diagnostics.task_timeline.events.completed");
    case "generation.failed":
      return t("diagnostics.task_timeline.events.failed");
    case "generation.cancelled":
      return t("diagnostics.task_timeline.events.cancelled");
    case "generation.attached":
      return t("diagnostics.task_timeline.events.attached");
    case "generation.orphaned":
      return t("diagnostics.task_timeline.events.orphaned");
    case "analysis.tools.ok":
      return t("diagnostics.task_timeline.events.tools_ok");
    case "analysis.tools.fallback":
      return t("diagnostics.task_timeline.events.tools_fallback");
    case "analysis.tools.failed":
      return t("diagnostics.task_timeline.events.tools_failed");
    case "analysis.json_schema.ok":
      return t("diagnostics.task_timeline.events.json_ok");
    case "analysis.json_schema.failed":
      return t("diagnostics.task_timeline.events.json_failed");
    default:
      return event_code;
  }
}

export function entry_label(
  t: Translate,
  entry: Pick<TaskTimelineEntry, "event_code" | "error_code">,
): string {
  const label = event_label(t, entry.event_code);
  return entry.error_code === null
    ? label
    : `${label}${t("diagnostics.task_timeline.error_separator")}${slot_error_label(t, entry.error_code)}`;
}

export function module_label(t: Translate, module_id: string): string {
  switch (module_id) {
    case "generation":
      return t("diagnostics.task_timeline.modules.generation");
    case "analysis":
      return t("diagnostics.task_timeline.modules.analysis");
    default:
      return module_id;
  }
}
