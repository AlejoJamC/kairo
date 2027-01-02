'use client';

import { useState } from 'react';
import { BarChart, BarRows, Box, ChartLegend, DataTable, DataTableMainCell, FilterPillSelect, KpiStrip, RecordList, PanelCard, PanelColumns, PanelHeading } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import type { Account, MetricsData } from '@/lib/data/types';

type Order = 'sla' | 'response' | 'csat' | 'tickets';

export function MetricsScreen({ metrics, accounts }: { metrics: MetricsData; accounts: Account[] }) {
  const { t, format } = useKelan();
  const [order, setOrder] = useState<Order>('sla');

  const sorters: Record<Order, (x: Account, y: Account) => number> = {
    sla: (x, y) => (y.slaBreachedPercent ?? 0) - (x.slaBreachedPercent ?? 0),
    response: (x, y) => (y.firstResponseMinutes ?? 0) - (x.firstResponseMinutes ?? 0),
    csat: (x, y) => (x.csat ?? 9) - (y.csat ?? 9),
    tickets: (x, y) => y.tickets30d - x.tickets30d,
  };
  const rows = accounts.filter((a) => a.tickets30d).sort(sorters[order]);
  const received = t('Recibidos', 'Received');
  const resolved = t('Resueltos', 'Resolved');

  return (
    <Screen title={t('Métricas', 'Metrics')} description={t('Cómo atienden las cuentas a sus clientes. Últimos 30 días.', 'How accounts serve their customers. Last 30 days.')}>
      <KpiStrip
        items={[
          { label: t('Primera respuesta', 'First response'), value: format.duration(metrics.firstResponseMinutes), note: t('mediana', 'median') },
          { label: t('Resolución', 'Resolution'), value: format.duration(metrics.resolutionMinutes), note: t('mediana', 'median') },
          { label: t('ANS vencido', 'SLA breached'), value: format.percent((metrics.slaBreached / metrics.tickets) * 100, 1), note: t(`${format.number(metrics.slaBreached)} de ${format.number(metrics.tickets)} tickets`, `${format.number(metrics.slaBreached)} of ${format.number(metrics.tickets)} tickets`) },
          { label: t('Satisfacción', 'Satisfaction'), value: format.number(metrics.csat, 1), note: t(`de 5, con ${metrics.csatAnswers} respuestas`, `out of 5, ${metrics.csatAnswers} answers`) },
        ]}
      />
      <PanelColumns min={420}>
        <PanelCard
          title={t('Tickets por semana', 'Tickets per week')}
          extra={<ChartLegend items={[{ label: received, tone: 'reference' }, { label: resolved, tone: 'main' }]} />}
        >
          <BarChart
            height={260}
            summary={t('Tickets recibidos y resueltos por semana', 'Tickets received and resolved per week')}
            emptyLabel={t('Sin datos', 'No data')}
            series={[{ id: 'received', tone: 'reference' }, { id: 'resolved', tone: 'main' }]}
            columns={metrics.weeks.map((week, index) => ({
              id: week.weekOf,
              label: index % 2 ? format.shortDate(week.weekOf) : '',
              tip: `${format.shortDate(week.weekOf)}: ${format.number(week.received)} ${received.toLowerCase()}, ${format.number(week.resolved)} ${resolved.toLowerCase()}`,
              values: [week.received, week.resolved],
            }))}
          />
        </PanelCard>
        <PanelCard title={t('Satisfacción', 'Satisfaction')} note={t('Puntaje y cantidad de respuestas', 'Score and number of answers')}>
          <Box display="flex" flexDirection="column" gap={16}>
            <BarRows
              label={t('Respuestas por puntaje', 'Answers by score')}
              rows={metrics.scores.map((s) => ({ id: String(s.score), name: String(s.score), values: [{ value: s.answers }], display: format.number(s.answers) }))}
            />
              <RecordList
                label={t('Últimos comentarios', 'Latest comments')}
                emptyLabel={t('Sin comentarios', 'No comments')}
                items={metrics.comments.map((comment) => ({
                  id: comment.accountId,
                  name: comment.text,
                  detail: `${accounts.find((a) => a.id === comment.accountId)?.name ?? ''} · ${comment.score}/5`,
                }))}
              />
          </Box>
        </PanelCard>
      </PanelColumns>
      <Box>
        <PanelHeading title={t('Por cuenta', 'By account')}>
          <FilterPillSelect
            label={t('Ordenar por', 'Sort by')}
            value={order}
            onValueChange={(value) => setOrder(value as Order)}
            options={[
              { value: 'sla', label: t('ANS vencido', 'SLA breached') },
              { value: 'response', label: t('Primera respuesta', 'First response') },
              { value: 'csat', label: t('Satisfacción más baja', 'Lowest satisfaction') },
              { value: 'tickets', label: 'Tickets' },
            ]}
          />
        </PanelHeading>
        <DataTable<Account>
          label={t('Por cuenta', 'By account')}
          emptyLabel={t('Sin cuentas', 'No accounts')}
          minWidth={720}
          rows={rows}
          rowKey={(a) => a.id}
          columns={[
            { id: 'account', header: t('Cuenta', 'Account'), render: (a) => <DataTableMainCell name={a.name} seed={a.id} /> },
            { id: 'tickets', header: 'Tickets', align: 'right', render: (a) => format.number(a.tickets30d) },
            { id: 'response', header: t('Primera respuesta', 'First response'), align: 'right', render: (a) => format.duration(a.firstResponseMinutes) },
            { id: 'resolution', header: t('Resolución', 'Resolution'), align: 'right', render: (a) => format.duration(a.resolutionMinutes) },
            { id: 'sla', header: t('ANS vencido', 'SLA breached'), align: 'right', render: (a) => format.percent(a.slaBreachedPercent, 1) },
            { id: 'csat', header: t('Satisfacción', 'Satisfaction'), align: 'right', render: (a) => format.number(a.csat, 1) },
            { id: 'answers', header: t('Respuestas', 'Answers'), align: 'right', render: (a) => (a.csatAnswers ? format.number(a.csatAnswers) : '—') },
          ]}
        />
      </Box>
    </Screen>
  );
}
