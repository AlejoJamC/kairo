'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { tokens } from '@kairo/tokens';
import { Box, Button, Checkbox, Chip, DataTable, FilterPillSelect, PageToolbar, Pressable, ProgressBar, Text } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Muted } from '@/components/parts';
import type { Dataset, Run, RunsData } from '@/lib/data/types';

export function ResultsScreen({ datasets, data }: { datasets: Dataset[]; data: RunsData }) {
  const router = useRouter();
  const { t, lang, format } = useKelan();
  const [datasetId, setDatasetId] = useState('all');
  const [chosen, setChosen] = useState<string[]>([]);

  const rows = data.runs.filter((run) => datasetId === 'all' || run.datasetId === datasetId);
  const dataset = (id: string) => datasets.find((d) => d.id === id);
  const target = (id: string) => data.targets.find((item) => item.id === id)?.name[lang] ?? id;
  const [first, second] = chosen.map((id) => data.runs.find((run) => run.id === id));
  const comparable = Boolean(first && second && first.datasetId === second.datasetId);
  const message =
    chosen.length < 2
      ? t('Elija dos ejecuciones del mismo conjunto para compararlas.', 'Choose two runs of the same dataset to compare them.')
      : comparable
        ? ''
        : t('Las dos ejecuciones son de conjuntos distintos.', 'The two runs use different datasets.');
  const toggle = (id: string) =>
    setChosen(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen.slice(-1), id]);

  return (
    <Screen title={t('Resultados', 'Results')} description={t('Historial de ejecuciones, de la más reciente a la más antigua.', 'Run history, newest first.')}>
      <PageToolbar>
        <FilterPillSelect
          label={t('Conjunto de datos', 'Dataset')}
          value={datasetId}
          onValueChange={setDatasetId}
          options={[{ value: 'all', label: t('Todos los conjuntos', 'All datasets') }, ...datasets.map((d) => ({ value: d.id, label: d.name }))]}
        />
        <Box marginLeft="auto" display="flex" alignItems="center" gap={12}>
          <Muted>{message}</Muted>
          <Button variant="primary" disabled={!comparable} onPress={() => router.push(`/dashboard/results/compare/?a=${chosen[0]}&b=${chosen[1]}`)}>
            {t('Comparar', 'Compare')}
          </Button>
        </Box>
      </PageToolbar>
      <DataTable<Run>
        label={t('Resultados', 'Results')}
        emptyLabel={t('Sin ejecuciones', 'No runs')}
        minWidth={860}
        rows={rows}
        rowKey={(run) => run.id}
        chosenKeys={chosen}
        columns={[
          {
            id: 'choose',
            header: '',
            width: '44px',
            render: (run) => <Checkbox checked={chosen.includes(run.id)} onChange={() => toggle(run.id)} label={t(`Elegir la ejecución ${run.number}`, `Select run ${run.number}`)} />,
          },
          {
            id: 'run',
            header: t('Ejecución', 'Run'),
            render: (run) => (
              <Pressable onClick={() => router.push(`/dashboard/results/run/?id=${run.id}`)} textAlign="left">
                <Text tag="div" display="block" fontWeight={500} color={tokens['accent.default']}>
                  {target(run.targetId)}
                </Text>
                <Text tag="div" display="block" fontSize={12} color={tokens['text.tertiary']}>{`${t('Ejecución', 'Run')} ${run.number}`}</Text>
              </Pressable>
            ),
          },
          {
            id: 'dataset',
            header: t('Conjunto de datos', 'Dataset'),
            render: (run) => (
              <Box display="flex" alignItems="center" gap={8}>
                <Text>{dataset(run.datasetId)?.name}</Text>
                <Box display="flex">
                  <Chip mono>{dataset(run.datasetId)?.labelVersion}</Chip>
                </Box>
              </Box>
            ),
          },
          { id: 'bar', header: t('F1 promedio', 'Average F1'), width: '18%', from: 'desktop', render: (run) => <ProgressBar hideLegend value={run.averageF1} label={t('F1 promedio', 'Average F1')} /> },
          { id: 'f1', header: 'F1', align: 'right', render: (run) => format.number(run.averageF1, 2) },
          { id: 'correct', header: t('Aciertos', 'Correct'), align: 'right', render: (run) => format.number(run.correct) },
          { id: 'calibration', header: t('Calibración', 'Calibration'), align: 'right', render: (run) => format.number(run.calibrationGap, 2) },
          { id: 'emails', header: t('Correos', 'Emails'), align: 'right', render: (run) => format.number(run.emails) },
          { id: 'date', header: t('Fecha', 'Date'), align: 'right', render: (run) => format.shortDate(run.date) },
        ]}
      />
    </Screen>
  );
}
