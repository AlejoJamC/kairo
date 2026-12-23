# conversation-list

## Purpose

Previous conversations with Kairo on this ticket. Opens from the clock of assistant-header.

## Variants

- 300px popover: "Previous conversations" and 44px rows with the first question (12.5px/500, ellipsis) and, below, who and when ("You · today 09:20"). Newest first.

## States

- **default**: As described in Variants.
- **hover**: Row on `surface.hover`.
- **active**: Choosing one opens it in the panel and closes the list.
- **disabled**: Without a ticket open, the clock is at .6.
- **loading**: Skeleton rows. Empty: "There are no conversations on this ticket yet."
- **error**: "They could not be loaded." with Retry.

## Accessibility

- `role="dialog"` with `aria-label`. esc closes it and returns focus to the clock.

## Domain value

A teammate picks up what was already asked about an Acme ticket.

## Platforms

- **web**: Triage app in the browser. Below 720px the rows are 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
