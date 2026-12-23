# wizard-complete

## Purpose

Wizard step 3, Personalize (optional).

## Variants

- Header `.wz-head`: 72px, `surface.page`, no border, padding 0×32, three-column grid: logo (24/20/8) · stepper centered · exit (`.qbtn.wz-exit`, 40px, 15px, pill, `text.secondary`). Stepper on step 3 of 3 (Connect and Detect done). Exit stays.
- Body: main column `.wz-main` (padding 72×48) → `.wz-col` max 600px, 32px gap, always aligned to the top; title `.wz-h1` 56px/600 (line height 1.02, tracking −0.04em) + body 17px `text.primary`; notes `.wz-note` 15px `text.secondary`. The title never centers vertically: it falls on the same point in the three steps, and the primary action is visible without scrolling in a 768px high window. Side panel `.wz-aside`, 360–520px wide (padding 24, 24, 24, 0): `.wz-aside-in` is an `accent.default` panel with `radius.stage` (28px), padding 48×40, white texts; section title `.wz-sec` 17px/600; the preview is product-frame (wizard variant) sticking out 28px past its left edge with `shadow.pop`; the 200px mascot sits bottom right.
- Content: title, form `.wz-form` (20px gap): industry select (48px, starts empty, optional; options from `packages/types` `industry.ts`) with help, context textarea with help and counter "{count} / 2500"; actions save and open Triage (`.pbtn.lg`) + a `.lnk` to skip it for now; permission-list collapsed in rules mode: "Initial rules · N of 3 on" (classify each new ticket, archive spam by heuristics, draft replies).
- Side panel: the first tickets in the queue (product-frame with three compact ticket-row items) and the shortcuts to start with (15px list in white with large kbd: J K navigate, A acknowledge, ⌘K commands).
- What is saved today: organization name, industry and company description. [Saving of the initial rules — pending reference]: the product does not store the initial rules yet.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Save disabled at .6 with `aria-busy`.
- **error**: Callout `.bad.lg` above the actions if saving fails.

## Accessibility

- `<main>` with the content and `<aside aria-label>` with the preview (`data-ui`); the side panel repeats information and has no actions of its own. The mascot is decorative.
- The title and body are an `aria-live="polite"` region when the title changes on its own.
- Monospace only inside the `data-ui` pieces of the side panel: confidence and age of ticket rows, kbd and category counts.

## Domain value

Lets the account owner tell Kairo what the company does, so the classification reads each email the way that business would.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the side panel hides; below 720px the header padding is 16px, the content padding 40×16, title and figures 36px, and the stepper shows only dots.
