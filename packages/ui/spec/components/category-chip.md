# category-chip

## Purpose

Shows the ticket type or the ticket category. Two dimensions, two scales: type and category are different and are never mixed in one list (`packages/types/src/classification.ts`).

## Variants

- Neutral chip (`.chip`, `size.chip`, `surface.panel`, `border.default`, 24px) with a 7px dot in the color of the value and the lowercase name in 12px `text.secondary`. `scale` is "ticketType" or "category".
  | Scale | Value | Name | Color |
  |---|---|---|---|
  | Type | `support` | soporte | `ticketType.support` |
  | Type | `prospect` | prospecto | `ticketType.prospect` |
  | Type | `internal` | interno | `ticketType.internal` |
  | Type | `other` | otro | `ticketType.other` |
  | Type | `spam` | spam | `ticketType.spam` |
  | Category | `technical` | técnica | `category.technical` |
  | Category | `billing` | facturación | `category.billing` |
  | Category | `account` | cuenta | `category.account` |
  | Category | `general` | general | `category.general` |
  | Category | `not_applicable` | n/a | `category.not_applicable` |
- Names come from the panel (`ticketTypes`, `ticketCategories`); colors from `packages/tokens`. A value without a color uses `color.p3`. There is no "lead": that value is `prospect`.
- Static (`<span class="chip">`): in ticket-heading after the priority chip, first the type and then the category; in the compact ticket-row, the category.
- Static with count: the name followed by the number of tickets in mono 11px `text.tertiary`. For lists detected in the scan (wizard), wrapping with a 6px gap; each list shows one scale.
- Selectable (`button.chip`): in reclassify-popover, one group per scale; `.on` on the chosen value, one per group (`accent.soft` + `accent.line`, text `accent.ink`; the dot keeps its color).

## States

- **default**: As described in Variants.
- **hover**: Selectable chips only: `border.strong` and `text.primary`.
- **active**: Chosen: chip `.on`.
- **disabled**: On read-only tickets the chips are static: opacity 0.6 for selectable chips and no hover.
- **loading**: While there is no classification, ticket-heading shows `.shim` instead of the chips.
- **error**: Not applicable: without a classification no chip is shown.

## Accessibility

- The name is always visible; color is never the only cue. The dot is `aria-hidden`.
- Selectable chips are `role="radio"` with `aria-checked` inside a `role="radiogroup"` per scale.
- `text.secondary` on `surface.panel` is 7.7:1; `accent.ink` on `accent.soft` is 4.64:1.

## Domain value

Type: support, prospect, spam, internal, other. Category: technical, billing, account, general, not_applicable. The classification also brings priority (P1 to P3), urgency (high, medium or low; separate from priority) and tone (aggressive, frustrated, neutral or positive).

## Platforms

- **web**: Triage app in the browser and the public web wizard. Below `layout.breakpoint` the chips wrap.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
