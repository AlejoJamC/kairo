'use client';

import { useState } from 'react';
import { DataTable, DataTableMainCell, PageSearch, PageToolbar, Segmented, StatusLabel } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Muted } from '@/components/parts';
import { CHANNEL_STATUS } from '@/lib/labels';
import type { AccountsData, Channel } from '@/lib/data/types';

export function IntegrationsScreen({ channels, data }: { channels: Channel[]; data: AccountsData }) {
  const { t, lang, format } = useKelan();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<'all' | 'on' | 'off'>('all');

  const name = (id: string) => data.accounts.find((a) => a.id === id)?.name ?? id;
  const rows = channels.filter(
    (c) => (active === 'all' || (active === 'on') === c.active) && `${c.mailbox} ${name(c.accountId)}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Screen title={t('Integraciones', 'Integrations')} description={t('Los canales conectados de todas las cuentas.', 'Connected channels across all accounts.')}>
      <PageToolbar>
        <Segmented
          label={t('Filtrar', 'Filter')}
          semantics="group"
          items={[
            { value: 'all', label: t('Todas', 'All') },
            { value: 'on', label: t('Activas', 'Active') },
            { value: 'off', label: t('Inactivas', 'Inactive') },
          ]}
          value={active}
          onChange={setActive}
        />
        <PageSearch label={t('Buscar cuenta o buzón', 'Search account or mailbox')} placeholder={t('Buscar cuenta o buzón', 'Search account or mailbox')} value={query} onChange={setQuery} />
      </PageToolbar>
      <DataTable<Channel>
        label={t('Integraciones', 'Integrations')}
        emptyLabel={t('Ninguna integración cumple estos filtros.', 'No integrations match these filters.')}
        minWidth={700}
        rows={rows}
        rowKey={(c) => c.id}
        columns={[
          { id: 'account', header: t('Cuenta', 'Account'), render: (c) => <DataTableMainCell name={name(c.accountId)} seed={c.accountId} /> },
          { id: 'name', header: t('Nombre', 'Name'), render: (c) => c.mailbox },
          { id: 'provider', header: t('Proveedor', 'Provider'), render: (c) => c.provider },
          { id: 'active', header: t('Activa', 'Active'), render: (c) => (c.active ? t('Sí', 'Yes') : 'No') },
          { id: 'sync', header: t('Sincronización', 'Sync'), render: (c) => <StatusLabel tone={CHANNEL_STATUS[c.status].tone}>{CHANNEL_STATUS[c.status][lang]}</StatusLabel> },
          { id: 'last', header: t('Última sincronización', 'Last sync'), align: 'right', render: (c) => format.ago(c.lastSyncAt, data.asOf) },
        ]}
      />
      <Muted>{t(`${rows.length} integraciones`, `${rows.length} integrations`)}</Muted>
    </Screen>
  );
}
