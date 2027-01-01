import { ActivityScreen } from '@/components/screens/ActivityScreen';
import { getAccounts, getChannels } from '@/lib/data';

export default async function Page() {
  const [data, channels] = await Promise.all([getAccounts(), getChannels()]);
  return <ActivityScreen data={data} channels={channels} />;
}
