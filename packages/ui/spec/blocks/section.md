# section

## Purpose

Anatomy of a public web section and of its color fields (brand stages). Source: web v0.5.4 (`Landing-Definitiva`); the organic pattern comes from web v0.5.2.

## Variants

- Container `.wrap`: max `layout.web` (1200px), 32px side margin (16px below 720px); `.wrap.narrow` uses `layout.web-narrow`.
- Rhythm `.sect`: 96px top and bottom (`space.96`), 64px below 720px. Section backgrounds alternate `surface.page` and `surface.sidebar`, or use a color field. Sections are never separated by lines: the background change and the rhythm are enough.
- Header `.hd` (column, 20px gap): d2 title (56px) + body (17px), max 720px. Titles of at most 2 lines. No eyebrow, no small label above, no numbering (01, 02…), no thin rule below.
- Title highlight `.hl-pill`: one or two words of the title on `accent.default` with `text.onAccent`, padding `.14em .34em .22em`, `line-height: 1`, no wrap, so the pill holds accents and descenders. One per title. Inside a band, `.hl` takes the colors that contrast with the band: orange with `color.on-field` text on the violet band; white with `accent.default` text on the blue band.
- Color fields (brand stages):
  | Field | Where | Background | Text | Pattern tone |
  |---|---|---|---|---|
  | Blue | hero panel (`.cfield.blue.stage`), closing band (`.sect.band`) | `field.blue` | `text.onAccent` 5.2:1 | `pattern.blue` |
  | Lilac | product panels (`.cfield.lilac`) | `field.lilac` | `color.on-field` 8.6:1 | `pattern.lilac` |
  | Orange | "Conozca Kairo" band (`.sect.band.orange`) | `field.orange` | `color.on-field` 7.1:1 | `pattern.orange` |
  | Violet | benefits band (`.sect.band.violet`) | `field.violet` | `text.onAccent` 5.4:1 | `pattern.violet` |
- Panels use `radius.stage` (28px); bands are full bleed with no radius. Focus inside a blue or violet field is `text.onAccent`; inside lilac and orange, `color.on-field`.
- Organic pattern (`.org` + `.petal`): the five layers of the mascot, taken from `kairo-mark.svg` (`.petal.k`, `.a`, `.i`, `.o`, `.r`). Uniform scale and free rotation; never distorted. Only on the color fields of the table, never on `surface.page`, `surface.sidebar`, white or on cards. Tone on tone: each shape in the dark tone of its field (`.petal`, opacity .40–.60) or in `pattern.light` (`.petal.light`, opacity .09–.22); no other color. 3 to 5 shapes per field: 2 large (`.lg`) in opposite corners, cut 30–60% by the edge; 1 medium (`.md`) on an edge; 0 to 2 small (`.sm`) on the edges; a band under 320px tall carries at most 3. Sizes on bands: `.lg` clamp(240px, 30vw, 480px), `.md` clamp(150px, 16vw, 240px), `.sm` clamp(90px, 10vw, 150px); on panels 58%, 32% and 18% of the panel width. Never under visible text; shapes may pass behind opaque pieces (character, cards, product frame). Each field composes its own shapes; two consecutive fields never repeat the same layout. Not animated.
- Hero: two-column grid `1.5fr / 1fr`, 56px gap, centered, on `surface.sidebar`, padding 40 / 48. Text: d1 in two lines that enter line by line (`.h-line`), lead, the highlighted sentence at 20px/1.4/600, and `.pbtn.lg` + `.gbtn.lg`. Stage: `.cfield.blue.stage`, min height 520px, with the character with limbs (`.hero-char`, 66% of the width, max 420px) centered. Two floating cards with real app pieces (similar cases, ticket signals) in opposite corners, `.hc-l` top left and `.hc-r` bottom right, sticking out 28px from the panel; they carry `shadow.pop`, the only shadow of the web layer. Below 720px they sit 8px inside the edge.
- Landing blocks: steps `ol.steps-a` (5 columns, gap 32×24, 6px `accent.default` top border, d3 title + 17px text, no numbers, optional chip row); dot list `ul.dots` (10px `field.lilac` dot, 17px/1.4, 14px gap); feature list `ul.flist` (16px marker with 4px radius in `field.orange`, `field.yellow`, `color.violet`, `accent.default` or `text.primary`; 20px title + 17px body); benefits `ul.benefits` (3 columns, gap 40×56, d3 title at 1.2 line height + 17px text, 90% white on the violet band); implementation tiles `ol.tiles` (`2fr` + 4 columns, 12px gap, `radius.block` 20px; first on `accent.default` with d3 at the bottom, second on `accent.indigo`, the rest white with `color.on-field` text and a note in `text.secondary`); result `p.res` (24px/1.35, "El resultado:" in 600, max 960–1000px, 64px mascot in front when it closes "Cómo funciona"); mascot note `.mascot-note` (white, `radius.tile` 22px, 68px mascot + 17px text); closing `.sect.band` blue (d1 with white `.hl`, lead, 17px/600 sentence, `.ctab` button, large mascot max 440px on the right, hidden below 980px).
- Grids `.rg` go to one column below 980px; `.keep2` keeps two columns down to 720px. `.span-all`, `.stack-md` and `.stack-sm` follow the same breakpoints.

## States

- **default**: As described in Variants. Each product piece in a section animates once when it enters the viewport (88% of the window); section text is not animated, except the hero title lines. Hero entrance in 1.2s: title lines (800ms, 100ms apart), character (700ms from 150ms), left card (600ms at 300ms), right card (600ms at 560ms) and its rows (every 50ms from 620ms), lead and buttons (500ms at 420ms).
- **hover**: Not applicable.
- **active**: Not applicable.
- **disabled**: Not applicable.
- **loading**: Not applicable. With `prefers-reduced-motion: reduce` everything appears in its final state.
- **error**: Not applicable.

## Accessibility

- `.org`, the mascot and the list markers are decorative (`aria-hidden`).
- Product pieces inside a field carry `role="img"` with an `aria-label` that describes what is shown.

## Domain value

Structures the landing: hero, steps, problems, features, benefits, implementation and closing band.

## Platforms

- **web**: Public web (no session). Breakpoints at 1080, 980 and 720px.
- **desktop**: Not part of the desktop app design.
- **mobile**: Designed. Below 720px the page margin is 16px, grids collapse to one column and the floating hero cards sit 8px inside the panel.
