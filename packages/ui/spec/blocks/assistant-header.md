# assistant-header

## Purpose

Bar of the Assistant tab, between tabs and the conversation: says which context Kairo answers with and opens the conversations of the ticket.

## Variants

- Bar: 44px, padding 0 10px 0 12px, 4px gap, `border.default` bottom border; it does not scroll with the conversation.
  - Context (`.qbtn`, 7px gap, padding 0 8px, shrinks): "Context" in `text.primary` · summary in mono 11px `text.tertiary` with ellipsis ("KAI-1247 · 4 sources": the ticket and how many sources are on) · 11px chevron in `text.tertiary` that rotates 180° when open. Opens and closes context-sources.
  - Flexible space.
  - Previous conversations (`.ibtn`, 15px history icon).
  - New conversation (`.ibtn`, 15px plus icon).

## States

- **default**: Context closed.
- **hover**: As button.
- **active**: Context open: chevron rotated and context-sources below the bar.
- **disabled**: Not designed (no ticket open).
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Context carries `aria-expanded` and `aria-controls` to context-sources.
- Both icon buttons carry `aria-label` and a tooltip: "Previous conversations", "New conversation".

## Domain value

The agent sees which ticket and how many sources Kairo answers with. What Previous conversations shows when opened is not designed.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width.
