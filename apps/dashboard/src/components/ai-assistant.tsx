import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { getClientProfile } from "@kairo/client-core/endpoints";
import type { ClientProfile } from "@kairo/client-core/stores/triage-store";
import { ClientTabContainer, EscalateTabContainer } from "@/components/triage/ContextTabs";
import { useAppCommands } from "@/lib/app-commands";
import { getPlatform } from "@kairo/client-core/config";
import { useResizablePanel } from "@/hooks/use-resizable-panel";
import { AssistantPanel } from "@/components/triage/AssistantPanel";
import { NotesPanel } from "@/components/triage/NotesPanel";
import { isFlagOnUnlessFalse } from "@/lib/feature-flags";
import { INTERNAL_NOTES_ENABLED } from "@/lib/internal-notes-flags";
import { SimilarTab } from "@/components/triage/SimilarTab";
import { ArticlesTab } from "@/components/triage/ArticlesTab";
import { CONTEXT_TAB_ORDER, parseTabOrder, sortTabs, type ContextTabId } from "@/lib/context-tab-order";
import { SUPERPOWERS_ENABLED, NOTES_TAB_ENABLED } from "@/lib/panel-flags";
import { isTicketReadOnly } from "@kairo/client-core/triage-status";
import { tokens } from "@kairo/tokens";
import { Box, Icon, IconButton, KairoCharacter, Pane, Resizer, Tab, Tabs, Tooltip, EmptyState } from "@kairo/ui";
import { useSuperpowersVisibility } from "@/hooks/use-superpowers-visibility";
import { useBreakpoints } from "@/hooks/use-breakpoints";

// The sizes come from the layout tokens, so the panel, its neighbours and the window floor agree.
const px = (value: string): number => Number.parseFloat(value);
const RESIZE_MIN = px(tokens["layout.context-min"]);
const RESIZE_MAX = px(tokens["layout.context-max"]);
const INITIAL_WIDTH = px(tokens["layout.context"]);
const QUEUE_WIDTH = px(tokens["layout.queue"]);
// The gaps between the panes and at both ends of their row.
const PANE_GAPS = 32;
// What the ticket keeps at the narrowest full width, with every column shown.
const TICKET_MIN =
  px(tokens["layout.breakpoint-wide"]) - px(tokens["layout.sidebar-collapsed"]) - QUEUE_WIDTH - INITIAL_WIDTH - PANE_GAPS;

const TAB_ICONS: Record<ContextTabId, ReactNode> = {
  client: <Icon name="user" size={18} />,
  assistant: <KairoCharacter size={18} />,
  notes: <Icon name="noteFold" size={18} />,
  escalate: <Icon name="arrowUpRight" size={18} />,
  similar: <Icon name="layers" size={18} />,
  articles: <Icon name="knowledge" size={18} />,
};

// ═══════════════════════════════════════════════════════════════════════════
// Dashboard > Right Panel — Feature Flags (VITE_FF_*)
// ═══════════════════════════════════════════════════════════════════════════
// Each tab can be enabled/disabled via VITE_FF_ENABLE_<TAB_NAME> in .env
// The client tab is on unless "false", so the panel is never empty by default;
// the others render only when explicitly enabled.
//
// ═══════════════════════════════════════════════════════════════════════════

const ACTIVE_TAB_KEY = "superpowers-tab";

export function isFlagEnabled(value: string | undefined): boolean {
  return value === "true";
}

const assistantTabEnabled = isFlagEnabled(import.meta.env.VITE_FF_ENABLE_ASSISTANT_TAB);
const clientTabEnabled    = isFlagOnUnlessFalse(import.meta.env.VITE_FF_ENABLE_CLIENT_TAB);
const escalateTabEnabled  = isFlagEnabled(import.meta.env.VITE_FF_ENABLE_ESCALATE_TAB);
const similarTabEnabled   = isFlagEnabled(import.meta.env.VITE_FF_ENABLE_SIMILAR_TAB);
const articlesTabEnabled  = isFlagEnabled(import.meta.env.VITE_FF_ENABLE_ARTICLES_TAB);
const tabOrder = parseTabOrder(import.meta.env.VITE_FF_RIGHT_PANEL_TAB_ORDER);

type TabId = ContextTabId;

// ---------------------------------------------------------------------------
// AiAssistant — Right Rail (FIG 2.3)
// Owns the client-profile fetch so it runs regardless of active tab.
// ---------------------------------------------------------------------------

export function AiAssistant({ intro }: { /** Takes the whole panel, without tabs. */ intro?: ReactNode }) {
  return SUPERPOWERS_ENABLED ? <SuperpowersPanel intro={intro} /> : null;
}

function SuperpowersPanel({ intro }: { intro?: ReactNode }) {
  const { hidden, show, hide, hidePanel } = useSuperpowersVisibility();
  const { contextDrawer } = useBreakpoints();
  const { t } = useTranslation("dashboard");
  const { selectedTicketId, tickets, setClientProfile } = useTriageStore();
  const selectedTicket = tickets.find((tk) => tk.id === selectedTicketId) ?? null;

  // A disabled flag only removes its tab; VITE_FF_RIGHT_PANEL_TAB_ORDER sets the order.
  const tabs = useMemo(
    () => sortTabs<{ id: TabId; label: string }>([
      ...(clientTabEnabled ? [{ id: "client" as TabId, label: t("ai.tabClient") }] : []),
      ...(assistantTabEnabled ? [{ id: "assistant" as TabId, label: t("ai.tabAssistant") }] : []),
      // KAI-232 — gated by the shared internal-notes flag, not a tab-specific
      // one: the whole internal-notes surface lives or dies together.
      ...(INTERNAL_NOTES_ENABLED && NOTES_TAB_ENABLED ? [{ id: "notes" as TabId, label: t("ai.tabNotes") }] : []),
      ...(escalateTabEnabled ? [{ id: "escalate" as TabId, label: t("ai.tabEscalate") }] : []),
      ...(similarTabEnabled ? [{ id: "similar" as TabId, label: t("ai.tabSimilar") }] : []),
      ...(articlesTabEnabled ? [{ id: "articles" as TabId, label: t("ai.tabArticles") }] : []),
    ], tabOrder),
    [t]
  );
  const defaultTabId: TabId = tabs[0]?.id ?? "assistant";

  // The tab in use stays put when another ticket is selected, and across reloads; a tab that is not
  // available any more falls back to the first one.
  const [chosenTab, setChosenTab] = useState<string | null>(() => getPlatform().storage.getItem(ACTIVE_TAB_KEY));
  const activeTab: TabId = tabs.find((entry) => entry.id === chosenTab)?.id ?? defaultTabId;
  const setActiveTab = (id: TabId) => {
    setChosenTab(id);
    getPlatform().storage.setItem(ACTIVE_TAB_KEY, id);
  };
  const setContextTab = useAppCommands((state) => state.setContextTab);
  useEffect(() => {
    setContextTab(selectedTicketId ? activeTab : null);
  }, [activeTab, selectedTicketId, setContextTab]);
  const panelTabRequest = useTriageStore((state) => state.panelTabRequest);
  const clearPanelTabRequest = useTriageStore((state) => state.clearPanelTabRequest);
  const [profileLoading, setProfileLoading] = useState(false);

  // KAI-232 — unread mentions on the selected ticket, for the Notes tab badge.
  const noteCounts = useTriageStore((s) => s.noteCounts);
  const requestComposeNote = useTriageStore((s) => s.requestComposeNote);
  const notesBadge = selectedTicketId
    ? (noteCounts[selectedTicketId]?.unread_mentions ?? 0)
    : 0;
  const notesTotal = selectedTicketId ? (noteCounts[selectedTicketId]?.notes ?? 0) : 0;

  // Single fetch owned here — runs on ticket change regardless of active tab.
  // The client tab reads the profile from the store. No profile (404) is not a failure.
  const [profileFailed, setProfileFailed] = useState(false);
  const [profileAttempt, setProfileAttempt] = useState(0);
  useEffect(() => {
    setClientProfile(null);
    setProfileFailed(false);
    if (!selectedTicketId) return;
    let cancelled = false;
    setProfileLoading(true);
    getClientProfile(selectedTicketId)
      .then(async (res) => {
        if (res.status === 404) return;
        if (!res.ok) throw new Error("Client profile failed");
        const profile = await res.json() as ClientProfile;
        if (!cancelled) setClientProfile(profile);
      })
      .catch(() => { if (!cancelled) setProfileFailed(true); })
      .finally(() => { if (!cancelled) setProfileLoading(false); });
    return () => { cancelled = true; };
  }, [selectedTicketId, profileAttempt, setClientProfile]);

  // E and the notes badge of the ticket bar ask for a specific tab.
  useEffect(() => {
    if (!panelTabRequest) return;
    const requested = panelTabRequest.tab as TabId;
    clearPanelTabRequest();
    show();
    if (tabs.some((entry) => entry.id === requested)) setActiveTab(requested);
  }, [panelTabRequest, clearPanelTabRequest, tabs, show]);

  // Drag-to-resize, only where the panel has a column of its own.
  const { panelRef, width, max, setWidth, commit, reset } = useResizablePanel({
    min: RESIZE_MIN,
    initial: INITIAL_WIDTH,
    cap: RESIZE_MAX,
    reserveLeft: QUEUE_WIDTH + PANE_GAPS,
    centerMin: TICKET_MIN,
  });

  return (
    <Pane kind="context" id="superpowers" label="Superpowers" width={width} hidden={hidden} open={!hidden} onClose={hide}>
      <Box ref={panelRef} position="relative" flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} display="flex" flexDirection="column">
      {!contextDrawer && (
        // Drag the left edge to widen (the ticket gives the space); double-click to reset.
        <Box position="absolute" left={0} top={0} bottom={0} zIndex={5} display="flex">
          <Resizer
            label={t("ai.resizeHint")}
            value={width}
            min={RESIZE_MIN}
            max={max}
            invert
            onValueChange={setWidth}
            onCommit={commit}
            onReset={reset}
          />
        </Box>
      )}

      {intro ?? (
      <>
      <Tabs
        label="Superpowers"
        action={
          <Tooltip label={hidePanel.label} shortcut={hidePanel.shortcut}>
            <IconButton label={hidePanel.label} aria-keyshortcuts={hidePanel.keyshortcuts} aria-controls={hidePanel.controls} aria-expanded onPress={hidePanel.onHide}>
              <Icon name="panel" size={15} />
            </IconButton>
          </Tooltip>
        }
      >
        {tabs.map(({ id, label }) => (
          <Tab
            key={id}
            selected={activeTab === id}
            icon={TAB_ICONS[id]}
            shortcut={`⌘${CONTEXT_TAB_ORDER.indexOf(id) + 1}`}
            keyshortcuts={`Meta+${CONTEXT_TAB_ORDER.indexOf(id) + 1}`}
            onPress={() => setActiveTab(id)}
            count={id === "notes" ? (notesBadge > 0 ? notesBadge : notesTotal > 0 ? notesTotal : undefined) : undefined}
            unread={id === "notes" && notesBadge > 0}
            countLabel={id === "notes" && notesBadge > 0 ? t("ai.unreadMentions", { count: notesBadge }) : undefined}
          >
            {label}
          </Tab>
        ))}
      </Tabs>

      {/* Tab content — the Assistant chat owns full height (internal scroll +
          pinned composer); the other tabs use a padded, scrollable container. */}
      {assistantTabEnabled && activeTab === "assistant" ? (
        <Box flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} display="flex" flexDirection="column">
          <AssistantPanel />
        </Box>
      ) : selectedTicketId === null ? (
        <EmptyState flex={1} title={t("ai.noTicket.title")} description={activeTab === "assistant" ? undefined : t(`ai.noTicket.${activeTab}`)} />
      ) : (
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" scroll padding={activeTab === "client" || activeTab === "escalate" ? 0 : 14}>
        {clientTabEnabled && activeTab === "client" && (
          <ClientTabContainer loading={profileLoading} failed={profileFailed} onRetry={() => setProfileAttempt((value) => value + 1)} />
        )}
        {escalateTabEnabled && activeTab === "escalate" && (
          selectedTicket && <EscalateTabContainer key={selectedTicket.id} ticket={selectedTicket} readOnly={isTicketReadOnly(selectedTicket.status)} />
        )}
        {INTERNAL_NOTES_ENABLED && NOTES_TAB_ENABLED && activeTab === "notes" && (
          <NotesPanel ticketId={selectedTicketId} onNewNote={requestComposeNote} />
        )}
        {similarTabEnabled && activeTab === "similar" && (
          <SimilarTab ticketId={selectedTicketId} />
        )}
        {articlesTabEnabled && activeTab === "articles" && (
          <ArticlesTab ticketId={selectedTicketId} />
        )}
      </Box>
      )}
      </>
      )}
      </Box>
    </Pane>
  );
}
