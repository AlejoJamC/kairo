import { describe, expect, it } from "vitest";
import en from "@/i18n/resources/en/dashboard.json";
import es from "@/i18n/resources/es/dashboard.json";
import { citationsFrom, TOOL_LABELS } from "./assistant-tools";

const labels = { article: "Knowledge", resolved: "Resolved case", ticket: "Ticket", formatId: (n: number) => `ACM-${n}` };
const done = (data: Record<string, unknown>) => ({ status: "completed", data });

describe("TOOL_LABELS", () => {
  it("names every tool the assistant can call, in English and Spanish", () => {
    const tools = ["inspect_ticket", "find_tickets", "list_sender_tickets", "account_stats", "read_ticket_timeline", "read_ticket_notes",
      "read_client_profile", "read_ticket_sla", "read_ticket_relations", "read_account_memory", "search_similar_cases", "decide_classification", "draft_reply"];
    expect(Object.keys(TOOL_LABELS).sort()).toEqual([...tools].sort());
    for (const key of Object.values(TOOL_LABELS)) {
      const name = key.replace("ai.", "");
      expect((en.ai as Record<string, string>)[name], `en ${name}`).toBeTruthy();
      expect((es.ai as Record<string, string>)[name], `es ${name}`).toBeTruthy();
    }
  });

  it("gives each tool its own name, so a read is never shown as a classification", () => {
    const names = Object.values(TOOL_LABELS);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("citationsFrom", () => {
  it("lists the articles and the resolved cases the ticket read brought back", () => {
    const sources = citationsFrom([{ tool: "inspect_ticket", result: done({
      knowledge: [{ id: "a1", title: "Reset access", content: "..." }],
      resolvedCases: [{ id: "c1", ticketNumber: 7, subject: "Export fails" }],
    }) }], labels);
    expect(sources).toEqual([
      { kind: "kb", id: "KB", title: "Reset access", meta: "Knowledge", ref: "a1", excerpt: "..." },
      { kind: "ticket", id: "ACM-7", title: "Export fails", meta: "Resolved case", ref: "c1" },
    ]);
  });

  it("lists the approved knowledge of the account memory, titled by its text", () => {
    const sources = citationsFrom([{ tool: "read_account_memory", result: done({ approvedKnowledge: [{ id: "k1", version: "v1", content: "Refunds take five days." }] }) }], labels);
    expect(sources).toEqual([{ kind: "kb", id: "KB", title: "Refunds take five days.", meta: "Knowledge", ref: "k1", excerpt: "Refunds take five days." }]);
  });

  it("lists the similar resolved cases", () => {
    const sources = citationsFrom([{ tool: "search_similar_cases", result: done({ resolvedCases: [{ id: "c2", ticketNumber: 12, subject: "Login loop" }] }) }], labels);
    expect(sources).toEqual([{ kind: "ticket", id: "ACM-12", title: "Login loop", meta: "Resolved case", ref: "c2" }]);
  });

  it("lists the tickets a search or the customer's other tickets returned", () => {
    const rows = [{ id: "t1", ticketNumber: 3, subject: "Billing question" }];
    for (const tool of ["find_tickets", "list_sender_tickets"]) {
      expect(citationsFrom([{ tool, result: done({ tickets: rows }) }], labels))
        .toEqual([{ kind: "ticket", id: "ACM-3", title: "Billing question", meta: "Ticket", ref: "t1" }]);
    }
  });

  it("ignores failed reads and tools that bring no sources, and never repeats one", () => {
    const sources = citationsFrom([
      { tool: "inspect_ticket", result: { status: "failed", data: { knowledge: [{ id: "x", title: "Hidden" }] } } },
      { tool: "read_ticket_sla", result: done({ operational: { status: "ok" } }) },
      { tool: "search_similar_cases", result: done({ resolvedCases: [{ id: "c1", ticketNumber: 7, subject: "Export fails" }] }) },
      { tool: "inspect_ticket", result: done({ resolvedCases: [{ id: "c1", ticketNumber: 7, subject: "Export fails" }] }) },
    ], labels);
    expect(sources).toHaveLength(1);
  });

  it("keeps at most eight sources", () => {
    const tickets = Array.from({ length: 12 }, (_, n) => ({ id: `t${n}`, ticketNumber: n, subject: "s" }));
    expect(citationsFrom([{ tool: "find_tickets", result: done({ tickets }) }], labels)).toHaveLength(8);
  });
});
