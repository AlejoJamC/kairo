# wizard-complete

## Purpose

Wizard step 3, Personalizar (optional). Source: web v0.5.3, WizardComplete.

## Variants

- Header `.wz-head`: 72px, `surface.page`, no border, padding 0×32, three-column grid: logo (24/20/8) · stepper centered · "Salir" (`.qbtn.wz-exit`, 40px, 15px, pill, `text.secondary`). Stepper on step 3 of 3 (Conectar and Detectar completed). "Salir" stays.
- Body: main column `.wz-main` (padding 72×48) → `.wz-col` max 600px, 32px gap, always aligned to the top; title `.wz-h1` 56px/600 (line height 1.02, tracking −0.04em) + body 17px `text.primary`; notes `.wz-note` 15px `text.secondary`. Side panel `.wz-aside` (padding 24, 24, 24, 0): `.wz-aside-in` is an `accent.default` panel with `radius.stage` (28px), padding 48×40, white texts; section title `.wz-sec` 17px/600; the preview is product-frame (wizard variant) sticking out 28px past its left edge with `shadow.pop`; the 200px mascot sits bottom right.
- Content: title "Personalice su Triage.", form `.wz-form` (20px gap): industry select (48px, starts empty: "Elija una industria (opcional)"; options from `packages/types` `industry.ts`) with help, context textarea with help and counter "{count} / 2500"; actions "Guardar y abrir Triage" (`.pbtn.lg`) + `.lnk` "Omitir por ahora"; permission-list collapsed in rules mode: "Reglas iniciales · N de 3 activas" (Clasificar cada ticket nuevo, Archivar spam por heurística, Redactar borradores).
- Side panel: "Lo primero en su cola" (product-frame with three compact ticket-row items) and "Atajos para empezar" (15px list in white with large kbd: J K Navegar, A Reconocer, ⌘K Comandos).
- What is saved today: organization name, industry and company description. [Guardado de las reglas iniciales — pendiente de referencia]: the product does not store the initial rules yet.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Save disabled at .6 with `aria-busy`.
- **error**: Callout `.bad.lg` above the actions if saving fails.

## Accessibility

- `<main>` with the content and `<aside aria-label>` with the preview (`data-ui`); the side panel repeats information and has no actions of its own. The mascot is decorative.
- Monospace only inside the `data-ui` pieces of the side panel: confidence and age of ticket rows, kbd and category counts.

## Domain value

Lets the account owner tell Kairo what the company does, so the classification reads each email the way that business would.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the side panel hides; below 720px the header padding is 16px, the content padding 40×16, title and figures 36px, and the stepper shows only dots.
