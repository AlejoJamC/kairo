/**
 * Direct Supabase reads and writes used by the clients. Views call these
 * functions instead of building queries, so row access stays in one place.
 */
import type { Ticket } from "@kairo/types";
import { createClient } from "./supabase";
import { INBOX_FETCH_EXCLUDED_STATUSES_FILTER } from "./triage-status";

/**
 * Active inbox tickets, highest priority score first. ADR-022: tickets are
 * scoped by account_id. When accountId is known, filter explicitly; otherwise
 * RLS (current_account_id()) still scopes the query.
 */
export async function fetchInboxTickets(accountId: string | null) {
  let query = createClient()
    .from("tickets")
    .select("*")
    .not("status", "in", INBOX_FETCH_EXCLUDED_STATUSES_FILTER)
    .order("priority_score", { ascending: false, nullsFirst: false })
    .limit(200);

  if (accountId) {
    query = query.eq("account_id", accountId);
  }

  const { data, error } = await query;
  return { data: (data as Ticket[] | null) ?? null, error };
}

export interface FirstEntryFacts {
  /** Inbound emails Kairo read, the filtered ones included. */
  emailsRead: number;
  /** Tickets somebody already answered. */
  answered: number;
  /** Classifications a person confirmed or corrected. */
  confirmations: number;
}

/** What the first entry to the inbox needs to know about the workspace. */
export async function fetchFirstEntryFacts(accountId: string): Promise<FirstEntryFacts | null> {
  const db = createClient();
  const [emails, answered, confirmations] = await Promise.all([
    db.from("messages").select("id", { count: "exact", head: true }).eq("account_id", accountId).eq("direction", "inbound"),
    db.from("tickets").select("id", { count: "exact", head: true }).eq("account_id", accountId).not("first_response_at", "is", null),
    db.from("classification_feedback").select("id", { count: "exact", head: true }).eq("account_id", accountId),
  ]);
  if (emails.error || answered.error || confirmations.error) return null;
  return { emailsRead: emails.count ?? 0, answered: answered.count ?? 0, confirmations: confirmations.count ?? 0 };
}

/** One full ticket row, or null when it does not exist. */
export async function fetchTicketById(id: string): Promise<Ticket | null> {
  const { data, error } = await createClient()
    .from("tickets")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return !error && data ? (data as Ticket) : null;
}

export interface PendingReplyDraft {
  id: string;
  text: string;
}

/** The newest reply Kairo drafted for the ticket and nobody has used, or null. */
export async function fetchPendingReplyDraft(ticketId: string): Promise<PendingReplyDraft | null> {
  const db = createClient();
  const { data } = await db
    .from("ticket_proposals")
    .select("id, conversation_id, proposed_reply, created_at")
    .eq("ticket_id", ticketId)
    .eq("status", "pending")
    .not("proposed_reply", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data?.proposed_reply) return null;
  // A reply sent after the draft was written makes it old news.
  if (data.conversation_id) {
    const { count } = await db
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("conversation_id", data.conversation_id)
      .eq("direction", "outbound")
      .gt("created_at", data.created_at);
    if (count) return null;
  }
  return { id: data.id, text: data.proposed_reply };
}

/** Classification proposals with their ticket, newest first. */
export async function fetchProposals(status: string) {
  return createClient()
    .from("ticket_proposals")
    .select(
      "id, ticket_id, status, proposed_type, proposed_category, proposed_priority, proposed_sentiment, confidence_score, model_version, created_at, ticket:tickets!inner(*)",
    )
    .eq("status", status)
    .order("created_at", { ascending: false });
}

export async function updateProfileName(profileId: string, name: string) {
  const trimmed = name.trim();
  return createClient()
    .from("profiles")
    .update({ name: trimmed, company_name: trimmed })
    .eq("id", profileId);
}

export async function updatePassword(password: string) {
  return createClient().auth.updateUser({ password });
}

export interface BatchJobStatus {
  status: string;
  processed: number;
  total: number;
}

// batch_classify_jobs is written by the API but is not part of the generated
// database types, so the client is narrowed to the one query shape used here.
interface JobsClient {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        single(): Promise<{ data: unknown }>;
      };
    };
  };
}

export async function fetchBatchJobStatus(jobId: string): Promise<BatchJobStatus | null> {
  const { data } = await (createClient() as unknown as JobsClient)
    .from("batch_classify_jobs")
    .select("status, processed, total")
    .eq("id", jobId)
    .single();
  return (data as BatchJobStatus | null) ?? null;
}

export interface ClassificationDecision {
  status: string;
  reviewedBy: string | null;
}

/** Where the newest classification of a ticket stands, or null when there is none. */
export async function fetchClassificationDecision(ticketId: string): Promise<ClassificationDecision | null> {
  const { data } = await createClient()
    .from("ticket_proposals")
    .select("status, reviewed_by")
    .eq("ticket_id", ticketId)
    .not("proposed_type", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? { status: data.status, reviewedBy: data.reviewed_by } : null;
}
