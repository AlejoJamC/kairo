import { ConversationsScreen } from '@/components/screens/ConversationsScreen';
import { getAccounts, getTickets } from '@/lib/data';

export default async function Page() {
  const [tickets, data] = await Promise.all([getTickets(), getAccounts()]);
  return <ConversationsScreen tickets={tickets} accounts={data.accounts} />;
}
