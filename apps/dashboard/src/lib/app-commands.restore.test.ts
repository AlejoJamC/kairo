import { describe, expect, it, vi } from "vitest";

const store = new Map<string, string>([["kairo-theme", "dark"], ["superpowers-hidden", "true"]]);
let ready = false;

vi.mock("@kairo/client-core/config", () => ({
  getPlatform: () => {
    if (!ready) throw new Error("not initialized");
    return { storage: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value) } };
  },
}));

describe("device preferences", () => {
  it("are read once the platform is ready, not when the store is created", async () => {
    const { useAppCommands } = await import("./app-commands");
    expect(useAppCommands.getState().theme).toBe("light");
    ready = true;
    useAppCommands.getState().restorePreferences();
    expect(useAppCommands.getState()).toMatchObject({ theme: "dark", superpowersHidden: true });
  });
});
