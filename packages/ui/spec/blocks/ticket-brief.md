# ticket-brief

## Purpose

Summary Kairo prepares when the ticket opens: who writes, what is happening and why it matters, with the source of each fact.

## Variants

- Full (ticket opened, no conversation yet): an AI turn of assistant-turn (26px avatar with the character + column, 10px gap).
  - Header (20px): "Ticket summary" 13px/600 · when it was made in mono 10.5px `text.tertiary` ("on open · 09:42") · `.ibtn.sm` Regenerate.
  - Paragraph in rich-text (13/1.6, `text.secondary`): who the customer is (their plan, if they have one: it can be a person without a plan) and the problem, with bold on the key facts and code on IDs.
  - Bullets of rich-text (4px gap), each with a bold label and its citation at the end: Urgency · Policy · Precedent. Only the bullets that have a source.
- Collapsed (`.pin`, once there is conversation): 36px row at the top of the conversation, `surface.sunken`, `border.default`, `radius.field`, padding 0 10px, 8px gap, 12.5px `text.secondary`: 11px spark · "Summary" 500 in `text.primary` · one line with the essentials and ellipsis ("Duplicate charge · books close today") · chevron. Opening it shows the full summary in place.

## States

- **default**: Full without conversation; collapsed with conversation.
- **hover**: `.pin` takes `border.strong` and `text.primary`.
- **active**: Collapsed and opened.
- **disabled**: Regenerate at .6 while Kairo answers.
- **loading**: The title is there and the text is five `.shim` bars, shown when it takes more than 300ms; collapsed, one bar. Message under 20 words: "The message is too short to summarise. Read it in full in the ticket."
- **error**: "The summary could not be prepared" · "The ticket is complete on the left; you can reply without it." · Retry. Collapsed: "Summary not available".

## Accessibility

- `.pin` is a `<button>` with `aria-expanded` and the title "See the full summary".
- Regenerate carries `aria-label` "Regenerate summary".

## Domain value

Generated when the ticket opens and can be regenerated. Each bullet carries its citation. Once there is conversation it collapses at the top instead of disappearing.

## Platforms

- **web**: Triage app in the browser. Below 1240px the collapsed summary goes inside the ticket and opens Superpowers; below 720px the full summary is in the Superpowers sheet. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
