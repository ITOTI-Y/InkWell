import { getActivePinia } from "pinia";
import { markRaw, onScopeDispose, shallowRef, type ShallowRef } from "vue";

import type { StudioState } from "../contracts/view_models.js";
import {
  create_studio_controller,
  type StudioController,
  type StudioControllerOptions,
} from "./studio_controller.js";

export interface UseStudioControllerResult {
  readonly controller: StudioController;
  readonly state: Readonly<ShallowRef<Readonly<StudioState>>>;
}

/** Vue adapter over the Pinia-backed Studio controller shim. */
export function use_studio_controller(options: StudioControllerOptions): UseStudioControllerResult {
  const active_pinia = options.pinia ?? getActivePinia() ?? undefined;
  const controller = markRaw(
    create_studio_controller({
      ...options,
      ...(active_pinia === undefined ? {} : { pinia: active_pinia }),
    }),
  );
  const state = shallowRef<Readonly<StudioState>>(controller.state);

  const unsubscribe = controller.on_change(() => {
    state.value = controller.state;
  });

  void controller.start();

  onScopeDispose(() => {
    unsubscribe();
    void controller.stop();
  });

  return { controller, state };
}
