# pagination

## Purpose

Foot of a long list that is read by pages: which part is shown and two buttons.

## Variants

- Foot (`.pager`): on the left, the range in mono 12px `text.tertiary` ("16–30 of 64"); on the right, "Previous" and "Next" (secondary buttons, `size.control`). No page numbers: in these lists people search or filter, they do not jump to page 7.
- It goes below data-table or record-list, 12px apart. When everything fits in one page, it is not shown.
- Changing a filter goes back to the first page. Chosen rows stay chosen when the page changes.
- The ticket queue has no pages.

## States

- **default**: As described in Variants.
- **hover**: The one of button.
- **active**: The one of button.
- **disabled**: "Previous" on the first page and "Next" on the last one, at .6. They do not disappear.
- **loading**: The rows become `.shim` and the buttons wait with `aria-busy`.
- **error**: It stays on the page it had; a toast explains it.

## Accessibility

- `<nav aria-label="Pages">`. On change, the range is announced (`aria-live="polite"`) and focus stays on the button.

## Domain value

In Kelan, the tickets and conversations of every account, 15 at a time.

## Platforms

- **web**: Triage app and Kelan in the browser. Below 720px the buttons are 44px tall. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
