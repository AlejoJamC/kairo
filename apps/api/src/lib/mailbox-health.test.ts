import { describe, expect, it } from "bun:test";
import { GmailReconnectRequired } from "./gmail-reconnect.js";
import { mailboxHealth } from "./mailbox-health.js";

const row = { external_account_id: "support@acme.com", last_synced_at: "2026-01-01T09:20:00Z" };
function db(data: unknown) {
  const query = { select: () => query, eq: () => query, limit: () => query, maybeSingle: async () => ({ data, error: null }) };
  return { from: () => query } as never;
}
const failing = (error: Error) => async () => { throw error; };

const working = async () => "token";

describe("mailboxHealth", () => {
  it("has no mailbox to report", async () => {
    expect(await mailboxHealth("a", { db: db(null) })).toEqual({ state: "none" });
  });

  it("reports a refused grant with the last time mail arrived", async () => {
    expect(await mailboxHealth("a", { db: db(row), freshToken: failing(new GmailReconnectRequired("gone")) }))
      .toEqual({ state: "disconnected", email: "support@acme.com", lastSyncedAt: "2026-01-01T09:20:00Z" });
  });

  it("is connected while the token works", async () => {
    expect(await mailboxHealth("a", { db: db(row), freshToken: working })).toEqual({ state: "connected" });
  });

  it("does not alarm on a passing failure", async () => {
    expect(await mailboxHealth("a", { db: db(row), freshToken: failing(new Error("network")) })).toEqual({ state: "connected" });
  });
});
