import { tokens } from "@kairo/tokens";
import { KEYBOARD_COMMANDS_ENABLED, MAINTENANCE_MODE_ENABLED, SIDEBAR_ENABLED, TRIAGE_PANELS_OFF } from "@/lib/panel-flags";
import { useCallback, useEffect, useState, useLayoutEffect } from "react";
import { Navigate } from "react-router";
import { useTranslation } from "react-i18next";
import { AuthProvider, useAuth } from "@kairo/client-core/auth";
import { getPlatform, isDesktop } from "@kairo/client-core/config";
import { useSidebarCounts } from "@kairo/client-core/hooks/use-sidebar-counts";
import { SIDEBAR_COUNTS_POLL_INTERVAL_SECONDS } from "@/lib/poll-intervals";
import { AppStatusBar } from "@/components/app-status-bar";
import { DesktopIntegration } from "@/components/desktop-integration";
import { DesktopSignIn } from "@/components/desktop-sign-in";
import { ReducedSidebar, Sidebar } from "@/components/sidebar";
import { AppMobileBar, ReducedMobileBar } from "@/components/app-mobile-bar";
import { MaintenanceView } from "@/components/maintenance-view";
import { PaletteLayer } from "@/components/palette-layer";
import { Inbox } from "@/components/inbox";
import { OnboardingWalkthrough } from "@/components/onboarding-walkthrough";
import { ClientDirectory } from "@/components/client-directory";
import { ProfileSettings } from "@/components/profile-settings";
import { ChangePasswordSettings } from "@/components/change-password-settings";
import { AwaitingCustomerView } from "@/components/awaiting-customer-view";
import { ResolvedView } from "@/components/resolved-view";
import { EscalatedView } from "@/components/escalated-view";
import { AiReviewView } from "@/components/ai-review-view";
import { KnowledgeView } from "@/components/knowledge-view";
import { ChannelsSettings } from "@/components/channels-settings";
import type { AppView } from "@/types";
import { useActiveView } from "@/hooks/useActiveView";
import { useAppShortcuts } from "@/hooks/use-app-shortcuts";
import { QUEUE_VIEWS, useCommands } from "@/hooks/use-commands";
import { useBreakpoints } from "@/hooks/use-breakpoints";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";
import { useAppCommands } from "@/lib/app-commands";
import { pathForView } from "@/routes";
import { AppShell, Box, KeyboardCommandsContext, Pane, PriorityNameProvider, Spinner, Text, WindowChromeProvider } from "@kairo/ui";
import { TabTitleCount } from "@/components/tab-title-count";

const COMING_SOON_VIEWS: AppView[] = ["in-progress"];

function ComingSoon({ view }: { view: AppView }) {
  const { t } = useTranslation(["dashboard"]);
  const titleKey =
    view === "in-progress" ? "dashboard:sidebar.inProgress" :
    view === "resolved" ? "dashboard:sidebar.resolved" :
    "dashboard:sidebar.escalation";
  return (
    <Box display="flex" flexGrow={1} flexShrink={1} flexBasis="0%" flexDirection="column" alignItems="center" justifyContent="center" gap={8} backgroundColor={tokens['color.bg']}>
      <Text tag="p" color={tokens['color.text']} fontSize={15} fontWeight={600} display="block">
        {t(titleKey)}
      </Text>
      <Text tag="p" color={tokens['color.faint']} fontSize={13} display="block">
        {t("dashboard:settings.comingSoon")}
      </Text>
    </Box>
  );
}

function AppContent() {
  const { loading, user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    // The rail starts collapsed; it stays expanded once the agent opens it.
    () => getPlatform().storage.getItem("sidebar-collapsed") !== "false"
  );
  const [routedView, setActiveView] = useActiveView();
  const counts = useSidebarCounts(SIDEBAR_COUNTS_POLL_INTERVAL_SECONDS, Boolean(user) && !loading && SIDEBAR_ENABLED);

  const theme = useAppCommands((state) => state.theme);
  const articleRequest = useAppCommands((state) => state.articleRequest);
  useLayoutEffect(() => { useAppCommands.getState().restorePreferences(); }, []);
  useEffect(() => {
    // tokens.css switches every color variable on this attribute.
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const handleToggle = useCallback(() => {
    setSidebarCollapsed((c) => {
      const next = !c;
      getPlatform().storage.setItem("sidebar-collapsed", String(next));
      return next;
    });
  }, []);

  // The shortcuts, the palette and the native menu toggle the sidebar through the app commands.
  useEffect(
    () =>
      useAppCommands.subscribe((state, previous) => {
        if (state.sidebarToggleRequests !== previous.sidebarToggleRequests) handleToggle();
      }),
    [handleToggle],
  );

  const { phone } = useBreakpoints();
  const ticketOpen = useTriageStore((state) => state.selectedTicketId !== null);
  const drawer = useAppCommands((state) => state.drawer);
  const { t } = useTranslation("dashboard");

  const { run } = useCommands(routedView ?? "triage", setActiveView);
  // A source preview opens its article in Knowledge.
  useEffect(() => {
    if (articleRequest) setActiveView("knowledge");
  }, [articleRequest, setActiveView]);
  useAppShortcuts(run);

  if (routedView === null) return <Navigate to={pathForView("triage")} replace />;
  const activeView = routedView;

  if (loading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" height="100vh" flexDirection="column" gap={12} backgroundColor={tokens['color.bg']}>
        <Spinner size="lg" />
        <Text tag="p" color={tokens['color.faint']} fontSize={13} display="block">{t("loadingApp", "Loading Kairo…")}</Text>
      </Box>
    );
  }

  // The web client is redirected by the auth provider; neither client renders the dashboard without a user.
  if (!user) return isDesktop() ? <DesktopSignIn /> : null;

  const isQueueView = QUEUE_VIEWS.includes(activeView);
  // The support notice takes the place of the view: under maintenance, and where no panel is left to draw.
  // Nothing that reads or changes data is mounted behind it.
  const noticeShown = MAINTENANCE_MODE_ENABLED || (isQueueView && TRIAGE_PANELS_OFF);

  const renderView = () => {
    if (noticeShown) return <MaintenanceView />;
    if (activeView === "triage") return <Inbox />;
    if (activeView === "awaiting") return <AwaitingCustomerView onViewChange={setActiveView} />;
    if (activeView === "resolved") return <ResolvedView onViewChange={setActiveView} />;
    if (activeView === "escalated") return <EscalatedView onViewChange={setActiveView} />;
    if (activeView === "ai-review") return <AiReviewView onViewChange={setActiveView} />;
    if (activeView === "knowledge") return <KnowledgeView />;
    if (activeView === "settings") return <ProfileSettings onViewChange={setActiveView} />;
    if (activeView === "change-password") return <ChangePasswordSettings onViewChange={setActiveView} />;
    if (activeView === "channels") return <ChannelsSettings onViewChange={setActiveView} />;
    if (activeView === "clients") return <ClientDirectory />;
    if (COMING_SOON_VIEWS.includes(activeView)) return <ComingSoon view={activeView} />;
    return <Inbox />;
  };

  // Queues, the client directory and Knowledge lay out their own panes; the other views share one.
  const ownPanes = !noticeShown && (isQueueView || activeView === "clients" || activeView === "knowledge");
  // On the phone the navigation gives way to an open ticket and to Superpowers.
  const covered = phone && ((isQueueView && ticketOpen) || drawer === "context");

  return (
    <PriorityNameProvider value={(level) => t("priorityName", { level })}>
      <AppShell
        sidebar={
          SIDEBAR_ENABLED ? (
            <Sidebar collapsed={sidebarCollapsed} onToggle={handleToggle} activeView={activeView} onViewChange={setActiveView} counts={counts} />
          ) : (
            <ReducedSidebar />
          )
        }
        statusBar={MAINTENANCE_MODE_ENABLED ? undefined : <AppStatusBar view={activeView} />}
        // The way out stays on screen on the phone too, over an open ticket included.
        mobileBar={
          !SIDEBAR_ENABLED ? <ReducedMobileBar /> : covered ? undefined : <AppMobileBar activeView={activeView} onViewChange={setActiveView} />
        }
      >
        {ownPanes ? (
          renderView()
        ) : (
          <Pane kind="page" label={t("page.label")}>
            <Box flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} display="flex" overflowX="auto">
              {renderView()}
            </Box>
          </Pane>
        )}
      </AppShell>
      {!MAINTENANCE_MODE_ENABLED && <PaletteLayer view={activeView} onViewChange={setActiveView} />}
      {!MAINTENANCE_MODE_ENABLED && <OnboardingWalkthrough />}
      {isDesktop() ? (
        <DesktopIntegration view={activeView} onViewChange={setActiveView} sidebarCollapsed={sidebarCollapsed} />
      ) : (
        !MAINTENANCE_MODE_ENABLED && <TabTitleCount />
      )}
    </PriorityNameProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <WindowChromeProvider macos={getPlatform().host?.os === "macos"}>
        <KeyboardCommandsContext.Provider value={KEYBOARD_COMMANDS_ENABLED}>
          <AppContent />
        </KeyboardCommandsContext.Provider>
      </WindowChromeProvider>
    </AuthProvider>
  );
}

export default App;
