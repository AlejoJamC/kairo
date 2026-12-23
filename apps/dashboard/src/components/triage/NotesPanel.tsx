import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getTicketMessages, markMentionsRead } from "@kairo/client-core/endpoints";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { NoteCard } from "./note-card";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import type { ThreadMessage } from "@kairo/client-core/hooks/use-ticket-thread";
import { Box, EmptyState, NotesDay, NotesFootnote, NotesHeader, NotesSkeleton } from "@kairo/ui";
import { formatDate } from "@/lib/date-format";
import { isCommandOffered } from "@/lib/command-availability";

// ---------------------------------------------------------------------------
// KAI-232 — right-panel "Notes" tab.
//
// The internal notes of the selected ticket, grouped by day and newest first, so
// the internal conversation can be reviewed without scrolling the customer
// thread. Pressing a note scrolls the center thread to it.
//
// Fetches its own data like the other right-panel tabs rather than lifting
// thread state out of ticket-detail.tsx.
// ---------------------------------------------------------------------------

// Minimum time the skeleton stays up, so a fast response doesn't flash.
const MIN_SKELETON_MS = 300;

// A note's mention is marked read once it has been visible this long.
const MARK_READ_AFTER_MS = 1200;

interface NotesPanelProps {
  ticketId: string | null;
  /** Focuses the composer in note mode — the empty state's primary action. */
  onNewNote?: () => void;
}

export function NotesPanel({ ticketId, onNewNote }: NotesPanelProps) {
  const { t } = useTranslation("dashboard");
  const [notes, setNotes] = useState<ThreadMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const readOnly = useTriageStore((s) => {
    const ticket = s.tickets.find((entry) => entry.id === ticketId);
    return !!ticket && isTicketReadOnly(ticket.status);
  });
  const requestScrollToMessage = useTriageStore((s) => s.requestScrollToMessage);
  // A note or reply added to the open ticket reloads the list in place, without the skeleton.
  const threadRevision = useTriageStore((s) => s.threadRevision);
  const loadedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!ticketId) {
      loadedFor.current = null;
      setNotes([]);
      setLoading(false);
      setFailed(false);
      return;
    }

    let cancelled = false;
    const refresh = loadedFor.current === ticketId;
    if (!refresh) setLoading(true);
    setFailed(false);
    const startedAt = Date.now();

    getTicketMessages(ticketId)
      .then((res) => {
        if (!res.ok) throw new Error("notes request failed");
        return res.json();
      })
      .then((body: { messages?: ThreadMessage[] }) => {
        if (cancelled) return;
        // Newest first — the opposite of the center thread's chronology.
        const internal = (body.messages ?? [])
          .filter((m) => m.direction === "internal")
          .reverse();
        const elapsed = Date.now() - startedAt;
        const settle = () => {
          if (cancelled) return;
          loadedFor.current = ticketId;
          setNotes(internal);
          setLoading(false);
        };
        if (refresh || elapsed >= MIN_SKELETON_MS) settle();
        else setTimeout(settle, MIN_SKELETON_MS - elapsed);
      })
      .catch(() => {
        if (cancelled) return;
        loadedFor.current = null;
        setNotes([]);
        setLoading(false);
        setFailed(true);
      });

    return () => { cancelled = true; };
  }, [ticketId, threadRevision]);

  // A note counts as read after 1.2s of visibility in this tab.
  // Clears the unread treatment locally and stamps the mention server-side.
  const unreadIds = notes.filter((n) => n.mention_unread).map((n) => n.id);
  const unreadKey = unreadIds.join(",");

  useEffect(() => {
    if (unreadIds.length === 0) return;

    const timer = setTimeout(() => {
      setNotes((prev) => prev.map((n) => (n.mention_unread ? { ...n, mention_unread: false } : n)));
      // The badges drop at once and are read again once the server has stored the read.
      if (ticketId) useTriageStore.getState().clearUnreadMentions(ticketId);
      markMentionsRead(unreadIds)
        .then(() => useTriageStore.getState().refreshNoteCounts())
        .catch(() => {});
    }, MARK_READ_AFTER_MS);

    return () => clearTimeout(timer);
    // unreadKey keeps this from re-firing on unrelated re-renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unreadKey]);

  if (!ticketId) {
    return (
      <EmptyState
        title={t("notes.noTicket", "No ticket selected")}
        description={t("notes.noTicketHint", "Pick a ticket from the queue to see its internal notes and mentions.")}
      />
    );
  }

  if (loading) return <NotesSkeleton label={t("notes.loading", "loading notes…")} />;

  if (failed) {
    return (
      <EmptyState
        title={t("notes.loadError", "The notes could not be loaded")}
        description={t("notes.loadErrorHint", "They also appear inside the thread.")}
      />
    );
  }

  const header = (
    <NotesHeader
      title={t("notes.onTicket", { count: notes.length, defaultValue: "{{count}} notes on this ticket" })}
      action={!readOnly && onNewNote ? { label: t("notes.new", "New note"), shortcut: isCommandOffered("note") ? "N" : undefined, onPress: onNewNote } : undefined}
    />
  );

  if (notes.length === 0) {
    return (
      <div>
        {/* The header stays: "New note" is the empty state's main action. */}
        {header}
        <EmptyState
          title={t("notes.empty.title", "No internal notes yet")}
          description={t("notes.empty.hint", "Write the first one with N. Only your team can see them.")}
        />
      </div>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={14}>
      {header}
      {groupByDay(notes, t).map((day) => (
        <NotesDay key={day.title} title={day.title}>
          {day.notes.map((note) => (
            <NoteCard key={note.id} note={note} onJump={requestScrollToMessage} />
          ))}
        </NotesDay>
      ))}
      <NotesFootnote>{t("notes.privacy", "Internal notes are never sent to or visible to the customer.")}</NotesFootnote>
    </Box>
  );
}

/** Groups notes already sorted newest first under "Today", "Yesterday" or their date. */
function groupByDay(notes: ThreadMessage[], t: (key: string, fallback: string) => string) {
  const today = formatDate(new Date().toISOString());
  const yesterday = formatDate(new Date(new Date().setDate(new Date().getDate() - 1)).toISOString());
  const days: { title: string; notes: ThreadMessage[] }[] = [];
  for (const note of notes) {
    const date = formatDate(note.received_at);
    const title = date === today ? t("notes.today", "Today") : date === yesterday ? t("notes.yesterday", "Yesterday") : date;
    const last = days[days.length - 1];
    if (last?.title === title) last.notes.push(note);
    else days.push({ title, notes: [note] });
  }
  return days;
}
