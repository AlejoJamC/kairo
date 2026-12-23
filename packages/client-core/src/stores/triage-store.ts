import { create } from "zustand";
import type { Ticket, TicketPriority, PrioritySlaConfig } from "@kairo/types";
import { DEFAULT_PRIORITY_SLA_SECONDS } from "@kairo/types";
import { isTriageActive } from "../triage-status";

const PRIORITY_RANK: Record<string, number> = { P1: 3, P2: 2, P3: 1 };

// priority_score DESC NULLS LAST → priority P1>P2>P3>null → received_at ASC NULLS LAST (FIFO)
function sortTickets(tickets: Ticket[]): Ticket[] {
  return [...tickets].sort((a, b) => {
    const sa = a.priority_score ?? -Infinity;
    const sb = b.priority_score ?? -Infinity;
    if (sb !== sa) return sb - sa;
    const pa = PRIORITY_RANK[a.priority ?? ""] ?? 0;
    const pb = PRIORITY_RANK[b.priority ?? ""] ?? 0;
    if (pb !== pa) return pb - pa;
    const da = a.received_at ? new Date(a.received_at).getTime() : Infinity;
    const db = b.received_at ? new Date(b.received_at).getTime() : Infinity;
    return da - db;
  });
}

export type { Ticket };

// ---------------------------------------------------------------------------
// KAI-108 — pick the group_id to reuse when grouping tickets that might
// already belong to a group, instead of always creating a brand-new one.
// Iterates ticketIds in the given (selection/list) order and returns the
// first non-null group_id found among those tickets; null if none of them
// belong to a group yet (caller should create a new one in that case).
// Exported as a small pure function so it's unit-testable without mocking
// the API layer or rendering any component.
// ---------------------------------------------------------------------------

export function pickPreferredGroupId(tickets: Ticket[], ticketIds: string[]): string | null {
  for (const id of ticketIds) {
    const found = tickets.find((t) => t.id === id);
    if (found?.group_id) return found.group_id;
  }
  return null;
}

export type TicketMenu = "priority" | "status" | "reclassify" | "group";

export interface RecentTicket {
  id:            string;
  ticket_number: number;
  subject:       string | null;
  status:        string;
  created_at:    string;
  resolved_at:   string | null;
}

export interface ClientProfile {
  clientId:         string;
  name:             string | null;
  email:            string | null;
  phone:            string | null;
  /** Legal id, contract SLA level, addresses and people of a client record; a draft contact has none. */
  identification?:  string | null;
  slaLevel?:        string | null;
  authorizedEmails?: string[];
  contacts?:        { name: string; role: string | null }[];
  clientType:       "enterprise" | "pro" | "starter" | "unknown";
  activePlan:       string | null;
  planScore:        number;
  clientSince:      string | null;
  isNewClient:      boolean;
  isRecurrent:      boolean;
  totalTickets:     number;
  ticketsLast30Days: number;
  recentTickets:    RecentTicket[];
  /** KAI-168 — count of this client's tickets whose operational SLA (by ticket priority) was breached. */
  slaBreachedCount: number;

  // KAI-227 — origin of this profile. When the ticket has no `client_id`,
  // the API falls back to `draft_contact` matched by email and returns
  // source='draft' with the draft id + status so the UI can render a
  // badge and (in KAI-228) hook up confirm/reject/edit actions.
  source?:          "client" | "draft";
  draftId?:         string;
  draftStatus?:     "proposed" | "confirmed" | "rejected";
  organization?:    string | null;
}

interface TriageStore {
  tickets: Ticket[];
  selectedTicketId: string | null;
  aiSuggestedReply: string | null;
  isScanning: boolean;
  classifiedCount: number;
  pendingEscalation: string | null;
  clientProfile: ClientProfile | null;
  correctedTicketIds: Set<string>;
  // KAI-24 — manual multi-select for grouping. Independent of selectedTicketId
  // (the single ticket open in the detail view): a ticket can be checked for
  // grouping without changing what's shown in the middle/right panels.
  selectedTicketIds: Set<string>;
  toggleTicketSelection: (id: string) => void;
  clearTicketSelection: () => void;
  // KAI-24 — group_id assigned to a batch of tickets after a successful
  // grouping call. Optimistic: the API also emits realtime UPDATEs that
  // arrive via upsertTicket, but this makes the list reflect grouping
  // immediately without waiting on the round trip.
  setTicketsGroup: (ticketIds: string[], groupId: string) => void;
  clearTicketGroup: (ticketId: string) => void;
  // KAI-24 — AI similarity callout dismissals, keyed by ticket id. Session-only
  // (plain store state, never persisted) so a dismissed suggestion doesn't
  // reappear while the user keeps working, but resets on reload.
  dismissedSimilarTicketIds: Set<string>;
  dismissSimilarSuggestion: (ticketId: string) => void;
  // KAI-168 — operational SLA config by priority, fetched once per session.
  // Tickets arrive raw from Supabase (direct fetch + realtime), never
  // pre-enriched, so every consumer computes operational_sla client-side
  // using this config (see computeTicketOperationalSla in @kairo/types).
  operationalSlaConfig: Record<TicketPriority, PrioritySlaConfig>;
  setOperationalSlaConfig: (config: Record<TicketPriority, PrioritySlaConfig>) => void;
  // Bulk-load on initial fetch
  setTickets: (tickets: Ticket[]) => void;
  // Realtime INSERT: insert at top, auto-select first arrival
  addTicket: (ticket: Ticket) => void;
  selectTicket: (id: string | null) => void;
  // Realtime UPDATE: merge classification fields into existing row
  updateClassification: (id: string, data: Partial<Ticket>) => void;
  // Realtime UPDATE (any field, any status): merge if present, insert if the
  // ticket re-enters the active triage queue (e.g. awaiting_customer -> open).
  upsertTicket: (ticket: Ticket) => void;
  // Human correction: update ticket fields + mark as corrected
  applyCorrection: (id: string, fields: Partial<Ticket>) => void;
  setScanning: (v: boolean) => void;
  setSuggestedReply: (reply: string | null) => void;
  /** Counts requests to take back the last inserted suggestion. */
  suggestedReplyUndo: number;
  undoSuggestedReply: () => void;
  clearSuggestedReply: () => void;
  setPendingEscalation: (ticketId: string | null) => void;
  setClientProfile: (profile: ClientProfile | null) => void;
  // KAI-232 — cross-panel scroll signal (ADR-011 pattern). Set to the id of a
  // thread message (a `ticket_notes.id` for an internal note) by the
  // right-panel Notes tab or a mention notification in the bell; the center
  // thread scrolls that card into view, highlights it, then clears the field.
  scrollToMessageId: string | null;
  requestScrollToMessage: (messageId: string) => void;
  clearScrollToMessage: () => void;
  // KAI-232 — internal-note counters per ticket id, from GET /v1/notes/counts.
  // Computed server-side per request (never stored on `tickets`); kept here so
  // the queue, the ticket header and the Notes tab all read one copy.
  // `unread_mentions` is scoped to the current user.
  noteCounts: Record<string, NoteCounts>;
  /**
   * Bumped whenever content is added to the open ticket's thread (a note, a reply).
   * Every surface that shows that content (the Notes tab, the note counters) reloads on it.
   */
  threadRevision: number;
  bumpThreadRevision: () => void;
  /** Changes whenever the note counters must be read again, so every surface shows the same numbers. */
  noteCountsRevision: number;
  refreshNoteCounts: () => void;
  /** The viewer read the mentions on this ticket: its unread counter drops to zero at once. */
  clearUnreadMentions: (ticketId: string) => void;
  setNoteCounts: (counts: Record<string, NoteCounts>) => void;
  // KAI-232 — "New note" in the Notes tab asks the composer to switch to note
  // mode and take focus. A counter, not a boolean: every press must fire, even
  // consecutive ones, and there is no state to reset afterwards.
  composeNoteRequests: number;
  requestComposeNote: () => void;
  // Ids of the tickets the open queue shows, in order. The queue publishes it
  // so the ticket bar and the J / K shortcuts move through what is visible.
  queueIds: string[];
  setQueueIds: (ids: string[]) => void;
  selectRelativeTicket: (delta: 1 | -1) => void;
  // A, R and E ask the composer or the context panel to act on the open
  // ticket. Each request carries a nonce so consecutive presses all fire.
  ticketActionRequest: { action: "acknowledge" | "resolve"; nonce: number } | null;
  requestTicketAction: (action: "acknowledge" | "resolve") => void;
  clearTicketActionRequest: () => void;
  // Text the composer takes as its draft when a ticket opens (the follow-up of
  // the Awaiting customer view). Consumed once.
  composerPrefill: string | null;
  setComposerPrefill: (text: string | null) => void;
  /** Opens a menu of the open ticket (priority, status, reclassify) or accepts the similar-ticket group, from the command palette or the native menu. */
  ticketMenuRequest: { menu: TicketMenu; nonce: number } | null;
  requestTicketMenu: (menu: TicketMenu) => void;
  clearTicketMenuRequest: () => void;
  /** Sets the priority or the status of the open ticket from the native menu. */
  ticketChangeRequest: { kind: "priority" | "status"; value: string; nonce: number } | null;
  requestTicketChange: (kind: "priority" | "status", value: string) => void;
  clearTicketChangeRequest: () => void;
  /** Send from outside the composer (command palette, native menu). */
  composerRequest: { command: "send" | "send-resolve"; nonce: number } | null;
  requestComposerSend: (command: "send" | "send-resolve") => void;
  clearComposerRequest: () => void;
  panelTabRequest: { tab: string; nonce: number } | null;
  requestPanelTab: (tab: string) => void;
  clearPanelTabRequest: () => void;
}

export interface NoteCounts {
  notes: number;
  unread_mentions: number;
}

export const useTriageStore = create<TriageStore>((set) => ({
  tickets: [],
  selectedTicketId: null,
  aiSuggestedReply: null,
  isScanning: false,
  classifiedCount: 0,
  pendingEscalation: null,
  clientProfile: null,
  correctedTicketIds: new Set<string>(),
  selectedTicketIds: new Set<string>(),
  dismissedSimilarTicketIds: new Set<string>(),
  operationalSlaConfig: DEFAULT_PRIORITY_SLA_SECONDS,
  setOperationalSlaConfig: (config) => set({ operationalSlaConfig: config }),

  setTickets: (tickets) =>
    set((state) => {
      const sorted = sortTickets(tickets);
      return {
        tickets: sorted,
        // Only a ticket waiting in the triage queue opens by itself.
        selectedTicketId: state.selectedTicketId ?? sorted.find((t) => isTriageActive(t.status))?.id ?? null,
        classifiedCount: sorted.filter((t) => t.classified_at !== null).length,
      };
    }),

  addTicket: (ticket) =>
    set((state) => {
      const deduped = [ticket, ...state.tickets.filter((t) => t.id !== ticket.id)];
      const sorted = sortTickets(deduped);
      return {
        tickets: sorted,
        // First arrival auto-selects; subsequent arrivals don't change selection
        selectedTicketId: state.selectedTicketId ?? (isTriageActive(ticket.status) ? ticket.id : null),
        classifiedCount: sorted.filter((t) => t.classified_at !== null).length,
      };
    }),

  selectTicket: (id) => set({ selectedTicketId: id }),

  updateClassification: (id, data) =>
    set((state) => {
      const merged = state.tickets.map((t) => (t.id === id ? { ...t, ...data } : t));
      const sorted = sortTickets(merged);
      return {
        tickets: sorted,
        classifiedCount: sorted.filter((t) => t.classified_at !== null).length,
      };
    }),

  upsertTicket: (ticket) =>
    set((state) => {
      const exists = state.tickets.some((t) => t.id === ticket.id);
      const merged = exists
        ? state.tickets.map((t) => (t.id === ticket.id ? { ...t, ...ticket } : t))
        : [...state.tickets, ticket];
      const sorted = sortTickets(merged);
      return {
        tickets: sorted,
        classifiedCount: sorted.filter((t) => t.classified_at !== null).length,
      };
    }),

  applyCorrection: (id, fields) =>
    set((state) => ({
      tickets: state.tickets.map((t) => (t.id === id ? { ...t, ...fields } : t)),
      correctedTicketIds: new Set([...state.correctedTicketIds, id]),
    })),

  toggleTicketSelection: (id) =>
    set((state) => {
      const next = new Set(state.selectedTicketIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { selectedTicketIds: next };
    }),

  clearTicketSelection: () => set({ selectedTicketIds: new Set<string>() }),

  clearTicketGroup: (ticketId) =>
    set((state) => ({ tickets: state.tickets.map((t) => (t.id === ticketId ? { ...t, group_id: null } : t)) })),

  setTicketsGroup: (ticketIds, groupId) =>
    set((state) => {
      const idSet = new Set(ticketIds);
      return {
        tickets: state.tickets.map((t) => (idSet.has(t.id) ? { ...t, group_id: groupId } : t)),
      };
    }),

  dismissSimilarSuggestion: (ticketId) =>
    set((state) => ({
      dismissedSimilarTicketIds: new Set([...state.dismissedSimilarTicketIds, ticketId]),
    })),

  setScanning: (v) => set({ isScanning: v }),
  setSuggestedReply: (reply) => set({ aiSuggestedReply: reply }),
  suggestedReplyUndo: 0,
  undoSuggestedReply: () => set((state) => ({ suggestedReplyUndo: state.suggestedReplyUndo + 1 })),
  clearSuggestedReply: () => set({ aiSuggestedReply: null }),
  setPendingEscalation: (ticketId) => set({ pendingEscalation: ticketId }),
  setClientProfile: (profile) => set({ clientProfile: profile }),

  scrollToMessageId: null,
  requestScrollToMessage: (messageId) => set({ scrollToMessageId: messageId }),
  clearScrollToMessage: () => set({ scrollToMessageId: null }),

  noteCounts: {},
  threadRevision: 0,
  bumpThreadRevision: () =>
    set((state) => ({ threadRevision: state.threadRevision + 1, noteCountsRevision: state.noteCountsRevision + 1 })),
  noteCountsRevision: 0,
  refreshNoteCounts: () => set((state) => ({ noteCountsRevision: state.noteCountsRevision + 1 })),
  clearUnreadMentions: (ticketId) =>
    set((state) => {
      const current = state.noteCounts[ticketId];
      if (!current || current.unread_mentions === 0) return state;
      return { noteCounts: { ...state.noteCounts, [ticketId]: { ...current, unread_mentions: 0 } } };
    }),
  setNoteCounts: (counts) => set({ noteCounts: counts }),

  composeNoteRequests: 0,
  requestComposeNote: () => set((state) => ({ composeNoteRequests: state.composeNoteRequests + 1 })),

  queueIds: [],
  setQueueIds: (ids) =>
    set((state) =>
      state.queueIds.length === ids.length && state.queueIds.every((id, index) => id === ids[index]) ? state : { queueIds: ids },
    ),
  selectRelativeTicket: (delta) =>
    set((state) => {
      if (state.queueIds.length === 0) return state;
      const index = state.selectedTicketId ? state.queueIds.indexOf(state.selectedTicketId) : -1;
      const next = state.queueIds[index === -1 ? 0 : index + delta];
      return next ? { selectedTicketId: next } : state;
    }),

  ticketActionRequest: null,
  requestTicketAction: (action) => set((state) => ({ ticketActionRequest: { action, nonce: (state.ticketActionRequest?.nonce ?? 0) + 1 } })),
  clearTicketActionRequest: () => set({ ticketActionRequest: null }),
  composerPrefill: null,
  setComposerPrefill: (text) => set({ composerPrefill: text }),
  ticketMenuRequest: null,
  requestTicketMenu: (menu) => set((state) => ({ ticketMenuRequest: { menu, nonce: (state.ticketMenuRequest?.nonce ?? 0) + 1 } })),
  clearTicketMenuRequest: () => set({ ticketMenuRequest: null }),
  ticketChangeRequest: null,
  requestTicketChange: (kind, value) => set((state) => ({ ticketChangeRequest: { kind, value, nonce: (state.ticketChangeRequest?.nonce ?? 0) + 1 } })),
  clearTicketChangeRequest: () => set({ ticketChangeRequest: null }),
  composerRequest: null,
  requestComposerSend: (command) => set((state) => ({ composerRequest: { command, nonce: (state.composerRequest?.nonce ?? 0) + 1 } })),
  clearComposerRequest: () => set({ composerRequest: null }),
  panelTabRequest: null,
  requestPanelTab: (tab) => set((state) => ({ panelTabRequest: { tab, nonce: (state.panelTabRequest?.nonce ?? 0) + 1 } })),
  clearPanelTabRequest: () => set({ panelTabRequest: null }),
}));
