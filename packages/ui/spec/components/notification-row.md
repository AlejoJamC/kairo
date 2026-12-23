# notification-row

## Purpose

One entry in the activity popover, opened from the bell of the sidebar.

## Variants

- Popover (380px) header: "Activity" 600 · unread count · "Mark as read" (`.qbtn`) · segmented All / @mentions, with an `accent.default` dot when there are unread mentions.
- Activity (`.nrow`): 7px event dot · who 500 + what + mono target in `accent.ink` · mono time · unread dot on the right.
- Mention: 26px avatar · "Mention from [name] in [target]" and time · excerpt on `notes.background`.

## States

- **default**: As described in Variants.
- **hover**: `surface.hover`.
- **active**: Opens the ticket, marks it as read and lowers the total of the bell.
- **disabled**: "Mark as read" at .6 when everything is read.
- **loading**: Rows with `.shim` bars; the bell shows no number. Empty: a 500 title and an explanation in `text.tertiary`, centered.
- **error**: "They could not be loaded" with Retry; the bell shows "!".

## Accessibility

- The popover is `role="dialog"` named "Activity"; on close, focus returns to the bell.
- Rows are buttons; "unread" goes in their accessible name, not only in the dot.

## Domain value

SLA breaches and mentions from teammates.

## Platforms

- **web**: Triage app in the browser. Below 720px it is a sheet opened from "More" in mobile-bar, with rows of at least 44px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
