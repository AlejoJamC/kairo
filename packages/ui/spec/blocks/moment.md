# moment

## Purpose

Screen for a moment worth marking, in the ticket pane: a blue field with the character, one sentence and one action.

## Variants

- Field (`.moment`) on `field.blue`, centered, 20px gap, text in `text.onAccent`: kairo-character with limbs (148–168px) · one-sentence `<h2>` with a single white `.hl` · 15px text, max 420px · one action. No petal pattern.
- Inbox clear: 36px title "Your inbox is clear." · "Kairo keeps reading [email]. New messages show up here, already classified and prioritised." · "See the 4 awaiting reply" (`.pbtn.white`, 40px).
- First entry (`.moment.first`): 56px title "Your inbox is now in order." · how many emails it read and how many tickets it found · card with the first ticket (`.moment-card`) · "Open the first ticket" (`.ctab`). getting-started goes next to it.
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

- The character is `aria-hidden`. Focus ring in `text.onAccent`. White on `field.blue` is 5.2:1.

## Domain value

The team of Acme Support sees that nothing is pending, and a new team sees its inbox ordered for the first time.

## Platforms

- **web**: Triage app in the browser. From 980 to 1239px the first-entry title is 44px; below 720px, 29px and 36px, full screen, with "See the whole queue". Widths are those of the dashboard, not of the window.
- **desktop**: Triage desktop app, same component.
- **mobile**: Not designed.
