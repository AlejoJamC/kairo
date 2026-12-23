// Account menu — the profile box at the bottom of the sidebar and its popover.

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@kairo/client-core/auth";
import { AccountMenu as AccountMenuPiece } from "@kairo/ui";
import { useAccountName } from "@/hooks/use-account-name";
import { useAppCommands } from "@/lib/app-commands";
import { isCommandOffered } from "@/lib/command-availability";
import type { AppView } from "@/types";

interface AccountMenuProps {
  collapsed: boolean;
  onViewChange: (view: AppView) => void;
  onOpenShortcuts: () => void;
}

/** The menu while the sidebar is off: signing out is all it offers, profile loaded or not. */
export function SignOutMenu({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation(["dashboard"]);
  const { signOut } = useAuth();
  const { name, email } = useAccountName();
  const [open, setOpen] = useState(false);
  return (
    <AccountMenuPiece
      name={name}
      email={email}
      onSignOut={() => { setOpen(false); void signOut(); }}
      collapsed={collapsed}
      open={open}
      onOpenChange={setOpen}
      labels={{ account: t("dashboard:topChrome.account.title"), signOut: t("dashboard:topChrome.account.signOut") }}
    />
  );
}

export function AccountMenu({ collapsed, onViewChange, onOpenShortcuts }: AccountMenuProps) {
  const { t } = useTranslation(["dashboard"]);
  const { profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const presence = useAppCommands((state) => state.presence);
  const setPresence = useAppCommands((state) => state.setPresence);
  const theme = useAppCommands((state) => state.theme);
  const setTheme = useAppCommands((state) => state.setTheme);

  if (!profile) return null;

  return (
    <AccountMenuPiece
      name={profile.company_name ?? profile.name ?? profile.email}
      email={profile.email}
      presence={presence}
      onPresenceChange={setPresence}
      theme={theme}
      onThemeChange={setTheme}
      onOpenSettings={() => { setOpen(false); onViewChange("settings"); }}
      onOpenShortcuts={isCommandOffered("all-commands") ? () => { setOpen(false); onOpenShortcuts(); } : undefined}
      onSignOut={() => { setOpen(false); void signOut(); }}
      collapsed={collapsed}
      open={open}
      onOpenChange={setOpen}
      labels={{
        account: t("dashboard:topChrome.account.title"),
        presenceTitle: t("dashboard:topChrome.account.statusSection"),
        presence: {
          online: t("dashboard:topChrome.account.statusOnline"),
          away: t("dashboard:topChrome.account.statusAway"),
          invisible: t("dashboard:topChrome.account.statusOffline"),
        },
        appearance: t("dashboard:topChrome.account.appearanceSection"),
        light: t("dashboard:topChrome.account.themeLight"),
        dark: t("dashboard:topChrome.account.themeDark"),
        settings: t("dashboard:topChrome.account.menuSettings"),
        shortcuts: t("dashboard:topChrome.account.menuShortcuts"),
        signOut: t("dashboard:topChrome.account.signOut"),
      }}
    />
  );
}
