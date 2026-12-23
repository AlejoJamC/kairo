// Sidebar — wires the library sidebar to the session: navigation counts, the
// bell, the account menu, the language and the search entry of the command palette.

import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import type { SidebarCounts } from "@kairo/client-core/hooks/use-sidebar-counts";
import { AccountMenu } from "@/components/account-menu";
import { NotificationsBell } from "@/components/notifications-bell";
import { getPlatform } from "@kairo/client-core/config";
import { useAppCommands } from "@/lib/app-commands";
import { useLocale } from "@/hooks/useLocale";
import { VIEW_TO_STATUS } from "@/lib/sidebar-view-status";
import type { SupportedLanguage } from "@/i18n/types";
import type { AppView } from "@/types";
import { Sidebar as SidebarPiece, type IconName, type SidebarEntry } from "@kairo/ui";

type NavDefinition = { icon: IconName; label: string; view: AppView };

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  activeView: AppView;
  onViewChange: (view: AppView) => void;
  counts: SidebarCounts | null;
}

export function Sidebar({ collapsed, onToggle, activeView, onViewChange, counts }: SidebarProps) {
  const { t } = useTranslation(["dashboard", "common"]);
  const { isAdmin } = useAuth();
  const { language, setLanguage, supportedLanguages, languageMeta } = useLocale();
  const macos = getPlatform().host?.os === "macos";

  const getCount = (view: AppView): number | undefined => {
    const statuses = VIEW_TO_STATUS[view];
    // Resolved is a record, not pending work: it carries no count.
    if (!statuses || !counts || view === "resolved") return undefined;
    const total = statuses.reduce((sum, status) => sum + (counts[status] ?? 0), 0);
    return total > 0 ? total : undefined;
  };

  const mainNav: NavDefinition[] = [
    { icon: "triage", label: t("dashboard:sidebar.triage"), view: "triage" },
    { icon: "awaiting", label: t("dashboard:sidebar.pendingClient"), view: "awaiting" },
    { icon: "resolved", label: t("dashboard:sidebar.resolved"), view: "resolved" },
    { icon: "escalated", label: t("dashboard:sidebar.escalation"), view: "escalated" },
    { icon: "spark", label: t("dashboard:sidebar.aiReview"), view: "ai-review" },
    { icon: "knowledge", label: t("dashboard:sidebar.knowledge"), view: "knowledge" },
  ];
  const adminNav: NavDefinition[] = [
    { icon: "clients", label: t("dashboard:sidebar.clients"), view: "clients" },
    { icon: "settings", label: t("dashboard:sidebar.settings"), view: "settings" },
  ];

  const entry = ({ icon, label, view }: NavDefinition): SidebarEntry => {
    const count = getCount(view);
    return {
      id: view,
      icon,
      label,
      active: view === activeView,
      count,
      countLabel: count !== undefined ? t("dashboard:sidebar.ticketsCount", { count }) : undefined,
      onSelect: () => onViewChange(view),
    };
  };

  return (
    <SidebarPiece
      collapsed={collapsed}
      onToggleCollapsed={onToggle}
      bell={<NotificationsBell onViewChange={onViewChange} />}
      search={{
        label: t("dashboard:topChrome.searchPlaceholder"),
        shortLabel: t("dashboard:sidebar.searchShort"),
        shortcut: "⌘K",
        onOpen: () => useAppCommands.getState().requestPalette("all"),
      }}
      collapseShortcut={macos ? "⌃⌘S" : undefined}
      groups={[mainNav.map(entry), ...(isAdmin ? [adminNav.map(entry)] : [])]}
      language={{
        value: language,
        options: supportedLanguages.map((lang: SupportedLanguage) => ({ value: lang, label: languageMeta[lang].nativeLabel })),
        onChange: (value) => setLanguage(value as SupportedLanguage),
      }}
      account={<AccountMenu collapsed={collapsed} onViewChange={onViewChange} onOpenShortcuts={() => useAppCommands.getState().requestPalette("commands")} />}
      labels={{
        nav: t("dashboard:sidebar.workspace"),
        collapse: t("dashboard:sidebar.collapse"),
        expand: t("dashboard:sidebar.expand"),
        language: t("common:language"),
      }}
    />
  );
}
