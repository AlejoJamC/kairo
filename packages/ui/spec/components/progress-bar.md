# progress-bar

## Purpose

Progress bar of the initial scan (wizard, step 2). Source: web v0.5.3.

## Variants

- 6px bar on `surface.hover`, `radius.pill`, `accent.default` fill, width transition 0.15s.
- Legend in sans 13px `text.secondary` with tabular figures: "{pct}%" and the status: "clasificando…" in `accent.ink` while running, "completo" in `color.ok-ink` when done.
- Below it, the scan figures (kpi-strip, web variant) and, in the side panel, the recently classified rows, which enter with `fade`.
- While it runs, the CTA is a 48px `.pbtn.lg` disabled at opacity .6 with `aria-busy="true"` ("Clasificando…"), no spinner; when done, "Ver mi Triage" fades in with the `.lnk` "Personalizar mi configuración (opcional)".

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Running and complete.
- **disabled**: Not applicable.
- **loading**: The bar itself is the progress; the CTA waits at .6 without spinner.
- **error**: Not applicable.

## Accessibility

- `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and a text value; the status is also written in the legend.

## Domain value

First look at what Kairo found in the mailbox: emails read, tickets created and urgent ones.

## Platforms

- **web**: Public web (no session). Wizard.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Full width below 720px.
