import { DEFAULT_STRIP_SETTINGS, type StripSettings } from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { computed, reactive, ref } from "vue";

import { scene_generation_input } from "../../modules/creation/creation_planning.js";
import {
  creation_payload,
  read_creation,
  type Creation,
  type CreationKind,
  type CreationScene,
  type ImageSize,
} from "../../modules/creation/creation_record.js";
import { failure_code } from "../../modules/failure.js";
import type { CreationPort } from "../contracts/creation_port.js";
import { useAssetsStore } from "./use_assets_store.js";
import { useSettingsStore } from "./use_settings_store.js";
import { useToastStore } from "./use_toast_store.js";

const EDIT_SAVE_DELAY_MS = 600;

export interface StoryDraft {
  readonly text: string;
  readonly worldbooks: readonly string[];
}

export interface PromptDraft {
  readonly positive: string;
  readonly negative: string;
  readonly size: ImageSize;
  readonly count: number;
}

/** What a plan is written to: an existing creation, or a new one when `id` is `null`. */
export interface PlanTarget {
  readonly id: string | null;
  readonly kind: CreationKind;
}

/**
 * Persistent Create Studio store. Keeps typed drafts, working edits, debounced save chains,
 * storyboarding, comic strip planning, and in-flight scene generation alive across tab switches
 * and window closes. Errors are kept as codes for `error_label`.
 */
export const useCreationStore = defineStore("creation", () => {
  /** Creations with changes that are not saved yet; everything else is read from the library. */
  const working = reactive(new Map<string, Creation>());
  /** Deleted creations and scenes that Undo can bring back; a result still on its way goes here. */
  const removed = new Map<string, Creation>();
  const removed_scenes = new Map<string, CreationScene>();
  const pending_scenes = reactive(new Set<string>());
  const chains = new Map<string, Promise<boolean>>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const selected_id = ref<string | null>(null);
  const planning = ref(false);
  const plan_error = ref<{ readonly target: PlanTarget; readonly code: string } | null>(null);
  const save_errors = reactive(new Map<string, string>());

  const mode = ref<CreationKind>("story");
  const new_story = ref<StoryDraft>({ text: "", worldbooks: [] });
  const new_prompt = ref<PromptDraft>({
    positive: "",
    negative: "",
    size: { width: 832, height: 1216 },
    count: 1,
  });
  /** Unsaved form text of existing creations, by creation id. */
  const story_edits = reactive(new Map<string, StoryDraft>());
  const prompt_edits = reactive(new Map<string, PromptDraft>());

  const list = computed<readonly Creation[]>(() => {
    const assets = useAssetsStore();
    const creations = assets.records.creation
      .map((record) => working.get(record.id) ?? read_creation(record))
      .filter((creation): creation is Creation => creation !== null);
    for (const creation of working.values()) {
      if (!creations.some((candidate) => candidate.id === creation.id)) {
        creations.push(creation);
      }
    }
    return creations.sort((a, b) => b.created_at.localeCompare(a.created_at));
  });

  const selected = computed<Creation | null>(
    () => list.value.find((creation) => creation.id === selected_id.value) ?? null,
  );

  const active_queue_count = computed<number>(() => pending_scenes.size);

  function strip_settings(): StripSettings {
    return useSettingsStore().settings?.illustration.strip ?? DEFAULT_STRIP_SETTINGS;
  }

  function get(id: string): Creation | null {
    const current = working.get(id);
    if (current !== undefined) {
      return current;
    }
    const assets = useAssetsStore();
    const record = assets.records.creation.find((candidate) => candidate.id === id);
    return record === undefined ? null : read_creation(record);
  }

  function select(id: string | null): void {
    if (plan_error.value !== null && plan_error.value.target.id === selected_id.value) {
      plan_error.value = null;
    }
    selected_id.value = id;
  }

  /** Resolves with `false` when saving failed; the edit stays and `save_errors` has the reason. */
  function persist(id: string): Promise<boolean> {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
    const assets = useAssetsStore();
    const saved = (chains.get(id) ?? Promise.resolve(true))
      .then(async () => {
        const creation = working.get(id);
        if (creation !== undefined) {
          const payload = creation_payload(creation);
          await assets.save("creation", {
            id,
            category: "creation",
            record_key: id,
            display_name: payload.display_name,
            payload,
          });
        }
        save_errors.delete(id);
        return true;
      })
      .catch((error: unknown) => {
        save_errors.set(id, failure_code(error));
        return false;
      });
    chains.set(id, saved);
    void saved.then((ok) => {
      if (ok && chains.get(id) === saved) {
        chains.delete(id);
        if (!timers.has(id)) {
          working.delete(id);
        }
      }
    });
    return saved;
  }

  /** Resolves with `false` when saving failed; the creation then exists only in memory. */
  function add(creation: Creation): Promise<boolean> {
    working.set(creation.id, creation);
    return persist(creation.id);
  }

  async function duplicate(
    id: string,
    display_name: string,
  ): Promise<{ readonly id: string; readonly saved: boolean } | null> {
    const source = get(id);
    if (source === null) {
      return null;
    }
    const payload = creation_payload(source);
    const copy: Creation = {
      ...payload,
      id: crypto.randomUUID(),
      display_name,
      created_at: new Date().toISOString(),
      scenes: payload.scenes.map((scene) => ({ ...scene, id: crypto.randomUUID() })),
    };
    return { id: copy.id, saved: await add(copy) };
  }

  function edit(
    id: string,
    change: (creation: Creation) => void,
    options: { readonly debounce?: boolean } = { debounce: false },
  ): void {
    const deleted = removed.get(id);
    if (deleted !== undefined) {
      change(deleted);
      return;
    }
    const current = get(id);
    if (current === null) {
      return;
    }
    if (!working.has(id)) {
      working.set(id, current);
    }
    change(working.get(id) ?? current);
    if (!options.debounce) {
      void persist(id);
      return;
    }
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timers.set(
      id,
      setTimeout(() => {
        void persist(id);
      }, EDIT_SAVE_DELAY_MS),
    );
  }

  async function remove(id: string, on_restored?: () => void): Promise<void> {
    if (timers.has(id)) {
      void persist(id);
    }
    await chains.get(id);
    const creation = get(id);
    if (creation === null) {
      return;
    }
    removed.set(id, creation);
    working.delete(id);
    chains.delete(id);
    save_errors.delete(id);
    if (selected_id.value === id) {
      selected_id.value = null;
    }
    const restore = (): void => {
      removed.delete(id);
      void add(creation);
      on_restored?.();
    };
    const assets = useAssetsStore();
    if (assets.records.creation.some((record) => record.id === id)) {
      await assets.remove("creation", id, undefined, restore);
      return;
    }
    // The library has no record to delete or bring back when the first save failed.
    useToastStore().defer_deletion({
      subject: { label: creation.display_name, count: 1 },
      commit: () => Promise.resolve(),
      restore,
    });
  }

  function remove_scene(id: string, scene_id: string, label: string): void {
    const scenes = get(id)?.scenes ?? [];
    const index = scenes.findIndex((scene) => scene.id === scene_id);
    const scene = scenes[index];
    if (scene === undefined) {
      return;
    }
    removed_scenes.set(scene_id, scene);
    edit(id, (creation) => {
      creation.scenes = creation.scenes.filter((candidate) => candidate.id !== scene_id);
    });
    useToastStore().defer_deletion({
      subject: { label, count: 1 },
      commit: () => {
        removed_scenes.delete(scene_id);
        return Promise.resolve();
      },
      restore: () => {
        removed_scenes.delete(scene_id);
        edit(id, (creation) => {
          creation.scenes.splice(Math.min(index, creation.scenes.length), 0, scene);
        });
      },
    });
  }

  /** Runs one plan at a time; `null` when another one is running or `plan_error` has a failure. */
  async function plan(
    target: PlanTarget,
    request: () => Promise<readonly CreationScene[]>,
  ): Promise<readonly CreationScene[] | null> {
    if (planning.value) {
      return null;
    }
    planning.value = true;
    plan_error.value = null;
    try {
      return await request();
    } catch (error) {
      plan_error.value = { target, code: failure_code(error) };
      return null;
    } finally {
      planning.value = false;
    }
  }

  async function generate(
    port: CreationPort,
    id: string,
    scene_ids: readonly string[],
  ): Promise<void> {
    const queued = scene_ids.filter((scene_id) => !pending_scenes.has(scene_id));
    for (const scene_id of queued) {
      pending_scenes.add(scene_id);
    }
    for (const scene_id of queued) {
      const creation = get(id);
      const scene = creation?.scenes.find((candidate) => candidate.id === scene_id);
      if (creation === null || scene === undefined) {
        pending_scenes.delete(scene_id);
        continue;
      }
      const strip =
        creation.kind === "strip" ? { settings: strip_settings(), style: creation.style } : null;
      let image_id: string | null = null;
      let failure: string | null = null;
      try {
        image_id = await port.generate(scene_generation_input(scene, strip));
      } catch (error) {
        failure = failure_code(error);
      }
      pending_scenes.delete(scene_id);
      edit(id, (current) => {
        const target =
          current.scenes.find((candidate) => candidate.id === scene_id) ??
          removed_scenes.get(scene_id);
        if (target === undefined) {
          return;
        }
        if (image_id !== null) {
          target.image_ids.push(image_id);
          target.active_image_id = image_id;
        }
        target.last_error = failure;
      });
    }
  }

  async function flush_all(): Promise<void> {
    const pending_ids = new Set([...timers.keys(), ...save_errors.keys()]);
    await Promise.all([...pending_ids].map((id) => persist(id)));
    await Promise.all(chains.values());
  }

  return {
    list,
    selected_id,
    selected,
    pending_scenes,
    pending: pending_scenes,
    active_queue_count,
    planning,
    plan_error,
    save_errors,
    mode,
    new_story,
    new_prompt,
    story_edits,
    prompt_edits,
    get,
    select,
    add,
    duplicate,
    edit,
    remove,
    remove_scene,
    plan,
    generate,
    flush_all,
  };
});
