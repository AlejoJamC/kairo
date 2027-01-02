'use client';

/**
 * /auth/handoff
 *
 * Thin session-bridge page. The server-side callback sets the session via
 * cookies (exchangeCodeForSession), but the dashboard SPA lives on a different
 * origin and reads its session from localStorage via hash tokens.
 *
 * This page reads the cookie-based session client-side and immediately
 * redirects to the dashboard with hash tokens — the same pattern used by
 * the login page and wizard/complete. The three steps of the wait screen are
 * the real stages of that hand-off.
 *
 * Used by: /auth/callback (scenarios 1, 2, 3 — user already has an account).
 */

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getDashboardUrl } from '@/lib/api-config';
import { useTranslation } from '@/lib/i18n';
import { DESKTOP_PARAM, PORT_PARAM, desktopTarget, forgetWebSession, isDesktopDestination, parsePort } from '@/lib/desktop-signin';
import { AppLink } from '@/components/app-link';
import { LangToggle } from '@/components/lang-toggle';
import { HandoffShell, KairoLogo, ProgressSteps, type ProgressStep } from '@kairo/ui';

type Stage = 'verify' | 'prepare' | 'open' | 'done' | 'failed';

export default function AuthHandoffPage() {
  return (
    <Suspense>
      <Handoff />
    </Suspense>
  );
}

function Handoff() {
  const { t, locale } = useTranslation();
  const h = t.handoff;
  const search = useSearchParams();
  const desktop = isDesktopDestination(search.get(DESKTOP_PARAM));
  const port = parsePort(search.get(PORT_PARAM));
  const [stage, setStage] = useState<Stage>('verify');
  const [failedAt, setFailedAt] = useState<Stage>('verify');
  const [attempt, setAttempt] = useState(0);
  const [targets, setTargets] = useState<{ app: string; web: string } | null>(null);
  // Read when the target is built, without restarting the hand-off on a language change.
  const language = useRef(locale);
  language.current = locale;

  const go = useCallback(async () => {
    let current: Stage = 'verify';
    try {
      setStage('verify');
      const supabase = createClient();
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error || !session?.access_token || !session.refresh_token) throw new Error('Session unavailable');

      current = 'prepare';
      setStage('prepare');
      const tokens = { access_token: session.access_token, refresh_token: session.refresh_token };
      const web = `${getDashboardUrl()}#access_token=${encodeURIComponent(tokens.access_token)}&refresh_token=${encodeURIComponent(tokens.refresh_token)}`;
      // The desktop app gets the session through its loopback address or kairo:// link; the browser app through the URL hash.
      const app = desktop ? desktopTarget(port, tokens, language.current) : web;
      setTargets({ app, web });

      current = 'open';
      setStage('open');
      if (desktop) forgetWebSession();
      window.location.href = app;
      setStage('done');
    } catch {
      setFailedAt(current);
      setStage('failed');
    }
  }, [desktop, port]);

  // Once per attempt: after the desktop hand-off the session can no longer be read here.
  const started = useRef<number | null>(null);
  useEffect(() => {
    if (started.current === attempt) return;
    started.current = attempt;
    void go();
  }, [go, attempt]);

  const order: readonly Stage[] = ['verify', 'prepare', 'open'];
  const labels: Partial<Record<Stage, string>> = { verify: h.stepVerify, prepare: h.stepPrepare, open: desktop ? h.stepOpenDesktop : h.stepOpen };
  const failed = stage === 'failed';
  const steps: ProgressStep[] = order.map((id) => {
    const index = order.indexOf(id);
    const reached = stage === 'done' ? order.length : order.indexOf(failed ? failedAt : stage);
    const status = failed
      ? index < reached ? 'done' : index === reached ? 'failed' : 'pending'
      : index < reached ? 'done' : index === reached ? 'active' : 'pending';
    return { id, label: labels[id] ?? '', status };
  });

  const done = stage === 'done';
  const title = failed ? h.errorTitle : !done ? h.title : desktop ? h.desktopDoneTitle : h.doneTitle;
  const subtitle = failed ? undefined : !done ? h.subtitle : desktop ? h.desktopDoneSubtitle : h.doneSubtitle;

  return (
    <HandoffShell
      brand={<AppLink href="/" aria-label={t.login.homeLabel}><KairoLogo size={24} onAccent /></AppLink>}
      language={<LangToggle />}
      links={[
        { label: t.login.terms, href: '/terms' },
        { label: t.login.privacy, href: '/privacy' },
      ]}
      copyright={t.login.copyright}
      version={t.home.footerVersion}
    >
      <ProgressSteps
        title={title}
        subtitle={subtitle}
        steps={steps}
        doneLabel={h.ready}
        retryLabel={h.retry}
        onRetry={() => setAttempt((value) => value + 1)}
        cta={done && targets ? { label: desktop ? h.ctaDesktop : h.cta, onPress: () => { window.location.href = targets.app; } } : undefined}
        fallback={
          failed
            ? { label: h.backToSignIn, href: '/login' }
            : targets
              ? { question: desktop ? h.fallbackQuestionDesktop : h.fallbackQuestion, label: h.fallbackLink, href: targets.web }
              : undefined
        }
      />
    </HandoffShell>
  );
}
