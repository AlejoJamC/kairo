import { z } from "zod";
import type { AssistantAnswer } from "@kairo/client-core/stores/assistant-chat-store";

export type Citation = NonNullable<AssistantAnswer["citations"]>[number];

/** The translated name of each tool the assistant can call, shown as the step it took. */
export const TOOL_LABELS = {
  inspect_ticket: "ai.assistantToolInspect",
  find_tickets: "ai.assistantToolFindTickets",
  list_sender_tickets: "ai.assistantToolSenderTickets",
  account_stats: "ai.assistantToolStats",
  read_ticket_timeline: "ai.assistantToolTimeline",
  read_ticket_notes: "ai.assistantToolNotes",
  read_client_profile: "ai.assistantToolClient",
  read_ticket_sla: "ai.assistantToolSla",
  read_ticket_relations: "ai.assistantToolRelations",
  read_account_memory: "ai.assistantToolMemory",
  search_similar_cases: "ai.assistantToolSimilar",
  decide_classification: "ai.assistantToolDecide",
  draft_reply: "ai.assistantToolDraft",
} as const;

const CaseSchema = z.object({ id: z.string(), ticketNumber: z.number().optional(), subject: z.string().nullable().optional(), resolutionSummary: z.string().nullable().optional() });
const ArticleSchema = z.object({ id: z.string(), title: z.string().optional(), content: z.string().optional() });
const TicketRowSchema = z.object({ id: z.string(), ticketNumber: z.number().optional(), subject: z.string().nullable().optional() });

/** The tools whose result lists tickets of the account. */
const TICKET_LISTS = new Set(["find_tickets", "list_sender_tickets"]);

export interface SourceLabels {
  article: string;
  resolved: string;
  ticket: string;
  formatId: (ticketNumber: number) => string;
}

/** The part of a source the preview shows. */
const excerpt = (text: string | null | undefined) =>
  !text ? undefined : text.length > 240 ? `${text.slice(0, 240).trimEnd()}…` : text;

/** The articles, cases and tickets the assistant's reads brought back, deduplicated, as the sources of its answer. */
export function citationsFrom(
  operations: { tool: string; result: { status: string; data: Record<string, unknown> } }[],
  labels: SourceLabels,
): Citation[] {
  const found = new Map<string, Citation>();
  for (const { result, tool } of operations) {
    if (result.status !== "completed") continue;
    const articles = z.array(ArticleSchema).safeParse(tool === "inspect_ticket" ? result.data["knowledge"] : result.data["approvedKnowledge"]);
    for (const a of articles.success ? articles.data : []) {
      found.set(`kb:${a.id}`, { kind: "kb", id: "KB", title: a.title ?? (a.content ?? "").slice(0, 80), meta: labels.article, ref: a.id, excerpt: excerpt(a.content) });
    }
    const cases = z.array(CaseSchema).safeParse(result.data["resolvedCases"]);
    for (const c of cases.success ? cases.data : []) {
      found.set(`case:${c.id}`, { kind: "ticket", id: c.ticketNumber === undefined ? "" : labels.formatId(c.ticketNumber), title: c.subject ?? "", meta: labels.resolved, ref: c.id, excerpt: excerpt(c.resolutionSummary) });
    }
    const tickets = TICKET_LISTS.has(tool) ? z.array(TicketRowSchema).safeParse(result.data["tickets"]) : null;
    for (const row of tickets?.success ? tickets.data : []) {
      found.set(`ticket:${row.id}`, { kind: "ticket", id: row.ticketNumber === undefined ? "" : labels.formatId(row.ticketNumber), title: row.subject ?? "", meta: labels.ticket, ref: row.id });
    }
  }
  return [...found.values()].slice(0, 8);
}
