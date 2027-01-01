'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Button,
  DataTable,
  EmptyState,
  FilterPillSelect,
  PageSearch,
  PageToolbar,
  Pagination,
  RecordList,
  Segmented,
  StatusLabel,
  Text,
} from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Muted } from '@/components/parts';
import type { Account, Ticket } from '@/lib/data/types';

const PAGE_SIZE = 15;

const deliveryFailed = (ticket: Ticket) => ticket.messages.some((message) => message.status === 'failed');

export function ConversationsScreen({ tickets, accounts }: { tickets: Ticket[]; accounts: Account[] }) {
  const router = useRouter();
  const { t, format, setPanelOpen } = useKelan();
  const [query, setQuery] = useState('');
  const [accountId, setAccountId] = useState('all');
  const [filter, setFilter] = useState<'all' | 'classification' | 'delivery'>('all');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState(tickets.find(deliveryFailed)?.id ?? '');

  const account = (id: string) => accounts.find((a) => a.id === id)?.name ?? id;
  const filtered = tickets.filter(
    (ticket) =>
      (accountId === 'all' || ticket.accountId === accountId) &&
      (filter === 'all' || (filter === 'classification' ? ticket.classification === 'failed' : deliveryFailed(ticket))) &&
      `${ticket.subject} ${ticket.number} ${account(ticket.accountId)}`.toLowerCase().includes(query.toLowerCase()),
  );
  const current = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1));
  const rows = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const selected = tickets.find((ticket) => ticket.id === selectedId) ?? tickets[0];

  const classification = (ticket: Ticket) =>
    ticket.classification === 'pending' ? (
      <StatusLabel tone="off">{t('Pendiente', 'Pending')}</StatusLabel>
    ) : ticket.classification === 'failed' ? (
      <StatusLabel tone="bad">{t('Con error', 'Failed')}</StatusLabel>
    ) : (
      <StatusLabel tone="ok">{t('Clasificada', 'Classified')}</StatusLabel>
    );
  const delivery = (ticket: Ticket) =>
    ticket.messages.length === 1 ? (
      <StatusLabel />
    ) : deliveryFailed(ticket) ? (
      <StatusLabel tone="bad">{t('Con error', 'Failed')}</StatusLabel>
    ) : (
      <StatusLabel tone="ok">{t('Entregado', 'Delivered')}</StatusLabel>
    );
  const direction = (value: 'in' | 'out') => (value === 'in' ? t('Entrante', 'Incoming') : t('Saliente', 'Outgoing'));
  const clear = () => {
    setQuery('');
    setAccountId('all');
    setFilter('all');
    setPage(0);
  };

  return (
    <Screen
      title={t('Conversaciones', 'Conversations')}
      description={t('Por dónde va cada mensaje: si se clasificó y si se entregó. Hoy, 1 de enero.', 'Where each message stands: whether it was classified and delivered. Today, January 1.')}
      detail={selected ? conversationDetail(selected) : null}
    >
      <PageToolbar>
        <FilterPillSelect
          label={t('Cuenta', 'Account')}
          value={accountId}
          onValueChange={(value) => {
            setAccountId(value);
            setPage(0);
          }}
          options={[{ value: 'all', label: t('Todas las cuentas', 'All accounts') }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]}
        />
        <Segmented
          label={t('Filtrar', 'Filter')}
          semantics="group"
          items={[
            { value: 'all', label: t('Todas', 'All') },
            { value: 'classification', label: t('Sin clasificar por error', 'Classification failed') },
            { value: 'delivery', label: t('Con error de envío', 'Delivery failed') },
          ]}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(0);
          }}
        />
        <PageSearch
          label={t('Buscar ticket o cuenta', 'Search ticket or account')}
          placeholder={t('Buscar ticket o cuenta', 'Search ticket or account')}
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPage(0);
          }}
        />
      </PageToolbar>
      {rows.length === 0 ? (
        <EmptyState variant="results" title={t('Ninguna conversación cumple estos filtros', 'No conversations match these filters')} action={<Button onPress={clear}>{t('Quitar filtros', 'Clear filters')}</Button>} />
      ) : (
        <Box>
          <DataTable<Ticket>
            label={t('Conversaciones', 'Conversations')}
            emptyLabel={t('Sin conversaciones', 'No conversations')}
            minWidth={720}
            rows={rows}
            rowKey={(ticket) => ticket.id}
            selectedKey={selected?.id}
            onRowClick={(ticket) => {
              setSelectedId(ticket.id);
              setPanelOpen(true);
            }}
            columns={[
              {
                id: 'conversation',
                header: t('Conversación', 'Conversation'),
                width: '36%',
                render: (ticket) => (
                  <Box minWidth={0}>
                    <Text tag="div" display="block" fontWeight={500}>
                      {ticket.subject}
                    </Text>
                    <Text tag="div" display="block" fontSize={12}>{`${ticket.number} · ${account(ticket.accountId)}`}</Text>
                  </Box>
                ),
              },
              { id: 'channel', header: t('Canal', 'Channel'), render: () => t('Correo', 'Email') },
              {
                id: 'last',
                header: t('Último mensaje', 'Last message'),
                render: (ticket) => {
                  const last = ticket.messages[ticket.messages.length - 1]!;
                  const count = ticket.messages.length;
                  return (
                    <Box>
                      <Text tag="div" display="block">
                        {direction(last.direction)}
                      </Text>
                      <Text tag="div" display="block" fontSize={12} whiteSpace="nowrap">
                        {`${format.time(last.at)} · ${t(`${count} ${count === 1 ? 'mensaje' : 'mensajes'}`, `${count} ${count === 1 ? 'message' : 'messages'}`)}`}
                      </Text>
                    </Box>
                  );
                },
              },
              { id: 'classification', header: t('Clasificación', 'Classification'), render: classification },
              { id: 'delivery', header: t('Entrega', 'Delivery'), render: delivery },
            ]}
          />
          <Pagination
            page={current}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            onPageChange={setPage}
            labels={{
              nav: t('Páginas', 'Pages'),
              previous: t('Anteriores', 'Previous'),
              next: t('Siguientes', 'Next'),
              range: (from, to, total) => t(`${from}–${to} de ${total}`, `${from}–${to} of ${total}`),
            }}
          />
        </Box>
      )}
    </Screen>
  );

  function conversationDetail(ticket: Ticket) {
    return {
      label: t('Ficha de la conversación', 'Conversation details'),
      title: ticket.subject,
      over: ticket.number,
      headerExtra: (
        <Button size="sm" onPress={() => router.push('/dashboard/')}>
          {account(ticket.accountId)}
        </Button>
      ),
      body: (
        <>
            <RecordList
              label={t('Mensajes', 'Messages')}
              emptyLabel={t('Sin mensajes', 'No messages')}
              items={ticket.messages.map((message) => ({
                id: `${message.direction}-${message.at}`,
                name: direction(message.direction),
                detail: format.time(message.at),
                error: message.error ?? undefined,
                end: (
                  <StatusLabel tone={message.status === 'failed' ? 'bad' : 'ok'}>
                    {message.status === 'failed' ? t('Con error', 'Failed') : t('Entregado', 'Delivered')}
                  </StatusLabel>
                ),
              }))}
            />
          <Muted>{t('Kelan no muestra el texto de los mensajes.', 'Kelan does not show message text.')}</Muted>
        </>
      ),
    };
  }
}
