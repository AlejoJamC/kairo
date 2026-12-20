# auth-error

## Purpose

Access error page. Source: web v0.5.3, AuthError.

## Variants

- Access shell (auth-card) with status-panel, error variant: access denied, link expired, domain not allowed, unknown; each with its title, description, code ("Código {code} · ref [ID]") and main action, plus "Volver al inicio" and "Contactar soporte".

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: The page is the error state itself: `role="alert"` on the card.

## Accessibility

- The card title is the `<h1>`; the card is `role="alert"`.

## Domain value

Explains why access failed and gives a way forward.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 860px the access shell becomes one column with the panel as a 200px strip (150px mascot, no sentence).
