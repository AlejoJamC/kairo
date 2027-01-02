import { useBreakpoints } from "@/hooks/use-breakpoints";
import { useSuperpowersVisibility } from "@/hooks/use-superpowers-visibility";
import { useAppCommands } from "@/lib/app-commands";
import { TicketSummary } from "./ticket-summary";
import { useTicketSummary } from "./use-ticket-summary";

function Row({ ticketId, message }: { ticketId: string; message: string }) {
  const view = useTicketSummary(ticketId, message, false);
  const { show } = useSuperpowersVisibility();
  const requestFocus = useAppCommands((state) => state.requestAssistantFocus);
  return <TicketSummary view={view} collapsed onShow={() => { show(); requestFocus(); }} />;
}

/** The summary inside the ticket, only where the side panel has no column of its own. */
export function TicketSummaryRow(props: { ticketId: string; message: string }) {
  const { contextDrawer } = useBreakpoints();
  return contextDrawer ? <Row {...props} /> : null;
}
