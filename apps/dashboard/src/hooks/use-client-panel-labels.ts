import { useTranslation } from "react-i18next";
import type { ComponentProps } from "react";
import type { ClientPanel } from "@kairo/ui";

/** A field name inside a sentence: its capital goes, an acronym keeps its own. */
const midSentence = (label: string): string => (/^\p{Lu}\p{Ll}/u.test(label) ? label.charAt(0).toLocaleLowerCase() + label.slice(1) : label);

/** Strings of the client record, in Superpowers and in the Clients page. */
export function useClientPanelLabels(): ComponentProps<typeof ClientPanel>["labels"] {
  const { t } = useTranslation("dashboard");
  return {
    draftBadge: t("clientPanel.draftBadge"),
    draftNotice: t("clientPanel.draftNotice"),
    confirm: t("clientPanel.confirm"),
    edit: t("clientPanel.edit"),
    notAClient: t("clientPanel.notAClient"),
    openRecord: t("clientPanel.openRecord"),
    account: t("clientPanel.account"),
    identification: t("clientPanel.identification"),
    phone: t("clientPanel.phone"),
    plan: t("clientPanel.plan"),
    noPlan: t("clientPanel.noPlan"),
    slaLevel: t("clientPanel.slaLevel"),
    authorizedEmails: t("clientPanel.authorizedEmails"),
    contacts: t("clientPanel.contacts"),
    tickets: t("clientPanel.tickets"),
    outOfSla: t("clientPanel.outOfSla"),
    noData: (fields) => t("clientPanel.noData", { fields: fields.map(midSentence).join(", ") }),
    newClient: t("clientPanel.newClient"),
    otherTickets: t("clientPanel.otherTickets"),
    similarTickets: t("clientPanel.similarTickets"),
    unavailable: t("clientPanel.unavailable"),
  };
}
