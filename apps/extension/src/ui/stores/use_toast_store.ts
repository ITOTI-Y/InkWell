import { defineStore } from "pinia";
import { computed, ref } from "vue";

import { failure_code } from "../../modules/failure.js";
import type {
  DeletionFailureView,
  DeletionSubject,
  PendingDeletionView,
} from "../contracts/view_models.js";

/** How long a deletion can be undone before it is carried out. */
export const DELETION_UNDO_MS = 8000;
export const DEFAULT_TOAST_DURATION_MS = 4000;
export const MAX_VISIBLE_TOASTS = 3;

export type ToastTone = "info" | "success" | "warning" | "error";

export interface ToastAction {
  readonly label: string;
  readonly on_click: () => void | Promise<void>;
}

export interface ToastEntry {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly tone: ToastTone;
  readonly duration_ms: number;
  readonly action?: ToastAction;
  readonly created_at: number;
}

export interface PushToastOptions {
  readonly id?: string;
  readonly title: string;
  readonly description?: string;
  readonly tone?: ToastTone;
  readonly duration_ms?: number;
  readonly action?: ToastAction;
}

export interface DeferDeletionOptions {
  readonly subject: DeletionSubject;
  readonly title?: string;
  readonly undo_label?: string;
  readonly failure_title?: string;
  readonly commit: () => Promise<void>;
  readonly restore: () => void;
  readonly duration_ms?: number;
}

export interface DeletionToastFormatter {
  readonly deleted_title: (subject: DeletionSubject) => string;
  readonly undo_label: () => string;
  readonly failed_title: () => string;
  readonly failure_reason: (error: unknown) => string;
}

interface PendingDeletionEntry {
  readonly subject: DeletionSubject;
  readonly commit: () => Promise<void>;
  readonly restore: () => void;
  readonly failure_title: string;
  readonly timer: ReturnType<typeof setTimeout>;
}

const DEFAULT_FORMATTER: DeletionToastFormatter = {
  deleted_title: (subject) =>
    subject.label !== null
      ? `Deleted “${subject.label}”`
      : `Deleted ${String(subject.count)} items`,
  undo_label: () => "Undo",
  failed_title: () => "Delete failed and was undone",
  failure_reason: failure_code,
};

/**
 * Single global notification & deferred-deletion queue mounted once in `StudioShell`.
 * Caps visible notifications at 3 and collapses single or batch deletions into one Undo toast.
 */
export const useToastStore = defineStore("toast", () => {
  const toasts = ref<readonly ToastEntry[]>([]);
  const pending_deletions = ref<readonly PendingDeletionView[]>([]);
  const deletion_failure = ref<DeletionFailureView | null>(null);

  const dismiss_timers = new Map<string, ReturnType<typeof setTimeout>>();
  const pending_map = new Map<string, PendingDeletionEntry>();
  let formatter: DeletionToastFormatter = DEFAULT_FORMATTER;
  let sequence = 0;

  /** A toast with an action such as Undo stays reachable; the others give way to newer ones. */
  const visible_toasts = computed<readonly ToastEntry[]>(() => {
    const room = Math.max(
      0,
      MAX_VISIBLE_TOASTS - toasts.value.filter((item) => item.action !== undefined).length,
    );
    const plain = toasts.value.filter((item) => item.action === undefined);
    const shown = new Set(room === 0 ? [] : plain.slice(-room));
    return toasts.value.filter((item) => item.action !== undefined || shown.has(item));
  });

  function set_deletion_formatter(next: DeletionToastFormatter): void {
    formatter = next;
  }

  function clear_dismiss_timer(id: string): void {
    const timer = dismiss_timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      dismiss_timers.delete(id);
    }
  }

  function dismiss(id: string): void {
    clear_dismiss_timer(id);
    toasts.value = toasts.value.filter((item) => item.id !== id);
    if (id === "deletion-failure") {
      deletion_failure.value = null;
    }
  }

  function push(options: PushToastOptions): string {
    sequence += 1;
    const repeated =
      options.action === undefined
        ? toasts.value.find(
            (item) =>
              item.action === undefined &&
              item.title === options.title &&
              item.description === options.description,
          )
        : undefined;
    const id = repeated?.id ?? options.id ?? `toast-${String(sequence)}-${String(Date.now())}`;
    const duration_ms = options.duration_ms ?? DEFAULT_TOAST_DURATION_MS;
    clear_dismiss_timer(id);

    const entry: ToastEntry = {
      id,
      title: options.title,
      ...(options.description === undefined ? {} : { description: options.description }),
      tone: options.tone ?? "info",
      duration_ms,
      ...(options.action === undefined ? {} : { action: options.action }),
      created_at: Date.now(),
    };

    toasts.value = [...toasts.value.filter((item) => item.id !== id), entry];

    if (duration_ms > 0) {
      const timer = setTimeout(() => {
        dismiss(id);
      }, duration_ms);
      dismiss_timers.set(id, timer);
    }

    return id;
  }

  function info(title: string, description?: string): string {
    return push({ title, tone: "info", ...(description === undefined ? {} : { description }) });
  }

  function success(title: string, description?: string): string {
    return push({ title, tone: "success", ...(description === undefined ? {} : { description }) });
  }

  function warning(title: string, description?: string): string {
    return push({ title, tone: "warning", ...(description === undefined ? {} : { description }) });
  }

  function error(title: string, description?: string): string {
    return push({
      title,
      tone: "error",
      duration_ms: 6000,
      ...(description === undefined ? {} : { description }),
    });
  }

  function clear(): void {
    for (const id of dismiss_timers.keys()) {
      clear_dismiss_timer(id);
    }
    toasts.value = [];
  }

  async function commit_deletion(pending_id: string): Promise<void> {
    const entry = pending_map.get(pending_id);
    if (entry === undefined) {
      return;
    }
    clearTimeout(entry.timer);
    pending_map.delete(pending_id);
    pending_deletions.value = pending_deletions.value.filter((item) => item.id !== pending_id);
    dismiss(pending_id);
    try {
      await entry.commit();
    } catch (caught) {
      entry.restore();
      const message = formatter.failure_reason(caught);
      deletion_failure.value = { ...entry.subject, message };
      push({
        id: "deletion-failure",
        title: entry.failure_title,
        description: message,
        tone: "error",
        duration_ms: 7000,
      });
    }
  }

  function defer_deletion(options: DeferDeletionOptions): string {
    const id = crypto.randomUUID();
    const duration_ms = options.duration_ms ?? DELETION_UNDO_MS;
    const failure_title = options.failure_title ?? formatter.failed_title();
    const timer = setTimeout(() => {
      void commit_deletion(id);
    }, duration_ms);

    pending_map.set(id, {
      subject: options.subject,
      commit: options.commit,
      restore: options.restore,
      failure_title,
      timer,
    });
    pending_deletions.value = [...pending_deletions.value, { id, ...options.subject }];

    push({
      id,
      title: options.title ?? formatter.deleted_title(options.subject),
      tone: "info",
      duration_ms,
      action: {
        label: options.undo_label ?? formatter.undo_label(),
        on_click: () => {
          undo_deletion(id);
        },
      },
    });

    return id;
  }

  function undo_deletion(pending_id: string): void {
    const entry = pending_map.get(pending_id);
    if (entry === undefined) {
      return;
    }
    clearTimeout(entry.timer);
    pending_map.delete(pending_id);
    pending_deletions.value = pending_deletions.value.filter((item) => item.id !== pending_id);
    dismiss(pending_id);
    entry.restore();
  }

  function dismiss_deletion_failure(): void {
    deletion_failure.value = null;
    dismiss("deletion-failure");
  }

  async function flush_pending_deletions(): Promise<void> {
    const ids = [...pending_map.keys()];
    await Promise.all(ids.map((id) => commit_deletion(id)));
  }

  return {
    toasts,
    visible_toasts,
    pending_deletions,
    deletion_failure,
    set_deletion_formatter,
    push,
    info,
    success,
    warning,
    error,
    dismiss,
    clear,
    defer_deletion,
    undo_deletion,
    dismiss_deletion_failure,
    flush_pending_deletions,
  };
});
