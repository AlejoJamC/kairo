import { act, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render-with-providers";

const askAssistant = vi.fn();
vi.mock("@kairo/client-core/endpoints", () => ({ askAssistant: (...args: unknown[]) => askAssistant(...args) }));
vi.mock("@kairo/client-core/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("@kairo/client-core/hooks/use-ticket-id", () => ({ useFormatTicketId: () => (ticketNumber: number) => `ACM-${ticketNumber}` }));
vi.mock("@kairo/client-core/config", () => ({
  getPlatform: () => ({ storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } }),
}));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }) }));

import { useTicketSummaries } from "@kairo/client-core/stores/ticket-summary-store";
import { TicketNextStep, TicketSummary as Summary } from "./ticket-summary";
import { SUMMARY_DELAY_MS, useTicketSummary } from "./use-ticket-summary";

function TicketSummary({ ticketId, message, collapsed }: { ticketId: string; message: string; collapsed: boolean }) {
  const view = useTicketSummary(ticketId, message, collapsed);
  return <><Summary view={view} collapsed={collapsed} /><TicketNextStep view={view} kind="reply" onDraft={() => {}} /></>;
}

const long = "Hello, the export keeps failing with a timeout since this morning and we have a board meeting at three this afternoon, please help us.";

beforeEach(() => {
  vi.useFakeTimers();
  askAssistant.mockReset();
  useTicketSummaries.setState({ summaries: {} });
});
afterEach(() => vi.useRealTimers());

const wait = () => act(async () => { await vi.advanceTimersByTimeAsync(SUMMARY_DELAY_MS); });

describe("TicketSummary", () => {
  it("summarises a ticket that stays open and shows the text", async () => {
    askAssistant.mockResolvedValue({ ok: true, status: 200, json: async () => ({ text: "Dana cannot export.", operations: [] }) });
    renderWithProviders(<TicketSummary ticketId="t-1" message={long} collapsed={false} />);
    expect(askAssistant).not.toHaveBeenCalled();
    await wait();
    expect(askAssistant).toHaveBeenCalledWith("t-1", [{ role: "user", content: "ticketSummary.question" }]);
    expect(screen.getByText("Dana cannot export.")).toBeTruthy();
  });

  it("shows the recommendation apart from the summary", async () => {
    askAssistant.mockResolvedValue({ ok: true, status: 200, json: async () => ({ text: "Dana cannot export.\nNEXT: Confirm the fix with Dana", operations: [] }) });
    renderWithProviders(<TicketSummary ticketId="t-1" message={long} collapsed={false} />);
    await wait();
    expect(screen.getByText("Confirm the fix with Dana")).toBeTruthy();
    expect(screen.getByText("Dana cannot export.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "nextStep.reply" })).toBeTruthy();
  });

  it("spends nothing on a ticket that is only passed by", async () => {
    const view = renderWithProviders(<TicketSummary ticketId="t-1" message={long} collapsed={false} />);
    view.unmount();
    await wait();
    expect(askAssistant).not.toHaveBeenCalled();
  });

  it("does not summarise a short message", async () => {
    renderWithProviders(<TicketSummary ticketId="t-1" message="It does not work." collapsed={false} />);
    await wait();
    expect(screen.getByText("ticketSummary.tooShort")).toBeTruthy();
    expect(askAssistant).not.toHaveBeenCalled();
  });

  it("draws nothing when the assistant is off", async () => {
    askAssistant.mockResolvedValue({ ok: false, status: 404 });
    renderWithProviders(<TicketSummary ticketId="t-1" message={long} collapsed={false} />);
    await wait();
    expect(screen.queryByText("ticketSummary.title")).toBeNull();
  });
});
