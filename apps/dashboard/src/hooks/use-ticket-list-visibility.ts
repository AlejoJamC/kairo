// The ticket list of the queue views is shown or hidden whole (⌘⇧F). Between
// 720 and 980px it is a drawer that starts closed. The queue header offers to
// hide it; the ticket bar offers to show it again. On the phone the list and the
// ticket take turns, so there is nothing to hide.

import { useTranslation } from "react-i18next";
import { useAppCommands } from "@/lib/app-commands";
import { WORK_QUEUE_ENABLED } from "@/lib/panel-flags";
import { useBreakpoints } from "./use-breakpoints";

const KEYS = { shortcut: "⌘⇧F", keyshortcuts: "Meta+Shift+F", controls: "ticket-list" } as const;

export function useTicketListVisibility() {
  const { t } = useTranslation("dashboard");
  const { phone, queueDrawer } = useBreakpoints();
  const closedByAgent = useAppCommands((state) => state.ticketListHidden);
  const setHidden = useAppCommands((state) => state.setTicketListHidden);
  const drawer = useAppCommands((state) => state.drawer);
  const setDrawer = useAppCommands((state) => state.setDrawer);

  const hidden = queueDrawer ? drawer !== "queue" : !phone && closedByAgent;
  const show = () => (queueDrawer ? setDrawer("queue") : setHidden(false));
  const hide = () => (queueDrawer ? setDrawer(null) : setHidden(true));

  return {
    hidden,
    /** The Work Queue flag is on: the list can be shown again. */
    showable: WORK_QUEUE_ENABLED,
    show,
    hide,
    toggle: () => (hidden ? show() : hide()),
    hideList: { label: t("ticketList.hide"), ...KEYS, onHide: hide },
    showList: { label: t("ticketList.show"), ...KEYS, onShow: show },
  };
}
