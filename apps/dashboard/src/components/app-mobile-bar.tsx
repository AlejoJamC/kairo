// Navigation of the phone layout: four destinations and "More", with the rest of
// the views, the activity and the command palette.

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import { Drawer, MobileBar, type IconName, type MobileEntry } from "@kairo/ui";
import { NotificationsPanel } from "@/components/notifications-bell";
import { useAccountName } from "@/hooks/use-account-name";
import { useNotifications } from "@/hooks/use-notifications";
import { useAppCommands } from "@/lib/app-commands";
import { isCommandOffered } from "@/lib/command-availability";
import type { AppView } from "@/types";

/** The phone navigation while the sidebar is off: the name of the app and signing out. */
export function ReducedMobileBar() {
  const { t } = useTranslation(["dashboard"]);
  const { signOut } = useAuth();
  const { name } = useAccountName();
  return (
    <MobileBar
      label={t("dashboard:sidebar.workspace")}
      reduced={{ accountName: name, signOutLabel: t("dashboard:topChrome.account.signOut"), onSignOut: () => void signOut() }}
    />
  );
}

export function AppMobileBar({ activeView, onViewChange }: { activeView: AppView; onViewChange: (view: AppView) => void }) {
  const { t } = useTranslation(["dashboard"]);
  const { isAdmin } = useAuth();
  const [activityOpen, setActivityOpen] = useState(false);
  const notifications = useNotifications(onViewChange);

  const entry = (view: AppView, icon: IconName, label: string): MobileEntry => ({
    id: view,
    icon,
    label,
    active: view === activeView,
    onSelect: () => onViewChange(view),
  });

  return (
    <>
      <MobileBar
        label={t("dashboard:sidebar.workspace")}
        items={[
          entry("triage", "triage", t("dashboard:sidebar.triage")),
          entry("awaiting", "awaiting", t("dashboard:sidebar.awaitingShort")),
          entry("escalated", "escalated", t("dashboard:sidebar.escalation")),
          entry("knowledge", "knowledge", t("dashboard:sidebar.knowledge")),
        ]}
        more={{
          label: t("dashboard:sidebar.more"),
          unread: notifications.unread,
          unreadLabel: t("dashboard:topChrome.notifications.unreadCount", { count: notifications.unread }),
          items: [
            { id: "activity", icon: "bell", label: t("dashboard:topChrome.palette.notifications"), onSelect: () => setActivityOpen(true) },
            ...(isCommandOffered("search")
              ? [{ id: "search", icon: "search" as const, label: t("dashboard:topChrome.searchPlaceholder"), onSelect: () => useAppCommands.getState().requestPalette("all") }]
              : []),
            entry("resolved", "resolved", t("dashboard:sidebar.resolved")),
            entry("ai-review", "spark", t("dashboard:sidebar.aiReview")),
            ...(isAdmin
              ? [entry("clients", "clients", t("dashboard:sidebar.clients")), entry("settings", "settings", t("dashboard:sidebar.settings"))]
              : []),
          ],
        }}
      />
      <Drawer open={activityOpen} onOpenChange={setActivityOpen} title={t("dashboard:topChrome.notifications.title")}>
        <NotificationsPanel
          items={notifications.items}
          onMarkAll={notifications.markAllRead}
          onSelect={(item) => {
            setActivityOpen(false);
            void notifications.select(item);
          }}
        />
      </Drawer>
    </>
  );
}
