// Articles tab of the context panel: knowledge-base articles for the open ticket.

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { getKnowledgeContext } from "@kairo/client-core/endpoints";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import { Box, CaseCard, CaseCardSkeleton, CaseDetail, EmptyState } from "@kairo/ui";
import { useActiveView } from "@/hooks/useActiveView";

interface KbArticle {
  id:         string;
  title:      string;
  content:    string;
  tags:       string[] | null;
}

export function ArticlesTab({ ticketId }: { ticketId: string | null }) {
  const { t } = useTranslation("dashboard");
  const [, setView] = useActiveView();
  const setSuggestedReply = useTriageStore((s) => s.setSuggestedReply);
  const status = useTriageStore((s) => s.tickets.find((ticket) => ticket.id === ticketId)?.status);
  const readOnly = status ? isTicketReadOnly(status) : false;

  // The result is kept with the ticket it belongs to, so another ticket never shows it.
  const [loaded, setLoaded] = useState<{ ticketId: string; articles: KbArticle[] } | null>(null);
  const [opened, setOpened] = useState<{ ticketId: string; articleId: string } | null>(null);
  const loading = !!ticketId && loaded?.ticketId !== ticketId;
  const articles = loaded && loaded.ticketId === ticketId ? loaded.articles : [];

  useEffect(() => {
    if (!ticketId) return;
    let current = true;
    getKnowledgeContext(ticketId)
      .then(async (res) => {
        const json: { kbArticles: KbArticle[] } = res.ok ? await res.json() : { kbArticles: [] };
        if (current) setLoaded({ ticketId, articles: json.kbArticles ?? [] });
      })
      .catch(() => { if (current) setLoaded({ ticketId, articles: [] }); });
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

  if (!ticketId || articles.length === 0) return <EmptyState title={t("ai.noKbArticles")} />;

  // Only published articles are offered for a ticket.
  const datum = { kind: "published" as const, label: t("ai.published") };
  const use = (article: KbArticle) =>
    readOnly ? undefined : { label: t("ai.useInReply"), addedLabel: t("ai.usedInReply"), onPress: () => setSuggestedReply(article.content) };
  const open = opened && opened.ticketId === ticketId ? articles.find((article) => article.id === opened.articleId) : undefined;

  if (open) {
    return (
      <CaseDetail
        backLabel={t("ai.allArticles")}
        onBack={() => setOpened(null)}
        datum={datum}
        title={open.title}
        tags={open.tags ?? undefined}
        content={open.content}
        use={use(open)}
        openInKnowledge={{ label: t("ai.openInKnowledge"), onPress: () => setView("knowledge") }}
      />
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={8}>
      {articles.map((article) => (
        <CaseCard
          key={article.id}
          datum={datum}
          title={article.title}
          tags={article.tags ?? undefined}
          read={{ label: t("ai.readArticle"), onPress: () => setOpened({ ticketId, articleId: article.id }) }}
          use={use(article)}
        />
      ))}
    </Box>
  );
}
