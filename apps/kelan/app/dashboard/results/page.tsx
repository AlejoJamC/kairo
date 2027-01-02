import { ResultsScreen } from '@/components/screens/ResultsScreen';
import { getDatasets, getRuns } from '@/lib/data';

export default async function Page() {
  const [datasets, data] = await Promise.all([getDatasets(), getRuns()]);
  return <ResultsScreen datasets={datasets} data={data} />;
}
