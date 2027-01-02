'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Button,
  CategoryChip,
  ConfidenceRing,
  DataTable,
  DetailSection,
  EmptyState,
  FilterPillSelect,
  PageSearch,
  PageToolbar,
  Pagination,
  PriorityGlyph,
  PropRow,
  RecordList,
  SlaIndicator,
  Text,
} from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { CATEGORIES, TICKET_STATUS, TYPES } from '@/lib/labels';
import type { Account, Ticket, TicketStatus } from '@/lib/data/types';

const PAGE_SIZE = 15;

type Group = 'none' | 'account' | 'status' | 'category';

export function TicketsScreen({ tickets, accounts }: { tickets: Ticket[]; accounts: Account[] }) {
  const router = useRouter();
  const { t, lang, format, setPanelOpen } = useKelan();
  const [query, setQuery] = useState('');
  const [accountId, setAccountId] = useState('all');
  const [status, setStatus] = useState('all');
  const [group, setGroup] = useState<Group>('none');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState(tickets.find((ticket) => ticket.slaBreached)?.id ?? '');

  const account = (id: string) => accounts.find((a) => a.id === id)?.name ?? id;
  const category = (ticket: Ticket) => (ticket.category ? CATEGORIES[ticket.category]![lang] : t('Sin clasificar', 'Not classified'));
  const groupKey = (ticket: Ticket) =>
    group === 'account' ? account(ticket.accountId) : group === 'status' ? TICKET_STATUS[ticket.status][lang] : category(ticket);
  const filtered = tickets.filter(
    (ticket) =>
      (accountId === 'all' || ticket.accountId === accountId) &&
      (status === 'all' || (status === 'sla' ? ticket.slaBreached : ticket.status === (status as TicketStatus))) &&
      `${ticket.subject} ${ticket.number} ${account(ticket.accountId)}`.toLowerCase().includes(query.toLowerCase()),
  );
  const ordered = group === 'none' ? filtered : [...filtered].sort((a, b) => groupKey(a).localeCompare(groupKey(b), lang));
  const current = Math.min(page, Math.max(0, Math.ceil(ordered.length / PAGE_SIZE) - 1));
  const rows = ordered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const selected = tickets.find((ticket) => ticket.id === selectedId) ?? tickets[0];
  const sla = (ticket: Ticket) => (
    <SlaIndicator variant="state" breached={ticket.slaBreached} label={ticket.slaBreached ? t('Vencido', 'Breached') : t('A tiempo', 'On time')} />
  );
  const filter = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(0);
  };
  const clear = () => {
    setQuery('');
    setAccountId('all');
    setStatus('all');
    setPage(0);
  };

  return (
    <Screen
      title="Tickets"
      description={t('Todas las cuentas. Recibidos hoy, 1 de enero.', 'All accounts. Received today, January 1.')}
      detail={selected ? ticketDetail(selected) : null}
    >
      <PageToolbar>
        <FilterPillSelect label={t('Cuenta', 'Account')} value={accountId} onValueChange={filter(setAccountId)} options={[{ value: 'all', label: t('Todas las cuentas', 'All accounts') }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]} />
        <FilterPillSelect
          label={t('Estado', 'Status')}
          value={status}
          onValueChange={filter(setStatus)}
          options={[
            { value: 'all', label: t('Todos los estados', 'All statuses') },
            ...Object.entries(TICKET_STATUS).map(([value, label]) => ({ value, label: label[lang] })),
            { value: 'sla', label: t('ANS vencido', 'SLA breached') },
          ]}
        />
        <FilterPillSelect
          label={t('Agrupar', 'Group')}
          value={group}
          onValueChange={(value) => setGroup(value as Group)}
          options={[
            { value: 'none', label: t('Sin agrupar', 'No grouping') },
            { value: 'account', label: t('Agrupar por cuenta', 'Group by account') },
            { value: 'status', label: t('Agrupar por estado', 'Group by status') },
            { value: 'category', label: t('Agrupar por categoría', 'Group by category') },
          ]}
        />
        <PageSearch label={t('Buscar ticket o cuenta', 'Search ticket or account')} placeholder={t('Buscar ticket o cuenta', 'Search ticket or account')} value={query} onChange={filter(setQuery)} />
      </PageToolbar>
      {rows.length === 0 ? (
        <EmptyState variant="results" title={t('Ningún ticket cumple estos filtros', 'No tickets match these filters')} action={<Button onPress={clear}>{t('Quitar filtros', 'Clear filters')}</Button>} />
      ) : (
        <Box>
          <DataTable<Ticket>
            label="Tickets"
            emptyLabel={t('Sin tickets', 'No tickets')}
            minWidth={780}
            rows={rows}
            rowKey={(ticket) => ticket.id}
            selectedKey={selected?.id}
            onRowClick={(ticket) => {
              setSelectedId(ticket.id);
              setPanelOpen(true);
            }}
            group={
              group === 'none'
                ? undefined
                : (ticket) => ({ key: groupKey(ticket), label: groupKey(ticket), count: ordered.filter((other) => groupKey(other) === groupKey(ticket)).length })
            }
            columns={[
              {
                id: 'ticket',
                header: 'Ticket',
                width: '34%',
                render: (ticket) => (
                  <Box display="flex" alignItems="flex-start" gap={10}>
                    <Box width={26} flexShrink={0}>
                      {ticket.priority && <PriorityGlyph priority={ticket.priority} />}
                    </Box>
                    <Box minWidth={0}>
                      <Text tag="div" display="block" fontWeight={500}>
                        {ticket.subject}
                      </Text>
                      <Text tag="div" display="block" fontSize={12}>{`${ticket.number} · ${account(ticket.accountId)}`}</Text>
                    </Box>
                  </Box>
                ),
              },
              { id: 'status', header: t('Estado', 'Status'), render: (ticket) => TICKET_STATUS[ticket.status][lang] },
              { id: 'category', header: t('Categoría', 'Category'), render: (ticket) => (ticket.category ? <CategoryChip scale="category" value={ticket.category} label={category(ticket)} /> : '—') },
              {
                id: 'confidence',
                header: t('Confianza', 'Confidence'),
                from: 'desktop',
                render: (ticket) => <ConfidenceRing value={ticket.confidence} showValue label={t('Confianza', 'Confidence')} noDataLabel={t('sin datos', 'no data')} />,
              },
              { id: 'sla', header: t('ANS', 'SLA'), render: sla },
              { id: 'received', header: t('Recibido', 'Received'), align: 'right', render: (ticket) => format.time(ticket.receivedAt) },
            ]}
          />
          <Pagination
            page={current}
            pageSize={PAGE_SIZE}
            total={ordered.length}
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

  function ticketDetail(ticket: Ticket) {
    const actors = { system: t('Sistema', 'System'), ai: t('IA', 'AI'), agent: ticket.assignee ?? t('Agente', 'Agent') };
    const actions = {
      received: t('recibió el ticket', 'received the ticket'),
      classified: t('clasificó el ticket', 'classified the ticket'),
      replied: t('respondió al cliente', 'replied to the customer'),
    };
    return {
      label: t('Ficha del ticket', 'Ticket details'),
      title: ticket.subject,
      over: ticket.number,
      headerExtra: (
        <Box display="flex" flexWrap="wrap" alignItems="center" gap={12}>
          <Button size="sm" onPress={() => router.push('/dashboard/')}>
            {account(ticket.accountId)}
          </Button>
          {sla(ticket)}
        </Box>
      ),
      body: (
        <>
          <DetailSection label="Ticket">
            <PropRow label={t('Estado', 'Status')}>{TICKET_STATUS[ticket.status][lang]}</PropRow>
            <PropRow label={t('Asignado a', 'Assignee')}>{ticket.assignee ?? t('Sin asignar', 'Unassigned')}</PropRow>
            <PropRow label={t('Recibido', 'Received')}>{format.time(ticket.receivedAt)}</PropRow>
            <PropRow label={t('Respuesta', 'Response')}>{format.time(ticket.firstResponseAt)}</PropRow>
            <PropRow label={t('Resuelto', 'Resolved')} last>
              {format.time(ticket.resolvedAt)}
            </PropRow>
          </DetailSection>
          <DetailSection label={t('Clasificación de la IA', 'AI classification')}>
            <PropRow label={t('Categoría', 'Category')}>{category(ticket)}</PropRow>
            <PropRow label={t('Prioridad', 'Priority')}>{ticket.priority ?? '—'}</PropRow>
            <PropRow label={t('Tipo', 'Type')}>{ticket.type ? TYPES[ticket.type]![lang] : '—'}</PropRow>
            <PropRow label={t('Confianza', 'Confidence')} last>
              {format.number(ticket.confidence, 2)}
            </PropRow>
          </DetailSection>
            <RecordList
              label={t('Auditoría', 'Audit log')}
              emptyLabel={t('Sin registros', 'No records')}
              items={ticket.audit.map((entry) => ({
                id: `${entry.at}-${entry.action}`,
                name: `${actors[entry.actor]} ${actions[entry.action]}`,
                time: { label: format.time(entry.at) },
              }))}
            />
        </>
      ),
    };
  }
}
