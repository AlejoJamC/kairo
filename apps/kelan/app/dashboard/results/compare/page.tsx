import { CompareScreen } from '@/components/screens/CompareScreen';
import { getDatasets, getRuns } from '@/lib/data';

export default async function Page({ searchParams }: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const [datasets, data, { a, b }] = await Promise.all([getDatasets(), getRuns(), searchParams]);
  return <CompareScreen datasets={datasets} data={data} a={a} b={b} />;
}
