# ticket-brief

## Purpose

Summary Kairo prepares when the ticket opens: who writes, what is happening and why it matters, with the source of each fact.

## Variants

- Full (ticket opened, no conversation yet): an AI turn of assistant-turn (24px avatar + column, 10px gap).
  - Header (20px): "Ticket summary" 13px/600 · when it was made in mono 10.5px `text.tertiary` ("on open · 09:42") · `.ibtn.sm` Regenerate.
  - Paragraph in rich-text (13/1.6, `text.secondary`): who the customer is (their plan, if they have one: it can be a person without a plan) and the problem, with bold on the key facts and code on IDs.
  - Bullets of rich-text (4px gap), each with a bold label and its citation at the end: Urgency · Policy · Precedent. Only the bullets that have a source.
- Collapsed (`.pin`, once there is conversation): 36px row at the top of the conversation, `surface.sunken`, `border.default`, `radius.field`, padding 0 10px, 8px gap, 12.5px `text.secondary`: 11px spark · "Summary" 500 in `text.primary` · one line with the essentials and ellipsis ("Duplicate $199 charge · accounting close tomorrow") · chevron. Opening it shows the full summary in place.

## States

- **default**: Full without conversation; collapsed with conversation.
- **hover**: `.pin` takes `border.strong` and `text.primary`.
- **active**: Collapsed and opened.
- **disabled**: Not applicable.
- **loading**: Not designed.
- **error**: Not designed.

## Accessibility

- `.pin` is a `<button>` with `aria-expanded` and the title "Show the full summary".
- Regenerate carries `aria-label` "Regenerate summary".

## Domain value

Generated when the ticket opens and can be regenerated. Each bullet carries its citation. Once there is conversation it collapses at the top instead of disappearing.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
