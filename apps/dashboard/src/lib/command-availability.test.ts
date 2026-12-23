import { describe, it, expect, vi, afterEach } from "vitest";
import { COMMANDS, type CommandId } from "./commands";

const SECTIONS = ["VITE_FF_ENABLE_SIDEBAR", "VITE_FF_ENABLE_WORK_QUEUE", "VITE_FF_ENABLE_TICKET_DETAIL", "VITE_FF_ENABLE_SUPERPOWERS"];

async function offered(variables: Record<string, string> = {}): Promise<CommandId[]> {
  vi.resetModules();
  for (const variable of SECTIONS) vi.stubEnv(variable, "true");
  for (const [variable, value] of Object.entries(variables)) vi.stubEnv(variable, value);
  const { isCommandOffered } = await import("./command-availability");
  return COMMANDS.map((command) => command.id).filter((id) => isCommandOffered(id));
}

/** The commands a set of variables takes away from the full app. */
async function removed(variables: Record<string, string>): Promise<CommandId[]> {
  const all = await offered();
  const left = new Set(await offered(variables));
  return all.filter((id) => !left.has(id)).sort();
}

afterEach(() => vi.unstubAllEnvs());

describe("isCommandOffered", () => {
  it("offers every command with every section on", async () => {
    expect(await offered()).toHaveLength(COMMANDS.length);
  });

  it("takes the navigation commands with the sidebar", async () => {
    expect(await removed({ VITE_FF_ENABLE_SIDEBAR: "false" })).toEqual(
      ["go-ai-review", "go-awaiting", "go-clients", "go-escalated", "go-knowledge", "go-resolved", "go-settings", "go-triage", "search", "toggle-sidebar"],
    );
  });

  it("takes moving and filtering with the ticket list", async () => {
    expect(await removed({ VITE_FF_ENABLE_WORK_QUEUE: "false" })).toEqual(
      ["filter-all", "filter-p1", "filter-p2", "filter-p3", "next-ticket", "previous-ticket", "toggle-ticket-list"],
    );
  });

  it("takes the ticket actions with the ticket", async () => {
    expect(await removed({ VITE_FF_ENABLE_TICKET_DETAIL: "false" })).toEqual(
      ["acknowledge", "escalate", "group-similar", "note", "priority", "resolve", "send", "send-resolve", "status", "wrong-classification"],
    );
  });

  it("takes its tabs, the assistant and escalating with Superpowers", async () => {
    const gone = await removed({ VITE_FF_ENABLE_SUPERPOWERS: "false" });
    expect(gone).toEqual(expect.arrayContaining(["ask-assistant", "escalate", "toggle-superpowers", "context-client", "context-assistant"]));
    expect(gone.every((id) => ["ask-assistant", "escalate", "toggle-superpowers"].includes(id) || id.startsWith("context-"))).toBe(true);
  });

  it("takes the command menu with the keyboard commands", async () => {
    expect(await removed({ VITE_FF_DISABLE_KEYBOARD_COMMANDS: "true" })).toEqual(["all-commands", "search"]);
  });

  it("leaves only signing out in maintenance mode", async () => {
    expect(await offered({ VITE_FF_ENABLE_MAINTENANCE_MODE: "true" })).toEqual(["sign-out"]);
  });
});
