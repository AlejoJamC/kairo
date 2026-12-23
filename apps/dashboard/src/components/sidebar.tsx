// Sidebar — wires the library sidebar to the session: navigation counts, the
// bell, the account menu, the language and the search entry of the command palette.

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import type { SidebarCounts } from "@kairo/client-core/hooks/use-sidebar-counts";
import { AccountMenu, SignOutMenu } from "@/components/account-menu";
import { NotificationsBell } from "@/components/notifications-bell";
import { getPlatform } from "@kairo/client-core/config";
import { useAppCommands } from "@/lib/app-commands";
import { isCommandOffered } from "@/lib/command-availability";
import { KEYBOARD_COMMANDS_ENABLED } from "@/lib/panel-flags";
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

/** The rail while the sidebar is off: the name of the app, collapsing and signing out. */
export function ReducedSidebar() {
  const { t } = useTranslation(["dashboard", "common"]);
  // It opens expanded so the name of the app is on screen, and leaves the saved preference alone.
  const [collapsed, setCollapsed] = useState(false);
  return (
    <SidebarPiece
      collapsed={collapsed}
      onToggleCollapsed={() => setCollapsed((value) => !value)}
      groups={[]}
      account={<SignOutMenu collapsed={collapsed} />}
      labels={{
        nav: t("dashboard:sidebar.workspace"),
        collapse: t("dashboard:sidebar.collapse"),
        expand: t("dashboard:sidebar.expand"),
        language: t("common:language"),
      }}
    />
  );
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
      search={isCommandOffered("search") ? {
        label: t("dashboard:topChrome.searchPlaceholder"),
        shortLabel: t("dashboard:sidebar.searchShort"),
        shortcut: "⌘K",
        onOpen: () => useAppCommands.getState().requestPalette("all"),
      } : undefined}
      collapseShortcut={macos && KEYBOARD_COMMANDS_ENABLED ? "⌃⌘S" : undefined}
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
