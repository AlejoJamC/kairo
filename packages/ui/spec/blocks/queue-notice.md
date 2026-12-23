# queue-notice

## Purpose

One-line notice at the top of the queue list, below the filters. One at a time.

## Variants

- Group (`.qnote`, `accent.soft`): link icon · "One ticket looks like the same issue." · "Group" · dismiss.
- Disconnected (`.qnote.bad`, `color.bad-soft`): "support@acme.com got disconnected. The queue shows what arrived until 09:20." · "Reconnect". It cannot be dismissed and goes before any other notice.
- Not a callout: a callout goes inside the content; this notice has inline actions and lives in a 356px column.
- Open decision WQ-A: notice above the list or mark on the row.
- Icon, alert (disconnected and error): `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v5M12 16.5v.01M12 3a9 9 0 100 18 9 9 0 000-18z"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: Only the controls.
- **active**: After grouping, the ticket leaves the list, the main row shows "+1 similar · [ID]" and a toast offers Undo.
- **disabled**: "Group" at .6 when someone else has the other ticket open.
- **loading**: "Grouping…" with `aria-busy`.
- **error**: "They could not be grouped." with Retry, on `.qnote.bad`.

## Accessibility

- Group is `role="status"`; disconnected and error, `role="alert"`. Dismiss carries `aria-label`.

## Domain value

Two tickets about the same Acme issue are answered once.

## Platforms

- **web**: Triage app in the browser. Below 720px the icon controls are 36px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
