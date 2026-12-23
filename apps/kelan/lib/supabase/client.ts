'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@kairo/types';
import { env } from '@/env';

/**
 * Browser client — uses the publishable key, subject to RLS.
 * Safe to use in client components. Never receives the secret key.
 */
export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Missing Supabase public configuration');
  }

  return createBrowserClient<Database>(url, key);
}
