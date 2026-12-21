# Kairo

## What is Kairo
Kairo puts in order the channels through which customers write to a company,
learns the business, and helps the team answer well. Today it connects to Gmail
(WhatsApp is in development), classifies incoming emails, orders
the inbox and keeps what the company learns while serving its customers. The
AI proposes and a person decides.

**Read `docs/what-is-kairo.md` before working on the classification pipeline
or its tiers.** It describes the staged first pass every account goes
through once — fast first ticket (tier1-fast-path, the onboarding scan),
last two weeks (tier2-background), older mail back to about three months
(tier3-deferred) — and the ongoing poll after that (incremental-sync). The
tier boundaries, their scan sizes, and which ones a human is watching live
there, not here.

## Monorepo Structure (Turborepo)
```
/
├── apps/
│   ├── api/            # Bun + Hono — backend API + Inngest pipeline functions (port 3001)
│   ├── landing/        # Next.js 15 — public marketing site
│   ├── dashboard/         # Vite + React 19 — main support dashboard
│   ├── kelan/          # Next.js 15 — admin panel (internal)
│   └── mobile/         # Expo (React Native) — mobile companion (scaffolded only)
├── packages/
│   ├── env/            # centralized env validation (@t3-oss/env-core)
│   ├── types/          # shared TypeScript interfaces
│   ├── i18n/           # shared translation resources (EN/ES)
│   ├── ui/             # shared UI primitives and blocks for web and native clients
│   ├── tokens/         # design tokens (W3C DTCG source, generated CSS and TS)
│   ├── client-core/    # shared client logic: API client, session, platform ports, triage state
│   ├── feature-flags/  # static + runtime feature flags
│   ├── identity/       # email/phone normalization, contact dedup
│   └── intelligence/   # Vercel AI SDK, Gateway model roles, and local Ollama
│       └── prompts/    # versioned LLM prompts (YAML frontmatter + markdown)
├── supabase/
│   └── migrations/     # shared DB migrations (Postgres via Supabase)
├── scripts/
│   └── eval/                     # offline evaluation scripts (KAI-97 / KAI-106)
│       ├── run_pipeline_eval.ts  # KAI-106: runs .eml files through pipeline → pipeline_output_50.csv
│       ├── compute_metrics.ts    # KAI-97:  joins ground truth + pipeline output → F1/calibration report
│       ├── tsconfig.json         # extends root; typeRoots → packages/intelligence/node_modules/@types
│       ├── lib/
│       │   ├── parse-eml.ts      # zero-dep EML parser (headers, base64, QP, multipart)
│       │   ├── write-csv.ts      # CSV writer (RFC 4180)
│       │   ├── metrics.ts        # precision, recall, macro-F1 per label
│       │   ├── calibration.ts    # confidence band accuracy table
│       │   ├── spanish-analysis.ts # tone inflation + difficulty breakdown (KAI-93)
│       │   └── report-writer.ts  # JSON + markdown report generation
│       └── data/
│           ├── input/
│           │   ├── eml/          # 001.eml … 050.eml (raw emails for KAI-106)
│           │   └── ground_truth_50.csv  # human labels from KAI-102 (required by KAI-97)
│           └── output/           # pipeline_output_50.csv · eval_report.json · eval_report.md
├── kairo-internal/
│   ├── architecture/   # 25 Architecture Decision Records (ADR-001 to ADR-025), gitignored/local-only
│   └── varios/         # legacy design docs, ideation, architecture specs
├── docs/
│   └── README.es.md    # Spanish documentation
├── PROJECT.md          # ← you are here (read this first, always)
├── AGENTS.md           # only canonical project agent instructions
└── .claude/
    └── CLAUDE.md       # symlink to ../AGENTS.md
```

## Tech Stack
| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | Next.js 15, Vite, React 19        |
| API         | Bun + Hono + Inngest              |
| Mobile      | Expo (React Native)               |
| Database    | Supabase (Postgres + Auth)        |
| AI          | Vercel AI SDK + AI Gateway / local Ollama |
| Email       | Gmail API (OAuth, sync active)    |
| Observability | Langfuse (LLM tracing) + ClickStack/HyperDX (OTel app tracing) — self-hosted local, see `docs/observability.md` |
| Deploy      | Vercel                            |
| Language    | TypeScript (strict, no `any`)     |
| Tests       | Vitest                            |
| Monorepo    | Turborepo + Bun                   |

## What's Working Today
- Auth & onboarding (Supabase Auth + Google OAuth + email/password)
  - Multi-tenant auto-provisioning: `provision_account_for_user` RPC creates `accounts` + `account_members(owner)` atomically on first OAuth sign-up (KAI-216/IAM-7)
  - 4 OAuth scenarios handled in `/auth/callback`: returning user, duplicate email, invited user, brand-new user
  - Gmail inbox registered as `support_channels` entry on connect
- Gmail sync (OAuth connected, emails being pulled)
- Email classification wired end-to-end — `classifyEmailWithMeta` runs live in all three pipeline tiers (`apps/api/src/functions/pipeline/tier1-fast-path.ts`, `tier2-background.ts`, `tier3-deferred.ts`) plus a manual batch path (`batch-classify.ts`); progress and accuracy surfaced via `classification-progress.ts` / `intelligence.ts`
- Bidirectional outbound messaging — reply bar → `POST /v1/tickets/:id/reply` queues the message, `outbound-send/send.ts` drives `queued → sending → sent|failed` and sends via Gmail with a fresh OAuth token (ADR-023)
- Internal notes + @mentions — notes stored as `ticket_events` rows, `ticket_note_mentions` table, in-app mention notifications (never email) via `note-mention-fanout.ts` (ADR-025, KAI-232)
- Escalation flow — dedicated "Escalado" view (`escalated-view.tsx`) with its own triage bucket, separate from Triage/Resolved
- Client CRUD (full module with database persistence)
- Session management
- Profile settings with password change
- i18n (EN/ES) on landing page, login page, and dashboard password settings
- Shared UI package (`packages/ui`) with primitives that compile for web and React Native
- Shared client logic (`packages/client-core`) — API client with injectable origins, session, platform ports (storage, navigation, clipboard, app focus, auth handoff) and the triage store; each host calls `initClientCore()` with its own ports
- Shared types (`packages/types`) with core schema
- Centralized env validation (`packages/env`) via `@t3-oss/env-core` + Zod
- Intelligence layer (`packages/intelligence`) — all remote language, native decision and embedding models use Vercel AI Gateway. Local Ollama remains available for classification, text and embeddings. `CLASSIFICATION_MODE` selects native typed decisions or structured language generation; per-role environment variables select models independently. Native decision probabilities are retained, and uncalibrated results require review. Optional legacy JEV shadow/canary paths also use Gateway and cannot approve a native principal model by agreement with itself.
- AI classification review — the "Clasificación IA" view (`ai-review-view.tsx`) lists each ticket's AI proposal, split into to-review and approved-by-AI; confirming or rejecting calls `POST /v1/tickets/:id/classify-approve` and feeds the trust history that unlocks auto-approval.
- Knowledge drafts — when a ticket is resolved, the configured native decision model decides whether its thread is worth keeping and a text model drafts the article into `kb_articles` as unpublished; the "Conocimiento" view (`knowledge-view.tsx`) edits, publishes or discards drafts. Gated by `enable_knowledge_candidates`.
- Ticket auto-assignment — round-robin among an account's active members on ticket creation (`tickets-by-thread.ts`); with exactly one active member it always goes to them
- Email classification prompt versioned as markdown artifact (`packages/intelligence/prompts/email-classification.md`)
  - Frontmatter is single source of truth for allowed enum values (tipo, prioridad, categoria, tono, urgencia)
  - Zod schema built dynamically from frontmatter — never hardcoded separately
- DB schema with AI classification constraints (migration 005)
- Supabase migrations consolidated at repo root (`supabase/migrations/`)
- Pipeline eval script (`scripts/eval/run_pipeline_eval.ts`) — runs 50 .eml files through classification → CSV (KAI-106)
- Metrics eval script (`scripts/eval/compute_metrics.ts`) — joins ground truth + pipeline output, computes F1/calibration/tone-inflation report (KAI-97)

## What's NOT Built Yet
- i18n on remaining dashboard forms and views
- Intelligence layer per-client learning / feedback loop
- Mobile app — still just a placeholder screen (`apps/mobile/app/index.tsx`), no routing or API wiring

## Code Conventions
- TypeScript strict mode everywhere — no `any`, no implicit returns on async
- Components: PascalCase in `/components`
- Hooks: camelCase prefixed `use` in `/hooks`
- i18n: **every user-facing string must exist in both ES and EN** — no exceptions
- i18n files live in `apps/dashboard/src/i18n/resources/{en,es}/*.json` — NOT in `packages/i18n/locales/`
- Error handling: always return typed errors, never throw raw strings
- Commits: conventional commits (`feat:`, `fix:`, `chore:`)

## i18n Rules (Critical)
Every form, button, label, and error message must have both languages.
Default detection: browser language. Fallback: EN.
If a component exists only in one language, it's considered incomplete.
Webapp i18n config: `apps/dashboard/src/i18n/config.ts`
Webapp translation files: `apps/dashboard/src/i18n/resources/{en,es}/*.json`

## Architecture Boundaries — Do NOT touch without discussing first
- `packages/intelligence/` — email classification logic, prompt engineering, per-client learning
- Supabase schema changes — always require a migration file in `supabase/migrations/`
- Gmail OAuth scopes — changes affect existing connected accounts

## Branch Strategy
- `develop` — default branch; all work is integrated here and every pull request targets it
- `main` — stable versions only, through promotion pull requests from `develop` opened by a maintainer (Promote workflow)
- `vX.Y.Z` tags on `main` — released versions, created by the Release workflow; production is deployed from them
- `feature/[spec-name]` — one branch per spec, created from `develop`

## Common Commands

| Command | What it does |
|---------|-------------|
| `bun run dev` | Start dashboard + landing + kelan dev servers |
| `bun run build` | Turbo full monorepo build |
| `bun test` | Run Vitest across all packages |
| `bun run eval:pipeline` | Run 50 .eml files through classification pipeline → `scripts/eval/data/output/pipeline_output_50.csv` |
| `bun run eval:pipeline-jev` | Run the same corpus through `classifyEmailWithJev` → `scripts/eval/data/output/jev/pipeline_output.csv`, read by `eval:metrics jev` |
| `bun run eval:metrics` | Join ground truth + pipeline output → `eval_report.json` + `eval_report.md` (requires both input files) |
| `supabase db diff --remote --schema public` | Check the linked project for schema drift |
| `supabase migration new <name>` | Create a new migration file |
| `supabase db push` | Apply migrations to the local DB (`--remote` for the linked project) |
| `supabase db dump --remote --schema public -f supabase/schema.sql` | Snapshot the linked project's schema |
| `supabase gen types typescript --remote --schema public > database.ts.tmp 2>/dev/null && mv database.ts.tmp packages/types/src/database.ts` | Regenerate TS types from the linked project |

## How Agents Should Work on This Repo

The root `AGENTS.md` is the only canonical source of project agent instructions.
`.claude/CLAUDE.md` is a symlink to it. Edit `AGENTS.md` directly; never create
an independent copy or separate project agent rules. Read this architecture
document in full as required by `AGENTS.md`.
