# empty-state

## Purpose

Explains an empty view and the next step.

## Variants

- List empty: text only, 14px/600 title and 12.5/1.5 explanation in `text.tertiary` (max 250px). No icon and no character. The text of each view is in queue-header.
- No selection (ticket pane): 64px kairo-character · "Select a ticket to see its details" 15px/500 · J K "to move through the queue".
- Superpowers tab without a ticket: "No ticket open" and one line per tab: Client "Open one to see who writes." · Notes "Open one to see what your team knows." · Escalate "Open one to escalate it." · Similar "Open one to look for similar cases." · Articles "Open one to see the related articles." Assistant has its own empty state (assistant-turn).
- No results: the filters or the search leave nothing. 14px/600 title with what was being looked for ("No accounts match these filters") and a secondary button "Clear filters". It takes the place of the table; the filters stay in view.
- Pending: dashed `border.strong` container, `radius.card`, padding 56px 24px, centered bracketed text in `text.tertiary` ("[Billing — pending reference]"). Only for sections without a design or without a product decision: Settings › Triage Engine ("[Triage settings — pending reference]"), Billing and API & Webhooks.
- The character goes only in full-panel empty states: never in lists, tables or errors, and never with bad news. An inbox clear or the first entry are not an empty state: they are a moment. Neither is the first use of a page.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: An empty state is never shown while loading: the skeleton goes first.
- **error**: An error is not an empty state: the piece that loads the data says it, with Retry.

## Accessibility

- The character is decorative (`aria-hidden`).
- The title is plain text, not a heading.

## Domain value

Empty inbox, no internal notes yet, no mentions, no clients matching the filters, no knowledge articles yet.

## Platforms

- **web**: Triage app and Kelan in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
