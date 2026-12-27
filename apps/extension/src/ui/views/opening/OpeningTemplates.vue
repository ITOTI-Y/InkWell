<script setup lang="ts">
import { ArrowDown, ArrowUp, Copy, Plus, Trash2 } from "lucide-vue-next";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";

import {
  BUILTIN_TEMPLATE_ID,
  MAX_ROUNDS,
  MAX_STEPS,
  MAX_TEMPLATE_NAME,
  type OpeningStep,
  type OpeningTemplate,
} from "../../../modules/opening/opening_model.js";
import AppButton from "../../components/AppButton.vue";
import AppSelect from "../../components/AppSelect.vue";
import ConfirmDialog from "../../components/ConfirmDialog.vue";
import FieldGroup from "../../components/FieldGroup.vue";
import IconButton from "../../components/IconButton.vue";
import NumberStepper from "../../components/NumberStepper.vue";
import {
  CrudRail,
  PageHeader,
  SplitWorkspace,
  type CrudRailItem,
} from "../../components/layout/index.js";
import { error_label } from "../../error_label.js";
import { useOpeningStore } from "../../stores/index.js";
import { ignore_double_click } from "./ignore_double_click.js";

const props = defineProps<{
  readonly templates: readonly OpeningTemplate[];
}>();

const { t } = useI18n();
const opening_store = useOpeningStore();

const selected_id = ref<string>(BUILTIN_TEMPLATE_ID);
const detail_open = ref(true);

const template = computed<OpeningTemplate | null>(
  () => props.templates.find((item) => item.id === selected_id.value) ?? props.templates[0] ?? null,
);
const save_error = computed(() =>
  template.value === null ? null : opening_store.save_error(template.value.id),
);
const editable = computed(() => template.value !== null && !template.value.builtin);

const rail_items = computed<readonly CrudRailItem[]>(() =>
  props.templates.map((item) => ({
    id: item.id,
    title: item.display_name,
    subtitle: item.builtin
      ? t("opening.templates.builtin_meta", { n: item.steps.length })
      : t("opening.templates.meta", { n: item.steps.length }),
  })),
);

const output_options = computed(() => [
  { value: "entries", label: t("opening.templates.output_entries") },
  { value: "message", label: t("opening.templates.output_message") },
]);

function select_template(id: string): void {
  selected_id.value = id;
  detail_open.value = true;
}

const copy_of = ignore_double_click(async (source: OpeningTemplate | null) => {
  const steps: OpeningStep[] =
    source === null
      ? [
          {
            id: crypto.randomUUID(),
            name: t("opening.templates.new_step"),
            instruction: "",
            max_rounds: 2,
            output: "entries",
          },
        ]
      : source.steps.map((step) => ({ ...step, id: crypto.randomUUID() }));
  const item: OpeningTemplate = {
    id: crypto.randomUUID(),
    builtin: false,
    kind: "template",
    display_name:
      source === null
        ? t("opening.templates.new_name")
        : t("opening.templates.copy_name", { name: source.display_name }).slice(
            0,
            MAX_TEMPLATE_NAME,
          ),
    created_at: new Date().toISOString(),
    steps,
  };
  selected_id.value = item.id;
  detail_open.value = true;
  await opening_store.add(item);
});

function edit(change: (item: OpeningTemplate) => void, debounce = false): void {
  if (template.value !== null && editable.value) {
    opening_store.edit(template.value, change, { debounce });
  }
}

function edit_step(index: number, change: (step: OpeningStep) => void, debounce = false): void {
  edit((item) => {
    const step = item.steps[index];
    if (step !== undefined) {
      change(step);
    }
  }, debounce);
}

function move(index: number, offset: number): void {
  edit((item) => {
    const target = index + offset;
    const step = item.steps[index];
    const other = item.steps[target];
    if (step !== undefined && other !== undefined) {
      item.steps[index] = other;
      item.steps[target] = step;
    }
  });
}

function add_step(): void {
  edit((item) => {
    if (item.steps.length < MAX_STEPS) {
      item.steps.push({
        id: crypto.randomUUID(),
        name: t("opening.templates.new_step"),
        instruction: "",
        max_rounds: 2,
        output: "entries",
      });
    }
  });
}

function remove_step(index: number): void {
  edit((item) => {
    if (item.steps.length > 1) {
      item.steps.splice(index, 1);
    }
  });
}

function set_output(index: number, value: string | undefined): void {
  if (value === "entries" || value === "message") {
    edit_step(index, (step) => {
      step.output = value;
    });
  }
}

const confirm_delete = ref(false);

async function delete_template(): Promise<void> {
  const current = template.value;
  if (current !== null && !current.builtin) {
    await opening_store.remove(current.id);
    confirm_delete.value = false;
    selected_id.value = BUILTIN_TEMPLATE_ID;
  }
}
</script>

<template>
  <SplitWorkspace
    v-model:detail-open="detail_open"
    mode="drawer"
    :rail-aria-label="t('opening.templates.list_label')"
    :back-label="t('opening.templates.list_title')"
    :detail-title="template?.display_name ?? t('opening.templates.list_title')"
  >
    <template #rail>
      <CrudRail
        :title="t('opening.templates.list_title')"
        :items="rail_items"
        :selected-id="template?.id ?? null"
        :searchable="false"
        :new-label="t('opening.templates.new')"
        @select="select_template"
        @create="() => void copy_of(null)"
      />
    </template>

    <template #drawer-actions>
      <AppButton
        :icon="Plus"
        :label="t('opening.templates.new')"
        variant="soft"
        size="xs"
        @click="() => void copy_of(null)"
      />
    </template>

    <div v-if="template !== null" class="iw-main-inner">
      <p v-if="save_error !== null" class="iw-field-error m-0" role="alert">
        {{ t("opening.errors.save", { reason: error_label(t, save_error) }) }}
      </p>

      <PageHeader
        :title="template.display_name"
        :subtitle="editable ? t('opening.templates.hint') : t('opening.templates.builtin_hint')"
        :badge="
          template.builtin
            ? t('opening.templates.builtin_meta', { n: template.steps.length })
            : t('opening.templates.meta', { n: template.steps.length })
        "
        :badge-variant="template.builtin ? 'accent' : 'default'"
      >
        <template #actions>
          <AppButton
            :icon="Copy"
            :label="t('opening.templates.copy')"
            :variant="editable ? 'soft' : 'primary'"
            size="sm"
            @click="() => void copy_of(template)"
          />
          <AppButton
            v-if="editable"
            :icon="Trash2"
            :label="t('opening.templates.delete')"
            variant="destructive"
            size="sm"
            @click="confirm_delete = true"
          />
        </template>
      </PageHeader>

      <FieldGroup v-if="editable" :label="t('opening.templates.name_label')">
        <template #default="{ fieldId }">
          <input
            :id="fieldId"
            :value="template.display_name"
            class="iw-input max-w-[420px]"
            :maxlength="MAX_TEMPLATE_NAME"
            @input="
              edit((item) => {
                item.display_name = ($event.target as HTMLInputElement).value;
              }, true)
            "
          />
        </template>
      </FieldGroup>

      <div class="iw-stack iw-stack--sm">
        <article v-for="(step, index) in template.steps" :key="step.id" class="iw-card !p-4">
          <div class="grid grid-cols-1 md:grid-cols-[32px_minmax(0,1fr)_216px] gap-3.5 items-start">
            <span
              class="inline-grid place-items-center w-8 h-8 rounded-[10px] bg-[var(--iw-accent-soft)] text-[var(--iw-accent-text)] iw-mono text-[13px] font-semibold"
            >
              {{ index + 1 }}
            </span>

            <div class="iw-stack iw-stack--xs min-w-0">
              <input
                :value="step.name"
                class="iw-input"
                maxlength="40"
                :disabled="!editable"
                :aria-label="t('opening.templates.step_name', { n: index + 1 })"
                @input="
                  edit_step(
                    index,
                    (item) => {
                      item.name = ($event.target as HTMLInputElement).value;
                    },
                    true,
                  )
                "
              />
              <textarea
                :value="step.instruction"
                class="iw-textarea !min-h-[68px]"
                maxlength="2000"
                :disabled="!editable"
                :aria-label="t('opening.templates.step_instruction', { n: index + 1 })"
                :placeholder="t('opening.templates.instruction_placeholder')"
                @input="
                  edit_step(
                    index,
                    (item) => {
                      item.instruction = ($event.target as HTMLTextAreaElement).value;
                    },
                    true,
                  )
                "
              />
            </div>

            <div class="iw-stack iw-stack--xs">
              <div class="iw-row iw-row--between">
                <span class="iw-hint">{{ t("opening.templates.rounds_label") }}</span>
                <NumberStepper
                  :model-value="step.max_rounds"
                  :label="t('opening.templates.rounds_label')"
                  :increment-label="t('opening.templates.rounds_up')"
                  :decrement-label="t('opening.templates.rounds_down')"
                  :min="0"
                  :max="MAX_ROUNDS"
                  :disabled="!editable"
                  @update:model-value="
                    (value) =>
                      edit_step(index, (item) => {
                        item.max_rounds = value ?? 0;
                      })
                  "
                />
              </div>

              <AppSelect
                size="sm"
                :model-value="step.output"
                :options="output_options"
                :placeholder="t('opening.templates.output_label')"
                :aria-label="t('opening.templates.output_label')"
                :disabled="!editable"
                @update:model-value="(value) => set_output(index, value)"
              />

              <div v-if="editable" class="iw-row justify-end gap-1">
                <IconButton
                  :icon="ArrowUp"
                  :label="t('opening.templates.move_up')"
                  size="sm"
                  :disabled="index === 0"
                  @click="move(index, -1)"
                />
                <IconButton
                  :icon="ArrowDown"
                  :label="t('opening.templates.move_down')"
                  size="sm"
                  :disabled="index === template.steps.length - 1"
                  @click="move(index, 1)"
                />
                <IconButton
                  :icon="Trash2"
                  :label="t('opening.templates.remove_step')"
                  size="sm"
                  destructive
                  :disabled="template.steps.length === 1"
                  @click="remove_step(index)"
                />
              </div>
            </div>
          </div>
        </article>
      </div>

      <div v-if="editable" class="iw-row">
        <AppButton
          :icon="Plus"
          :label="t('opening.templates.add_step')"
          variant="soft"
          :disabled="template.steps.length >= MAX_STEPS"
          @click="add_step"
        />
      </div>
    </div>

    <ConfirmDialog
      v-model:open="confirm_delete"
      :title="t('opening.templates.delete_title', { name: template?.display_name ?? '' })"
      :description="t('opening.templates.delete_description')"
      :confirm-label="t('common.actions.delete')"
      :cancel-label="t('common.actions.cancel')"
      @confirm="() => void delete_template()"
    />
  </SplitWorkspace>
</template>
