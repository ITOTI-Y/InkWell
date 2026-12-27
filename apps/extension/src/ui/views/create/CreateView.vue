<script setup lang="ts">
import { DEFAULT_STRIP_SETTINGS, type StripSettings } from "@tavern-canvas/contracts";
import {
  BookOpen,
  Copy,
  Download,
  LayoutPanelTop,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Tags,
  Trash2,
} from "lucide-vue-next";
import { computed, inject, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppButton from "../../components/AppButton.vue";
import AppDialog from "../../components/AppDialog.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppInput from "../../components/AppInput.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import SegmentedControl from "../../components/SegmentedControl.vue";
import StateSurface from "../../components/StateSurface.vue";
import PromptCodeEditor from "../../components/editors/PromptCodeEditor.vue";
import {
  CrudRail,
  PageHeader,
  SectionCard,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import { CREATION_KEY, type StripMessageView } from "../../contracts/creation_port.js";
import { ACTIVE_CHAT_ID_KEY } from "../../contracts/portal_keys.js";
import { error_label } from "../../error_label.js";
import type { StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import {
  useCreationStore,
  useGalleryStore,
  useSettingsStore,
  useToastStore,
} from "../../stores/index.js";
import type { PlanTarget, PromptDraft, StoryDraft } from "../../stores/use_creation_store.js";
import type {
  Creation,
  CreationKind,
  CreationScene,
} from "../../../modules/creation/creation_record.js";
import { CodedError, failure_code } from "../../../modules/failure.js";
import { active_sizes } from "../../../modules/illustration/size_choice.js";
import ImageSizeField from "../settings/ImageSizeField.vue";
import { page_rows } from "./comic_page.js";
import CreationImage from "./CreationImage.vue";
import PanelFigure from "./PanelFigure.vue";
import SceneCard, { type ScenePatch } from "./SceneCard.vue";
import StripRange from "./StripRange.vue";

defineProps<{
  readonly state?: StudioState;
  readonly controller?: StudioController;
}>();

const { t, locale } = useI18n();
const port = inject(CREATION_KEY, null);
const active_chat_id = inject(ACTIVE_CHAT_ID_KEY, ref(null));

const creation_store = useCreationStore();
const settings_store = useSettingsStore();
const gallery_store = useGalleryStore();
const toast = useToastStore();

const STORY_MAX_LENGTH = 4000;
const PROMPT_MAX_COUNT = 4;

const strip_settings = computed<StripSettings>(
  () => settings_store.settings?.illustration.strip ?? DEFAULT_STRIP_SETTINGS,
);

const configured_story_max = computed(
  () => settings_store.settings?.illustration.story_max_scenes ?? 6,
);

const story_max_scenes = ref<number>(configured_story_max.value);
watch(configured_story_max, (next) => {
  story_max_scenes.value = next;
});

const detail_open = ref(true);
const history_search = ref("");

function media_type(image_id: string): string {
  return gallery_store.records.find((record) => record.id === image_id)?.media_type ?? "image/png";
}

async function read_image(image_id: string): Promise<Blob> {
  const bytes = await gallery_store.read_bytes(image_id);
  return new Blob([new Uint8Array(bytes)], { type: media_type(image_id) });
}

async function read_thumbnail(image_id: string): Promise<Blob> {
  const bytes = await gallery_store.read_thumbnail(image_id);
  return new Blob([new Uint8Array(bytes)], { type: "image/webp" });
}

/* ---------- Selection ---------- */

const selected = computed<Creation | null>(() => creation_store.selected);
const current_kind = computed<CreationKind>(() => selected.value?.kind ?? creation_store.mode);

function has_pictures(creation: Creation): boolean {
  return creation.scenes.some((scene) => scene.active_image_id !== null);
}

function first_view(creation: Creation | null): "plan" | "panels" {
  return creation !== null && has_pictures(creation) ? "panels" : "plan";
}

const view_mode = ref(first_view(selected.value));

function select(id: string | null): void {
  creation_store.select(id);
  detail_open.value = true;
  view_mode.value = first_view(selected.value);
}

const mode_options = computed(() => [
  { value: "story", label: t("create.mode.story") },
  { value: "prompt", label: t("create.mode.prompt") },
  { value: "strip", label: t("create.mode.strip") },
]);

/* ---------- History Rail ---------- */

const date_format = computed(
  () =>
    new Intl.DateTimeFormat(locale.value, {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
);

function kind_label(kind: CreationKind): string {
  switch (kind) {
    case "story":
      return t("create.mode.story");
    case "prompt":
      return t("create.mode.prompt");
    case "strip":
      return t("create.mode.strip");
  }
}

function kind_icon(kind: CreationKind) {
  switch (kind) {
    case "story":
      return BookOpen;
    case "prompt":
      return Tags;
    case "strip":
      return LayoutPanelTop;
  }
}

function picture_count(creation: Creation): number {
  return creation.scenes.filter((scene) => scene.active_image_id !== null).length;
}

function history_meta(creation: Creation): string {
  const count = picture_count(creation);
  const counted =
    creation.kind === "strip" ? t("create.panel_count", count) : t("create.picture_count", count);
  return `${kind_label(creation.kind)} · ${counted} · ${date_format.value.format(new Date(creation.created_at))}`;
}

function cover_image(creation: Creation): string | null {
  return creation.scenes.find((scene) => scene.active_image_id !== null)?.active_image_id ?? null;
}

const filtered_creations = computed(() => {
  const needle = history_search.value.trim().toLowerCase();
  if (needle === "") {
    return creation_store.list;
  }
  return creation_store.list.filter(
    (creation) =>
      creation.display_name.toLowerCase().includes(needle) ||
      creation.story.toLowerCase().includes(needle) ||
      kind_label(creation.kind).toLowerCase().includes(needle),
  );
});

const rail_items = computed<readonly CrudRailItem[]>(() =>
  filtered_creations.value.map((creation) => ({
    id: creation.id,
    title: creation.display_name,
    subtitle: history_meta(creation),
  })),
);

function creation_by_id(id: string): Creation | undefined {
  return creation_store.list.find((item) => item.id === id);
}

/* ---------- Rename / Duplicate / Delete ---------- */

const rename_open = ref(false);
const rename_draft = ref("");

function open_rename(): void {
  if (selected.value === null) {
    return;
  }
  rename_draft.value = selected.value.display_name;
  rename_open.value = true;
}

function confirm_rename(): void {
  const current = selected.value;
  const next = rename_draft.value.trim();
  if (current === null || next === "") {
    return;
  }
  creation_store.edit(current.id, (creation) => {
    creation.display_name = next;
  });
  rename_open.value = false;
}

const duplicating = ref(false);

async function duplicate_selected(): Promise<void> {
  const current = selected.value;
  if (current === null || duplicating.value) {
    return;
  }
  duplicating.value = true;
  const copy = await creation_store.duplicate(
    current.id,
    t("common.labels.copy_name", { name: current.display_name }),
  );
  duplicating.value = false;
  if (copy === null) {
    return;
  }
  if (creation_store.selected_id === current.id) {
    select(copy.id);
  }
  if (copy.saved) {
    toast.success(t("create.duplicated"));
  }
}

function delete_selected(): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  const deleted_id = current.id;
  select(null);
  void creation_store.remove(deleted_id, () => {
    if (creation_store.selected_id === null) {
      select(deleted_id);
    }
  });
}

/* ---------- Story Mode ---------- */

const worldbooks = ref<readonly string[]>([]);
const editing_story = computed(
  () => selected.value !== null && creation_store.story_edits.has(selected.value.id),
);
const story_draft = computed<StoryDraft>({
  get: () =>
    (selected.value === null ? undefined : creation_store.story_edits.get(selected.value.id)) ??
    creation_store.new_story,
  set: (draft) => {
    if (selected.value === null) {
      creation_store.new_story = draft;
    } else {
      creation_store.story_edits.set(selected.value.id, draft);
    }
  },
});
const story_text = computed({
  get: () => story_draft.value.text,
  set: (text) => {
    story_draft.value = { ...story_draft.value, text };
  },
});
/** Books the story already uses stay listed, so they can be removed even when they no longer exist. */
const worldbook_options = computed(() => [
  ...new Set([...worldbooks.value, ...story_draft.value.worldbooks]),
]);

onMounted(async () => {
  try {
    worldbooks.value = await settings_store.list_worldbooks();
  } catch {
    worldbooks.value = [];
  }
});

function toggle_worldbook(name: string): void {
  const chosen = story_draft.value.worldbooks;
  story_draft.value = {
    ...story_draft.value,
    worldbooks: chosen.includes(name)
      ? chosen.filter((candidate) => candidate !== name)
      : [...chosen, name],
  };
}

function title_from(text: string): string {
  const line = text.trim().split(/\r?\n/u)[0]?.trim() ?? "";
  return line.length > 28 ? `${line.slice(0, 28)}...` : line;
}

function new_creation(kind: CreationKind, display_name: string): Creation {
  return {
    id: crypto.randomUUID(),
    display_name,
    kind,
    created_at: new Date().toISOString(),
    story: "",
    worldbooks: [],
    chat_id: null,
    from_message: null,
    to_message: null,
    style: strip_settings.value.style,
    scenes: [],
  };
}

/** Opens a plan that has just arrived, unless the user has moved on to something else. */
function show_plan(target: PlanTarget, creation_id: string): void {
  if (
    creation_store.selected_id === target.id &&
    (target.id !== null || creation_store.mode === target.kind)
  ) {
    creation_store.select(creation_id);
    view_mode.value = "plan";
  }
}

async function plan_story(target_id: string | null, draft: StoryDraft): Promise<void> {
  const story = draft.text.trim();
  if (port === null || story === "") {
    return;
  }
  const target = { id: target_id, kind: "story" } as const;
  const from_edit = target_id !== null && creation_store.story_edits.has(target_id);
  const max_scenes = Math.min(12, Math.max(1, Math.round(story_max_scenes.value)));
  const scenes = await creation_store.plan(target, () =>
    port.plan_story(story, draft.worldbooks, max_scenes),
  );
  if (scenes === null) {
    return;
  }
  if (target_id === null) {
    const creation = new_creation("story", title_from(story));
    creation.story = story;
    creation.worldbooks = [...draft.worldbooks];
    creation.scenes = [...scenes];
    void creation_store.add(creation);
    if (creation_store.new_story.text === draft.text) {
      creation_store.new_story = { text: "", worldbooks: [] };
    }
    show_plan(target, creation.id);
    return;
  }
  if (from_edit && !creation_store.story_edits.has(target_id)) {
    return;
  }
  creation_store.edit(target_id, (creation) => {
    if (creation.display_name === title_from(creation.story)) {
      creation.display_name = title_from(story);
    }
    creation.story = story;
    creation.worldbooks = [...draft.worldbooks];
    creation.scenes = [...scenes];
  });
  if (creation_store.story_edits.get(target_id)?.text === draft.text) {
    creation_store.story_edits.delete(target_id);
  }
  show_plan(target, target_id);
}

function edit_story(): void {
  const current = selected.value;
  if (current !== null) {
    creation_store.story_edits.set(current.id, {
      text: current.story,
      worldbooks: current.worldbooks,
    });
  }
}

function cancel_story_edit(): void {
  if (selected.value !== null) {
    creation_store.story_edits.delete(selected.value.id);
  }
}

async function replan(): Promise<void> {
  const current = selected.value;
  if (current?.kind === "story") {
    await plan_story(current.id, { text: current.story, worldbooks: current.worldbooks });
  } else if (current?.kind === "strip") {
    await plan_strip();
  }
}

const show_story_input = computed(
  () => current_kind.value === "story" && (selected.value === null || editing_story.value),
);

/* ---------- Strip Mode ---------- */

const strip_chat_id = ref<string | null>(null);
const strip_messages = ref<readonly StripMessageView[]>([]);
const strip_error = ref<string | null>(null);
const strip_loading = ref(false);
let strip_load = 0;
const strip_from = ref(0);
const strip_to = ref(0);
const strip_style = ref<"strip" | "default">(strip_settings.value.style);
const strip_max = ref(strip_settings.value.max_panels);

const style_options = computed(() => [
  { value: "strip", label: t("create.style.strip") },
  { value: "default", label: t("create.style.default") },
]);

async function load_strip_messages(): Promise<void> {
  if (port === null) {
    return;
  }
  const current = (strip_load += 1);
  strip_loading.value = true;
  strip_error.value = null;
  try {
    const { chat_id, messages } = await port.strip_messages();
    if (current !== strip_load) {
      return;
    }
    strip_chat_id.value = chat_id;
    strip_messages.value = messages;
    const reply = messages.findLast((message) => !message.is_user) ?? messages.at(-1);
    strip_from.value = reply?.message_id ?? 0;
    strip_to.value = reply?.message_id ?? 0;
  } catch (error) {
    if (current === strip_load) {
      strip_error.value =
        failure_code(error) === "no_chat_open" ? t("create.strip_no_chat") : error_label(t, error);
      strip_messages.value = [];
    }
  } finally {
    if (current === strip_load) {
      strip_loading.value = false;
    }
  }
}

const scene_sizes = computed(() => {
  const illustration = settings_store.settings?.illustration;
  if (illustration === undefined) {
    return [];
  }
  return active_sizes(illustration, selected.value?.kind === "strip" ? active_chat_id.value : null);
});

watch(
  () => [selected.value === null && creation_store.mode === "strip", active_chat_id.value] as const,
  ([needed]) => {
    if (needed) {
      strip_style.value = strip_settings.value.style;
      strip_max.value = strip_settings.value.max_panels;
      void load_strip_messages();
    }
  },
  { immediate: true },
);

async function plan_strip(): Promise<void> {
  if (port === null) {
    return;
  }
  const current = selected.value;
  const target = { id: current?.id ?? null, kind: "strip" } as const;
  const from = current?.from_message ?? strip_from.value;
  const to = current?.to_message ?? strip_to.value;
  const chat_id = strip_chat_id.value;
  const style = strip_style.value;
  const max = current === null ? strip_max.value : strip_settings.value.max_panels;
  const scenes = await creation_store.plan(target, async () => {
    if (current !== null && (await port.strip_messages()).chat_id !== current.chat_id) {
      throw new CodedError("strip_other_chat", "The strip belongs to another chat");
    }
    return port.plan_strip(from, to, max);
  });
  if (scenes === null) {
    return;
  }
  if (target.id !== null) {
    creation_store.edit(target.id, (creation) => {
      creation.scenes = [...scenes];
    });
    show_plan(target, target.id);
    return;
  }
  const creation = new_creation(
    "strip",
    t("create.strip_title", { from: String(from), to: String(to) }),
  );
  creation.chat_id = chat_id;
  creation.from_message = from;
  creation.to_message = to;
  creation.style = style;
  creation.scenes = [...scenes];
  void creation_store.add(creation);
  show_plan(target, creation.id);
}

/* ---------- Prompt Mode ---------- */

function saved_prompt(creation: Creation): PromptDraft {
  const latest = creation.scenes.at(-1);
  return latest === undefined
    ? { positive: "", negative: "", size: { width: 832, height: 1216 }, count: 1 }
    : {
        positive: latest.positive_prompt,
        negative: latest.negative_prompt,
        size: { ...latest.size },
        count: 1,
      };
}

const prompt_draft = computed<PromptDraft>(() => {
  const current = selected.value;
  return current === null
    ? creation_store.new_prompt
    : (creation_store.prompt_edits.get(current.id) ?? saved_prompt(current));
});

function change_prompt(patch: Partial<PromptDraft>): void {
  const draft = { ...prompt_draft.value, ...patch };
  if (selected.value === null) {
    creation_store.new_prompt = draft;
  } else {
    creation_store.prompt_edits.set(selected.value.id, draft);
  }
}

/** One batch at a time, so a second tap does not generate and charge for the same pictures again. */
const prompt_running = computed(
  () => selected.value?.scenes.some((scene) => creation_store.pending.has(scene.id)) ?? false,
);

function generate_prompt(): void {
  const { positive, negative, size, count } = prompt_draft.value;
  if (port === null || positive.trim() === "" || prompt_running.value) {
    return;
  }
  const scenes: CreationScene[] = Array.from({ length: count }, () => ({
    id: crypto.randomUUID(),
    enabled: true,
    scene: "",
    excerpt: "",
    characters: [],
    size: { ...size },
    positive_prompt: positive,
    negative_prompt: negative,
    character_prompts: [],
    image_ids: [],
    active_image_id: null,
    last_error: null,
  }));
  const current = selected.value;
  let id: string;
  if (current !== null) {
    id = current.id;
    creation_store.edit(id, (creation) => {
      creation.scenes.push(...scenes);
    });
  } else {
    const creation = new_creation("prompt", title_from(positive));
    creation.scenes = scenes;
    id = creation.id;
    void creation_store.add(creation);
    creation_store.prompt_edits.set(id, creation_store.new_prompt);
    creation_store.select(id);
  }
  void creation_store.generate(
    port,
    id,
    scenes.map((scene) => scene.id),
  );
}

/* ---------- Scenes & Panels ---------- */

const enabled_count = computed(
  () => selected.value?.scenes.filter((scene) => scene.enabled).length ?? 0,
);
const to_draw = computed(
  () =>
    selected.value?.scenes.filter(
      (scene) =>
        scene.enabled && scene.active_image_id === null && !creation_store.pending.has(scene.id),
    ) ?? [],
);
const shown_panels = computed(
  () =>
    selected.value?.scenes.filter(
      (scene) =>
        scene.enabled || scene.active_image_id !== null || creation_store.pending.has(scene.id),
    ) ?? [],
);

const show_source = ref(false);
const panel_rows = computed(() => page_rows(shown_panels.value));
const exporting_page = ref(false);

function change_scene(scene_id: string, patch: ScenePatch, debounce: boolean): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  creation_store.edit(
    current.id,
    (creation) => {
      const scene = creation.scenes.find((candidate) => candidate.id === scene_id);
      if (scene !== undefined) {
        Object.assign(scene, patch);
      }
    },
    { debounce },
  );
}

function add_scene(): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  const default_size = scene_sizes.value[0] ?? { width: 832, height: 1216 };
  creation_store.edit(current.id, (creation) => {
    creation.scenes.push({
      id: crypto.randomUUID(),
      enabled: true,
      scene: "",
      excerpt: "",
      characters: [],
      size: { ...default_size },
      positive_prompt: "",
      negative_prompt: "",
      character_prompts: [],
      image_ids: [],
      active_image_id: null,
      last_error: null,
    });
  });
}

function move_scene(scene_id: string, direction: -1 | 1): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  creation_store.edit(current.id, (creation) => {
    const idx = creation.scenes.findIndex((candidate) => candidate.id === scene_id);
    const next_idx = idx + direction;
    if (idx < 0 || next_idx < 0 || next_idx >= creation.scenes.length) {
      return;
    }
    const [moved] = creation.scenes.splice(idx, 1);
    if (moved !== undefined) {
      creation.scenes.splice(next_idx, 0, moved);
    }
  });
}

function remove_scene(scene_id: string): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  const idx = current.scenes.findIndex((scene) => scene.id === scene_id);
  const removed = idx >= 0 ? current.scenes[idx] : undefined;
  if (removed === undefined) {
    return;
  }
  creation_store.remove_scene(current.id, scene_id, removed.scene || `#${String(idx + 1)}`);
}

function generate_planned(): void {
  const current = selected.value;
  if (port === null || current === null) {
    return;
  }
  const ids = to_draw.value.map((scene) => scene.id);
  view_mode.value = "panels";
  void creation_store.generate(port, current.id, ids);
}

function regenerate(scene_id: string): void {
  const current = selected.value;
  if (port !== null && current !== null) {
    void creation_store.generate(port, current.id, [scene_id]);
  }
}

async function decode_blob_image(blob: Blob): Promise<HTMLImageElement> {
  const blob_url = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve(img);
      };
      img.onerror = () => {
        reject(new CodedError("image_unreadable", "Failed to decode panel image"));
      };
      img.src = blob_url;
    });
  } finally {
    URL.revokeObjectURL(blob_url);
  }
}

async function export_comic_page_png(): Promise<void> {
  const current = selected.value;
  if (current === null || exporting_page.value) {
    return;
  }
  const rendered_rows = page_rows(
    shown_panels.value.filter((scene) => scene.active_image_id !== null),
  );
  if (rendered_rows.length === 0) {
    toast.warning(t("create.export_page_empty"));
    return;
  }
  exporting_page.value = true;
  try {
    const PAGE_WIDTH = 1440;
    const PAD = 24;
    const GAP = 16;
    const INNER_WIDTH = PAGE_WIDTH - PAD * 2;

    const loaded = new Map<string, HTMLImageElement>();
    for (const row of rendered_rows) {
      for (const cell of row.cells) {
        const image_id = cell.item.active_image_id;
        if (image_id !== null && !loaded.has(image_id)) {
          const blob = await read_image(image_id);
          loaded.set(image_id, await decode_blob_image(blob));
        }
      }
    }

    const row_heights = rendered_rows.map((row) => {
      const total_ratio = row.cells.reduce((sum, cell) => sum + cell.ratio, 0);
      const effective_width = row.narrow
        ? INNER_WIDTH * 0.5
        : INNER_WIDTH - GAP * Math.max(0, row.cells.length - 1);
      return Math.round(effective_width / Math.max(0.2, total_ratio));
    });

    const total_height =
      PAD * 2 +
      row_heights.reduce((sum, h) => sum + h, 0) +
      GAP * Math.max(0, rendered_rows.length - 1);

    const canvas = document.createElement("canvas");
    canvas.width = PAGE_WIDTH;
    canvas.height = total_height;
    const ctx = canvas.getContext("2d");
    if (ctx === null) {
      throw new CodedError("page_too_large", "The browser has no canvas of this size");
    }
    ctx.fillStyle = "#16161c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let y = PAD;
    rendered_rows.forEach((row, row_index) => {
      const h = row_heights[row_index] ?? 480;
      let x = PAD;
      row.cells.forEach((cell) => {
        const w = Math.round(h * cell.ratio);
        const image_id = cell.item.active_image_id;
        const img = image_id !== null ? loaded.get(image_id) : undefined;
        if (img !== undefined) {
          ctx.drawImage(img, x, y, w, h);
        }
        x += w + GAP;
      });
      y += h + GAP;
    });

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/png");
    });
    if (blob === null) {
      throw new CodedError("page_too_large", "The browser cannot encode a canvas of this size");
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${current.display_name || "inkwell-comic"}.png`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success(t("create.export_page_done"));
  } catch (error) {
    toast.error(t("create.save_failed", { reason: error_label(t, error) }));
  } finally {
    exporting_page.value = false;
  }
}

const work_title = computed(() => selected.value?.display_name ?? t("create.title"));
const work_description = computed(() => {
  const current = selected.value;
  if (current === null) {
    switch (creation_store.mode) {
      case "story":
        return t("create.description.story");
      case "prompt":
        return t("create.description.prompt");
      case "strip":
        return t("create.description.strip");
    }
  }
  const count = current.scenes.length;
  switch (current.kind) {
    case "story":
      return t("create.summary.story", { n: count });
    case "prompt":
      return t("create.description.prompt");
    case "strip":
      return t("create.summary.strip", {
        from: String(current.from_message ?? ""),
        to: String(current.to_message ?? ""),
        n: count,
        style: current.style === "strip" ? t("create.style.strip") : t("create.style.default"),
      });
  }
});

const displayed_error = computed(() => {
  const id = creation_store.selected_id;
  const { plan_error } = creation_store;
  if (plan_error?.target.id === id && plan_error.target.kind === current_kind.value) {
    return t("create.plan_failed", { reason: error_label(t, plan_error.code) });
  }
  const save_error = id === null ? undefined : creation_store.save_errors.get(id);
  return save_error === undefined
    ? null
    : t("create.save_failed", { reason: error_label(t, save_error) });
});
</script>

<template>
  <StateSurface
    v-if="port === null"
    status="empty"
    :empty-title="t('create.unavailable_title')"
    :empty-message="t('create.unavailable_message')"
  />

  <SplitWorkspace
    v-else
    v-model:detail-open="detail_open"
    mode="drawer"
    :rail-aria-label="t('create.history_label')"
    :back-label="t('create.history_label')"
    :detail-title="work_title"
  >
    <template #rail>
      <CrudRail
        :title="t('create.history_recent')"
        :items="rail_items"
        :selected-id="selected?.id ?? null"
        :search-query="history_search"
        :search-placeholder="t('create.search_placeholder')"
        :new-label="t('create.new')"
        :empty-text="t('create.history_empty')"
        @update:search-query="history_search = $event"
        @select="(id) => select(id)"
        @create="select(null)"
      >
        <template #filters>
          <div
            v-if="creation_store.active_queue_count > 0"
            class="flex flex-col gap-1.5 p-3 rounded-[13px] bg-[var(--iw-accent-soft)] border border-[var(--iw-accent)]/25"
            data-testid="create-pinia-queue-card"
          >
            <div
              class="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--iw-accent-text)]"
            >
              <span class="inline-flex items-center gap-1.5">
                <span class="iw-dot iw-dot--pulse" />
                <span>{{
                  t("create.queue_active", { n: creation_store.active_queue_count })
                }}</span>
              </span>
            </div>
            <div class="iw-meter-track">
              <div class="iw-meter-fill w-2/3 animate-pulse" />
            </div>
            <span class="text-[11.5px] text-[var(--iw-text-muted)]">
              {{ t("create.queue_persists_hint") }}
            </span>
          </div>
        </template>

        <template #item-leading="{ item }">
          <span class="iw-rail-thumb inline-grid place-items-center text-[var(--iw-text-muted)]">
            <CreationImage
              v-if="creation_by_id(item.id) && cover_image(creation_by_id(item.id)!) !== null"
              :image-id="cover_image(creation_by_id(item.id)!) ?? ''"
              alt=""
              image-class="w-full h-full object-cover"
              :read-image="read_thumbnail"
            >
              <AppIcon :icon="kind_icon(creation_by_id(item.id)!.kind)" :size="18" />
            </CreationImage>
            <AppIcon
              v-else-if="creation_by_id(item.id)"
              :icon="kind_icon(creation_by_id(item.id)!.kind)"
              :size="18"
            />
          </span>
        </template>
      </CrudRail>
    </template>

    <template #drawer-actions>
      <AppButton
        :icon="Plus"
        :label="t('create.new')"
        variant="soft"
        size="xs"
        @click="select(null)"
      />
    </template>

    <div class="iw-main-inner">
      <PageHeader
        :title="work_title"
        :subtitle="work_description"
        :badge="kind_label(current_kind)"
        badge-variant="accent"
      >
        <template v-if="selected !== null" #actions>
          <AppButton
            :icon="Pencil"
            :label="t('create.rename')"
            variant="ghost"
            size="sm"
            @click="open_rename"
          />
          <AppButton
            :icon="Copy"
            :label="t('create.duplicate')"
            variant="ghost"
            size="sm"
            :pending="duplicating"
            @click="() => void duplicate_selected()"
          />
          <AppButton
            :icon="Trash2"
            :label="t('create.delete')"
            variant="destructive"
            size="sm"
            @click="delete_selected"
          />
        </template>
      </PageHeader>

      <div class="iw-row iw-row--between">
        <SegmentedControl
          v-if="selected === null"
          v-model="creation_store.mode"
          :options="mode_options"
          :label="t('create.mode_label')"
        />
        <span
          v-if="creation_store.active_queue_count > 0"
          class="iw-badge iw-badge--accent iw-badge--pill"
        >
          <span class="iw-dot iw-dot--pulse" />
          {{ t("create.queue_active", { n: creation_store.active_queue_count }) }}
        </span>
      </div>

      <p v-if="displayed_error !== null" class="iw-field-error" role="alert">
        {{ displayed_error }}
      </p>

      <!-- Story input, for a new story or a story being rewritten. -->
      <SectionCard
        v-if="show_story_input"
        :title="t('create.story_label')"
        :subtitle="t('create.plan_story_hint', { n: story_max_scenes })"
      >
        <template #header-action>
          <span class="iw-badge iw-mono tc-tabular-nums">
            {{ story_text.length }} / {{ STORY_MAX_LENGTH }}
          </span>
        </template>

        <textarea
          v-model="story_text"
          class="iw-textarea !min-h-[120px]"
          :maxlength="STORY_MAX_LENGTH"
          :placeholder="t('create.story_placeholder')"
          :aria-label="t('create.story_label')"
        />

        <div class="iw-grid-asymmetric">
          <FieldGroup
            v-if="worldbook_options.length > 0"
            :label="t('create.worldbooks_label')"
            :hint="t('create.worldbooks_hint')"
          >
            <div class="iw-row flex-wrap gap-2">
              <button
                v-for="name in worldbook_options"
                :key="name"
                type="button"
                class="iw-chip"
                :class="story_draft.worldbooks.includes(name) && 'is-active'"
                :aria-pressed="story_draft.worldbooks.includes(name)"
                @click="toggle_worldbook(name)"
              >
                <AppIcon :icon="BookOpen" :size="14" />
                {{ name }}
              </button>
            </div>
          </FieldGroup>

          <FieldGroup :label="t('create.max_scenes_label')">
            <template #default="{ fieldId }">
              <div class="iw-row gap-3">
                <NumberStepper
                  :id="fieldId"
                  :model-value="story_max_scenes"
                  :label="t('create.max_scenes_label')"
                  :min="1"
                  :max="12"
                  :increment-label="t('common.actions.increase')"
                  :decrement-label="t('common.actions.decrease')"
                  data-testid="create-story-max-scenes"
                  @update:model-value="story_max_scenes = $event ?? 6"
                />
                <AppButton
                  :icon="Sparkles"
                  :label="t('create.plan_story')"
                  variant="primary"
                  :pending="creation_store.planning"
                  :disabled="story_text.trim() === ''"
                  @click="() => void plan_story(selected?.id ?? null, story_draft)"
                />
                <AppButton
                  v-if="editing_story"
                  :label="t('common.actions.cancel')"
                  variant="ghost"
                  @click="cancel_story_edit"
                />
              </div>
            </template>
          </FieldGroup>
        </div>
      </SectionCard>

      <!-- A planned story, folded to a summary card. -->
      <SectionCard
        v-else-if="selected !== null && selected.kind === 'story'"
        variant="tinted"
        :title="
          selected.worldbooks.length > 0
            ? t('create.story_summary_books', {
                n: selected.story.length,
                books: selected.worldbooks.join(locale === 'zh-CN' ? '、' : ', '),
              })
            : t('create.story_summary', { n: selected.story.length })
        "
      >
        <template #header-action>
          <AppButton
            :icon="Pencil"
            :label="t('create.edit_story')"
            variant="ghost"
            size="sm"
            @click="edit_story"
          />
        </template>
        <p class="m-0 text-[13px] text-[var(--iw-text-secondary)] leading-relaxed line-clamp-3">
          {{ selected.story }}
        </p>
      </SectionCard>

      <!-- Prompt form, new or adding to a prompt creation. -->
      <template v-if="current_kind === 'prompt'">
        <SectionCard :title="t('create.mode.prompt')" :subtitle="t('create.generate_hint')">
          <PromptCodeEditor
            :model-value="prompt_draft.positive"
            mode="danbooru"
            :label="t('create.positive_label')"
            :placeholder="t('create.positive_hint')"
            @update:model-value="change_prompt({ positive: $event })"
          />

          <PromptCodeEditor
            :model-value="prompt_draft.negative"
            mode="danbooru"
            compact
            :label="t('create.negative_label')"
            @update:model-value="change_prompt({ negative: $event })"
          />

          <div class="iw-grid-asymmetric">
            <ImageSizeField
              :model-value="prompt_draft.size"
              @update:model-value="change_prompt({ size: $event })"
            />
            <FieldGroup :label="t('create.count_label')">
              <template #default="{ fieldId }">
                <div class="iw-row gap-3">
                  <NumberStepper
                    :id="fieldId"
                    :model-value="prompt_draft.count"
                    :label="t('create.count_label')"
                    :min="1"
                    :max="PROMPT_MAX_COUNT"
                    :increment-label="t('common.actions.increase')"
                    :decrement-label="t('common.actions.decrease')"
                    @update:model-value="change_prompt({ count: $event ?? 1 })"
                  />
                  <AppButton
                    :icon="Sparkles"
                    :label="t('create.generate_count', { n: prompt_draft.count })"
                    variant="primary"
                    :pending="prompt_running"
                    :disabled="prompt_draft.positive.trim() === ''"
                    @click="generate_prompt"
                  />
                </div>
              </template>
            </FieldGroup>
          </div>
        </SectionCard>

        <div v-if="selected !== null && selected.scenes.length > 0" class="iw-grid-2">
          <PanelFigure
            v-for="(scene, index) in selected.scenes"
            :key="scene.id"
            :scene="scene"
            :index="index"
            :pending="creation_store.pending.has(scene.id)"
            :numbered="false"
            layout="list"
            :source="null"
            :read-image="read_image"
            @regenerate="regenerate(scene.id)"
            @update:prompt="change_scene(scene.id, { positive_prompt: $event }, true)"
          />
        </div>
      </template>

      <!-- Strip range, before planning. -->
      <SectionCard
        v-if="selected === null && creation_store.mode === 'strip'"
        :title="t('create.mode.strip')"
        :subtitle="t('create.plan_strip_hint')"
      >
        <StateSurface
          v-if="strip_loading || strip_error !== null"
          :status="strip_loading ? 'loading' : 'error'"
          min-height="160px"
          :error-message="strip_error ?? ''"
        />
        <template v-else>
          <StripRange
            :messages="strip_messages"
            :from="strip_from"
            :to="strip_to"
            @change="(from, to) => ((strip_from = from), (strip_to = to))"
          />

          <div class="iw-grid-2">
            <FieldGroup :label="t('create.style_label')">
              <SegmentedControl
                v-model="strip_style"
                :options="style_options"
                :label="t('create.style_label')"
              />
            </FieldGroup>

            <FieldGroup :label="t('create.max_panels_label')">
              <template #default="{ fieldId }">
                <NumberStepper
                  :id="fieldId"
                  :model-value="strip_max"
                  :label="t('create.max_panels_label')"
                  :min="1"
                  :max="12"
                  :increment-label="t('common.actions.increase')"
                  :decrement-label="t('common.actions.decrease')"
                  @update:model-value="strip_max = $event ?? strip_settings.max_panels"
                />
              </template>
            </FieldGroup>
          </div>

          <div class="iw-row justify-end">
            <AppButton
              :icon="LayoutPanelTop"
              :label="t('create.plan_strip')"
              variant="primary"
              :pending="creation_store.planning"
              :disabled="strip_messages.length === 0"
              @click="() => void plan_strip()"
            />
          </div>
        </template>
      </SectionCard>

      <!-- Scene confirmation / storyboard list. -->
      <section
        v-if="
          selected !== null && selected.kind !== 'prompt' && view_mode === 'plan' && !editing_story
        "
        class="iw-stack iw-stack--sm"
      >
        <div class="iw-row iw-row--between">
          <div class="iw-row gap-2">
            <h2 class="iw-card-title">
              {{ selected.kind === "strip" ? t("create.panels_title") : t("create.scenes_title") }}
            </h2>
            <span class="iw-badge iw-badge--pill">
              {{ t("create.scenes_selected", { n: enabled_count, total: selected.scenes.length }) }}
            </span>
          </div>

          <div class="iw-row gap-2">
            <AppButton
              :icon="Plus"
              :label="t('create.scene_add')"
              variant="soft"
              size="sm"
              @click="add_scene"
            />
            <AppButton
              :icon="RefreshCw"
              :label="t('create.replan')"
              variant="ghost"
              size="sm"
              :pending="creation_store.planning"
              @click="() => void replan()"
            />
            <AppButton
              v-if="has_pictures(selected)"
              :label="t('create.show_panels')"
              variant="secondary"
              size="sm"
              @click="view_mode = 'panels'"
            />
            <AppButton
              :icon="Sparkles"
              :label="t('create.generate_count', { n: to_draw.length })"
              variant="primary"
              size="sm"
              :disabled="to_draw.length === 0"
              @click="generate_planned"
            />
          </div>
        </div>

        <div v-if="selected.scenes.length === 0" class="iw-empty">
          {{ t("create.scenes_empty") }}
        </div>

        <SceneCard
          v-for="(scene, index) in selected.scenes"
          :key="scene.id"
          :scene="scene"
          :index="index"
          :total="selected.scenes.length"
          :pending="creation_store.pending.has(scene.id)"
          :sizes="scene_sizes"
          :read-image="read_image"
          @change="(patch, debounce) => change_scene(scene.id, patch, debounce)"
          @move="(dir) => move_scene(scene.id, dir)"
          @generate="regenerate(scene.id)"
          @remove="remove_scene(scene.id)"
        />
      </section>

      <!-- Finished comic / storyboard page. -->
      <SectionCard
        v-if="selected !== null && selected.kind !== 'prompt' && view_mode === 'panels'"
        :title="kind_label(selected.kind)"
        :subtitle="t('create.panels_saved')"
      >
        <template #header-action>
          <div class="iw-row gap-2">
            <button
              type="button"
              class="iw-chip"
              :class="show_source && 'is-active'"
              :aria-pressed="show_source"
              @click="show_source = !show_source"
            >
              {{ t("create.show_source") }}
            </button>
            <AppButton
              :icon="Pencil"
              :label="t('create.edit_scenes')"
              variant="ghost"
              size="sm"
              @click="view_mode = 'plan'"
            />
            <AppButton
              :icon="Download"
              :label="t('create.export_page')"
              variant="primary"
              size="sm"
              :pending="exporting_page"
              data-testid="create-export-page-png"
              @click="() => void export_comic_page_png()"
            />
          </div>
        </template>

        <div class="flex flex-col gap-3 p-3 rounded-[var(--iw-r-card)] bg-[var(--iw-sunken)]">
          <div
            v-for="row in panel_rows"
            :key="row.cells[0]?.item.id"
            class="flex flex-col sm:flex-row gap-3 items-stretch"
            :class="row.narrow && 'sm:max-w-[50%]'"
            :data-narrow="String(row.narrow)"
          >
            <PanelFigure
              v-for="cell in row.cells"
              :key="cell.item.id"
              class="sm:[flex:var(--panel-ratio)_1_0px]"
              :style="{ '--panel-ratio': cell.ratio }"
              :scene="cell.item"
              :index="cell.index"
              :pending="creation_store.pending.has(cell.item.id)"
              :numbered="true"
              layout="page"
              :source="show_source && cell.item.excerpt !== '' ? cell.item.excerpt : null"
              :read-image="read_image"
              @regenerate="regenerate(cell.item.id)"
              @update:prompt="change_scene(cell.item.id, { positive_prompt: $event }, true)"
            />
          </div>
        </div>
      </SectionCard>
    </div>

    <AppDialog
      :open="rename_open"
      :title="t('create.rename_title')"
      :close-label="t('common.actions.close')"
      size="sm"
      @update:open="(value) => (rename_open = value)"
    >
      <FieldGroup :label="t('common.labels.name')">
        <template #default="{ fieldId }">
          <AppInput :id="fieldId" v-model="rename_draft" @keydown.enter.prevent="confirm_rename" />
        </template>
      </FieldGroup>
      <template #footer>
        <AppButton
          :label="t('common.actions.cancel')"
          variant="ghost"
          @click="rename_open = false"
        />
        <AppButton
          :label="t('common.actions.save')"
          variant="primary"
          :disabled="rename_draft.trim() === ''"
          @click="confirm_rename"
        />
      </template>
    </AppDialog>
  </SplitWorkspace>
</template>
