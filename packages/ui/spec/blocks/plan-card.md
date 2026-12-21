# plan-card

## Purpose

One pricing plan: `.card.pcard` in a `.plans` grid. Source of the shape: web v0.5.3, Pricing.

## Variants

- [Planes, precios e inclusiones — pendiente de referencia]. The public web shows Free, Pro, Scale and Enterprise with 1, 5 and unlimited agents; the product records Starter, Pro and Enterprise with 5, 25 and 100 seats. It is not decided which holds, so plan names, prices, limits and inclusions are markers. No plan is tied to an industry.
- Grid `.plans`: 16px gap; 4 columns by default, 2 below 980px, 1 below 720px.
- Card: no border, no shadow, on `surface.sidebar`, `radius.card`, padding 32px, column with a 24px gap.
- Content: name in d3 (24px) · description at 17px/1.5 in `text.secondary` · price `.price` at 56px/600, line height 1, tracking −0.04em, tabular figures, with the period in 15px `text.secondary` · CTA pill button at 48px (`size.web-xl`), full width (`.gbtn.lg` on `surface.page` or `.pbtn.lg`) · inclusion list at 15px/1.45 with a 12px gap and a 16px check (`color.ok`; `accent.default` on the recommended plan).
- Standard: `surface.sidebar`, CTA `.gbtn.lg`.
- Recommended (`.pcard.inv`): inverted, `text.primary` background and `surface.page` ink; description and period at opacity .72. Next to the name, the chip `.chip.rec` "Recomendado" on `accent.default` / `text.onAccent` (13px, 26px tall, no border). CTA `.pbtn.lg`. Only one plan uses it.
- Custom: `.price.word` "A medida" at 24px with a 56px line height (aligns with the figures), CTA `.gbtn.lg` "Hablar con ventas". Its inclusions are markers: self-hosting, SOC 2, SSO, API and webhooks do not exist today.
- Period selector, in the Pricing header: segmented `.segc.fseg.lg` (Anual · [ahorro] / Mensual, 15px, 40px), no shadow on the active segment.
- Under the grid, 13px `text.secondary`: "[Moneda e impuestos — pendiente de referencia]".

## States

- **default**: As described in Variants.
- **hover**: CTA buttons only.
- **active**: Period selector: the chosen segment.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Each plan is an `<article>` with its name as heading; the chip "Recomendado" is text.
- The period selector is a group of buttons with `aria-pressed`.

## Domain value

Lets a buyer compare plans in a few minutes. Plan data stays as a marker until the product decides it.

## Platforms

- **web**: Public web (no session). Pricing.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. One column below 720px.
