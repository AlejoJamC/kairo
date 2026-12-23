// The native menu of the desktop app: the pieces around buildAppMenu that
// depend on the dashboard. Labels follow the app language; an item with no
// counterpart in the app is disabled instead of doing nothing.

import type { AppMenuGroup, AppMenuItem } from "@kairo/ui";
import type { CommandId } from "@/lib/commands";

/** Items the operating system runs itself (Undo, Copy, Quit…): they need no handler in the app. */
export const SYSTEM_ITEMS: ReadonlySet<string> = new Set(["undo", "redo", "cut", "copy", "paste", "select-all", "minimize", "zoom", "quit"]);

function mapItems(items: AppMenuItem[], fn: (item: AppMenuItem) => AppMenuItem): AppMenuItem[] {
  return items.map((item) => {
    const mapped = fn(item);
    return mapped.kind === "submenu" ? { ...mapped, items: mapItems(mapped.items, fn) } : mapped;
  });
}

/** Replaces every group and item label with the translation of its id; the original label when there is none. */
export function localizeMenu(groups: AppMenuGroup[], translate: (id: string) => string | undefined): AppMenuGroup[] {
  return groups.map((group) => ({
    ...group,
    label: translate(group.id) ?? group.label,
    items: mapItems(group.items, (item) => (item.kind === "separator" ? item : { ...item, label: translate(item.id) ?? item.label })),
  }));
}

/** Disables the items that neither the system nor the app can run, so none is a dead click. */
export function disableUnhandled(groups: AppMenuGroup[], handled: ReadonlySet<string>): AppMenuGroup[] {
  return groups.map((group) => ({
    ...group,
    items: mapItems(group.items, (item) => {
      if (item.kind !== "item" || SYSTEM_ITEMS.has(item.id) || handled.has(item.id)) return item;
      return { ...item, disabled: true };
    }),
  }));
}

/** The command behind a menu item, where its id is not the command id. */
const ITEM_COMMANDS: Record<string, CommandId> = {
  settings: "go-settings",
  sidebar: "toggle-sidebar",
  "ticket-list": "toggle-ticket-list",
  superpowers: "toggle-superpowers",
  "group-with": "group-similar",
  "internal-note": "note",
};

function commandOf(item: string): CommandId {
  if (item.startsWith("priority-")) return "priority";
  if (item.startsWith("status-")) return "status";
  if (item.startsWith("language-")) return "language";
  return ITEM_COMMANDS[item] ?? (item as CommandId);
}

/** The handlers whose command the app offers right now; the menu disables the rest. */
export function offeredHandlers(
  handlers: Record<string, () => void>,
  offered: (id: CommandId) => boolean,
): Record<string, () => void> {
  return Object.fromEntries(Object.entries(handlers).filter(([item]) => offered(commandOf(item))));
}

/** Takes the key combinations off the app items. Copy, paste, quit and the like keep theirs. */
export function withoutShortcuts(groups: AppMenuGroup[]): AppMenuGroup[] {
  return groups.map((group) => ({
    ...group,
    items: mapItems(group.items, (item) => {
      if (item.kind === "separator" || item.kind === "submenu" || SYSTEM_ITEMS.has(item.id)) return item;
      return { ...item, shortcut: undefined, accelerator: undefined };
    }),
  }));
}
