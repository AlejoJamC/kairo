import { describe, expect, it, mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { UiProvider } from "@kairo/ui";
import type { ReactNode } from "react";
import { es } from "@/lib/i18n/locales/es";

// Without a provider the page renders in the default language, Spanish.
const w = es.wizard;
const d = w.detect;

type Mocked = { data: unknown; error: string | null };
const state: Mocked = { data: null, error: null };

mock.module("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
mock.module("@/lib/hooks/useClassificationProgress", () => ({
  CLASSIFICATION_FAILED: "classification_failed",
  useClassificationProgress: () => ({ data: state.data, error: state.error, retry: () => {} }),
}));

const page = (node: ReactNode) => renderToStaticMarkup(<UiProvider>{node}</UiProvider>);
const { DetectionStep } = await import("./detection-step");

const finished = {
  status: "complete",
  tickets_count: 3,
  threads_count: 3,
  clients_count: 2,
  categories: { technical: 1, billing: 2, account: 0, general: 0, not_applicable: 0 },
  window: { since: "", until: "" },
  last_classified_at: null,
  threshold_reached: true,
  messages_total: 9,
  messages_classified: 9,
  urgent_count: 1,
  recent: [{ id: "a", ticket_number: 1, subject: "Duplicate charge", priority: "P1", sender: null, category: "billing", confidence: 0.9, classified_at: new Date().toISOString() }],
};

describe("DetectionStep", () => {
  it("starts with the waiting action and the three counts", () => {
    state.data = null;
    state.error = null;
    const html = page(<DetectionStep onContinue={() => {}} onPersonalize={() => {}} />);
    expect(html).toContain(w.detectScanningTitle);
    expect(html).toContain(d.classifying);
    for (const label of [d.metricMails, d.metricTickets, d.metricUrgent]) expect(html).toContain(label);
    expect(html).not.toContain(d.continue);
  });

  it("shows the connected mailbox under the title", () => {
    state.data = null;
    expect(page(<DetectionStep onContinue={() => {}} mailbox="support@acme.com" />)).toContain(w.mailboxConnected.replace("{mailbox}", "support@acme.com"));
  });

  it("opens Triage and links to the optional last step once the scan is done, with no setup fields", () => {
    state.data = finished;
    const html = page(<DetectionStep onContinue={() => {}} onPersonalize={() => {}} />);
    expect(html).toContain(d.continue);
    expect(html).toContain(w.setup.personalize);
    expect(html).toContain("Duplicate charge");
    expect(html).not.toContain(w.setup.industryPlaceholder);
    expect(html).not.toContain(w.setup.contextLabel);
  });

  it("omits the link where there is no last step to go to", () => {
    state.data = finished;
    expect(page(<DetectionStep onContinue={() => {}} />)).not.toContain(w.setup.personalize);
  });

  it("keeps the way forward when the progress cannot be read", () => {
    state.data = null;
    state.error = "unreachable";
    const html = page(<DetectionStep onContinue={() => {}} />);
    expect(html).toContain(d.errorTitle);
    expect(html).toContain(d.continue);
  });
});
