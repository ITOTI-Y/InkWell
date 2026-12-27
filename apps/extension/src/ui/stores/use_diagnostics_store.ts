import { defineStore } from "pinia";
import { ref } from "vue";

import { failure_code } from "../../modules/failure.js";
import type {
  DiagnosticsDomainEvent,
  DiagnosticsSnapshot,
  SupportBundle,
  TaskTimelineEntry,
} from "../contracts/ui_capabilities.js";
import { IDLE_COMMAND_STATE, type CommandState } from "../contracts/view_models.js";
import { run_command } from "../controllers/studio_state.js";
import { useStudioRuntimeStore } from "./studio_runtime.js";

/**
 * Capability matrix, live-refreshing storage usage estimate, task timeline, and support bundle export.
 */
export const useDiagnosticsStore = defineStore("diagnostics", () => {
  const snapshot = ref<DiagnosticsSnapshot | null>(null);
  const timeline = ref<readonly TaskTimelineEntry[]>([]);
  const support_bundle_command = ref<CommandState<SupportBundle>>(IDLE_COMMAND_STATE);
  const refreshing = ref(false);
  const refresh_error = ref<string | null>(null);

  function set_snapshot(next: DiagnosticsSnapshot | null): void {
    snapshot.value = next;
  }

  function apply_event(event: DiagnosticsDomainEvent): void {
    if (event.type === "snapshot_updated") {
      snapshot.value = event.snapshot;
      return;
    }
    timeline.value = [...timeline.value, event.entry];
  }

  async function load(): Promise<DiagnosticsSnapshot> {
    const runtime = useStudioRuntimeStore();
    const next = await runtime.capabilities.diagnostics.load();
    if (!runtime.stopped) {
      snapshot.value = next;
    }
    return next;
  }

  async function refresh(): Promise<DiagnosticsSnapshot | null> {
    const runtime = useStudioRuntimeStore();
    refreshing.value = true;
    refresh_error.value = null;
    try {
      const next = await runtime.capabilities.diagnostics.refresh();
      if (!runtime.stopped) {
        snapshot.value = next;
      }
      return next;
    } catch (error) {
      refresh_error.value = failure_code(error);
      return snapshot.value;
    } finally {
      refreshing.value = false;
    }
  }

  async function load_timeline(): Promise<readonly TaskTimelineEntry[]> {
    const runtime = useStudioRuntimeStore();
    const entries = await runtime.capabilities.diagnostics.load_timeline();
    if (!runtime.stopped) {
      timeline.value = entries;
    }
    return entries;
  }

  function export_support_bundle(): Promise<void> {
    const runtime = useStudioRuntimeStore();
    return run_command(
      () => support_bundle_command.value,
      (next) => {
        support_bundle_command.value = next;
      },
      () => runtime.capabilities.diagnostics.export_support_bundle(),
    );
  }

  return {
    snapshot,
    timeline,
    support_bundle_command,
    refreshing,
    refresh_error,
    set_snapshot,
    apply_event,
    load,
    refresh,
    load_timeline,
    export_support_bundle,
  };
});
