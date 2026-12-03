// ---------------------------------------------------------------------------
// KAI-248 — Gmail near-real-time poll worker: shared types
//
// This module is intentionally independent from apps/api/src/functions/pipeline/*.
// It reuses only leaf modules (token refresh, pre-filter, classification,
// threading helpers, transitions) — never the existing pipeline orchestrators.
// ---------------------------------------------------------------------------

import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClassifierContext, ClassifierStage } from "../classifier-input.js";
import type { LlmCallLogEntry } from "../llm-logging.js";
import type { GmailHeader } from "../email/headers.js";
import type { EmailMetadata, PreFilterResult } from "../email/pre-filter.js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DbClient = SupabaseClient<any>;

// One definition of a header pair, shared with the four pipeline tiers.
// Re-exported so this module stays the single import site for poll-worker types.
export type { GmailHeader };

export interface GmailMessagePayload {
  body?: { data?: string };
  filename?: string;
  parts?: GmailMessagePayload[];
  headers?: GmailHeader[];
  mimeType?: string;
}

export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  payload?: GmailMessagePayload;
}

export interface GmailProfile {
  emailAddress: string;
  historyId: string;
}

export interface GmailHistoryMessageAdded {
  message: { id: string; threadId: string };
}

export interface GmailHistoryRecord {
  id: string;
  messagesAdded?: GmailHistoryMessageAdded[];
}

export interface GmailHistoryListResponse {
  history?: GmailHistoryRecord[];
  historyId?: string;
  nextPageToken?: string;
}

export interface GmailMessageListResponse {
  messages?: { id: string; threadId: string }[];
  nextPageToken?: string;
}

/**
 * Thrown by the injected `historyList` collaborator when Gmail responds 404
 * (the startHistoryId is too old — Gmail retains history for ~7 days). The
 * worker catches this specifically to trigger the bounded re-sync fallback.
 */
export class GmailHistoryExpiredError extends Error {
  constructor(message = "Gmail historyId expired (404)") {
    super(message);
    this.name = "GmailHistoryExpiredError";
  }
}

/**
 * Thrown by `getMessage` when Gmail answers 404 for one message. History can
 * list a message that was deleted afterwards; the poll skips it instead of
 * failing the whole run, which would leave the cursor in place and retry the
 * same missing message forever.
 */
export class GmailMessageNotFoundError extends Error {
  constructor(message = "Gmail message not found (404)") {
    super(message);
    this.name = "GmailMessageNotFoundError";
  }
}

/**
 * Collaborators injected into `pollGmailAccount`. Keeping these as plain
 * functions (rather than importing modules directly inside the poll logic)
 * lets unit tests substitute fakes without relying on Bun's global
 * `mock.module()`, which leaks across test files.
 */
export interface GmailPollDeps {
  /** Work every new ticket gets, whichever flow created it. */
  ticketCreatedFollowUps?: (ctx: import('../ticket-created-follow-ups.js').TicketCreatedContext) => Promise<void>;
  requestKnowledge?: (input: { accountId: string; ticketId: string; messageId: string }) => Promise<void>;
  runMessage?: <T>(key: string, handler: () => Promise<T>) => Promise<T>;
  db: DbClient;
  getFreshGmailToken: (accountId: string) => Promise<string>;
  resolveClassifierContext: (
    stage: ClassifierStage,
    accountId: string
  ) => Promise<ClassifierContext>;
  getProfile: (token: string) => Promise<GmailProfile>;
  historyList: (
    token: string,
    startHistoryId: string,
    pageToken?: string
  ) => Promise<GmailHistoryListResponse>;
  messagesList: (token: string, pageToken?: string) => Promise<GmailMessageListResponse>;
  getMessage: (token: string, messageId: string) => Promise<GmailMessage>;
  // KAI-45 — the real types rather than a structural copy. The copy was written
  // when the result was a two-value enum and cost nothing to restate; it now
  // carries a sixteen-field MailFacts, and a hand-maintained duplicate of that
  // is a drift waiting to happen. The seam is still a seam: a test injects any
  // function of this shape, it just no longer gets to disagree about the shape.
  preFilterEmail: (metadata: EmailMetadata) => PreFilterResult;
  classifyEmail: typeof import('@kairo/intelligence').classifyEmailWithMeta;
  logLlmCall: (entry: LlmCallLogEntry) => void;
  /** The configured completion model, for the failure row when no provider answered. */
  configuredModel: () => string;
  upsertConversationByThread: (
    client: DbClient,
    args: {
      accountId: string;
      channelIntegrationId: string;
      externalThreadId: string;
      customerExternalId: string;
      customerDisplayName?: string | null;
    }
  ) => Promise<{ conversation_id: string; was_created: boolean }>;
  findOrCreateTicketForThread: (
    client: DbClient,
    args: Parameters<
      typeof import("../tickets-by-thread.js").findOrCreateTicketForThread
    >[1]
  ) => Promise<{
    ticket_id: string;
    ticket_number: number;
    was_created: boolean;
    prior_status: string | null;
  }>;
  linkMessageToTicket: (
    client: DbClient,
    args: { ticket_id: string; message_id: string; is_origin: boolean }
  ) => Promise<void>;
  applyCustomerReplyTransition: (
    client: DbClient,
    ticketId: string,
    priorStatus: string | null
  ) => Promise<{ newStatus: string | null }>;
  /**
   * KAI-248 Grupo 1 — broken-thread re-association via the [<prefix>-<n>]
   * subject token (mirrors tier1-fast-path's extractKairoToken usage, but
   * takes the LAST token in the subject rather than the first).
   */
  extractLastKairoToken: (subject: string, prefix: string) => number | null;
  /** The account's ticket prefix, which the token in the subject starts with. */
  readTicketPrefix: (client: DbClient, accountId: string) => Promise<string>;
  findTicketByKairoToken: (
    client: DbClient,
    accountId: string,
    ticketNumber: number
  ) => Promise<{ ticketId: string; conversationId: string | null } | null>;
  /**
   * KAI-248 Grupo 4 — sender-validation guard for broken-thread re-association.
   * Looks up the `customer_external_id` of a conversation (by id) so the
   * gmail-poll worker can confirm the inbound sender actually owns that
   * conversation before re-attaching a message to it via the [<prefix>-<n>] token.
   * Returns null if the conversation does not exist.
   */
  getConversationCustomer: (
    client: DbClient,
    conversationId: string
  ) => Promise<{ customerExternalId: string | null } | null>;
}

export interface PollAccountResult {
  /** Outcome of this poll cycle for observability. */
  outcome: "seeded" | "polled" | "resynced" | "no_integration" | "noop";
  newMessages: number;
  ticketsCreated: number;
  ticketsReopened: number;
  skipped: number;
  newHistoryId: string | null;
}
