# filter-pill

## Purpose

Filters a data page with options that add up or long lists. Mutually exclusive filters with a count use segmented.

## Variants

- Pill (`.pill`): `size.control`, `radius.pill`, `border.default`, 12.5px `text.secondary` on `surface.panel`, padding 0 12px, 6px gap.
- Toggle (no count; one click turns it on, another turns it off; at most one on per group): Clients › Enterprise · Pro · Starter · Without plan (the client plans of the directory).
- Select (`select.pill`): the same pill around a native select with a chevron drawn in `text.tertiary` 11px from the right edge ("All organizations").
- Divider (`.pill-div`): 1×20px in `border.default`, 4px margin, between groups.

## States

- **default**: As described in Variants.
- **hover**: `text.primary`, `border.strong`.
- **active**: Inverted: `text.primary` fill, `surface.page` text.
- **disabled**: Opacity 0.6, no hover, `aria-disabled="true"`.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Toggles: `<button>` with `aria-pressed`.
- Select: visually hidden label ("Organization").

## Domain value

Clients filters by organization and plan. Not used inside the ticket flow: there, segmented or chip.

## Platforms

- **web**: Triage app in the browser. Below 720px the row wraps and the divider is hidden. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
