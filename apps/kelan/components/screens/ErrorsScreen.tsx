'use client';

import { useState } from 'react';
import { Box, Button, DataTable, DetailSection, KpiStrip, MiniBars, PropRow, RecordList, Segmented } from '@kairo/ui';
import { useRouter } from 'next/navigation';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Card, Columns } from '@/components/parts';
import { ERROR_KINDS } from '@/lib/labels';
import type { AccountsData, ErrorGroup, ErrorKind, ErrorsData } from '@/lib/data/types';

const KINDS: ErrorKind[] = ['process', 'model', 'delivery'];
const times = (error: ErrorGroup) => error.hours.reduce((sum, value) => sum + value, 0);

export function ErrorsScreen({ data, accounts }: { data: ErrorsData; accounts: AccountsData }) {
  const router = useRouter();
  const { t, lang, format, setPanelOpen } = useKelan();
  const [kind, setKind] = useState<'all' | ErrorKind>('all');
  const [selectedId, setSelectedId] = useState(data.errors[0]?.id ?? '');

  const rows = data.errors.filter((e) => kind === 'all' || e.kind === kind);
  const selected = data.errors.find((e) => e.id === selectedId) ?? data.errors[0];
  const name = (id: string) => accounts.accounts.find((a) => a.id === id)?.name ?? id;
  const when = (iso: string) => `${format.shortDate(iso)}, ${format.time(iso)}`;
  const hourly = (kindId: ErrorKind) =>
    data.errors.filter((e) => e.kind === kindId).reduce((sum, e) => sum.map((v, i) => v + (e.hours[i] ?? 0)), Array<number>(24).fill(0));
  const trend = (hours: number[], width: number, height: number, label: string) => (
    <MiniBars width={width} height={height} label={label} values={hours.map((value) => (value ? { value, tone: 'error' } : null))} />
  );
  const count = (kindId: ErrorKind) => hourly(kindId).reduce((sum, value) => sum + value, 0);

  return (
    <Screen
      title={t('Errores', 'Errors')}
      description={t('Los errores iguales van juntos en una fila. Últimas 24 horas.', 'Identical errors share one row. Last 24 hours.')}
      detail={selected ? errorDetail(selected) : null}
    >
      <KpiStrip
        items={KINDS.map((id) => ({
          label: ERROR_KINDS[id][lang],
          value: format.percent((count(id) / data.totals[id]) * 100, 1),
          note: t(`${format.number(count(id))} de ${format.number(data.totals[id])}`, `${format.number(count(id))} of ${format.number(data.totals[id])}`),
        }))}
      />
      <Columns min={240}>
        {KINDS.map((id) => (
          <Card key={id} title={ERROR_KINDS[id][lang]}>
            {trend(hourly(id), 220, 34, t(`${ERROR_KINDS[id].es}: errores por hora`, `${ERROR_KINDS[id].en}: errors per hour`))}
          </Card>
        ))}
      </Columns>
      <Segmented
        label={t('Origen', 'Source')}
        semantics="group"
        items={[
          { value: 'all', label: t('Todos', 'All') },
          { value: 'process', label: t('Procesos', 'Processes') },
          { value: 'model', label: t('Modelos', 'Models') },
          { value: 'delivery', label: t('Envíos', 'Deliveries') },
        ]}
        value={kind}
        onChange={setKind}
      />
      <DataTable<ErrorGroup>
        label={t('Errores', 'Errors')}
        emptyLabel={t('Sin errores', 'No errors')}
        minWidth={760}
        rows={rows}
        rowKey={(e) => e.id}
        selectedKey={selected?.id}
        onRowClick={(e) => {
          setSelectedId(e.id);
          setPanelOpen(true);
        }}
        columns={[
          { id: 'error', header: 'Error', render: (e) => e.message[lang] },
          { id: 'source', header: t('Origen', 'Source'), render: (e) => e.where },
          { id: 'trend', header: t('Tendencia', 'Trend'), from: 'desktop', render: (e) => trend(e.hours, 96, 24, t('Errores por hora', 'Errors per hour')) },
          { id: 'times', header: t('Veces', 'Times'), align: 'right', render: (e) => format.number(times(e)) },
          { id: 'accounts', header: t('Cuentas', 'Accounts'), align: 'right', render: (e) => format.number(e.accountIds.length) },
          { id: 'last', header: t('Última vez', 'Last seen'), align: 'right', render: (e) => format.ago(e.lastSeenAt, accounts.asOf) },
        ]}
      />
    </Screen>
  );

  function errorDetail(error: ErrorGroup) {
    return {
      label: t('Ficha del error', 'Error details'),
      title: error.message[lang],
      fact: error.code,
      body: (
        <>
          <DetailSection label="Error">
            <PropRow label={t('Origen', 'Source')}>{ERROR_KINDS[error.kind][lang]}</PropRow>
            <PropRow label={error.kind === 'model' ? t('Función', 'Function') : t('Proceso', 'Process')}>{error.where}</PropRow>
            <PropRow label={t('Evento', 'Event')} mono>
              {error.event}
            </PropRow>
            <PropRow label={t('Veces en 24 h', 'Times in 24 h')}>{format.number(times(error))}</PropRow>
            <PropRow label={t('Primera vez', 'First seen')}>{when(error.firstSeenAt)}</PropRow>
            <PropRow label={t('Última vez', 'Last seen')} last>
              {format.ago(error.lastSeenAt, accounts.asOf)}
            </PropRow>
          </DetailSection>
          <DetailSection label={t('Cuentas afectadas', 'Affected accounts')}>
            <Box display="flex" flexWrap="wrap" gap={6}>
              {error.accountIds.map((id) => (
                <Button key={id} size="sm" onPress={() => router.push('/dashboard/')}>
                  {name(id)}
                </Button>
              ))}
            </Box>
          </DetailSection>
            <RecordList
              label={t('Últimas veces', 'Latest occurrences')}
              emptyLabel={t('Sin registros', 'No records')}
              items={error.occurrences.map((occurrence) => ({
                id: occurrence.at,
                name: name(occurrence.accountId),
                detail: occurrence.detail,
                time: { label: format.time(occurrence.at), fact: `${format.number(occurrence.seconds, 1)} s` },
              }))}
            />
        </>
      ),
    };
  }
}
