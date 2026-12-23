# assistant-header

## Purpose

Bar of the Assistant tab, between tabs and the conversation: says which context Kairo answers with and opens the conversations of the ticket (conversation-list).

## Variants

- Bar: 44px, padding 0 10px 0 12px, 4px gap, `border.default` bottom border; it does not scroll with the conversation.
  - Context (`.qbtn`, 7px gap, padding 0 8px, shrinks): "Context" in `text.primary` · summary in mono 11px `text.tertiary` with ellipsis ("[ID] · 4 sources": the ticket and how many sources are on) · 11px chevron in `text.tertiary` that rotates 180° when open. Opens and closes context-sources.
  - Flexible space.
  - Previous conversations (`.ibtn`, 15px history icon).
  - New conversation (`.ibtn`, 15px plus icon).
- Icon, history (Previous conversations): `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8M3 3v5h5M12 7v5l3 2"/></svg>`

## States

- **default**: Context closed.
- **hover**: As button.
- **active**: Context open: chevron rotated and context-sources below the bar.
- **disabled**: No ticket open: "no ticket" and the three controls at .6. ask-box stays active.
- **loading**: A `.shim` bar in the source summary.
- **error**: A source failed: the count says so, "3/4 sources". The detail is in context-sources.

## Accessibility

- Context carries `aria-expanded` and `aria-controls` to context-sources.
- Both icon buttons carry `aria-label` and a tooltip: "Previous conversations", "New conversation".

## Domain value

The agent sees which ticket and how many sources Kairo answers with. Previous conversations opens conversation-list.

## Platforms

- **web**: Triage app in the browser. Below 720px, inside the Superpowers sheet with 44px controls. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
