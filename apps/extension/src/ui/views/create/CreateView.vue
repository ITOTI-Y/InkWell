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
import type { StudioState } from "../../contracts/view_models.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import {
  useCreationStore,
  useGalleryStore,
  useSettingsStore,
  useToastStore,
} from "../../stores/index.js";
import type {
  Creation,
  CreationKind,
  CreationScene,
  ImageSize,
} from "../../../modules/creation/creation_record.js";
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

const action_error = ref<string | null>(null);
const detail_open = ref(true);
const history_search = ref("");

function reason(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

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
const view_mode = ref<"plan" | "panels">("plan");
const editing_story = ref(false);
const mode = ref<CreationKind>("story");
const current_kind = computed<CreationKind>(() => selected.value?.kind ?? mode.value);

function has_pictures(creation: Creation): boolean {
  return creation.scenes.some((scene) => scene.active_image_id !== null);
}

function select(id: string | null): void {
  action_error.value = null;
  editing_story.value = false;
  creation_store.select(id);
  detail_open.value = true;
  const creation = id === null ? null : creation_store.get(id);
  view_mode.value = creation !== null && has_pictures(creation) ? "panels" : "plan";
  if (creation?.kind === "prompt") {
    const first = creation.scenes[0];
    if (first !== undefined) {
      prompt_positive.value = first.positive_prompt;
      prompt_negative.value = first.negative_prompt;
      prompt_size.value = { ...first.size };
    }
  }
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

async function duplicate_selected(): Promise<void> {
  const current = selected.value;
  if (current === null) {
    return;
  }
  const copy = await creation_store.duplicate(current.id);
  if (copy !== null) {
    select(copy.id);
    toast.success(t("create.duplicated"));
  }
}

function delete_selected(): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  const snapshot: Creation = JSON.parse(JSON.stringify(current)) as Creation;
  const deleted_id = current.id;
  select(null);
  void creation_store.remove(deleted_id).catch((error: unknown) => {
    action_error.value = t("create.save_failed", { reason: reason(error) });
  });
  toast.push({
    title: t("app.deletion.deleted_named", { name: snapshot.display_name }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: async () => {
        await creation_store.add(snapshot);
        select(snapshot.id);
      },
    },
  });
}

/* ---------- Story Mode ---------- */

const story_text = ref("");
const worldbooks = ref<readonly string[]>([]);
const chosen_worldbooks = ref<readonly string[]>([]);

onMounted(async () => {
  try {
    worldbooks.value = await settings_store.list_worldbooks();
  } catch {
    worldbooks.value = [];
  }
});

function toggle_worldbook(name: string): void {
  chosen_worldbooks.value = chosen_worldbooks.value.includes(name)
    ? chosen_worldbooks.value.filter((candidate) => candidate !== name)
    : [...chosen_worldbooks.value, name];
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

async function plan_story(): Promise<void> {
  const story = story_text.value.trim();
  if (port === null || story === "" || creation_store.planning) {
    return;
  }
  action_error.value = null;
  const max_scenes = Math.min(12, Math.max(1, Math.round(story_max_scenes.value)));
  try {
    const scenes = await creation_store.plan_story(
      port,
      story,
      chosen_worldbooks.value,
      max_scenes,
    );
    const current = selected.value;
    if (current !== null && current.kind === "story") {
      creation_store.edit(current.id, (creation) => {
        creation.story = story;
        creation.worldbooks = [...chosen_worldbooks.value];
        creation.display_name = title_from(story);
        creation.scenes = [...scenes];
      });
    } else {
      const creation = new_creation("story", title_from(story));
      creation.story = story;
      creation.worldbooks = [...chosen_worldbooks.value];
      creation.scenes = [...scenes];
      await creation_store.add(creation);
      creation_store.select(creation.id);
    }
    editing_story.value = false;
    story_text.value = "";
    chosen_worldbooks.value = [];
    view_mode.value = "plan";
  } catch (error) {
    action_error.value = t("create.plan_failed", { reason: reason(error) });
  }
}

function edit_story(): void {
  const current = selected.value;
  if (current === null) {
    return;
  }
  story_text.value = current.story;
  chosen_worldbooks.value = current.worldbooks.filter((name) => worldbooks.value.includes(name));
  editing_story.value = true;
}

async function replan(): Promise<void> {
  const current = selected.value;
  if (current === null) {
    return;
  }
  if (current.kind === "story") {
    story_text.value = current.story;
    chosen_worldbooks.value = [...current.worldbooks];
    await plan_story();
  } else if (current.kind === "strip") {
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
  strip_loading.value = true;
  strip_error.value = null;
  try {
    const { chat_id, messages } = await port.strip_messages();
    strip_chat_id.value = chat_id;
    strip_messages.value = messages;
    const reply = messages.findLast((message) => !message.is_user) ?? messages.at(-1);
    strip_from.value = reply?.message_id ?? 0;
    strip_to.value = reply?.message_id ?? 0;
  } catch {
    strip_error.value = t("create.strip_no_chat");
    strip_messages.value = [];
  } finally {
    strip_loading.value = false;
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
  () => [selected.value === null && mode.value === "strip", active_chat_id.value] as const,
  ([needed]) => {
    if (needed) {
      strip_style.value = strip_settings.value.style;
      strip_max.value = strip_settings.value.max_panels;
      void load_strip_messages();
    }
  },
);

async function plan_strip(): Promise<void> {
  if (port === null || creation_store.planning) {
    return;
  }
  const current = selected.value;
  const from = current?.from_message ?? strip_from.value;
  const to = current?.to_message ?? strip_to.value;
  action_error.value = null;
  try {
    if (current !== null) {
      const { chat_id } = await port.strip_messages();
      if (chat_id !== current.chat_id) {
        throw new Error(t("create.strip_other_chat"));
      }
    }
    const max = current === null ? strip_max.value : strip_settings.value.max_panels;
    const scenes = await creation_store.plan_strip(port, from, to, max);
    if (current !== null) {
      creation_store.edit(current.id, (creation) => {
        creation.scenes = [...scenes];
      });
    } else {
      const creation = new_creation(
        "strip",
        t("create.strip_title", { from: String(from), to: String(to) }),
      );
      creation.chat_id = strip_chat_id.value;
      creation.from_message = from;
      creation.to_message = to;
      creation.style = strip_style.value;
      creation.scenes = [...scenes];
      await creation_store.add(creation);
      creation_store.select(creation.id);
    }
    view_mode.value = "plan";
  } catch (error) {
    action_error.value = t("create.plan_failed", { reason: reason(error) });
  }
}

/* ---------- Prompt Mode ---------- */

const prompt_positive = ref("");
const prompt_negative = ref("");
const prompt_size = ref<ImageSize>({ width: 832, height: 1216 });
const prompt_count = ref(1);

async function generate_prompt(): Promise<void> {
  if (port === null || prompt_positive.value.trim() === "") {
    return;
  }
  action_error.value = null;
  const scenes: CreationScene[] = Array.from({ length: prompt_count.value }, () => ({
    id: crypto.randomUUID(),
    enabled: true,
    scene: "",
    excerpt: "",
    characters: [],
    size: { ...prompt_size.value },
    positive_prompt: prompt_positive.value,
    negative_prompt: prompt_negative.value,
    character_prompts: [],
    image_ids: [],
    active_image_id: null,
    last_error: null,
  }));
  const current = selected.value;
  let id: string;
  if (current !== null && current.kind === "prompt") {
    id = current.id;
    creation_store.edit(id, (creation) => {
      creation.scenes.push(...scenes);
    });
  } else {
    const creation = new_creation("prompt", title_from(prompt_positive.value));
    creation.scenes = scenes;
    await creation_store.add(creation);
    creation_store.select(creation.id);
    id = creation.id;
  }
  await creation_store.generate(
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
  const snapshot: CreationScene = JSON.parse(JSON.stringify(removed)) as CreationScene;
  const creation_id = current.id;
  creation_store.edit(creation_id, (creation) => {
    creation.scenes = creation.scenes.filter((scene) => scene.id !== scene_id);
  });
  toast.push({
    title: t("app.deletion.deleted_named", { name: snapshot.scene || `#${String(idx + 1)}` }),
    tone: "warning",
    duration_ms: 8000,
    action: {
      label: t("app.deletion.undo"),
      on_click: () => {
        creation_store.edit(creation_id, (creation) => {
          if (!creation.scenes.some((scene) => scene.id === snapshot.id)) {
            creation.scenes.splice(Math.min(idx, creation.scenes.length), 0, snapshot);
          }
        });
      },
    },
  });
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
        reject(new Error("Failed to decode panel image"));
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
      return;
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
    if (blob !== null) {
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${current.display_name || "inkwell-comic"}.png`;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(t("create.export_page_done"));
    }
  } catch (error) {
    toast.error(t("create.save_failed", { reason: reason(error) }));
  } finally {
    exporting_page.value = false;
  }
}

const work_title = computed(() => selected.value?.display_name ?? t("create.title"));
const work_description = computed(() => {
  const current = selected.value;
  if (current === null) {
    switch (mode.value) {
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

const displayed_error = computed(() => action_error.value ?? creation_store.last_error);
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
            />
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
          v-model="mode"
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
            v-if="worldbooks.length > 0"
            :label="t('create.worldbooks_label')"
            :hint="t('create.worldbooks_hint')"
          >
            <div class="iw-row flex-wrap gap-2">
              <button
                v-for="name in worldbooks"
                :key="name"
                type="button"
                class="iw-chip"
                :class="chosen_worldbooks.includes(name) && 'is-active'"
                :aria-pressed="chosen_worldbooks.includes(name)"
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
                  @click="() => void plan_story()"
                />
                <AppButton
                  v-if="editing_story"
                  :label="t('common.actions.cancel')"
                  variant="ghost"
                  @click="editing_story = false"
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
                books: selected.worldbooks.join('、'),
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
            v-model="prompt_positive"
            mode="danbooru"
            :label="t('create.positive_label')"
            :placeholder="t('create.positive_hint')"
          />

          <PromptCodeEditor
            v-model="prompt_negative"
            mode="danbooru"
            compact
            :label="t('create.negative_label')"
          />

          <div class="iw-grid-asymmetric">
            <ImageSizeField v-model="prompt_size" />
            <FieldGroup :label="t('create.count_label')">
              <template #default="{ fieldId }">
                <div class="iw-row gap-3">
                  <NumberStepper
                    :id="fieldId"
                    :model-value="prompt_count"
                    :label="t('create.count_label')"
                    :min="1"
                    :max="PROMPT_MAX_COUNT"
                    :increment-label="t('common.actions.increase')"
                    :decrement-label="t('common.actions.decrease')"
                    @update:model-value="prompt_count = $event ?? 1"
                  />
                  <AppButton
                    :icon="Sparkles"
                    :label="t('create.generate_count', { n: prompt_count })"
                    variant="primary"
                    :disabled="prompt_positive.trim() === ''"
                    @click="() => void generate_prompt()"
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
        v-if="selected === null && mode === 'strip'"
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

          <div class="iw-row iw-row--between">
            <span class="iw-hint">{{ t("create.plan_strip_hint") }}</span>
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
              :style="{ flex: `${String(cell.ratio)} 1 0` }"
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
