# account-menu

## Purpose

Account popover: presence, appearance and session actions.

## Variants

- 272px popover that opens to the right of the account button of the sidebar, aligned to its bottom. Sections separated by `border.default` dividers.
- Header (padding 12px 14px): 32px avatar · workspace name 600 with ellipsis · current presence 12px in `text.tertiary` ("Online").
- Presence (padding 8px 6px): `label` header "PRESENCE" and three menu items with an 8px dot: Online `color.ok`, Away `color.warn`, Invisible `color.p3`; the current one `.on`.
- Theme (padding 10px 12px, 8px gap): `label` header "THEME" and a full-width segmented Light / Dark with equal segments.
- Actions (padding 6px): Settings with kbd ⌘, · All commands with kbd ⌘/ (opens command-palette in the Commands scope) · Sign out in `color.bad-ink`, always last.
- Reduced, with the reduced sidebar: the popover holds only Sign out; no header, presence, theme or other actions.
- With the keyboard commands switched off: no All commands and no kbd.
- Person and role, for an app without presence or theme: the header carries the name of the person and their email in mono 11.5px; then two prop-row entries, "Role" and "Last access" (date and time), and last "Sign out" in `color.bad-ink`. Same width and dividers.
- With the sidebar collapsed the menu anchors to the avatar in the same way.

## States

- **default**: Closed; the account button without `.on`.
- **hover**: Menu items take `surface.hover` with `text.primary`; Sign out keeps `color.bad-ink`.
- **active**: Open; the account button carries `.on`. The chosen presence and theme carry `.on`.
- **disabled**: Not applicable.
- **loading**: Changing presence updates the avatar dot at once; if the server does not confirm, it returns to the previous value.
- **error**: If the presence change fails, a toast says so and the presence returns to the previous value.

## Accessibility

- `role="dialog"` with `aria-label="Account"`. On open, focus goes to the current presence; esc or an outside click closes it and returns focus to the account button.
- Presence is a `role="radiogroup"` with `aria-label="Presence"`; each item is `role="radio"` with `aria-checked`. The dot always has its label next to it.
- Theme uses `aria-pressed`. The shortcuts ⌘, and ⌘/ work without opening the menu.

## Domain value

The agent of Acme Support marks themselves Away during a break and switches to the dark theme without leaving the queue.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px, a bottom sheet with `radius.sheet`, opened from "More" in mobile-bar. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
