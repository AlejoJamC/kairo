'use client';

import { useEffect, useTransition, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { AdminUser } from '@kairo/types';
import { AppShell, ModuleMobileBar, ModuleSidebar, PersonMenu } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { signOut } from '@/lib/auth/actions';
import { NAV } from '@/lib/nav';

export function KelanShell({ admin, errorCount, children }: { admin: AdminUser; errorCount: number; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname().replace(/\/$/, '');
  const [, startTransition] = useTransition();
  const { t, lang, setLang, format, railCollapsed, toggleRail, panelOpen, setPanelOpen } = useKelan();

  // The pages under Results belong to its section.
  const current = pathname.startsWith('/dashboard/results/') ? '/dashboard/results' : pathname;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && key === 'j') {
        event.preventDefault();
        setPanelOpen(!panelOpen);
      } else if (event.metaKey && event.ctrlKey && key === 's') {
        event.preventDefault();
        toggleRail();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen, setPanelOpen, toggleRail]);

  const modules = NAV.map((module) => ({
    id: module.id,
    icon: module.icon,
    label: t(module.label[0], module.label[1]),
    shortLabel: t(module.short[0], module.short[1]),
    ...(module.id === 'status' && errorCount > 0
      ? { alert: errorCount, alertLabel: t(`${errorCount} errores en 24 horas`, `${errorCount} errors in 24 hours`) }
      : {}),
    sections: module.sections.map((section) => ({
      id: section.path,
      label: t(section.label[0], section.label[1]),
      active: current === section.path,
      onSelect: () => {
        setPanelOpen(false);
        router.push(`${section.path}/`);
      },
    })),
  }));

  const language = {
    value: lang,
    options: [
      { value: 'es', label: 'Español' },
      { value: 'en', label: 'English' },
    ],
    onChange: (next: string) => setLang(next === 'en' ? 'en' : 'es'),
  };

  const person = {
    name: admin.display_name,
    email: admin.email,
    role: admin.role.charAt(0).toUpperCase() + admin.role.slice(1),
    lastAccess: admin.last_login_at ? format.date(admin.last_login_at) : undefined,
    onSignOut: () => startTransition(() => signOut()),
    labels: {
      account: t('Cuenta', 'Account'),
      role: t('Rol', 'Role'),
      lastAccess: t('Último acceso', 'Last access'),
      signOut: t('Cerrar sesión', 'Sign out'),
    },
  };

  return (
    <AppShell
      sidebar={
        <ModuleSidebar
          appName="Kelan"
          appTag={t('Administración', 'Admin')}
          modules={modules}
          collapsed={railCollapsed}
          onToggleCollapsed={toggleRail}
          language={language}
          collapseShortcut="⌃⌘S"
          account={(collapsed) => <PersonMenu {...person} variant={collapsed ? 'collapsed' : 'expanded'} />}
          labels={{
            nav: t('Módulos', 'Modules'),
            collapse: t('Cerrar la barra', 'Close the sidebar'),
            expand: t('Abrir la barra', 'Open the sidebar'),
            language: t('Idioma', 'Language'),
          }}
        />
      }
      mobileBar={
        <ModuleMobileBar
          label={t('Módulos', 'Modules')}
          modules={modules}
          language={language}
          languageLabel={t('Idioma', 'Language')}
          account={<PersonMenu {...person} variant="bar" />}
        />
      }
    >
      {children}
    </AppShell>
  );
}
