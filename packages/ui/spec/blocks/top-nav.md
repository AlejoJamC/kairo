# top-nav

## Purpose

Public web navigation bar (`.topnav`). Source: web v0.5.4.

## Variants

- Sticky at the top, 60px (`size.topnav`), on `surface.page`, no blur and no bottom border, inside a `.wrap` with a 28px gap.
- Order: logo (kairo-logo: 24px symbol + "Kairo" 20px, 8px gap, links to the home page) · four 15px `.navlink`: Cómo funciona · Producto · Para quién · Precios · on the right, 10px gap: "Iniciar sesión" as a text link and one primary pill button, "Solicitar demostración" (`.pbtn.md`).
- Security and the ES / EN selector are not here: they live in the footer.
- Mobile menu (below 980px): links and "Iniciar sesión" hide (`.hide-sm`); the primary button stays and a 44px pill `.ibtn.lg` with `aria-expanded` appears. It opens a menu under the bar with the five links (the four + "Iniciar sesión"), 44px tall, top border `border.default`, padding 8 / 16 / 16, `fade` entrance.
- Access pages and the wizard do not use this bar: access pages use the 56px column header of auth-card (`size.auth-header`) and the wizard its own 72px header (see the wizard templates).

## States

- **default**: As described in Variants.
- **hover**: Link in `surface.hover` with `text.primary`; 180ms.
- **active**: Pressed: `border.default` background and scale .97 in 140ms. Focus: 2px `accent.default` ring at 3px.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- `<nav aria-label="Principal">` and `<nav aria-label="Menú móvil">`; the menu button carries `aria-expanded`.
- The logo takes its name from "Kairo".

## Domain value

Entry point to sign in and to request a demo.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the links and sign-in hide and the 44px menu button opens the stacked menu.
