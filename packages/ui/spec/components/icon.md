# icon

## Purpose

Line icons of the system.

## Variants

- Inline SVG, 24 viewBox, `currentColor` stroke, round caps and joins. Stroke 1.6–1.8 in navigation, 2–2.4 at 9–13px. Sizes 12–16px; 44px only in empty states.
- Navigation: triage, awaiting, resolved, escalated, spark, knowledge, clients, settings.
- Actions: check, resolve, escalate, lock, send, zap, clip, copy, download, plus, x.
- Signals and meta: clock, msg, link, flag, info, bell, user, mail.
- Assistant: summary, draft, layers. Interface: search, sidebar, globe, moon, down, up, right, arrow, panel-right (show or hide the record; see detail-panel), up-down (button that opens an account menu; see sidebar).
- Modules and data: activity (system status), database (data) and flask (model evaluation), see sidebar; upload, see file-drop. Users takes clients.
- Spark: four-point star, filled in accent. It only means "this comes from the AI".
- Outside navigation, settings is also the icon of the rules summary and lock the icon of the permissions summary in permission-list, collapsed (13px, stroke 2, `text.tertiary`). They come from this set; they are never drawn separately.

## States

- **default**: Inherits the text color of its container.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Decorative icons carry `aria-hidden="true"`; meaningful SVGs carry `role="img"` and `aria-label`.

## Domain value

Priority glyph, confidence ring and sentiment face are drawn as their own components, not as loose icons.

## Platforms

- **web**: Triage app and Kelan in the browser, and the public web.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed, below 720px. App: not designed.
