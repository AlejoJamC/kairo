# faq

## Purpose

Frequently asked questions: native `<details class="faq">`, no script. Source: web v0.5.3, Pricing.

## Variants

- No lines. Each question is a block on `surface.sidebar` with `radius.card`, horizontal padding 24px and 8px between blocks.
- `<summary>`: min height 72px, 17px/500 in `text.primary`, with a 16px + in `text.tertiary` that rotates 45° when open in 0.2s (`cubic-bezier(.2,0,0,1)`).
- Answer `.ans`: 17px/1.6 in `text.secondary`, max width 640px, 24px bottom padding.
- On Pricing, inside a two-column grid (1fr / 1.6fr, 48px gap): on the left a d2 "Preguntas frecuentes" and "¿Otra duda? Escríbanos" in 17px `text.secondary`; on the right the questions. The first one can start open.
- Answers never carry plan figures or model names that the product has not decided: they use the marker "[… — pendiente de referencia]".

## States

- **default**: As described in Variants.
- **hover**: Summary hover and focus follow the global states.
- **active**: Closed and open (`[open]`).
- **disabled**: Not applicable.
- **loading**: Not applicable. With `prefers-reduced-motion: reduce` the + changes without transition.
- **error**: Not applicable.

## Accessibility

- Native `<details>` / `<summary>`; the + is decorative (`aria-hidden`).

## Domain value

Answers the questions a buyer has before choosing a plan, in the product's own words: the AI proposes and a person decides; Kairo never sends email or resolves tickets on its own.

## Platforms

- **web**: Public web (no session). Pricing.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px the grid is one column.
