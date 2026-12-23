// App status bar — the shortcuts of the current view and the connected inbox.
// Queue views offer the ticket shortcuts; page views only commands and shortcuts.

import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import { QUEUE_VIEWS } from "@/hooks/use-commands";
import { useInboxAddress } from "@/hooks/use-inbox-address";
import { SUPERPOWERS_ENABLED } from "@/lib/panel-flags";
import type { AppView } from "@/types";
import { StatusBar, type StatusBarShortcut } from "@kairo/ui";

export function AppStatusBar({ view }: { view: AppView }) {
  const { t } = useTranslation(["dashboard"]);
  const address = useInboxAddress();

  // A, R, E, N and the Superpowers tabs only apply with an editable ticket open.
  const editable = useTriageStore((state) => {
    const ticket = state.tickets.find((entry) => entry.id === state.selectedTicketId);
    return !!ticket && !isTicketReadOnly(ticket.status);
  });

  const viewShortcuts: StatusBarShortcut[] = QUEUE_VIEWS.includes(view)
    ? [
        { keys: "J K", label: t("dashboard:statusBar.navigate") },
        ...(editable
          ? [
              { keys: "A", label: t("dashboard:statusBar.acknowledge") },
              { keys: "R", label: t("dashboard:statusBar.resolve") },
              { keys: "E", label: t("dashboard:statusBar.escalate") },
              { keys: "N", label: t("dashboard:statusBar.note") },
              ...(SUPERPOWERS_ENABLED ? [{ keys: "⌘ 1–6", label: "Superpowers" }] : []),
            ]
          : []),
      ]
    : [];

  return (
    <StatusBar
      shortcuts={viewShortcuts}
      pinned={[
        { keys: "⌘ K", label: t("dashboard:statusBar.commands") },
        { keys: "⌘ /", label: t("dashboard:statusBar.allCommands") },
      ]}
      label={t("dashboard:statusBar.label")}
      status={address ?? undefined}
    />
  );
}
