'use client';

import type { ReactNode } from 'react';
import { AuthShell, KairoLogo } from '@kairo/ui';
import { AppLink } from '@/components/app-link';
import { LangToggle } from '@/components/lang-toggle';
import { useTranslation } from '@/lib/i18n';

/** The page of the sign-in, invitation, password and error screens. */
export function AccessShell({ children, maxWidth }: { children: ReactNode; maxWidth?: number }) {
  const { t } = useTranslation();

  return (
    <AuthShell
      maxWidth={maxWidth}
      brand={<AppLink href="/" aria-label={t.login.homeLabel}><KairoLogo size={24} onAccent /></AppLink>}
      say={{ before: t.login.panelBefore, highlight: t.login.panelHighlight, line: t.login.panelLine }}
      language={<LangToggle />}
      links={[
        { label: t.login.terms, href: '/terms' },
        { label: t.login.privacy, href: '/privacy' },
      ]}
      copyright={t.login.copyright}
      version={t.home.footerVersion}
    >
      {children}
    </AuthShell>
  );
}
