'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { tokens } from '@kairo/tokens';
import { Box, Button, ChoiceRow, DataTable, ProgressBar, StatusLabel, Text } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Card, Columns, Heading, Muted } from '@/components/parts';
import { CATEGORIES } from '@/lib/labels';
import type { Dataset, RunRow, RunsData } from '@/lib/data/types';

type Cell = 'done' | 'failed' | 'pending';

const CELL_COLOR = { done: tokens['accent.default'], failed: tokens['color.bad-ink'], pending: tokens['surface.hover'] };

export function RunsScreen({ datasets, data }: { datasets: Dataset[]; data: RunsData }) {
  const router = useRouter();
  const { t, lang, format } = useKelan();
  const latest = data.runs[0];
  const [datasetId, setDatasetId] = useState(datasets[0]?.id ?? '');
  const [targets, setTargets] = useState<string[]>(['prod']);
  // A run started here has nothing processed until the API exists.
  const [started, setStarted] = useState<{ datasetId: string; targets: string[] } | null>(null);

  const shownDataset = datasets.find((d) => d.id === (started?.datasetId ?? latest?.datasetId));
  const shownTargets = started?.targets ?? (latest ? [latest.targetId] : []);
  const rows: RunRow[] = started ? [] : (latest?.rows ?? []);
  const total = started ? (shownDataset?.emails ?? 0) : rows.length;
  const cells: Cell[] = started ? Array<Cell>(total).fill('pending') : rows.map((r) => (r.predicted ? 'done' : 'failed'));
  const processed = rows.length;
  const targetName = (id: string) => data.targets.find((target) => target.id === id)?.name[lang] ?? id;

  return (
    <Screen title={t('Ejecuciones', 'Runs')} description={t('Elija un conjunto y los objetivos que quiere medir.', 'Choose a dataset and the targets you want to measure.')}>
      <Columns min={260}>
        <Card title={t('Conjunto de datos', 'Dataset')}>
          <Box role="radiogroup" aria-label={t('Conjunto de datos', 'Dataset')} display="flex" flexDirection="column" gap={8}>
            {datasets.map((dataset) => (
              <ChoiceRow
                key={dataset.id}
                type="radio"
                group="dataset"
                name={dataset.name}
                detail={`${dataset.labelVersion} · ${dataset.emails} ${t('correos', 'emails')}`}
                checked={datasetId === dataset.id}
                onChange={() => setDatasetId(dataset.id)}
              />
            ))}
          </Box>
        </Card>
        <Card title={t('Objetivos', 'Targets')}>
          <Box role="group" aria-label={t('Objetivos', 'Targets')} display="flex" flexDirection="column" gap={8}>
            {data.targets.map((target) => (
              <ChoiceRow
                key={target.id}
                type="checkbox"
                name={target.name[lang]}
                checked={targets.includes(target.id)}
                onChange={() => setTargets(targets.includes(target.id) ? targets.filter((id) => id !== target.id) : [...targets, target.id])}
              />
            ))}
          </Box>
        </Card>
        <Card title={t('Temperatura', 'Temperature')}>
          <Box display="flex" flexDirection="column" gap={12}>
            <Box display="flex" alignItems="center" gap={10}>
              <Text fontSize={36} fontWeight={600} color={tokens['text.primary']}>
                0
              </Text>
              <Muted>{t('Fija. No se puede cambiar.', 'Fixed. It cannot be changed.')}</Muted>
            </Box>
            <Box alignSelf="flex-start">
              <Button variant="primary" disabled={!datasetId || targets.length === 0} onPress={() => setStarted({ datasetId, targets })}>
                {t('Iniciar ejecución', 'Start run')}
              </Button>
            </Box>
          </Box>
        </Card>
      </Columns>
      <Box>
        <Heading title={`${started ? t('En curso', 'In progress') : t('Última ejecución', 'Latest run')}: ${shownDataset?.name ?? ''}`}>
          {!started && latest && (
            <Button onPress={() => router.push(`/dashboard/results/run/?id=${latest.id}`)}>{t('Ver resultados', 'See results')}</Button>
          )}
        </Heading>
        <Box display="flex" flexDirection="column" gap={12}>
          {shownTargets.map((id) => (
            <ProgressBar key={id} label={targetName(id)} status={`${targetName(id)} · ${processed} / ${total}`} value={total ? processed / total : 0} />
          ))}
        </Box>
      </Box>
      <Columns min={380}>
        <Card title={t('Correo por correo', 'Email by email')} note={shownTargets[0] ? targetName(shownTargets[0]) : undefined}>
          <Box display="flex" flexDirection="column" gap={12}>
            <Box display="flex" flexWrap="wrap" gap={4} role="img" aria-label={t(`${processed} de ${total} correos procesados`, `${processed} of ${total} emails processed`)}>
              {cells.map((cell, index) => (
                <Box key={index} width={14} height={14} borderRadius={3} backgroundColor={CELL_COLOR[cell]} />
              ))}
            </Box>
            <Box display="flex" flexWrap="wrap" gap={14}>
              <StatusLabel tone="ok">{t('Procesado', 'Processed')}</StatusLabel>
              <StatusLabel tone="bad">{t('Sin respuesta', 'No response')}</StatusLabel>
              <StatusLabel tone="off">{t('Pendiente', 'Pending')}</StatusLabel>
            </Box>
          </Box>
        </Card>
        <Card title={t('Últimos procesados', 'Latest processed')}>
          <DataTable<RunRow>
            label={t('Últimos procesados', 'Latest processed')}
            emptyLabel={t('Esperando el primer correo.', 'Waiting for the first email.')}
            rows={rows.slice(-6).reverse()}
            rowKey={(row) => String(row.index)}
            columns={[
              { id: 'email', header: t('Correo', 'Email'), width: '56%', render: (row) => `${row.index} · ${row.subject}` },
              { id: 'predicted', header: t('Predicho', 'Predicted'), render: (row) => (row.predicted ? CATEGORIES[row.predicted]![lang] : t('Sin respuesta', 'No response')) },
              { id: 'confidence', header: t('Confianza', 'Confidence'), align: 'right', render: (row) => format.number(row.confidence, 2) },
            ]}
          />
        </Card>
      </Columns>
    </Screen>
  );
}
