'use server';

import { cookies } from 'next/headers';

const NAMES = ['kelan_lang', 'kelan_rail', 'kelan_panel'] as const;

export async function savePreference(name: (typeof NAMES)[number], value: string): Promise<void> {
  if (!NAMES.includes(name)) return;
  (await cookies()).set(name, value.slice(0, 8), { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
}
