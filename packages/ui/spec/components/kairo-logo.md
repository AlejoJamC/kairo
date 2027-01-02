# kairo-logo

## Purpose

The logotype: the symbol next to the word "Kairo". Drawn in `packages/ui` (`kairo-logo`).

## Variants

- Measures (`.logo`): five-layer symbol (kairo-mark) 24px tall, the word "Kairo" at 20px and an 8px gap. The symbol is ≈ 1.65 times the cap height (Inter 20px ≈ 14.5px).
- The same measures in top-nav, footer, the access panel (auth-card) and the wizard header.
- The word is live text: "Kairo" with a capital K, Inter 600, tracking −0.04em, line height 1, in `text.primary`. Never lowercase.
- Horizontal: the one above; it is the web one.
- Stacked: symbol on top, word below. The word is 60% of the symbol height and the gap 11.5%.
- On accent: the word in white (`text.onAccent`); the symbol keeps its colors. Used on the access panel and the access handoff.
- Word alone (`.logo.word`): the name of the app in 20px/600, without the symbol, when the symbol is already large next to it (access panel with the symbol). Never below 20px.
- Another app of the family: the same symbol and the same measures with the name of the app ("Kelan"). There is no symbol per app.
- There is no variant of the word with a colored dot.
- Minimum size: with the word, the logo never goes below 24/20 (symbol 24px, word 20px). The symbol alone never goes below 16px (favicon; see kairo-mark).

## States

- **default**: As described in Variants.
- **hover**: Not applicable. As a link it takes the link hover and focus.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- The word is the accessible name; the symbol is decorative (`aria-hidden`). A link around the logo takes its name from "Kairo".

## Domain value

The brand in the public web header and footer, the access pages and the wizard.

## Platforms

- **web**: Public web, also below 720px, and the sign-in of Kelan. In the app, the sidebar shows the 24px symbol and the name at its size.
- **desktop**: Sidebar and window chrome show the 24px symbol.
- **mobile**: Public web: designed. App: not designed.
