// ---------------------------------------------------------------------------
// Plan E — classification retry sweep.
//
// Deliberately independent Inngest function, decoupled from every business
// trigger (login, Gmail poll, onboarding) that dispatches tier1/tier2/tier3/
// incremental-sync/gmail-poll — those 5 call sites all persist the same
// terminal-looking classification_status: 'failed' with no automatic retry,
// which used to mean a message that failed once was permanently orphaned:
// no ticket, no conversation, invisible to any end user, and (before this
// change) not even enough content saved to reclassify it later.
//
// Runs on a schedule (default every 30 minutes, configurable via
// FEATURE_FLAG_CLASSIFICATION_RETRY_SWEEP_CRON_INTERVAL_MINUTES; the schedule
// exists only while FEATURE_FLAG_ENABLE_PERIODIC_EXECUTIONS is true), and on
// `classification/retry.requested`: each pass asks for a retry when it ends,
// and the API asks once at startup with a valid model while periodic
// executions are enabled — so a fixed
// configuration recovers its failed messages without waiting for the
// schedule or anyone acting by hand. It re-runs
// classification for every message still in classification_status: 'failed'
// — reusing the exact same concurrency/circuit-breaker/retry/error-taxonomy
// infrastructure tier1/tier2/tier3 already use, and the same
// conversation→ticket→message→ticket_messages chain on success.
// ---------------------------------------------------------------------------

import { inngest } from "../../lib/inngest.js";
import { classificationAudit } from "../../lib/classification-audit.js";
import { supabase } from "../../lib/supabase.js";
import { env } from "../../env.js";
import { getNumericFlag } from "@kairo/feature-flags";
import { buildIntervalCronExpression } from "../../lib/cron-interval.js";
import { isDisabledScheduledRun, periodicTriggers } from "../../lib/periodic-executions.js";
import { classifyEmailWithMeta } from "@kairo/intelligence";
import {
  buildClassifierBody,
  resolveClassifierContext,
  type ClassifierContext,
} from "../../lib/classifier-input.js";
import { upsertConversationByThread } from "../../lib/conversations.js";
import { findOrCreateTicketForThread } from "../../lib/tickets-by-thread.js";
import { runTicketCreatedFollowUps } from "../../lib/ticket-created-follow-ups.js";
import { linkMessageToTicket } from "../../lib/ticket-messages.js";
import { createSemaphore } from "../../lib/semaphore.js";
import { createCircuitBreaker } from "../../lib/circuit-breaker.js";
import { withRetry } from "../../lib/retry.js";
import { recordClassificationFailure } from "../../lib/classification-outcome.js";
import { logLlmCall } from "../../lib/llm-logging.js";
import { resolveModelVersion } from "../../lib/model-version.js";
import { computePriorityScore, DEFAULT_WEIGHTS } from "../../lib/scoring.js";

const intervalMinutes = Math.max(
  1,
  Math.floor(getNumericFlag("classification_retry_sweep_cron_interval_minutes"))
);
const CRON_EXPRESSION = buildIntervalCronExpression(intervalMinutes);

// Bounded per tick so one sweep can't monopolize FAST_PATH_LLM_CONCURRENCY
// against live onboarding/poll traffic — the remainder waits for the next tick.
const SWEEP_BATCH_SIZE = 50;

interface FailedMessageRow {
  id: string;
  account_id: string;
  channel_integration_id: string;
  external_id: string;
  thread_external_id: string | null;
  subject: string | null;
  body_plain: string | null;
  body_html: string | null;
  snippet: string | null;
  sender_external_id: string | null;
  sender_display_name: string | null;
  message_id_header: string | null;
  received_at: string;
}

export const classificationRetrySweep = inngest.createFunction(
  {
    id: "classification-retry-sweep",
    retries: 0,
    // One sweep at a time: overlapping runs would list and retry the same rows.
    concurrency: { limit: 1 },
    triggers: [...periodicTriggers(CRON_EXPRESSION), { event: "classification/retry.requested" }],
  },
  async ({ event, step, logger }) => {
    if (isDisabledScheduledRun(event)) return { status: "periodic-disabled" };
    const delaySeconds = (event.name as string) === "classification/retry.requested"
      ? Number((event.data as { delaySeconds?: number } | undefined)?.delaySeconds ?? 0)
      : 0;
    if (delaySeconds > 0) await step.sleep("wait-before-retry", `${delaySeconds}s`);

    const failedMessages = (await step.run("list-failed-messages", async () => {
      const { data, error } = await supabase
        .from("messages")
        .select(
          "id, account_id, channel_integration_id, external_id, thread_external_id, subject, body_plain, body_html, snippet, sender_external_id, sender_display_name, message_id_header, received_at"
        )
        .eq("classification_status", "failed")
        .order("last_classification_attempt_at", { ascending: true, nullsFirst: true })
        .limit(SWEEP_BATCH_SIZE);

      if (error) {
        throw new Error(`[classification-retry-sweep] failed to list messages: ${error.message}`);
      }
      return (data ?? []) as FailedMessageRow[];
    })) as FailedMessageRow[];

    if (failedMessages.length === 0) {
      return { retried: 0, recovered: 0, stillFailed: 0 };
    }

    const result = await step.run("retry-classification", async () => {
      const llmSemaphore = createSemaphore(env.FAST_PATH_LLM_CONCURRENCY);
      const circuitBreaker = createCircuitBreaker(env.FAST_PATH_CIRCUIT_BREAKER_THRESHOLD);
      // KAI-45 — one cache per sweep, keyed by account, holding the whole
      // classifier context rather than just the mailbox. The sweep used to
      // resolve the address by hand and send no business context at all,
      // which made it the fifth input regime classifier-input.ts exists to
      // prevent (see its module header).
      const contextCache = new Map<string, ClassifierContext>();

      let recovered = 0;
      let stillFailed = 0;

      const promises = failedMessages.map((message) =>
        (async () => {
          if (circuitBreaker.isOpen()) {
            stillFailed++;
            return;
          }

          const subject = message.subject ?? "";
          // Same rule as every other non-onboarding path: quoted thread
          // stripped, then capped. Built by hand here until KAI-45, so a
          // retried message was the only one classified on a raw, uncapped body.
          const classifierBody = buildClassifierBody(
            "backfill",
            message.body_plain,
            message.snippet,
          );
          const from = message.sender_external_id ?? "";
          const llmStart = Date.now();

          let classifierContext = contextCache.get(message.account_id);
          if (classifierContext === undefined) {
            classifierContext = await resolveClassifierContext("backfill", message.account_id);
            contextCache.set(message.account_id, classifierContext);
          }

          try {
            const { result: classification, verdict, ensemble, abstain, meta, prompt, promptVersion } = await withRetry(llmSemaphore, () =>
              classifyEmailWithMeta(
                { subject, body: classifierBody, from, ...classifierContext },
                { lang: classifierContext.language, context: { accountId: message.account_id } }
              )
            );
            circuitBreaker.recordSuccess();

            logLlmCall({
              feature: "email_classification",
              model: meta.model,
              promptVersion,
              promptText: prompt,
              responseText: meta.rawText,
              promptTokens: meta.usage.promptTokens,
              completionTokens: meta.usage.completionTokens,
              confidenceScore: classification.confidence,
              latencyMs: Date.now() - llmStart,
              triggeredByUserId: null,
              accountId: message.account_id,
            });

            const classified_at = new Date().toISOString();
            const priorityScore = computePriorityScore(
              {
                type: classification.type,
                tone: classification.tone,
                plan: "none",
                receivedAt: message.received_at,
                recentTicketCount: 0,
              },
              DEFAULT_WEIGHTS
            );

            const { conversation_id } = await upsertConversationByThread(supabase, {
              accountId: message.account_id,
              channelIntegrationId: message.channel_integration_id,
              externalThreadId: message.thread_external_id ?? message.external_id,
              customerExternalId: from,
              customerDisplayName: message.sender_display_name,
            });

            const ticketResult = await findOrCreateTicketForThread(supabase, {
              audit: classificationAudit({ verdict, ensemble, abstain, promptVersion }),
              accountId: message.account_id,
              conversationId: conversation_id,
              originatingUserId: null,
              classification: {
                type: classification.type,
                category: classification.category,
                priority: classification.priority,
                tone: classification.tone,
                confidence: classification.confidence,
                reasoning: classification.reasoning,
              },
              originMessage: {
                subject,
                from_email: from,
                from_name: message.sender_display_name,
                to_email: null,
                body_plain: message.body_plain,
                body_html: message.body_html,
                snippet: message.snippet,
                gmail_message_id: message.external_id,
                gmail_thread_id: message.thread_external_id ?? message.external_id,
                received_at: message.received_at,
              },
              classifiedAt: classified_at,
              classificationTier: 0,
              priorityScore,
            });

            await supabase
              .from("messages")
              .update({
                conversation_id,
                classification_status: "classified",
                classified_at,
                last_classification_attempt_at: classified_at,
              })
              .eq("id", message.id);

            await linkMessageToTicket(supabase, {
              ticket_id: ticketResult.ticket_id,
              message_id: message.id,
              is_origin: ticketResult.was_created,
            });

            if (ticketResult.was_created) {
              await runTicketCreatedFollowUps({
                supabase,
                accountId: message.account_id,
                ticketId: ticketResult.ticket_id,
                source: "classification-retry-sweep",
                ticketNumber: ticketResult.ticket_number,
                conversationId: conversation_id,
                channelIntegrationId: message.channel_integration_id,
                gmailThreadId: message.thread_external_id ?? message.external_id,
                gmailMessageId: message.external_id,
                messageIdHeader: null,
                subject,
                fromHeader: from,
                customerDisplayName: message.sender_display_name,
                category: classification.category,
                receivedAt: message.received_at,
                emailMessage: { subject, body: classifierBody, from, ...classifierContext },
              });
            }

            recovered++;
          } catch (err) {
            circuitBreaker.recordFailure();
            stillFailed++;
            const detail = err instanceof Error ? err.message : String(err);
            logLlmCall({
              feature: "email_classification",
              model: resolveModelVersion(),
              promptText: `${from} | ${subject}`,
              latencyMs: Date.now() - llmStart,
              errorCode: "LLM_ERROR",
              errorDetail: detail,
              triggeredByUserId: null,
              accountId: message.account_id,
            });

            await recordClassificationFailure({
              supabase,
              accountId: message.account_id,
              channelIntegrationId: message.channel_integration_id,
              externalId: message.external_id,
              threadExternalId: message.thread_external_id,
              receivedAt: message.received_at,
              senderExternalId: message.sender_external_id,
              senderDisplayName: message.sender_display_name,
              subject,
              snippet: message.snippet,
              bodyPlain: message.body_plain,
              bodyHtml: message.body_html,
              messageIdHeader: message.message_id_header,
              processingTier: 0,
              err,
              maxAttempts: env.CLASSIFICATION_MAX_ATTEMPTS,
            });
          }
        })()
      );

      await Promise.allSettled(promises);
      return { retried: failedMessages.length, recovered, stillFailed };
    });

    logger.info(`[classification-retry-sweep] ${JSON.stringify(result)}`);
    return result;
  }
);
