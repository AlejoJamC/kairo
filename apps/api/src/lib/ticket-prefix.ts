import type { SupabaseClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DbClient = SupabaseClient<any>;

/** The account's ticket prefix; empty while the account has not set one or it cannot be read. */
export async function readTicketPrefix(client: DbClient, accountId: string): Promise<string> {
  const { data, error } = await client.from("accounts").select("ticket_prefix").eq("id", accountId).maybeSingle();
  if (error) console.warn("[ticket-prefix] The account prefix could not be read");
  return (data?.ticket_prefix as string | null | undefined) ?? "";
}
