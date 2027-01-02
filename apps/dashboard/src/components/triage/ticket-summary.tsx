import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import { useFormatTicketId } from "@kairo/client-core/hooks/use-ticket-id";
import { useTicketSummaries, type AssistantResult } from "@kairo/client-core/stores/ticket-summary-store";
import type { AssistantAnswer } from "@kairo/client-core/stores/assistant-chat-store";
import { Paragraph, TicketBrief } from "@kairo/ui";
import { AnswerText } from "./assistant-answer";
import { citationsFrom } from "./assistant-tools";

/** A message shorter than this is read faster than its summary. */
export const SUMMARY_MIN_WORDS = 20;
/** The ticket has to stay open this long, so walking the queue does not summarise every ticket passed. */
export const SUMMARY_DELAY_MS = 800;

const firstSentence = (text: string) => text.replace(/[*`]/g, "").split(/(?<=[.!?])\s|\n/)[0] ?? "";

interface TicketSummaryProps {
  ticketId: string;
  /** What the customer wrote first. */
  message: string;
  /** There is a conversation under the ticket: the summary folds to one row. */
  collapsed: boolean;
}

export function TicketSummary({ ticketId, message, collapsed }: TicketSummaryProps) {
  const { t, i18n } = useTranslation("dashboard");
  const { user } = useAuth();
  const formatId = useFormatTicketId();
  const key = `${user?.id ?? "anonymous"}:${ticketId}:${i18n.language}`;
  const summary = useTicketSummaries((state) => state.summaries[key]);
  const tooShort = !collapsed && message.trim().split(/\s+/).filter(Boolean).length < SUMMARY_MIN_WORDS;

  const toAnswer = (result: AssistantResult): AssistantAnswer => ({
    steps: [],
    prose: [{ type: "p", text: result.text }],
    citations: citationsFrom(result.operations, { article: t("ai.assistantSourceArticle"), resolved: t("ai.assistantSourceCase"), ticket: t("ai.assistantSourceTicket"), formatId }),
  });
  const request = (again?: boolean) =>
    void useTicketSummaries.getState().request({ key, ticketId, question: t("ticketSummary.question"), toAnswer, again });

  useEffect(() => {
    useTicketSummaries.getState().open(key);
    if (tooShort) return;
    const timer = setTimeout(() => request(), SUMMARY_DELAY_MS);
    return () => clearTimeout(timer);
    // `request` is rebuilt on every render; the summary is asked once per key.
  }, [key, tooShort]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!tooShort && (!summary || summary.status === "off")) return null;

  const ready = summary?.status === "ready" ? summary : null;
  const text = ready?.answer.prose.map((block) => (block.type === "p" ? block.text : block.items.join(" "))).join(" ") ?? "";

  return (
    <TicketBrief
      collapsed={collapsed}
      title={t("ticketSummary.title")}
      madeAt={ready ? t("ticketSummary.madeAt", { time: new Intl.DateTimeFormat(i18n.language, { hour: "2-digit", minute: "2-digit" }).format(ready.at) }) : ""}
      regenerateLabel={t("ticketSummary.regenerate")}
      onRegenerate={tooShort ? undefined : () => request(true)}
      loading={!tooShort && summary?.status === "loading"}
      error={summary?.status === "error" ? {
        message: t("ticketSummary.error"),
        detail: t("ticketSummary.errorDetail"),
        retryLabel: t("ticketSummary.retry"),
        onRetry: () => request(true),
        collapsedLabel: t("ticketSummary.unavailable"),
      } : undefined}
      summaryLabel={t("ticketSummary.short")}
      essentials={firstSentence(text)}
      showLabel={t("ticketSummary.show")}
    >
      {tooShort ? <Paragraph>{t("ticketSummary.tooShort")}</Paragraph> : ready && <AnswerText answer={ready.answer} />}
    </TicketBrief>
  );
}
