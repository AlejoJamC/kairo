import { IntegrationsScreen } from '@/components/screens/IntegrationsScreen';
import { getAccounts, getChannels } from '@/lib/data';

export default async function Page() {
  const [channels, data] = await Promise.all([getChannels(), getAccounts()]);
  return <IntegrationsScreen channels={channels} data={data} />;
}
