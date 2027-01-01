import { ErrorsScreen } from '@/components/screens/ErrorsScreen';
import { getAccounts, getErrors } from '@/lib/data';

export default async function Page() {
  const [errors, data] = await Promise.all([getErrors(), getAccounts()]);
  return <ErrorsScreen data={errors} accounts={data} />;
}
