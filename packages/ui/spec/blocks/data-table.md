# data-table

## Purpose

Data table of a page.

## Variants

- A real `<table>` (`.dtab`), with no card around. Header in 12px/500 `text.tertiary` with a `border.default` bottom line, the only line of the table; rows with padding 10px 12px and `radius.row` at both ends.
- Clients columns: Client (32px avatar, name 500, mono email and "draft" when it applies) · Plan ("No plan" when none; the plan names are not decided) · Contract SLA level · Tickets · Out of SLA (`color.bad-ink` above 0) · Last contact. No value: —.
- Above: segmented (All · Out of SLA · Drafts) and a 300px pill search on the right.
- Opening a row shows its record next to the table, in a detail-panel. On Clients it holds client-panel, with "See their tickets" and "Edit".
- The next variants can be combined:
  - Choosing rows: first column `.ck`, 40px, with checkbox; the one in the header chooses all, and is indeterminate when only some are. Above the table, how many are chosen ("2 selected"), "Clear selection" and the action.
  - Grouped rows: a `.grp` row with the group name in 13px/600 and its mono count, 18px of space above. It is neither chosen nor opened.
  - Total: `<tfoot>` with a `border.default` top line, weight 500.
  - Action per row: last column `.act` with an icon button, always visible. One action, its icon; several, three dots with a popover.
  - Figures: `.num` column, right aligned, mono 12px tabular. Aligning to the right is for comparing; a loose number stays on the left, as in Clients. In English, decimal point and comma for thousands; in Spanish, decimal comma and point for thousands.
  - Wide (`.dtab-x`): more columns than fit. The table takes a minimum width (`--w`) and scrolls inside its box, never the page.
  - By pages: pagination at the foot.
- Chosen is not open: a chosen row goes on `surface.sidebar` with its checkbox filled; the open one, on `accent.soft`. When it is both, `accent.soft` with the checkbox filled.

## States

- **default**: As described in Variants.
- **hover**: Row on `surface.hover`.
- **active**: The open row on `accent.soft`; a chosen row (`.sel`) on `surface.sidebar`.
- **disabled**: Not applicable.
- **loading**: Rows with `.shim` bars. Empty: "No client matches these filters." centered in `text.tertiary`; with filters set, the no-results empty-state.
- **error**: "The clients could not be loaded." with Retry.

## Accessibility

- `<th scope="col">` in the header and `<th scope="row">` on the name; in a group row, `scope="rowgroup"`.
- `.dtab-x` is a named `role="region"` with `tabindex="0"`, so it scrolls with the keyboard.
- Each checkbox carries `aria-label` "Select [name]".

## Domain value

Clients: who writes to Acme and who is out of SLA. In Kelan: accounts, tickets, conversations and evaluation runs.

## Platforms

- **web**: Triage app and Kelan in the browser. From 980 to 1239px the record is a drawer; below 980px Contract SLA level hides; below 720px only name and last contact, no header; the wide variant keeps its header and columns and scrolls. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
