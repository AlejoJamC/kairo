'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getDashboardUrl } from '@/lib/api-config';
import { useTranslation } from '@/lib/i18n';
import { AppLink } from '@/components/app-link';
import { LangToggle } from '@/components/lang-toggle';
import { AuthCard, AuthShell, Field, FieldInput, GoogleMark, Icon, KairoMark, Text } from '@kairo/ui';

export default function LoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    const supabase = createClient();

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        if (signInError.message.includes('Invalid login credentials')) {
          setError(t.login.errorInvalidCredentials);
        } else {
          setError(signInError.message);
        }
        setLoading(false);
        return;
      }

      // Pass tokens via hash so the dashboard's supabase-js client (localStorage)
      // can call setSession() — same pattern as /wizard/complete.
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      const dashboardUrl = getDashboardUrl();
      if (!sessionError && session?.access_token && session?.refresh_token) {
        const hash = `#access_token=${encodeURIComponent(session.access_token)}&refresh_token=${encodeURIComponent(session.refresh_token)}`;
        window.location.href = `${dashboardUrl}${hash}`;
      } else {
        throw new Error('Session unavailable');
      }
    } catch {
      setError(t.login.errorUnexpected);
      setLoading(false);
    }
  };

  return (
    <AuthShell
      brand={
        <AppLink href="/" aria-label={t.login.homeLabel} display="inline-flex" alignItems="center" gap={8}>
          <KairoMark size={24} />
          <Text fontSize={20} fontWeight={600} letterSpacing={-0.8} lineHeightRatio={1} color="var(--kairo-color-on-accent)">
            Kairo
          </Text>
        </AppLink>
      }
      say={{ before: t.login.panelBefore, highlight: t.login.panelHighlight, line: t.login.panelLine }}
      language={<LangToggle />}
      links={[
        { label: t.login.terms, href: '/terms' },
        { label: t.login.privacy, href: '/privacy' },
      ]}
      copyright={t.login.copyright}
      version={t.home.footerVersion}
    >
      <AuthCard
        sheet
        title={t.login.title}
        subtitle={t.login.subtitle}
        providers={[
          { id: 'google', label: t.login.googleButton, icon: <GoogleMark />, onPress: () => router.push('/wizard') },
          { id: 'sso', label: t.login.ssoButton, icon: <Icon name="lock" size={16} />, onPress: () => undefined },
        ]}
        dividerLabel={t.login.emailDivider}
        error={error ?? undefined}
        submitLabel={t.login.signIn}
        loading={loading}
        loadingLabel={t.login.signingIn}
        submitDisabled={!email || !password}
        onSubmit={handleSubmit}
        footer={
          <>
            {t.login.noAccount}{' '}
            <AppLink href="/wizard" color="var(--kairo-color-accent)">
              {t.login.signUp}
            </AppLink>
          </>
        }
      >
        <Field label={t.login.emailLabel} size="webLg">
          <FieldInput value={email} onChangeText={setEmail} placeholder={t.login.emailPlaceholder} autoComplete="email" inputMode="email" readOnly={loading} />
        </Field>
        <Field
          label={t.login.passwordLabel}
          size="webLg"
          labelAside={
            <AppLink href="/set-password" fontSize={13} color="var(--kairo-color-accent)">
              {t.login.forgotPassword}
            </AppLink>
          }
        >
          <FieldInput secureTextEntry value={password} onChangeText={setPassword} placeholder="••••••••" autoComplete="current-password" readOnly={loading} />
        </Field>
      </AuthCard>
    </AuthShell>
  );
}
