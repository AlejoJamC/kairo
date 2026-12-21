'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useTranslation } from '@/lib/i18n';
import { passwordLabels } from '@/lib/password-labels';
import { normalizeResetEmail } from '@/lib/password-reset';
import { AccessShell } from '@/components/access-shell';
import { AppLink } from '@/components/app-link';
import { AuthCard, Box, Field, FieldInput, Spinner, StatusPanel, NewPasswordCard } from '@kairo/ui';

type Step = 'checking' | 'request' | 'sent' | 'password';

export default function SetPasswordPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [step, setStep] = useState<Step>('checking');
  const [email, setEmail] = useState('');
  const [recovery, setRecovery] = useState(false);

  // A session (Google sign-in, or the link sent by email) goes straight to the
  // password form; without one only an existing account's email moves on.
  useEffect(() => {
    const supabase = createClient();
    let active = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setEmail(session?.user?.email ?? '');
      setStep(session ? 'password' : 'request');
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || !session) return;
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      setEmail(session.user?.email ?? '');
      setStep('password');
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AccessShell>
      {step === 'checking' && (
        <Box alignItems="center" paddingVertical={40}>
          <Spinner size="lg" />
        </Box>
      )}
      {step === 'request' && <RequestLink onSent={() => setStep('sent')} />}
      {step === 'sent' && (
        <StatusPanel
          title={t.setPassword.sentTitle}
          description={t.setPassword.sentSubtitle}
          icon="mail"
          action={{ label: t.setPassword.backToLogin, onPress: () => router.push('/login') }}
        />
      )}
      {step === 'password' && <NewPassword email={email} recovery={recovery} />}
    </AccessShell>
  );
}

function RequestLink({ onSent }: { onSent: () => void }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalized = normalizeResetEmail(email);

  const handleSubmit = async () => {
    if (!normalized) {
      setError(t.setPassword.errorInvalidEmail);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const lookup = await fetch('/bff/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized }),
      });

      if (lookup.status === 404) {
        setError(t.setPassword.errorNotFound);
        setLoading(false);
        return;
      }
      if (!lookup.ok) {
        setError(t.setPassword.errorSend);
        setLoading(false);
        return;
      }

      // Sent from the browser so the session the link creates lands in this same browser.
      const { error: sendError } = await createClient().auth.resetPasswordForEmail(normalized, {
        redirectTo: `${window.location.origin}/set-password/`,
      });

      if (sendError) {
        setError(t.setPassword.errorSend);
        setLoading(false);
        return;
      }

      onSent();
    } catch {
      setError(t.setPassword.errorSend);
      setLoading(false);
    }
  };

  return (
    <AuthCard
      sheet
      title={t.setPassword.requestTitle}
      subtitle={t.setPassword.requestSubtitle}
      error={error ?? undefined}
      submitLabel={t.setPassword.sendLink}
      loading={loading}
      loadingLabel={t.setPassword.sending}
      submitDisabled={!normalized}
      onSubmit={handleSubmit}
      footer={
        <AppLink href="/login" color="var(--kairo-color-accent)">
          {t.setPassword.backToLogin}
        </AppLink>
      }
    >
      <Field label={t.setPassword.emailLabel} size="webLg">
        <FieldInput value={email} onChangeText={setEmail} placeholder={t.setPassword.emailPlaceholder} autoComplete="email" inputMode="email" readOnly={loading} />
      </Field>
    </AuthCard>
  );
}

function NewPassword({ email, recovery }: { email: string; recovery: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (password: string) => {
    setLoading(true);
    setError(null);

    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }
      router.push('/auth/handoff');
    } catch {
      setError(t.setPassword.errorFailed);
      setLoading(false);
    }
  };

  return (
    <NewPasswordCard labels={passwordLabels(t.setPassword)}
      title={recovery ? t.setPassword.resetTitle : t.setPassword.title}
      email={email}
      error={error ?? undefined}
      loading={loading}
      onSubmit={handleSubmit}
      footer={
        <AppLink href="/login" color="var(--kairo-color-accent)">
          {t.setPassword.backToLogin}
        </AppLink>
      }
    />
  );
}
