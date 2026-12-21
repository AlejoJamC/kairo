"use client";

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { passwordLabels } from '@/lib/password-labels';
import { AccessShell } from '@/components/access-shell';
import { AuthCard, Box, Field, FieldInput, GoogleMark, InvitationSummary, Spinner, StatusPanel, WorkspaceTile, NewPasswordCard } from '@kairo/ui';

type InvitationDetails = {
  id: string;
  account_id: string;
  account_name: string;
  email: string;
  role: string;
  expires_at: string;
  email_exists: boolean;
};

type PageState =
  | { status: 'loading' }
  | { status: 'expired' }
  | { status: 'ready'; invitation: InvitationDetails };

const DAY = 24 * 60 * 60 * 1000;

// useSearchParams() requires a Suspense boundary during static build (Next.js App Router).
function Invite() {
  const router = useRouter();
  const token = useSearchParams().get('token');
  const { t, locale } = useTranslation();
  const i = t.invite;

  const [state, setState] = useState<PageState>({ status: 'loading' });
  const [askPassword, setAskPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState({ status: 'expired' });
      return;
    }
    fetch(`/bff/invitations/${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data) => setState(data.error ? { status: 'expired' } : { status: 'ready', invitation: data as InvitationDetails }))
      .catch(() => setState({ status: 'expired' }));
  }, [token]);

  if (state.status === 'loading') {
    return (
      <Box alignItems="center" paddingVertical={40} aria-busy aria-label={i.loading}>
        <Spinner size="lg" />
      </Box>
    );
  }

  if (state.status === 'expired') {
    return (
      <StatusPanel
        title={i.expiredTitle}
        description={i.expiredDesc}
        action={{ label: i.goToSignIn, onPress: () => router.push('/login') }}
      />
    );
  }

  const { invitation } = state;

  // Sign in (existing account) or sign up, then accept through the BFF.
  const accept = async (secret: string) => {
    setError(null);
    setLoading(true);
    const fail = (message: string) => {
      setError(message);
      setLoading(false);
    };

    try {
      const supabase = createClient();
      const credentials = { email: invitation.email, password: secret };
      const { data, error: authError } = invitation.email_exists
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);
      if (authError) return fail(authError.message);
      if (!data.session) return fail(i.errorNoSession);

      const res = await fetch(`/bff/invitations/${encodeURIComponent(token!)}/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${data.session.access_token}`,
        },
      });
      if (!res.ok) return fail(i.errorAccept);
      router.push('/auth/handoff');
    } catch {
      fail(i.errorAccept);
    }
  };

  if (askPassword && !invitation.email_exists) {
    return (
      <NewPasswordCard labels={passwordLabels(t.setPassword)} title={t.setPassword.title} email={invitation.email} error={error ?? undefined} loading={loading} onSubmit={accept} />
    );
  }

  if (askPassword) {
    return (
      <AuthCard
        sheet
        title={i.passwordTitle}
        subtitle={invitation.email}
        error={error ?? undefined}
        submitLabel={i.acceptSignIn}
        loading={loading}
        loadingLabel={i.accepting}
        submitDisabled={!password}
        onSubmit={() => accept(password)}
      >
        <Field label={t.setPassword.passwordLabel} size="webLg">
          <FieldInput secureTextEntry value={password} onChangeText={setPassword} autoComplete="current-password" readOnly={loading} />
        </Field>
      </AuthCard>
    );
  }

  const workspace = invitation.account_name;
  const days = Math.max(1, Math.ceil((new Date(invitation.expires_at).getTime() - Date.now()) / DAY));

  return (
    <AuthCard
      sheet
      mark={<WorkspaceTile name={workspace} />}
      title={i.title.replace('{workspace}', workspace)}
      subtitle={i.subtitle.replace('{workspace}', workspace)}
      submitLabel={invitation.email_exists ? i.acceptSignIn : i.acceptCreate}
      onSubmit={() => setAskPassword(true)}
      // The callback accepts the pending invitation of the Google account's email.
      secondary={{ id: 'google', label: i.acceptGoogle, icon: <GoogleMark />, onPress: () => window.location.assign(`/bff/auth/google?locale=${locale}`) }}
      footer={i.ignore}
    >
      <InvitationSummary
        rows={[
          { label: i.workspaceLabel, value: workspace },
          { label: i.roleLabel, value: i.roles[invitation.role as keyof typeof i.roles] ?? invitation.role, chip: true },
          { label: i.expiresLabel, value: new Intl.RelativeTimeFormat(locale, { numeric: 'always' }).format(days, 'day') },
        ]}
      />
      <Field label={i.emailLabel} hint={i.emailNote} size="webLg">
        <FieldInput value={invitation.email} readOnly />
      </Field>
    </AuthCard>
  );
}

export default function InvitePage() {
  return (
    <AccessShell maxWidth={440}>
      <Suspense>
        <Invite />
      </Suspense>
    </AccessShell>
  );
}
