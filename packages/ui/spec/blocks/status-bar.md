# status-bar

## Purpose

Fixed bar at the foot of the app: the shortcuts of the current view and the connected inbox.

## Variants

- Bar (`.statusbar`): `size.statusbar`, padding 0 16px, 16px gap (5px inside each shortcut), 11.5px in `text.tertiary`, single line, directly on the gray floor of the dashboard: no background of its own and no border. Left to right:
  - View group: J K navigate in every queue view; A acknowledge · R resolve · E escalate · N internal note · ⌘1–6 Superpowers only with an editable ticket open.
  - Separator: 1×14px in `border.strong`, 12px on each side, only when the view group is shown.
  - Fixed group: ⌘K commands · ⌘/ all commands (opens command-palette in the Commands scope).
  - Flexible space, at least 16px.
  - State (`.sb-state`): the connected inbox in mono with a fixed 6px `color.ok` dot ("support@acme.com").
- A shortcut is listed only while its command is offered. With the keyboard commands switched off the bar keeps only the state. In maintenance the bar is not shown.
- Page views (Clients, Knowledge, Settings): only the fixed group and the state.
- When space is short, whole shortcuts of the view group drop out, last to first. The fixed group and the state are never cut.

## States

- **default**: As described in Variants.
- **hover**: Not applicable: shortcuts are text, not buttons.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable: queue-header says that Kairo is classifying.
- **error**: Without connection to the inbox, the dot turns `color.bad` and the text reads "offline". The detail and Reconnect go in queue-notice.

## Accessibility

- `<footer>` with `aria-label`. Shortcuts are informative text with `<kbd>`; the separator and the dot are `aria-hidden`; the state is text. `text.tertiary` on `surface.sidebar` is 4.86:1.

## Domain value

Shows which inbox Acme Support is working on and the shortcuts that apply in the current view.

## Platforms

- **web**: Triage app in the browser. Hidden below 720px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component; ⌘ is Ctrl on Windows and Linux.
- **mobile**: Not designed.
