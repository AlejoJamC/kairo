# stepper

## Purpose

Step indicator of the wizard, centered in its 72px header. It says which step the person is on and which are done; it is not navigation.

## Variants

- A real `<ol class="steps">` with an `aria-label`, 12px gap, visible labels at 15px. Between steps, a 32×2px line with rounded ends (`<li aria-hidden="true">`).
- Each step is `<li class="step">`: a 28px dot `.step-dot` with the step number inside, in sans 13px/600, + label `.step-lbl`, 8px gap.
- Current: dot in `accent.default` with the number in `text.onAccent`, label 500 in `text.primary`, `aria-current="step"`. Only one step is current.
- Pending: dot with a 1px inset ring in `border.strong`, number in `text.tertiary`, label in `text.tertiary`.
- Done (`.step.done`): dot in `accent.soft` with a 1px inset ring in `accent.line` and an 11px check (stroke 3) in `accent.ink` in place of the number; label in `text.secondary`, followed by visually hidden text that says it is done.
- Line after a done step (`.step-line.done`): `accent.line`. Every other line: `border.strong`.
- A step is done once the person has finished it and moved on: Connect, on returning from Google with the account connected; Detect, when the scan ends and the person moves on. A done step never goes back to pending: going back with the browser makes that step current and the earlier ones stay done.
- Personalize is optional: from Detect the person can go straight to the app.

## States

- **default**: As described in Variants.
- **hover**: Not applicable: steps are not links or buttons.
- **active**: The current step (`aria-current="step"`).
- **disabled**: Not applicable: a pending step is not disabled, it has not arrived yet.
- **loading**: Not applicable: progress-bar shows the scan progress.
- **error**: Not applicable: errors go on the page in a bad callout; the step stays current.

## Accessibility

- `<ol>` with `aria-label`; the current step carries `aria-current="step"`; done steps say so in hidden text. The check and the lines are decorative: the state does not depend on color.
- Labels hide only visually on narrow screens, never with `display: none`: they stay available to screen readers at every width.
- Contrast: `accent.ink` on `accent.soft` is 4.64:1; `text.secondary` and `text.tertiary` on `surface.page` meet 4.5:1.

## Domain value

Three steps: Connect, Detect, Personalize.

## Platforms

- **web**: Public web (no session). Wizard header.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px only the dots and lines are visible; labels remain available to screen readers.
