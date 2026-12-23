// Similar tab of the context panel: earlier resolved tickets like the open one.

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { getRelatedHistory } from "@kairo/client-core/endpoints";
import { useFormatTicketId } from "@kairo/client-core/hooks/use-ticket-id";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import { Box, CaseCard, CaseCardSkeleton, CaseDetail, EmptyState } from "@kairo/ui";
import { formatDate } from "@/lib/date-format";

interface SimilarCase {
  id:                 string;
  subject:            string | null;
  resolved_at:        string | null;
  resolution_summary: string | null;
  ticket_number:      number;
  similarity:         number | null;
}

export function SimilarTab({ ticketId }: { ticketId: string | null }) {
  const { t } = useTranslation("dashboard");
  const formatId = useFormatTicketId();
  const setSuggestedReply = useTriageStore((s) => s.setSuggestedReply);
  const status = useTriageStore((s) => s.tickets.find((ticket) => ticket.id === ticketId)?.status);
  const readOnly = status ? isTicketReadOnly(status) : false;

  // The result is kept with the ticket it belongs to, so another ticket never shows it.
  const [loaded, setLoaded] = useState<{ ticketId: string; cases: SimilarCase[] } | null>(null);
  const [opened, setOpened] = useState<{ ticketId: string; caseId: string } | null>(null);
  const loading = !!ticketId && loaded?.ticketId !== ticketId;
  const cases = loaded && loaded.ticketId === ticketId ? loaded.cases : [];

  useEffect(() => {
    if (!ticketId) return;
    let current = true;
    getRelatedHistory(ticketId)
      .then(async (res) => {
        const json: { data: SimilarCase[] } = res.ok ? await res.json() : { data: [] };
        if (current) setLoaded({ ticketId, cases: (json.data ?? []).slice(0, 3) });
      })
      .catch(() => { if (current) setLoaded({ ticketId, cases: [] }); });
    return () => { current = false; };
  }, [ticketId]);

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" gap={8}>
        <CaseCardSkeleton />
        <CaseCardSkeleton />
      </Box>
    );
  }

  if (cases.length === 0) return <EmptyState title={t("ai.noSimilarCases")} />;

  const title = (entry: SimilarCase) => entry.subject ?? `${t("ai.resolvedOn")} ${formatDate(entry.resolved_at)}`;
  const datum = (entry: SimilarCase) => (entry.similarity === null ? undefined : { kind: "similarity" as const, value: entry.similarity, label: t("ai.similarity") });
  const use = (entry: SimilarCase) =>
    !readOnly && entry.resolution_summary
      ? { label: t("ai.useInReply"), addedLabel: t("ai.usedInReply"), onPress: () => setSuggestedReply(entry.resolution_summary!) }
      : undefined;
  const open = opened && opened.ticketId === ticketId ? cases.find((entry) => entry.id === opened.caseId) : undefined;

  if (open) {
    return (
      <CaseDetail
        backLabel={t("ai.allCases")}
        onBack={() => setOpened(null)}
        code={formatId(open.ticket_number)}
        datum={datum(open)}
        title={title(open)}
        meta={open.resolved_at ? `${t("ai.resolvedOn")} ${formatDate(open.resolved_at)}` : undefined}
        steps={open.resolution_summary ? { label: t("ai.howResolved"), items: [open.resolution_summary] } : undefined}
        use={use(open)}
      />
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={8}>
      {cases.map((entry) => (
        <CaseCard
          key={entry.id}
          code={formatId(entry.ticket_number)}
          datum={datum(entry)}
          title={title(entry)}
          summary={entry.resolution_summary ?? undefined}
          read={entry.resolution_summary && ticketId ? { label: t("ai.viewResolution"), onPress: () => setOpened({ ticketId, caseId: entry.id }) } : undefined}
          use={use(entry)}
        />
      ))}
    </Box>
  );
}
