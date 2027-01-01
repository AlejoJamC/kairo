import { cookies } from 'next/headers';
import type { Lang } from '@/lib/format';

export type Preferences = { lang: Lang; railCollapsed: boolean; panelWidth: number };

/** What the person chose last, read on the server so the first paint is right. Spanish unless English was chosen. */
export async function readPreferences(): Promise<Preferences> {
  const store = await cookies();
  const width = Number(store.get('kelan_panel')?.value);
  return {
    lang: store.get('kelan_lang')?.value === 'en' ? 'en' : 'es',
    railCollapsed: store.get('kelan_rail')?.value === '1',
    panelWidth: width >= 320 && width <= 520 ? width : 344,
  };
}
