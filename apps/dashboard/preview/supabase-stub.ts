import { drafts, tickets, profile } from "./fixtures";

// ?inbox-clear leaves nothing pending in the triage inbox.
const pending = window.location.search.includes("inbox-clear") ? tickets.filter((t) => t.status !== "new") : tickets;

const tables: Record<string, unknown[]> = {
  tickets: pending,
  draft_contact: drafts,
  profiles: [profile],
  ticket_proposals: [{ id: "p-1", ticket_id: "t-101", ticket: tickets[0], status: "pending", conversation_id: null, created_at: tickets[0]?.created_at, proposed_reply: "Hello Dana, we are looking into the export timeout and will update you within the hour.", proposed_type: "support", proposed_category: "technical", proposed_priority: "P1", proposed_sentiment: "frustrated", confidence_score: 0.82, model_version: "preview" }],
  account_members: [],
  messages: Array.from({ length: 128 }, (_, index) => ({ id: `msg-${index}` })),
  classification_feedback: [],
};

function builder(table: string) {
  // Only the "column is not null" filter is applied, which the first entry counts with.
  const required: string[] = [];
  const rows = () => (tables[table] ?? []).filter((row) => required.every((column) => (row as Record<string, unknown>)[column] != null));
  const result = (data: unknown) => ({ data, count: rows().length, error: null });
  const chain: Record<string, unknown> = {};
  for (const method of ["select", "eq", "neq", "not", "in", "order", "limit", "range", "update", "insert", "upsert", "delete", "is", "gte", "lte", "ilike", "or"]) {
    chain[method] = () => chain;
  }
  chain.not = (column: string, operator: string, value: unknown) => {
    if (operator === "is" && value === null) required.push(column);
    return chain;
  };
  chain.maybeSingle = async () => result(rows()[0] ?? null);
  chain.single = async () => result(rows()[0] ?? null);
  chain.then = (resolve: (value: unknown) => unknown) => resolve(result(rows()));
  return chain;
}

const channel = () => {
  const c: Record<string, unknown> = {};
  c.on = () => c;
  c.subscribe = () => c;
  c.unsubscribe = () => undefined;
  return c;
};

export function createClient() {
  return {
    from: builder,
    rpc: async () => ({ data: null, error: null }),
    channel,
    removeChannel: () => undefined,
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      updateUser: async () => ({ data: null, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => undefined } } }),
    },
  };
}
