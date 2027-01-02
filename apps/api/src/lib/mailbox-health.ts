import { GmailReconnectRequired } from "./gmail-reconnect.js";
import type { supabase } from "./supabase.js";

export type MailboxHealth =
  | { state: "none" }
  | { state: "connected" }
  | { state: "disconnected"; email: string; lastSyncedAt: string | null };

export interface MailboxHealthDeps {
  db?: typeof supabase;
  freshToken?: (accountId: string) => Promise<string>;
}

/** Whether the account's mailbox can still be read. Only a refused grant counts as disconnected. */
export async function mailboxHealth(accountId: string, deps: MailboxHealthDeps = {}): Promise<MailboxHealth> {
  const db = deps.db ?? (await import("./supabase.js")).supabase;
  const { data, error } = await db
    .from("channel_integrations")
    .select("external_account_id, last_synced_at")
    .eq("account_id", accountId)
    .eq("provider", "gmail")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Mailbox lookup failed");
  if (!data) return { state: "none" };
  const freshToken = deps.freshToken ?? (await import("./gmail-token.js")).getFreshGmailToken;
  try {
    await freshToken(accountId);
  } catch (err) {
    if (err instanceof GmailReconnectRequired) return { state: "disconnected", email: data.external_account_id, lastSyncedAt: data.last_synced_at };
  }
  return { state: "connected" };
}
