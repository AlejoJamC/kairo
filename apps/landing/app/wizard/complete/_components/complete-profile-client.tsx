"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiCall, getDashboardUrl } from "@/lib/api-config";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";
import { WizardTopBar } from "@/components/wizard-top-bar";
import { categoryNames } from "@/lib/wizard-tickets";
import { completionBody, EMPTY_SETTINGS, type OnboardingSettings } from "@/lib/onboarding-settings";
import { DetectionStep } from "./detection-step";
import { TriageStep } from "./triage-step";
import { Box, Spinner, WizardDetect, WizardLayout } from "@kairo/ui";

interface UserData {
  id: string;
  email: string;
  name: string;
  company_name?: string;
}

interface Props {
  showDetectionStep: boolean;
  localReplay: boolean;
}

// Fake scan animation constants (used only when showDetectionStep=false is toggled off — kept for reference)
const SCAN_DURATION = 1800;
const SCAN_TARGETS = { mails: 234, tickets: 89, urgent: 2 };

const SCAN_CATEGORIES = { billing: 47, technical: 38, account: 31, general: 42, not_applicable: 76 } as const;

async function redirectToDashboard() {
  const supabase = createClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  const dashboardUrl = getDashboardUrl();
  if (!error && session?.access_token && session?.refresh_token) {
    const hash = `#access_token=${encodeURIComponent(session.access_token)}&refresh_token=${encodeURIComponent(session.refresh_token)}`;
    window.location.href = `${dashboardUrl}${hash}`;
  } else {
    window.location.href = "/wizard/";
  }
}

// KAI-206 (C1): the OAuth callback can race with the browser's cookie
// installation when redirecting through @supabase/auth-helpers-nextjs. A
// transient 401 on the first /bff/auth/me call doesn't necessarily mean the
// user is unauthenticated — it can mean cookies haven't propagated yet. We
// retry with a short backoff before treating it as a real auth failure. Once
// KAI-207 ships (@supabase/ssr migration) this retry should never trigger.
async function fetchMeWithRetry(): Promise<Response> {
  const BACKOFFS_MS = [0, 500, 1000];
  let lastRes: Response | null = null;
  for (let i = 0; i < BACKOFFS_MS.length; i++) {
    if (BACKOFFS_MS[i] > 0) {
      await new Promise((resolve) => setTimeout(resolve, BACKOFFS_MS[i]));
    }
    lastRes = await apiCall("/bff/auth/me");
    if (lastRes.ok) return lastRes;
    if (lastRes.status !== 401) return lastRes;
  }
  return lastRes!;
}

export function CompleteProfileClient({ showDetectionStep, localReplay }: Props) {
  const router = useRouter();
  const { t } = useTranslation();
  // When showDetectionStep=true: start at step 1 (detect); false: start at step 2 (triage)
  const [localStep, setLocalStep] = useState(showDetectionStep ? 1 : 2);
  const [user, setUser] = useState<UserData | null>(null);
  const [askName, setAskName] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [settings, setSettings] = useState<OnboardingSettings>(EMPTY_SETTINGS);

  // Fake scan animation state (flag OFF only)
  const [scanned, setScanned] = useState(false);
  const [detected, setDetected] = useState({ mails: 0, tickets: 0, urgent: 0 });
  const rafRef = useRef<number>(0);

  // Load user profile + pre-fill organisation name from the provisioned account
  useEffect(() => {
    fetchMeWithRetry()
      .then((res) => {
        if (!res.ok) { router.push("/wizard/"); return null; }
        return res.json();
      })
      .then(async (data) => {
        if (!data) return;
        setUser(data.user);

        // If the user already completed the wizard skip it: the completion is recorded
        // on the account, or the profile has the company name (accounts that predate the record).
        const accountRes = await apiCall("/bff/account/current");
        const account = accountRes.ok ? await accountRes.json() : null;
        const localOwnerPending = localReplay && account?.my_role === "owner" && !account.onboarding_completed_at;
        if (!localOwnerPending && (data.user.company_name || account?.onboarding_completed_at)) {
          redirectToDashboard();
          return;
        }

        // Pre-fill with the account name that was provisioned during OAuth
        // (derived from Google display name / email prefix). The user can edit it.
        try {
          if (account) {
            if (account.name) setCompanyName(account.name);
            else setAskName(true);
            // An interrupted onboarding keeps what was already recorded on the account.
            setSettings({ industry: account.industry ?? null, businessContext: account.business_context ?? "" });
          } else {
            setAskName(true);
          }
        } catch {
          // non-fatal: the name is asked for on the last step
          setAskName(true);
        }

        setProfileLoading(false);
      })
      .catch(() => {
        setLoadFailed(true);
        setProfileLoading(false);
      });
  }, [router, localReplay]);

  // Fake scan animation — only when detection step flag is OFF
  useEffect(() => {
    if (showDetectionStep) return;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(1, elapsed / SCAN_DURATION);
      const ease = 1 - Math.pow(1 - progress, 3);
      setDetected({
        tickets: Math.round(SCAN_TARGETS.tickets * ease),
        mails: Math.round(SCAN_TARGETS.mails * ease),
        urgent: Math.round(SCAN_TARGETS.urgent * ease),
      });
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setScanned(true);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [showDetectionStep]);

  // "See my Triage" goes straight to Triage; the dashboard offers the setup there as an overlay.
  // The account name is only asked for (step 3) when the account has none.
  const handleOpen = () => {
    if (!companyName.trim()) {
      setLocalStep(2);
      return;
    }
    void redirectToDashboard();
  };

  // The last step records the setup the owner personalized (empty keeps the defaults) and opens Triage.
  const finish = async (chosen: OnboardingSettings) => {
    setSaving(true);
    setError(null);
    try {
      // (A) Update accounts.name — the authoritative organisation name
      const accRes = await apiCall("/bff/account/name", {
        method: "PATCH",
        body: JSON.stringify({ name: companyName }),
      });
      if (!accRes.ok) throw new Error("account_name_update_failed");

      // (B) Record the setup (or its omission) and mark the onboarding as finished
      const doneRes = await apiCall("/bff/onboarding/complete", {
        method: "POST",
        body: JSON.stringify(completionBody(chosen)),
      });
      if (!doneRes.ok) throw new Error("onboarding_completion_failed");

      // (C) Sync profiles.company_name, saved last so that an interrupted onboarding
      //     is never mistaken for a finished one on accounts without the record
      const profileRes = await apiCall("/bff/user/profile", {
        method: "PATCH",
        body: JSON.stringify({ company_name: companyName }),
      });
      if (!profileRes.ok) throw new Error("profile_update_failed");

      await redirectToDashboard();
    } catch {
      setError(t.wizard.setup.error);
      setSaving(false);
    }
  };

  if (profileLoading && (!showDetectionStep || !scanned)) {
    return (
      <WizardLayout header={<WizardTopBar current={localStep === 2 ? "triage" : "detect"} />}>
        <Box display="flex" alignItems="center" justifyContent="center" paddingTop={80}>
          <Spinner size="lg" />
        </Box>
      </WizardLayout>
    );
  }

  if (localStep === 2) {
    return (
      <>
        <TriageStep
          onOpen={() => void finish(settings)}
          onSkip={() => void finish(EMPTY_SETTINGS)}
          saving={saving}
          error={loadFailed ? t.wizard.loadError : error}
          askName={askName}
          companyName={companyName}
          onCompanyName={setCompanyName}
          settings={settings}
          onSettings={setSettings}
        />
      </>
    );
  }

  const w = t.wizard;
  const dt = w.detect;

  // ── Step 2: Detect (real-time) — flag ON only ────────────────────────────
  if (showDetectionStep) {
    return <DetectionStep onContinue={handleOpen} mailbox={user?.email} onPersonalize={() => setLocalStep(2)} />;
  }

  // ── Step 2: Detect (fake animation) — flag OFF only ──────────────────────
  const names = categoryNames(w);
  const progress = scanned ? 1 : detected.mails / SCAN_TARGETS.mails;
  return (
    <WizardDetect
      header={<WizardTopBar current="detect" />}
      title={scanned ? w.detectDoneTitle : w.detectScanningTitle}
      body={scanned ? w.detectDoneNote : w.detectScanningNote}
      mailbox={user?.email ? w.mailboxConnected.replace("{mailbox}", user.email) : undefined}
      progress={{ value: progress, label: dt.progressLabel, status: dt.progressStatus, doneStatus: dt.progressDone, done: scanned }}
      stats={[
        { label: dt.metricMails, value: detected.mails },
        { label: dt.metricTickets, value: detected.tickets },
        { label: dt.metricUrgent, value: detected.urgent, urgent: detected.urgent > 0 },
      ]}
      canContinue={scanned}
      waitingLabel={dt.classifying}
      continueLabel={dt.continue}
      onContinue={handleOpen}
      personalize={{ label: w.setup.personalize, onPress: () => setLocalStep(2) }}
      aside={{
        label: w.detectAside,
        recentTitle: dt.recentTitle,
        recent: [],
        confidenceLabel: w.confidenceLabel,
        categoriesTitle: dt.metricCategories,
        categories: (Object.keys(SCAN_CATEGORIES) as Array<keyof typeof SCAN_CATEGORIES>).map((id) => ({ id, label: names[id], count: Math.round(SCAN_CATEGORIES[id] * progress) })),
      }}
    />
  );
}
