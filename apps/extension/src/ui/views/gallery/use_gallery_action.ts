import { useI18n } from "vue-i18n";

import { error_label } from "../../error_label.js";
import { useToastStore } from "../../stores/index.js";

/** Runs an action and shows its failure as a toast. Resolves to whether it succeeded. */
export function use_gallery_action(): (action: () => Promise<unknown>) => Promise<boolean> {
  const { t } = useI18n();
  const toast = useToastStore();
  return async (action) => {
    try {
      await action();
      return true;
    } catch (error) {
      toast.error(t("gallery.action_failed", { reason: error_label(t, error) }));
      return false;
    }
  };
}
