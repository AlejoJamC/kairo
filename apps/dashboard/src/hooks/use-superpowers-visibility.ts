// The Superpowers panel on the right is shown or hidden whole (⌘⇧J). Below the
// full width it is a drawer, or a sheet on the phone, that starts closed. The
// panel offers to hide itself; the ticket bar offers to show it again.

import { useTranslation } from "react-i18next";
import { useAppCommands } from "@/lib/app-commands";
import { SUPERPOWERS_ENABLED } from "@/lib/panel-flags";
import { useBreakpoints } from "./use-breakpoints";

const KEYS = { shortcut: "⌘⇧J", keyshortcuts: "Meta+Shift+J", controls: "superpowers" } as const;

export function useSuperpowersVisibility() {
  const { t } = useTranslation("dashboard");
  const { contextDrawer } = useBreakpoints();
  const closedByAgent = useAppCommands((state) => state.superpowersHidden);
  const setHidden = useAppCommands((state) => state.setSuperpowersHidden);
  const drawer = useAppCommands((state) => state.drawer);
  const setDrawer = useAppCommands((state) => state.setDrawer);

  const hidden = contextDrawer ? drawer !== "context" : closedByAgent;
  const show = () => (contextDrawer ? setDrawer("context") : setHidden(false));
  const hide = () => (contextDrawer ? setDrawer(null) : setHidden(true));

  return {
    hidden: SUPERPOWERS_ENABLED && hidden,
    show,
    hide,
    toggle: () => (hidden ? show() : hide()),
    hidePanel: { label: t("superpowers.hide"), ...KEYS, onHide: hide },
    showPanel: { label: t("superpowers.show"), ...KEYS, onShow: show },
  };
}
