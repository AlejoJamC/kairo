import { TicketsScreen } from '@/components/screens/TicketsScreen';
import { getAccounts, getTickets } from '@/lib/data';

export default async function Page() {
  const [tickets, data] = await Promise.all([getTickets(), getAccounts()]);
  return <TicketsScreen tickets={tickets} accounts={data.accounts} />;
}
