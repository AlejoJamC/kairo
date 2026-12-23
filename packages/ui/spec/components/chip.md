# chip

## Purpose

Compact label for a value, a filter or a selection.

## Variants

- Static: 24px, pill, `border.default`, 12px `text.secondary` on `surface.panel`.
- Interactive (`button.chip`, `a.chip`): opens a menu or toggles.
- Removable (custom category): 30px, `radius.field`, 18px remove button.
- Key–value: 26px, key in `text.tertiary`, value in `text.primary` 500.
- Large (`.lg`, web): 30px, 15px, text in `text.primary`. Used for the channel strip under the hero: `color.ok` dot + the email channel and its state, available, in `color.ok-ink`; `border.strong` dot + WhatsApp and its state, in development, in `text.secondary`.
- The priority chips the public web shows (P1 · P2 · P3) are product pieces: priority-glyph and a mono 13px label.
- Categories always use category-chip (24px), on the public web too; never the large chip.

## States

- **default**: As described in Variants.
- **hover**: Interactive only: `border.strong` and `text.primary`.
- **active**: Selected (`.on`): `accent.soft`, `accent.line` border, `accent.ink` text. With its menu open, `aria-expanded="true"`.
- **disabled**: Opacity 0.6, no hover.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Remove buttons carry `aria-label="Remove"`.
- Toggles carry `aria-pressed`; in a single-choice group, `role="radio"`. The dot is decorative.
- Selection is not conveyed by color alone: selected chips also change border and text.

## Domain value

Chips carry plan, role, ticket type and category, and the key–value fields of an AI proposal.

## Platforms

- **web**: Triage app in the browser and the public web. Below 720px, chips that can be pressed have a 44px touch area.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed, below 720px. App: not designed.
