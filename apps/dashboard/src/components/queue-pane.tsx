// The pane of the queue: its own column, a drawer between 720 and 980px, and on
// the phone the whole view until a ticket is opened.

import { useEffect, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { Pane } from "@kairo/ui";
import { useBreakpoints } from "@/hooks/use-breakpoints";
import { useTicketListVisibility } from "@/hooks/use-ticket-list-visibility";
import { useAppCommands } from "@/lib/app-commands";

export function QueuePane({ children }: { children: ReactNode }) {
  const { t } = useTranslation("dashboard");
  const { phone } = useBreakpoints();
  const { hidden, hide } = useTicketListVisibility();
  const selectedTicketId = useTriageStore((state) => state.selectedTicketId);
  const setDrawer = useAppCommands((state) => state.setDrawer);

  // Picking a ticket, or leaving the view, closes whatever drawer is open.
  useEffect(() => () => setDrawer(null), [selectedTicketId, setDrawer]);

  return (
    <Pane
      kind="queue"
      id="ticket-list"
      label={t("ticketList.paneLabel")}
      hidden={phone ? selectedTicketId !== null : hidden}
      open={!hidden}
      onClose={hide}
    >
      {children}
    </Pane>
  );
}
