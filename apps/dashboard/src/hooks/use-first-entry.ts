// The first entry to the inbox: until the first ticket is opened, the ticket
// pane presents the ordered inbox and Superpowers the first tasks. Whether it
// already happened, and whether the guide was hidden, is kept on this device.

import { useCallback, useEffect, useState } from "react";
import { getPlatform } from "@kairo/client-core/config";
import { fetchFirstEntryFacts, type FirstEntryFacts } from "@kairo/client-core/queries";
import { useTriageStore } from "@kairo/client-core/stores/triage-store";

const openedKey = (accountId: string) => `kairo-first-entry-opened:${accountId}`;
const hiddenKey = (accountId: string) => `kairo-first-entry-guide-hidden:${accountId}`;

export function useFirstEntry(accountId: string | null) {
  const selectedTicketId = useTriageStore((state) => state.selectedTicketId);
  const [facts, setFacts] = useState<FirstEntryFacts | null>(null);
  const [guideHidden, setGuideHidden] = useState(false);

  /** Reads whether this is the first entry; true when it is. */
  const check = useCallback(async (ticketCount: number) => {
    if (!accountId || ticketCount === 0 || getPlatform().storage.getItem(openedKey(accountId)) === "true") return false;
    const found = await fetchFirstEntryFacts(accountId).catch(() => null);
    // Somebody already answering tickets is past the first entry, on any device.
    if (!found || found.answered > 0) return false;
    setGuideHidden(getPlatform().storage.getItem(hiddenKey(accountId)) === "true");
    setFacts(found);
    return true;
  }, [accountId]);

  useEffect(() => {
    if (accountId && facts && selectedTicketId !== null) getPlatform().storage.setItem(openedKey(accountId), "true");
  }, [accountId, facts, selectedTicketId]);

  // Opening a ticket ends it; going back to no selection does not bring it back.
  const [ended, setEnded] = useState(false);
  if (facts && selectedTicketId !== null && !ended) setEnded(true);

  const hideGuide = useCallback(() => {
    if (accountId) getPlatform().storage.setItem(hiddenKey(accountId), "true");
    setGuideHidden(true);
  }, [accountId]);

  return { facts: ended || selectedTicketId !== null ? null : facts, guideHidden, hideGuide, check };
}
