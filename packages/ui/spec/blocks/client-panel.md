# client-panel

## Purpose

"Client" tab of the context panel: who writes, what the client directory holds about them and their other tickets. Whoever writes can be a company or a person without a plan: the panel works in both cases.

## Variants

- Column with an 18px gap and 18px padding.
- Header (`.chead`, 12px gap): soft 38px avatar with the initials · column with the name 14px/600 with ellipsis plus the draft-client badge (`.tag.draft`) when the client was detected automatically, and the mono 11.5px email in `text.tertiary` with ellipsis.
- Draft notice (draft clients only): internal callout with the info icon in `notes.label`: "Draft detected automatically. Confirm, reject and edit actions will be available soon."
- Account: `label` header "ACCOUNT" and the prop-row entries of the client directory (`clients` in `supabase/schema.sql`), in this order: Identification (mono) · Phone (mono) · Plan (20px chip; "Sin plan" in `text.tertiary` when there is none) · Contract SLA level (20px chip; — when none) · Authorized emails (mono 11.5px, one per line) · Contact people (name and role, one per line) · Tickets (mono count as `.lnk`, opens Clients filtered by this client) · Out of SLA ("N de M tickets con ANS incumplido" in 12.5px; `color.bad-ink` when N > 0). No value: —.
- There is no MRR, CSAT, NPS or "Since": they do not exist in the data model.
- Two SLAs, two pieces: the contract SLA of the client lives here, in the directory. The SLA by ticket priority is set in Settings › SLA by priority and shown in ticket-heading (sla-indicator). They are kept apart on purpose and never mixed in one piece.
- Other tickets (when there are any): `label` header "OTHER TICKETS" and one compact source-list row per ticket of the same client, without the current one.
- Similar tickets (when there are any): `label` header "SIMILAR TICKETS" and one similar-ticket row of source-list.
- Sections without rows are not shown: there is never a header without content.
- Confirmed client: no draft badge and no notice. Draft client: both. Person without a plan: Plan "Sin plan" and Contract SLA level —; the other rows show what there is. No client data: only the header with the ticket sender and "Client data unavailable." in 13px `text.tertiary`.

## States

- **default**: As described in Variants.
- **hover**: source-list rows and the `.lnk` count (underlined).
- **active**: Opening a row selects that ticket in its queue and refreshes this panel.
- **disabled**: Not applicable.
- **loading**: Header with a 38px circle and two `.shim` bars (12px at 60%, 10px at 40%); prop-row values show a `.shim` of 10px at 40%.
- **error**: If the account does not load, "The client data could not be loaded." in 13px `text.tertiary` takes its place; the header keeps the ticket data.

## Accessibility

- The panel is a `tabpanel` named "Client"; each section header is a heading.
- The draft badge is text; the `.lnk` count says what it opens in its `aria-label`.

## Domain value

Example: support@acme.com at Acme, with its plan, contract SLA level, authorized emails and how many earlier tickets went past their SLA.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
