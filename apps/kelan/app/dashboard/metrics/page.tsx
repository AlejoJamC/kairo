import { MetricsScreen } from '@/components/screens/MetricsScreen';
import { getAccounts, getMetrics } from '@/lib/data';

export default async function Page() {
  const [metrics, data] = await Promise.all([getMetrics(), getAccounts()]);
  return <MetricsScreen metrics={metrics} accounts={data.accounts} />;
}
