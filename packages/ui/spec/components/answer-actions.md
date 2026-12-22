# answer-actions

## Purpose

Foot of a finished Kairo answer: copy it, say whether it helped, ask for it again.

## Variants

- Row (`.tact`): four `.ibtn.sm`, Copy · Helpful · Not helpful · Regenerate, and on the right how many sources it used in mono 10.5px `text.tertiary` ("2 sources"). No model name.
- Not helpful opens below "What went wrong?" (`.fbask`) with four reasons: Wrong fact · Not our tone · Something is missing · Wrong source. Choosing one is optional.

## States

- **default**: Appears only when the answer finishes.
- **hover**: As icon button.
- **active**: Helpful or Not helpful stay on `accent.soft` in `accent.ink`. They exclude each other and a second click removes them.
- **disabled**: Regenerate at .6 while Kairo answers another question.
- **loading**: On regenerate, the answer goes back to its writing state.
- **error**: If the rating is not saved, it returns to its previous state and a toast says so.

## Accessibility

- Helpful and Not helpful carry `aria-pressed`; all four, `aria-label`.

## Domain value

The team tells Kairo which answers help, without leaving the conversation.

## Platforms

- **web**: Triage app in the browser. Below 720px the buttons are 36px. Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
