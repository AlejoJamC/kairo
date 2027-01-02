import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import { useFormatTicketId } from "@kairo/client-core/hooks/use-ticket-id";
import { useTicketSummaries, type AssistantResult } from "@kairo/client-core/stores/ticket-summary-store";
import type { AssistantAnswer } from "@kairo/client-core/stores/assistant-chat-store";
import { citationsFrom } from "./assistant-tools";

/** A message shorter than this is read faster than its summary. */
export const SUMMARY_MIN_WORDS = 20;
/** The ticket has to stay open this long, so walking the queue does not summarise every ticket passed. */
export const SUMMARY_DELAY_MS = 800;

/** Splits the recommendation, written as a last "NEXT:" line, from the summary. */
export function splitNextStep(text: string): { summary: string; nextStep?: string } {
  const match = /^[ \t]*\**NEXT:\**[ \t]*(.*)$/im.exec(text);
  if (!match) return { summary: text.trim() };
  const nextStep = match[1]!.replace(/\*/g, "").trim();
  return {
    summary: (text.slice(0, match.index) + text.slice(match.index + match[0].length)).trim(),
    ...(nextStep && !/^none\.?$/i.test(nextStep) ? { nextStep } : {}),
  };
}


/** The summary of a ticket: asked once, after the ticket has stayed open for a moment. */
export function useTicketSummary(ticketId: string, message: string, conversation: boolean) {
  const { t, i18n } = useTranslation("dashboard");
  const { user } = useAuth();
  const formatId = useFormatTicketId();
  const key = `${user?.id ?? "anonymous"}:${ticketId}:${i18n.language}`;
  const summary = useTicketSummaries((state) => state.summaries[key]);
  const tooShort = !conversation && message.trim().split(/\s+/).filter(Boolean).length < SUMMARY_MIN_WORDS;

  const toAnswer = (result: AssistantResult): AssistantAnswer => {
    const { summary: text, nextStep } = splitNextStep(result.text);
    return {
      steps: [],
      prose: [{ type: "p", text }],
      ...(nextStep ? { nextStep } : {}),
      citations: citationsFrom(result.operations, { article: t("ai.assistantSourceArticle"), resolved: t("ai.assistantSourceCase"), ticket: t("ai.assistantSourceTicket"), formatId }),
    };
  };
  const request = (again?: boolean) =>
    void useTicketSummaries.getState().request({ key, ticketId, question: t("ticketSummary.question"), toAnswer, again });

  useEffect(() => {
    useTicketSummaries.getState().open(key);
    if (tooShort) return;
    const timer = setTimeout(() => request(), SUMMARY_DELAY_MS);
    return () => clearTimeout(timer);
    // `request` is rebuilt on every render; the summary is asked once per key.
  }, [key, tooShort]); // eslint-disable-line react-hooks/exhaustive-deps

  return { summary, tooShort, request, available: tooShort || (summary !== undefined && summary.status !== "off"), off: summary?.status === "off" };
}

export type TicketSummaryView = ReturnType<typeof useTicketSummary>;
