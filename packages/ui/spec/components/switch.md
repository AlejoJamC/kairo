# switch

## Purpose

Turns something on or off in a list: the sources of context-sources and the initial rules of the wizard (permission-list).

## Variants

- Switch (`.switch`): 36×20, 16px knob with `shadow.knob`. It is a `<button role="switch" aria-checked>` with `aria-label` equal to the row name.
- Row: name 500 + description in `text.tertiary` + switch. A required permission is on and disabled, with "requerido" in sans 13px `text.secondary`.
- There are no tier rows: the Triage Engine settings section is a pending marker (see empty-state), with no levels or thresholds to adjust.

## States

- **default**: Off: `border.strong` track.
- **hover**: Off track darkens to `color.faint`; on track drops to brightness 0.93.
- **active**: On: `accent.default` track, knob moves 16px (150ms).
- **disabled**: Opacity 0.6. A required permission is on and disabled.
- **loading**: Saving: the switch is disabled (opacity 0.6) with `aria-busy`; no spinner.
- **error**: Save failed: the switch returns to its previous position and a 12px `color.bad-ink` message appears in the row.

## Accessibility

- `role="switch"` with `aria-checked` and the row name as label.

## Domain value

Choose which sources the assistant reads and which initial rules the account starts with.

## Platforms

- **web**: Triage app in the browser and the public web wizard.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed. App: not designed.
