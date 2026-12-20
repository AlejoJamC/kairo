# stepper

## Purpose

Step indicator of the wizard, centered in its 72px header. Source: web v0.5.3, Wizard.

## Variants

- A real `<ol class="steps" aria-label="Pasos">`, 12px gap, visible labels at 15px. Between steps, a 32×2px line with rounded ends (`<li aria-hidden="true">`).
- Each step is `<li class="step">`: a 28px dot `.step-dot` with the step number inside, in sans 13px/600, + label `.step-lbl`, 8px gap.
- Current: dot in `accent.default` with the number in `text.onAccent`, label 500 in `text.primary`, `aria-current="step"`. Only one step is current.
- Pending: dot with a 1px inset ring in `border.strong`, number in `text.tertiary`, label in `text.tertiary`.
- Completed: dot in `accent.soft` with a 1px inset ring in `accent.line`, number in `accent.ink`; label in `text.secondary`, followed by visually hidden " (completado)".
- Line after a completed step: `accent.line`. Every other line: `border.strong`.
- A step is completed once the person has finished it and moved on. Personalize is optional: from Detect, "Ver mi Triage" goes straight to the app.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- `<ol>` with `aria-label`; the current step carries `aria-current="step"`; completed steps say so in hidden text.
- Numbers are part of the dot; labels stay available to screen readers at every width.

## Domain value

Three steps: Conectar, Detectar, Personalizar.

## Platforms

- **web**: Public web (no session). Wizard header.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px only the dots and lines are visible; labels remain available to screen readers.
