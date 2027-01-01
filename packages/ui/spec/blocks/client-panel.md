# client-panel

## Purpose

"Client" tab of Superpowers: who writes, what the client directory holds about them and their other tickets. Whoever writes can be a company or a person without a plan: the panel works in both cases.

## Variants

- Column with an 18px gap and 18px padding.
- Header (`.chead`, 12px gap): soft 38px avatar with the initials · column with the name 14px/600 with ellipsis plus the draft-client badge (`.tag.draft`) when the client was detected automatically, and the mono 11.5px email in `text.tertiary` with ellipsis · icon button "Open in Clients".
- Draft notice (`.cdraft`, draft clients only, on `notes.background`): "Kairo created this client from the email. Confirm that the details are right." · "Confirm" · "Edit" · "Not a client".
- Account: `label` header "ACCOUNT" and the prop-row entries of the client directory (`clients` in `supabase/schema.sql`), in this order: Identification (mono) · Phone (mono) · Plan (20px chip; "No plan" in `text.tertiary` when there is none) · Contract SLA level (20px chip; — when none) · Authorized emails (mono 11.5px, one per line) · Contact people (name and role, one per line) · Tickets (mono count as `.lnk`, opens Clients filtered by this client) · Out of SLA ("N of M tickets past their SLA" in 12.5px; `color.bad-ink` when N > 0). What has no data takes no row: it goes together in one final line, 12px `text.tertiary`: "No data yet: identification, phone, contract SLA."
- There is no MRR, CSAT, NPS or "Since": they do not exist in the data model.
- Two SLAs, two pieces: the contract SLA of the client lives here, in the directory. The SLA by ticket priority is set in Settings › SLA by priority and shown in ticket-heading (sla-indicator). They are kept apart on purpose and never mixed in one piece.
- Other tickets (when there are any): `label` header "OTHER TICKETS" and one compact source-list row per ticket of the same client, without the current one.
- Similar tickets (when there are any): open tickets about the same issue, as similar-ticket rows of source-list. Similar resolved cases go in the Similar tab (case-card).
- Sections without rows are not shown: there is never a header without content.
- Confirmed client: no draft badge and no notice. Draft client: both. Person without a plan: Plan "No plan"; the other rows show what there is. New client: "This is their first message. Kairo keeps their details from this ticket on."
- In the Clients page the same record sits inside a detail-panel, next to data-table, with "See their tickets" and "Edit".
- Open decision SP-E: where the open tickets about the same issue go.
- Open decision SP-F: actions or only a notice on a draft client.

## States

- **default**: As described in Variants.
- **hover**: source-list rows and the `.lnk` count (underlined).
- **active**: Opening a row selects that ticket in its queue and refreshes this panel.
- **disabled**: Not applicable.
- **loading**: Header with a 38px circle and two `.shim` bars (12px at 60%, 10px at 40%); prop-row values show a `.shim` of 10px at 40%.
- **error**: "Client data could not be loaded." · "The ticket is complete on the left." · Retry. The header stays.

## Accessibility

- The panel is a `tabpanel` named "Client"; each section header is a heading.
- Each ticket row is a `<button>` with `aria-label` "[ID] [subject], [location]". The avatar is decorative.
- The draft badge is text; the `.lnk` count says what it opens in its `aria-label`.

## Domain value

Example: support@acme.com at Acme, with its plan, contract SLA level, authorized emails and how many earlier tickets went past their SLA.

## Platforms

- **web**: Triage app in the browser. From 720 to 1239px inside the Superpowers drawer; below 720px in its sheet. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
