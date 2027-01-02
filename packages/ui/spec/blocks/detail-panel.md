# detail-panel

## Purpose

Side record of what was opened on a page: the container, not the content.

## Variants

- Panel (`.ctx` with `.dp`): `surface.panel`, `radius.frame`, 8px from the page, padding 20px 18px 28px, 18px between sections. It scrolls on its own, without moving the page. Inside go client-panel, article-editor or the sections the page needs. In the ticket that place belongs to Superpowers.
- Header (`.dp-h`): soft 38px avatar when it is an account or a person · `<h2>` 16px/600 · one mono 11.5px fact in `text.tertiary` · icon button with panel-right that hides it.
- Sections: a `label` header and, below, prop-row, record-list, compact member-row or status-label.
- Resizer on the left edge: 344px when it opens (`layout.context`), from 320 to 520px. With an editor, 440px (`.panes.two.wide`, `layout.editor`) and no resizer.
- Opening and hiding: the page starts without a record. Opening a row shows it. The icon button or ⌘⇧J hide it: the row stays open and page-header shows "Show details" (secondary button), which brings it back. Opening another row changes the content, not the panel or its width.
- Icon, panel-right: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM15 3v18"/></svg>`

## States

- **default**: As described in Variants.
- **hover**: The ones of the pieces it holds and of the resizer.
- **active**: The ones of the pieces it holds and of the resizer.
- **disabled**: Not applicable.
- **loading**: Header and sections as `.shim`, in the place of what arrives. The button that hides it already works.
- **error**: The header stays and below it "The details could not be loaded" with Retry.

## Accessibility

- `<aside>` with `aria-label` "Details of [name]". Opened with the keyboard, focus goes to its title; when hidden, back to the row.
- As a drawer and as a sheet, esc closes it and focus does not leave it.

## Domain value

In Clients, the record of Acme next to the list. In Kelan, the account, the channel or the error behind a row, without leaving the table.

## Platforms

- **web**: Triage app and Kelan in the browser. From 1240px, next to the page. From 720 to 1239px, a drawer on the right, with a scrim below 980px. Below 720px, a sheet with `radius.sheet`, 56px below the top edge, with 44px controls. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
