// =============================================================================
// Feature flags — flip ON/OFF to enable or disable high-level product areas.
//
// Dashboard right panel tabs are now build-time flags (VITE_FF_*) — see .env.example
//
// Runtime-overrideable flags (server-only, via FEATURE_FLAG_<UPPER_SNAKE> env vars):
//   enable_periodic_executions   — master switch for every execution that no person
//                                  asked for: the scheduled (cron) functions and the
//                                  automatic request sent when the API starts. OFF
//                                  by default and when the variable does not exist: with
//                                  it off, no schedule is registered with Inngest and
//                                  nothing runs on its own. Work started by a person
//                                  (connecting an inbox, syncing, approving) is not
//                                  affected. The schedules are registered when the API
//                                  starts, so a new value needs a deploy and an Inngest
//                                  sync to take effect.
//   enable_detection_ui          — KAI-201: show real-time detection step in onboarding wizard
//   enable_contact_extraction    — KAI-225: emit `tickets/ticket.created` to trigger the
//                                  contact-extraction worker (creates draft_contact rows from
//                                  classified tickets). OFF by default — the classifier
//                                  pipeline is intentionally decoupled and the worker is opt-in.
//   enable_ticket_acknowledgement — KAI-246: send `acknowledgement.html` (via outbox) to the
//                                  customer when a new ticket is created from an inbound
//                                  email (tier1-fast-path / incremental-sync, was_created=true).
//                                  OFF by default. When ON and the send succeeds, the
//                                  out-of-hours auto-reply (KAI-40) is skipped for that
//                                  creation to avoid double auto-replies.
//   enable_operational_sla_escalation — KAI-168: run the operational-SLA-by-priority
//                                  escalation cron, which notifies the assigned agent
//                                  (or a supervisor/admin fallback) via an in-app
//                                  notification once a ticket crosses its priority's
//                                  configured escalation threshold. OFF by default.
//   enable_auto_approval_recompute — KAI-55: run the cron that turns human review
//                                  actions in ticket_classification_history into
//                                  ticket_type_auto_approval's current_precision /
//                                  current_sample_count / auto_approval_enabled —
//                                  the computation ADR-027's table never got after
//                                  its predecessor (category_confidence_thresholds)
//                                  was dropped. OFF by default: until this runs,
//                                  backfill (tier2/tier3) auto-approves nothing,
//                                  same as today.
//   enable_jev_shadow_classification — KAI-55: for every brand-new ticket
//                                  created by tier1/tier2/tier3/incremental-sync,
//                                  also run JEV's classifyEmailWithJev in
//                                  parallel and log the outcome to `llm_calls`
//                                  (feature: email_classification_jev_shadow).
//                                  JEV's decision is never applied to the
//                                  ticket. OFF by default, and requires
//                                  AI_GATEWAY_API_KEY when on.
//   enable_knowledge_candidates  — KAI-55: when a ticket is resolved, ask JEV
//                                  whether its thread is worth keeping as
//                                  knowledge; if so a text model (TEXT_PROVIDER)
//                                  drafts a kb_articles row with
//                                  is_published = false. Requires
//                                  AI_GATEWAY_API_KEY when on.
//   enable_jev_canary            — KAI-55: for tier1/tier2/tier3 proposals on a
//                                  tenant mailbox listed in
//                                  FEATURE_FLAG_JEV_CANARY_MAILBOXES (comma-
//                                  separated addresses, read directly — not a
//                                  flags.ts concept; a mailbox, not
//                                  account_id, because an account can be torn
//                                  down and recreated per test run): ask JEV,
//                                  and upgrade a `pending` proposal to
//                                  `auto_approved` only when JEV agrees with
//                                  the type classifyEmailWithMeta already
//                                  chose. tier2/tier3 also require the
//                                  account to have separately earned
//                                  auto-approval for that type
//                                  (authorizeTicketTypeAction); tier1 does
//                                  not, matching tier1ProposalStatus's own
//                                  no-earned-history rule. Strictly additive
//                                  — never downgrades, never changes the type
//                                  written. OFF by default, and the mailbox
//                                  allowlist is empty by default even when on.
//
// Runtime-overrideable numeric flags (server-only, via FEATURE_FLAG_<UPPER_SNAKE> env vars):
//   gmail_poll_cron_interval_minutes — KAI-248: how often (in minutes) the Gmail
//                                  history.list poll cron fans out one event per active
//                                  Gmail integration. Default: 5. Inngest cron syntax only
//                                  supports whole-minute granularity. Set
//                                  FEATURE_FLAG_GMAIL_POLL_CRON_INTERVAL_MINUTES=<n> to
//                                  override. The cron schedule is registered at app
//                                  startup, so a new value takes effect on next deploy/restart.
//   operational_sla_escalation_check_interval_minutes — KAI-168: how often (in minutes)
//                                  the operational-SLA escalation cron scans open tickets
//                                  for priority-based escalation thresholds. Default: 5.
//   classification_retry_sweep_cron_interval_minutes — how often (in minutes) the
//                                  classification-retry-sweep cron re-attempts messages
//                                  stuck at classification_status: 'failed' (a transient
//                                  LLM/provider failure, not a permanent one). Default: 30 —
//                                  deliberately spaced out: each message already went
//                                  through withRetry's own 4 attempts with backoff before
//                                  landing here, so this cron's own interval is the next
//                                  layer of backoff, not a tight retry loop.
//   auto_approval_recompute_interval_minutes — KAI-55: how often (in minutes) the
//                                  auto-approval recompute cron re-derives trust stats
//                                  from ticket_classification_history. Default: 30 —
//                                  same cadence as the retry sweep; this is a batch
//                                  aggregation over review activity, not a tight loop.
//   ticket_acknowledgement_window_hours — how many hours back from now the open
//                                  customer message may have arrived for the
//                                  acknowledgement to be sent. Default: 48. Older
//                                  messages are read but never answered automatically.
// =============================================================================

// ─── Static dashboard flags (build-time, no env override) ────────────────────

export const FLAGS = {
  dashboard: {
    rightPanel: {
      // All tabs are now build-time flags (VITE_FF_*) in apps/dashboard
      // See .env.example and ai-assistant.tsx for configuration
    },
  },
} as const;

export type FeatureFlags = typeof FLAGS;

// ─── Runtime flags with env override support ─────────────────────────────────

const ENV_PREFIX = "FEATURE_FLAG_";

const FLAG_DEFAULTS = {
  enable_periodic_executions: false,
  enable_embeddings: true,
  enable_embedding_generation: true,
  enable_embedding_indexing: true,
  enable_embedding_retrieval: true,
  enable_detection_ui: false,
  enable_contact_extraction: false,
  enable_ticket_acknowledgement: false,
  enable_operational_sla_escalation: false,
  enable_auto_approval_recompute: false,
  enable_jev_shadow_classification: false,
  enable_jev_canary: false,
  enable_knowledge_candidates: false,
  enable_email_knowledge: false,
  enable_ticket_assistant: false,
  enable_assistant_open_chat: false,
} as const;

type RuntimeFlagName = keyof typeof FLAG_DEFAULTS;

export function localSupabaseConfig(env: Record<string, string | undefined>): {
  url: string;
  publishableKey: string;
  secretKey: string;
} | null {
  if (env.NODE_ENV === "production" || env.VERCEL || env.FEATURE_FLAG_LOCAL_SUPABASE !== "true") return null;
  const url = env.LOCAL_SUPABASE_URL;
  const publishableKey = env.LOCAL_SUPABASE_PUBLISHABLE_KEY || env.LOCAL_SUPABASE_ANON_KEY;
  const secretKey = env.LOCAL_SUPABASE_SECRET_KEY || env.LOCAL_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publishableKey || !secretKey) throw new Error("Local Supabase configuration is incomplete");
  let endpoint: URL;
  try { endpoint = new URL(url); } catch { throw new Error("Invalid local Supabase URL"); }
  if (endpoint.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) ||
      endpoint.port !== "54321" || endpoint.username || endpoint.password || endpoint.pathname !== "/" || endpoint.search || endpoint.hash) {
    throw new Error("Local Supabase must use the local API on port 54321");
  }
  return { url, publishableKey, secretKey };
}

export function assertSupabaseTarget(target: string | undefined, env: Record<string, string | undefined>): void {
  if (target && target !== (localSupabaseConfig(env) ? "local" : "remote")) {
    throw new Error("Pipeline Supabase target does not match the worker configuration");
  }
}

function readEnvFlag(envKey: string, defaultValue: boolean): boolean {
  if (typeof process === "undefined") return defaultValue;
  const val = process.env[envKey];
  if (val === "true") return true;
  if (val === "false") return false;
  return defaultValue; // undefined, empty, or invalid → default
}

/**
 * Returns the value of a runtime-overrideable flag.
 * Env var: FEATURE_FLAG_<UPPER_SNAKE_NAME>  (e.g. FEATURE_FLAG_ENABLE_DETECTION_UI)
 * Server-only — reads process.env at call time.
 */
export function getFlag(name: RuntimeFlagName): boolean {
  const envKey = `${ENV_PREFIX}${name.toUpperCase()}`;
  return readEnvFlag(envKey, FLAG_DEFAULTS[name]);
}

// ─── Runtime numeric flags with env override support ──────────────────────────

const NUMERIC_FLAG_DEFAULTS = {
  gmail_poll_cron_interval_minutes: 5,
  operational_sla_escalation_check_interval_minutes: 5,
  classification_retry_sweep_cron_interval_minutes: 30,
  auto_approval_recompute_interval_minutes: 30,
  ticket_acknowledgement_window_hours: 48,
} as const;

type NumericFlagName = keyof typeof NUMERIC_FLAG_DEFAULTS;

function readEnvNumericFlag(envKey: string, defaultValue: number): number {
  if (typeof process === "undefined") return defaultValue;
  const raw = process.env[envKey];
  if (raw === undefined || raw === "") return defaultValue;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) return defaultValue; // invalid → default
  return parsed;
}

/**
 * Returns the value of a runtime-overrideable numeric flag.
 * Env var: FEATURE_FLAG_<UPPER_SNAKE_NAME>  (e.g. FEATURE_FLAG_GMAIL_POLL_CRON_INTERVAL_MINUTES)
 * Server-only — reads process.env at call time. Falls back to the documented
 * default when unset, empty, or not a positive integer.
 */
export function getNumericFlag(name: NumericFlagName): number {
  const envKey = `${ENV_PREFIX}${name.toUpperCase()}`;
  return readEnvNumericFlag(envKey, NUMERIC_FLAG_DEFAULTS[name]);
}
