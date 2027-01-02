import { useTranslation } from "react-i18next";
import { Button, NextStep, Paragraph, TicketBrief } from "@kairo/ui";
import { AnswerText } from "./assistant-answer";
import type { TicketSummaryView } from "./use-ticket-summary";

const firstSentence = (text: string) => text.replace(/[*`]/g, "").split(/(?<=[.!?])\s|\n/)[0] ?? "";

interface TicketSummaryProps {
  view: TicketSummaryView;
  /** Folded to one row: there is a conversation, or it sits inside the ticket. */
  collapsed: boolean;
  /** Inside the ticket the row opens the side panel instead of unfolding. */
  onShow?: () => void;
}

export function TicketSummary({ view, collapsed, onShow }: TicketSummaryProps) {
  const { t, i18n } = useTranslation("dashboard");
  const { summary, tooShort, request, available } = view;
  if (!available) return null;

  const ready = summary?.status === "ready" ? summary : null;
  const text = ready?.answer.prose.map((block) => (block.type === "p" ? block.text : block.items.join(" "))).join(" ") ?? "";

  return (
    <TicketBrief
      collapsed={collapsed}
      {...(onShow ? { open: false, onOpenChange: onShow } : {})}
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
      essentials={tooShort ? t("ticketSummary.tooShort") : firstSentence(text)}
      showLabel={t("ticketSummary.show")}
    >
      {tooShort ? <Paragraph>{t("ticketSummary.tooShort")}</Paragraph> : ready && <AnswerText answer={ready.answer} />}
    </TicketBrief>
  );
}

interface TicketNextStepProps {
  view: TicketSummaryView;
  /** Which follow-up the view proposes: a reply, a follow-up, an update or an article. */
  kind: "reply" | "followUp" | "update" | "article";
  /** Asks the assistant for that draft. */
  onDraft: () => void;
  /** Present when a similar ticket can be grouped. */
  onGroup?: () => void;
}

/** The recommended action, shown under the summary until a conversation starts. */
export function TicketNextStep({ view, kind, onDraft, onGroup }: TicketNextStepProps) {
  const { t } = useTranslation("dashboard");
  const { summary, tooShort, request } = view;
  const labels = { label: t("nextStep.label"), regionLabel: t("nextStep.region") };
  if (summary?.status === "loading") return <NextStep {...labels} state="loading" />;
  if (summary?.status === "error") {
    return (
      <NextStep {...labels} state="error" title={t("nextStep.error")} source={t("nextStep.errorDetail")}>
        <Button size="sm" onPress={() => request(true)}>{t("ticketSummary.retry")}</Button>
      </NextStep>
    );
  }
  const answer = summary?.status === "ready" ? summary.answer : null;
  if (!answer?.nextStep) {
    if (!answer && !tooShort) return null;
    return (
      <NextStep {...labels} state="empty" title={t("nextStep.empty")} source={t("nextStep.emptyDetail")}>
        <Button size="sm" onPress={onDraft}>{t("nextStep.scratch")}</Button>
      </NextStep>
    );
  }
  const ids = (answer.citations ?? []).map((source) => source.id).filter(Boolean);
  return (
    <NextStep {...labels} title={answer.nextStep} source={ids.length ? t("nextStep.basedOn", { sources: ids.join(", ") }) : undefined}>
      <Button variant="white" size="sm" onPress={onDraft}>{t(`nextStep.${kind}`)}</Button>
      {onGroup && <Button variant="clear" size="sm" onPress={onGroup}>{t("ai.assistantCommandGroup")}</Button>}
    </NextStep>
  );
}
