'use client';

import type { ReactNode } from 'react';
import { AuthShell } from '@kairo/ui';
import { BrandLink } from '@/components/brand-link';
import { LangToggle } from '@/components/lang-toggle';
import { useTranslation } from '@/lib/i18n';

/** The page of the sign-in, invitation, password and error screens. */
export function AccessShell({ children, maxWidth }: { children: ReactNode; maxWidth?: number }) {
  const { t } = useTranslation();

  return (
    <AuthShell
      maxWidth={maxWidth}
      brand={<BrandLink />}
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
