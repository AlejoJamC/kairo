# queue-header

## Purpose

Header of the queue pane: which view it is, how much it holds and its filters.

## Variants

- Title line (`.qhead`, min height `size.header`): `<h1>` 20px/600 · `.cnt` 12px count · optional action · "Hide ticket list" icon button (⌘⇧F).
- Description (`.qdesc`, optional): 12.5/1.5 in `text.tertiary`.
- Filters (`.qbar`): segmented. Without filters, `.qbar.plain` (10px).
- Per view:
  - Triage: count "shown/open" ("9/9"); action "Classify" with the spark; filters All · P1 · P2 · P3.
  - Awaiting reply: total; "Tickets your team answered and the client has not replied to yet."
  - Resolved: total; "Closed tickets, read only."
  - Escalated: total; "Tickets that were escalated and need priority attention."
  - AI classification: no count; "Confirming or rejecting each proposal teaches Kairo when it can stop asking."; filters To review · Approved by AI.
- Below the filters there can be one queue-notice at a time.
- Open decision WQ-E: Approved by AI as a filter of this view or as a view of its own.
- Open decision WQ-G: fixed queue width or adjustable.
- Empty text per view (empty-state, list variant):
  - Triage: "Inbox clear." / "Nothing left in this view." The ticket pane shows moment.
  - Awaiting reply: "Nobody owes you a reply" / "Once your team answers a ticket, it waits here for the client."
  - Resolved: "No resolved tickets yet" / "The ones you close stay here, read only."
  - Escalated: "Nothing escalated" / "Escalate from a ticket with the E key."
  - To review: "Nothing to review" / "Every AI proposal already has an answer."
  - Approved by AI: "Kairo does not approve anything on its own yet" / "They appear here once a ticket type earns autonomy."
- Icon, ticket list (Hide ticket list; ticket-bar uses it to show the list again): `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h10M4 18h16"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: Only the controls.
- **active**: The current filter carries `.on`. Changing it selects the first row.
- **disabled**: A filter without tickets stays visible and can be chosen, with 0.
- **loading**: "Classify" reads "Classifying…", disabled with `aria-busy`; skeleton rows go at the end of the list. Filter counts arrive with the list.
- **error**: Offline: queue-notice says so. The count shows — when it could not be computed.

## Accessibility

- The title is the `<h1>`. Filters: `role="tablist"`, `role="tab"` and `aria-selected`.
- P and then 0 to 3 changes the Triage filter.

## Domain value

The agent sees how many tickets the current filter shows and asks Kairo to classify the incoming email with one action.

## Platforms

- **web**: Triage app in the browser. Pane of `layout.queue` (356px); 320px from 980 to 1239px; a 356px drawer with scrim from 720 to 979px; full width with a 24px title and a search button below 720px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
