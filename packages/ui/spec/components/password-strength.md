# password-strength

## Purpose

Shows password strength and requirements, under the Password field inside the access card.

## Variants

- Meter: four 4px bars with a 4px gap and `radius.pill`, plus a label in sans 13px `text.secondary`, right aligned (min width 64px: —, weak, fair, good, strong). Bars fill in `color.bad` (1), `color.warn` (2) or `color.ok` (3–4); the rest stay `border.strong`. Background transition 0.15s.
- Requirements: 15px list with an 8px gap, linked to the field with `aria-describedby`. Met: `color.ok` check and `text.primary`; pending: 6px dot in `border.strong` and `text.secondary`. Each carries its state for screen readers (met or pending). Requirements: at least 8 characters, at least one letter and one number, both passwords match.
- Fields: web field (48px, radius 14px, 15px) with a 13px label.
- Action: save and continue (`.pbtn.lg`, 48px) stays disabled until the three requirements are met.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Bars and requirements update while typing.
- **disabled**: The action until every requirement is met.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Requirements are linked with `aria-describedby`; each one states met or pending in text.

## Domain value

Set a password after an invitation or a reset.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip.
