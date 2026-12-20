# feature-card

## Purpose

Content card on the public web.

## Variants

- Bento: h3 title, small text and one real app piece (evidence panel, signals, source list, note card, keyboard keys or draft card); spans 2, 4 or 6 columns.
- Pipeline tier: tier dot and label, title, text, footer with a metric and a mono value; min height 236px.
- Benefit: 34px icon box, title, text.
- Step (numbered process, an `ol` on a 5-column grid with a 12px gap): padding 22px, 14px gap, min height 300px · step number (`.num`: mono 500, 44–64px, letter-spacing −0.04em, `accent.ink` by default) · title · small text that fills the height · optional row of chips (P1 · P2 · P3, or Review · Edit · Approve). The approved design colors the numbers `accent.default` · `color.violet` · `color.mood` · #D4A017 · `accent.default`; `color.mood` (2.8:1) and #D4A017 (2.4:1) are below 3:1 on `surface.panel`, and #D4A017 is not a token: Not designed.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Headings in order inside each section.

## Domain value

Explains triage tiers, accountability of AI decisions, signals, internal notes, keyboard work and drafts.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px the page margin is 16px, grids collapse to one column and hide-sm elements are hidden.
