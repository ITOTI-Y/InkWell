import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";

import { useToastStore } from "./use_toast_store.js";

beforeEach(() => {
  setActivePinia(createPinia());
});

describe("useToastStore", () => {
  it("shows a message once when a toast with its own id repeats it", () => {
    const store = useToastStore();
    store.success("Saved");
    store.push({ id: "settings-autosaved", title: "Saved", tone: "success" });
    store.success("Saved");
    expect(store.toasts.map((toast) => toast.title)).toEqual(["Saved"]);
    store.clear();
  });
});
