import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StoragePort } from "../platform";

const data = new Map<string, string>();
const storage: StoragePort = {
  getItem: (key) => data.get(key) ?? null,
  setItem: (key, value) => { data.set(key, value); },
  removeItem: (key) => { data.delete(key); },
};
vi.mock("../config", () => ({ getPlatform: () => ({ storage }) }));
const askAssistant = vi.fn();
vi.mock("../endpoints", () => ({ askAssistant: (...args: unknown[]) => askAssistant(...args) }));

const { useTicketSummaries } = await import("./ticket-summary-store");

const ok = { ok: true, status: 200, json: async () => ({ text: "Dana cannot export.", operations: [] }) };
const input = { key: "acme:t-1", ticketId: "t-1", question: "Summarise", toAnswer: (result: { text: string }) => ({ steps: [], prose: [{ type: "p" as const, text: result.text }] }) };
const state = () => useTicketSummaries.getState().summaries["acme:t-1"];

beforeEach(() => {
  data.clear();
  askAssistant.mockReset();
  useTicketSummaries.setState({ summaries: {} });
});

describe("ticket summaries", () => {
  it("asks once and brings the saved one back", async () => {
    askAssistant.mockResolvedValue(ok);
    await useTicketSummaries.getState().request(input);
    await useTicketSummaries.getState().request(input);
    useTicketSummaries.setState({ summaries: {} });
    await useTicketSummaries.getState().request(input);
    expect(askAssistant).toHaveBeenCalledTimes(1);
    expect(state()).toMatchObject({ status: "ready", answer: { prose: [{ text: "Dana cannot export." }] } });
  });

  it("asks again only when told to", async () => {
    askAssistant.mockResolvedValue(ok);
    await useTicketSummaries.getState().request(input);
    await useTicketSummaries.getState().request({ ...input, again: true });
    expect(askAssistant).toHaveBeenCalledTimes(2);
  });

  it("keeps a failure apart from an assistant that is off", async () => {
    askAssistant.mockResolvedValue({ ok: false, status: 503 });
    await useTicketSummaries.getState().request(input);
    expect(state()).toEqual({ status: "error" });
    askAssistant.mockResolvedValue({ ok: false, status: 404 });
    await useTicketSummaries.getState().request({ ...input, again: true });
    expect(state()).toEqual({ status: "off" });
    expect(data.size).toBe(0);
  });
});
