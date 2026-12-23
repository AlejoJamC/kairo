# answer-actions

## Purpose

Foot of a finished Kairo answer: copy it, say whether it helped, ask for it again.

## Variants

- Row (`.tact`): four `.ibtn.sm`, Copy · Helpful · Not helpful · Regenerate, and on the right how many sources it used in mono 10.5px `text.tertiary` ("2 sources"). No model name.
- Not helpful opens below "What went wrong?" (`.fbask`) with four reasons: Wrong fact · Not our tone · Something is missing · Wrong source. Choosing one is optional.
- Icon, helpful: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11M15 5.9L14 10h5.8a2 2 0 011.9 2.6l-2.3 8a2 2 0 01-1.9 1.4H4a2 2 0 01-2-2v-8a2 2 0 012-2h2.8a2 2 0 001.8-1.1L12 2a3.1 3.1 0 013 3.9z"/></svg>`
- Icon, not helpful: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 14V3M9 18.1L10 14H4.2a2 2 0 01-1.9-2.6l2.3-8A2 2 0 016.5 2H20a2 2 0 012 2v8a2 2 0 01-2 2h-2.8a2 2 0 00-1.8 1.1L12 22a3.1 3.1 0 01-3-3.9z"/></svg>`
- Icon, regenerate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 10-2.3 6.3M20 5v6h-6"/></svg>`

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
