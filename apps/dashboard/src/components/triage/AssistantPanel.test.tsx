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
}));
vi.mock("@kairo/client-core/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@kairo/client-core/hooks/use-ticket-id", () => ({ useFormatTicketId: () => (ticketNumber: number) => `ACM-${ticketNumber}` }));
const writeText = vi.fn<(text: string) => Promise<void>>(async () => {});
vi.mock("@kairo/client-core/config", () => ({
  getPlatform: () => ({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, clipboard: { writeText } }),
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
  writeText.mockClear();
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
    expect(await screen.findByTitle("Reset access · ai.assistantSourceArticle")).toBeTruthy();
    expect((await screen.findByTitle("Export fails earlier · ai.assistantSourceCase")).textContent).toBe("ACM-7");
    expect(screen.getByText("ai.assistantSourceCount")).toBeTruthy();
    expect(screen.queryByText(/acme-local/)).toBeNull();
  });

  it("cites a ticket where the answer names it, once, and splits the answer into paragraphs and bullets", async () => {
    selectTicket();
    askAssistant.mockResolvedValue({ ok: true, json: async () => ({ model: "acme-local:1b",
      text: "It happened before in ACM-7 and was fixed.\n\n- Ask for the file size\n- Retry the export",
      operations: [operation("inspect_ticket", "completed", { resolvedCases: [{ id: "c1", ticketNumber: 7, subject: "Export fails earlier" }] })] }) });
    renderWithProviders(<AssistantPanel />);
    await ask("Has this happened before?");
    const cited = await screen.findByTitle("Export fails earlier · ai.assistantSourceCase");
    expect(cited.closest("p")?.textContent).toBe("It happened before in ACM-7 and was fixed.");
    expect(screen.getAllByTitle("Export fails earlier · ai.assistantSourceCase")).toHaveLength(1);
    expect(screen.getByText("Retry the export")).toBeTruthy();
  });

  it("names the ticket in the header and keeps the context chips out of the ask box", async () => {
    selectTicket();
    renderWithProviders(<AssistantPanel />);
    expect(screen.getByText("ai.assistantContextLabel")).toBeTruthy();
    expect(screen.getAllByText("ACM-8")).toHaveLength(1);
    expect(screen.queryByText("Dana")).toBeNull();
    expect(screen.queryByRole("button", { name: /ai\.assistantContextLabel/ })).toBeNull();
    expect(screen.getByRole("button", { name: "ai.assistantHistory" })).toBeTruthy();
  });

  it("opens a previous conversation of the ticket from the clock", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([]));
    renderWithProviders(<AssistantPanel />);
    await ask("What happened first?");
    fireEvent.click(screen.getByRole("button", { name: "ai.assistantNewConversation" }));
    expect(screen.queryByText("What happened first?")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "ai.assistantHistory" }));
    fireEvent.click(await screen.findByRole("button", { name: /What happened first\?/ }));
    expect(screen.getByRole("log").textContent).toContain("What happened first?");
  });

  it("asks for an answer type by command", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([]));
    renderWithProviders(<AssistantPanel />);
    fireEvent.change(screen.getByLabelText("ai.assistantQuestionLabel"), { target: { value: "/" } });
    expect(screen.getAllByRole("option")).toHaveLength(4);
    fireEvent.keyDown(screen.getByLabelText("ai.assistantQuestionLabel"), { key: "Enter" });
    await waitFor(() => expect(askAssistant).toHaveBeenCalledWith("t-1", [{ role: "user", content: "ai.assistantStarterResume" }], expect.anything()));
  });

  it("copies an answer and writes the latest one again in its place", async () => {
    selectTicket();
    askAssistant.mockResolvedValueOnce(reply([])).mockResolvedValueOnce({ ok: true, json: async () => ({ text: "A second answer.", model: "acme-local:1b", operations: [] }) });
    renderWithProviders(<AssistantPanel />);
    await ask("What happened?");
    fireEvent.click(await screen.findByRole("button", { name: "ai.assistantCopyAnswer" }));
    expect(writeText).toHaveBeenCalledWith("Here is the answer.");
    fireEvent.click(screen.getByRole("button", { name: "ai.assistantRegenerate" }));
    expect(await screen.findByText("A second answer.")).toBeTruthy();
    expect(screen.queryByText("Here is the answer.")).toBeNull();
    expect(screen.getAllByText("What happened?")).toHaveLength(1);
    expect(askAssistant.mock.calls[1]![1]).toEqual([{ role: "user", content: "What happened?" }]);
  });

  it("keeps the question when the answer fails, and retries it without asking twice", async () => {
    selectTicket();
    askAssistant.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce(reply([]));
    renderWithProviders(<AssistantPanel />);
    await ask("What happened?");
    expect((await screen.findByRole("alert")).textContent).toContain("ai.assistantRequestFailed");
    fireEvent.click(screen.getByRole("button", { name: "ai.assistantRetry" }));
    expect(await screen.findByText("Here is the answer.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getAllByText("What happened?")).toHaveLength(1);
  });

  it("starts the conversation over", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([]));
    renderWithProviders(<AssistantPanel />);
    await ask("What happened?");
    await screen.findByText("Here is the answer.");
    fireEvent.click(screen.getByRole("button", { name: "ai.assistantNewConversation" }));
    expect(screen.queryByText("Here is the answer.")).toBeNull();
    expect(screen.getByText("ai.assistantSuggestions")).toBeTruthy();
  });

  it("does not let a draft be inserted in a resolved ticket", async () => {
    selectTicket();
    useTriageStore.setState({ tickets: [{ ...useTriageStore.getState().tickets[0]!, status: "resolved" } as never] });
    askAssistant.mockResolvedValue(reply([operation("draft_reply", "proposed", { proposal: { suggestion: "Hello", proposalId: "p-1", referencedKbArticles: [] } })]));
    renderWithProviders(<AssistantPanel />);
    await ask("Draft a reply.");
    const insert = await screen.findByTitle("ai.assistantReadOnly");
    fireEvent.click(insert);
    expect(screen.queryByText("ai.assistantInserted")).toBeNull();
  });

  it("takes an inserted draft back when the button is pressed again", async () => {
    selectTicket();
    askAssistant.mockResolvedValue(reply([operation("draft_reply", "proposed", { proposal: { suggestion: "Hello", proposalId: "p-1", referencedKbArticles: [] } })]));
    renderWithProviders(<AssistantPanel />);
    await ask("Draft a reply.");
    fireEvent.click(await screen.findByRole("button", { name: "ai.assistantInsert" }));
    expect(useTriageStore.getState().aiSuggestedReply).toBe("Hello");
    const undone = useTriageStore.getState().suggestedReplyUndo;
    fireEvent.click(screen.getByRole("button", { name: "ai.assistantInserted" }));
    expect(useTriageStore.getState().suggestedReplyUndo).toBe(undone + 1);
    expect(screen.getByRole("button", { name: "ai.assistantInsert" })).toBeTruthy();
  });
});
