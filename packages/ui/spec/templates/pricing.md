# pricing

## Purpose

Pricing page. Source of the shape: web v0.5.3, Pricing.

## Variants

- Hero on `surface.sidebar` (padding 96 / 64): d2 title, lead and the period selector `.segc.fseg.lg` (Anual · [ahorro] / Mensual), no shadow.
- Plan cards (plan-card): variants standard, recommended inverted and custom. Plan names, prices, limits and inclusions are markers: "[Planes, precios e inclusiones — pendiente de referencia]" (the web and the product do not agree yet). Under the grid, "[Moneda e impuestos — pendiente de referencia]".
- Comparison table (pricing-table) with the same markers.
- FAQ (faq), two-column grid; no plan figures or model names in the answers.
- Footer.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Selected billing period.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- One `<h1>`; plans as `<article>`; the table with real headers.

## Domain value

Lets the buyer understand the offer in a few minutes, without promising what the product has not decided.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Plans in 2 columns below 980px and 1 below 720px; the table scrolls horizontally.
