import { DatasetsScreen } from '@/components/screens/DatasetsScreen';
import { getDatasets, getRuns } from '@/lib/data';

export default async function Page() {
  const [datasets, { runs }] = await Promise.all([getDatasets(), getRuns()]);
  return <DatasetsScreen datasets={datasets} runs={runs} />;
}
