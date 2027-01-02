// App status bar — the shortcuts of the current view and the connected inbox.
// Queue views offer the ticket shortcuts; page views only commands and shortcuts.

import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import { QUEUE_VIEWS } from "@/hooks/use-commands";
import { useMailboxHealth } from "@kairo/client-core/hooks/use-mailbox-health";
import { useInboxAddress } from "@/hooks/use-inbox-address";
import { isCommandOffered } from "@/lib/command-availability";
import type { CommandId } from "@/lib/commands";
import type { AppView } from "@/types";
import { StatusBar, type StatusBarShortcut } from "@kairo/ui";

export function AppStatusBar({ view }: { view: AppView }) {
  const { t } = useTranslation(["dashboard"]);
  const address = useInboxAddress();
  const mailbox = useMailboxHealth();

  // A, R, E, N and the Superpowers tabs only apply with an editable ticket open.
  const editable = useTriageStore((state) => {
    const ticket = state.tickets.find((entry) => entry.id === state.selectedTicketId);
    return !!ticket && !isTicketReadOnly(ticket.status);
  });

  /** A hint is shown only while its command is offered. */
  const hint = (command: CommandId, keys: string, label: string): StatusBarShortcut[] =>
    isCommandOffered(command) ? [{ keys, label }] : [];

  const viewShortcuts: StatusBarShortcut[] = QUEUE_VIEWS.includes(view)
    ? [
        ...hint("next-ticket", "J K", t("dashboard:statusBar.navigate")),
        ...(editable
          ? [
              ...hint("acknowledge", "A", t("dashboard:statusBar.acknowledge")),
              ...hint("resolve", "R", t("dashboard:statusBar.resolve")),
              ...hint("escalate", "E", t("dashboard:statusBar.escalate")),
              ...hint("note", "N", t("dashboard:statusBar.note")),
              ...hint("context-client", "⌘ 1–6", "Superpowers"),
            ]
          : []),
      ]
    : [];

  return (
    <StatusBar
      shortcuts={viewShortcuts}
      pinned={[
        ...hint("search", "⌘ K", t("dashboard:statusBar.commands")),
        ...hint("all-commands", "⌘ /", t("dashboard:statusBar.allCommands")),
      ]}
      label={t("dashboard:statusBar.label")}
      status={address ?? undefined}
      offline={mailbox.state === "disconnected"}
    />
  );
}
