import type { ProviderId } from "@tavern-canvas/contracts";

import { provider_type_label, type Translate } from "../settings/provider_labels.js";

export function gallery_provider_label(t: Translate, provider_id: ProviderId | null): string {
  return provider_id === null ? t("gallery.imported_label") : provider_type_label(t, provider_id);
}
