import { describe, expect, it } from "bun:test";
import { TICKET_STATUSES, RESOLVED_STATUSES } from "@kairo/types";
import { summarizeClientTickets, type ClientTicketRow } from "./client-stats";

const NOW = "2026-01-02T00:00:00.000Z";
const SLA = [{ priority: "P1", max_response_seconds: 3600, min_response_seconds: 60, risk_alert_seconds: 1800, escalation_seconds: 2700 }];

const ticket = (over: Partial<ClientTicketRow>): ClientTicketRow => ({
  client_id: "c1",
  status: "open",
  priority: null,
  received_at: "2026-01-01T00:00:00.000Z",
  created_at: "2026-01-01T00:00:00.000Z",
  first_response_at: null,
  resolved_at: null,
  ...over,
});

describe("summarizeClientTickets", () => {
  it("counts every status that is not resolved as open", () => {
    const stats = summarizeClientTickets(TICKET_STATUSES.map((status) => ticket({ status })), [], NOW);
    expect(stats.get("c1")?.ticketCount).toBe(TICKET_STATUSES.length);
    expect(stats.get("c1")?.openTicketCount).toBe(TICKET_STATUSES.length - RESOLVED_STATUSES.length);
  });

  it("counts the tickets past the SLA of their priority and ignores those without one", () => {
    const stats = summarizeClientTickets(
      [
        ticket({ priority: "P1" }),
        ticket({ priority: "P1", status: "resolved", resolved_at: "2026-01-01T00:05:00.000Z", first_response_at: "2026-01-01T00:05:00.000Z" }),
        ticket({ priority: null }),
      ],
      SLA,
      NOW,
    );
    expect(stats.get("c1")?.outOfSlaCount).toBe(1);
  });

  it("keeps the latest contact and skips tickets without a client", () => {
    const stats = summarizeClientTickets(
      [ticket({ received_at: "2026-01-01T10:00:00.000Z" }), ticket({ received_at: "2026-01-01T09:00:00.000Z" }), ticket({ client_id: null })],
      [],
      NOW,
    );
    expect([...stats.keys()]).toEqual(["c1"]);
    expect(stats.get("c1")?.lastContactAt).toBe("2026-01-01T10:00:00.000Z");
  });
});
