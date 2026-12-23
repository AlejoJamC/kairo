# switch

## Purpose

Turns something on or off in a list: the sources of context-sources and the initial rules of the wizard (permission-list).

## Variants

- Switch (`.switch`): 36×20, 16px knob with `shadow.knob`. It is a `<button role="switch" aria-checked>` with `aria-label` equal to the row name.
- Row: name 500 + description in `text.tertiary` + switch. A required permission is on and disabled, with "required" in sans 13px `text.secondary`.
- There are no tier rows: the Triage Engine settings section is a pending marker (see empty-state), with no levels or thresholds to adjust.

## States

- **default**: Off: `border.strong` track.
- **hover**: No color change; the cursor is enough.
- **active**: On: `accent.default` track. It switches at once (150ms).
- **disabled**: Opacity .6; the row says why. A required permission is on and disabled.
- **loading**: Not applicable: it changes at once.
- **error**: It returns to its previous position and the row says so.

## Accessibility

- `role="switch"` with `aria-checked` and the row name as label. Space and ↵ toggle it. `aria-checked` gives the state, not only the color.

## Domain value

Choose which sources the assistant reads and which initial rules the account starts with.

## Platforms

- **web**: Triage app in the browser and the public web wizard. Below 720px it keeps its size; the whole row is the touch area, at least 44px high.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
