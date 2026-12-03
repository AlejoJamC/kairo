import { useCallback } from "react";
import { formatTicketId } from "@kairo/types";
import { useAuth } from "../auth";

/** Writes a ticket's id with the prefix of the account in session. */
export function useFormatTicketId(): (ticketNumber: number) => string {
  const { ticketPrefix } = useAuth();
  return useCallback((ticketNumber: number) => formatTicketId(ticketNumber, ticketPrefix), [ticketPrefix]);
}
