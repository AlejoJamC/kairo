# kairo-character

## Purpose

The symbol with a face: the Kairo assistant. It is the illustration of empty states, onboarding, access pages and pages with a message, and the assistant's avatar. Source: `packages/ui` (`kairo-character`).

## Variants

- Without limbs: the five layers of the symbol plus the face, same colors. Heights 96, 64 and 32px. File: `kairo-character.svg` (happy face, at rest).
- With limbs: arms and legs join the body when the character needs a gesture. Heights 104, 72 and 40px; minimum 40px. Happy face at rest only. File: `kairo-character-limbs.svg`.
- Expressions (only the face changes, never the body): happy (closed eyes, open smile), neutral, reading, focused, urgent (it detects urgency), decision (it asks for a decision) and paused.
- Poses (without limbs): rest; attentive (the I rises and shifts right, the R drops); thinking (the I and the R shift left and down, the K rotates 5°). Layers move whole and are never distorted. Timing and curves between poses: [not defined in the approved design].
- One ink: a single-color silhouette with the face cut out in the background color: ink on white, white on `accent.default`, white on dark. Happy face only, with or without limbs.
- Assistant avatar: a circle on `accent.default` or `surface.sidebar` with the happy character at 68% of the circle height. 36, 56 and 96px in the design; the product also uses 24 and 34px.
- No reduced cut; it only scales. Heights below 24px: [not defined in the approved design].
- Never: change the colors, stretch or distort, add outlines or shadows, rotate, put a face on the three-layer cut.
- Where it appears in the dashboard: assistant avatar (18 and 26px), no ticket open (56 and 64px), wide next-step (56px) and moment (148–168px, with limbs). Never in rows, tables, lists or errors, and never with bad news.
- Where it appears on the public web: with limbs in the center of the hero panel (66% of the panel, max 420px, enters scaling from .92 to 1 in 700ms); without limbs at 64–68px next to the result line and in the mascot note; large (max 440px) in the closing band, hidden below 980px. Access panel: with limbs at 60% of the panel, max 380px (150px when the panel becomes a strip below 860px). Access handoff: 220px. Wizard side panel: 200px, bottom right, 32px from the edges.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Decorative by default (`aria-hidden`, `alt=""`). With `role="img"` and an `aria-label` when the character carries the message alone; the expression never replaces the text.
- The expression is not announced: the state it shows (reading, asking for a decision) is always written next to it.

## Domain value

Kairo's assistant: it reads the support for the team and asks for a person's decision where it has not earned autonomy.

## Platforms

- **web**: Triage app in the browser and public web.
- **desktop**: Triage desktop app, same component.
- **mobile**: Same art; no screen designed yet.
