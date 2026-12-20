# callout

## Purpose

Inline notice inside a page or panel.

## Variants

- Neutral (`.callout`): `surface.sunken`, `border.default`, 12.5/1.5 `text.secondary`, `radius.row`.
- AI (`.callout.ai`): `accent.soft` with `accent.line` inset; text in `text.primary`. Example: "Kairo no actúa solo desde el primer día. Con cada propuesta que usted confirma o corrige, mide su precisión en ese tipo de ticket, y solo deja de preguntar cuando la gana."
- Error (`.callout.bad`): `color.bad-soft` with `color.bad-line` inset; text in `color.bad-ink`. What happened and what to do, with `role="alert"`.
- Error, web (`.callout.bad.lg`, access and wizard; source web v0.5.3): the same error without shadow (no `color.bad-line` ring), 15px, padding 14×16, radius 14px (`radius.field-lg`).
- Suggestion (padding 9px 10px 9px 12px): `accent.soft` row with `accent.line` inset, a link icon in `accent.ink`, 12.5px text in `text.secondary`, an action link and Dismiss in `text.tertiary`. Placed under queue-header.
- Internal / attention (padding 10px 12px): `notes.background` with `notes.border` inset and an info icon in `notes.label`, 12/1.5 text in `text.secondary`: draft-client notice in client-panel; with a 600 headline in `notes.label`, the signal summary of escalate-panel.
- The read-only strip of a resolved ticket is not a callout: see read-only-bar.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Error callouts are `role="alert"`; the icon is decorative.

## Domain value

Explains what happened and what to do next, in the place where it happened.

## Platforms

- **web**: Triage app in the browser and public web (`.bad.lg`).
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
