import * as React from "react";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render-with-providers";

const getCurrentAccount = vi.fn();
const updateAccountTicketPrefix = vi.fn();
const session = {
  profile: { id: "u1", company_name: "Acme" },
  accountId: "acc-1",
  userRole: "owner",
  refreshProfile: vi.fn(async () => {}),
  user: { id: "u1" },
  accountRevision: 0,
};

vi.mock("@kairo/client-core/auth", () => ({ useAuth: () => session }));
vi.mock("@kairo/client-core/queries", () => ({ updateProfileName: vi.fn() }));
vi.mock("@kairo/client-core/hooks/use-account-members", () => ({ useAccountMembers: () => ({ members: [], loading: false }) }));
vi.mock("@kairo/client-core/endpoints", () => ({
  getCurrentAccount: () => getCurrentAccount(),
  updateAccountBusinessContext: vi.fn(),
  updateAccountTicketPrefix: (...args: unknown[]) => updateAccountTicketPrefix(...args),
  getOperationalSlaConfig: vi.fn(),
  saveOperationalSlaConfig: vi.fn(),
  listChannels: vi.fn(),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

import { ProfileSettings } from "./profile-settings";

const account = (industry: string | null, ticket_prefix = "") => ({ ok: true, json: async () => ({ id: "acc-1", industry, business_context: null, ticket_prefix }) });

beforeEach(() => {
  getCurrentAccount.mockReset();
  updateAccountTicketPrefix.mockReset();
  session.refreshProfile.mockClear();
  session.accountRevision = 0;
});

describe("ProfileSettings workspace", () => {
  it("reads the account again when the session rewrote it, without leaving the view", async () => {
    getCurrentAccount.mockResolvedValueOnce(account(null)).mockResolvedValue(account("other"));
    const { rerender } = renderWithProviders(<ProfileSettings onViewChange={() => {}} />);
    await waitFor(() => expect(getCurrentAccount).toHaveBeenCalledTimes(1));
    const select = (await screen.findByLabelText("dashboard:settings.workspace.industryLabel")) as HTMLSelectElement;
    expect(select.value).toBe("");

    session.accountRevision = 1;
    rerender(<ProfileSettings onViewChange={() => {}} />);

    await waitFor(() => expect(getCurrentAccount).toHaveBeenCalledTimes(2));
    await waitFor(() => expect((screen.getByLabelText("dashboard:settings.workspace.industryLabel") as HTMLSelectElement).value).toBe("other"));
  });

  it("asks, in red, to complete the ticket prefix while the account has none", async () => {
    getCurrentAccount.mockResolvedValue(account(null, ""));
    renderWithProviders(<ProfileSettings onViewChange={() => {}} />);
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe("dashboard:settings.workspace.ticketPrefixMissing");
  });

  it("shows no warning once the account has a prefix", async () => {
    getCurrentAccount.mockResolvedValue(account(null, "ACM"));
    renderWithProviders(<ProfileSettings onViewChange={() => {}} />);
    const field = (await screen.findByLabelText("dashboard:settings.workspace.ticketPrefixLabel")) as HTMLInputElement;
    await waitFor(() => expect(field.value).toBe("ACM"));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("keeps letters only, as typed, saves the prefix and refreshes the session", async () => {
    getCurrentAccount.mockResolvedValue(account(null, ""));
    updateAccountTicketPrefix.mockResolvedValue({ ok: true, json: async () => ({ ticket_prefix: "zeTas" }) });
    renderWithProviders(<ProfileSettings onViewChange={() => {}} />);
    const field = (await screen.findByLabelText("dashboard:settings.workspace.ticketPrefixLabel")) as HTMLInputElement;
    await waitFor(() => expect(field.disabled).toBe(false));

    fireEvent.change(field, { target: { value: "ze-T4as" } });
    expect(field.value).toBe("zeTas");
    fireEvent.click(screen.getByRole("button", { name: "dashboard:settings.saveChanges" }));

    await waitFor(() => expect(updateAccountTicketPrefix).toHaveBeenCalledWith("acc-1", "zeTas"));
    await waitFor(() => expect(session.refreshProfile).toHaveBeenCalled());
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });
});
