# filter-pill

## Purpose

Filters a data page with options that add up or long lists. Mutually exclusive filters with a count use segmented.

## Variants

- Pill (`.pill`): `size.control`, `radius.pill`, `border.default`, 12.5px `text.secondary` on `surface.panel`, padding 0 12px, 6px gap.
- Toggle (no count; one click turns it on, another turns it off; at most one on per group): Clients › Enterprise · Pro · Starter · Without plan (the client plans of the directory).
- Select (`select.pill`): the same pill around a native select with a chevron drawn in `text.tertiary` 11px from the right edge ("All organizations").
- Count, when there is one: `text.tertiary` on inactive pills (4.65:1 or more on `surface.panel`) and the text color at 70% on the active one.
- Divider (`.pill-div`): 1×20px in `border.default`, 4px margin, between groups.

## States

- **default**: As described in Variants.
- **hover**: `text.primary`, `border.strong`.
- **active**: Inverted: `text.primary` fill and border, `surface.page` text.
- **disabled**: Opacity .6, no hover; only when the filter does not apply to the loaded data.
- **loading**: The count shows — until there is data.
- **error**: Without a count, —; the filter still works.

## Accessibility

- Toggles: `<button>` with `aria-pressed`.
- Select: visually hidden label ("Organization").

## Domain value

Clients filters by organization and plan. Not used inside the ticket flow: there, segmented or chip.

## Platforms

- **web**: Triage app in the browser. Below 720px the row wraps and the divider is hidden. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
