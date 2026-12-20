# wizard-connect

## Purpose

Wizard step 1, Conectar. Source: web v0.5.3, Wizard.

## Variants

- Header `.wz-head`: 72px, `surface.page`, no border, padding 0×32, three-column grid: logo (24/20/8) · stepper centered · "Salir" (`.qbtn.wz-exit`, 40px, 15px, pill, `text.secondary`). Stepper on step 1 of 3.
- Body: main column `.wz-main` (padding 72×48) → `.wz-col` max 600px, 32px gap, always aligned to the top; title `.wz-h1` 56px/600 (line height 1.02, tracking −0.04em) + body 17px `text.primary`; notes `.wz-note` 15px `text.secondary`. Side panel `.wz-aside` (padding 24, 24, 24, 0): `.wz-aside-in` is an `accent.default` panel with `radius.stage` (28px), padding 48×40, white texts; section title `.wz-sec` 17px/600; the preview is product-frame (wizard variant) sticking out 28px past its left edge with `shadow.pop`; the 200px mascot sits bottom right.
- Content: title "Conecte su bandeja de soporte.", body text, "Conectar Gmail" (`.pbtn.lg`, 48px), note "Kairo no modifica ni borra sus correos, y puede desconectarlo cuando quiera.", permission-list collapsed with the lock: "Qué le pediremos a Google · 2 permisos" (Leer el buzón, Enviar correo desde él; both required), and the note "WhatsApp, en desarrollo."
- Side panel: "Así llegará su bandeja" + product-frame with three compact ticket-row items + note "Ejemplo · sus correos se convierten en tickets priorizados".
- There is no channel choice on this step: choice-card and segmented are not used.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: "Conectar Gmail" disabled at .6 with `aria-busy` while the provider opens.
- **error**: Callout `.bad.lg` above the action if the connection fails.

## Accessibility

- `<main>` with the content and `<aside aria-label>` with the preview (`data-ui`); the side panel repeats information and has no actions of its own. The mascot is decorative.
- Monospace only inside the `data-ui` pieces of the side panel: confidence and age of ticket rows, kbd and category counts.

## Domain value

Connect the mailbox Kairo will read. Today the channel is email (Gmail); WhatsApp is in development.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the side panel hides; below 720px the header padding is 16px, the content padding 40×16, title and figures 36px, and the stepper shows only dots.
