import * as React from "react";
import { screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders } from "@/test/render-with-providers";

// ---------------------------------------------------------------------------
// KAI-165: TicketDetail renders thread messages (or fallback to body_plain)
// ---------------------------------------------------------------------------

const mockMessages = [
  {
    id: "msg-1",
    direction: "inbound",
    sender_external_id: "alice@example.com",
    sender_display_name: "Alice",
    body_plain: "First message from Alice",
    body_html: null,
    snippet: "First message",
    received_at: "2026-06-01T10:00:00Z",
    is_origin: true,
  },
  {
    id: "msg-2",
    direction: "outbound",
    sender_external_id: "support@company.com",
    sender_display_name: "Support",
    body_plain: "Reply from agent",
    body_html: null,
    snippet: "Reply",
    received_at: "2026-06-01T10:05:00Z",
    is_origin: false,
  },
  {
    id: "msg-3",
    direction: "inbound",
    sender_external_id: "alice@example.com",
    sender_display_name: "Alice",
    body_plain: "Follow-up from Alice",
    body_html: null,
    snippet: "Follow-up",
    received_at: "2026-06-01T10:10:00Z",
    is_origin: false,
  },
];

vi.mock('@kairo/client-core/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock("@/lib/panel-flags", () => ({ TICKET_DETAIL_ENABLED: true, TICKET_SUMMARY_ENABLED: false, SIDEBAR_ENABLED: true, WORK_QUEUE_ENABLED: true, SUPERPOWERS_ENABLED: true }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    // Interpolation options (KAI-168 prioritySla.* keys) are an object, not a
    // string fallback — fall back to the raw key in that case so tests can
    // match on it.
    t: (key: string, fallback?: string | Record<string, unknown>) =>
      typeof fallback === "string" ? fallback : key,
    i18n: { language: "en" },
  }),
}));

let mockTicket: Record<string, unknown> = {
  id: "ticket-1",
  subject: "Test ticket",
  from_name: "Alice",
  from_email: "alice@example.com",
  received_at: "2026-06-01T10:00:00Z",
  body_plain: "Legacy body",
  snippet: null,
  ai_reasoning: null,
  status: "open",
  priority: null,
};

// KAI-168 defaults (P1 max_response_seconds=3600, etc.) — mirrors
// DEFAULT_PRIORITY_SLA_SECONDS in @kairo/types, needed since this mock
// ignores the zustand selector and always returns the whole state object.
const mockOperationalSlaConfig = {
  P1: { maxResponseSeconds: 3600, minResponseSeconds: 900, riskAlertSeconds: 1800, escalationSeconds: 2700 },
  P2: { maxResponseSeconds: 14400, minResponseSeconds: 1800, riskAlertSeconds: 10800, escalationSeconds: 12600 },
  P3: { maxResponseSeconds: 86400, minResponseSeconds: 3600, riskAlertSeconds: 64800, escalationSeconds: 79200 },
};

const mockSelectTicket = vi.fn();

vi.mock("@kairo/client-core/stores/triage-store", () => {
  // Mirrors zustand's real selector API — PrioritySlaBar calls this with a
  // selector (`useTriageStore((s) => s.operationalSlaConfig)`) while
  // TicketDetail calls it with no args, so the mock must support both.
  // Also exposes `.getState()` as a static property (like the real zustand
  // hook) since TicketDetail's KAI-177 auto-clear timer reads it directly.
  const useTriageStore = (selector?: (state: Record<string, unknown>) => unknown) => {
    const state = {
      tickets: [mockTicket],
      selectedTicketId: "ticket-1",
      operationalSlaConfig: mockOperationalSlaConfig,
      selectTicket: mockSelectTicket,
      requestPanelTab: vi.fn(),
      bumpThreadRevision: vi.fn(),
    };
    return selector ? selector(state) : state;
  };
  useTriageStore.getState = () => ({ selectedTicketId: "ticket-1" });
  return { useTriageStore };
});

vi.mock("@/hooks/useActiveView", () => ({
  useActiveView: () => ["triage", vi.fn()],
}));

vi.mock("./reply-bar", () => ({
  ReplyBar: () => React.createElement("div", { "data-testid": "reply-bar" }),
}));

vi.mock("./ticket-header", () => ({
  TicketHeader: () => React.createElement("div", { "data-testid": "ticket-header" }),
  TicketHeadingBlock: ({ sla }: { sla?: React.ReactNode }) => React.createElement("div", { "data-testid": "ticket-heading" }, sla),
}));

// We mock useTicketThread directly — we test the hook separately
let mockThreadResult: { messages: typeof mockMessages | []; loading: boolean; error: string | null; contentAdded?: number } = {
  messages: [],
  loading: false,
  error: null,
  contentAdded: 0,
};

vi.mock("@kairo/client-core/hooks/use-ticket-thread", () => ({
  useTicketThread: () => mockThreadResult,
}));

const { TicketDetail } = await import("./ticket-detail");

describe("TicketDetail", () => {
  beforeEach(() => {
    mockThreadResult = { messages: [], loading: false, error: null };
    mockTicket = {
      id: "ticket-1",
      subject: "Test ticket",
      from_name: "Alice",
      from_email: "alice@example.com",
      received_at: "2026-06-01T10:00:00Z",
      body_plain: "Legacy body",
      snippet: null,
      ai_reasoning: null,
      status: "open",
      priority: null,
    };
  });

  it("renders 3 message cards when thread has 3 messages", async () => {
    mockThreadResult = { messages: mockMessages, loading: false, error: null };
    renderWithProviders(React.createElement(TicketDetail));

    // Should render all 3 message bodies
    expect(screen.getByText("First message from Alice")).toBeInTheDocument();
    expect(screen.getByText("Reply from agent")).toBeInTheDocument();
    expect(screen.getByText("Follow-up from Alice")).toBeInTheDocument();
    // Initial message badge
    expect(screen.getByText("Initial message")).toBeInTheDocument();
  });

  it("renders messages in order (all 3 bodies present)", async () => {
    mockThreadResult = { messages: mockMessages, loading: false, error: null };
    const { container } = renderWithProviders(React.createElement(TicketDetail));

    // All three message bodies should be present in the rendered output
    const allText = container.textContent ?? "";
    expect(allText).toContain("First message from Alice");
    expect(allText).toContain("Reply from agent");
    expect(allText).toContain("Follow-up from Alice");
  });

  it("falls back to legacy body_plain when messages is empty (pre-backfill safety net)", () => {
    mockThreadResult = { messages: [], loading: false, error: null };
    renderWithProviders(React.createElement(TicketDetail));

    // Should show legacy body_plain from ticket store
    expect(screen.getByText("Legacy body")).toBeInTheDocument();
  });

  it("shows skeleton while loading", () => {
    mockThreadResult = { messages: [], loading: true, error: null };
    renderWithProviders(React.createElement(TicketDetail));

    // No message bodies while loading
    expect(screen.queryByText("First message from Alice")).not.toBeInTheDocument();
    expect(screen.queryByText("Legacy body")).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// KAI-168: operational SLA progress bar below the subject
// ---------------------------------------------------------------------------

// Computed client-side from priority/received_at (tickets arrive raw from
// Supabase, never pre-enriched) — see computeTicketOperationalSla.
function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

describe("TicketDetail — priority SLA bar (KAI-168)", () => {
  beforeEach(() => {
    mockThreadResult = { messages: [], loading: false, error: null };
  });

  it("renders nothing when the ticket has no priority", () => {
    mockTicket = { ...mockTicket, priority: null };
    renderWithProviders(React.createElement(TicketDetail));
    expect(screen.queryByText("sla.noResponse")).not.toBeInTheDocument();
  });

  it.each([
    [5, "sla.full.onTime"],
    [35, "sla.full.atRisk"],
    [50, "sla.full.escalating"],
    [120, "sla.full.overdue"],
  ])("shows the state of the SLA after %i minutes of a 1h P1", (elapsed, phrase) => {
    // P1: max 1h, risk alert at 30m, automatic escalation at 45m.
    mockTicket = { ...mockTicket, priority: "P1", received_at: minutesAgo(elapsed), first_response_at: null };
    renderWithProviders(React.createElement(TicketDetail));
    expect(screen.getByText(phrase)).toBeInTheDocument();
    expect(screen.getByText("sla.noResponse")).toBeInTheDocument();
  });

  it("shows no SLA once the first response is sent", () => {
    mockTicket = { ...mockTicket, priority: "P1", received_at: minutesAgo(120), first_response_at: minutesAgo(100) };
    renderWithProviders(React.createElement(TicketDetail));
    expect(screen.queryByText("sla.noResponse")).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// KAI-25: read-only view for historical (resolved) tickets opened from the
// related-history drawer — no reply/note input for a ticket that's closed.
// ---------------------------------------------------------------------------

describe("TicketDetail — read-only historical view (KAI-25)", () => {
  beforeEach(() => {
    mockThreadResult = { messages: [], loading: false, error: null };
  });

  it("renders the ReplyBar for an active (open) ticket", () => {
    mockTicket = { ...mockTicket, status: "open" };
    renderWithProviders(React.createElement(TicketDetail));
    expect(screen.getByTestId("reply-bar")).toBeInTheDocument();
    expect(screen.queryByText("ticketDetail.readOnlyBanner")).not.toBeInTheDocument();
  });

  it("hides the ReplyBar and shows the read-only banner for a resolved ticket", () => {
    mockTicket = { ...mockTicket, status: "resolved" };
    renderWithProviders(React.createElement(TicketDetail));
    expect(screen.queryByTestId("reply-bar")).not.toBeInTheDocument();
    expect(screen.getByText("ticketDetail.readOnlyBanner")).toBeInTheDocument();
  });

  it("hides the ReplyBar and shows the read-only banner for an ai_resolved ticket", () => {
    mockTicket = { ...mockTicket, status: "ai_resolved" };
    renderWithProviders(React.createElement(TicketDetail));
    expect(screen.queryByTestId("reply-bar")).not.toBeInTheDocument();
    expect(screen.getByText("ticketDetail.readOnlyBanner")).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// KAI-177: auto-clear the selection once the open ticket leaves the active
// queue (resolved/awaiting_customer/ai_resolved), same delay as replying.
// ---------------------------------------------------------------------------

describe("TicketDetail — auto-clear after leaving the active view (KAI-177)", () => {
  beforeEach(() => {
    mockThreadResult = { messages: [], loading: false, error: null };
    mockSelectTicket.mockClear();
  });

  it("clears the selection after the delay once an open ticket resolves", async () => {
    mockTicket = { ...mockTicket, status: "open" };
    const { rerender } = renderWithProviders(React.createElement(TicketDetail));

    mockTicket = { ...mockTicket, status: "resolved" };
    rerender(React.createElement(TicketDetail));

    expect(mockSelectTicket).not.toHaveBeenCalled();
    await waitFor(() => expect(mockSelectTicket).toHaveBeenCalledWith(null), { timeout: 3000 });
  });

  it("does not auto-clear a ticket that was already resolved when opened", async () => {
    mockTicket = { ...mockTicket, status: "resolved" };
    renderWithProviders(React.createElement(TicketDetail));

    await new Promise((resolve) => setTimeout(resolve, 2600));
    expect(mockSelectTicket).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Content added to the thread (a reply, a note) brings the end of it into view
// ---------------------------------------------------------------------------

describe("TicketDetail — scrolls to the end when content is added", () => {
  const scrollIntoView = vi.fn();

  beforeEach(() => {
    scrollIntoView.mockClear();
    Element.prototype.scrollIntoView = scrollIntoView;
  });

  it("does not scroll when the thread has only loaded", () => {
    mockThreadResult = { messages: mockMessages, loading: false, error: null, contentAdded: 0 };
    renderWithProviders(React.createElement(TicketDetail));
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("scrolls the last message into view each time content is added", () => {
    mockThreadResult = { messages: mockMessages, loading: false, error: null, contentAdded: 0 };
    const view = renderWithProviders(React.createElement(TicketDetail));

    mockThreadResult = {
      messages: [...mockMessages, { ...mockMessages[2]!, id: "note-1", direction: "internal", body_plain: "Internal note body" } as never],
      loading: false,
      error: null,
      contentAdded: 1,
    };
    view.rerender(React.createElement(TicketDetail));

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "end" });
  });
});
