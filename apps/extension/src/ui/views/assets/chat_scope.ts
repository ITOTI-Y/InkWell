import { computed, inject, ref, type ComputedRef } from "vue";

import type { Uuid } from "@tavern-canvas/contracts";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import type { AssetRecordSummary } from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";

export type ChatScopeFilter = "all" | "global" | "chat";

/**
 * Global entries plus the ones bound to the active chat, each chat-bound entry with a
 * `scope_label` payload field for the list summary. Entries bound to another chat are listed only
 * when `show_all` is on, labelled with that chat's id, so they can still be found and deleted.
 */
export function use_chat_scope(
  records: () => readonly AssetRecordSummary[],
  labels: () => { readonly this_chat: string; readonly other_chat: (chat_id: string) => string },
  show_all: () => boolean = () => false,
  scope_filter: () => ChatScopeFilter = () => "all",
): {
  readonly active_chat_id: Readonly<{ value: string | null }>;
  readonly visible: ComputedRef<readonly AssetRecordSummary[]>;
} {
  const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));
  const visible = computed(() => {
    const filter = scope_filter();
    return records().flatMap((record) => {
      const chat_id = record.payload.chat_id;
      const is_global = typeof chat_id !== "string" || chat_id === "";
      if (is_global) {
        return filter === "chat" ? [] : [record];
      }
      if (filter === "global") {
        return [];
      }
      if (chat_id === active_chat_id.value) {
        return [{ ...record, payload: { ...record.payload, scope_label: labels().this_chat } }];
      }
      return show_all()
        ? [{ ...record, payload: { ...record.payload, scope_label: labels().other_chat(chat_id) } }]
        : [];
    });
  });
  return { active_chat_id, visible };
}

/** Binds each entry to its chat, or to every chat for `""`, keeping the rest as it is stored now. */
export async function bind_to_chats(
  controller: StudioController,
  category: "character" | "outfit",
  chats: ReadonlyMap<Uuid, string>,
): Promise<void> {
  for (const [id, chat_id] of chats) {
    const record = controller.state.assets.records[category].find((entry) => entry.id === id);
    if (record !== undefined) {
      await controller.save_asset(category, {
        id,
        category,
        record_key: record.record_key,
        display_name: record.display_name,
        payload: { ...record.payload, chat_id },
      });
    }
  }
}
