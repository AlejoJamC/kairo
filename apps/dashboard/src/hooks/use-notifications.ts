// The activity of the signed-in agent: polling, read marks and the deep link of
// a row. The bell of the sidebar and the phone navigation share it.

import { useEffect, useState } from "react";
import { markNotificationRead, markAllNotificationsRead } from "@kairo/client-core/endpoints";
import { fetchTicketById } from "@kairo/client-core/queries";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { subscribeNotifications, type ApiNotification } from "@/lib/notification-feed";
import { INTERNAL_NOTES_ENABLED } from "@/lib/internal-notes-flags";
import type { AppView } from "@/types";

// ─────────────────────────────────────────────────────────────────────────────
// Notifications data + helpers
// ─────────────────────────────────────────────────────────────────────────────
export interface NotifItem {
  id: string;
  kind: "mention" | "escalation" | "assigned" | "ai" | "reply" | "report" | "system" | "sla_escalation";
  unread: boolean;
  who: string;
  title: string;
  target: string | null;
  preview: string;
  time: string;
  // KAI-232 — deep-link target for mention rows: open this ticket and scroll
  // the thread to this note. Null on every other kind.
  ticketId: string | null;
  ticketEventId: string | null;
}

function relativeTimeShort(iso: string): string {
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (diffMin < 1) return "ahora";
  if (diffMin < 60) return `${diffMin}m`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h`;
  return `${Math.floor(diffH / 24)}d`;
}

// Producers: the SLA escalation cron (KAI-168) and the internal-note mention
// fan-out (KAI-232). Every unrecognized/future `kind` still maps to a neutral
// "system" style rather than throwing.
//
// KAI-232: with the internal-notes flag OFF, a mention row is deliberately
// degraded to a plain "system" item — visible but not labelled as a mention
// and not clickable — so no internal-notes surface leaks through the bell.
function toNotifItem(row: ApiNotification): NotifItem {
  const isEscalation = row.kind === "sla_escalation";
  const isMention = INTERNAL_NOTES_ENABLED && row.kind === "mention";

  if (isMention) {
    return {
      id: row.id,
      kind: "mention",
      unread: !row.read_at,
      // `title` carries only the author's name; the sentence and the ticket
      // chip are composed in NotifRow from the i18n catalog (KAI-232).
      who: row.title,
      title: "",
      target: row.ticket_short_id,
      preview: row.body,
      time: relativeTimeShort(row.created_at),
      ticketId: row.ticket_id,
      ticketEventId: row.ticket_event_id,
    };
  }

  return {
    id: row.id,
    kind: isEscalation ? "escalation" : "system",
    unread: !row.read_at,
    who: isEscalation ? "Sistema" : row.title,
    title: isEscalation ? "generó una escalación de ANS" : "",
    target: null,
    preview: row.body,
    time: relativeTimeShort(row.created_at),
    ticketId: null,
    ticketEventId: null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Feed: polling, read marks and the deep link of a row
// ─────────────────────────────────────────────────────────────────────────────
export function useNotifications(onViewChange: (view: AppView) => void) {
  const [notifs, setNotifs] = useState<NotifItem[]>([]);
  // KAI-168 — real in-app notifications (SLA escalations + KAI-232 mentions).
  // KAI-232: polled rather than fetched once, so a mention reaches the bell
  // within the interval (ADR-025 §4 — polling, not Realtime).
  useEffect(() => subscribeNotifications((rows) => setNotifs(rows.map(toNotifItem))), []);

  const unread = notifs.filter((n) => n.unread).length;
  const unreadMentions = notifs.filter((n) => n.unread && n.kind === "mention").length;

  function markRead(id: string) {
    setNotifs((ns) => ns.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    // Also stamps ticket_note_mentions.read_at server-side for mentions.
    markNotificationRead(id).catch(() => {});
  }

  // KAI-232 (design rule F.2): a bulk dismiss clears NOTIFICATIONS only — the
  // note cards stay unread until actually read in the Notes tab. That is why
  // this hits /read-all (no mention cascade) instead of N per-id PATCHes.
  function markAllRead() {
    setNotifs((ns) => ns.map((n) => ({ ...n, unread: false })));
    markAllNotificationsRead().catch(() => {});
  }

  // KAI-232 — mention deep-link: mark read, open triage on that ticket, and
  // ask the center thread to scroll to the exact note (ADR-011 cross-panel
  // signal). The ticket may not be in the triage list (the list excludes
  // awaiting_customer/resolved), so fetch and upsert it before selecting.
  async function select(item: NotifItem) {
    markRead(item.id);
    if (!item.ticketId) return;

    const { selectTicket, requestScrollToMessage, upsertTicket, tickets } =
      useTriageStore.getState();

    if (!tickets.some((entry) => entry.id === item.ticketId)) {
      const ticket = await fetchTicketById(item.ticketId);
      if (ticket) upsertTicket(ticket);
    }

    onViewChange("triage");
    selectTicket(item.ticketId);
    if (item.ticketEventId) requestScrollToMessage(item.ticketEventId);
  }

  return { items: notifs, unread, unreadMentions, markAllRead, select };
}
