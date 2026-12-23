'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StatusPanel } from '@kairo/ui';
import { AccessShell } from '@/components/access-shell';
import { AppLink } from '@/components/app-link';
import { useTranslation } from '@/lib/i18n';
import { authErrorReason } from '@/lib/auth-error';

function AuthError() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useTranslation();
  const e = t.authError;
  const { reason, code } = authErrorReason(params.get('type'), params.get('description'));
  const content = {
    accessDenied: { title: e.accessDeniedTitle, description: e.accessDeniedDesc, action: e.retry },
    linkExpired: { title: e.linkExpiredTitle, description: e.linkExpiredDesc, action: e.newLink },
    duplicate: { title: e.duplicateTitle, description: e.duplicateDesc, action: e.signIn },
    unknown: { title: e.unknownTitle, description: e.unknownDesc, action: e.retry },
  }[reason];

  return (
    <StatusPanel
      tone="error"
      title={content.title}
      description={content.description}
      action={{ label: content.action, onPress: () => router.push('/login') }}
      secondary={{ label: e.home, onPress: () => router.push('/') }}
      errorCode={`${e.code} ${code}`}
      support={
        <AppLink href="/#contacto" fontSize={13} color="var(--kairo-color-accent)">
          {e.support}
        </AppLink>
      }
    />
  );
}

export default function AuthErrorPage() {
  return (
    <AccessShell maxWidth={460}>
      <Suspense>
        <AuthError />
      </Suspense>
    </AccessShell>
  );
}
