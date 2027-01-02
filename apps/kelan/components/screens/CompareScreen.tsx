'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, BarRows, Box, Button, CategoryChip, ChartLegend, Chip, DataTable, EmptyState, KpiStrip, Pagination, Segmented, StatusLabel, Text, PanelCard, PanelColumns, PanelHeading } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { CATEGORIES } from '@/lib/labels';
import type { Dataset, Run, RunRow, RunsData } from '@/lib/data/types';

const PAGE_SIZE = 10;

type Pair = { index: number; subject: string; expected: string; a: RunRow; b: RunRow };

export function CompareScreen({ datasets, data, a, b }: { datasets: Dataset[]; data: RunsData; a?: string; b?: string }) {
  const router = useRouter();
  const { t, lang, format } = useKelan();
  const [filter, setFilter] = useState<'all' | 'differ' | 'wrong'>('all');
  const [page, setPage] = useState(0);
  const back = { label: t('Resultados', 'Results'), onPress: () => router.push('/dashboard/results/') };
  const title = t('Comparación de dos ejecuciones', 'Two runs compared');
  const base = data.runs.find((run) => run.id === a);
  const other = data.runs.find((run) => run.id === b);

  if (!base || !other || base.datasetId !== other.datasetId) {
    return (
      <Screen title={title} back={back}>
        <EmptyState variant="results" title={t('Elija dos ejecuciones del mismo conjunto en Resultados.', 'Choose two runs of the same dataset in Results.')} />
      </Screen>
    );
  }

  const dataset = datasets.find((d) => d.id === base.datasetId);
  const label = (run: Run) => `${data.targets.find((item) => item.id === run.targetId)?.name[lang] ?? run.targetId} · ${t('Ejecución', 'Run')} ${run.number}`;
  const name = (code: string) => CATEGORIES[code]![lang];
  const pairs: Pair[] = base.rows.map((row, index) => ({ index: row.index, subject: row.subject, expected: row.expected, a: row, b: other.rows[index]! }));
  const filtered = pairs.filter(
    (pair) =>
      filter === 'all' ||
      (filter === 'differ' ? pair.a.predicted !== pair.b.predicted : pair.a.predicted !== pair.expected && pair.b.predicted !== pair.expected),
  );
  const delta = (from: number, to: number, decimals: number) => `${to > from ? '+' : ''}${format.number(to - from, decimals)}`;
  const summary = [
    { label: t('F1 promedio', 'Average F1'), from: base.averageF1, to: other.averageF1, decimals: 2 },
    { label: t('Aciertos', 'Correct'), from: base.correct, to: other.correct, decimals: 0 },
    { label: t('Calibración', 'Calibration'), from: base.calibrationGap, to: other.calibrationGap, decimals: 2 },
  ];
  const prediction = (pair: Pair, row: RunRow) => (
    <Box display="flex" flexWrap="wrap" alignItems="center" gap={8}>
      {row.predicted ? (
        <CategoryChip scale="category" value={row.predicted} label={name(row.predicted)} miss={row.predicted !== pair.expected ? t('No coincide', 'Does not match') : undefined} />
      ) : (
        <StatusLabel tone="bad">{t('Sin respuesta', 'No response')}</StatusLabel>
      )}
      <Text fontSize={12}>{format.number(row.confidence, 2)}</Text>
    </Box>
  );
  const accuracy = (bin: Run['calibration'][number] | undefined) => bin?.accuracy ?? 0;

  return (
    <Screen
      title={title}
      description={`${dataset?.name ?? ''} · ${dataset?.labelVersion ?? ''}`}
      back={back}
      action={<Button onPress={() => router.push(`/dashboard/results/compare/?a=${other.id}&b=${base.id}`)}>{t('Intercambiar', 'Swap')}</Button>}
    >
      <Box display="flex" flexWrap="wrap" gap={8}>
        <Chip>{`${t('Base', 'Baseline')}: ${label(base)}`}</Chip>
        <Chip>{`${t('Comparada', 'Compared')}: ${label(other)}`}</Chip>
      </Box>
      <KpiStrip
        items={summary.map((item) => ({
          label: item.label,
          value: `${format.number(item.from, item.decimals)} → ${format.number(item.to, item.decimals)}`,
          note: delta(item.from, item.to, item.decimals),
        }))}
      />
      <PanelColumns min={360}>
        <PanelCard title={t('F1 por categoría', 'F1 by category')} extra={<ChartLegend items={[{ label: t('Base', 'Baseline'), tone: 'reference' }, { label: t('Comparada', 'Compared'), tone: 'main' }]} />}>
          <BarRows
            label={t('F1 por categoría', 'F1 by category')}
            max={1}
            rows={Object.keys(base.f1).map((code) => ({
              id: code,
              name: name(code),
              values: [{ value: base.f1[code]!.f1, tone: 'reference' as const }, { value: other.f1[code]!.f1 }],
              display: `${format.number(base.f1[code]!.f1, 2)} → ${format.number(other.f1[code]!.f1, 2)}`,
            }))}
          />
        </PanelCard>
        <PanelCard title={t('Aciertos por rango de confianza', 'Accuracy by confidence range')} extra={<ChartLegend items={[{ label: t('Base', 'Baseline'), tone: 'reference' }, { label: t('Comparada', 'Compared'), tone: 'main' }]} />}>
          <BarChart
            height={200}
            summary={t('Aciertos reales de las dos ejecuciones por rango de confianza', 'Actual accuracy of both runs by confidence range')}
            emptyLabel={t('Sin datos', 'No data')}
            series={[{ id: 'base', tone: 'reference' }, { id: 'other', tone: 'main' }]}
            columns={base.calibration.map((bin, index) => ({
              id: String(bin.from),
              label: format.number(bin.from, 1),
              tip: `${format.number(bin.from, 1)}: ${format.percent(accuracy(bin) * 100)} · ${format.percent(accuracy(other.calibration[index]) * 100)}`,
              values: [accuracy(bin), accuracy(other.calibration[index])],
            }))}
          />
        </PanelCard>
      </PanelColumns>
      <Box>
        <PanelHeading title={t('Los mismos correos, lado a lado', 'The same emails, side by side')}>
          <Segmented
            label={t('Filtrar', 'Filter')}
            semantics="group"
            items={[
              { value: 'all', label: t('Todos', 'All') },
              { value: 'differ', label: t('Distintos', 'Different') },
              { value: 'wrong', label: t('Fallan ambos', 'Both miss') },
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(0);
            }}
          />
        </PanelHeading>
        <DataTable<Pair>
          label={t('Los mismos correos, lado a lado', 'The same emails, side by side')}
          emptyLabel={t('Ningún correo en este filtro.', 'No emails in this filter.')}
          minWidth={720}
          rows={filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)}
          rowKey={(pair) => String(pair.index)}
          columns={[
            { id: 'email', header: t('Correo', 'Email'), width: '30%', render: (pair) => `${pair.index} · ${pair.subject}` },
            { id: 'expected', header: t('Esperado', 'Expected'), render: (pair) => (
              <Box display="flex">
                <CategoryChip scale="category" value={pair.expected} label={name(pair.expected)} />
              </Box>
            ) },
            { id: 'a', header: label(base), render: (pair) => prediction(pair, pair.a) },
            { id: 'b', header: label(other), render: (pair) => prediction(pair, pair.b) },
          ]}
        />
        <Pagination
          page={page}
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
    </Screen>
  );
}
