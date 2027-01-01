# progress-bar

## Purpose

Bar of something that advances until it ends: the initial scan (wizard, step 2) or a run in progress.

## Variants

- 6px bar on `surface.hover`, `radius.pill`, `accent.default` fill, width transition 0.15s.
- Selectable row (`.barrow`, a `<button>` with `aria-pressed`): name 500 · 8px bar (`.track` on `data.track`, `data.main` fill) · "82 of 128" in 12px `text.tertiary` · percentage in mono 12px on the right. 42px tall, `radius.row`. For lists of runs where choosing one opens its detail.
- If it compares amounts and nothing advances, it is a horizontal bar-chart.
- Legend in sans 13px `text.secondary` with tabular figures: "{pct}%" and the status: "classifying…" in `accent.ink` while running, "complete" in `color.ok-ink` when done.
- Below it, the scan figures (kpi-strip, web variant) and, in the side panel, the recently classified rows, which enter with `fade`.
- While it runs, the CTA is a 48px `.pbtn.lg` disabled at opacity .6 with `aria-busy="true"` ("Classifying…"), no spinner; when done, the button that opens Triage fades in with the `.lnk` that leads to the optional personalization step.

## States

- **default**: As described in Variants.
- **hover**: Selectable row: `surface.hover`. The bar alone: not applicable.
- **active**: Running and complete. The chosen row on `accent.soft`.
- **disabled**: Not applicable.
- **loading**: The bar itself is the progress; the CTA waits at .6 without spinner.
- **error**: Not applicable.

## Accessibility

- `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a text value; the status is also written in the legend.

## Domain value

First look at what Kairo found in the mailbox: emails read, tickets created and urgent ones. In Kelan, how far each model evaluation run has gone.

## Platforms

- **web**: Public web (no session), wizard; the selectable row, in Kelan: below 980px the count hides and below 720px it is 52px tall.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Full width below 720px.
