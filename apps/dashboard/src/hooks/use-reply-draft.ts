// The reply Kairo already drafted for the open ticket, until it is inserted or
// dismissed. It is offered, never sent.

import { useEffect, useState } from "react";
import { fetchPendingReplyDraft, type PendingReplyDraft } from "@kairo/client-core/queries";

/** Drafts put aside in this session. */
const dismissed = new Set<string>();

export function useReplyDraft(ticketId: string | null) {
  const [found, setFound] = useState<{ ticketId: string; draft: PendingReplyDraft | null } | null>(null);
  const [, setDismissals] = useState(0);

  useEffect(() => {
    if (!ticketId) return;
    let cancelled = false;
    fetchPendingReplyDraft(ticketId)
      .then((draft) => { if (!cancelled) setFound({ ticketId, draft }); })
      .catch(() => {}); // the notice is left out
    return () => { cancelled = true; };
  }, [ticketId]);

  const draft = found && found.ticketId === ticketId ? found.draft : null;
  return {
    draft: draft && !dismissed.has(draft.id) ? draft : null,
    dismiss: () => {
      if (draft) dismissed.add(draft.id);
      setDismissals((count) => count + 1);
    },
  };
}
