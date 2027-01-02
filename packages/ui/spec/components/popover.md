# popover

## Purpose

Floating surface for menus and small anchored dialogs; the base of every menu of the app.

## Variants

- Popover (`.pop`): `surface.panel`, `border.default`, radius card, `shadow.pop`, absolutely positioned. It closes when the palette opens. Layer `z.menu`. Padding 6px; rows are menu items (see menu); sections with a `label` header and `border.default` dividers; the destructive action last, in `color.bad-ink`, after a divider.
- Uses, each defined in its own spec:
  - Status menu, 236px: status-chip.
  - Priority menu, 252px: ticket-heading.
  - Correct the classification, 320px: reclassify-popover.
  - Activity, 380px: notification-row.
  - Account, 272px: account-menu.
  - Mention, 320px: mention-menu.
  - Person options, 200px: member-row.
  - Ways to send, 268px: button (split send).
  - Language, 180px, to the right of the bar: sidebar.
  - Sections of a module, 216px, to the right of the bar: sidebar by modules.
  - Quick reply, 340px: composer.
  - Previous conversations, 300px: conversation-list.
  - Source preview, 300px: citation.

## States

- **default**: Closed; the trigger carries `aria-expanded="false"`.
- **hover**: Menu item takes `surface.hover` with `text.primary`.
- **active**: Open; the current option `.on` and the keyboard-highlighted one `.hl`.
- **disabled**: An unavailable option in `text.tertiary` at opacity 0.6, no hover, `aria-disabled="true"`.
- **loading**: When the content comes from the server, `.shim` skeleton rows in place of the real rows (see loading). Never "Loading…".
- **error**: One row in 12.5px `text.tertiary` with the problem ("Could not be loaded."); the popover does not close by itself.

## Accessibility

- Menus: `role="menu"` with `menuitem` (or `menuitemradio` with `aria-checked` when there is a current option). Anchored dialogs: `role="dialog"` with `aria-label` or `aria-labelledby`.
- The trigger carries `aria-haspopup` and `aria-expanded`. On open, focus goes to the current or first option; ↑ ↓ move, ↵ chooses, esc or an outside click closes it and returns focus to the trigger.
- Only one popover is open at a time.

## Domain value

Classification correction lets the agent fix the AI; every correction teaches Triage. Status, priority, account and mentions are changed in place without leaving the ticket.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px the sidebar menus become bottom sheets and rows are 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
