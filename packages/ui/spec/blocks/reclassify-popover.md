# reclassify-popover

## Purpose

Correct the classification of a ticket. The correction is saved next to what the AI said, the ticket is marked as corrected and it counts as a review to measure Kairo's precision for that company.

## Variants

- Popover with `role="dialog"`, 320px wide, padding 12px, 10px gap. Opens from "Wrong classification?" in ticket-heading and from Reject in ai-proposal.
- Content, top to bottom: title "Correct the classification" 600 · explanation 12/1.45 in `text.tertiary`: "Pick the labels that fit. Triage learns from every correction." · four groups, each with its `.lab` label and its values as `button.chip` (flex with wrap, 6px gap), one chosen value per group (`.on`) · footer aligned right, 6px gap: Cancel (`.qbtn`) and Save correction (`.pbtn.sm`).
- Groups: Type (category-chip, type scale): support · prospect · internal · other · spam. Category (category-chip, category scale): technical · billing · account · general · n/a. Priority: P1 · P2 · P3 with priority-glyph. Tone: aggressive · frustrated · neutral · positive.
- Urgency is not corrected here: it is not stored on the ticket.

## States

- **default**: On open, each group marks the current value of the ticket.
- **hover**: Unchosen chips take `border.strong` and `text.primary`.
- **active**: Pressing a chip makes it the chosen one of its group.
- **disabled**: Save correction is disabled while no group has changed.
- **loading**: On save, the button is disabled at .6 with `aria-busy`; the popover closes on confirmation. A toast says "Correction saved — Triage learns from it" and the corrected row of evidence-panel shows "corrected by you".
- **error**: If saving fails, the popover stays open with a bad callout above the footer ("The correction could not be saved. Try again.").

## Accessibility

- `role="dialog"` with `aria-labelledby` pointing to the title. The trigger carries `aria-haspopup="dialog"` and `aria-expanded`.
- Each group is a `role="radiogroup"` with its `aria-label` (Type, Category, Priority, Tone); each chip is `role="radio"` with `aria-checked`.
- Focus goes to the first chip on open and returns to the trigger on close; esc closes without saving.

## Domain value

Type and category are two different dimensions (`packages/types/src/classification.ts`) and are never mixed in one list.

## Platforms

- **web**: Triage app in the browser. Below 720px it is the same, with a max width of the panel minus 32px.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
