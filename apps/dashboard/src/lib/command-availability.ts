// Which commands the switched-on parts of the UI offer. A section that is off
// takes its commands with it, and maintenance mode leaves only signing out.

import type { CommandId } from "@/lib/commands";
import {
  KEYBOARD_COMMANDS_ENABLED,
  MAINTENANCE_MODE_ENABLED,
  SIDEBAR_ENABLED,
  SUPERPOWERS_ENABLED,
  TICKET_DETAIL_ENABLED,
  WORK_QUEUE_ENABLED,
} from "@/lib/panel-flags";

const QUEUE_COMMANDS: ReadonlySet<CommandId> = new Set<CommandId>([
  "next-ticket", "previous-ticket", "toggle-ticket-list", "filter-all", "filter-p1", "filter-p2", "filter-p3",
]);
const TICKET_COMMANDS: ReadonlySet<CommandId> = new Set<CommandId>([
  "acknowledge", "resolve", "escalate", "note", "send", "send-resolve", "priority", "status", "wrong-classification", "group-similar",
]);
/** Escalating opens a tab of Superpowers, so it needs both. */
const SUPERPOWERS_COMMANDS: ReadonlySet<CommandId> = new Set<CommandId>(["toggle-superpowers", "ask-assistant", "escalate"]);

export function isCommandOffered(id: CommandId): boolean {
  if (id === "sign-out") return true;
  if (MAINTENANCE_MODE_ENABLED) return false;
  // The command menu goes away with the keyboard commands.
  if ((id === "search" || id === "all-commands") && !KEYBOARD_COMMANDS_ENABLED) return false;
  if ((id === "search" || id === "toggle-sidebar" || id.startsWith("go-")) && !SIDEBAR_ENABLED) return false;
  if (QUEUE_COMMANDS.has(id) && !WORK_QUEUE_ENABLED) return false;
  if (TICKET_COMMANDS.has(id) && !TICKET_DETAIL_ENABLED) return false;
  if ((SUPERPOWERS_COMMANDS.has(id) || id.startsWith("context-")) && !SUPERPOWERS_ENABLED) return false;
  return true;
}
