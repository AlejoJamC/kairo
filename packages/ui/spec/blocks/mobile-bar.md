# mobile-bar

## Purpose

Bottom navigation of the dashboard below 720px, in place of the sidebar.

## Variants

- Bar (`.mbar`): five 52px destinations, 20px icon in a 48×26 pill and an 11px name: Triage · Awaiting · Escalated · Knowledge · More. "More" carries the unread total in `field.yellow`.
- "More" sheet (`.msheet`): scrim and sheet with `radius.sheet` and 48px rows: Notifications · Search or run a command · Resolved · AI classification · Clients · Settings.
- Hidden with a ticket open or Superpowers on screen.
- Reduced, while the sidebar is switched off or the dashboard is in maintenance: one 60px row with the 24px kairo-mark, "Kairo", the workspace name 12.5px in `text.tertiary` with ellipsis and a secondary Sign out button. It stays with a ticket open.
- Icon, more: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: Not applicable: there is no pointer.
- **active**: The current destination in `accent.ink` with its pill on `accent.soft`. "More" is active when the current view is in the sheet.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Each view says its own.

## Accessibility

- `<nav>` with `aria-label` and `aria-current="page"`. Touch area of 72×52px. The sheet is `role="dialog"`.

## Domain value

The agent checks the Acme queue from the phone browser.

## Platforms

- **web**: Triage app in the browser, only below 720px. Widths are those of the dashboard, not of the window.
- **desktop**: Not applicable.
- **mobile**: Not designed: this is the mobile browser, not the mobile app.
