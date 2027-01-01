# moment

## Purpose

Screen for a moment worth marking: a color field with the character or the symbol, one sentence and one action.

## Variants

- Field (`.moment`) on `app.frame`, centered, 20px gap, text in `text.onAccent`: kairo-character with limbs (148–168px) or kairo-mark (110px) · one-sentence `<h2>` with a single `.hl` (`app.highlight` with `app.highlightText`) · 15px text, max 420px · one action. No petal pattern.
- Inbox clear: 36px title "Your inbox is clear." · "Kairo keeps reading [email]. New messages show up here, already classified and prioritised." · "See the 4 awaiting reply" (`.pbtn.white`, 40px).
- First entry (`.moment.first`): 56px title "Your inbox is now in order." · how many emails it read and how many tickets it found · card with the first ticket (`.moment-card`) · "Open the first ticket" (`.ctab`). getting-started goes next to it.
- First use of a page: when a page has nothing because nobody has started. kairo-mark, a 36px title that says what the page is for, the text and the action that creates the first item. It takes the place of the table, 440px minimum height, `radius.frame`.
- First use or empty: a page that was never used shows a moment; a page that had data, or that the filters left empty, shows empty-state.
- Never with open work on screen and never with bad news.
- Not empty-state, which is neutral on purpose, nor section, which carries the margins of the web.

## States

- **default**: As described in Variants.
- **hover**: The button takes `surface.hover`.
- **active**: Pressed: scale .97.
- **disabled**: Not applicable: there is always an action.
- **loading**: Not applicable: it arrives once the queue has loaded.
- **error**: Not applicable: an error uses callout, without character or field.

## Accessibility

- The character is `aria-hidden`. Focus ring in `text.onAccent`. White is 5.2:1 on the blue frame and 19.9:1 on the ink one.

## Domain value

The team of Acme Support sees that nothing is pending, and a new team sees its inbox ordered for the first time. In Kelan, model evaluation explains itself before the first dataset.

## Platforms

- **web**: Triage app and Kelan in the browser. From 980 to 1239px the first-entry title is 44px; below 720px, 29px and 36px, full screen, with "See the whole queue". Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
