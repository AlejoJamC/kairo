import { useEffect, useState } from "react";
import { fetchInboxTickets } from "@kairo/client-core/queries";
import { useAuth } from "@kairo/client-core/auth";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { useRealtimeTickets } from "@kairo/client-core/hooks/use-realtime-tickets";
import { useNoteCounts } from "@kairo/client-core/hooks/use-note-counts";
import { INTERNAL_NOTES_ENABLED } from "@/lib/internal-notes-flags";
import { NOTE_COUNTS_POLL_INTERVAL_SECONDS } from "@/lib/poll-intervals";
import { getOperationalSlaConfig } from "@kairo/client-core/endpoints";
import { TicketList } from "./ticket-list";
import { TicketDetail } from "./ticket-detail";
import { AiAssistant } from "./ai-assistant";
import type { TicketPriority, PrioritySlaConfig } from "@kairo/types";
import { QueuePane } from "./queue-pane";
import { FirstEntryGuide, FirstEntryMoment, InboxClearMoment } from "./triage-moments";
import { useBreakpoints } from "@/hooks/use-breakpoints";
import { useFirstEntry } from "@/hooks/use-first-entry";
import { isTriageActive } from "@kairo/client-core/triage-status";

export function Inbox() {
  const { user, accountId } = useAuth();
  const { setTickets, setScanning, setOperationalSlaConfig, selectTicket } = useTriageStore();
  const tickets = useTriageStore((state) => state.tickets);
  const selectedTicketId = useTriageStore((state) => state.selectedTicketId);
  const { phone } = useBreakpoints();
  const { facts, guideHidden, hideGuide, check } = useFirstEntry(accountId);
  const [loaded, setLoaded] = useState(false);
  const [listShown, setListShown] = useState(false);

  useRealtimeTickets();

  // KAI-232 — per-ticket note counters for the queue chip, the ticket header
  // and the Notes tab badge. Owned here, next to the ticket fetch.
  useNoteCounts(INTERNAL_NOTES_ENABLED && !!user, NOTE_COUNTS_POLL_INTERVAL_SECONDS);

  // KAI-168 — fetch the account's operational SLA config once per session.
  // Tickets themselves are fetched directly from Supabase below (not via the
  // API), so this is the only round-trip needed to compute operational_sla
  // client-side for every ticket, regardless of where its row came from.
  useEffect(() => {
    if (!user) return;
    getOperationalSlaConfig()
      .then((res) => res.json())
      .then((body: { config: (PrioritySlaConfig & { priority: TicketPriority })[] }) => {
        const byPriority = {} as Record<TicketPriority, PrioritySlaConfig>;
        for (const row of body.config) {
          const { priority, ...config } = row;
          byPriority[priority] = config;
        }
        setOperationalSlaConfig(byPriority);
      })
      .catch(() => {}); // keep defaults on failure
  }, [user]);

  useEffect(() => {
    if (!user) return;

    (async () => {
      setScanning(true);
      const { data, error } = await fetchInboxTickets(accountId);

      if (error) {
        console.error("[inbox] Failed to fetch tickets:", error.message, error);
        setTickets([]);
      } else {
        const untouched = useTriageStore.getState().selectedTicketId === null;
        const firstEntry = untouched && (await check((data ?? []).length));
        setTickets(data ?? []);
        // The first entry presents the inbox instead of opening a ticket.
        if (firstEntry) selectTicket(null);
        setLoaded(true);
      }
      setScanning(false);
    })();
  }, [user, accountId]);

  // On the phone the first entry is the whole view until the list is asked for.
  const firstEntry = facts !== null && !(phone && listShown);
  const clear = loaded && !phone && selectedTicketId === null && !tickets.some((ticket) => isTriageActive(ticket.status));
  const moment = firstEntry ? <FirstEntryMoment facts={facts} onShowList={() => setListShown(true)} /> : clear ? <InboxClearMoment /> : undefined;

  return (
    <>
      {!(phone && firstEntry) && (
        <QueuePane>
          <TicketList />
        </QueuePane>
      )}
      <TicketDetail moment={moment} />
      <AiAssistant intro={facts && !guideHidden ? <FirstEntryGuide facts={facts} onHide={hideGuide} /> : undefined} />
    </>
  );
}
