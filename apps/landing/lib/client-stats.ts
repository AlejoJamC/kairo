import {
  buildConfigByPriority,
  computeTicketOperationalSla,
  RESOLVED_STATUSES,
  type TicketStatus,
} from "@kairo/types";

// Figures of each client in the client directory, taken from its tickets.

export interface ClientTicketRow {
  client_id: string | null;
  status: string | null;
  priority: string | null;
  received_at: string | null;
  created_at: string | null;
  first_response_at: string | null;
  resolved_at: string | null;
}

export interface ClientStats {
  ticketCount: number;
  openTicketCount: number;
  /** Tickets that breached the SLA of their priority. */
  outOfSlaCount: number;
  lastContactAt: string | null;
}

export const NO_CLIENT_STATS: ClientStats = { ticketCount: 0, openTicketCount: 0, outOfSlaCount: 0, lastContactAt: null };

export function summarizeClientTickets(
  tickets: readonly ClientTicketRow[],
  slaConfig: Parameters<typeof buildConfigByPriority>[0],
  now: string = new Date().toISOString(),
): Map<string, ClientStats> {
  const config = buildConfigByPriority(slaConfig);
  const stats = new Map<string, ClientStats>();
  for (const ticket of tickets) {
    if (!ticket.client_id) continue;
    const current = stats.get(ticket.client_id) ?? NO_CLIENT_STATS;
    const open = !RESOLVED_STATUSES.includes(ticket.status as TicketStatus);
    const breached = computeTicketOperationalSla(ticket, config, now)?.status === "breached";
    const latest = ticket.received_at && (!current.lastContactAt || ticket.received_at > current.lastContactAt);
    stats.set(ticket.client_id, {
      ticketCount: current.ticketCount + 1,
      openTicketCount: current.openTicketCount + (open ? 1 : 0),
      outOfSlaCount: current.outOfSlaCount + (breached ? 1 : 0),
      lastContactAt: latest ? ticket.received_at : current.lastContactAt,
    });
  }
  return stats;
}
