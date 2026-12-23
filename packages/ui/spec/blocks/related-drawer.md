# related-drawer

## Purpose

Related history of a ticket, in a drawer inside the queue. The open ticket stays in view to compare.

## Variants

- Opens from "+1 similar" in ticket-row (`.qdraw`): `surface.scrim` over the queue and a drawer at its bottom, 66% of the height, max 440px, `radius.block` on top, `shadow.pop`, layer `z.drawer`.
- Header: "Related history" 15px/600 · ticket ID · close.
- Up to three groups of source-list rows: Grouped in this ticket, each with "Split" · From the same client, with where it is ("resolved") · Similar resolved tickets, with the similarity in mono.
- Not a popover: three groups do not fit in 356px without cutting the subjects.
- Open decision WQ-D: drawer here or the Similar tab.

## States

- **default**: As described in Variants.
- **hover**: Row on `accent.soft`.
- **active**: After splitting it, the ticket returns to its place in the queue.
- **disabled**: In Resolved there is no "Split": read only.
- **loading**: Rows with `.shim` bars, per group. Empty groups say so ("Nothing else from this client.") and the drawer still opens.
- **error**: Per group: "The history could not be loaded." with Retry.

## Accessibility

- `role="dialog"` with `aria-label`. esc closes it and returns focus to "+1 similar".

## Domain value

The agent checks how the previous Acme ticket was handled without losing the open one.

## Platforms

- **web**: Triage app in the browser. Below 720px it covers the full-screen queue. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
