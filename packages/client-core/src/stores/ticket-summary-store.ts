import { create } from "zustand";
import { getPlatform } from "../config";
import { askAssistant } from "../endpoints";
import type { StoragePort } from "../platform";
import type { AssistantAnswer } from "./assistant-chat-store";

// The summary of each ticket, asked once to the ticket assistant and kept for a few days,
// so opening a ticket again does not spend another model call.

export const SUMMARY_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const SUMMARY_MAX = 30;
const STORAGE_KEY = "ticket-summaries";

export interface AssistantResult {
  text: string;
  operations: { tool: string; result: { status: string; data: Record<string, unknown> } }[];
}

export type TicketSummary =
  | { status: "loading" }
  | { status: "error" }
  /** The assistant is not available for this account. */
  | { status: "off" }
  | { status: "ready"; answer: AssistantAnswer; at: number };

type Saved = Record<string, { answer: AssistantAnswer; at: number }>;

function storage(): StoragePort | null {
  try { return getPlatform().storage; } catch { return null; }
}

function readSaved(now = Date.now()): Saved {
  try {
    const parsed = JSON.parse(storage()?.getItem(STORAGE_KEY) ?? "{}") as Saved;
    return Object.fromEntries(Object.entries(parsed).filter(([, entry]) =>
      typeof entry?.at === "number" && now - entry.at <= SUMMARY_TTL_MS && Array.isArray(entry.answer?.prose)));
  } catch { return {}; }
}

function save(key: string, answer: AssistantAnswer, at: number): void {
  const kept = Object.entries({ ...readSaved(at), [key]: { answer, at } })
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, SUMMARY_MAX);
  try { storage()?.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(kept))); } catch { /* storage unavailable */ }
}

interface TicketSummaryState {
  summaries: Record<string, TicketSummary>;
  /** Brings the summary already made, without asking for one. */
  open: (key: string) => void;
  /** Asks for the summary; with one already there or on its way it does nothing unless `again`. */
  request: (input: { key: string; ticketId: string; question: string; toAnswer: (result: AssistantResult) => AssistantAnswer; again?: boolean }) => Promise<void>;
}

export const useTicketSummaries = create<TicketSummaryState>((set, get) => {
  const put = (key: string, summary: TicketSummary) => set((state) => ({ summaries: { ...state.summaries, [key]: summary } }));
  return {
    summaries: {},
    open: (key) => {
      if (get().summaries[key]) return;
      const saved = readSaved()[key];
      if (saved) put(key, { status: "ready", ...saved });
    },
    request: async ({ key, ticketId, question, toAnswer, again }) => {
      get().open(key);
      const current = get().summaries[key];
      if (current?.status === "loading" || (current && !again)) return;
      put(key, { status: "loading" });
      try {
        const response = await askAssistant(ticketId, [{ role: "user", content: question }]);
        if (response.status === 404) return put(key, { status: "off" });
        if (!response.ok) throw new Error("Summary request failed");
        const result = (await response.json()) as AssistantResult;
        if (typeof result.text !== "string" || !Array.isArray(result.operations)) throw new Error("Summary response is not readable");
        const answer = toAnswer(result);
        const at = Date.now();
        save(key, answer, at);
        put(key, { status: "ready", answer, at });
      } catch {
        put(key, { status: "error" });
      }
    },
  };
});
