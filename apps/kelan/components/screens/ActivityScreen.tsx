'use client';

import { useState } from 'react';
import {
  Button,
  Chip,
  CompactMemberRow,
  DataTable,
  DataTableMainCell,
  DetailSection,
  EmptyState,
  FilterPillSelect,
  KpiStrip,
  MiniBars,
  PageSearch,
  PageToolbar,
  PropRow,
  RecordList,
  Segmented,
  StatusLabel,
} from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { LANGUAGES, PLANS, ROLES, SECTORS } from '@/lib/labels';
import type { Account, AccountsData, Channel } from '@/lib/data/types';

export function ActivityScreen({ data, channels }: { data: AccountsData; channels: Channel[] }) {
  const { t, lang, format, setPanelOpen } = useKelan();
  const [query, setQuery] = useState('');
  const [plan, setPlan] = useState('all');
  const [stage, setStage] = useState<'all' | 'done' | 'pending'>('all');
  const [selectedId, setSelectedId] = useState(data.accounts[0]?.id ?? '');

  const { accounts, asOf } = data;
  const rows = accounts.filter(
    (account) =>
      (stage === 'all' || (stage === 'done') === Boolean(account.onboardedAt)) &&
      (plan === 'all' || account.plan === plan) &&
      `${account.name} ${account.website}`.toLowerCase().includes(query.toLowerCase()),
  );
  const selected = accounts.find((account) => account.id === selectedId) ?? accounts[0];
  const total = (list: Account[], value: (account: Account) => number) => list.reduce((sum, account) => sum + value(account), 0);
  const invitations = accounts.flatMap((account) => account.invitations);
  const clear = () => {
    setQuery('');
    setPlan('all');
    setStage('all');
  };

  return (
    <Screen
      title={t('Actividad', 'Activity')}
      description={t('Qué cuentas usan Kairo y cuáles se quedaron quietas.', 'Which accounts are using Kairo and which have gone quiet.')}
      detail={selected ? accountDetail(selected) : null}
    >
      <KpiStrip
        items={[
          { label: t('Cuentas', 'Accounts'), value: format.number(accounts.length), note: t(`${accounts.filter((a) => a.onboardedAt).length} terminaron la incorporación`, `${accounts.filter((a) => a.onboardedAt).length} finished onboarding`) },
          { label: t('Miembros', 'Members'), value: format.number(total(accounts, (a) => a.memberCount)), note: t('en todas las cuentas', 'across all accounts') },
          { label: t('Invitaciones pendientes', 'Pending invitations'), value: format.number(invitations.filter((i) => i.status === 'pending').length), note: t(`${invitations.filter((i) => i.status === 'expired').length} vencidas`, `${invitations.filter((i) => i.status === 'expired').length} expired`) },
          { label: t('Tickets en 30 días', 'Tickets in 30 days'), value: format.number(total(accounts, (a) => a.tickets30d)), note: t('recibidos', 'received') },
          { label: t('Cuentas sin tickets', 'Accounts without tickets'), value: format.number(accounts.filter((a) => !a.tickets30d).length), note: t('en 30 días', 'in 30 days') },
        ]}
      />
      <PageToolbar>
        <FilterPillSelect
          label="Plan"
          value={plan}
          onValueChange={setPlan}
          options={[{ value: 'all', label: t('Todos los planes', 'All plans') }, ...Object.entries(PLANS).map(([value, label]) => ({ value, label }))]}
        />
        <Segmented
          label={t('Incorporación', 'Onboarding')}
          semantics="group"
          items={[
            { value: 'all', label: t('Todas', 'All') },
            { value: 'done', label: t('Incorporadas', 'Onboarded') },
            { value: 'pending', label: t('En incorporación', 'Onboarding') },
          ]}
          value={stage}
          onChange={setStage}
        />
        <PageSearch label={t('Buscar cuenta', 'Search account')} placeholder={t('Buscar cuenta', 'Search account')} value={query} onChange={setQuery} />
      </PageToolbar>
      {rows.length === 0 ? (
        <EmptyState
          variant="results"
          title={t('Ninguna cuenta cumple estos filtros', 'No accounts match these filters')}
          action={<Button onPress={clear}>{t('Quitar filtros', 'Clear filters')}</Button>}
        />
      ) : (
        <DataTable<Account>
          label={t('Cuentas', 'Accounts')}
          emptyLabel={t('Sin cuentas', 'No accounts')}
          minWidth={760}
          rows={rows}
          rowKey={(account) => account.id}
          selectedKey={selected?.id}
          onRowClick={(account) => {
            setSelectedId(account.id);
            setPanelOpen(true);
          }}
          columns={[
            { id: 'account', header: t('Cuenta', 'Account'), width: '26%', render: (a) => <DataTableMainCell name={a.name} seed={a.id} sub={`${SECTORS[a.sector][lang]} · ${LANGUAGES[a.language][lang]}`} /> },
            { id: 'plan', header: 'Plan', render: (a) => PLANS[a.plan] },
            { id: 'members', header: t('Miembros', 'Members'), align: 'right', render: (a) => (a.seatLimit ? `${a.memberCount} / ${a.seatLimit}` : a.memberCount) },
            {
              id: 'daily',
              header: t('Tickets por día', 'Tickets per day'),
              from: 'desktop',
              render: (a) => (
                <MiniBars
                  width={118}
                  height={24}
                  label={t(`${a.name}: tickets por día en 30 días`, `${a.name}: tickets per day over 30 days`)}
                  values={a.ticketsPerDay.map((value) => ({ value }))}
                />
              ),
            },
            { id: 'tickets', header: t('30 días', '30 days'), align: 'right', render: (a) => format.number(a.tickets30d) },
            { id: 'last', header: t('Último ticket', 'Last ticket'), align: 'right', render: (a) => format.ago(a.lastTicketAt, asOf) },
          ]}
          footer={{
            account: t(`${rows.length} cuentas`, `${rows.length} accounts`),
            members: format.number(total(rows, (a) => a.memberCount)),
            tickets: format.number(total(rows, (a) => a.tickets30d)),
          }}
        />
      )}
    </Screen>
  );

  function accountDetail(account: Account) {
    const connected = channels.filter((channel) => channel.accountId === account.id);
    return {
      label: t(`Ficha de ${account.name}`, `Details of ${account.name}`),
      title: account.name,
      fact: account.website,
      avatar: { name: account.name, seed: account.id },
      headerExtra: (
        <StatusLabel tone={account.onboardedAt ? 'ok' : 'warn'}>
          {account.onboardedAt ? t('Incorporación completada', 'Onboarding completed') : t('En incorporación', 'Onboarding in progress')}
        </StatusLabel>
      ),
      body: (
        <>
          <DetailSection label={t('Cuenta', 'Account')}>
            <PropRow label={t('Sector', 'Industry')}>{SECTORS[account.sector][lang]}</PropRow>
            <PropRow label={t('Idioma', 'Language')}>{LANGUAGES[account.language][lang]}</PropRow>
            <PropRow label="Plan">{PLANS[account.plan]}</PropRow>
            <PropRow label={t('Puestos', 'Seats')}>
              {account.seatLimit
                ? t(`${account.memberCount} de ${account.seatLimit}`, `${account.memberCount} of ${account.seatLimit}`)
                : t(`${account.memberCount}, sin límite`, `${account.memberCount}, no limit`)}
            </PropRow>
            <PropRow label={t('Creada', 'Created')}>{format.date(account.createdAt)}</PropRow>
            <PropRow label={t('Incorporación', 'Onboarding')} last>
              {account.onboardedAt ? format.date(account.onboardedAt) : t('Sin completar', 'Not completed')}
            </PropRow>
          </DetailSection>
            <RecordList
              label={t('Canales', 'Channels')}
              emptyLabel={t('Todavía no conecta ningún canal.', 'No channel connected yet.')}
              items={connected.map((channel) => ({
                id: channel.id,
                name: channel.mailbox,
                detail: channel.provider,
                time: { label: channel.active ? format.ago(channel.lastSyncAt, asOf) : t('Inactivo', 'Inactive') },
              }))}
            />
            <RecordList
              label={`${t('Miembros', 'Members')} · ${account.memberCount}`}
              more={account.memberCount > account.members.length ? t(`y ${account.memberCount - account.members.length} más`, `and ${account.memberCount - account.members.length} more`) : undefined}
              emptyLabel={t('Sin miembros', 'No members')}
              items={account.members.map((member) => ({
                id: member.email,
                name: (
                  <CompactMemberRow
                    name={member.name}
                    email={member.email}
                    fact={`${t('Ingresó el', 'Joined')} ${format.shortDate(member.joinedAt)}`}
                    role={ROLES[member.role][lang]}
                  />
                ),
              }))}
            />
            <RecordList
              label={t('Invitaciones', 'Invitations')}
              emptyLabel={t('Sin invitaciones abiertas.', 'No open invitations.')}
              items={account.invitations.map((invitation) => ({
                id: invitation.email,
                name: invitation.email,
                mono: true,
                detail: `${ROLES[invitation.role][lang]} · ${t('enviada', 'sent')} ${format.shortDate(invitation.sentAt)}`,
                end: (
                  <Chip>
                    {`${invitation.status === 'pending' ? t('Vence', 'Expires') : t('Venció', 'Expired')} ${format.shortDate(invitation.expiresAt)}`}
                  </Chip>
                ),
              }))}
            />
        </>
      ),
    };
  }
}
