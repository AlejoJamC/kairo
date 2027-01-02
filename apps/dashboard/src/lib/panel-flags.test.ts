import { describe, it, expect, vi, afterEach } from "vitest";

/** On unless "false". */
const PANELS = {
  SIDEBAR_ENABLED: "VITE_FF_ENABLE_SIDEBAR",
  TICKET_DETAIL_ENABLED: "VITE_FF_ENABLE_TICKET_DETAIL",
  WORK_QUEUE_ENABLED: "VITE_FF_ENABLE_WORK_QUEUE",
  SUPERPOWERS_ENABLED: "VITE_FF_ENABLE_SUPERPOWERS",
} as const;

/** Off unless "true". */
const OPT_IN = {
  MAINTENANCE_MODE_ENABLED: "VITE_FF_ENABLE_MAINTENANCE_MODE",
  NOTES_TAB_ENABLED: "VITE_FF_ENABLE_NOTES_TAB",
  TICKET_SUMMARY_ENABLED: "VITE_FF_ENABLE_TICKET_SUMMARY",
  RELATED_HISTORY_DRAWER_ENABLED: "VITE_FF_ENABLE_RELATED_HISTORY_DRAWER",
  CONTACT_DETAIL_DRAWER_ENABLED: "VITE_FF_ENABLE_CONTACT_DETAIL_DRAWER",
} as const;

async function load(): Promise<Record<string, boolean>> {
  vi.resetModules();
  return (await import("./panel-flags")) as Record<string, boolean>;
}

afterEach(() => vi.unstubAllEnvs());

describe("panel flags", () => {
  it.each(Object.keys(OPT_IN))("%s is off when its variable is unset", async (constant) => {
    expect((await load())[constant]).toBe(false);
  });

  it.each(Object.entries(OPT_IN))("%s is on only for the exact string true", async (constant, variable) => {
    vi.stubEnv(variable, "true");
    expect((await load())[constant]).toBe(true);
    vi.stubEnv(variable, "TRUE");
    expect((await load())[constant]).toBe(false);
  });

  it.each(Object.keys(PANELS))("%s is on when its variable is unset", async (constant) => {
    expect((await load())[constant]).toBe(true);
  });

  it.each(Object.entries(PANELS))("%s is off only for the exact string false", async (constant, variable) => {
    vi.stubEnv(variable, "false");
    expect((await load())[constant]).toBe(false);
    vi.stubEnv(variable, "FALSE");
    expect((await load())[constant]).toBe(true);
  });

  it("there is nothing to draw in Triage only with its three panels off", async () => {
    expect((await load()).TRIAGE_PANELS_OFF).toBe(false);
    vi.stubEnv("VITE_FF_ENABLE_WORK_QUEUE", "false");
    vi.stubEnv("VITE_FF_ENABLE_TICKET_DETAIL", "false");
    expect((await load()).TRIAGE_PANELS_OFF).toBe(false);
    vi.stubEnv("VITE_FF_ENABLE_SUPERPOWERS", "false");
    expect((await load()).TRIAGE_PANELS_OFF).toBe(true);
  });

  it("keyboard commands work unless their switch is exactly true", async () => {
    expect((await load()).KEYBOARD_COMMANDS_ENABLED).toBe(true);
    vi.stubEnv("VITE_FF_DISABLE_KEYBOARD_COMMANDS", "TRUE");
    expect((await load()).KEYBOARD_COMMANDS_ENABLED).toBe(true);
    vi.stubEnv("VITE_FF_DISABLE_KEYBOARD_COMMANDS", "true");
    expect((await load()).KEYBOARD_COMMANDS_ENABLED).toBe(false);
  });

  it("maintenance mode turns every section and the keyboard off, whatever their variables say", async () => {
    for (const variable of Object.values({ ...PANELS, ...OPT_IN })) vi.stubEnv(variable, "true");
    const flags = await load();
    expect(flags.MAINTENANCE_MODE_ENABLED).toBe(true);
    expect(flags.KEYBOARD_COMMANDS_ENABLED).toBe(false);
    for (const constant of Object.keys({ ...PANELS, ...OPT_IN })) {
      if (constant !== "MAINTENANCE_MODE_ENABLED") expect(flags[constant], constant).toBe(false);
    }
  });
});
