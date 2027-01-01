'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { tokens } from '@kairo/tokens';
import { Box, Button, DataTable, DataTableMainCell, ProgressBar, Segmented, SettingsCard, Text } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Heading, Muted } from '@/components/parts';
import { PLANS, SECTORS } from '@/lib/labels';
import type { Account, AccountsData } from '@/lib/data/types';

const STEPS = [
  { es: 'Cuenta creada', en: 'Account created', at: (a: Account) => a.createdAt },
  { es: 'Canal conectado', en: 'Channel connected', at: (a: Account) => a.channelConnectedAt },
  { es: 'Primer ticket recibido', en: 'First ticket received', at: (a: Account) => a.firstTicketAt },
  { es: 'Incorporación completada', en: 'Onboarding completed', at: (a: Account) => a.onboardedAt },
];

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to.slice(0, 10)) - Date.parse(from.slice(0, 10))) / 864e5);

export function OnboardingScreen({ data }: { data: AccountsData }) {
  const router = useRouter();
  const { t, lang, format } = useKelan();
  const [base, setBase] = useState<'first' | 'previous'>('first');
  const [step, setStep] = useState(2);

  const { accounts, asOf } = data;
  const counts = STEPS.map((s) => accounts.filter((a) => s.at(a)).length);
  const stoppedAt = (index: number) => {
    const next = STEPS[index + 1];
    return next ? accounts.filter((a) => STEPS[index]!.at(a) && !next.at(a)) : [];
  };
  const median = (index: number) => {
    const values = accounts
      .filter((a) => STEPS[index]!.at(a))
      .map((a) => daysBetween(STEPS[index - 1]!.at(a)!, STEPS[index]!.at(a)!))
      .sort((x, y) => x - y);
    return values[Math.floor((values.length - 1) / 2)] ?? 0;
  };
  const days = (count: number) => t(`${count} ${count === 1 ? 'día' : 'días'}`, `${count} ${count === 1 ? 'day' : 'days'}`);

  return (
    <Screen
      title={t('Incorporación', 'Onboarding')}
      description={t('Hasta dónde llegó cada cuenta creada desde septiembre de 2026.', 'How far each account created since September 2026 has come.')}
    >
      <Box display="flex">
        <Segmented
          label={t('Comparar contra', 'Compare against')}
          semantics="group"
          items={[
            { value: 'first', label: t('Desde el inicio', 'From the start') },
            { value: 'previous', label: t('Desde el paso anterior', 'From the previous step') },
          ]}
          value={base}
          onChange={setBase}
        />
      </Box>
      <Box display="flex" flexDirection="column" gap={8}>
        {STEPS.map((s, index) => {
          const from = base === 'first' || index === 0 ? counts[0]! : counts[index - 1]!;
          const ratio = from ? counts[index]! / from : 0;
          const lost = stoppedAt(index).length;
          return (
            <SettingsCard key={s.en} aria-label={s[lang]}>
              <Box display="flex" flexWrap="wrap" alignItems="center" gap={14}>
                <Text tag="h2" display="block" margin={0} fontSize={15} fontWeight={600} color={tokens['text.primary']}>
                  {s[lang]}
                </Text>
                {index > 0 && (
                  <Muted>
                    {median(index) === 0
                      ? t('Mediana: el mismo día que el paso anterior', 'Median: same day as the previous step')
                      : t(`Mediana: ${days(median(index))} después del paso anterior`, `Median: ${days(median(index))} after the previous step`)}
                  </Muted>
                )}
                {lost > 0 && (
                  <Box marginLeft="auto">
                    <Button size="sm" onPress={() => setStep(index)} aria-pressed={step === index}>
                      {t(lost === 1 ? '1 se detuvo aquí' : `${lost} se detuvieron aquí`, `${lost} stopped here`)}
                    </Button>
                  </Box>
                )}
              </Box>
              <Box display="flex" alignItems="center" gap={20}>
                <Box flexGrow={1} flexShrink={1} flexBasis="0%">
                  <ProgressBar hideLegend value={ratio} label={s[lang]} />
                </Box>
                <Text fontSize={24} fontWeight={600} color={tokens['text.primary']} whiteSpace="nowrap">
                  {format.percent(ratio * 100)}
                </Text>
                <Muted>{t(`${counts[index]} cuentas`, `${counts[index]} accounts`)}</Muted>
              </Box>
            </SettingsCard>
          );
        })}
      </Box>
      <Box>
        <Heading title={t(`Se detuvieron después de «${STEPS[step]!.es}»`, `Stopped after “${STEPS[step]!.en}”`)} />
        <DataTable<Account>
          label={t('Cuentas detenidas', 'Stopped accounts')}
          emptyLabel={t('Ninguna cuenta se detuvo en este paso.', 'No accounts stopped at this step.')}
          minWidth={560}
          rows={stoppedAt(step)}
          rowKey={(a) => a.id}
          onRowClick={() => router.push('/dashboard/')}
          columns={[
            { id: 'account', header: t('Cuenta', 'Account'), render: (a) => <DataTableMainCell name={a.name} seed={a.id} /> },
            { id: 'sector', header: t('Sector', 'Industry'), render: (a) => SECTORS[a.sector][lang] },
            { id: 'plan', header: 'Plan', render: (a) => PLANS[a.plan] },
            { id: 'reached', header: t('Llegó a este paso', 'Reached this step'), align: 'right', render: (a) => format.date(STEPS[step]!.at(a)) },
            { id: 'stopped', header: t('Lleva detenida', 'Stopped for'), align: 'right', render: (a) => days(daysBetween(STEPS[step]!.at(a)!, asOf)) },
          ]}
        />
      </Box>
    </Screen>
  );
}
