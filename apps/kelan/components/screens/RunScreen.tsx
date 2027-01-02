'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart, BarRows, Box, CategoryChip, ChartLegend, ConfidenceRing, DataTable, DetailSection, EmptyState, KpiStrip, Pagination, PropRow, Segmented, StatusLabel, Text, PanelCard, PanelColumns, PanelHeading, MutedNote } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { CATEGORIES } from '@/lib/labels';
import type { Dataset, RunRow, RunsData } from '@/lib/data/types';

const PAGE_SIZE = 10;

export function RunScreen({ datasets, data, id }: { datasets: Dataset[]; data: RunsData; id?: string }) {
  const router = useRouter();
  const { t, lang, format, setPanelOpen } = useKelan();
  const [filter, setFilter] = useState<'all' | 'misses' | 'silent'>('all');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const back = { label: t('Resultados', 'Results'), onPress: () => router.push('/dashboard/results/') };
  const run = data.runs.find((item) => item.id === id) ?? data.runs[0];

  if (!run) {
    return (
      <Screen title={t('Ejecución', 'Run')} back={back}>
        <EmptyState variant="results" title={t('Sin ejecuciones', 'No runs')} />
      </Screen>
    );
  }

  const dataset = datasets.find((d) => d.id === run.datasetId);
  const target = data.targets.find((item) => item.id === run.targetId)?.name[lang] ?? run.targetId;
  const name = (code: string) => CATEGORIES[code]![lang];
  const filtered = run.rows.filter((row) => filter === 'all' || (filter === 'misses' ? row.predicted !== row.expected : !row.predicted));
  const rows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const row = run.rows.find((item) => item.index === selected) ?? run.rows[0];
  const category = (code: string | null, miss?: boolean) =>
    code ? (
      <Box display="flex">
        <CategoryChip scale="category" value={code} label={name(code)} miss={miss ? t('No coincide', 'Does not match') : undefined} />
      </Box>
    ) : (
      <StatusLabel tone="bad">{t('Sin respuesta', 'No response')}</StatusLabel>
    );
  const confidence = (value: number | null) => <ConfidenceRing value={value} showValue label={t('Confianza', 'Confidence')} noDataLabel={t('sin datos', 'no data')} />;
  const stated = t('Confianza declarada', 'Stated confidence');
  const actual = t('Aciertos reales', 'Actual accuracy');

  return (
    <Screen
      title={`${t('Ejecución', 'Run')} ${run.number}: ${target}`}
      description={`${dataset?.name ?? ''} · ${dataset?.labelVersion ?? ''} · ${format.date(run.date)}`}
      back={back}
      detail={row ? emailDetail(row) : null}
    >
      <KpiStrip
        items={[
          { label: t('F1 promedio', 'Average F1'), value: format.number(run.averageF1, 2), note: t('4 categorías', '4 categories') },
          { label: t('Aciertos', 'Correct'), value: format.number(run.correct), note: t(`de ${run.emails} correos`, `of ${run.emails} emails`) },
          { label: t('Calibración', 'Calibration'), value: format.number(run.calibrationGap, 2), note: t('diferencia media', 'mean gap') },
          { label: t('Sin respuesta', 'No response'), value: format.number(run.rows.filter((r) => !r.predicted).length), note: t('correos', 'emails') },
        ]}
      />
      <PanelColumns min={330}>
        <PanelCard title={t('F1 por categoría', 'F1 by category')}>
          <BarRows
            label={t('F1 por categoría', 'F1 by category')}
            max={1}
            rows={Object.entries(run.f1).map(([code, value]) => ({
              id: code,
              name: `${name(code)} · ${value.emails} ${t('correos', 'emails')}`,
              values: [{ value: value.f1 }],
              display: format.number(value.f1, 2),
            }))}
          />
        </PanelCard>
        <PanelCard title={t('Calibración de la confianza', 'Confidence calibration')} extra={<ChartLegend items={[{ label: stated, tone: 'reference' }, { label: actual, tone: 'main' }]} />}>
          <Box display="flex" flexDirection="column" gap={10}>
            <BarChart
              height={200}
              summary={t('Confianza declarada y aciertos reales por rango', 'Stated confidence and actual accuracy by range')}
              emptyLabel={t('Sin datos', 'No data')}
              series={[{ id: 'stated', tone: 'reference' }, { id: 'actual', tone: 'main' }]}
              columns={run.calibration.map((bin) => ({
                id: String(bin.from),
                label: format.number(bin.from, 1),
                tip:
                  bin.confidence === null || bin.accuracy === null
                    ? `${format.number(bin.from, 1)}: ${t('sin correos', 'no emails')}`
                    : `${format.number(bin.from, 1)}: ${stated.toLowerCase()} ${format.percent(bin.confidence * 100)}, ${actual.toLowerCase()} ${format.percent(bin.accuracy * 100)} (${bin.count})`,
                values: bin.confidence === null || bin.accuracy === null ? null : [bin.confidence, bin.accuracy],
              }))}
            />
            <MutedNote>
              {t(
                'Si los aciertos quedan por debajo de la confianza, el modelo se cree más seguro de lo que acierta.',
                'If accuracy is below confidence, the model is more confident than it is accurate.',
              )}
            </MutedNote>
          </Box>
        </PanelCard>
      </PanelColumns>
      <Box>
        <PanelHeading title={t('Esperado frente a predicho', 'Expected versus predicted')}>
          <Segmented
            label={t('Filtrar', 'Filter')}
            semantics="group"
            items={[
              { value: 'all', label: t('Todos', 'All') },
              { value: 'misses', label: t('Fallos', 'Misses') },
              { value: 'silent', label: t('Sin respuesta', 'No response') },
            ]}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(0);
            }}
          />
        </PanelHeading>
        <DataTable<RunRow>
          label={t('Esperado frente a predicho', 'Expected versus predicted')}
          emptyLabel={t('Ningún correo en este filtro.', 'No emails in this filter.')}
          minWidth={640}
          rows={rows}
          rowKey={(item) => String(item.index)}
          selectedKey={row ? String(row.index) : null}
          onRowClick={(item) => {
            setSelected(item.index);
            setPanelOpen(true);
          }}
          columns={[
            { id: 'email', header: t('Correo', 'Email'), width: '44%', render: (item) => `${item.index} · ${item.subject}` },
            { id: 'expected', header: t('Esperado', 'Expected'), render: (item) => category(item.expected) },
            { id: 'predicted', header: t('Predicho', 'Predicted'), render: (item) => category(item.predicted, item.predicted !== item.expected) },
            { id: 'confidence', header: t('Confianza', 'Confidence'), render: (item) => confidence(item.confidence) },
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

  function emailDetail(item: RunRow) {
    return {
      label: t('Ficha del correo', 'Email details'),
      title: item.subject,
      over: `${t('Correo', 'Email')} ${item.index}`,
      body: (
        <>
          <DetailSection label={t('Clasificación', 'Classification')}>
            <PropRow label={t('Esperado', 'Expected')}>{category(item.expected)}</PropRow>
            <PropRow label={t('Predicho', 'Predicted')}>{category(item.predicted, item.predicted !== item.expected)}</PropRow>
            <PropRow label={t('Confianza', 'Confidence')} last>
              {confidence(item.confidence)}
            </PropRow>
          </DetailSection>
          <DetailSection label={t('Razonamiento del modelo', 'Model reasoning')}>
            <Text tag="p" display="block" margin={0} fontSize={13}>
              {item.reasoning ? item.reasoning[lang] : t('El modelo no respondió.', 'The model did not respond.')}
            </Text>
          </DetailSection>
        </>
      ),
    };
  }
}
