# top-nav

## Purpose

Public web navigation bar (`.topnav`).

## Variants

- Sticky at the top, 60px (`size.topnav`), on `surface.page`, no blur and no bottom border, inside a `.wrap` with a 28px gap.
- Order: logo (kairo-logo: 24px symbol + "Kairo" 20px, 8px gap, links to the home page) · four 15px `.navlink`: How it works · Product · Who it is for · Pricing · on the right, 10px gap: sign in as a text link and one primary pill button to request a demo (`.pbtn.md`).
- Security and the ES / EN selector are not here: they live in the footer.
- Mobile menu (below 980px): the links and sign in hide (`.hide-sm`); the primary button stays and a 44px pill `.ibtn.lg` with `aria-expanded` appears. It opens a menu under the bar with the five links (the four + sign in), 44px tall, top border `border.default`, padding 8 / 16 / 16, `fade` entrance.
- Access pages and the wizard do not use this bar: access pages use the 56px column header of auth-card (`size.auth-header`) and the wizard its own 72px header (see the wizard templates).

## States

- **default**: As described in Variants.
- **hover**: Link in `surface.hover` with `text.primary`; 180ms.
- **active**: Pressed: `border.default` background and scale .97 in 140ms. Focus: 2px `accent.default` ring at 3px.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Two named `<nav>`: the main one and the mobile menu; the menu button carries `aria-expanded`.
- The logo takes its name from "Kairo".

## Domain value

Entry point to sign in and to request a demo.

## Platforms

- **web**: Public web (no session).
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 980px the links and sign-in hide and the 44px menu button opens the stacked menu.
