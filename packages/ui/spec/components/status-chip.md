# status-chip

## Purpose

Shows and changes the ticket status.

## Variants

- Chip with a 7px dot, the name in `text.primary` 500 and a chevron. Opens the status menu.
- Menu: 236px popover, one item per status with its dot, name and key when it has one; the current one `.on`: Open `status.open` · Assigned to you `color.accent-indigo` · Acknowledged `accent.default` (A) · Awaiting reply `status.awaiting_customer` · Resolved `status.resolved` (R).
- Read only: chip with a lock and "Read only" for tickets in a final status (resolved, ai_resolved, closed).

## States

- **default**: As described in Variants.
- **hover**: `border.strong`.
- **active**: Menu open, `aria-expanded="true"`.
- **disabled**: In Resolved the menu does not open.
- **loading**: The chip shows the new value at once.
- **error**: It returns to the previous value: "The status could not be changed. It is still Open."

## Accessibility

- `<button aria-haspopup="menu">` named "Status: Open"; the dot is decorative. `role="menu"` with `menuitemradio` and `aria-checked`.
- ↑ ↓ move through the menu, ↵ chooses and esc closes it. A and R work without opening it.

## Domain value

TicketStatus values outside the menu (ai_resolved, escalated, reopened, closed) keep their color from the `status` scale.

## Platforms

- **web**: Triage app in the browser. Below 720px it is 44px high and the menu is a bottom sheet. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
