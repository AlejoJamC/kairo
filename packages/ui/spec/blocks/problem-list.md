# problem-list

## Purpose

Numbered list of the problems Kairo solves on the public web, one problem per row.

## Variants

- List (`ol.plist`, no bullets, `border.default` top border): rows of 56px minimum, 16px gap, `border.default` bottom border, 16px text in `text.primary`.
- Number (`.n`): mono 12px in `text.tertiary`, 24px wide, two digits ("01"…"05").
- Placed next to a card "THE RESULT" on a two-column grid with a 48px gap, aligned to the top. Five problems in the approved design.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- A real `<ol>`; the visible number repeats the list order, so it is `aria-hidden`.

## Domain value

Names the problems of a shared support inbox: important requests that go unnoticed, customers who wait too long, teams searching for history, duplicated or unowned cases, knowledge lost after a request is solved.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px the page margin is 16px, grids collapse to one column and hide-sm elements are hidden.
