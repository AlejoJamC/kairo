# tabs

## Purpose

Switches panels inside Superpowers, the right panel of a ticket.

## Variants

- Tab list (`.tabs-box` as container, `border.default` bottom border; `role="tablist"`, `aria-label="Superpowers"`). Each tab is `button.tab`, `size.tab` high, 13px/500 in `text.tertiary`; the active one in `text.primary` with a 2px `accent.default` underline.
- Six fixed tabs, in this order, with their key: Client ⌘1 · Assistant ⌘2 · Notes ⌘3 · Escalate ⌘4 · Similar ⌘5 · Articles ⌘6. None is added and they do not scroll. At the end, icon button "Hide Superpowers" ⌘⇧J.
- The shape follows the panel width, not the window. Below 460px: icon on all six and the name only on the active one (2px gap, 34px min width). From 460px: the six names, no icons (16px gap).
- The panel opens at `layout.context` (344px) and resizes with resizer between 320 and 520px.
- Icons: person · kairo-character at 18px · note with a folded corner · arrow · layers · book.
- Content: client-panel · assistant-turn · note-card list · escalate-panel and escalation-status · case-card (case) · case-card (article).
- Notes: a count badge "1" when the ticket has an unread mention; otherwise a mono `.cnt` with the total. Never both. Below 460px, with Notes inactive, the badge sits on the corner of the icon.
- On desktop the tab row is a drag area (see window-chrome); the tabs keep responding to clicks.
- Open decision SP-C: which tab a new person starts on (today, Assistant).

## States

- **default**: Inactive tabs in `text.tertiary`.
- **hover**: `text.primary`; the tooltip shows the name and the key ("Assistant ⌘2").
- **active**: The current tab with the accent underline and `aria-selected="true"`. Opening Notes marks the mention as read. The chosen tab stays when the ticket changes.
- **disabled**: Not applicable: without a ticket the six can be opened and each says that one is missing.
- **loading**: Notes has no counter until there is data.
- **error**: — in place of the counter. Each panel reports its own errors.

## Accessibility

- Each tab carries its full name in `aria-label`, `aria-keyshortcuts` ("Meta+1" to "Meta+6") and a `title` with the key. The counter goes in the name: "Notes, 1 unread mention".
- ⌘1 to ⌘6 work without focus on the tabs. ⌘J opens Assistant and focuses its question field, also with no ticket open. With focus on them, ← → move between tabs.

## Domain value

Everything Kairo and the team know about the ticket, one click away.

## Platforms

- **web**: Triage app in the browser. ⌘ is Ctrl on Windows and Linux. Below 720px: six 52px columns with the icon and a 10.5px name. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
