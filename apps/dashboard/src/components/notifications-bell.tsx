// Activity: the bell and popover of the sidebar, and the same list for the phone.

import { tokens } from "@kairo/tokens";
import { useState } from "react";
import { useNotifications, type NotifItem } from "@/hooks/use-notifications";
import { useTranslation } from "react-i18next";
import { INTERNAL_NOTES_ENABLED } from "@/lib/internal-notes-flags";
import { Avatar, Box, Button, EmptyState, NotificationRow, Popover, PopoverContent, PopoverTrigger, Segmented, SidebarBell, Text } from "@kairo/ui";
import type { AppView } from "@/types";

const T = {
  surface:      tokens['color.sunk'],
  borderSubtle: tokens['color.line'],
  textPrimary:  tokens['color.text'],
  textTertiary: tokens['color.faint'],
  accent:       tokens['color.accent'],
} as const;

const NOTIF_DOT_COLOR: Record<NotifItem["kind"], string> = {
  escalation: "var(--kairo-color-bad)",
  mention:    tokens['color.accent'],
  assigned:   "var(--kairo-color-warn)",
  ai:         tokens['color.accent'],
  reply:      "var(--kairo-color-ok)",
  report:     tokens['color.faint'],
  system:     tokens['color.faint'],
  sla_escalation: "var(--kairo-color-bad)",
};


// ─────────────────────────────────────────────────────────────────────────────
// Notifications Popover
// ─────────────────────────────────────────────────────────────────────────────
interface NotifPanelProps {
  /** The panel carries its own title; a drawer already has one. */
  titled?: boolean;
  items: NotifItem[];
  onMarkAll: () => void;
  onSelect: (item: NotifItem) => void;
}

export function NotificationsPanel({ titled = false, items, onMarkAll, onSelect }: NotifPanelProps) {
  const { t } = useTranslation(["dashboard"]);
  const [tab, setTab] = useState<"todas" | "menciones">("todas");

  const filtered =
    tab === "menciones" ? items.filter((n) => n.kind === "mention") :
    items;

  const unread = items.filter((n) => n.unread).length;
  const unreadMentions = items.filter((n) => n.unread && n.kind === "mention").length;

  // KAI-232: the "@menciones" tab only exists when internal notes are on —
  // otherwise it could never hold anything but would still advertise the feature.
  const TABS: [string, string][] = [
    ["todas",      t("dashboard:topChrome.notifications.tabAll")],
    ...(INTERNAL_NOTES_ENABLED
      ? ([["menciones", t("dashboard:topChrome.notifications.tabMentions")]] as [string, string][])
      : []),
  ];

  return (
    <Box width={titled ? 380 : "100%"} overflow="hidden" borderRadius={11}>
      {/* Header */}
      <Box paddingTop={12} paddingHorizontal={14} paddingBottom={8} borderBottomWidth={1} borderBottomColor={T.borderSubtle} borderStyle="solid">
        <Box display="flex" alignItems="center" justifyContent="space-between" marginBottom={8}>
          <Box display="flex" alignItems="baseline" gap={8}>
            {titled && (
              <Text fontSize={15} fontWeight={600} letterSpacing={-0.15} color={T.textPrimary}>
                {t("dashboard:topChrome.notifications.title")}
              </Text>
            )}
            <Text fontSize={11} font="mono" color={T.textTertiary}>
              {t("dashboard:topChrome.notifications.unreadCount", { count: unread })}
            </Text>
          </Box>
          <Button size="sm" onPress={onMarkAll}>{t("dashboard:topChrome.notifications.markRead")}</Button>
        </Box>
        {/* Tabs */}
        <Segmented
          label={t("dashboard:topChrome.notifications.title")}
          value={tab}
          onChange={setTab}
          items={TABS.map(([id, label]) => ({ value: id as typeof tab, label, count: id === "menciones" && unreadMentions > 0 ? unreadMentions : undefined }))}
        />
      </Box>

      {/* List */}
      <Box maxHeight={420} scroll>
        {filtered.length === 0 && (
          <EmptyState title={t("dashboard:topChrome.notifications.empty")} paddingVertical={40} />
        )}
        {filtered.map((n) => (
          <NotifRow key={n.id} n={n} onSelect={onSelect} />
        ))}
      </Box>

    </Box>
  );
}

/** "Johana Ferrer" → "Johana" — the row leads with a first name (spec D1). */
function firstName(full: string): string {
  return full.trim().split(/\s+/)[0] ?? full;
}

function NotifRow({ n, onSelect }: { n: NotifItem; onSelect: (item: NotifItem) => void }) {
  const { t } = useTranslation(["dashboard"]);
  if (n.kind === "mention") {
    return (
      <NotificationRow
        variant="mention"
        avatar={<Avatar name={n.who} seed={n.who} size={26} />}
        text={
          <>
            <Text tag="strong" fontWeight={n.unread ? 600 : 500}>{firstName(n.who)}</Text>{" "}
            {t("dashboard:notes.mentionedYouIn")}
            {n.target && <Text font="mono" color={T.accent} marginLeft={4}>{n.target}</Text>}
          </>
        }
        excerpt={n.preview}
        time={n.time}
        unread={n.unread}
        onPress={() => onSelect(n)}
      />
    );
  }
  return (
    <NotificationRow
      variant="activity"
      who={firstName(n.who)}
      what={n.title}
      target={n.target ?? undefined}
      time={n.time}
      unread={n.unread}
      dotColor={NOTIF_DOT_COLOR[n.kind]}
      onPress={() => onSelect(n)}
    />
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// NotificationsBell — trigger + popover
// ─────────────────────────────────────────────────────────────────────────────
interface NotificationsBellProps {
  onViewChange: (view: AppView) => void;
}

export function NotificationsBell({ onViewChange }: NotificationsBellProps) {
  const { t } = useTranslation(["dashboard"]);
  const [open, setOpen] = useState(false);
  const { items, unread, unreadMentions, markAllRead, select } = useNotifications(onViewChange);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>
        {/* KAI-232 spec D5 — the count covers ALL unread notifications; the
            dot only hints that mentions are among them. */}
        <SidebarBell
          label={t("dashboard:topChrome.palette.notifications")}
          unreadLabel={t("dashboard:topChrome.notifications.unreadCount", { count: unread })}
          count={unread}
          hasMention={unreadMentions > 0}
          open={open}
        />
      </PopoverTrigger>
      <PopoverContent label={t("dashboard:topChrome.notifications.title")} side="right" align="start">
        <NotificationsPanel
          titled
          items={items}
          onMarkAll={markAllRead}
          onSelect={(item) => {
            setOpen(false);
            void select(item);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
