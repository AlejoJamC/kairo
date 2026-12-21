# product-frame

## Purpose

Product frame (`.frame`): shows real app UI at 1:1 scale with sample data. Never carries illustrations. Source: web v0.5.4; wizard variant from web v0.5.3.

## Variants

- Frame: `radius.frame` (14px), `border.default`, `surface.panel`, `overflow: hidden`, no shadow.
- Section (landing): no browser bar. Inside, a `.mock` grid with real app components: queue (queue-header, ticket-row, segmented) and open ticket (ticket-heading, thread-message, ai-proposal with prop-row and app buttons), or ticket with context (client-panel, source-list of similar cases). Below 980px the grid becomes one column and the side panels hide (`.hide-sm`).
  - It can stand alone in the section or sit on a lilac field (`.cfield.lilac`, padding 32 / 32 / 180). On the field, one or two floating cards (note-card, draft-card) sit at the bottom, 20–28px from the edges, with `shadow.pop`.
  - The mascot note (`.mascot-note`, see section) can sit next to the frame.
- Wizard (`.frame.bare`): inside the accent side panel of the wizard, the frame is a white card (`surface.page`, no border, `radius.card`) that sticks out 28px past the left edge of the panel (`margin-left: -68px`) with `shadow.pop`. Padding 8px and, inside, only a `.rows-c` list of compact ticket-row: at most three, from most to least urgent (step 1 "Así llegará su bandeja", step 3 "Lo primero en su cola"); in step 2 the rows that enter while scanning ("Recién clasificados", min height 196px, rows enter with `fade`).
- Inside the frame the app rules apply: 13px density, monospace for data, 28px controls with `radius.control`, `shadow.xs` on the AI proposal. The web layer rules (pills, no monospace, no shadows) do not apply to what is inside.

## States

- **default**: As described in Variants. The content animates once when it enters the viewport: rows enter, the proposal opens and fills field by field, similar cases come out of the skeleton, the draft writes word by word, buttons go from .6 to 1. The frame itself does not move. With `prefers-reduced-motion: reduce` everything appears in its final state.
- **hover**: Not applicable: the frame is not interactive.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Section: `<figure role="img">` with an `aria-label` that describes what is shown.
- Wizard: `<div>` without role; it is named by the `aria-label` of the `.rows-c` list and of the `<aside>`.

## Domain value

Shows the real product on the landing and in the wizard, so what people see before signing in is what they get.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed for the public web: below 980px one column without side panels, and the wizard side panel hides.
