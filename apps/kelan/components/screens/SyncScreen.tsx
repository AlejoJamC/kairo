'use client';

import { useState } from 'react';
import { Callout, DataTable, DataTableMainCell, DetailSection, KpiStrip, MiniBars, PropRow, RecordList, Segmented, StatusLabel } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { CHANNEL_STATUS } from '@/lib/labels';
import type { AccountsData, Channel } from '@/lib/data/types';

const RANK = { failing: 0, delayed: 1, inactive: 2, ok: 3 };

export function SyncScreen({ channels, data }: { channels: Channel[]; data: AccountsData }) {
  const { t, lang, format, setPanelOpen } = useKelan();
  const [filter, setFilter] = useState<'all' | 'attention'>('all');
  const sorted = [...channels].sort((a, b) => RANK[a.status] - RANK[b.status]);
  const [selectedId, setSelectedId] = useState(sorted[0]?.id ?? '');

  const rows = sorted.filter((c) => filter === 'all' || c.status === 'failing' || c.status === 'delayed');
  const selected = channels.find((c) => c.id === selectedId) ?? sorted[0];
  const name = (id: string) => data.accounts.find((a) => a.id === id)?.name ?? id;
  const named = (status: Channel['status']) => channels.filter((c) => c.status === status).map((c) => name(c.accountId)).join(', ');

  return (
    <Screen
      title={t('Sincronización', 'Sync')}
      description={t('Si el correo de cada cuenta está entrando a Kairo.', "Whether each account's email is reaching Kairo.")}
      detail={selected ? channelDetail(selected) : null}
    >
      <KpiStrip
        items={[
          { label: t('Canales activos', 'Active channels'), value: format.number(channels.filter((c) => c.active).length), note: t(`de ${channels.length} conectados`, `of ${channels.length} connected`) },
          { label: t('Al día', 'Up to date'), value: format.number(channels.filter((c) => c.status === 'ok').length), note: t('sincronizados hace menos de 10 min', 'synced less than 10 min ago') },
          { label: t('Atrasados', 'Delayed'), value: format.number(channels.filter((c) => c.status === 'delayed').length), note: named('delayed') },
          { label: t('Con falla', 'Failing'), value: format.number(channels.filter((c) => c.status === 'failing').length), note: named('failing'), urgent: true },
        ]}
      />
      <Segmented
        label={t('Filtrar', 'Filter')}
        semantics="group"
        items={[
          { value: 'all', label: t('Todos', 'All') },
          { value: 'attention', label: t('Requieren atención', 'Need attention') },
        ]}
        value={filter}
        onChange={setFilter}
      />
      <DataTable<Channel>
        label={t('Canales', 'Channels')}
        emptyLabel={t('Ningún canal requiere atención.', 'No channel needs attention.')}
        minWidth={640}
        rows={rows}
        rowKey={(c) => c.id}
        selectedKey={selected?.id}
        onRowClick={(c) => {
          setSelectedId(c.id);
          setPanelOpen(true);
        }}
        columns={[
          { id: 'channel', header: t('Canal', 'Channel'), width: '34%', render: (c) => <DataTableMainCell name={name(c.accountId)} seed={c.accountId} sub={c.mailbox} /> },
          { id: 'status', header: t('Estado', 'Status'), render: (c) => <StatusLabel tone={CHANNEL_STATUS[c.status].tone}>{CHANNEL_STATUS[c.status][lang]}</StatusLabel> },
          {
            id: 'hours',
            header: t('Últimas 24 horas', 'Last 24 hours'),
            from: 'tablet',
            render: (c) => (
              <MiniBars
                width={190}
                height={18}
                label={t(`${c.hours.filter((h) => h === 'failed').length} horas con falla en 24 horas`, `${c.hours.filter((h) => h === 'failed').length} failed hours in 24 hours`)}
                values={c.hours.map((h) => (h === 'none' ? null : { value: h === 'failed' ? 2 : 1, tone: h === 'failed' ? 'error' : 'main' }))}
              />
            ),
          },
          { id: 'last', header: t('Última sincronización', 'Last sync'), align: 'right', render: (c) => format.ago(c.lastSyncAt, data.asOf) },
        ]}
      />
    </Screen>
  );

  function channelDetail(channel: Channel) {
    const status = CHANNEL_STATUS[channel.status];
    return {
      label: t('Ficha del canal', 'Channel details'),
      title: name(channel.accountId),
      fact: channel.mailbox,
      avatar: { name: name(channel.accountId), seed: channel.accountId },
      body: (
        <>
          {channel.status === 'failing' && (
            <Callout tone="error">
              {t('El permiso de Gmail venció. La cuenta debe volver a conectar su correo.', 'Gmail permission expired. The account must reconnect its email.')}
            </Callout>
          )}
          <DetailSection label={t('Canal', 'Channel')}>
            <PropRow label={t('Estado', 'Status')}>
              <StatusLabel tone={status.tone}>{status[lang]}</StatusLabel>
            </PropRow>
            <PropRow label={t('Proveedor', 'Provider')}>{channel.provider}</PropRow>
            <PropRow label={t('Activa', 'Active')}>{channel.active ? t('Sí', 'Yes') : 'No'}</PropRow>
            <PropRow label={t('Última sincronización', 'Last sync')} last>
              {format.ago(channel.lastSyncAt, data.asOf)}
            </PropRow>
          </DetailSection>
            <RecordList
              label={t('Últimos procesos', 'Latest processes')}
              emptyLabel={t('Sin procesos', 'No processes')}
              items={channel.processes.map((process) => ({
                id: process.startedAt,
                name: process.status === 'failed' ? t('Falló', 'Failed') : t('Terminó', 'Finished'),
                detail: process.schedule === 'hourlyRetry' ? t('Cada hora, reintento', 'Hourly retry') : t('Cada 5 minutos', 'Every 5 minutes'),
                error: process.error ?? undefined,
                time: { label: format.time(process.startedAt), fact: `${format.number(process.seconds, 1)} s` },
              }))}
            />
        </>
      ),
    };
  }
}
