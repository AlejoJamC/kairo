/**
 * Ticket traceability helpers — KAI-115
 *
 * The ticket id in brackets (`[<prefix>-<ticket_number>]`) is injected into every
 * outbound email (subject + body footer). It is the id the UI shows, built from
 * the account's own prefix and `tickets.ticket_number` — NOT the UUID fragment —
 * so the token a customer sees matches the ticket the agent sees.
 *
 * When an email client breaks the Gmail thread, the ingestion pipeline extracts
 * the token from the incoming subject and re-associates the message to the
 * original ticket instead of creating a duplicate.
 *
 * An account that has not set its prefix has no token: nothing is injected and
 * nothing is extracted.
 *
 * Pure logic — no supabase/inngest imports beyond the typed client.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { formatTicketId } from "@kairo/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DbClient = SupabaseClient<any>;

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Build the stable `[<prefix>-<ticket_number>]` token for subjects and body footers; empty without a prefix. */
export function buildKairoToken(ticketNumber: number, prefix: string): string {
  return prefix ? `[${formatTicketId(ticketNumber, prefix)}]` : "";
}

/**
 * Append the token to a reply subject.
 * Already-tagged subjects, and accounts without a prefix, are returned unchanged.
 */
export function appendKairoToken(subject: string, ticketNumber: number, prefix: string): string {
  const token = buildKairoToken(ticketNumber, prefix);
  return !token || subject.includes(token) ? subject : `${subject} ${token}`;
}

/** Extract the ticket_number from a `[<prefix>-<ticket_number>]` token, or return null. */
export function extractKairoToken(subject: string, prefix: string): number | null {
  if (!prefix) return null;
  const match = subject.match(new RegExp(`\\[${escapeRegExp(prefix)}-(\\d+)\\]`, "i"));
  if (!match?.[1]) return null;
  const n = Number(match[1]);
  return Number.isSafeInteger(n) ? n : null;
}

/**
 * Extract the ticket_number from the LAST token in a subject, or return null.
 * Subjects can accumulate multiple tokens across a long reply chain (e.g. a
 * customer replying to an old quoted email whose subject still carries a stale
 * token) — the last occurrence is the one appended most recently by Kairo and
 * therefore reflects the ticket that is actually current. Used by the
 * gmail-poll ingestion worker for broken-thread re-association.
 */
export function extractLastKairoToken(subject: string, prefix: string): number | null {
  if (!prefix) return null;
  const matches = [...subject.matchAll(new RegExp(`\\[${escapeRegExp(prefix)}-(\\d+)\\]`, "gi"))];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1]?.[1];
  if (!last) return null;
  const n = Number(last);
  return Number.isSafeInteger(n) ? n : null;
}

/**
 * Look up a ticket by (accountId, ticketNumber).
 * Returns `{ ticketId, conversationId }` when found, or null.
 * Used in the ingestion pipeline for broken-thread re-association.
 */
export async function findTicketByKairoToken(
  client: DbClient,
  accountId: string,
  ticketNumber: number,
): Promise<{ ticketId: string; conversationId: string | null } | null> {
  const { data } = await client
    .from("tickets")
    .select("id, conversation_id")
    .eq("account_id", accountId)
    .eq("ticket_number", ticketNumber)
    .is("merged_into_ticket_id", null)
    .limit(1)
    .maybeSingle();

  if (!data) return null;
  return { ticketId: data.id, conversationId: data.conversation_id ?? null };
}
