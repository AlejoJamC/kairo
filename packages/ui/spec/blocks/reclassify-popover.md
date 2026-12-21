# reclassify-popover

## Purpose

Correct the classification of a ticket. The correction is saved next to what the AI said, the ticket is marked "Corregido" and it counts as a review to measure Kairo's precision for that company.

## Variants

- Popover with `role="dialog"`, 320px wide, padding 12px, 10px gap. Opens from "Wrong classification?" in ticket-heading and from "Correct" on the Type row of evidence-panel (anchored to the row, aligned to the left of the value).
- Content, top to bottom: title "Corrija la clasificación" 600 · explanation 12/1.45 in `text.tertiary`: "Elija las etiquetas que correspondan. Triage aprende de cada corrección." · four groups, each with its `.lab` label and its values as `button.chip` (flex with wrap, 6px gap), one chosen value per group (`.on`) · footer aligned right, 6px gap: Cancel (`.qbtn`) and Save correction (`.pbtn.sm`).
- Groups: Type (category-chip, type scale): soporte · prospecto · interno · otro · spam. Category (category-chip, category scale): técnica · facturación · cuenta · general · n/a. Priority: P1 · P2 · P3 with priority-glyph. Tone: agresivo · frustrado · neutral · positivo.
- Urgency is not corrected here: it is not stored on the ticket.

## States

- **default**: On open, each group marks the current value of the ticket.
- **hover**: Unchosen chips take `border.strong` and `text.primary`.
- **active**: Pressing a chip makes it the chosen one of its group.
- **disabled**: Save correction is disabled while no group has changed.
- **loading**: On save, the button is disabled at .6 with `aria-busy`; the popover closes on confirmation. A toast says "Correction saved — Triage learns from it" and the corrected row of evidence-panel shows "corrected by you".
- **error**: If saving fails, the popover stays open with a bad callout above the footer ("No se pudo guardar la corrección. Inténtelo de nuevo.").

## Accessibility

- Each group is a `role="radiogroup"` with its `aria-label` (Type, Category, Priority, Tone); each chip is `role="radio"` with `aria-checked`.
- Focus goes to the first chip on open and returns to the trigger on close; esc closes.

## Domain value

Type and category are two different dimensions (`packages/types/src/classification.ts`) and are never mixed in one list.

## Platforms

- **web**: Triage app in the browser.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
