import { RunsScreen } from '@/components/screens/RunsScreen';
import { getDatasets, getRuns } from '@/lib/data';

export default async function Page() {
  const [datasets, data] = await Promise.all([getDatasets(), getRuns()]);
  return <RunsScreen datasets={datasets} data={data} />;
}
