# resizer

## Purpose

Lets the agent change the size of a pane by dragging its edge.

## Variants

- Vertical (`.grip`), between the ticket and Superpowers, or between a page and its detail-panel: 10px strip, invisible at rest, 2px line on hover. Min 320px, initial 344px, max 520px. The width is remembered per person.
- Horizontal (`.grip-h`), top edge of the composer textarea: 32×3px bar in `border.strong`, always visible. Min 60px, initial 87px, max 300px.
- Horizontal, top edge of ask-box: min 30px, initial by the text, max 366px.

## States

- **default**: As described in Variants.
- **hover**: `accent.line`.
- **active**: `accent.default`, with the size in a tooltip while dragging ("412 px"). Text selection is off for the whole page.
- **disabled**: Not shown when the panel is a drawer (below 1240px) nor below 720px.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- `role="separator"`, focusable, with `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and an `aria-label` naming the pane.
- The arrows move 16px; ↵ or a double click restore the initial size.

## Domain value

Superpowers gives the reading column back its width in one gesture, and so does the record of a page.

## Platforms

- **web**: Triage app and Kelan in the browser. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
