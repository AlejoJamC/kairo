import { OnboardingScreen } from '@/components/screens/OnboardingScreen';
import { getAccounts } from '@/lib/data';

export default async function Page() {
  return <OnboardingScreen data={await getAccounts()} />;
}
