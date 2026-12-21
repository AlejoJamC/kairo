import { describe, expect, it, mock } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { UiProvider } from "@kairo/ui";
import type { ReactNode } from "react";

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
    expect(html).toContain("Reading your inbox…");
    expect(html).toContain("Classifying…");
    for (const label of ["Emails read", "Tickets created", "Urgent"]) expect(html).toContain(label);
    expect(html).not.toContain("See my Triage");
  });

  it("shows the connected mailbox under the title", () => {
    state.data = null;
    expect(page(<DetectionStep onContinue={() => {}} mailbox="support@acme.com" />)).toContain("Connected mailbox: support@acme.com");
  });

  it("opens Triage and links to the optional last step once the scan is done, with no setup fields", () => {
    state.data = finished;
    const html = page(<DetectionStep onContinue={() => {}} onPersonalize={() => {}} />);
    expect(html).toContain("See my Triage");
    expect(html).toContain("Personalize my setup (optional)");
    expect(html).toContain("Duplicate charge");
    expect(html).not.toContain("Select an industry");
    expect(html).not.toContain("What does your company do?");
  });

  it("omits the link where there is no last step to go to", () => {
    state.data = finished;
    expect(page(<DetectionStep onContinue={() => {}} />)).not.toContain("Personalize my setup");
  });

  it("keeps the way forward when the progress cannot be read", () => {
    state.data = null;
    state.error = "unreachable";
    const html = page(<DetectionStep onContinue={() => {}} />);
    expect(html).toContain("Could not load pipeline data.");
    expect(html).toContain("See my Triage");
  });
});
