import { RunScreen } from '@/components/screens/RunScreen';
import { getDatasets, getRuns } from '@/lib/data';

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const [datasets, data, { id }] = await Promise.all([getDatasets(), getRuns(), searchParams]);
  return <RunScreen datasets={datasets} data={data} id={id} />;
}
