import { SyncScreen } from '@/components/screens/SyncScreen';
import { getAccounts, getChannels } from '@/lib/data';

export default async function Page() {
  const [channels, data] = await Promise.all([getChannels(), getAccounts()]);
  return <SyncScreen channels={channels} data={data} />;
}
