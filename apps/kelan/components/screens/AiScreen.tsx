'use client';

import { BarChart, BarRows, Box, Chip, ChartLegend, DataTable, KpiStrip, PanelCard, PanelColumns, PanelHeading } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { AI_FUNCTIONS, CATEGORIES, TYPES } from '@/lib/labels';
import type { AiData } from '@/lib/data/types';

export function AiScreen({ data }: { data: AiData }) {
  const { t, lang, format } = useKelan();
  const ok = t('Correctas', 'Successful');
  const failed = t('Con error', 'Failed');
  const fields = { category: t('Categoría', 'Category'), priority: t('Prioridad', 'Priority'), type: t('Tipo', 'Type') };
  const value = (code: string) => CATEGORIES[code]?.[lang] ?? TYPES[code]?.[lang] ?? code;

  return (
    <Screen
      title={t('Clasificación de la IA', 'AI classification')}
      description={t('Cómo responden los modelos y en qué los corrigen las personas.', 'How the models are responding and where people correct them.')}
    >
      <KpiStrip
        items={[
          { label: t('Llamadas', 'Calls'), value: format.number(data.calls), note: t('en 24 horas', 'in 24 hours') },
          { label: failed, value: format.percent((data.failed / data.calls) * 100, 1), note: t(`${data.failed} llamadas`, `${data.failed} calls`), urgent: true },
          { label: t('Latencia', 'Latency'), value: `${format.number(data.medianSeconds, 1)} s`, note: t('mediana', 'median') },
          { label: t('Tokens de entrada', 'Input tokens'), value: format.number(data.inputTokens), note: t('en 24 horas', 'in 24 hours') },
          { label: t('Tokens de salida', 'Output tokens'), value: format.number(data.outputTokens), note: t('en 24 horas', 'in 24 hours') },
          { label: t('Corregidas por personas', 'Corrected by people'), value: format.percent((data.corrected / data.tickets30d) * 100, 1), note: t(`${data.corrected} de ${format.number(data.tickets30d)} en 30 días`, `${data.corrected} of ${format.number(data.tickets30d)} in 30 days`) },
        ]}
      />
      <PanelColumns min={380}>
        <PanelCard title={t('Llamadas por hora', 'Calls per hour')} extra={<ChartLegend items={[{ label: ok, tone: 'main' }, { label: failed, tone: 'error' }]} />}>
          <BarChart
            stacked
            height={160}
            summary={t('Llamadas por hora', 'Calls per hour')}
            emptyLabel={t('Sin datos', 'No data')}
            series={[{ id: 'ok', tone: 'main' }, { id: 'failed', tone: 'error' }]}
            columns={data.hours.map((hour, index) => {
              const label = `${String(hour.hour).padStart(2, '0')}:00`;
              return {
                id: label,
                label: index % 4 === 0 ? label : '',
                tip: `${label} · ${hour.ok + hour.failed} ${t('llamadas', 'calls')}, ${hour.failed} ${failed.toLowerCase()}`,
                values: [hour.ok, hour.failed],
              };
            })}
          />
        </PanelCard>
        <PanelCard title={t('Confianza al clasificar', 'Classification confidence')} note={t('Clasificaciones por rango, 24 horas', 'Classifications by range, 24 hours')}>
          <BarChart
            height={160}
            summary={t('Clasificaciones por rango de confianza', 'Classifications by confidence range')}
            emptyLabel={t('Sin datos', 'No data')}
            series={[{ id: 'count', tone: 'main' }]}
            columns={data.confidence.map((count, index) => ({
              id: String(index),
              label: format.number(index / 10, 1),
              tip: `${format.number(index / 10, 1)}–${format.number((index + 1) / 10, 1)}: ${count}`,
              values: [count],
            }))}
          />
        </PanelCard>
      </PanelColumns>
      <Box>
        <PanelHeading title={t('Por función y modelo', 'By function and model')} note={t('Últimas 24 horas', 'Last 24 hours')} />
        <DataTable<AiData['functions'][number]>
          label={t('Por función y modelo', 'By function and model')}
          emptyLabel={t('Sin datos', 'No data')}
          minWidth={900}
          rows={data.functions}
          rowKey={(f) => f.id}
          columns={[
            { id: 'function', header: t('Función', 'Function'), render: (f) => AI_FUNCTIONS[f.id][lang] },
            { id: 'model', header: t('Modelo', 'Model'), render: (f) => `${f.model} · ${t('Proveedor', 'Provider')} ${f.provider}` },
            { id: 'prompt', header: 'Prompt', render: (f) => <Chip mono>{f.prompt}</Chip> },
            { id: 'calls', header: t('Llamadas', 'Calls'), align: 'right', render: (f) => format.number(f.calls) },
            { id: 'input', header: t('Tokens de entrada', 'Input tokens'), align: 'right', render: (f) => format.number(f.inputTokens) },
            { id: 'output', header: t('Tokens de salida', 'Output tokens'), align: 'right', render: (f) => format.number(f.outputTokens) },
            { id: 'median', header: t('Latencia mediana', 'Median latency'), align: 'right', render: (f) => `${format.number(f.medianSeconds, 1)} s` },
            { id: 'p95', header: t('Latencia p95', 'p95 latency'), align: 'right', render: (f) => `${format.number(f.p95Seconds, 1)} s` },
            { id: 'failed', header: failed, align: 'right', render: (f) => format.number(f.failed) },
            { id: 'confidence', header: t('Confianza media', 'Mean confidence'), align: 'right', render: (f) => format.number(f.confidence, 2) },
          ]}
        />
      </Box>
      <Box>
        <PanelHeading title={t('Lo que más corrigen las personas', 'What people correct most')} note={t(`${data.corrected} correcciones en 30 días`, `${data.corrected} corrections in 30 days`)} />
        <BarRows
          label={t('Lo que más corrigen las personas', 'What people correct most')}
          rows={data.corrections.map((c) => ({
            id: `${c.field}-${c.from}-${c.to}`,
            name: `${fields[c.field]}: ${value(c.from)} → ${value(c.to)}`,
            values: [{ value: c.count }],
            display: format.number(c.count),
          }))}
        />
      </Box>
    </Screen>
  );
}
