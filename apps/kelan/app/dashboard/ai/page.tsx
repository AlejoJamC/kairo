import { AiScreen } from '@/components/screens/AiScreen';
import { getAiStats } from '@/lib/data';

export default async function Page() {
  return <AiScreen data={await getAiStats()} />;
}
