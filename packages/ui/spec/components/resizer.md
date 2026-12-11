# resizer

## Purpose

Lets the agent change the size of a pane by dragging its edge.

## Variants

- Vertical handle: a 6px hit area on the edge between two panes, centered on the border. Used on the left edge of the triage context panel, which grows by taking width from the reading column only.
- Horizontal handle: a 14px bar with a centered 32×4 grip in `border.default`, resizing the height of the field below it. Used on the top edge of the composer textarea, which grows when dragged up.

## States

- **default**: Vertical: invisible; the pane border is the only cue. Cursor `col-resize`. Horizontal: the grip is visible. Cursor `ns-resize`.
- **hover**: Vertical: `accent.soft` fill over the hit area. Horizontal: the grip turns `text.tertiary`.
- **active**: While dragging, the cursor stays `col-resize` (`ns-resize` when horizontal) and text selection is off for the whole page.
- **disabled**: Not defined in the approved design.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- `role="separator"` with `aria-orientation` (vertical or horizontal), `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and an `aria-label` naming the pane; focusable.
- Left and right arrows resize by 16px, shift by 64px; home and end jump to the limits; a double press restores the minimum width. On the horizontal handle the keys are up and down, and a double press restores the default height.
- Focus: vertical: `accent.line` fill over the hit area. Horizontal: the grip turns `text.tertiary`.

## Domain value

The context panel keeps the reading column usable: its width has a floor, a ceiling derived from the space left for the reading column, and is remembered between sessions.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed. Below 980px the app panes stack to full width, so there is nothing to resize; the composer keeps its default height.
