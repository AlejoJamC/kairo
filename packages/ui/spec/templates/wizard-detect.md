# wizard-detect

## Purpose

Wizard step 2, Detectar: the first scan. Source: web v0.5.3, WizardDetect.

## Variants

- Header `.wz-head`: 72px, `surface.page`, no border, padding 0×32, three-column grid: logo (24/20/8) · stepper centered · "Salir" (`.qbtn.wz-exit`, 40px, 15px, pill, `text.secondary`). Stepper on step 2 of 3 (Conectar completed).
- Body: main column `.wz-main` (padding 72×48) → `.wz-col` max 600px, 32px gap, always aligned to the top; title `.wz-h1` 56px/600 (line height 1.02, tracking −0.04em) + body 17px `text.primary`; notes `.wz-note` 15px `text.secondary`. Side panel `.wz-aside` (padding 24, 24, 24, 0): `.wz-aside-in` is an `accent.default` panel with `radius.stage` (28px), padding 48×40, white texts; section title `.wz-sec` 17px/600; the preview is product-frame (wizard variant) sticking out 28px past its left edge with `shadow.pop`; the 200px mascot sits bottom right.
- Content: intro in a polite live region with the note "Bandeja conectada: soporte@acme.io"; progress-bar (6px) with the legend "{pct}%" and "clasificando…" / "completo"; kpi-strip web variant (Correos leídos, Tickets creados, Urgentes; 56px tabular figures, urgent in `color.bad-ink`).
- Action: while scanning, "Clasificando…" (`.pbtn.lg`) disabled at .6 with `aria-busy`, no spinner; when done, "Ver mi Triage" fades in with the link "Personalizar mi configuración (opcional)".
- Side panel: "Recién clasificados" (product-frame, padding 8, min height 196px, rows enter with `fade`) and "Categorías detectadas": category-chip items of the category scale with a mono 11px count.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Scanning and complete.
- **disabled**: Not applicable.
- **loading**: The scan itself: bar, figures and rows grow; the action waits at .6.
- **error**: Not applicable.

## Accessibility

- `<main>` with the content and `<aside aria-label>` with the preview (`data-ui`); the side panel repeats information and has no actions of its own. The mascot is decorative.
- Monospace only inside the `data-ui` pieces of the side panel: confidence and age of ticket rows, kbd and category counts.

## Domain value

Shows what Kairo found in the mailbox in under a minute: emails read, tickets created, urgent ones and their categories.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the side panel hides; below 720px the header padding is 16px, the content padding 40×16, title and figures 36px, and the stepper shows only dots.
