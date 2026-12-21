# landing

## Purpose

Public landing page. Source: web v0.5.4 (`Landing-Definitiva`); organic pattern from web v0.5.2.

## Variants

- Top nav (top-nav).
- Hero (see section): text column with d1 in two lines, lead, highlighted sentence and the two pill buttons ("Solicitar una demostración" with an arrow, "Ver cómo funciona"); blue stage panel with the character with limbs and two floating cards of real app pieces.
- Sections built from the blocks of section: steps (`ol.steps-a`), problem list (`ul.dots`), feature list (`ul.flist`), product frames on lilac panels with floating note and draft cards, "Para quién" with two persona-card items (buyer and operator), benefits on the violet band, "Conozca Kairo" on the orange band, implementation tiles, result line with the mascot, mascot note.
- Closing band (blue) with d1 and white `.hl`, lead and the `.ctab` closing button; large mascot on the right.
- Footer (footer).
- Product claims follow the product: Kairo orders the channels through which customers write to a company, learns its business and helps its team answer well. Today the channel is email and WhatsApp is in development. The AI proposes and a person decides; it never sends email or resolves tickets on its own.

## States

- **default**: As described in Variants. Product pieces animate once when they enter the viewport; text does not animate except the hero title lines.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable. With `prefers-reduced-motion: reduce` everything appears in its final state.
- **error**: Not applicable.

## Accessibility

- One `<h1>` (the hero title); decorative shapes and mascots `aria-hidden`; product pieces in fields are `role="img"` with an `aria-label`.

## Domain value

Explains to a buyer, in a few minutes, what Kairo does and who it is for: B2B first, also custom corporate contracts and independent professionals; any customer channel that needs constant human attention, regardless of industry or company size.

## Platforms

- **web**: Public web (no session). Breakpoints at 1080, 980 and 720px.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the menu collapses and grids go to one column; below 720px 16px margins and smaller display sizes.
