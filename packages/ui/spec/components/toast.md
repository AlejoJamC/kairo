# toast

## Purpose

Short confirmation after an action. The only inverted surface.

## Variants

- Pill (`.toast`): 40px, `surface.inverse`, `shadow.pop`, centered 44px from the bottom edge, above everything except the tooltip, the palette included. Check in `color.inverse-ok` · 12.5px text in `text.inverse` · "Undo" in `color.inverse-link` 500 when the action can be undone · close in `color.inverse-faint`. One line.

## States

- **default**: Replaced by the next toast; dismisses itself.
- **hover**: "Undo" underlined.
- **active**: "Undo" reverts the action and closes it.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: An error that needs an action does not go in a toast: the piece that failed says it, with Retry.

## Accessibility

- `role="status"`: announced without moving focus. It does not close while it has focus or the pointer on it. Close carries `aria-label`.

## Domain value

Confirms resolve, group, insert draft, copy and export.

## Platforms

- **web**: Triage app in the browser. Below 720px it sits above mobile-bar, 16px from the edges. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
