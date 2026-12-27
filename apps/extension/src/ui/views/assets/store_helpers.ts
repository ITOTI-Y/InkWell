import { getActivePinia } from "pinia";
import { onBeforeUnmount, ref, watch, type Ref } from "vue";

import {
  useAssetsStore,
  useProvidersStore,
  useSettingsStore,
  useToastStore,
  useVocabularyStore,
} from "../../stores/index.js";
import { error_label } from "../../error_label.js";

export function try_toast_store() {
  return getActivePinia() === undefined ? null : useToastStore();
}

export function try_assets_store() {
  return getActivePinia() === undefined ? null : useAssetsStore();
}

export function try_vocabulary_store() {
  return getActivePinia() === undefined ? null : useVocabularyStore();
}

export function try_settings_store() {
  return getActivePinia() === undefined ? null : useSettingsStore();
}

export function try_providers_store() {
  return getActivePinia() === undefined ? null : useProvidersStore();
}

/** Runs an action whose failure has no place in a form, and shows the failure as a toast. */
export async function report_failure(
  t: Parameters<typeof error_label>[0],
  action: () => Promise<void>,
): Promise<void> {
  try {
    await action();
  } catch (cause) {
    try_toast_store()?.error(error_label(t, cause));
  }
}

/**
 * Resolves an asset image that may be stored either as an inline data URL or as an
 * IndexedDB `image_blobs` sha256 reference. Object URLs created for blobs are revoked on cleanup.
 */
export function use_asset_image_src(
  inline_src: () => string | null,
  blob_sha256: () => string | null,
): Readonly<Ref<string | null>> {
  const resolved = ref<string | null>(inline_src());
  let object_url: string | null = null;
  let load_seq = 0;

  function revoke(): void {
    if (object_url !== null) {
      URL.revokeObjectURL(object_url);
      object_url = null;
    }
  }

  watch(
    () => [inline_src(), blob_sha256()] as const,
    ([inline, sha256]) => {
      load_seq += 1;
      const current_seq = load_seq;
      revoke();
      if (inline !== null && inline !== "") {
        resolved.value = inline;
        return;
      }
      if (sha256 === null || sha256 === "") {
        resolved.value = null;
        return;
      }
      const store = try_assets_store();
      if (store === null) {
        resolved.value = null;
        return;
      }
      resolved.value = null;
      const reading = store.read_blob(sha256).catch(() => null);
      void reading.then((bytes) => {
        if (current_seq !== load_seq || bytes === null) {
          return;
        }
        const copy = new Uint8Array(bytes.byteLength);
        copy.set(bytes);
        object_url = URL.createObjectURL(new Blob([copy], { type: "image/webp" }));
        resolved.value = object_url;
      });
    },
    { immediate: true },
  );

  onBeforeUnmount(revoke);
  return resolved;
}
