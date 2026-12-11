import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const session = { ticketPrefix: "ACM" };
vi.mock("../auth", () => ({ useAuth: () => session }));

import { useFormatTicketId } from "./use-ticket-id";

describe("useFormatTicketId", () => {
  it("writes the id with the prefix of the account in session", () => {
    session.ticketPrefix = "ACM";
    const { result } = renderHook(() => useFormatTicketId());
    expect(result.current(453)).toBe("ACM-453");
  });

  it("shows the number alone while the account has no prefix", () => {
    session.ticketPrefix = "";
    const { result } = renderHook(() => useFormatTicketId());
    expect(result.current(453)).toBe("453");
  });
});
