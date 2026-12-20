# pricing-table

## Purpose

Plan comparison table (`.ptab`): a real `<table>` inside `.ptab-wrap`. Source of the shape: web v0.5.3, Pricing.

## Variants

- Plan names, figures and inclusions are markers: "[Planes, precios e inclusiones — pendiente de referencia]" (see plan-card).
- Keeps its row lines: each cell has a `border.default` bottom border. 15px cells with 16px padding; header in 17px/600, not sticky.
- Header: the first cell carries a `.sr` "Function"; then one `th scope="col"` per plan.
- Group rows (`tr.grp`): `th colspan scope="rowgroup"` in 17px/600 `text.primary`, 32px top padding, no bottom line.
- Rows: the function in `th scope="row"`, 400, `text.secondary` (32% of the width); values in sans 15px. "—" in `text.tertiary` when it does not apply; a 16px `color.ok` check (`role="img"`, "Incluido") when included.
- Recommended plan: its whole column (`th` and `td` with `.pro`) sits on `surface.sidebar`.
- Legal variant (subprocessors in legal): 15px, 14×16 cells, 15px header, not sticky, values in `text.tertiary`.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Real table semantics: column headers, row headers and row groups with `scope`.

## Domain value

Compares what each plan includes once the product decides its plans.

## Platforms

- **web**: Public web (no session). Pricing and legal.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px the table keeps a 720px min width and `.ptab-wrap` scrolls horizontally.
