import { describe, expect, it } from 'bun:test';
import { formatTicketId, normalizeTicketPrefix, TICKET_PREFIX_MAX_LENGTH } from './ticket-id';

describe('formatTicketId', () => {
  it('joins the account prefix, a hyphen and the sequential number', () => {
    expect(formatTicketId(453, 'ACM')).toBe('ACM-453');
    expect(formatTicketId(6, 'ZETAS')).toBe('ZETAS-6');
  });

  it('shows the number alone while the account has not set a prefix', () => {
    expect(formatTicketId(12, '')).toBe('12');
  });
});

describe('normalizeTicketPrefix', () => {
  it('keeps the letters typed, in the case typed', () => {
    expect(normalizeTicketPrefix(' ac-Me ')).toBe('acMe');
    expect(normalizeTicketPrefix('a1B2c3')).toBe('aBc');
    expect(normalizeTicketPrefix('ACM')).toBe('ACM');
  });

  it('never exceeds the maximum length and can end empty', () => {
    expect(normalizeTicketPrefix('abcdefgh')).toHaveLength(TICKET_PREFIX_MAX_LENGTH);
    expect(normalizeTicketPrefix('123 -')).toBe('');
  });
});
