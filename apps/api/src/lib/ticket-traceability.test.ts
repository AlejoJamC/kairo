/**
 * KAI-115 — Ticket traceability: [<prefix>-<ticket_number>] token helpers
 */
import { describe, it, expect } from "bun:test";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  buildKairoToken,
  appendKairoToken,
  extractKairoToken,
  extractLastKairoToken,
  findTicketByKairoToken,
} from "./ticket-traceability.js";

// ---------------------------------------------------------------------------
// Pure-logic tests
// ---------------------------------------------------------------------------

describe("buildKairoToken", () => {
  it("wraps the account prefix and the ticket_number in brackets", () => {
    expect(buildKairoToken(453, "ACM")).toBe("[ACM-453]");
    expect(buildKairoToken(7, "ZETAS")).toBe("[ZETAS-7]");
  });

  it("builds no token for an account without a prefix", () => {
    expect(buildKairoToken(453, "")).toBe("");
  });
});

describe("appendKairoToken", () => {
  it("appends the token to a plain subject", () => {
    expect(appendKairoToken("Re: Order issue", 453, "ACM")).toBe("Re: Order issue [ACM-453]");
  });

  it("does not double-append if token already present", () => {
    const subject = "Re: Order issue [ACM-453]";
    expect(appendKairoToken(subject, 453, "ACM")).toBe(subject);
  });

  it("leaves the subject alone for an account without a prefix", () => {
    expect(appendKairoToken("Re: Order issue", 453, "")).toBe("Re: Order issue");
  });
});

describe("extractKairoToken", () => {
  it("extracts the ticket_number from a subject tagged with the account prefix", () => {
    expect(extractKairoToken("Re: Order issue [ACM-453]", "ACM")).toBe(453);
  });

  it("is case-insensitive for the prefix", () => {
    expect(extractKairoToken("Re: Subject [acm-453]", "ACM")).toBe(453);
  });

  it("ignores a token that carries another account's prefix", () => {
    expect(extractKairoToken("Re: Order issue [ZZZ-453]", "ACM")).toBeNull();
  });

  it("returns null when no token present", () => {
    expect(extractKairoToken("Regular subject line", "ACM")).toBeNull();
  });

  it("returns null for non-numeric tokens (old UUID-fragment format)", () => {
    expect(extractKairoToken("[ACM-abc12345]", "ACM")).toBeNull();
  });

  it("reads nothing for an account without a prefix", () => {
    expect(extractKairoToken("Re: Order issue [1]", "")).toBeNull();
    expect(extractKairoToken("Re: Order issue [-453]", "")).toBeNull();
  });
});

describe("extractLastKairoToken", () => {
  it("extracts the ticket_number from a single-tagged subject", () => {
    expect(extractLastKairoToken("Re: Order issue [ACM-453]", "ACM")).toBe(453);
  });

  it("returns the LAST token when the subject carries multiple tokens", () => {
    // Simulates a long reply chain where an older quoted subject line still
    // carries a stale token — the most recently appended (last) one wins.
    const subject = "Re: Re: [ACM-100] Order issue [ACM-453]";
    expect(extractLastKairoToken(subject, "ACM")).toBe(453);
  });

  it("is case-insensitive for the prefix", () => {
    expect(extractLastKairoToken("Re: Subject [acm-453]", "ACM")).toBe(453);
  });

  it("returns null when no token present", () => {
    expect(extractLastKairoToken("Regular subject line", "ACM")).toBeNull();
  });

  it("returns null for non-numeric tokens (old UUID-fragment format)", () => {
    expect(extractLastKairoToken("[ACM-abc12345]", "ACM")).toBeNull();
  });

  it("reads nothing for an account without a prefix", () => {
    expect(extractLastKairoToken("Re: Order issue [ACM-453]", "")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// findTicketByKairoToken — mock Supabase client
// ---------------------------------------------------------------------------

function makeMockClient(row: Record<string, unknown> | null) {
  return {
    from(_table: string) {
      return {
        select(_cols: string) {
          return {
            eq(_col: string, _val: unknown) {
              return this;
            },
            is(_col: string, _val: unknown) {
              return this;
            },
            limit(_n: number) {
              return this;
            },
            maybeSingle() {
              return Promise.resolve({ data: row, error: null });
            },
          };
        },
      };
    },
  } as unknown as SupabaseClient;
}

describe("findTicketByKairoToken", () => {
  it("returns ticketId + conversationId when ticket found", async () => {
    const client = makeMockClient({ id: "ticket-1", conversation_id: "conv-1" });
    const result = await findTicketByKairoToken(client, "account-1", 453);
    expect(result).toEqual({ ticketId: "ticket-1", conversationId: "conv-1" });
  });

  it("returns conversationId null when ticket has no conversation yet", async () => {
    const client = makeMockClient({ id: "ticket-1", conversation_id: null });
    const result = await findTicketByKairoToken(client, "account-1", 453);
    expect(result).toEqual({ ticketId: "ticket-1", conversationId: null });
  });

  it("returns null when no matching ticket", async () => {
    const client = makeMockClient(null);
    const result = await findTicketByKairoToken(client, "account-1", 999);
    expect(result).toBeNull();
  });
});
