# auth-handoff

## Purpose

Session handoff from the public web to the app. Source: web v0.5.3, AuthHandoff.

## Variants

- Full-page `accent.default` with white text: 72px header with the white logo and ES / EN; centered 420px column, 32px gap: 220px mascot, title and subtitle (live region), progress-steps wait variant in a white card.
- Steps: "Verificando su sesión", "Preparando su espacio de trabajo", "Abriendo Triage" (web) or "Abriendo la app de escritorio" (desktop destination).
- Finished: "Todo listo" (or "Kairo se abrió en su escritorio"), white button "Ir a Triage" / "Abrir Kairo" (`.pbtn.lg.white`) and the fallback "¿No avanza? Continúe en el navegador".

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: The active step is a 14px round skeleton dot; no spinner.
- **error**: If it does not move on, the fallback link continues in the browser.

## Accessibility

- Title and subtitle in `aria-live="polite"`; the steps are an `<ol>`.

## Domain value

Takes the person from sign-in into their Triage.

## Platforms

- **web**: Public web (no session).
- **desktop**: Destination: opens the desktop app.
- **mobile**: Designed. Full width with 16px margins.
