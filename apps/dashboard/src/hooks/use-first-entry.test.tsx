import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const facts = { emailsRead: 30, answered: 0, confirmations: 0 };
const fetchFirstEntryFacts = vi.fn();
const store = new Map<string, string>();
const triage = { selectedTicketId: null as string | null };

vi.mock("@kairo/client-core/queries", () => ({ fetchFirstEntryFacts: (id: string) => fetchFirstEntryFacts(id) }));
vi.mock("@kairo/client-core/config", () => ({ getPlatform: () => ({ storage: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value) } }) }));
vi.mock("@kairo/client-core/stores/triage-store", () => ({ useTriageStore: (select: (state: typeof triage) => unknown) => select(triage) }));

import { useFirstEntry } from "./use-first-entry";

beforeEach(() => {
  store.clear();
  triage.selectedTicketId = null;
  fetchFirstEntryFacts.mockReset().mockResolvedValue(facts);
});

describe("useFirstEntry", () => {
  it("lasts until a ticket is opened and does not come back", async () => {
    const { result, rerender } = renderHook(() => useFirstEntry("acct-1"));
    await act(async () => { expect(await result.current.check(9)).toBe(true); });
    expect(result.current.facts).toEqual(facts);

    triage.selectedTicketId = "t-1";
    rerender();
    expect(result.current.facts).toBeNull();
    triage.selectedTicketId = null;
    rerender();
    expect(result.current.facts).toBeNull();
    await act(async () => { expect(await result.current.check(9)).toBe(false); });
  });

  it("is not the first entry without tickets or once somebody has answered one", async () => {
    const { result } = renderHook(() => useFirstEntry("acct-1"));
    await act(async () => { expect(await result.current.check(0)).toBe(false); });
    fetchFirstEntryFacts.mockResolvedValue({ ...facts, answered: 2 });
    await act(async () => { expect(await result.current.check(9)).toBe(false); });
    expect(result.current.facts).toBeNull();
  });

  it("remembers that the guide was hidden", async () => {
    const first = renderHook(() => useFirstEntry("acct-1"));
    act(() => first.result.current.hideGuide());
    const { result } = renderHook(() => useFirstEntry("acct-1"));
    await act(async () => { await result.current.check(9); });
    expect(result.current.guideHidden).toBe(true);
  });
});
