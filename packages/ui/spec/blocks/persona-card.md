# persona-card

## Purpose

Card for one role that uses Kairo, with its facts in pairs. Source: web v0.5.4, "Para quién" section.

## Variants

- Structure (`article.card.persona`): padding 32px, 18px gap, no shadow.
- d3 title (24px): the role said in one sentence, "Quien compra: la dueña o el dueño de la cuenta.". No small label above.
- `dl` in a grid of 9em + the rest, gap 12×16px, 15px: `dt` 600 in `text.secondary`, `dd` without margin. Three pairs: Qué hace · Cuánto tiempo · Qué necesita.
- Light: `surface.sidebar` background, no border, no shadow.
- Inverted (`.persona.inv`): background and border `text.primary`, text `surface.page`; `dt` inherits the color at 70%.
- They come in pairs, in a two-column `.rg` grid with a 16px gap: light on the left, inverted on the right.

## States

- **default**: As described in Variants.
- **hover**: Not applicable: static.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- `article` with the d3 as its heading; the pairs are a real `<dl>`.

## Domain value

Two moments of the product: the buyer (the account owner) lives Kairo for a few minutes; the operators use it all day. It is a difference of role, not necessarily of person.

## Platforms

- **web**: Public web (no session). Landing.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the two cards stack; below 720px the `dl` becomes one column, with 12px under each `dd`.
