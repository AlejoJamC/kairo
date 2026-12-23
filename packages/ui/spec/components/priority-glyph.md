# priority-glyph

## Purpose

Shows ticket priority as three ascending bars.

## Variants

- 14px (rows) and 12px (chips, filters, menus); 14×14 viewBox.

## States

- **default**: P1: three bars `priority.P1`. P2: two bars `priority.P2` + one `priority.track`. P3: one bar `priority.P3` + two `priority.track`. Without a priority it is not drawn: evidence-panel says "unclassified".
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Decorative when the "P1" label is next to it; alone, `title` and `aria-label` "Priority P1". The number of bars tells priorities apart without color.

## Domain value

TicketPriority: P1, P2, P3.

## Platforms

- **web**: Triage app in the browser. Below 720px it is the same.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
