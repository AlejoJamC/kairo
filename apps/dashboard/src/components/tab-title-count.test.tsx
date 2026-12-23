import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const setCount = vi.fn();
let emit: (rows: { read_at: string | null }[]) => void = () => {};
const unsubscribe = vi.fn();
vi.mock("@kairo/client-core/config", () => ({ getPlatform: () => ({ tabTitle: { setCount } }) }));
vi.mock("@/lib/notification-feed", () => ({
  subscribeNotifications: (listener: typeof emit) => {
    emit = listener;
    return unsubscribe;
  },
}));

import { TabTitleCount } from "./tab-title-count";

describe("TabTitleCount", () => {
  it("passes the unread count and clears it on leaving", () => {
    const view = render(<TabTitleCount />);
    emit([{ read_at: null }, { read_at: "2026-01-01" }, { read_at: null }]);
    expect(setCount).toHaveBeenLastCalledWith(2);
    view.unmount();
    expect(unsubscribe).toHaveBeenCalled();
    expect(setCount).toHaveBeenLastCalledWith(0);
  });
});
