# data-table

## Purpose

Data table of a page.

## Variants

- A real `<table>` (`.dtab`), with no card around. Header in 12px/500 `text.tertiary` with a `border.default` bottom line, the only line of the table; rows with padding 10px 12px and `radius.row` at both ends.
- Clients columns: Client (32px avatar, name 500, mono email and "draft" when it applies) · Plan ("No plan" when none; the plan names are not decided) · Contract SLA level · Tickets · Out of SLA (`color.bad-ink` above 0) · Last contact. No value: —.
- Above: segmented (All · Out of SLA · Drafts) and a 300px pill search on the right.
- Choosing a row opens the record next to it, in a `layout.context` panel with client-panel: "See their tickets" and "Edit".

## States

- **default**: As described in Variants.
- **hover**: Row on `surface.hover`.
- **active**: The chosen row on `accent.soft`.
- **disabled**: Not applicable.
- **loading**: Rows with `.shim` bars. Empty: "No client matches these filters." centered in `text.tertiary`.
- **error**: "The clients could not be loaded." with Retry.

## Accessibility

- `<th scope="col">` in the header and `<th scope="row">` on the name.

## Domain value

Clients: who writes to Acme and who is out of SLA.

## Platforms

- **web**: Triage app in the browser. From 980 to 1239px the record is a drawer; below 980px Contract SLA level hides; below 720px only name and last contact, no header. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
