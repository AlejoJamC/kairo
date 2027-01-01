'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Button, Chip, DataTable, Field, FileDrop, Moment, PlainInput } from '@kairo/ui';
import { useKelan } from '@/components/KelanProvider';
import { Screen } from '@/components/Screen';
import { Card, Columns } from '@/components/parts';
import type { Dataset, Run } from '@/lib/data/types';

export function DatasetsScreen({ datasets, runs }: { datasets: Dataset[]; runs: Run[] }) {
  const router = useRouter();
  const { t, format } = useKelan();
  // Uploads stay on this page until the API exists.
  const [added, setAdded] = useState<Dataset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [version, setVersion] = useState('');

  const rows = [...added, ...datasets];
  const close = () => {
    setUploading(false);
    setFile(null);
    setName('');
    setVersion('');
  };
  const upload = () => {
    setAdded([{ id: `new-${added.length}`, name, labelVersion: version, date: new Date().toISOString().slice(0, 10), emails: 0 }, ...added]);
    close();
  };

  return (
    <Screen
      title={t('Conjuntos de datos', 'Datasets')}
      description={t(
        'Correos con la respuesta correcta ya marcada. Un conjunto subido no se edita: una versión nueva es otra carga.',
        'Emails with the right answer already labeled. An uploaded dataset cannot be edited: a new version is another upload.',
      )}
      action={uploading ? undefined : <Button variant="primary" onPress={() => setUploading(true)}>{t('Subir conjunto', 'Upload dataset')}</Button>}
    >
      {uploading && (
        <Card title={t('Subir conjunto', 'Upload dataset')}>
          <Columns min={280}>
            <FileDrop
              onFile={setFile}
              onRemove={() => setFile(null)}
              ready={file ? { name: file.name, detail: `${format.number(file.size)} B` } : undefined}
              labels={{
                idle: t('Arrastre el archivo aquí o elíjalo', 'Drag the file here or choose it'),
                choose: t('Elegir archivo', 'Choose file'),
                over: t('Suelte el archivo', 'Drop the file'),
                again: t('Elegir otro archivo', 'Choose another file'),
                accepts: t('Formato de archivo por definir', 'File format to be defined'),
                remove: t('Quitar archivo', 'Remove file'),
              }}
            />
            <Box display="flex" flexDirection="column" gap={14}>
              <Field label={t('Nombre', 'Name')}>
                <PlainInput value={name} onChange={(event) => setName(event.target.value)} />
              </Field>
              <Field label={t('Versión de etiquetas', 'Label version')}>
                <PlainInput value={version} onChange={(event) => setVersion(event.target.value)} />
              </Field>
              <Box display="flex" gap={8}>
                <Button variant="primary" disabled={!file || !name.trim() || !version.trim()} onPress={upload}>
                  {t('Subir', 'Upload')}
                </Button>
                <Button onPress={close}>{t('Cancelar', 'Cancel')}</Button>
              </Box>
            </Box>
          </Columns>
        </Card>
      )}
      {rows.length === 0 ? (
        <Moment
          variant="first"
          title={t('Suba el', 'Upload the')}
          highlight={t('primer conjunto', 'first dataset')}
          text={t('Con él puede medir el pipeline de producción y compararlo con modelos externos.', 'Use it to measure the production pipeline and compare it with external models.')}
          actionLabel={t('Subir conjunto', 'Upload dataset')}
          onAction={() => setUploading(true)}
        />
      ) : (
        <DataTable<Dataset>
          label={t('Conjuntos de datos', 'Datasets')}
          emptyLabel={t('Sin conjuntos', 'No datasets')}
          minWidth={640}
          rows={rows}
          rowKey={(d) => d.id}
          columns={[
            { id: 'name', header: t('Nombre', 'Name'), width: '32%', render: (d) => d.name },
            { id: 'version', header: t('Versión de etiquetas', 'Label version'), render: (d) => (
              <Box display="flex">
                <Chip mono>{d.labelVersion}</Chip>
              </Box>
            ) },
            { id: 'date', header: t('Fecha', 'Date'), render: (d) => format.date(d.date) },
            { id: 'emails', header: t('Correos', 'Emails'), align: 'right', render: (d) => (d.emails ? format.number(d.emails) : '—') },
            { id: 'runs', header: t('Ejecuciones', 'Runs'), align: 'right', render: (d) => format.number(runs.filter((r) => r.datasetId === d.id).length) },
            {
              id: 'action',
              header: '',
              render: () => (
                <Button size="sm" onPress={() => router.push('/dashboard/runs/')}>
                  {t('Ejecutar', 'Run')}
                </Button>
              ),
            },
          ]}
        />
      )}
    </Screen>
  );
}
