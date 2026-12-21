# footer

## Purpose

Public web footer on `surface.sidebar`, with no borders or divider lines. Source: web v0.5.4.

## Variants

- Grid `.fcols`: `minmax(0, 2fr)` + 4 columns, 40px gap, padding 48 / 32.
- First column: logo (kairo-logo, same as the navigation) and one line of description at 15px/1.55 in `text.secondary`, max 320px.
- Four `<nav>` with a 15px/600 heading in `text.primary` (6px below) and 15px links in `text.secondary`, 32px tall: Producto (Triage · Seguridad · Precios) · Recursos (Cómo funciona · Para quién es) · Empresa (Contacto) · Legal (Privacidad · Términos).
- No monospace and no uppercase labels.
- Bottom bar (padding 8 / 32): "© 2026 Kairo" on the left in 13px `text.secondary`; on the right, 16px gap, the ES / EN language selector (segmented `.segc.fseg`, pill, 13px) and the web version in 13px `text.secondary`.
- Access pages: the footer becomes one centered 13px line in `text.secondary`: Términos · Privacidad · © 2026 Kairo · version (see auth-card).

## States

- **default**: As described in Variants.
- **hover**: Links turn `text.primary`.
- **active**: Pressed links scale to .97.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Each column is a `<nav aria-label>`.

## Domain value

Holds the secondary navigation, legal links and the language selector of the public web.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the grid becomes two columns (gap 28×24) and the first column takes the full width.
