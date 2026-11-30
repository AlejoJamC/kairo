/**
 * The human ticket id: the account's prefix, a hyphen and the ticket's sequential number.
 * An account that has not set its prefix yet shows the number alone.
 */
export function formatTicketId(ticketNumber: number, prefix: string): string {
  return prefix ? `${prefix}-${ticketNumber}` : String(ticketNumber);
}

/** The most letters an account prefix can have. */
export const TICKET_PREFIX_MAX_LENGTH = 5;

/** What the settings save: the letters typed, in the case typed, empty when nothing usable is left. */
export function normalizeTicketPrefix(value: string): string {
  return value.replace(/[^A-Za-z]/g, "").slice(0, TICKET_PREFIX_MAX_LENGTH);
}
