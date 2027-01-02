'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AuthCard, AuthShell, GoogleMark, KairoLogo, Segmented, StatusPanel } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { ROUTES } from '@/lib/constants';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export function LoginScreen({ accessDenied }: { accessDenied: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { t, lang, setLang } = useKelan();

  function signIn() {
    startTransition(async () => {
      const supabase = createBrowserSupabaseClient();
      // OAuth initiation must happen client-side so @supabase/ssr can store
      // the PKCE code_verifier in a cookie. If done server-side (server action),
      // the verifier is lost between requests and Supabase falls back to
      // implicit flow (hash-based tokens) which the callback cannot process.
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback/`,
          queryParams: { prompt: 'select_account' },
        },
      });
    });
  }

  return (
    <AuthShell
      art="symbol"
      panelLabel="Kelan"
      brand={<KairoLogo name="Kelan" wordOnly onAccent />}
      say={{ before: t('Todo para administrar Kairo, en ', 'Everything to run Kairo, in '), highlight: t('un solo lugar.', 'one place.') }}
      language={
        <Segmented
          label={t('Idioma', 'Language')}
          semantics="group"
          size="sm"
          items={[
            { value: 'es', label: 'Español' },
            { value: 'en', label: 'English' },
          ]}
          value={lang}
          onChange={setLang}
        />
      }
    >
      {accessDenied ? (
        <StatusPanel
          icon="lock"
          primary
          title={t('Esta cuenta no tiene acceso', 'This account does not have access')}
          description={t(
            'Esta cuenta no está autorizada para entrar a Kelan. Contacte al administrador para pedir acceso.',
            'This account is not authorized to use Kelan. Contact the administrator to request access.',
          )}
          action={{ label: t('Probar con otra cuenta', 'Try another account'), onPress: () => router.push(ROUTES.LOGIN) }}
        />
      ) : (
        <AuthCard
          sheet
          title={t('Inicie sesión en Kelan', 'Sign in to Kelan')}
          subtitle={t('Administración de Kairo', 'Kairo administration')}
          providers={[{ id: 'google', label: t('Continuar con Google', 'Continue with Google'), icon: <GoogleMark size={18} />, onPress: signIn }]}
          loading={isPending}
          footer={t('Use su cuenta de Google autorizada.', 'Use your authorized Google account.')}
        />
      )}
    </AuthShell>
  );
}
