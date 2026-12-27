<script setup lang="ts">
import {
  NovelAiGenerationDefaultsSchema,
  NovelAiNoiseScheduleSchema,
  NovelAiSamplerSchema,
  novelai_ignored_parameters,
  resolve_novelai_model,
  type NovelAiAccountStatus,
  type NovelAiGenerationDefaults,
  type Uuid,
} from "@tavern-canvas/contracts";
import { AlertTriangle, Check, RefreshCw } from "lucide-vue-next";
import { getActivePinia } from "pinia";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import {
  DEFAULT_NOVELAI_MODEL_ID,
  novelai_default_parameters,
} from "../../../modules/novelai/novelai_request_defaults.js";
import AppButton from "../../components/AppButton.vue";
import AppCheckbox from "../../components/AppCheckbox.vue";
import AppIcon from "../../components/AppIcon.vue";
import AppSelect from "../../components/AppSelect.vue";
import AppSlider from "../../components/AppSlider.vue";
import AppSwitch from "../../components/AppSwitch.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import SectionCard from "../../components/layout/SectionCard.vue";
import type {
  AssetRecordSummary,
  ProviderProfileSummary,
} from "../../contracts/ui_capabilities.js";
import type { StudioController } from "../../controllers/studio_controller.js";
import { error_label } from "../../error_label.js";
import { useToastStore } from "../../stores/index.js";
import ImageSizeField from "./ImageSizeField.vue";
import { FREE_PIXELS } from "./image_size.js";
import {
  ignored_parameter_label,
  NOISE_SCHEDULE_NAMES,
  SAMPLER_NAMES,
  TIER_NAMES,
} from "./novelai_labels.js";
import { use_saved_draft } from "./saved_draft.js";

const props = withDefaults(
  defineProps<{
    readonly profile: ProviderProfileSummary;
    readonly vibes: readonly AssetRecordSummary[];
    readonly controller: StudioController;
    readonly embedded?: boolean;
  }>(),
  {
    embedded: false,
  },
);

const { t, d } = useI18n();
const active_pinia = getActivePinia();
const toast_store = active_pinia !== undefined ? useToastStore(active_pinia) : null;

const QUICK_SIZES = [
  { width: 832, height: 1216 },
  { width: 1216, height: 832 },
  { width: 1024, height: 1024 },
  { width: 1024, height: 1536 },
] as const;

const model_id = computed(() => {
  const saved = props.profile.model_id;
  return saved != null && resolve_novelai_model(saved) !== null ? saved : DEFAULT_NOVELAI_MODEL_ID;
});

function initial_defaults(): NovelAiGenerationDefaults {
  if (props.profile.novelai_defaults !== null) {
    return {
      ...props.profile.novelai_defaults,
      vibe_asset_ids: [...props.profile.novelai_defaults.vibe_asset_ids],
    };
  }
  const parameters = novelai_default_parameters(model_id.value);
  return {
    width: parameters.width,
    height: parameters.height,
    steps: parameters.steps,
    scale: parameters.scale,
    cfg_rescale: parameters.cfg_rescale,
    sampler: parameters.sampler,
    noise_schedule: parameters.noise_schedule,
    smea: parameters.smea,
    dyn: parameters.dyn,
    variety_plus: parameters.variety_plus,
    vibe_asset_ids: [],
  };
}

const draft = ref<NovelAiGenerationDefaults>(initial_defaults());
const { is_dirty, begin_save } = use_saved_draft(draft);
defineExpose({ is_dirty });
const save_pending = ref(false);
const save_error = ref<string | null>(null);

function patch(partial: Partial<NovelAiGenerationDefaults>): void {
  draft.value = { ...draft.value, ...partial };
  save_error.value = null;
}

const validation_error = computed(() =>
  NovelAiGenerationDefaultsSchema.safeParse(draft.value).success
    ? null
    : t("settings.novelai.invalid_size"),
);

const ignored = computed(() => {
  const resolved = resolve_novelai_model(model_id.value);
  return resolved === null ? [] : novelai_ignored_parameters(resolved.profile, draft.value);
});

const opus_free = computed(
  () => draft.value.width * draft.value.height <= FREE_PIXELS && draft.value.steps <= 28,
);

const account = ref<NovelAiAccountStatus | null>(null);
const account_error = ref<string | null>(null);
/** A network-level failure: offline, or the browser refused a cross-origin request. */
const account_unreachable = ref(false);
const NOVELAI_ACCOUNT_URL = "https://novelai.net/image";
const account_pending = ref(false);

async function refresh_account(): Promise<void> {
  account_pending.value = true;
  account_error.value = null;
  account_unreachable.value = false;
  try {
    account.value = await props.controller.load_novelai_account(props.profile.id);
  } catch (error) {
    account_unreachable.value = error instanceof Error && error.name === "ProviderNetworkError";
    account_error.value = error_label(t, error);
  } finally {
    account_pending.value = false;
  }
}

const sampler_options = NovelAiSamplerSchema.options.map((value) => ({
  value,
  label: SAMPLER_NAMES[value],
}));
const noise_options = NovelAiNoiseScheduleSchema.options.map((value) => ({
  value,
  label: NOISE_SCHEDULE_NAMES[value],
}));

function set_enum(
  key: "sampler" | "noise_schedule",
  options: readonly string[],
  value: string,
): void {
  if (options.includes(value)) {
    patch({ [key]: value });
  }
}

/** Only entries with an attached image can be sent as vibe references. */
const usable_vibes = computed(() =>
  props.vibes.filter(
    (vibe) =>
      (typeof vibe.payload.image === "string" || typeof vibe.payload.image_sha256 === "string") &&
      (vibe.payload.provider === undefined || vibe.payload.provider === "novelai"),
  ),
);

function toggle_vibe(vibe_id: Uuid, selected: boolean): void {
  const ids = draft.value.vibe_asset_ids.filter((id) => id !== vibe_id);
  patch({ vibe_asset_ids: selected ? [...ids, vibe_id] : ids });
}

const MAX_VIBES = 16;
const vibes_full = computed(() => draft.value.vibe_asset_ids.length >= MAX_VIBES);

async function save(): Promise<void> {
  if (validation_error.value !== null || save_pending.value) {
    return;
  }
  save_pending.value = true;
  const mark_saved = begin_save();
  save_error.value = null;
  try {
    await props.controller.save_novelai_defaults(props.profile.id, draft.value);
    mark_saved();
    toast_store?.success(t("settings.novelai.saved"));
  } catch (error) {
    save_error.value = t("settings.novelai.save_failed", { reason: error_label(t, error) });
  } finally {
    save_pending.value = false;
  }
}
</script>

<template>
  <component
    :is="embedded ? 'div' : SectionCard"
    :title="embedded ? undefined : t('settings.novelai.title', { name: profile.display_name })"
    class="iw-stack iw-stack--sm"
    data-testid="novelai-settings"
  >
    <div
      class="flex flex-col gap-2.5 rounded-xl border border-[var(--iw-hairline)] bg-[var(--iw-sunken)] p-3.5"
    >
      <div class="iw-row iw-row--between">
        <div class="iw-row">
          <span
            class="iw-badge iw-badge--pill"
            :class="opus_free ? 'iw-badge--success' : 'iw-badge--warning'"
          >
            {{
              opus_free ? t("settings.size_sets.free_badge") : t("settings.size_sets.costs_anlas")
            }}
          </span>
          <span
            v-if="account !== null"
            class="iw-mono text-[13px] font-semibold text-[var(--iw-text)]"
            data-testid="novelai-account"
          >
            {{
              t("settings.novelai.account_summary", {
                tier: TIER_NAMES[account.tier],
                anlas: account.anlas,
                expires: d(new Date(account.expires_at), "short_date"),
              })
            }}
          </span>
        </div>
        <AppButton
          :label="t('settings.novelai.refresh_account')"
          :icon="RefreshCw"
          variant="soft"
          size="xs"
          :pending="account_pending"
          @click="void refresh_account()"
        />
      </div>

      <p v-if="account_unreachable" class="iw-hint m-0" data-testid="novelai-account-unreachable">
        {{ t("settings.novelai.account_unreachable") }}
        <a
          :href="NOVELAI_ACCOUNT_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="font-medium text-[var(--iw-accent-text)] underline"
        >
          {{ t("settings.novelai.account_open_site") }}
        </a>
      </p>
      <p v-else-if="account_error !== null" class="iw-field-error m-0" role="alert">
        {{ account_error }}
      </p>
    </div>

    <div
      v-if="ignored.length > 0"
      class="flex items-start gap-2.5 rounded-lg bg-[var(--iw-warning-soft)] px-3.5 py-2.5 text-[12.5px] text-[var(--iw-text)]"
      data-testid="novelai-ignored"
    >
      <AppIcon :icon="AlertTriangle" :size="15" class="mt-0.5 shrink-0 text-[var(--iw-warning)]" />
      <div class="iw-stack iw-stack--xs">
        <span class="font-semibold">{{ t("settings.novelai.ignored_title") }}</span>
        <span>{{ ignored.map((item) => ignored_parameter_label(t, item)).join(" / ") }}</span>
      </div>
    </div>

    <div class="iw-row">
      <button
        v-for="size in QUICK_SIZES"
        :key="`${size.width}x${size.height}`"
        type="button"
        class="iw-chip iw-mono"
        :class="draft.width === size.width && draft.height === size.height && 'is-active'"
        @click="patch({ width: size.width, height: size.height })"
      >
        {{ size.width }}×{{ size.height }}
      </button>
    </div>

    <ImageSizeField
      :model-value="{ width: draft.width, height: draft.height }"
      @update:model-value="(size) => patch(size)"
    />

    <div class="iw-grid-2">
      <div class="iw-field-row">
        <span class="iw-label">{{ t("settings.novelai.steps_label") }}</span>
        <NumberStepper
          :model-value="draft.steps"
          :label="t('settings.novelai.steps_label')"
          :min="1"
          :max="50"
          :increment-label="t('common.actions.increase')"
          :decrement-label="t('common.actions.decrease')"
          @update:model-value="(value) => patch({ steps: value })"
        />
      </div>
      <div class="iw-field">
        <span class="iw-label">{{ t("settings.novelai.sampler_label") }}</span>
        <AppSelect
          :model-value="draft.sampler"
          :options="sampler_options"
          :placeholder="t('settings.novelai.sampler_label')"
          :aria-label="t('settings.novelai.sampler_label')"
          @update:model-value="(value) => set_enum('sampler', NovelAiSamplerSchema.options, value)"
        />
      </div>
    </div>

    <div class="iw-grid-2">
      <AppSlider
        :model-value="draft.scale"
        :label="t('settings.novelai.scale_label')"
        :min="0"
        :max="10"
        :step="0.1"
        :decimals="1"
        @update:model-value="(value) => patch({ scale: value })"
      />
      <AppSlider
        :model-value="draft.cfg_rescale"
        :label="t('settings.novelai.cfg_rescale_label')"
        :min="0"
        :max="1"
        :step="0.02"
        :decimals="2"
        @update:model-value="(value) => patch({ cfg_rescale: value })"
      />
    </div>

    <div class="iw-grid-2">
      <div class="iw-field">
        <span class="iw-label">{{ t("settings.novelai.noise_schedule_label") }}</span>
        <AppSelect
          :model-value="draft.noise_schedule"
          :options="noise_options"
          :placeholder="t('settings.novelai.noise_schedule_label')"
          :aria-label="t('settings.novelai.noise_schedule_label')"
          @update:model-value="
            (value) => set_enum('noise_schedule', NovelAiNoiseScheduleSchema.options, value)
          "
        />
      </div>
      <div class="iw-stack iw-stack--xs justify-center">
        <AppSwitch
          :model-value="draft.smea"
          :label="t('settings.novelai.smea_label')"
          @update:model-value="(value) => patch({ smea: value })"
        />
        <AppSwitch
          :model-value="draft.dyn"
          :label="t('settings.novelai.dyn_label')"
          @update:model-value="(value) => patch({ dyn: value })"
        />
        <AppSwitch
          :model-value="draft.variety_plus"
          :label="t('settings.novelai.variety_label')"
          @update:model-value="(value) => patch({ variety_plus: value })"
        />
      </div>
    </div>

    <div class="iw-stack iw-stack--xs">
      <span class="iw-label">{{ t("settings.novelai.vibes_title") }}</span>
      <p v-if="usable_vibes.length === 0" class="iw-hint m-0">
        {{ t("settings.novelai.vibes_empty") }}
      </p>
      <div v-else class="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2">
        <div
          v-for="vibe in usable_vibes"
          :key="vibe.id"
          class="rounded-lg border px-3 py-2"
          :class="
            draft.vibe_asset_ids.includes(vibe.id)
              ? 'border-[var(--iw-accent)] bg-[var(--iw-accent-soft)]'
              : 'border-[var(--iw-hairline)] bg-[var(--iw-sunken)]'
          "
        >
          <AppCheckbox
            :model-value="draft.vibe_asset_ids.includes(vibe.id)"
            :label="vibe.display_name"
            :disabled="vibes_full && !draft.vibe_asset_ids.includes(vibe.id)"
            @update:model-value="(value) => toggle_vibe(vibe.id, value)"
          />
        </div>
      </div>
      <p v-if="vibes_full" class="iw-hint m-0">
        {{ t("settings.novelai.vibes_full", { count: MAX_VIBES }) }}
      </p>
    </div>

    <p v-if="validation_error ?? save_error" class="iw-field-error m-0" role="alert">
      {{ validation_error ?? save_error }}
    </p>

    <div class="flex justify-end pt-2">
      <AppButton
        :label="t('settings.novelai.save')"
        :icon="Check"
        variant="primary"
        size="sm"
        :pending="save_pending"
        :disabled="validation_error !== null"
        data-testid="novelai-save"
        @click="void save()"
      />
    </div>
  </component>
</template>
