// The moments of the triage inbox: the first entry, with its guide, and the
// inbox with nothing pending.

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getSidebarCounts } from "@kairo/client-core/endpoints";
import type { FirstEntryFacts } from "@kairo/client-core/queries";
import { useAccountMembers } from "@kairo/client-core/hooks/use-account-members";
import type { SidebarCounts } from "@kairo/client-core/hooks/use-sidebar-counts";
import { useFormatTicketId } from "@kairo/client-core/hooks/use-ticket-id";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { isTriageActive } from "@kairo/client-core/triage-status";
import { Box, GettingStarted, Moment, type GettingStartedTask } from "@kairo/ui";
import type { Ticket } from "@kairo/types";
import { useActiveView } from "@/hooks/useActiveView";
import { useInboxAddress } from "@/hooks/use-inbox-address";
import { normalizeTicketCategory } from "@/lib/ticket-labels";
import { isCommandOffered } from "@/lib/command-availability";

/** The confirmations after which the third task is done. */
const CONFIRMATIONS_TARGET = 3;

/** Tickets waiting for the customer; 0 until it is read. */
function useAwaitingCount(): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let cancelled = false;
    getSidebarCounts()
      .then((res) => (res.ok ? (res.json() as Promise<SidebarCounts>) : null))
      .then((counts) => { if (!cancelled) setCount(counts?.awaiting_customer ?? 0); })
      .catch(() => {}); // the action is left out
    return () => { cancelled = true; };
  }, []);
  return count;
}

const urgentCount = (tickets: readonly Ticket[]) => tickets.filter((ticket) => ticket.priority === "P1").length;

export function FirstEntryMoment({ facts, onShowList }: { facts: FirstEntryFacts; onShowList: () => void }) {
  const { t } = useTranslation("dashboard");
  const address = useInboxAddress();
  const formatId = useFormatTicketId();
  const selectTicket = useTriageStore((state) => state.selectTicket);
  const tickets = useTriageStore((state) => state.tickets).filter((ticket) => isTriageActive(ticket.status));
  const first = tickets[0];
  if (!first || address === undefined) return null;

  const urgent = urgentCount(tickets);
  const category = normalizeTicketCategory(first.category);
  const read = address ? t("firstEntry.read", { count: facts.emailsRead, address }) : t("firstEntry.readNoAddress", { count: facts.emailsRead });
  const found = t("firstEntry.found", { count: tickets.length });
  const start = urgent > 0 ? t("firstEntry.urgent", { count: urgent }) : t("firstEntry.start");
  const meta = [category ? t(`ticketCategories.${category}`) : null, first.priority === "P1" ? t("firstEntry.urgentTicket") : null].filter(Boolean).join(" · ");

  return (
    <Moment
      variant="first"
      title={t("firstEntry.title")}
      highlight={t("firstEntry.highlight")}
      text={`${read} ${found} ${start}`}
      ticket={{
        priority: first.priority,
        code: first.ticket_number ? formatId(first.ticket_number) : "",
        subject: first.subject ?? t("ticketDetail.noSubject"),
        meta,
        confidence: first.classification_confidence === null ? null : Number(first.classification_confidence),
        confidenceLabel: t("firstEntry.confidence"),
      }}
      actionLabel={t("firstEntry.open")}
      onAction={() => selectTicket(first.id)}
      list={{ label: t("firstEntry.showList"), onPress: onShowList }}
    />
  );
}

/** Nothing pending; null until there is a connected inbox to name. */
export function InboxClearMoment() {
  const { t } = useTranslation("dashboard");
  const address = useInboxAddress();
  const [, setView] = useActiveView();
  const awaiting = useAwaitingCount();
  if (!address) return null;
  return (
    <Moment
      title={t("inboxClear.title")}
      highlight={t("inboxClear.highlight")}
      text={t("inboxClear.text", { address })}
      actionLabel={awaiting > 0 ? t("inboxClear.awaiting", { count: awaiting }) : undefined}
      onAction={() => setView("awaiting")}
    />
  );
}

export function FirstEntryGuide({ facts, onHide }: { facts: FirstEntryFacts; onHide: () => void }) {
  const { t } = useTranslation("dashboard");
  const address = useInboxAddress();
  const { members } = useAccountMembers(true);
  const [, setView] = useActiveView();
  const tickets = useTriageStore((state) => state.tickets).filter((ticket) => isTriageActive(ticket.status));

  const steps: (Omit<GettingStartedTask, "state"> & { done: boolean })[] = [
    { id: "connect", done: Boolean(address), title: address ? t("gettingStarted.connect", { address }) : t("gettingStarted.connectInbox"), detail: address ? t("gettingStarted.connectDone") : undefined, onPress: address ? undefined : () => setView("channels") },
    { id: "order", done: tickets.length > 0, title: t("gettingStarted.order"), detail: t("gettingStarted.orderDetail", { tickets: t("gettingStarted.tickets", { count: tickets.length }), urgent: t("gettingStarted.urgent", { count: urgentCount(tickets) }) }) },
    { id: "answer", done: facts.answered > 0, title: t("gettingStarted.answer"), detail: t("gettingStarted.answerDetail") },
    { id: "confirm", done: facts.confirmations >= CONFIRMATIONS_TARGET, title: t("gettingStarted.confirm"), detail: t("gettingStarted.confirmDetail"), onPress: () => setView("ai-review") },
    { id: "invite", done: members.length > 1, title: t("gettingStarted.invite"), detail: t("gettingStarted.inviteDetail") },
  ];
  const next = steps.find((step) => !step.done)?.id;
  const done = steps.filter((step) => step.done).length;

  const keys = (
    [
      ["next-ticket", ["J", "K"], t("gettingStarted.keys.move")],
      ["acknowledge", ["A"], t("gettingStarted.keys.acknowledge")],
      ["ask-assistant", ["⌘", "J"], t("gettingStarted.keys.ask")],
      ["search", ["⌘", "K"], t("gettingStarted.keys.commands")],
    ] as const
  )
    .filter(([command]) => isCommandOffered(command))
    .map(([, combination, label]) => ({ keys: combination, label }));

  return (
    <Box flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} scroll padding={16}>
      <GettingStarted
        title={t("gettingStarted.title")}
        progress={`${done}/${steps.length}`}
        loading={address === undefined}
        tasks={steps.map(({ done: isDone, ...step }) => ({ ...step, state: isDone ? "done" : step.id === next ? "next" : "pending" }))}
        keys={keys.length > 0 ? { title: t("gettingStarted.keysTitle"), items: keys } : undefined}
        hideLabel={t("gettingStarted.hide")}
        onHide={onHide}
      />
    </Box>
  );
}
