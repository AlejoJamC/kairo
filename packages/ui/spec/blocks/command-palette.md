# command-palette

## Purpose

Search tickets, run actions, navigate, and list every command of the app with its keys. Opens with ⌘K (All scope) or ⌘/ (Commands scope; also ⌘?, and ? outside text fields). Uses the dialog overlay pattern; see dialog for task dialogs.

## Variants

- Scrim over the whole dashboard; dialog min(600px, 100% − 32px) near the top edge, `surface.panel`, `radius.block`, `shadow.pop`, layer `z.palette`. Above everything except toast and tooltip.
- Input row (56px, padding 0 18px, `border.default` bottom border): magnifier · "Search tickets or type a command…" at 16px · kbd esc.
- Scope row (padding 8px 12px, `border.default` bottom border): segmented All ⌘K · Commands ⌘/ in a `role="tablist"`, the key inside each segment · flexible space · in Commands, the total count ("40 commands").
- Results (padding 6px, max height 420px with scroll):
  - All: sections Tickets (38px rows: 12px priority-glyph, mono ID, subject, where it is) · Actions (icon in its semantic color, name, kbd) · Go to. The last row, "See all commands" with kbd ⌘/, in `text.tertiary`, switches to the Commands scope.
  - Commands: the complete list in four groups, 34px rows with the name and its keys on the right:
    - Ticket: Acknowledge A · Resolve R · Escalate E · Internal note N · Send ⌘↵ · Send and resolve ⌘⇧↵ · Ask the Kairo assistant ⌘J · Change priority · Change status · Wrong classification?… · Group with similar ticket.
    - Go to: Next ticket J · Previous ticket K · Search tickets ⌘K · Triage · Awaiting reply · Resolved · Escalated · AI classification · Knowledge · Clients · Settings ⌘,.
    - View: Show or hide the sidebar ⌃⌘S · Show or hide the ticket list ⌘⇧F · Show or hide Superpowers ⌘⇧J · Superpowers: Client ⌘1 · Superpowers: Assistant ⌘2 · Superpowers: Notes ⌘3 · Superpowers: Escalate ⌘4 · Superpowers: Similar ⌘5 · Superpowers: Articles ⌘6 · Filter by priority: All P 0 · Filter by priority: P1 P 1 · Filter by priority: P2 P 2 · Filter by priority: P3 P 3 · Switch theme ⌘⇧L · Language: [the other language].
    - General: All commands ⌘/ · Close esc · Sign out.
- Key sequences: the priority filters are P and then 0, 1, 2 or 3, and set the priority filter of the Triage view (see queue-header).
- Ask the Kairo assistant (⌘J) opens the Assistant tab of Superpowers and puts focus in its question field (ask-box). It works with no ticket open: it is the only Ticket command that is never disabled.
- Footer (`surface.sunken`, `border.default` top border, padding 6px 11px, 10.5px `text.tertiary`): ↵ open · tab change scope · on the right "On Windows and Linux, ⌘ is Ctrl".
- This list is the official set of shortcuts: kbd, status-bar, app-menu, tabs and buttons with a key use the same ones.
- Always visible in the interface: only the shortcuts used on almost every ticket (A, R, E and N inside their buttons, Send, J/K, ⌘K and ⌘/). Every other command is found here and in app-menu.

## States

- **default**: Open in its scope, focus in the input.
- **hover**: Row hover.
- **active**: Keyboard-highlighted row; ↵ runs the first or highlighted row and closes the palette.
- **disabled**: In Commands, each command that does not apply goes in `text.tertiary` and says why in mono 10.5px: "only on a ticket", "ticket resolved", "awaiting client", "no text", "it is a note", "no open matches". The arrows skip it. Ask the Kairo assistant is never disabled.
- **loading**: The local search is immediate; only the results of the server show `.shim` rows.
- **error**: No match: "Nothing matches "…"" · "Try the client name or the ticket number." · "Ask Kairo instead", which opens Assistant with that text. Search failed: bad callout "Search failed. Actions are still available."

## Accessibility

- `role="dialog"`, `aria-modal="true"` and `aria-label="Command palette"`; the input has a label; closes with esc or a scrim click and returns focus.
- tab switches the scope; ↑ ↓ move the highlight. Every command with a key carries `aria-keyshortcuts`; the keys inside the scope segments are `aria-hidden`.
- ⌘/ and ⌘? always work; ? alone does not while focus is in a text field. Single keys and key sequences (P 1) never fire inside a text field.

## Domain value

An agent at Acme Support finds any command, and learns its key, without leaving the queue.

## Platforms

- **web**: Triage app in the browser. Below 720px it sits 8px from the edges, with 44px rows and no keys. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
