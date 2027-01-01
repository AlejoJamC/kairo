# mobile-bar

## Purpose

Bottom navigation of the dashboard below 720px, in place of the sidebar.

## Variants

- Bar (`.mbar`): five 52px destinations, 20px icon in a 48×26 pill and an 11px name: Triage · Awaiting · Escalated · Knowledge · More. "More" carries the unread total in `field.yellow`.
- By modules, with the sidebar by modules: one destination per module, then language and account, six at most (`--n` sets how many). Tapping a module opens its sections in the same sheet, under a `label` header with the module name. The name always goes below the icon, in one word ("Status", "Models"). The alert count of a module goes in `field.yellow`, as the one on "More".
- Theme per app: `app.bar`, `app.barLine`, `app.barText`, `app.barActive`, `app.barPill` and `app.barIcon`. In Kairo the bar is white with the destination on a soft accent pill; in Kelan it is ink, with the destination on a white pill and its icon in accent.
- "More" sheet (`.msheet`): scrim and sheet with `radius.sheet` and 48px rows: Notifications · Search or run a command · Resolved · AI classification · Clients · Settings.
- Hidden with a ticket open or Superpowers on screen.
- Reduced, while the sidebar is switched off or the dashboard is in maintenance: one 60px row with the 24px kairo-mark, "Kairo", the workspace name 12.5px in `text.tertiary` with ellipsis and a secondary Sign out button. It stays with a ticket open.
- Icon, more: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: Not applicable: there is no pointer.
- **active**: The current destination in `app.barActive`, with its icon in `app.barIcon` on an `app.barPill` pill. "More" is active when the current view is in the sheet.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Each view says its own.

## Accessibility

- `<nav>` with `aria-label` and `aria-current="page"`. Touch area of 72×52px (60×52px with six destinations). The sheet is `role="dialog"`.

## Domain value

The agent checks the Acme queue from the phone browser.

## Platforms

- **web**: Triage app and Kelan in the browser, only below 720px. Widths are those of the dashboard, not of the window.
- **desktop**: Not applicable.
- **mobile**: Not designed: this is the mobile browser, not the mobile app.
