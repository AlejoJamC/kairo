# kairo-mark

## Purpose

The Kairo symbol: five flat layers, one per letter of KAIRO, always stacked in the same order. It is the brand in the interface, the favicon and the app icon. Source: `packages/ui` (`kairo-mark`).

## Variants

- Five layers (color): back to front I, O, K, A, R. Fixed brand art, never themed: K #F97316, A #FFCE2B, I the same yellow lightened 62% (#FFE17C), O #7C5CFF, R the same violet lightened 60% (#B09DFF). File: `kairo-mark.svg`.
- Three-layer cut: only O, K and A, same strokes, for heights where five layers blur. File: `kairo-mark-cut.svg`.
- Size is the symbol height; width is 1.124 times the height. Five layers from 24px tall, as in the logo and the app headers; below 24px, the cut, down to 16px.
- Minimum: the symbol alone never goes below 16px (favicon); next to the word it never goes below 24px (see kairo-logo).
- One ink: the layers merge into a single-color silhouette: the text color, `accent.default`, or white on `accent.default` and on dark. Always the full silhouette, at any size. File: `kairo-mark-ink.svg`.
- Backgrounds: white, light gray, `accent.default` and dark. The color symbol is the same on all of them.
- Plates (static files only): app icon on `accent.default`, light (white with a 1px inner `border.default`) and dark (#0C0C0E), corner radius 22.5% of the side, symbol at 74% of the side width. 16px favicon with the cut and 32px with five layers; dark favicon is a 32px dark plate with the cut; 180px apple-touch, full-bleed `accent.default` square.
- The five layers are also the shapes of the organic pattern of the public web (see section).
- Never: change the colors, stretch or distort, add outlines or shadows, rotate.

## States

- **default**: As described in Variants.
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable.
- **error**: Not applicable.

## Accessibility

- Decorative by default (`aria-hidden`). With `role="img"` and an `aria-label` when the symbol alone names the brand.
- Inside a link or button, the control takes its name from its visible text or its own label, never from the symbol.

## Domain value

Sidebar and window-chrome headers (24px), kairo-logo, access and wizard headers, the dock-badge and system-notification icon, favicons.

## Platforms

- **web**: Triage app in the browser and public web.
- **desktop**: Triage desktop app, same component.
- **mobile**: Same art; no screen designed yet.
