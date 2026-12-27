import type { Uuid } from "@tavern-canvas/contracts";
import type { RuntimeModule } from "@tavern-canvas/core";

import type { HostAdapter } from "../../host/index.js";
import { normalize_host_locale } from "../../i18n/locale_resolution.js";
import type {
  AssetCategory,
  AssetRecordView,
  AssetStorePort,
  PromptPresetDraftPort,
} from "../assets/asset_types.js";
import type { IllustrationService, SlotPromptContext } from "./illustration_service.js";
import { library_in_chat } from "../wardrobe/wardrobe_library.js";
import type { SlotLibrary } from "./library_match.js";
import { slot_regex_scripts } from "./slot_markers.js";

const SLOT_ID_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";

export function new_slot_id(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return [...bytes].map((byte) => SLOT_ID_ALPHABET[byte % 64] ?? "_").join("");
}

/** The global library and the entries bound to this chat, in library order. */
export async function load_slot_library(
  assets: AssetStorePort,
  chat_id: string | null,
): Promise<SlotLibrary> {
  if (assets.load_category !== undefined) {
    const [character, outfit, lora] = await Promise.all([
      assets.load_category("character"),
      assets.load_category("outfit"),
      assets.load_category("lora"),
    ]);
    return slot_library_of({ character, outfit, lora }, chat_id);
  }
  return slot_library_of(await assets.load(), chat_id);
}

export function slot_library_of(
  catalog: Pick<
    Readonly<Record<AssetCategory, readonly AssetRecordView[]>>,
    "character" | "outfit" | "lora"
  >,
  chat_id: string | null,
): SlotLibrary {
  const text = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
  return {
    ...library_in_chat(catalog, chat_id),
    loras: catalog.lora.flatMap((record) => {
      const character_id = text(record.payload.character_id);
      return character_id === ""
        ? []
        : [
            {
              file_name: text(record.payload.file_name),
              weight: typeof record.payload.weight === "number" ? record.payload.weight : 1,
              trigger_words: text(record.payload.trigger_words),
              character_id,
            },
          ];
    }),
  };
}

/** The preset chosen in the illustration settings and the library this chat sees. */
export async function load_slot_prompt_context(
  prompt_presets: PromptPresetDraftPort,
  assets: AssetStorePort,
  prompt_preset_id: Uuid | null,
  /** `null` for a story with no chat: only the global library entries apply. */
  chat_id: string | null,
): Promise<SlotPromptContext> {
  const [preset, library] = await Promise.all([
    prompt_preset_id === null ? null : prompt_presets.load_draft(prompt_preset_id),
    load_slot_library(assets, chat_id),
  ]);
  return { preset, library };
}

/** Installs the slot regex scripts before listening, so the first marker it writes already renders. */
export class IllustrationModule implements RuntimeModule {
  readonly module_id = "illustrations";
  readonly requires: readonly string[] = [];
  readonly #service: IllustrationService;
  readonly #host: HostAdapter;
  #regex_error: string | null = null;

  constructor(service: IllustrationService, host: HostAdapter) {
    this.#service = service;
    this.#host = host;
  }

  /** Why the regex scripts could not be installed; markers then stay invisible in the chat. */
  get regex_error(): string | null {
    return this.#regex_error;
  }

  async start(): Promise<void> {
    try {
      await this.#host.sync_regex_scripts(
        slot_regex_scripts(normalize_host_locale(this.#host.get_locale())),
      );
      this.#regex_error = null;
    } catch (error) {
      this.#regex_error = error instanceof Error ? error.message : String(error);
    }
    this.#service.start();
  }

  stop(): Promise<void> {
    this.#service.stop();
    return Promise.resolve();
  }
}
