# callout

## Purpose

Inline notice inside a page or panel.

## Variants

- Neutral (`.callout`): `surface.sunken`, `border.default`, 12.5/1.5 `text.secondary`, `radius.row`.
- AI (`.callout.ai`): `accent.soft` with `accent.line` inset; text in `text.primary`. For something that comes from Kairo.
- Error (`.callout.bad`): `color.bad-soft` with `color.bad-line` inset; text in `color.bad-ink`. What happened and what to do, with `role="alert"`.
- Error, web (`.callout.bad.lg`, access and wizard): the same error without shadow (no `color.bad-line` ring), 15px, padding 14×16, radius 14px (`radius.field-lg`).
- Internal / attention (padding 10px 12px): `notes.background` with `notes.border` inset and an info icon in `notes.label`, 12/1.5 text in `text.secondary`. The group suggestion, the draft-client notice and the escalation signals have their own pieces: queue-notice, client-panel and escalate-panel.
- The read-only strip of a resolved ticket is not a callout: see read-only-bar.

## States

- **default**: As described in Variants.
- **hover**: Only its `.lnk` action, underlined.
- **active**: Pressing its action runs it and the notice disappears.
- **disabled**: Not applicable.
- **loading**: Not applicable: a notice appears once its data exists.
- **error**: The error is the `.bad` variant.

## Accessibility

- Only `.bad` carries `role="alert"`; the suggestion and the internal notice are plain text. The icon is decorative (`aria-hidden`).
- Dismiss is a `<button>` with `aria-label` "Dismiss suggestion".
- Contrast: `text.secondary` on `notes.background` is 7.45:1; `color.bad-ink` on `color.bad-soft` is above 4.5:1.

## Domain value

Explains what happened and what to do next, in the place where it happened.

## Platforms

- **web**: Triage app in the browser and public web (`.bad.lg`). Below 720px it is the same; the action can wrap to a second line.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
