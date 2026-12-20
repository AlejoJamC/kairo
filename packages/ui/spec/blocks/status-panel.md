# status-panel

## Purpose

Single-action status card: access error (AuthError) or expired invitation. It sits in the right column of the access shell (auth-card). Source: web v0.5.3.

## Variants

- Card `.card.acard`, max 420px: white, no border, no shadow, radius 24px. Top (padding 40×32×32, 20px gap): 48px icon box with radius 14px · title `.a-h1` (24px/600, `text-wrap: balance`) · description `.a-sub` (15px `text.secondary`) · main action `.pbtn.lg` + "Volver al inicio" `.gbtn.lg`, 48px, full width.
- Footer (errors only): padding 16×32, background `surface.sidebar` at 70% over `surface.page`, the code in sans 13px `text.secondary` ("Código access_denied · ref [ID]") and "Contactar soporte" `.lnk` 13px.
- Error: alert icon in `color.bad-ink` on `color.bad` at 10%, and `role="alert"` on the card. Reasons: access denied, link expired, domain not allowed, unknown; each brings its title, description, code and action.
- Neutral: `.a-ibox` 48px on `surface.sidebar` (for example a clock for "Esta invitación venció"), centered content (padding 40×32), `.a-note` with the email and workspace, and one action `.gbtn.lg` "Ir a iniciar sesión".

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Error card is `role="alert"`; the title is the page `<h1>`.

## Domain value

Authentication errors and expired invitations, always with a way forward.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip.
