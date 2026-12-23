import { semanticIndexing } from './functions/semantic-indexing';
import { workflow } from './routes/v1/workflow.js';
import { decisionWorkflows } from './functions/pipeline/decision-workflows.js';
import { businessSynthesis } from './functions/pipeline/business-synthesis.js';
import { tier2StartGate } from './functions/pipeline/tier2-start-gate.js';
import { Hono } from "hono";
import { httpInstrumentationMiddleware } from "@hono/otel";
import { serve } from "inngest/hono";
import { assistant } from "./routes/v1/assistant.js";
import { env } from "./env.js";
import { supabase } from "./lib/supabase.js";
import { checkEmbeddingDimensions, type ColumnDimensions } from "./lib/embedding-dimensions.js";
import { verifyClassificationModel } from "@kairo/intelligence";
import { inngest } from "./lib/inngest.js";
import { tier1FastPath } from "./functions/pipeline/tier1-fast-path.js";
import { tier2Background } from "./functions/pipeline/tier2-background.js";
import { tier3Deferred } from "./functions/pipeline/tier3-deferred.js";
import { batchClassify } from "./functions/batch-classify.js";
import { incrementalSync } from "./functions/pipeline/incremental-sync.js";
import { knowledgeCandidate } from "./functions/pipeline/knowledge-candidate.js";
import { emailKnowledge } from './functions/pipeline/email-knowledge.js';
import { contactExtraction } from "./functions/contact-extraction/extract.js";
import { threadDedupeBackfill } from "./functions/backfill/thread-dedupe.js";
import { outboundMessageSend } from "./functions/outbound-send/send.js";
import { gmailPoll } from "./functions/inbound/gmail-poll.js";
import { gmailPollCron } from "./functions/inbound/gmail-poll-cron.js";
import { operationalSlaEscalationCron } from "./functions/operational-sla/escalation-check-cron.js";
import { classificationRetrySweep } from "./functions/pipeline/classification-retry-sweep.js";
import { autoApprovalRecomputeCron } from "./functions/pipeline/auto-approval-recompute-cron.js";
import { periodicExecutionsEnabled, periodicFunctions } from "./lib/periodic-executions.js";
import { health } from "./routes/v1/health.js";
import { tickets } from "./routes/v1/tickets.js";
import { ticketGroups } from "./routes/v1/ticket-groups.js";
import { sync } from "./routes/v1/sync.js";
import { tenants } from "./routes/v1/tenants.js";
import { templates } from "./routes/v1/templates.js";
import { sidebar } from "./routes/v1/sidebar.js";
import { intelligence } from "./routes/v1/intelligence.js";
import { supportSchedule } from "./routes/v1/support-schedule.js";
import { kbArticles } from "./routes/v1/kb-articles.js";
import { invitations } from "./routes/v1/invitations.js";
import { channels } from "./routes/v1/channels.js";
import { classificationProgress } from "./routes/v1/classification-progress.js";
import { admin } from "./routes/v1/admin.js";
import { notifications } from "./routes/v1/notifications.js";
import { members } from "./routes/v1/members.js";
import { notes } from "./routes/v1/notes.js";

const app = new Hono({ strict: false });

// KAI-126/KAI-189 — @opentelemetry/auto-instrumentations-node (in
// @kairo/observability/node's NodeSDK) patches Node's http/undici modules,
// which Bun's native server and fetch never go through — it silently
// creates zero spans for this app. @hono/otel instruments at the Hono
// middleware level instead, which works regardless of runtime.
app.use("*", httpInstrumentationMiddleware({ serviceName: "kairo-api" }));

const v1 = new Hono({ strict: false });
v1.route("/", health);
v1.route("/workflow", workflow);
v1.route("/tickets", tickets);
v1.route("/assistant", assistant);
v1.route("/ticket-groups", ticketGroups);
v1.route("/sync", sync);
v1.route("/tenants", tenants);
v1.route("/templates", templates);
v1.route("/sidebar", sidebar);
v1.route("/intelligence", intelligence);
v1.route("/support-schedule", supportSchedule);
v1.route("/kb-articles", kbArticles);
v1.route("/invitations", invitations);
v1.route("/accounts", channels);
v1.route("/classification", classificationProgress);
v1.route("/admin", admin);
v1.route("/notifications", notifications);
v1.route("/members", members);
v1.route("/notes", notes);

app.route("/api/v1", v1);

app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [semanticIndexing, decisionWorkflows, businessSynthesis, tier1FastPath, tier2StartGate, tier2Background, tier3Deferred, batchClassify, incrementalSync, contactExtraction, threadDedupeBackfill, outboundMessageSend, gmailPoll, classificationRetrySweep, knowledgeCandidate, emailKnowledge,
      // Scheduled-only functions: registered only while periodic executions are on.
      ...periodicFunctions([gmailPollCron, operationalSlaEscalationCron, autoApprovalRecomputeCron])],
  })
);

// Vectors from a model whose dimensions differ from the stored columns cannot be
// stored or compared: refuse to serve rather than fail on the first embedding.
if (process.env["NODE_ENV"] !== "test") {
  const check = await checkEmbeddingDimensions({
    readColumns: async () => {
      const { data, error } = await supabase.rpc("embedding_dimensions");
      if (error) throw new Error("Embedding dimensions unavailable");
      return (data ?? []) as ColumnDimensions[];
    },
  });
  if (check.status === "mismatch") {
    console.error(`[startup] Embedding model produces ${check.configured} dimensions but ${check.columns.map(c => `${c.table_name}.embedding has ${c.dimensions}`).join(", ")}; set EMBEDDING_DIMENSIONS to match or migrate the columns and re-embed`);
    process.exit(1);
  }
  if (check.status === "unverified") console.warn(`[startup] Embedding dimensions not verified: ${check.reason}`);

  // A classification model that does not resolve or is missing from the
  // Gateway catalog fails every email of every account: refuse to serve
  // rather than process inboxes into failed rows. With a valid model, ask
  // the retry sweep to recover what failed before — a fixed and restarted
  // configuration needs nothing else.
  const classificationModel = await verifyClassificationModel();
  if (classificationModel.status === "invalid") {
    console.error(`[startup] Classification model is misconfigured: ${classificationModel.reason}; check CLASSIFICATION_MODE and AI_GATEWAY_CLASSIFICATION_MODEL`);
    process.exit(1);
  }
  if (classificationModel.status === "unverified") {
    console.warn(`[startup] Classification model not verified: ${classificationModel.reason}`);
  } else if (periodicExecutionsEnabled()) {
    await inngest.send({ name: "classification/retry.requested", data: { reason: "startup" } })
      .catch((err: unknown) => console.warn(`[startup] Classification retry request not sent: ${err instanceof Error ? err.message : String(err)}`));
  }
}

export default {
  port: env.PORT,
  fetch: app.fetch,
};
