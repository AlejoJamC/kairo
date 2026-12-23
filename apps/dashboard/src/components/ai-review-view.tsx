import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { fetchProposals } from "@kairo/client-core/queries";
import { approveClassification } from "@kairo/client-core/endpoints";
import { useAuth } from "@kairo/client-core/auth";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { QueueView } from "@/components/queue-view";
import type { AppView } from "@/types";
import type { Ticket } from "@kairo/types";
import { AiProposal, Segmented } from "@kairo/ui";
import { normalizeTicketCategory, normalizeTicketType } from "@/lib/ticket-labels";

type ProposalFilter = "pending" | "auto_approved";

interface Proposal {
  id: string;
  ticket_id: string;
  status: string;
  proposed_type: string | null;
  proposed_category: string | null;
  proposed_priority: string | null;
  proposed_sentiment: string | null;
  confidence_score: number;
  model_version: string;
  created_at: string;
  ticket: Ticket;
}

interface AiReviewViewProps {
  onViewChange: (view: AppView) => void;
}

export function AiReviewView({ onViewChange: _onViewChange }: AiReviewViewProps) {
  const { t } = useTranslation("dashboard");
  const { user, accountId } = useAuth();
  const addTicket = useTriageStore((state) => state.addTicket);
  const selectTicket = useTriageStore((state) => state.selectTicket);
  const selectedTicketId = useTriageStore((state) => state.selectedTicketId);

  const [filter, setFilter] = useState<ProposalFilter>("pending");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [counts, setCounts] = useState<Record<ProposalFilter, number | null>>({ pending: null, auto_approved: null });
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<"confirm" | "reject" | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: queryError } = await fetchProposals(filter);
    if (!queryError && data) {
      setProposals(data as unknown as Proposal[]);
      setCounts((prev) => ({ ...prev, [filter]: data.length }));
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    if (!user) return;
    void load();
  }, [user, accountId, load]);

  const selected = proposals.find((p) => p.ticket_id === selectedTicketId) ?? null;
  const tickets = proposals.map((proposal) => proposal.ticket);

  const openThread = (ticket: Ticket) => {
    setError(false);
    addTicket(ticket);
    selectTicket(ticket.id);
  };

  /** The stored value stays when it is not one of the known categories. */
  const categoryLabel = (raw: string | null) => {
    const key = normalizeTicketCategory(raw);
    return key ? t(`ticketCategories.${key}`) : raw;
  };

  const review = async (proposal: Proposal, action: "confirm" | "reject") => {
    setBusyAction(action);
    setError(false);
    try {
      const res = await approveClassification(proposal.ticket_id, { proposal_id: proposal.id, action });
      if (!res.ok) throw new Error(String(res.status));
      const index = proposals.findIndex((p) => p.id === proposal.id);
      const remaining = proposals.filter((p) => p.id !== proposal.id);
      setProposals(remaining);
      setCounts((prev) => ({ ...prev, [filter]: remaining.length }));
      // The queue selects the next proposal once this one is answered.
      const next = remaining[Math.min(index, remaining.length - 1)];
      if (next) openThread(next.ticket);
      else selectTicket(null);
    } catch {
      setError(true);
    } finally {
      setBusyAction(null);
    }
  };

  const strip = selected && filter === "pending" ? (
    <AiProposal
      title={t("aiReviewView.proposalTitle")}
      fields={[
        { label: t("aiReviewView.fieldType"), value: selected.proposed_type ? t(`ticketTypes.${normalizeTicketType(selected.proposed_type)}`) : null },
        { label: t("aiReviewView.fieldCategory"), value: categoryLabel(selected.proposed_category) },
        { label: t("aiReviewView.fieldPriority"), value: selected.proposed_priority },
        { label: t("aiReviewView.fieldTone"), value: selected.proposed_sentiment ? t(`escalatePanel.sentiment.${selected.proposed_sentiment}`, { defaultValue: selected.proposed_sentiment }) : null },
      ]}
      confidence={selected.confidence_score}
      confidenceLabel={t("aiReviewView.fieldConfidence")}
      state={busyAction === "confirm" ? "confirming" : "ready"}
      saveError={error ? t("aiReviewView.saveError") : undefined}
      onConfirm={() => void review(selected, "confirm")}
      onReject={() => void review(selected, "reject")}
      labels={{ confirm: t("aiReviewView.confirm"), reject: t("aiReviewView.reject"), retry: t("replyBar.retry"), error: t("aiReviewView.error"), confidence: t("aiReviewView.fieldConfidence") }}
    />
  ) : undefined;

  return (
    <QueueView
      title={t("aiReviewView.title")}
      description={t("aiReviewView.subtitle")}
      barVariant="filters"
      bar={
        <Segmented<ProposalFilter>
          label={t("aiReviewView.filters")}
          value={filter}
          onChange={setFilter}
          items={[
            { value: "pending", label: t("aiReviewView.tabPending"), count: counts.pending },
            { value: "auto_approved", label: t("aiReviewView.tabAutoApproved"), count: counts.auto_approved },
          ]}
        />
      }
      tickets={tickets}
      loading={loading}
      empty={filter === "pending"
        ? { title: t("aiReviewView.emptyPending"), description: t("aiReviewView.emptyPendingHint") }
        : { title: t("aiReviewView.emptyAutoApproved"), description: t("aiReviewView.emptyAutoApprovedHint") }}
      onOpen={openThread}
      aboveTicket={strip}
    />
  );
}
