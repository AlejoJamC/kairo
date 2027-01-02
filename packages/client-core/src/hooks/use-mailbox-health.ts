import { useEffect } from "react";
import { create } from "zustand";
import { useAuth } from "../auth";
import { getMailboxHealth } from "../endpoints";

export type MailboxHealth =
  | { state: "unknown" }
  | { state: "none" }
  | { state: "connected" }
  | { state: "disconnected"; email: string; lastSyncedAt: string | null };

const REFRESH_MS = 5 * 60 * 1000;
const UNKNOWN: MailboxHealth = { state: "unknown" };

const useMailbox = create<{ accountId: string | null; at: number; health: MailboxHealth }>(() => ({ accountId: null, at: 0, health: UNKNOWN }));

async function refresh(accountId: string): Promise<void> {
  const current = useMailbox.getState();
  if (current.accountId === accountId && Date.now() - current.at < REFRESH_MS - 1000) return;
  useMailbox.setState({ accountId, at: Date.now(), ...(current.accountId === accountId ? {} : { health: UNKNOWN }) });
  try {
    const response = await getMailboxHealth(accountId);
    if (!response.ok) return;
    const health = (await response.json()) as MailboxHealth;
    if (health.state && useMailbox.getState().accountId === accountId) useMailbox.setState({ health });
  } catch { /* what was last known stays */ }
}

/** The state of the account's mailbox, shared by every view that shows it. */
export function useMailboxHealth(): MailboxHealth {
  const { accountId } = useAuth();
  const health = useMailbox((state) => (state.accountId === accountId ? state.health : UNKNOWN));
  useEffect(() => {
    if (!accountId) return;
    void refresh(accountId);
    const timer = setInterval(() => void refresh(accountId), REFRESH_MS);
    return () => clearInterval(timer);
  }, [accountId]);
  return health;
}
