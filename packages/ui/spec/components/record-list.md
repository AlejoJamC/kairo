# record-list

## Purpose

Short list of facts or things inside a record: last processes, last times of an error, channels, messages, invitations.

## Variants

- Row (`.rlist`): 8px vertical padding and a `border.default` bottom line.
  - Left (`.w`): who or what, 13px/500, and below it the detail in 12px `text.tertiary`. A status-label can go in place of the name; an email goes in mono 12px.
  - Right (`.e`): the time in mono 12px `text.primary` and below it another fact ("0.4 s"). Or a status-label, the mini bars of bar-chart or a chip.
- The most recent on top. Up to five or six rows; if there are more, "and 10 more" in `text.tertiary` or a `.lnk` to the full page.
- One kind of row per list, with its `label` header above.
- The compact member-row is the row of a person in this list.
- If it has to be sorted, filtered or compared by columns, it is a data-table; if it notifies the person of something, it is notification-row.

## States

- **default**: As described in Variants.
- **hover**: Only when the row opens something (`button.w`): `surface.hover`.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Two rows with `.shim` bars. Empty: one sentence in 13px `text.tertiary` ("No open invitations.").
- **error**: "They could not be loaded." with Retry, in place of the rows.

## Accessibility

- A `<ul>` named by its `label` header. Each time carries `<time datetime>`.

## Domain value

In Kelan, the record of Acme shows its channels, its members and its open invitations; the one of an error, the last times it happened.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px the rows are at least 52px tall. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
