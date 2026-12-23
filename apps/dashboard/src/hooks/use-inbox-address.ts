import { useEffect, useState } from "react";
import { useAuth } from "@kairo/client-core/auth";
import { listChannels } from "@kairo/client-core/endpoints";

/** The address of the connected inbox: null without one, undefined while it loads. */
export function useInboxAddress(): string | null | undefined {
  const { accountId } = useAuth();
  const [address, setAddress] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    if (!accountId) return;
    let cancelled = false;
    listChannels(accountId)
      .then((res) => (res.ok ? res.json() : { channels: [] }))
      .then((body: { channels?: { email_address: string; is_active: boolean }[] }) => {
        if (!cancelled) setAddress(body.channels?.find((channel) => channel.is_active)?.email_address ?? null);
      })
      .catch(() => { if (!cancelled) setAddress(null); });
    return () => { cancelled = true; };
  }, [accountId]);
  return address;
}
