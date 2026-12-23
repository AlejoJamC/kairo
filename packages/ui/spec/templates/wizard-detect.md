# wizard-detect

## Purpose

Wizard step 2, Detect: the first scan.

## Variants

- Header `.wz-head`: 72px, `surface.page`, no border, padding 0×32, three-column grid: logo (24/20/8) · stepper centered · exit (`.qbtn.wz-exit`, 40px, 15px, pill, `text.secondary`). Stepper on step 2 of 3 (Connect done).
- Body: main column `.wz-main` (padding 72×48) → `.wz-col` max 600px, 32px gap, always aligned to the top; title `.wz-h1` 56px/600 (line height 1.02, tracking −0.04em) + body 17px `text.primary`; notes `.wz-note` 15px `text.secondary`. The title never centers vertically: it falls on the same point in the three steps, and the primary action is visible without scrolling in a 768px high window. Side panel `.wz-aside`, 360–520px wide (padding 24, 24, 24, 0): `.wz-aside-in` is an `accent.default` panel with `radius.stage` (28px), padding 48×40, white texts; section title `.wz-sec` 17px/600; the preview is product-frame (wizard variant) sticking out 28px past its left edge with `shadow.pop`; the 200px mascot sits bottom right.
- Content: intro in a polite live region with a note that names the connected inbox (support@acme.com); progress-bar (6px) with the legend "{pct}%" and "classifying…" / "complete"; kpi-strip web variant (emails read, tickets created, urgent; 56px tabular figures, urgent in `color.bad-ink`).
- Action: while scanning, "Classifying…" (`.pbtn.lg`) disabled at .6 with `aria-busy`, no spinner; when done, the button that opens Triage fades in with the link to the optional personalization step.
- Side panel: recently classified (product-frame, padding 8, min height 196px, rows enter with `fade`) and detected categories: category-chip items of the category scale with a mono 11px count.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Scanning and complete.
- **disabled**: Not applicable.
- **loading**: The scan itself: bar, figures and rows grow; the action waits at .6.
- **error**: A bad callout right above the actions.

## Accessibility

- `<main>` with the content and `<aside aria-label>` with the preview (`data-ui`); the side panel repeats information and has no actions of its own. The mascot is decorative.
- The title and body are an `aria-live="polite"` region when the title changes on its own.
- Monospace only inside the `data-ui` pieces of the side panel: confidence and age of ticket rows, kbd and category counts.

## Domain value

Shows what Kairo found in the mailbox in under a minute: emails read, tickets created, urgent ones and their categories.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the side panel hides; below 720px the header padding is 16px, the content padding 40×16, title and figures 36px, and the stepper shows only dots.
