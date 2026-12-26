import { DEFAULT_STRIP_SETTINGS, type StripSettings } from "@tavern-canvas/contracts";
import { defineStore } from "pinia";
import { computed, reactive, ref } from "vue";

import { scene_generation_input } from "../../modules/creation/creation_planning.js";
import {
  creation_payload,
  read_creation,
  type Creation,
  type CreationScene,
} from "../../modules/creation/creation_record.js";
import type { CreationPort } from "../contracts/creation_port.js";
import { useAssetsStore } from "./use_assets_store.js";
import { useSettingsStore } from "./use_settings_store.js";

const EDIT_SAVE_DELAY_MS = 600;

/**
 * Persistent Create Studio store. Keeps working edits, debounced save chains, storyboarding,
 * comic strip planning, and in-flight scene generation alive across tab switches and window closes.
 */
export const useCreationStore = defineStore("creation", () => {
  const working = reactive(new Map<string, Creation>());
  const pending_scenes = reactive(new Set<string>());
  const chains = new Map<string, Promise<void>>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const selected_id = ref<string | null>(null);
  const planning = ref(false);
  const last_error = ref<string | null>(null);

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
    const loaded = record === undefined ? null : read_creation(record);
    if (loaded === null) {
      return null;
    }
    working.set(id, loaded);
    return working.get(id) ?? null;
  }

  function select(id: string | null): void {
    selected_id.value = id;
    last_error.value = null;
  }

  function persist(id: string): Promise<void> {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
    const assets = useAssetsStore();
    const next = (chains.get(id) ?? Promise.resolve()).then(async () => {
      const creation = working.get(id);
      if (creation === undefined) {
        return;
      }
      const payload = creation_payload(creation);
      await assets.save("creation", {
        id,
        category: "creation",
        record_key: id,
        display_name: payload.display_name,
        payload,
      });
    });
    const settled = next.catch((error: unknown) => {
      last_error.value = error instanceof Error ? error.message : String(error);
    });
    chains.set(id, settled);
    return settled;
  }

  async function add(creation: Creation): Promise<void> {
    working.set(creation.id, creation);
    await persist(creation.id);
  }

  async function duplicate(id: string, display_name?: string): Promise<Creation | null> {
    const source = get(id);
    if (source === null) {
      return null;
    }
    const copy: Creation = {
      ...creation_payload(source),
      id: crypto.randomUUID(),
      display_name: display_name ?? `${source.display_name} Copy`,
      created_at: new Date().toISOString(),
    };
    await add(copy);
    return copy;
  }

  function edit(
    id: string,
    change: (creation: Creation) => void,
    options: { readonly debounce?: boolean } = { debounce: false },
  ): void {
    const creation = get(id);
    if (creation === null) {
      return;
    }
    change(creation);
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

  async function remove(id: string): Promise<void> {
    const timer = timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(id);
    }
    await chains.get(id);
    working.delete(id);
    chains.delete(id);
    if (selected_id.value === id) {
      selected_id.value = null;
    }
    await useAssetsStore().remove("creation", id);
  }

  async function plan_story(
    port: CreationPort,
    story: string,
    worldbooks: readonly string[],
    max_scenes?: number,
  ): Promise<readonly CreationScene[]> {
    planning.value = true;
    last_error.value = null;
    try {
      return await port.plan_story(story, worldbooks, max_scenes);
    } catch (error) {
      last_error.value = error instanceof Error ? error.message : String(error);
      throw error;
    } finally {
      planning.value = false;
    }
  }

  async function plan_strip(
    port: CreationPort,
    from: number,
    to: number,
    max_panels: number,
  ): Promise<readonly CreationScene[]> {
    planning.value = true;
    last_error.value = null;
    try {
      return await port.plan_strip(from, to, max_panels);
    } catch (error) {
      last_error.value = error instanceof Error ? error.message : String(error);
      throw error;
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
        failure = error instanceof Error ? error.message : String(error);
      }
      pending_scenes.delete(scene_id);
      edit(id, (current) => {
        const target = current.scenes.find((candidate) => candidate.id === scene_id);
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
    const pending_ids = [...timers.keys()];
    await Promise.all(pending_ids.map((id) => persist(id)));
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
    last_error,
    get,
    select,
    add,
    duplicate,
    edit,
    remove,
    plan_story,
    plan_strip,
    generate,
    flush_all,
  };
});
