import * as React from "react";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render-with-providers";

const askAssistant = vi.fn();
const askAccountAssistant = vi.fn();
let openChat = false;

vi.mock("@/lib/panel-flags", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/panel-flags")>()),
  get ASSISTANT_OPEN_CHAT_ENABLED() { return openChat; },
}));
vi.mock("@kairo/client-core/endpoints", () => ({
  askAssistant: (...args: unknown[]) => askAssistant(...args),
  askAccountAssistant: (...args: unknown[]) => askAccountAssistant(...args),
  getAssistantModel: async () => ({ ok: true, json: async () => ({ model: "acme-local:1b" }) }),
}));
vi.mock("@kairo/client-core/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@kairo/client-core/hooks/use-ticket-id", () => ({ useFormatTicketId: () => (ticketNumber: number) => `ACM-${ticketNumber}` }));
vi.mock("@kairo/client-core/config", () => ({
  getPlatform: () => ({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, clipboard: { writeText: async () => {} } }),
}));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }) }));

import { AssistantPanel } from "./AssistantPanel";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { useAssistantChats } from "@kairo/client-core/stores/assistant-chat-store";

const operation = (tool: string, status: "completed" | "proposed" | "failed", data: Record<string, unknown> = {}) =>
  ({ tool, result: { status, authorization: "read", data, missing: [], needsReview: false } });
const reply = (operations: unknown[]) => ({ ok: true, json: async () => ({ text: "Here is the answer.", model: "acme-local:1b", operations }) });

function selectTicket() {
  useTriageStore.setState({ selectedTicketId: "t-1", tickets: [{ id: "t-1", ticket_number: 8, subject: "Export fails", from_name: "Dana", from_email: "client@outside.com" }] as never });
}
async function ask(text: string) {
  fireEvent.change(await screen.findByLabelText("ai.assistantQuestionLabel"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "ai.assistantSend" }));
}

beforeEach(() => {
  askAssistant.mockReset();
  askAccountAssistant.mockReset();
  openChat = false;
  useTriageStore.setState({ selectedTicketId: null, tickets: [] });
  useAssistantChats.setState({ chats: {} });
});

describe("AssistantPanel without a selected ticket", () => {
  it("offers nothing to ask while the open chat is off", () => {
    renderWithProviders(<AssistantPanel />);
    expect(screen.getByText("ai.assistantNoTicketTitle")).toBeTruthy();
    expect(screen.queryByLabelText("ai.assistantQuestionLabel")).toBeNull();
  });

  it("asks the account assistant, not the ticket one, while the open chat is on", async () => {
    openChat = true;
    askAccountAssistant.mockResolvedValue(reply([operation("read_account_memory", "completed")]));
    renderWithProviders(<AssistantPanel />);
    expect(screen.queryByText("ai.assistantNoTicketTitle")).toBeNull();
    await ask("What does our knowledge say about refunds?");
    await waitFor(() => expect(askAccountAssistant).toHaveBeenCalledTimes(1));
    expect(askAssistant).not.toHaveBeenCalled();
    expect(await screen.findByText("Here is the answer.")).toBeTruthy();
  });
});

describe("AssistantPanel with a selected ticket", () => {
  it("asks the ticket assistant whatever the open chat flag says", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([operation("inspect_ticket", "completed")]));
    renderWithProviders(<AssistantPanel />);
    await ask("When was this ticket opened?");
    await waitFor(() => expect(askAssistant).toHaveBeenCalledWith("t-1", [{ role: "user", content: "When was this ticket opened?" }], expect.anything()));
    expect(askAccountAssistant).not.toHaveBeenCalled();
  });

  it("shows each step under its own name and tells a read, a proposal and a failure apart", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([
      operation("read_ticket_sla", "completed"),
      operation("draft_reply", "proposed"),
      operation("find_tickets", "failed"),
    ]));
    renderWithProviders(<AssistantPanel />);
    await ask("Check the deadline and draft a reply.");
    fireEvent.click(await screen.findByRole("button", { name: /ai\.assistantReasoned/ }));
    for (const text of ["ai.assistantToolSla", "ai.assistantToolDraft", "ai.assistantToolFindTickets",
      "ai.assistantOperation_completed", "ai.assistantOperation_proposed", "ai.assistantOperation_failed"]) {
      expect(await screen.findByText(text)).toBeTruthy();
    }
    expect(screen.queryByText("ai.assistantToolDecide")).toBeNull();
  });

  it("shows the sources an answer rests on", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([operation("inspect_ticket", "completed", {
      knowledge: [{ id: "a1", title: "Reset access", content: "..." }],
      resolvedCases: [{ id: "c1", ticketNumber: 7, subject: "Export fails earlier" }],
    })]));
    renderWithProviders(<AssistantPanel />);
    await ask("How do I fix this?");
    expect(await screen.findByText(/Reset access/)).toBeTruthy();
    expect(await screen.findByText(/ACM-7/)).toBeTruthy();
  });
});
