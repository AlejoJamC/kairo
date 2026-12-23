import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { UiProvider } from "@kairo/ui";
import { initClientCore } from "@kairo/client-core/config";
import { createWebPlatform } from "@kairo/client-core/web";
import "@kairo/tokens/tokens.css";
import "../src/index.css";
import "../src/i18n/config";
import App from "../src/App";
import { clients, knowledge, messages, notifications, sidebarCounts } from "./fixtures";
import { saveAllSnapshots, saveSnapshot } from "./capture";

Object.assign(window, { __snapshot: saveSnapshot, __snapshotAll: saveAllSnapshots });

// The screens show a workspace in use; ?first-entry shows the first one instead.
const FIRST_ENTRY_KEY = "kairo-first-entry-opened:acct-1";
if (window.location.search.includes("first-entry")) window.localStorage.removeItem(FIRST_ENTRY_KEY);
else window.localStorage.setItem(FIRST_ENTRY_KEY, "true");

// Answers the dashboard's HTTP calls with fixtures so every screen renders.
const account = { id: "acct-1", industry: "technology", business_context: "We build software.", ticket_prefix: "" };
const routes: Array<[RegExp, unknown]> = [
  [/\/api\/v1\/sidebar\/counts/, sidebarCounts],
  [/\/api\/v1\/notifications/, { data: notifications }],
  [/\/api\/v1\/notes\/counts/, { data: {} }],
  [/\/api\/v1\/tickets\/[^/]+\/messages/, { messages }],
  [/\/api\/v1\/tickets\/[^/]+\/similar/, { data: [] }],
  [/\/api\/v1\/tickets\/[^/]+\/related-history/, { data: [{ id: "t-80", ticket_number: 80, subject: "Export stopped at 60 seconds", resolved_at: "2026-09-12T10:00:00Z", resolution_summary: "The export was split by month and finished without a timeout.", similarity: 0.91 }] }],
  [/\/api\/v1\/tickets\/[^/]+\/knowledge-context/, { kbArticles: [{ id: "k-1", title: "Export large reports", content: "Reports with more than a year of data are exported one month at a time.", tags: ["export"] }], similarResolvedCases: [] }],
  [/\/api\/v1\/workflow\/tickets\/[^/]+$/, { decisions: [] }],
  [/\/api\/v1\/tickets\/[^/]+\/client-profile/, { clientId: "c-1", name: "Dana Reyes", email: "dana@acme.com", phone: "+1 555 0100", clientType: "enterprise", activePlan: "Enterprise", planScore: 90, clientSince: "2025-01-10T00:00:00Z", isNewClient: false, isRecurrent: true, totalTickets: 14, ticketsLast30Days: 3, recentTickets: [{ id: "t-90", ticket_number: 90, subject: "Previous export question", status: "resolved", created_at: "2026-09-01T10:00:00Z" }], slaBreachedCount: 1 }],
  [/\/api\/v1\/templates/, { data: [] }],
  [/operational-sla-config/, { config: [["P1", 3600, 900, 1800, 2700], ["P2", 14400, 1800, 10800, 12600], ["P3", 86400, 3600, 64800, 79200]].map(([priority, max, min, risk, escalation]) => ({ priority, maxResponseSeconds: max, minResponseSeconds: min, riskAlertSeconds: risk, escalationSeconds: escalation })) }],
  [/\/api\/v1\/workflow\/knowledge$/, { articles: knowledge }],
  [/\/bff\/account\/current/, account],
  [/channels/, { channels: [{ id: "ch-1", channel_type: "gmail", email_address: "support@acme.com", is_active: true, is_primary: true, connected_at: "2026-09-01T10:00:00Z" }] }],
  [/\/bff\/clients/, { clients }],
];
// Superset of the list keys the endpoints answer with.
const EMPTY = { data: [], cases: [], items: [], decisions: [], articles: [], suggestions: [], reasons: [] };
const realFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.startsWith("/__snapshot/")) return realFetch(input, init);
  if (url.includes("/bff/account/current") && init?.method === "PATCH" && typeof init.body === "string") {
    const body = JSON.parse(init.body) as { business_context?: string; ticket_prefix?: string };
    if (body.business_context !== undefined) account.business_context = body.business_context.trim();
    if (body.ticket_prefix !== undefined) account.ticket_prefix = body.ticket_prefix;
    return new Response(JSON.stringify({ business_context: account.business_context, ticket_prefix: account.ticket_prefix }), { status: 200, headers: { "Content-Type": "application/json" } });
  }
  const hit = routes.find(([pattern]) => pattern.test(url));
  if (!hit && !/^https?:\/\/(?!localhost)/.test(url) && !url.includes("/api/") && !url.includes("/bff/")) return realFetch(input, init);
  return new Response(JSON.stringify(hit?.[1] ?? EMPTY), { status: 200, headers: { "Content-Type": "application/json" } });
};

initClientCore({
  apiBaseUrl: "",
  bffBaseUrl: "",
  landingUrl: "http://localhost:3000",
  supabaseUrl: "http://localhost",
  supabasePublishableKey: "preview",
  platform: createWebPlatform(),
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <UiProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </UiProvider>
  </StrictMode>,
);
