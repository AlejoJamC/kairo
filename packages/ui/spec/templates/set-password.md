# set-password

## Purpose

Create or reset a password.

## Variants

- Access shell (auth-card). Modes: new and reset (different title).
- Card: password field (48px) with password-strength (four bars, label, three requirements), confirmation field, save and continue disabled until the requirements are met.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Bars and requirements update while typing.
- **disabled**: Save and continue, until all three requirements are met.
- **loading**: Action disabled at .6 with `aria-busy`.
- **error**: Callout `.bad.lg` with `role="alert"` if saving fails.

## Accessibility

- Requirements linked with `aria-describedby`; met or pending is written in text.

## Domain value

Set a password after an invitation or a reset.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip (150px mascot, no sentence).
